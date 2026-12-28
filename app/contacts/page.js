"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Search,
  Send,
  Users,
  Clock,
  X,
  Loader2,
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  ReceiptText,
} from "lucide-react";

export default function ContactsPage() {
  const { status } = useSession();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [frequentContacts, setFrequentContacts] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  // Selected contact + transaction history
  const [selectedUser, setSelectedUser] = useState(null);
  const [showMobileDetail, setShowMobileDetail] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [txLoading, setTxLoading] = useState(false);

  useEffect(() => {
    document.title = "Contacts - Payly";
  }, []);

  const loadContacts = useCallback(async (searchText = "") => {
    try {
      if (searchText) setSearching(true);
      else setLoading(true);

      const url = searchText
        ? `/api/contacts?q=${encodeURIComponent(searchText)}`
        : "/api/contacts";

      const res = await fetch(url);
      const data = await res.json();

      if (res.ok) {
        setFrequentContacts(data.frequentContacts || []);
        setSearchResults(data.searchResults || []);

        // Auto-select first frequent contact on initial load (desktop detail panel)
        if (!searchText && !selectedUser && data.frequentContacts?.length > 0) {
          setSelectedUser(data.frequentContacts[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch contacts:", err);
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }, [selectedUser]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/signin");
      return;
    }
    if (status === "authenticated") {
      loadContacts("");
    }
  }, [status, router, loadContacts]);

  // Debounced live search
  useEffect(() => {
    if (status !== "authenticated") return;
    const trimmed = query.trim();

    if (!trimmed) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(() => {
      loadContacts(trimmed);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, status, loadContacts]);

  // Fetch transaction history whenever selectedUser changes
  useEffect(() => {
    if (!selectedUser?._id) {
      setTransactions([]);
      return;
    }

    let cancelled = false;
    async function fetchHistory() {
      try {
        setTxLoading(true);
        const res = await fetch(`/api/contacts?withUser=${selectedUser._id}`);
        const data = await res.json();
        if (!cancelled && res.ok) {
          setTransactions(data.transactions || []);
        }
      } catch (err) {
        console.error("Failed to load contact transactions:", err);
      } finally {
        if (!cancelled) setTxLoading(false);
      }
    }

    fetchHistory();
    return () => {
      cancelled = true;
    };
  }, [selectedUser]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setShowMobileDetail(true);
  };

  const handlePay = (user) => {
    router.push(`/send?to=${encodeURIComponent(user.username)}`);
  };

  const getInitial = (user) =>
    (user?.name || user?.username || "P").charAt(0).toUpperCase();

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const displayedList = query.trim() ? searchResults : frequentContacts;

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-[#050806] text-white flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-gray-400">
          <Loader2 size={20} className="animate-spin text-emerald-400" />
          <span className="text-sm">Loading contacts...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050806] text-white pt-8 sm:pt-14 pb-12 sm:pb-16 px-3 sm:px-6 relative overflow-x-hidden">
      {/* Ambient Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-220px] left-1/2 -translate-x-1/2 w-[500px] sm:w-[650px] h-[500px] sm:h-[650px] bg-emerald-500/10 rounded-full blur-[150px]" />
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition mb-3"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Contacts<span className="text-emerald-400">.</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Select a contact to view your payment history or pay via Razorpay.
          </p>
        </div>

        {/* Split Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-5 sm:gap-6 items-start">
          {/* LEFT PANEL: Search + Contact List */}
          <div
            className={`min-w-0 rounded-2xl sm:rounded-[28px] bg-[#0b100d]/95 border border-white/[0.08] p-4 sm:p-5 ${
              showMobileDetail ? "hidden lg:block" : "block"
            }`}
          >
            {/* Search Input */}
            <div className="relative mb-4 sm:mb-5">
              <Search
                size={17}
                className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, @id, or email..."
                className="w-full h-11 pl-10 sm:pl-11 pr-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm placeholder:text-gray-600 outline-none focus:border-emerald-400/40 transition"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Section Label */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {query.trim() ? (
                  <>
                    <Users size={14} className="text-emerald-400" />
                    <span>Search Results</span>
                  </>
                ) : (
                  <>
                    <Clock size={14} className="text-emerald-400" />
                    <span>Frequently Contacted</span>
                  </>
                )}
              </div>
              {searching && (
                <Loader2 size={14} className="animate-spin text-emerald-400" />
              )}
            </div>

            {/* List */}
            {displayedList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center">
                <p className="text-xs text-gray-400">
                  {query.trim()
                    ? `No users found for "${query.trim()}".`
                    : "No frequent contacts yet. Search above to find someone."}
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[60vh] lg:max-h-[520px] overflow-y-auto pr-1">
                {displayedList.map((user) => {
                  const isSelected = selectedUser?._id === user._id;
                  return (
                    <button
                      key={user._id}
                      type="button"
                      onClick={() => handleSelectUser(user)}
                      className={`w-full text-left flex items-center justify-between gap-3 p-3 rounded-2xl border transition ${
                        isSelected
                          ? "bg-emerald-400/10 border-emerald-400/30"
                          : "bg-white/[0.02] border-transparent hover:bg-white/[0.05] hover:border-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt={user.name}
                            className="w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-emerald-400/15 border border-emerald-400/20 flex items-center justify-center text-emerald-300 font-bold text-sm shrink-0">
                            {getInitial(user)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            @{user.username}
                          </p>
                        </div>
                      </div>

                      {user.txCount ? (
                        <span className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                          {user.txCount} tx
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT PANEL: Selected Contact + Transaction History */}
          <div
            className={`min-w-0 rounded-2xl sm:rounded-[28px] bg-[#0b100d]/95 border border-white/[0.08] p-4 sm:p-6 lg:p-7 min-h-[360px] lg:min-h-[420px] ${
              showMobileDetail ? "block" : "hidden lg:block"
            }`}
          >
            {/* Mobile Back to Contacts List */}
            {showMobileDetail && (
              <button
                type="button"
                onClick={() => setShowMobileDetail(false)}
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 mb-4"
              >
                <ArrowLeft size={15} />
                Back to contacts
              </button>
            )}

            {!selectedUser ? (
              <div className="h-full min-h-[300px] sm:min-h-[340px] flex flex-col items-center justify-center text-center px-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center mb-4">
                  <Users size={24} className="text-emerald-400" />
                </div>
                <p className="text-base font-semibold text-white">
                  Select a contact
                </p>
                <p className="text-xs text-gray-500 mt-1 max-w-xs">
                  Search for anyone on Payly or pick a frequent contact to view past transactions and pay via Razorpay.
                </p>
              </div>
            ) : (
              <div>
                {/* Contact Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-white/[0.08]">
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    {selectedUser.image ? (
                      <img
                        src={selectedUser.image}
                        alt={selectedUser.name}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-400/15 border border-emerald-400/20 flex items-center justify-center text-emerald-300 font-bold text-lg sm:text-xl shrink-0">
                        {getInitial(selectedUser)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="text-lg sm:text-xl font-bold text-white truncate">
                        {selectedUser.name}
                      </h2>
                      <p className="text-xs sm:text-sm text-emerald-400 truncate">
                        @{selectedUser.username}
                      </p>
                      <p className="text-[11px] sm:text-xs text-gray-500 truncate mt-0.5">
                        {selectedUser.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePay(selectedUser)}
                    className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-400 text-black text-sm font-bold hover:bg-emerald-300 transition shadow-lg shadow-emerald-500/15"
                  >
                    <Send size={16} />
                    Pay with Razorpay
                  </button>
                </div>

                {/* Transaction History */}
                <div className="mt-5 sm:mt-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <ReceiptText size={17} className="text-emerald-400 shrink-0" />
                      <h3 className="text-sm font-semibold text-white">
                        Transaction History
                      </h3>
                    </div>
                    <span className="text-xs text-gray-500 shrink-0">
                      {transactions.length} record{transactions.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  {txLoading ? (
                    <div className="py-12 flex items-center justify-center gap-2 text-gray-400 text-sm">
                      <Loader2 size={18} className="animate-spin text-emerald-400" />
                      <span>Loading transactions...</span>
                    </div>
                  ) : transactions.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 p-8 sm:p-10 text-center">
                      <p className="text-sm text-gray-400">
                        No transactions with {selectedUser.name} yet.
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        Click &ldquo;Pay with Razorpay&rdquo; above to send your first payment.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[55vh] lg:max-h-[380px] overflow-y-auto pr-1">
                      {transactions.map((tx) => {
                        const isIn = tx.direction === "in";
                        return (
                          <div
                            key={tx._id}
                            className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white/[0.025] border border-white/[0.06]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                  isIn
                                    ? "bg-emerald-400/15 text-emerald-400"
                                    : "bg-white/10 text-gray-300"
                                }`}
                              >
                                {isIn ? (
                                  <ArrowDownLeft size={18} />
                                ) : (
                                  <ArrowUpRight size={18} />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-medium text-white truncate">
                                  {tx.message ||
                                    (isIn
                                      ? `Received from ${selectedUser.name}`
                                      : `Paid to ${selectedUser.name}`)}
                                </p>
                                <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 truncate">
                                  {formatDate(tx.createdAt)} ·{" "}
                                  <span className="capitalize">{tx.status}</span>
                                </p>
                              </div>
                            </div>

                            <p
                              className={`text-xs sm:text-sm font-bold shrink-0 whitespace-nowrap ${
                                isIn ? "text-emerald-400" : "text-white"
                              }`}
                            >
                              {isIn ? "+" : "-"}₹
                              {tx.amount.toLocaleString("en-IN")}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
