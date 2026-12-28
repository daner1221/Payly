
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import connectDB from "@/db/connectDb";
import User from "@/models/users";
import Payment from "@/models/payments";

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

export default async function PaymentSuccessPage({ searchParams }) {
  const params = await searchParams;
  const orderId = params?.order_id;
  const paymentId = params?.payment_id;

  if (!orderId || !paymentId) {
    redirect("/send");
  }

  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/api/auth/signin");
  }

  await connectDB();

  const currentUser = await User.findOne({
    email: session.user.email,
  }).select("_id");

  if (!currentUser) {
    redirect("/send");
  }

  // Only show success when the payment is verified in MongoDB
  const payment = await Payment.findOne({
    oid: orderId,
    razorpay_payment_id: paymentId,
    senderId: currentUser._id,
    status: "completed",
  }).lean();

  if (!payment) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7f6] px-4 py-10 text-[#0b0f0d]">
        <section className="w-full max-w-lg rounded-[28px] border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <ShieldCheck size={34} />
          </div>

          <h1 className="text-2xl font-bold">Payment verification pending</h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            We couldn't confirm this payment yet. Please check your
            transaction history before trying again. If money was deducted,
            don't make another payment until the status is clear.
          </p>

          <Link
            href="/transactions"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b0f0d] px-5 py-3.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Check transactions <ArrowRight size={17} />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7f6] px-4 py-10 text-[#0b0f0d]">
      <section className="mt-14 w-full max-w-lg overflow-hidden rounded-[30px] border border-gray-200 bg-white shadow-xl">
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 px-7 py-10 text-center text-white">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-white/30 bg-white/15">
            <CheckCircle2 size={48} strokeWidth={1.8} />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-100">
            Payment confirmed
          </p>
          <h1 className="mt-3 text-3xl font-bold">Payment successful!</h1>
          <p className="mt-2 text-sm text-emerald-50">
            Your payment has been verified by Payly.
          </p>

          <p className="mt-7 text-sm text-emerald-100">Amount paid</p>
          <p className="mt-1 text-4xl font-bold">
            {money(payment.amount)}
          </p>
        </div>

        <div className="p-7 sm:p-8">
          <div className="space-y-4">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Recipient</span>
              <span className="max-w-[65%] break-all text-right font-semibold">
                {payment.to_user || payment.name || "Payly user"}
              </span>
            </div>

            {payment.message && (
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-gray-500">Note</span>
                <span className="max-w-[65%] break-words text-right font-semibold">
                  {payment.message}
                </span>
              </div>
            )}

            <div className="border-t border-dashed border-gray-200 pt-4">
              <p className="text-xs text-gray-500">Payment ID</p>
              <p className="mt-1 break-all text-xs font-semibold">
                {payment.razorpay_payment_id}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Order ID</p>
              <p className="mt-1 break-all text-xs font-semibold">
                {payment.oid}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
              <ShieldCheck size={16} />
              Verified payment · Razorpay
            </div>
          </div>

          <div className="mt-7 grid gap-3">
            <Link
              href="/wallet"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0b0f0d] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              View transactions <ArrowRight size={17} />
            </Link>

            <Link
              href="/send"
              className="rounded-xl border border-gray-200 px-5 py-3.5 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Make another payment
            </Link>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400">
            Thank you for using Payly.
          </p>
        </div>
      </section>
    </main>
  );
}
