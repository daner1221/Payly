"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Users,
  Search,
  X,
  Plus,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
  Send,
  ReceiptText,
} from "lucide-react";

export default function SplitBillPage() {
  const { status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [includeSelf, setIncludeSelf] = useState(true);

  const [contactQuery, setContactQuery] = useState("");
  const [frequentContacts, setFrequentContacts] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);

  const [incomingRequests, setIncomingRequests] = useState([]);
  const [createdSplits, setCreatedSplits] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    document.title = "Split Bill - Payly";
  }, []);

  const fetchSplits = useCallback(async () => {
    try {
      const res = await fetch("/api/splits");
      const data = await res.json();
      if (res.ok) {
        setIncomingRequests(data.incomingRequests || []);
        setCreatedSplits(data.createdSplits || []);
      }
    } catch (err) {
      console.error("Failed to fetch splits:", err);
    }
  }, []);

  const fetchContacts = useCallback(async (q = "") => {
    try {
      if (q) setSearching(true);
      const url = q
        ? `/api/contacts?q=${encodeURIComponent(q)}`
        : "/api/contacts";
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        if (!q) setFrequentContacts(data.frequentContacts || []);
        setSearchResults(data.searchResults || []);
      }
    } catch (err) {
      console.error("Failed to fetch contacts:", err);
    } finally {
      if (q) setSearching(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/signin");
      return;
    }
    if (status === "authenticated") {
      Promise.all([fetchSplits(), fetchContacts("")]).finally(() =>
        setLoading(false)
      );
    }
  }, [status, router, fetchSplits, fetchContacts]);

  useEffect(() => {
    if (status !== "authenticated") return;
    const trimmed = contactQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => fetchContacts(trimmed), 300);
    return () => clearTimeout(timer);
  }, [contactQuery, status, fetchContacts]);

  const toggleFriend = (user) => {
    setError("");
    setSuccess("");
    setSelectedFriends((prev) => {
      const exists = prev.some((f) => f._id === user._id);
      if (exists) return prev.filter((f) => f._id !== user._id);
      return [...prev, user];
    });
  };

  const parsedTotal = Number(totalAmount) || 0;
  const divisor = selectedFriends.length + (includeSelf ? 1 : 0);
  const perPerson =
    parsedTotal > 0 && divisor > 0
      ? Math.round((parsedTotal / divisor) * 100) / 100
      : 0;

  async function handleCreateSplit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please add a title for the bill.");
      return;
    }
    if (parsedTotal <= 0) {
      setError("Enter a valid total amount.");
      return;
    }
    if (selectedFriends.length === 0) {
      setError("Select at least one friend from your contacts.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/splits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          totalAmount: parsedTotal,
          participantIds: selectedFriends.map((f) => f._id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create split.");

      setTitle("");
      setTotalAmount("");
      setSelectedFriends([]);
      setContactQuery("");
      setSuccess("Split bill created and sent to your friends.");
      await fetchSplits();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  const handlePayRequest = (req) => {
    // Redirect to /send with prefilled username & amount
    router.push(
      `/send?to=${encodeURIComponent(req.creatorUsername)}&amount=${encodeURIComponent(
        req.perPersonAmount
      )}&splitId=${encodeURIComponent(req._id)}`
    );
  };

  const displayedContacts = contactQuery.trim()
    ? searchResults
    : frequentContacts;

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-[#e7ede9] text-slate-800 flex items-center justify-center px-4">
        <div className="flex items-center gap-2.5 text-slate-600">
          <Loader2 size={18} className="animate-spin text-emerald-600" />
          <span className="text-sm font-medium">Loading Split Bill...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#e7ede9] text-slate-900 py-8 sm:py-10 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Top Back Link */}
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-slate-300/70 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#0a120e] hover:text-white hover:border-[#0a120e] transition-all shadow-sm"
          >
            <ArrowLeft size={14} />
            Back to Dashboard
          </Link>
        </div>

        {/* 1. Separate Dark Header Card */}
        <header className="rounded-2xl bg-[#0a120e] text-white p-5 sm:p-7 shadow-[0_12px_30px_rgba(6,15,10,0.12)]">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3 py-1 text-[11px] font-semibold text-emerald-300 mb-3">
            <Users size={13} />
            Split Bill
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Split a bill cleanly
          </h1>
          <p className="text-xs sm:text-sm text-gray-300/90 mt-1">
            Divide expenses with Payly contacts or pay incoming split requests
            with one click.
          </p>
        </header>

        {/* 2. Incoming Payment Requests Card */}
        <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <Clock size={17} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 truncate">
                  Payment requests
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  When someone adds you to a split, it shows up here.
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              {incomingRequests.length}
            </span>
          </div>

          {incomingRequests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
              <p className="text-xs text-slate-500">
                No split bill requests yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {incomingRequests.map((req) => (
                <div
                  key={req._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200/80 p-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {req.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      Added by{" "}
                      <span className="font-semibold text-slate-700">
                        {req.creatorName}
                      </span>{" "}
                      (@{req.creatorUsername}) · Total ₹
                      {req.totalAmount.toLocaleString("en-IN")} ÷{" "}
                      {req.totalPeople}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <p className="text-base font-bold text-slate-900 whitespace-nowrap">
                      ₹{req.perPersonAmount.toLocaleString("en-IN")}
                    </p>

                    {req.status === "paid" ? (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 size={14} />
                        Paid
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePayRequest(req)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0a120e] text-white px-4 py-2 text-xs font-semibold hover:bg-emerald-700 transition whitespace-nowrap"
                      >
                        <Send size={13} />
                        Pay now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Create New Split Bill Card */}
        <section className="rounded-2xl bg-[#0d1612] text-white border border-white/10 p-5 sm:p-7 shadow-[0_12px_30px_rgba(6,15,10,0.1)]">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center text-emerald-400">
              <Plus size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Create a new split
              </h2>
              <p className="text-xs text-gray-400">
                Enter the bill total and pick friends to split evenly.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateSplit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Bill title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Dinner at Bandra"
                  className="w-full h-11 px-4 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder:text-gray-500 outline-none focus:border-emerald-400/50 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Total amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  placeholder="e.g. 1200"
                  className="w-full h-11 px-4 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder:text-gray-500 outline-none focus:border-emerald-400/50 transition"
                />
              </div>
            </div>

            {/* Selected Friends Pills */}
            {selectedFriends.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedFriends.map((f) => (
                  <button
                    key={f._id}
                    type="button"
                    onClick={() => toggleFriend(f)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/30 px-3 py-1 text-xs font-medium text-emerald-200 hover:bg-red-500/20 hover:border-red-400/40 hover:text-red-200 transition"
                  >
                    <span>{f.name}</span>
                    <X size={13} />
                  </button>
                ))}
              </div>
            )}

            {/* Contact Picker */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Add friends from Payly contacts
              </label>
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  type="text"
                  value={contactQuery}
                  onChange={(e) => setContactQuery(e.target.value)}
                  placeholder="Search name, @username, or email..."
                  className="w-full h-11 pl-10 pr-10 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder:text-gray-500 outline-none focus:border-emerald-400/50 transition"
                />
                {searching && (
                  <Loader2
                    size={15}
                    className="animate-spin absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400"
                  />
                )}
              </div>

              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {displayedContacts.map((user) => {
                  const picked = selectedFriends.some(
                    (f) => f._id === user._id
                  );
                  return (
                    <button
                      key={user._id}
                      type="button"
                      onClick={() => toggleFriend(user)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                        picked
                          ? "bg-emerald-400/15 border-emerald-400/40 text-white"
                          : "bg-white/[0.03] border-white/10 text-gray-200 hover:bg-white/[0.07]"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-gray-400 truncate">
                          @{user.username}
                        </p>
                      </div>
                      {picked && (
                        <CheckCircle2
                          size={15}
                          className="text-emerald-400 shrink-0"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Per-Person Calculation */}
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-400">
                  Split between{" "}
                  <span className="text-white font-semibold">
                    {divisor} {divisor === 1 ? "person" : "people"}
                  </span>{" "}
                  (including you)
                </p>
                <p className="text-xl font-bold text-emerald-400 mt-0.5">
                  ₹{perPerson.toLocaleString("en-IN")} / person
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto h-11 px-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 text-black text-sm font-bold hover:bg-emerald-300 transition disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send split requests"
                )}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{success}</span>
              </div>
            )}
          </form>
        </section>

        {/* 4. Created Splits Card */}
        {createdSplits.length > 0 && (
          <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-[0_8px_25px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                <ReceiptText size={17} />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Splits you created
              </h2>
            </div>

            <div className="space-y-3">
              {createdSplits.map((split) => (
                <div
                  key={split._id}
                  className="rounded-xl bg-slate-50 border border-slate-200/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <p className="text-sm font-bold text-slate-900">
                      {split.title}
                    </p>
                    <p className="text-xs font-semibold text-slate-600">
                      ₹{split.totalAmount.toLocaleString("en-IN")} total · ₹
                      {split.perPersonAmount.toLocaleString("en-IN")}/person
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {split.participants.map((p) => (
                      <span
                        key={p.user}
                        className={`text-[11px] font-medium px-2.5 py-1 rounded-full border ${
                          p.status === "paid"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        {p.name} ·{" "}
                        {p.status === "paid" ? "Paid" : `₹${p.amount} pending`}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
    