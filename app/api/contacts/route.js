import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import mongoose from "mongoose";
import connectDB from "@/db/connectDb";
import User from "@/models/users";
import Payment from "@/models/payments";

export const runtime = "nodejs";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Please sign in to continue." },
        { status: 401 }
      );
    }

    await connectDB();

    const currentUser = await User.findOne({ email })
      .select("_id email username")
      .lean();

    if (!currentUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();
    const withUserId = (searchParams.get("withUser") || "").trim();

    // If ?withUser=<id> is passed, fetch transactions between currentUser and that contact
    if (withUserId) {
      if (!mongoose.Types.ObjectId.isValid(withUserId)) {
        return NextResponse.json({ transactions: [] });
      }

      const otherId = new mongoose.Types.ObjectId(withUserId);

      const payments = await Payment.find({
        $or: [
          { senderId: currentUser._id, userId: otherId },
          { senderId: otherId, userId: currentUser._id },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      const transactions = payments.map((p) => {
        const isIncoming = p.userId?.toString() === currentUser._id.toString();
        return {
          _id: p._id.toString(),
          amount: Number(p.amount) || 0,
          direction: isIncoming ? "in" : "out",
          status: p.status || "completed",
          message: p.message || "",
          oid: p.oid || "",
          createdAt: p.createdAt,
        };
      });

      return NextResponse.json({ transactions });
    }

    // 1. Live search users in MongoDB (excluding self)
    let searchResults = [];
    if (query.length > 0) {
      const safe = escapeRegex(query.replace(/^@/, ""));
      const users = await User.find({
        _id: { $ne: currentUser._id },
        $or: [
          { name: { $regex: safe, $options: "i" } },
          { username: { $regex: safe, $options: "i" } },
          { email: { $regex: safe, $options: "i" } },
        ],
      })
        .select("_id name username email image bio")
        .limit(20)
        .lean();

      searchResults = users.map((u) => ({
        _id: u._id.toString(),
        name: u.name || u.username,
        username: u.username,
        email: u.email,
        image: u.image || "",
        bio: u.bio || "",
      }));
    }

    // 2. Frequently contacted users (both sent to & received from, excluding self)
    const frequentAgg = await Payment.aggregate([
      {
        $match: {
          status: "completed",
          $or: [
            { senderId: currentUser._id, userId: { $ne: currentUser._id } },
            { userId: currentUser._id, senderId: { $ne: currentUser._id } },
          ],
        },
      },
      {
        $project: {
          otherUserId: {
            $cond: [
              { $eq: ["$senderId", currentUser._id] },
              "$userId",
              "$senderId",
            ],
          },
          amount: 1,
          createdAt: 1,
        },
      },
      {
        $group: {
          _id: "$otherUserId",
          txCount: { $sum: 1 },
          totalVolume: { $sum: "$amount" },
          lastPaidAt: { $max: "$createdAt" },
        },
      },
      { $sort: { txCount: -1, lastPaidAt: -1 } },
      { $limit: 10 },
    ]);

    const frequentUserIds = frequentAgg.map((item) => item._id).filter(Boolean);
    const frequentUsers = await User.find({ _id: { $in: frequentUserIds } })
      .select("_id name username email image bio")
      .lean();

    const userMap = new Map(frequentUsers.map((u) => [u._id.toString(), u]));

    const frequentContacts = frequentAgg
      .map((item) => {
        const u = userMap.get(item._id?.toString());
        if (!u) return null;
        return {
          _id: u._id.toString(),
          name: u.name || u.username,
          username: u.username,
          email: u.email,
          image: u.image || "",
          bio: u.bio || "",
          txCount: item.txCount,
          totalVolume: item.totalVolume,
          lastPaidAt: item.lastPaidAt,
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      frequentContacts,
      searchResults,
    });
  } catch (error) {
    console.error("Contacts GET error:", error);
    return NextResponse.json(
      { error: "Unable to load contacts right now." },
      { status: 500 }
    );
  }
}
