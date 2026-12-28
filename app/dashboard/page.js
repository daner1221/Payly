"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import RecentContacts from "@/app/components/RecentContacts";
import { useSession } from "next-auth/react";
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  Wallet,
  QrCode,
  Plus,
  CreditCard,
  Bell,
  ShieldCheck,
  MoreHorizontal,
  Smartphone,
  Target,
  TrendingUp,
  CheckCircle2,
  Zap,
  Clock3,
  XCircle,
} from "lucide-react";
import { getMyTransactions } from "@/actions/transactionactions";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatTransactionDate = (date) => {
  if (!date) return "Date unavailable";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getDynamicHeaderInfo = () => {
  const now = new Date();
  const formattedDate = now.toLocaleDateString("en-IN", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const hour = now.getHours();
  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  return { formattedDate, greeting };
};

const buildSpendingChart = (transactions = [], range = "this_month") => {
  const now = new Date();

  // Count only completed outgoing transactions
  const outgoing = transactions.filter((tx) => {
    const isIncoming = tx.type === "received" || tx.direction === "in";
    const status = String(tx.status || "").toLowerCase();
    return !isIncoming && status === "completed" && tx.date;
  });

  const sumInRange = (start, end) =>
    outgoing.reduce((total, tx) => {
      const d = new Date(tx.date);
      if (d >= start && d < end) {
        return total + (Number(tx.amount) || 0);
      }
      return total;
    }, 0);

  if (range === "last_3_months") {
    const bars = [];
    for (let i = 2; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      bars.push({
        label: start.toLocaleString("en-IN", { month: "short" }),
        amount: sumInRange(start, end),
        active: i === 0,
      });
    }

    const total = bars.reduce((sum, b) => sum + b.amount, 0);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const prevEnd = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const prevTotal = sumInRange(prevStart, prevEnd);

    return {
      bars,
      total,
      prevTotal,
      compareLabel: "previous 3 months",
    };
  }

  // "this_month" or "last_month" → weekly buckets (W1–W5)
  const monthOffset = range === "last_month" ? -1 : 0;
  const monthStart = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + monthOffset + 1, 1);
  const daysInMonth = new Date(
    monthStart.getFullYear(),
    monthStart.getMonth() + 1,
    0
  ).getDate();

  const currentWeek = Math.min(4, Math.floor((now.getDate() - 1) / 7));

  const bars = [0, 1, 2, 3, 4].map((idx) => {
    const startDay = idx * 7 + 1;
    const endDay = Math.min((idx + 1) * 7, daysInMonth) + 1;
    const start = new Date(monthStart.getFullYear(), monthStart.getMonth(), startDay);
    const end = new Date(monthStart.getFullYear(), monthStart.getMonth(), endDay);

    return {
      label: idx === currentWeek && range === "this_month" ? "Now" : `W${idx + 1}`,
      amount: startDay <= daysInMonth ? sumInRange(start, end) : 0,
      active: range === "this_month" ? idx === currentWeek : idx === 4,
    };
  });

  const total = sumInRange(monthStart, monthEnd);
  const prevMonthStart = new Date(monthStart.getFullYear(), monthStart.getMonth() - 1, 1);
  const prevTotal = sumInRange(prevMonthStart, monthStart);

  return {
    bars,
    total,
    prevTotal,
    compareLabel: range === "last_month" ? "the month before" : "last month",
  };
};

const Home = () => {
  const { data: session } = useSession();
  const [profile, setProfile] = useState(null);
  const [imgError, setImgError] = useState(false);

  const name = profile?.name || session?.user?.name || "User";
  const avatarUrl = profile?.image ?? session?.user?.image ?? "";

  const [allTransactions, setAllTransactions] = useState([]);
  const [chartRange, setChartRange] = useState("this_month");
  const [txLoading, setTxLoading] = useState(true);
  const [txError, setTxError] = useState("");
  const [headerInfo, setHeaderInfo] = useState({
    formattedDate: "",
    greeting: "Welcome back",
  });
  const [walletTopUpBalance, setWalletTopUpBalance] = useState(0);

  useEffect(() => {
    fetch("/api/wallet", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setWalletTopUpBalance(Number(data.balance) || 0);
      })
      .catch(() => { });
  }, []);

  const walletStats = useMemo(() => {
    let received = 0;
    let sent = 0;
    for (const tx of allTransactions) {
      if (String(tx.status || "").toLowerCase() !== "completed") continue;
      const amt = Number(tx.amount) || 0;
      const isIncoming = tx.type === "received" || tx.direction === "in";
      if (isIncoming) received += amt;
      else sent += amt;
    }
    return {
      received,
      sent,
      balance: walletTopUpBalance + received - sent,
    };
  }, [allTransactions, walletTopUpBalance]);


  const recentTransactions = allTransactions.slice(0, 4);

  const spendingData = useMemo(
    () => buildSpendingChart(allTransactions, chartRange),
    [allTransactions, chartRange]
  );

  const maxBarAmount = Math.max(...spendingData.bars.map((b) => b.amount), 1);

  const percentDiff =
    spendingData.prevTotal > 0
      ? Math.round(
        ((spendingData.total - spendingData.prevTotal) / spendingData.prevTotal) * 100
      )
      : null;
  const [primaryGoal, setPrimaryGoal] = useState(null);
  const [goalCount, setGoalCount] = useState(0);

  useEffect(() => {
    const loadGoals = () => {
      try {
        const raw = localStorage.getItem("payly_savings_goals");
        if (!raw) {
          setPrimaryGoal(null);
          setGoalCount(0);
          return;
        }

        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPrimaryGoal(parsed[0]);
          setGoalCount(parsed.length);
        } else {
          setPrimaryGoal(null);
          setGoalCount(0);
        }
      } catch {
        setPrimaryGoal(null);
        setGoalCount(0);
      }
    };

    loadGoals();
    window.addEventListener("focus", loadGoals);
    window.addEventListener("storage", loadGoals);

    return () => {
      window.removeEventListener("focus", loadGoals);
      window.removeEventListener("storage", loadGoals);
    };
  }, []);


  useEffect(() => {
    document.title = "Dashboard - Payly";
    const updateDateTime = () => setHeaderInfo(getDynamicHeaderInfo());
    updateDateTime();

    // Refresh every minute so midnight date & morning/afternoon/evening transitions stay live
    const interval = setInterval(updateDateTime, 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function loadTransactions() {
      try {
        setTxLoading(true);
        setTxError("");
        const data = await getMyTransactions();
        setAllTransactions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Dashboard transactions error:", err);
        setTxError(err.message || "Unable to load recent transactions.");
      } finally {
        setTxLoading(false);
      }
    }

    loadTransactions();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setProfile(data);
          setImgError(false);
        }
      } catch (err) {
        console.error("Dashboard profile error:", err);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#f5f7f6] text-gray-900 pt-28 pb-12 px-5 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* =====================================================
            HEADER
        ===================================================== */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
          {/* LEFT - PROFILE + GREETING */}
          <div className="flex items-center gap-4">
            {/* PROFILE PHOTO */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-emerald-200 bg-emerald-50 shadow-sm shrink-0">
              {avatarUrl && !imgError ? (
                <img
                  src={avatarUrl}
                  alt={name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-emerald-100 text-emerald-700 text-xl font-bold">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* GREETING */}
            <div>
              <p className="text-sm text-gray-500 min-h-[20px]">
                {headerInfo.formattedDate}
              </p>
              <h1 className="mt-1 text-3xl md:text-4xl font-bold tracking-tight">
                {name}
              </h1>
              <p className="text-gray-500">
                Here&apos;s your financial overview.
              </p>
            </div>
          </div>


        </div>

        {/* TOP DASHBOARD */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* BALANCE */}
          <div className="lg:col-span-2 rounded-2xl sm:rounded-[2rem] bg-[#0b0f0d] p-5 sm:p-7 lg:p-8 text-white relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute -right-24 -top-28 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
            <div className="absolute -left-20 -bottom-32 w-56 sm:w-72 h-56 sm:h-72 rounded-full bg-emerald-400/5 blur-3xl pointer-events-none" />

            {/* Subtle grid */}
            <div
              className="absolute inset-0 opacity-[0.035] pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />

            <div className="relative z-10">
              {/* TOP */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl sm:rounded-2xl bg-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-400/10">
                    <Wallet size={20} className="text-black sm:w-[22px] sm:h-[22px]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-300 truncate">
                      Total balance
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      Payly Wallet • Available
                    </p>
                  </div>
                </div>

                <Link
                  href="/wallet"
                  className="shrink-0 whitespace-nowrap text-xs font-semibold text-gray-400 hover:text-emerald-400 transition pt-1"
                >
                  View wallet →
                </Link>
              </div>

              {/* BALANCE */}
              <div className="mt-7 sm:mt-10">
                <p className="text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.18em] text-gray-500">
                  Available balance
                </p>

                <div className="flex flex-wrap items-center sm:items-end gap-2.5 sm:gap-4 mt-2">
                  <p className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight break-all sm:break-normal">
                    {formatMoney(walletStats.balance)}
                  </p>

                  <div className="flex items-center gap-1.5 sm:mb-2 px-2.5 py-1 sm:py-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/10 text-emerald-400 text-xs font-semibold shrink-0">
                    <TrendingUp size={13} />
                    12.5%
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  +₹2,740 compared to last month
                </p>
              </div>

              {/* DIVIDER */}
              <div className="h-px bg-white/10 my-6 sm:my-8" />

              {/* STATS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {/* INCOME */}
                <div className="rounded-2xl bg-white/[0.035] border border-white/[0.06] p-3.5 sm:p-4 flex sm:block items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 shrink-0 rounded-lg bg-emerald-400/10 flex items-center justify-center">
                      <ArrowDownLeft size={14} className="text-emerald-400" />
                    </div>
                    <p className="text-xs text-gray-500 truncate">Income</p>
                  </div>
                  <p className="sm:mt-3 text-base sm:text-lg font-semibold whitespace-nowrap">
                    {formatMoney(walletStats.received)}
                  </p>
                </div>

                {/* SPENT */}
                <div className="rounded-2xl bg-white/[0.035] border border-white/[0.06] p-3.5 sm:p-4 flex sm:block items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 shrink-0 rounded-lg bg-white/5 flex items-center justify-center">
                      <ArrowUpRight size={14} className="text-gray-300" />
                    </div>
                    <p className="text-xs text-gray-500 truncate">Spent</p>
                  </div>
                  <p className="sm:mt-3 text-base sm:text-lg font-semibold whitespace-nowrap">
                    {formatMoney(walletStats.sent)}
                  </p>
                </div>

                {/* SAVINGS */}
                <div className="rounded-2xl bg-emerald-400/[0.06] border border-emerald-400/10 p-3.5 sm:p-4 flex sm:block items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 shrink-0 rounded-lg bg-emerald-400/10 flex items-center justify-center">
                      <TrendingUp size={14} className="text-emerald-400" />
                    </div>
                    <p className="text-xs text-gray-500 truncate">Savings</p>
                  </div>
                  <p className="sm:mt-3 text-base sm:text-lg font-semibold text-emerald-400 whitespace-nowrap">
                    ₹5,200
                  </p>
                </div>
              </div>

              {/* BOTTOM INFO */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-5 sm:mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
                  <span className="text-xs text-gray-500">
                    Your wallet is active
                  </span>
                </div>
              </div>
            </div>
          </div>


          {/* QUICK ACTIONS */}
          <div className="bg-white rounded-[2rem] border border-gray-100 p-6">
            <p className="text-xs text-emerald-500 font-semibold uppercase tracking-wider">
              Quick actions
            </p>
            <h2 className="mt-1 text-xl font-bold">Move your money</h2>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <Action
                href="/send"
                icon={<ArrowUpRight size={20} />}
                title="Send"
              />
              <Action
                href="/split"
                icon={<ArrowDownLeft size={20} />}
                title="Splits"
              />
              <Action
                href="/scan"
                icon={<QrCode size={20} />}
                title="Scan & Pay"
              />
              <Action
                href="/wallet"
                icon={<Plus size={20} />}
                title="Add Money"
              />
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-[#f5f7f6] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
                <Zap size={17} className="text-emerald-500" />
              </div>
              <div>
                <p className="text-xs font-semibold">Fast payments</p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Send money in seconds
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SECOND ROW */}
        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          {/* SPENDING GRAPH (DYNAMIC) */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 p-6 sm:p-7">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-emerald-500 font-semibold uppercase tracking-wider">
                  Spending
                </p>
                <h2 className="mt-1 text-xl font-bold">Monthly activity</h2>
              </div>

              <select
                value={chartRange}
                onChange={(e) => setChartRange(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-600 bg-white outline-none focus:border-emerald-400 transition cursor-pointer"
              >
                <option value="this_month">This month</option>
                <option value="last_month">Last month</option>
                <option value="last_3_months">Last 3 months</option>
              </select>
            </div>

            <div className="flex items-end gap-3 sm:gap-5 h-48 mt-8 px-2">
              {txLoading
                ? [1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-2"
                  >
                    <div
                      className="w-full max-w-[38px] rounded-t-xl bg-gray-100 animate-pulse"
                      style={{ height: `${25 + item * 10}%` }}
                    />
                    <span className="h-2.5 w-6 rounded bg-gray-100 animate-pulse" />
                  </div>
                ))
                : spendingData.bars.map((bar) => {
                  const heightPct =
                    bar.amount > 0
                      ? `${Math.max(12, Math.round((bar.amount / maxBarAmount) * 100))}%`
                      : "6%";

                  return (
                    <ChartBar
                      key={bar.label}
                      height={heightPct}
                      label={bar.label}
                      amount={bar.amount}
                      active={bar.active}
                    />
                  );
                })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-5 border-t border-gray-100">
              <div>
                <p className="text-xs text-gray-500">Total spending</p>
                <p className="mt-1 text-xl font-bold">
                  {formatMoney(spendingData.total)}
                </p>
              </div>

              <div
                className={`flex items-center gap-1.5 text-xs font-medium ${percentDiff === null
                  ? "text-gray-500"
                  : percentDiff <= 0
                    ? "text-emerald-600"
                    : "text-amber-600"
                  }`}
              >
                <TrendingUp size={14} />
                {percentDiff === null
                  ? spendingData.total > 0
                    ? `First spending recorded vs ${spendingData.compareLabel}`
                    : "No outgoing payments yet"
                  : percentDiff <= 0
                    ? `${Math.abs(percentDiff)}% less than ${spendingData.compareLabel}`
                    : `${percentDiff}% more than ${spendingData.compareLabel}`}
              </div>
            </div>
          </div>

          <RecentContacts />

        </div>

        {/* THIRD ROW */}
        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          {/* RECENT TRANSACTIONS (DYNAMIC) */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-emerald-500 font-semibold uppercase tracking-wider">
                  Activity
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  Recent transactions
                </h2>
              </div>

              <Link
                href="/wallet"
                className="text-sm text-gray-500 hover:text-emerald-600 transition"
              >
                View all
              </Link>
            </div>

            <div className="mt-5">
              {/* Loading Skeleton */}
              {txLoading && (
                <div className="space-y-3 py-2">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="h-14 animate-pulse rounded-2xl bg-gray-100"
                    />
                  ))}
                </div>
              )}

              {/* Error State */}
              {!txLoading && txError && (
                <div className="py-10 text-center">
                  <XCircle className="mx-auto mb-2 text-red-500" size={28} />
                  <p className="text-sm font-medium text-gray-700">{txError}</p>
                </div>
              )}

              {/* Empty State */}
              {!txLoading && !txError && recentTransactions.length === 0 && (
                <div className="py-10 text-center">
                  <p className="text-sm font-medium text-gray-600">
                    No transactions yet
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Your recent payments will show up here.
                  </p>
                  <Link
                    href="/send"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition"
                  >
                    Send money
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              )}

              {/* Dynamic List */}
              {!txLoading &&
                !txError &&
                recentTransactions.map((item, index) => {
                  const isIncoming = item.type === "received" || item.direction === "in";
                  const statusLabel =
                    item.status === "completed"
                      ? isIncoming
                        ? "Money received"
                        : "Money sent"
                      : item.status === "pending"
                        ? "Pending"
                        : "Failed";

                  return (
                    <Transaction
                      key={item.id || index}
                      icon={
                        item.status === "pending" ? (
                          <Clock3 size={18} />
                        ) : item.status === "failed" ? (
                          <XCircle size={18} />
                        ) : isIncoming ? (
                          <ArrowDownLeft size={18} />
                        ) : (
                          <ArrowUpRight size={18} />
                        )
                      }
                      name={item.recipient || "Unknown"}
                      type={item.message || statusLabel}
                      date={formatTransactionDate(item.date)}
                      amount={`${isIncoming ? "+" : "−"} ${formatMoney(item.amount)}`}
                      negative={!isIncoming}
                      status={item.status}
                      last={index === recentTransactions.length - 1}
                    />
                  );
                })}
            </div>
          </div>
          {/* SAVINGS GOAL (DYNAMIC) */}
          <div className="bg-[#0b0f0d] rounded-[2rem] p-6 sm:p-7 text-white relative overflow-hidden">
            <div className="absolute -right-16 -bottom-16 w-48 h-48 rounded-full bg-emerald-400/10 blur-3xl" />

            <div className="relative z-10 h-full flex flex-col justify-between">
              {primaryGoal ? (
                <>
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                        {primaryGoal.category || "Savings goal"}
                        {goalCount > 1 ? ` • +${goalCount - 1} more` : ""}
                      </p>
                      <h2 className="mt-1 text-xl font-bold truncate max-w-[200px]">
                        {primaryGoal.title}
                      </h2>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">
                      <Target size={19} className="text-emerald-400" />
                    </div>
                  </div>

                  {(() => {
                    const saved = Number(primaryGoal.saved) || 0;
                    const target = Math.max(1, Number(primaryGoal.target) || 1);
                    const pct = Math.min(100, Math.round((saved / target) * 100));
                    const remaining = Math.max(0, target - saved);

                    return (
                      <>
                        <div className="flex items-end justify-between mt-8">
                          <div>
                            <p className="text-3xl font-bold">{formatMoney(saved)}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              of {formatMoney(target)}
                            </p>
                          </div>

                          <p className="text-emerald-400 font-semibold">{pct}%</p>
                        </div>

                        <div className="h-2 rounded-full bg-white/10 mt-5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <p className="text-xs text-gray-500 mt-5">
                          {pct >= 100
                            ? "Goal reached!"
                            : `${formatMoney(remaining)} more to reach your goal.`}
                        </p>
                      </>
                    );
                  })()}
                </>
              ) : (
                <div>
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                        Savings goal
                      </p>
                      <h2 className="mt-1 text-xl font-bold">No active goal</h2>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                      <Target size={19} className="text-emerald-400" />
                    </div>
                  </div>

                  <p className="text-sm text-gray-400 mt-8 leading-relaxed">
                    Set a target for a trip, gadget, or emergency fund to track your
                    savings right here.
                  </p>
                </div>
              )}

              <Link
                href="/goals"
                className="block text-center w-full mt-6 py-3 rounded-xl bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition"
              >
                {primaryGoal ? "Manage goals" : "Create a goal"}
              </Link>
            </div>
          </div>



        </div>

        

        {/* SECURITY STRIP */}
        <div className="mt-6 rounded-2xl sm:rounded-[2rem] bg-emerald-50 border border-emerald-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 w-full">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-white flex items-center justify-center shadow-sm">
              <ShieldCheck size={19} className="text-emerald-500" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                Your account is secure
              </p>
              <p className="text-xs text-gray-500 mt-0.5 truncate">
                Manage your account
              </p>
            </div>
          </div>

          <Link
            href="/security"
            className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center sm:justify-start text-sm font-semibold text-emerald-600 hover:text-emerald-700 bg-white sm:bg-transparent border border-emerald-200 sm:border-0 rounded-xl px-4 py-2 sm:p-0 whitespace-nowrap transition"
          >
            Security settings →
          </Link>
        </div>

      </div>
    </main>
  );
};

/* =====================================================
   ACTION
===================================================== */
const Action = ({ href, icon, title }) => {
  return (
    <Link
      href={href}
      className="group p-4 rounded-2xl bg-[#f5f7f6] hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition"
    >
      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-sm group-hover:scale-105 transition">
        {icon}
      </div>
      <p className="mt-3 text-sm font-semibold">{title}</p>
    </Link>
  );
};

/* =====================================================
   CHART BAR
===================================================== */
const ChartBar = ({ height, label, amount = 0, active }) => {
  return (
    <div className="group relative flex-1 h-full flex flex-col items-center justify-end gap-2">
      {/* Hover Tooltip */}
      <div className="pointer-events-none absolute -top-9 opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap rounded-lg bg-[#0b0f0d] px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
        {formatMoney(amount)}
      </div>

      <div
        className={`w-full max-w-[38px] rounded-t-xl transition-all duration-300 ${amount === 0
          ? "bg-gray-100"
          : active
            ? "bg-emerald-400 group-hover:bg-emerald-500"
            : "bg-emerald-100 group-hover:bg-emerald-300"
          }`}
        style={{ height }}
      />
      <span
        className={`text-[10px] font-medium ${active ? "text-emerald-600" : "text-gray-400"
          }`}
      >
        {label}
      </span>
    </div>
  );
};

/* =====================================================
   TRANSACTION
===================================================== */
const Transaction = ({
  icon,
  name,
  type,
  date,
  amount,
  negative,
  status,
  last,
}) => {
  const iconStyle =
    status === "failed"
      ? "bg-red-50 text-red-600"
      : status === "pending"
        ? "bg-amber-50 text-amber-600"
        : negative
          ? "bg-gray-100 text-gray-600"
          : "bg-emerald-50 text-emerald-600";

  return (
    <div
      className={`flex items-center justify-between gap-4 py-4 ${!last ? "border-b border-gray-100" : ""
        }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${iconStyle}`}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{name}</p>
          <p className="text-xs text-gray-500 mt-1 truncate">
            {type} · {date}
          </p>
        </div>
      </div>

      <p
        className={`text-sm font-semibold shrink-0 ${status === "failed"
          ? "text-red-500 line-through"
          : negative
            ? "text-gray-900"
            : "text-emerald-600"
          }`}
      >
        {amount}
      </p>
    </div>
  );
};

/* =====================================================
   CONTACT
===================================================== */
const Contact = ({ name, initials, color }) => {
  return (
    <Link
      href="/send"
      className="flex items-center justify-between p-2 rounded-xl hover:bg-[#f5f7f6] transition"
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ${color}`}
        >
          {initials}
        </div>

        <div>
          <p className="text-sm font-semibold">{name}</p>
          <p className="text-xs text-gray-500 mt-0.5">Payly contact</p>
        </div>
      </div>

      <ArrowUpRight size={16} className="text-gray-400" />
    </Link>
  );
};

/* =====================================================
   PAYMENT METHOD
===================================================== */
const PaymentMethod = ({ icon, title, subtitle, active }) => {
  return (
    <div
      className={`flex items-center gap-4 p-4 rounded-2xl border ${active
        ? "border-emerald-200 bg-emerald-50"
        : "border-gray-100 bg-[#f5f7f6]"
        }`}
    >
      <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-gray-700 shadow-sm">
        {icon}
      </div>

      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
      </div>

      {active && (
        <CheckCircle2 size={17} className="ml-auto text-emerald-500" />
      )}
    </div>
  );
};

export default Home;
