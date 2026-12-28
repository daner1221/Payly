
import Link from "next/link";
import { XCircle, RefreshCw, ArrowLeft, ShieldAlert } from "lucide-react";

export default async function PaymentFailedPage({ searchParams }) {
  const params = await searchParams;

  const reason =
    typeof params?.reason === "string"
      ? params.reason.slice(0, 200)
      : "Your payment could not be completed.";

  const orderId =
    typeof params?.order_id === "string" ? params.order_id : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7f6] px-4 py-10 text-[#0b0f0d]">
      <section className="w-full max-w-lg overflow-hidden rounded-[30px] border border-gray-200 bg-white shadow-xl">
        <div className="bg-gradient-to-br from-red-500 to-rose-700 px-7 py-10 text-center text-white">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-white/30 bg-white/15">
            <XCircle size={48} strokeWidth={1.8} />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.22em] text-red-100">
            Payment status
          </p>
          <h1 className="mt-3 text-3xl font-bold">Payment unsuccessful</h1>
          <p className="mt-2 text-sm text-red-50">
            We couldn't complete your payment.
          </p>
        </div>

        <div className="p-7 sm:p-8">
          <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
            <div className="flex items-center gap-2 font-semibold text-red-700">
              <ShieldAlert size={18} />
              What happened?
            </div>

            <p className="mt-3 text-sm leading-6 text-red-700">
              {reason}
            </p>

            {orderId && (
              <div className="mt-4 border-t border-red-200 pt-3">
                <p className="text-xs text-red-500">Order ID</p>
                <p className="mt-1 break-all text-xs font-semibold text-red-800">
                  {orderId}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
            If money was deducted from your account, check your transaction
            history and bank statement before retrying. A failed checkout
            message does not always mean the debit has been reversed.
          </div>

          <div className="mt-7 grid gap-3">
            <Link
              href="/send"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0b0f0d] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <RefreshCw size={17} />
              Try again
            </Link>

            <Link
              href="/transactions"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <ArrowLeft size={17} />
              View transactions
            </Link>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400">
            Need help? Contact Payly support with your order ID.
          </p>
        </div>
      </section>
    </main>
  );
}
