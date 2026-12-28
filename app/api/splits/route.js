import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/db/connectDb";
import User from "@/models/users";
import SplitBill from "@/models/SplitBill";

// GET: Fetch incoming split requests & splits created by the logged-in user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Requests where other users added me to a split
    const incoming = await SplitBill.find({
      "participants.user": me._id,
      creator: { $ne: me._id },
    })
      .sort({ createdAt: -1 })
      .lean();

    // Splits that I created
    const created = await SplitBill.find({ creator: me._id })
      .sort({ createdAt: -1 })
      .lean();

    // Shape incoming list with only the current user's share highlighted
    const incomingRequests = incoming.map((split) => {
      const myShare = split.participants.find(
        (p) => p.user.toString() === me._id.toString()
      );
      return {
        _id: split._id,
        title: split.title,
        totalAmount: split.totalAmount,
        perPersonAmount: myShare?.amount ?? split.perPersonAmount,
        status: myShare?.status || "pending",
        creatorName: split.creatorName,
        creatorUsername: split.creatorUsername,
        totalPeople: split.participants.length + 1,
        createdAt: split.createdAt,
      };
    });

    return NextResponse.json({ incomingRequests, createdSplits: created });
  } catch (err) {
    console.error("GET /api/splits error:", err);
    return NextResponse.json(
      { error: "Failed to load split bills." },
      { status: 500 }
    );
  }
}

// POST: Create a new split bill and divide evenly (creator + selected friends)
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const title = (body.title || "").trim();
    const totalAmount = Number(body.totalAmount);
    const participantIds = Array.isArray(body.participantIds)
      ? [...new Set(body.participantIds)]
      : [];

    if (!title) {
      return NextResponse.json(
        { error: "Please enter a bill title (e.g., Dinner at Bandra)." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return NextResponse.json(
        { error: "Please enter a valid total amount greater than ₹0." },
        { status: 400 }
      );
    }

    if (participantIds.length === 0) {
      return NextResponse.json(
        { error: "Select at least one Payly contact to split with." },
        { status: 400 }
      );
    }

    await connectDB();
    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch valid friends (exclude creator)
    const friends = await User.find({
      _id: { $in: participantIds, $ne: me._id },
    })
      .select("_id name username image")
      .lean();

    if (friends.length === 0) {
      return NextResponse.json(
        { error: "No valid contacts found to split with." },
        { status: 400 }
      );
    }

    // Divide equally including the creator
    const totalPeople = friends.length + 1;
    const perPersonAmount = Math.round((totalAmount / totalPeople) * 100) / 100;

    const participants = friends.map((f) => ({
      user: f._id,
      username: f.username,
      name: f.name,
      image: f.image || "",
      amount: perPersonAmount,
      status: "pending",
    }));

    const split = await SplitBill.create({
      creator: me._id,
      creatorUsername: me.username,
      creatorName: me.name,
      title,
      totalAmount,
      perPersonAmount,
      participants,
    });

    return NextResponse.json(
      { message: "Split bill created and requests sent.", split },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/splits error:", err);
    return NextResponse.json(
      { error: "Failed to create split bill." },
      { status: 500 }
    );
  }
}

// PATCH: Mark a participant's share as paid (called after/before redirect)
export async function PATCH(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { splitId } = await req.json();
    if (!splitId) {
      return NextResponse.json(
        { error: "splitId is required." },
        { status: 400 }
      );
    }

    await connectDB();
    const me = await User.findOne({ email: session.user.email }).lean();
    if (!me) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const split = await SplitBill.findOneAndUpdate(
      { _id: splitId, "participants.user": me._id },
      {
        $set: {
          "participants.$.status": "paid",
          "participants.$.paidAt": new Date(),
        },
      },
      { new: true }
    );

    if (!split) {
      return NextResponse.json(
        { error: "Split request not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Marked as paid." });
  } catch (err) {
    console.error("PATCH /api/splits error:", err);
    return NextResponse.json(
      { error: "Failed to update split status." },
      { status: 500 }
    );
  }
}
