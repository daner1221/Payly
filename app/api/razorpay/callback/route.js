import { NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/db/connectDb";
import Payment from "@/models/payments";

export async function POST(req) {
  try {
    await connectDB();

    const formData = await req.formData();

    const orderId = formData.get("razorpay_order_id");
    const paymentId = formData.get("razorpay_payment_id");
    const signature = formData.get("razorpay_signature");

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing payment details.",
        },
        { status: 400 }
      );
    }

    // Find the payment order
    const payment = await Payment.findOne({ oid: orderId });

    if (!payment) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment order not found.",
        },
        { status: 404 }
      );
    }

    // Verify Razorpay signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const received = Buffer.from(signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    const isValid =
      received.length === expected.length &&
      crypto.timingSafeEqual(received, expected);

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment verification failed.",
        },
        { status: 400 }
      );
    }

    // Update payment record
    await Payment.findOneAndUpdate(
      { oid: orderId },
      {
        status: "completed",
        razorpay_payment_id: paymentId,
      },
      { new: true }
    );

    // Redirect after successful verification
    const baseUrl =
      process.env.URL || new URL(req.url).origin;

    const redirectUrl = new URL(
      "/payment-success",
      baseUrl
    );

    redirectUrl.searchParams.set("payment_id", paymentId);
    redirectUrl.searchParams.set("order_id", orderId);

    return NextResponse.redirect(redirectUrl, 303);

  } catch (error) {
    console.error("Payment callback error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error during payment verification.",
      },
      { status: 500 }
    );
  }
}