"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/db/connectDb";
import User from "@/models/users";
import Payment from "@/models/payments";

export async function getMyTransactions() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    throw new Error("Please sign in to view transactions.");
  }

  await connectDB();

  const currentUser = await User.findOne({
    email: session.user.email,
  }).select("_id");

  if (!currentUser) {
    throw new Error("User account not found.");
  }

  const transactions = await Payment.find({
    $or: [{ senderId: currentUser._id }, { userId: currentUser._id }],
  })
    .sort({ createdAt: -1 })
    .lean();

  // Map sender IDs to names/usernames so received payments show who sent the money
  const senderIds = [
    ...new Set(
      transactions
        .filter((p) => p.senderId)
        .map((p) => p.senderId.toString())
    ),
  ];

  const senders = await User.find({ _id: { $in: senderIds } })
    .select("name username email")
    .lean();

  const senderMap = new Map(
    senders.map((u) => [
      u._id.toString(),
      u.name || u.username || u.email || "Payly User",
    ])
  );

  return transactions.map((payment) => {
    const isTopUp =
      payment.senderId?.toString() === currentUser._id.toString() &&
      payment.userId?.toString() === currentUser._id.toString();

    const isIncoming =
      isTopUp ||
      (payment.userId?.toString() === currentUser._id.toString() &&
        payment.senderId?.toString() !== currentUser._id.toString());

    const counterparty = isTopUp
      ? "Wallet Top-up"
      : isIncoming
        ? senderMap.get(payment.senderId?.toString()) || "Payly User"
        : payment.to_user || payment.name || "Unknown recipient";

    return {
      id: payment._id.toString(),
      amount: payment.amount,
      type: isIncoming ? "received" : "sent",
      direction: isIncoming ? "in" : "out",
      recipient: counterparty,
      message: payment.message || "",
      status: payment.status,
      orderId: payment.oid,
      paymentId: payment.razorpay_payment_id || "",
      date: payment.createdAt ? payment.createdAt.toISOString() : null,
    };
  });
}