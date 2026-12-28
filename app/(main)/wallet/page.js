"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { getMyTransactions } from "@/actions/transactionactions";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

export default function WalletTransactionsPage() {
  const [baseBalance, setBaseBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [amountInput, setAmountInput] = useState("");
  const [search, setSearch] = useState("");
  const [directionFilter, setDirectionFilter] = useState("all"); // all | received | sent
  const [statusFilter, setStatusFilter] = useState("all"); // all | completed | pending | failed
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [topUpError, setTopUpError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [walletRes, txData] = await Promise.all([
        fetch("/api/wallet", { cache: "no-store" }),
        getMyTransactions(),
      ]);

      if (walletRes.ok) {
        const walletJson = await walletRes.json();
        setBaseBalance(Number(walletJson.balance) || 0);
      }

      setTransactions(Array.isArray(txData) ? txData : []);
    } catch (err) {
      console.error("Wallet & transactions load error:", err);
      setError(err.message || "Unable to load wallet and transactions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    document.title = "Wallet & Transactions - Payly";
    loadData();
  }, []);

  const summary = useMemo(() => {
    let totalReceived = 0;
    let totalSpent = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let failedCount = 0;

    for (const tx of transactions) {
      const status = String(tx.status || "").toLowerCase();
      const amt = Number(tx.amount) || 0;
      const isIncoming = tx.type === "received" || tx.direction === "in";

      if (status === "completed") {
        completedCount += 1;
        if (isIncoming) totalReceived += amt;
        else totalSpent += amt;
      } else if (status === "pending") {
        pendingCount += 1;
      } else {
        failedCount += 1;
      }
    }

    // Accurate net balance: wallet top-ups + all completed received - all completed sent
    const liveBalance = baseBalance + totalReceived - totalSpent;

    return {
      liveBalance,
      totalReceived,
      totalSpent,
      completedCount,
      pendingCount,
      failedCount,
    };
  }, [baseBalance, transactions]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((tx) => {
      const isIncoming = tx.type === "received" || tx.direction === "in";
      const status = String(tx.status || "").toLowerCase();

      const matchesDirection =
        directionFilter === "all" ||
        (directionFilter === "received" ? isIncoming : !isIncoming);

      const matchesStatus =
        statusFilter === "all" || status === statusFilter;

      const matchesSearch =
        !query ||
        String(tx.recipient || "").toLowerCase().includes(query) ||
        String(tx.orderId || "").toLowerCase().includes(query) ||
        String(tx.paymentId || "").toLowerCase().includes(query) ||
        String(tx.message || "").toLowerCase().includes(query);

      return matchesDirection && matchesStatus && matchesSearch;
    });
  }, [transactions, directionFilter, statusFilter, search]);

  async function handleAddMoney(e) {
    e.preventDefault();
    const num = Number(amountInput);

    if (!num || num <= 0) {
      setTopUpError("Please enter a valid amount to add.");
      return;
    }

    try {
      setAdding(true);
      setTopUpError("");
      setMessage("");

      const res = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: num }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to add money.");
      }

      setBaseBalance(Number(data.balance) || 0);
      setAmountInput("");
      setMessage(data.message || "Money added successfully!");
    } catch (err) {
      setTopUpError(err.message || "Something went wrong.");
    } finally {
      setAdding(false);
    }
  }

  const exportCSV = () => {
    if (!filteredTransactions.length) return;

    const rows = [
      ["Type", "Party", "Amount", "Status", "Date", "Order ID", "Payment ID", "Message"],
      ...filteredTransactions.map((item) => {
        const isIncoming = item.type === "received" || item.direction === "in";
        return [
          isIncoming ? "Received" : "Sent",
          item.recipient || "",
          item.amount,
          item.status,
          formatDate(item.date),
          item.orderId || "",
          item.paymentId || "",
          item.message || "",
        ];
      }),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "payly-wallet-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const statusStyle = (status) => {
    if (status === "completed") return "bg-emerald-50 text-emerald-700";
    if (status === "pending") return "bg-amber-50 text-amber-700";
    return "bg-red-50 text-red-600";
  };

  return (
    <main className="min-h-screen bg-[#f5f7f6] px-4 pb-16 pt-28 text-[#0b0f0d] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            

            <p className="mb-1 text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
              Balance & Activity
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Wallet & Transactions
            </h1>
            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Check your balance, add money, and search every payment in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportCSV}
              disabled={!filteredTransactions.length}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f0d] px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Top Grid: Live Wallet Balance + Add Money */}
        <div className="mb-6 grid gap-6 lg:grid-cols-5">
          {/* Live Balance Card */}
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0b0f0d] p-7 text-white sm:p-8 lg:col-span-3">
            <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400">
                  <Wallet size={20} className="text-black" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-300">
                    Available balance
                  </p>
                  <p className="text-xs text-gray-500">
                    Top-ups + Received − Sent
                  </p>
                </div>
              </div>

              <div className="mt-8">
                {loading ? (
                  <div className="h-12 w-56 animate-pulse rounded-xl bg-white/10" />
                ) : (
                  <p className="text-4xl font-bold tracking-tight sm:text-5xl">
                    {formatMoney(summary.liveBalance)}
                  </p>
                )}
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                    <ArrowDownLeft size={14} />
                    Total received
                  </div>
                  <p className="mt-2 text-xl font-bold text-white">
                    {formatMoney(summary.totalReceived)}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-300">
                    <ArrowUpRight size={14} />
                    Total sent
                  </div>
                  <p className="mt-2 text-xl font-bold text-white">
                    {formatMoney(summary.totalSpent)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Add Money Form */}
          <form
            onSubmit={handleAddMoney}
            className="flex flex-col justify-between rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-2"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Top up
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#0b0f0d]">
                Add money to wallet
              </h2>

              <div className="mt-5">
                <label
                  htmlFor="wallet-amount"
                  className="mb-2 block text-xs font-semibold text-gray-500"
                >
                  Amount (₹)
                </label>
                <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50/70 px-4 transition focus-within:border-emerald-500 focus-within:bg-white">
                  <span className="mr-2 text-lg font-bold text-gray-400">₹</span>
                  <input
                    id="wallet-amount"
                    type="number"
                    min="1"
                    max="100000"
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      setTopUpError("");
                      setMessage("");
                    }}
                    placeholder="1000"
                    className="w-full bg-transparent py-3 text-lg font-bold outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setAmountInput(String(amt));
                      setTopUpError("");
                      setMessage("");
                    }}
                    className="rounded-lg bg-[#f5f7f6] px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    +₹{amt.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>

              {topUpError && (
                <p className="mt-3 text-xs font-semibold text-red-600">
                  {topUpError}
                </p>
              )}
              {message && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 size={14} />
                  {message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={adding}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b0f0d] py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {adding ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Plus size={16} />
              )}
              {adding ? "Adding..." : "Add money"}
            </button>
          </form>
        </div>

        {/* 3 Individual Summary Boxes */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm text-gray-500">Total transactions</span>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ArrowUpRight size={20} />
              </div>
            </div>
            <h2 className="text-3xl font-bold">{transactions.length}</h2>
            <p className="mt-2 text-xs text-gray-400">
              All recorded payments
            </p>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm text-gray-500">Successful</span>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CheckCircle2 size={20} />
              </div>
            </div>
            <h2 className="text-3xl font-bold">{summary.completedCount}</h2>
            <p className="mt-2 text-xs text-gray-400">Completed payments</p>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm text-gray-500">Pending / Failed</span>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock3 size={20} />
              </div>
            </div>
            <h2 className="text-3xl font-bold">
              {summary.pendingCount + summary.failedCount}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Awaiting or unsuccessful
            </p>
          </div>
        </div>


        {/* Unified Transaction History */}
        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold">Payment history</h2>
              <p className="mt-1 text-sm text-gray-500">
                Search by recipient, sender, order ID, payment ID, or note.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search recipient or payment ID..."
                className="w-full rounded-xl border border-gray-200 bg-[#f8faf9] py-3 pl-11 pr-10 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Direction & Status Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-7">
            <div className="flex flex-wrap items-center gap-2">
              <div className="mr-2 flex items-center gap-1 rounded-xl bg-[#f5f7f6] p-1">
                {[
                  { label: "All", value: "all" },
                  { label: "Received", value: "received" },
                  { label: "Sent", value: "sent" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setDirectionFilter(item.value)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${directionFilter === item.value
                        ? "bg-white text-gray-900 shadow-xs"
                        : "text-gray-500 hover:text-gray-800"
                      }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <SlidersHorizontal size={15} className="mr-1 text-gray-400" />
              {[
                { label: "All status", value: "all" },
                { label: "Completed", value: "completed" },
                { label: "Pending", value: "pending" },
                { label: "Failed", value: "failed" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${statusFilter === item.value
                      ? "bg-[#0b0f0d] text-white"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <span className="text-xs text-gray-400">
              {filteredTransactions.length} result(s)
            </span>
          </div>

          {/* Loading */}
          {loading && (
            <div className="space-y-4 p-7">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-2xl bg-gray-100"
                />
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="p-10 text-center">
              <XCircle className="mx-auto mb-3 text-red-500" size={36} />
              <h3 className="font-bold">Unable to load transactions</h3>
              <p className="mt-2 text-sm text-gray-500">{error}</p>
              <button
                type="button"
                onClick={loadData}
                className="mt-5 rounded-xl bg-[#0b0f0d] px-5 py-3 text-sm font-semibold text-white"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && filteredTransactions.length === 0 && (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Wallet size={30} />
              </div>

              <h3 className="text-lg font-bold">
                {transactions.length
                  ? "No matching transactions"
                  : "No transactions yet"}
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                {transactions.length
                  ? "Try another search term or reset your filters."
                  : "Your payments and transfers will appear here once you send or receive money."}
              </p>

              {transactions.length ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setDirectionFilter("all");
                    setStatusFilter("all");
                  }}
                  className="mt-5 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Clear filters
                </button>
              ) : (
                <Link
                  href="/send"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-emerald-400"
                >
                  Send money
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          )}

          {/* Desktop table */}
          {!loading && !error && filteredTransactions.length > 0 && (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-[#f8faf9] text-xs uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="px-7 py-4 font-semibold">Party & ID</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-7 py-4 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredTransactions.map((item) => {
                      const isIncoming =
                        item.type === "received" || item.direction === "in";
                      const status = String(item.status || "").toLowerCase();

                      return (
                        <tr
                          key={item.id}
                          className="transition hover:bg-gray-50/80"
                        >
                          <td className="px-7 py-5">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${status === "failed"
                                    ? "bg-red-50 text-red-600"
                                    : status === "pending"
                                      ? "bg-amber-50 text-amber-600"
                                      : isIncoming
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-gray-100 text-gray-700"
                                  }`}
                              >
                                {isIncoming ? (
                                  <ArrowDownLeft size={19} />
                                ) : (
                                  <ArrowUpRight size={19} />
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-gray-900">
                                  {item.recipient ||
                                    (isIncoming ? "Sender" : "Recipient")}
                                </p>
                                <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                                  {item.message ? `${item.message} · ` : ""}
                                  {item.paymentId || item.orderId}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-500">
                            <span className="inline-flex items-center gap-2">
                              <CalendarDays size={15} />
                              {formatDate(item.date)}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(status)}`}
                            >
                              {status === "completed" ? (
                                <CheckCircle2 size={13} />
                              ) : status === "pending" ? (
                                <Clock3 size={13} />
                              ) : (
                                <XCircle size={13} />
                              )}
                              {status}
                            </span>
                          </td>

                          <td
                            className={`whitespace-nowrap px-7 py-5 text-right text-sm font-bold ${status === "failed"
                                ? "text-red-500 line-through"
                                : isIncoming
                                  ? "text-emerald-600"
                                  : "text-gray-900"
                              }`}
                          >
                            {isIncoming ? "+" : "−"} {formatMoney(item.amount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredTransactions.map((item) => {
                  const isIncoming =
                    item.type === "received" || item.direction === "in";
                  const status = String(item.status || "").toLowerCase();

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-gray-100 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${isIncoming
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-100 text-gray-700"
                              }`}
                          >
                            {isIncoming ? (
                              <ArrowDownLeft size={19} />
                            ) : (
                              <ArrowUpRight size={19} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">
                              {item.recipient ||
                                (isIncoming ? "Sender" : "Recipient")}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {formatDate(item.date)}
                            </p>
                          </div>
                        </div>

                        <p
                          className={`shrink-0 text-sm font-bold ${status === "failed"
                              ? "text-red-500 line-through"
                              : isIncoming
                                ? "text-emerald-600"
                                : "text-gray-900"
                            }`}
                        >
                          {isIncoming ? "+" : "−"} {formatMoney(item.amount)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(status)}`}
                        >
                          {status}
                        </span>

                        <span className="max-w-[55%] truncate text-xs text-gray-400">
                          {item.paymentId || item.orderId}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="flex flex-col gap-2 border-t border-gray-100 bg-[#fafcfb] px-5 py-4 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <span>Showing {filteredTransactions.length} transaction(s)</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-600" />
              Your transaction records are securely loaded.
            </span>
          </div>
        </section>

        {/* Footer CTA */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl border border-gray-200 bg-white p-5 sm:flex-row sm:p-6">
          <div>
            <h3 className="font-bold">Need to make another payment?</h3>
            <p className="mt-1 text-sm text-gray-500">
              Send money securely with Payly.
            </p>
          </div>

          <Link
            href="/send"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-emerald-400 sm:w-auto"
          >
            Send money
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}
