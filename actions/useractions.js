"use server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Razorpay from "razorpay";
import crypto from "node:crypto";
import Payment from "@/models/payments";
import User from "@/models/users";
import connectDB from "@/db/connectDb";

export async function initiate(amount, recipientInput, note) {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        throw new Error("Please sign in before making a payment.");
    }

    const sender = await User.findOne({
        email: session.user.email,
    });

    if (!sender) {
        throw new Error("Sender account not found.");
    }
    const rupees = Number(amount);

    if (!Number.isFinite(rupees) || rupees < 1 || rupees > 100000) {
        throw new Error("Invalid payment amount.");
    }

    const recipientValue = String(recipientInput || "").trim();

    const recipient = await User.findOne({
        $or: [
            {
                username: {
                    $regex: `^${recipientValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                    $options: "i",
                },
            },
            {
                email: {
                    $regex: `^${recipientValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                    $options: "i",
                },
            },
        ],
    });

    console.log("Recipient search:", recipientValue);
    console.log("Recipient found:", recipient ? recipient.username : "Not found");

    if (!recipient) {
        throw new Error(`No registered user found for "${recipientValue}".`);
    }

    const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_ID,
        key_secret: process.env.RAZORPAY_SECRET,
    });

    const order = await razorpay.orders.create({
        amount: Math.round(rupees * 100),
        currency: "INR",
        receipt: `payly_${Date.now()}`,
        notes: {
            recipient: recipientValue,
            message: String(note || "").slice(0, 140),
        },
    });

    await Payment.create({
        userId: recipient._id,
        senderId: sender._id,
        oid: order.id,
        amount: rupees,
        name: recipient.name || recipient.username || recipient.email,
        to_user: recipient.username || recipient.email,
        message: String(note || ""),
        status: "pending",
    });

    return {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
    };
}

export async function verifyPayment(orderId, paymentId, signature) {
  await connectDB();

  const secret = process.env.RAZORPAY_SECRET;

  if (!secret || !orderId || !paymentId || !signature) {
    throw new Error("Missing payment verification details.");
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expected = Buffer.from(expectedSignature);
  const received = Buffer.from(String(signature));

  if (
    expected.length !== received.length ||
    !crypto.timingSafeEqual(expected, received)
  ) {
    throw new Error("Payment verification failed.");
  }

  // Atomically mark completed ONLY if it wasn't already completed (prevents double credit)
  const payment = await Payment.findOneAndUpdate(
    { oid: orderId, status: { $ne: "completed" } },
    {
      $set: {
        status: "completed",
        razorpay_payment_id: paymentId,
      },
    },
    { new: true }
  );

  if (!payment) {
    const existing = await Payment.findOne({ oid: orderId });
    if (!existing) {
      throw new Error("Payment order not found.");
    }
    return { success: true, alreadyCompleted: true };
  }

  const amount = Number(payment.amount) || 0;

  // Credit the recipient's walletBalance in MongoDB
  await User.findByIdAndUpdate(payment.userId, {
    $inc: { walletBalance: amount },
  });

  // Deduct from the sender's walletBalance when sending to another user
  if (
    payment.senderId &&
    payment.senderId.toString() !== payment.userId.toString()
  ) {
    await User.findByIdAndUpdate(payment.senderId, {
      $inc: { walletBalance: -amount },
    });
  }

  return { success: true, creditedAmount: payment.amount };
}


