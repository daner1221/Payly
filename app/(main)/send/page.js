"use client";
import Script from "next/script";
import { initiate, verifyPayment } from "@/actions/useractions";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleUserRound,
  Heart,
  IndianRupee,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";

const quickAmounts = [500, 1000, 2000, 5000];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

function SendMoneyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toUser = searchParams.get("to") || "";
  const prefillAmount = searchParams.get("amount") || "";
  const splitId = searchParams.get("splitId") || "";

  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [recipient, setRecipient] = useState(toUser);
  const [amount, setAmount] = useState(prefillAmount);
  const [note, setNote] = useState(splitId ? "Split bill payment" : "");
  const [stage, setStage] = useState("form");
  const [error, setError] = useState("");
  const [paymentId, setPaymentId] = useState("");

  const amountValue = Number(amount);

  useEffect(() => {
    document.title = "Send Money - Payly";
  }, []);

  // Keep recipient, amount, and split note synced if URL params change
  useEffect(() => {
    if (toUser) {
      setRecipient(toUser);
    }
    if (prefillAmount) {
      const num = Number(prefillAmount);
      if (Number.isFinite(num) && num > 0) {
        setAmount(String(num));
      }
    }
    if (splitId) {
      setNote((prev) => prev || "Split bill payment");
    }
  }, [toUser, prefillAmount, splitId]);

  const isValidAmount =
    Number.isFinite(amountValue) &&
    amountValue >= 1 &&
    amountValue <= 100000;

  function handleReview(event) {
    event.preventDefault();
    setError("");

    if (!recipient.trim()) {
      setError("Enter the recipient's username or email.");
      return;
    }

    if (!isValidAmount) {
      setError("Enter an amount between ₹1 and ₹1,00,000.");
      return;
    }

    setStage("review");
  }

  async function handleRazorpayPayment() {
    try {
      setError("");

      if (!scriptLoaded || !window.Razorpay) {
        setError("Razorpay is still loading. Please try again.");
        return;
      }

      setIsPaying(true);

      const order = await initiate(
        amountValue,
        recipient.trim(),
        note.trim()
      );

      if (!order?.id || !order?.amount || !order?.currency) {
        throw new Error("Unable to create a valid payment order.");
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Payly",
        description: `Payment to ${recipient.trim()}`,
        order_id: order.id,

        theme: {
          color: "#059669",
        },

        handler: async (response) => {
          try {
            await verifyPayment(
              order.id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );

            // If this payment came from a Split Bill request, mark it as paid
            if (splitId) {
              try {
                await fetch("/api/splits", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ splitId }),
                });
              } catch (splitErr) {
                console.error("Failed to mark split bill as paid:", splitErr);
              }
            }

            const params = new URLSearchParams({
              payment_id: response.razorpay_payment_id,
              order_id: order.id,
            });

            router.push(`/payment-success?${params.toString()}`);
          } catch (error) {
            console.error("Payment verification error:", error);

            const params = new URLSearchParams({
              reason:
                "Payment was received by checkout, but Payly could not verify it. Please check your transactions before retrying.",
              order_id: order.id,
              payment_id: response.razorpay_payment_id || "",
            });

            router.push(`/payment-failed?${params.toString()}`);
          } finally {
            setIsPaying(false);
          }
        },

        modal: {
          ondismiss: () => setIsPaying(false),
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        const params = new URLSearchParams({
          reason:
            response.error?.description ||
            "Your payment could not be completed. Please try again.",
          order_id: response.error?.metadata?.order_id || order.id,
          payment_id: response.error?.metadata?.payment_id || "",
        });

        setIsPaying(false);
        router.push(`/payment-failed?${params.toString()}`);
      });

      razorpay.open();
    } catch (err) {
      console.error("Razorpay error:", err);
      setError(err.message || "Unable to start payment.");
      setIsPaying(false);
    }
  }

  function resetForm() {
    setStage("form");
    setRecipient("");
    setAmount("");
    setNote("");
    setPaymentId("");
    setError("");
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setScriptLoaded(true)}
        onError={() =>
          setError("Unable to load Razorpay Checkout.")
        }
      />

      <main className="min-h-screen bg-[#f5f7f6] px-4 py-7 text-[#0b0f0d] sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">

          {/* Header */}
          <div className="mb-8 flex items-center justify-between gap-4">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              <ArrowLeft size={17} />
              Back
            </button>

            <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-2 text-xs font-semibold text-emerald-700">
              <LockKeyhole size={14} />
              Secure payment
            </div>
          </div>

          {/* Page title */}
          <div className="mb-9">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
              Payments
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Send money
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
              Make a payment securely with Payly.
            </p>
          </div>

          {/* Payment success screen */}
          {stage === "success" ? (
            <section className="mx-auto max-w-xl rounded-[28px] border border-gray-200 bg-white p-7 text-center shadow-sm sm:p-10">

              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={36} />
              </div>

              <h2 className="text-2xl font-bold">
                Payment successful
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Your payment has been verified successfully.
              </p>

              <div className="my-7 rounded-2xl bg-gray-50 p-5 text-left">

                <div className="flex justify-between gap-3 py-2 text-sm">
                  <span className="text-gray-500">
                    Recipient
                  </span>

                  <span className="max-w-[60%] break-all text-right font-semibold">
                    {recipient}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t border-gray-200 py-3 text-sm">
                  <span className="text-gray-500">
                    Amount
                  </span>

                  <span className="font-bold">
                    {money(amountValue)}
                  </span>
                </div>

                {paymentId && (
                  <div className="border-t border-gray-200 pt-3">
                    <p className="text-xs text-gray-500">
                      Payment ID
                    </p>

                    <p className="mt-1 break-all text-xs font-semibold">
                      {paymentId}
                    </p>
                  </div>
                )}

              </div>

              <button
                onClick={resetForm}
                className="w-full rounded-xl bg-[#0b0f0d] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Make another payment
              </button>

            </section>
          ) : (

            <div className="grid items-start gap-6 lg:grid-cols-[1fr_350px]">

              {/* Main payment form */}
              <section className="rounded-[28px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-8">

                <div className="mb-7 flex items-center gap-3">

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <IndianRupee size={23} />
                  </div>

                  <div>
                    <h2 className="font-bold">
                      Payment details
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {stage === "form"
                        ? "Enter the recipient and amount."
                        : "Review the details before paying."}
                    </p>
                  </div>

                </div>

                {/* Form stage */}
                {stage === "form" ? (

                  <form
                    onSubmit={handleReview}
                    className="space-y-6"
                  >

                    {/* Recipient */}
                    <div>
                      <label
                        htmlFor="recipient"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Send to
                      </label>

                      <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50/70 px-4 transition focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">

                        <CircleUserRound
                          size={21}
                          className="shrink-0 text-gray-400"
                        />

                        <input
                          id="recipient"
                          name="recipient"
                          value={recipient}
                          onChange={(e) =>
                            setRecipient(e.target.value)
                          }
                          placeholder="Username or email address"
                          maxLength={254}
                          autoComplete="off"
                          required
                          className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-gray-400"
                        />

                      </div>
                    </div>

                    {/* Amount */}
                    <div>
                      <label
                        htmlFor="amount"
                        className="mb-3 block text-sm font-semibold text-gray-700"
                      >
                        Amount
                      </label>

                      <div className="rounded-2xl border border-gray-200 bg-gray-50/70 px-4 py-5 transition focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10 sm:px-6">

                        <div className="flex items-center justify-center gap-2">

                          <span className="text-3xl font-medium text-emerald-700">
                            ₹
                          </span>

                          <input
                            id="amount"
                            type="number"
                            inputMode="decimal"
                            min="1"
                            max="100000"
                            step="0.01"
                            value={amount}
                            onChange={(e) =>
                              setAmount(e.target.value)
                            }
                            placeholder="0.00"
                            required
                            className="w-full min-w-0 max-w-[280px] bg-transparent text-center text-4xl font-bold tracking-tight outline-none placeholder:text-gray-300 sm:text-5xl"
                          />

                        </div>

                        <p className="mt-3 text-center text-xs text-gray-400">
                          Enter an amount in Indian rupees
                        </p>

                      </div>

                      {/* Quick amounts */}
                      <div className="mt-3 grid grid-cols-4 gap-2">

                        {quickAmounts.map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setAmount(String(value))}
                            className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${amount === String(value)
                              ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                              : "border-gray-200 bg-white text-gray-600 hover:border-emerald-300 hover:bg-emerald-50"
                              }`}
                          >
                            ₹{value.toLocaleString("en-IN")}
                          </button>
                        ))}

                      </div>
                    </div>

                    {/* Note */}
                    <div>
                      <label
                        htmlFor="note"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Note{" "}
                        <span className="font-normal text-gray-400">
                          (optional)
                        </span>
                      </label>

                      <textarea
                        id="note"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={140}
                        rows={3}
                        placeholder="What's this payment for?"
                        className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                      />

                      <p className="mt-1 text-right text-xs text-gray-400">
                        {note.length}/140
                      </p>
                    </div>

                    {/* Error */}
                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                      >
                        {error}
                      </div>
                    )}

                    {/* Review button */}
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0b0f0d] px-5 py-4 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      Review payment
                      <ArrowRight size={18} />
                    </button>

                  </form>

                ) : (

                  /* Review stage */
                  <div className="space-y-5">

                    <div className="rounded-2xl bg-emerald-50/70 p-5 text-center">

                      <p className="text-sm text-gray-500">
                        Payment amount
                      </p>

                      <p className="mt-2 text-4xl font-bold tracking-tight">
                        {money(amountValue)}
                      </p>

                      <p className="mt-2 break-all text-sm text-gray-600">
                        to {recipient}
                      </p>

                    </div>

                    {/* Payment summary */}
                    <div className="space-y-4 rounded-2xl border border-gray-100 p-4 sm:p-5">

                      <div className="flex justify-between gap-4 text-sm">
                        <span className="text-gray-500">
                          Recipient
                        </span>

                        <span className="max-w-[60%] break-all text-right font-semibold">
                          {recipient}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4 text-sm">
                        <span className="text-gray-500">
                          Amount
                        </span>

                        <span className="font-semibold">
                          {money(amountValue)}
                        </span>
                      </div>

                      {note.trim() && (
                        <div className="flex justify-between gap-4 text-sm">
                          <span className="text-gray-500">
                            Note
                          </span>

                          <span className="max-w-[60%] break-words text-right font-semibold">
                            {note}
                          </span>
                        </div>
                      )}

                    </div>

                    {/* Error */}
                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                      >
                        {error}
                      </div>
                    )}

                    {/* Razorpay button */}
                    <button
                      type="button"
                      onClick={handleRazorpayPayment}
                      disabled={!scriptLoaded || isPaying}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0b0f0d] px-5 py-4 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isPaying
                        ? "Opening secure checkout..."
                        : "Pay with Razorpay"}

                      <ArrowRight size={18} />
                    </button>

                    {/* Edit details */}
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setStage("form");
                      }}
                      disabled={isPaying}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      <ArrowLeft size={16} />
                      Edit details
                    </button>

                  </div>
                )}

              </section>

              {/* Right side design */}
              <aside className="space-y-5">

                {/* Transfer illustration */}
                <div className="relative isolate overflow-hidden rounded-[32px] bg-[#071b13] p-7 text-white shadow-xl sm:p-8">

                  <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">

                    <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />

                    <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-teal-400/10 blur-3xl" />

                    <div
                      className="absolute inset-0 opacity-[0.06]"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle, #ffffff 1px, transparent 1px)",
                        backgroundSize: "22px 22px",
                      }}
                    />

                  </div>

                  <div className="relative">

                    <div className="flex items-center justify-between">

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                          Payly payments
                        </p>

                        <h3 className="mt-2 text-xl font-bold tracking-tight">
                          Simple. Secure. Seamless.
                        </h3>
                      </div>

                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-emerald-300">
                        <ArrowUpRight size={23} />
                      </div>

                    </div>

                    {/* Illustration */}
                    <div className="relative my-8 flex h-48 items-center justify-center">

                      <div className="absolute h-44 w-44 rounded-full border border-dashed border-emerald-300/20" />

                      <div className="absolute h-32 w-32 rounded-full border border-emerald-300/10" />

                      <svg
                        viewBox="0 0 300 150"
                        className="absolute inset-0 h-full w-full"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M48 100 C90 10 210 10 252 100"
                          stroke="#6ee7b7"
                          strokeWidth="1.5"
                          strokeDasharray="5 7"
                          opacity="0.6"
                        />
                      </svg>

                      {/* Sender wallet */}
                      <div className="absolute left-2 top-8 rotate-[-12deg] rounded-2xl border border-white/10 bg-[#123b2a] p-4 shadow-2xl sm:left-8">
                        <Wallet
                          size={27}
                          className="text-emerald-300"
                        />

                        <div className="mt-3 h-1.5 w-8 rounded-full bg-emerald-300/30" />
                        <div className="mt-1.5 h-1.5 w-5 rounded-full bg-emerald-300/20" />
                      </div>

                      {/* Transfer icon */}
                      <div className="z-10 flex h-16 w-16 items-center justify-center rounded-3xl border border-emerald-200/20 bg-emerald-400 text-[#062014] shadow-[0_0_40px_rgba(52,211,153,0.25)]">
                        <ArrowRight
                          size={29}
                          strokeWidth={2.5}
                        />
                      </div>

                      {/* Recipient */}
                      <div className="absolute right-2 top-8 rotate-[12deg] rounded-2xl border border-white/10 bg-[#123b2a] p-4 shadow-2xl sm:right-8">
                        <CircleUserRound
                          size={27}
                          className="text-teal-200"
                        />

                        <div className="mt-3 h-1.5 w-8 rounded-full bg-teal-200/30" />
                        <div className="mt-1.5 h-1.5 w-5 rounded-full bg-teal-200/20" />
                      </div>

                      <div className="absolute left-[45%] top-2 text-emerald-300">
                        <Sparkles size={17} />
                      </div>

                      <div className="absolute bottom-3 right-[24%] text-teal-200/70">
                        <Sparkles size={13} />
                      </div>

                    </div>

                    {/* Dynamic recipient */}
                    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md">

                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 to-teal-500 font-bold text-[#062014]">
                          {recipient ? (
                            recipient.charAt(0).toUpperCase()
                          ) : (
                            <Heart size={18} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="text-sm font-semibold">
                            {recipient
                              ? `Payment to ${recipient}`
                              : "A little goes a long way"}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-emerald-100/60">
                            {recipient
                              ? "Review the recipient details before paying."
                              : "Make a payment to someone who matters."}
                          </p>

                        </div>

                      </div>

                    </div>

                    <div className="mt-5 flex items-center justify-between">

                      <p className="text-xs font-medium tracking-wide text-emerald-100/50">
                        Good things move.
                      </p>

                      <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-200/70">
                        Payly
                      </span>

                    </div>

                  </div>

                </div>

                {/* Payment safety card */}
                <div className="relative overflow-hidden rounded-[28px] border border-emerald-100 bg-white p-6 shadow-sm">

                  <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-100/60 blur-2xl" />

                  <div className="relative">

                    <div className="flex items-center gap-2 text-emerald-700">
                      <ShieldCheck size={19} />

                      <span className="text-xs font-bold uppercase tracking-[0.15em]">
                        Payment safety
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-bold leading-snug tracking-tight text-[#0b0f0d]">
                      Check twice.
                      <br />
                      <span className="text-emerald-700">
                        Pay with confidence.
                      </span>
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-gray-500">
                      Verify the recipient and amount carefully before
                      confirming your payment.
                    </p>

                    <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs font-medium text-gray-400">
                      <LockKeyhole
                        size={14}
                        className="text-emerald-600"
                      />
                      Secure checkout powered by Razorpay.
                    </div>

                  </div>

                </div>

              </aside>

            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-gray-400">
            <ShieldCheck size={14} />
            <span>Payly Send Money</span>
          </div>

        </div>
      </main>
    </>
  );
}

export default function SendMoneyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7f6]" />}>
      <SendMoneyContent />
    </Suspense>
  );
}
