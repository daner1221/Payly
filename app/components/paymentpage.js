
"use client";

import { useState } from "react";
import Script from "next/script";
import { initiate } from "@/actions/useractions";

export default function PaymentPage() {
  const [paymentform, setPaymentform] = useState({
    name: "",
    message: "",
  });
  const [amount, setAmount] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pay = async () => {
    try {
      setError("");

      if (!scriptLoaded || !window.Razorpay) {
        setError("Payment gateway is still loading. Try again.");
        return;
      }

      if (!paymentform.name.trim() || Number(amount) <= 0) {
        setError("Enter your name and a valid amount.");
        return;
      }

      setLoading(true);

      // Replace this with the actual recipient username.
      const recipientUsername = "RECIPIENT_USERNAME";

      const order = await initiate(
        Number(amount),
        recipientUsername,
        paymentform
      );

      const options = {
        key: process.env.RAZORPAY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Payly",
        description: "Payly payment",
        order_id: order.id,

        prefill: {
          name: paymentform.name,
        },

        notes: {
          message: paymentform.message,
        },

        theme: {
          color: "#059669",
        },

        handler: function (response) {
          // Verify this payment on your server before marking it completed.
          console.log("Razorpay response:", response);
          alert("Payment submitted. Verify the transaction on the server.");
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        setError(response.error.description || "Payment failed.");
      });

      razorpay.open();
    } catch (err) {
      console.error("Payment error:", err);
      setError(err.message || "Unable to start payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setScriptLoaded(true)}
        onError={() => setError("Could not load Razorpay Checkout.")}
      />

      <div className="mx-auto max-w-md space-y-4 rounded-2xl bg-white p-6">
        <h1 className="text-2xl font-bold">Make a payment</h1>

        <input
          className="w-full rounded-xl border p-3"
          placeholder="Your name"
          value={paymentform.name}
          onChange={(e) =>
            setPaymentform({ ...paymentform, name: e.target.value })
          }
        />

        <textarea
          className="w-full rounded-xl border p-3"
          placeholder="Message"
          value={paymentform.message}
          onChange={(e) =>
            setPaymentform({ ...paymentform, message: e.target.value })
          }
        />

        <input
          type="number"
          min="1"
          step="1"
          className="w-full rounded-xl border p-3"
          placeholder="Amount in ₹"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <button
          onClick={pay}
          disabled={loading || !scriptLoaded}
          className="w-full rounded-xl bg-emerald-600 p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Processing..." : "Pay"}
        </button>
      </div>
    </>
  );
}
