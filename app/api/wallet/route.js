import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/db/connectDb";
import User from "@/models/users";
import Payment from "@/models/payments";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findOne({ email: session.user.email }).select(
      "walletBalance"
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ balance: Number(user.walletBalance) || 0 });
  } catch (err) {
    console.error("Wallet GET error:", err);
    return NextResponse.json(
      { error: "Failed to load wallet balance" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { amount } = await req.json();
    const rupees = Number(amount);

    if (!Number.isFinite(rupees) || rupees < 1 || rupees > 100000) {
      return NextResponse.json(
        { error: "Enter a valid amount between ₹1 and ₹1,00,000." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOneAndUpdate(
      { email: session.user.email },
      { $inc: { walletBalance: rupees } },
      { new: true }
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Create a matching transaction record so it appears in Wallet & Transactions
    const topUpId = `topup_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    await Payment.create({
      userId: user._id,
      senderId: user._id, // Same user = wallet self top-up
      oid: topUpId,
      razorpay_payment_id: topUpId,
      amount: rupees,
      name: user.name || user.username || "Wallet Top-up",
      to_user: user.username || user.email,
      message: "Wallet Top-up",
      status: "completed",
    });

    return NextResponse.json({
      balance: Number(user.walletBalance) || 0,
      message: `₹${rupees.toLocaleString("en-IN")} added to your wallet!`,
    });
  } catch (err) {
    console.error("Wallet POST error:", err);
    return NextResponse.json(
      { error: "Unable to add money right now." },
      { status: 500 }
    );
  }
}
