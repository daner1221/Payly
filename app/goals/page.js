"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Target,
  Trash2,
  CheckCircle2,
  Wallet,
  X,
} from "lucide-react";

const STORAGE_KEY = "payly_savings_goals";

const DEFAULT_GOALS = [
  {
    id: "goal-laptop",
    title: "New Laptop",
    target: 60000,
    saved: 42000,
    category: "Tech",
  },
];

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Add Goal Modal / Form state
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [category, setCategory] = useState("Personal");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Savings Goals - Payly";
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setGoals(JSON.parse(raw));
      } else {
        setGoals(DEFAULT_GOALS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_GOALS));
      }
    } catch {
      setGoals(DEFAULT_GOALS);
    } finally {
      setLoaded(true);
    }
  }, []);

  const persistGoals = (updated) => {
    setGoals(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const targetNum = Number(target);
    const savedNum = Number(saved || 0);

    if (!cleanTitle) {
      setError("Please enter a goal name.");
      return;
    }
    if (!targetNum || targetNum <= 0) {
      setError("Target amount must be greater than ₹0.");
      return;
    }
    if (savedNum < 0) {
      setError("Saved amount cannot be negative.");
      return;
    }

    const newGoal = {
      id: `goal-${Date.now()}`,
      title: cleanTitle,
      target: targetNum,
      saved: Math.min(savedNum, targetNum),
      category,
    };

    persistGoals([newGoal, ...goals]);
    setTitle("");
    setTarget("");
    setSaved("");
    setCategory("Personal");
    setError("");
    setShowForm(false);
  };

  const handleDeleteGoal = (id) => {
    persistGoals(goals.filter((g) => g.id !== id));
  };

  const handleQuickAdd = (id, amount) => {
    const updated = goals.map((g) => {
      if (g.id !== id) return g;
      return { ...g, saved: Math.min(g.target, g.saved + amount) };
    });
    persistGoals(updated);
  };

  const totalSaved = goals.reduce((sum, g) => sum + (Number(g.saved) || 0), 0);
  const totalTarget = goals.reduce((sum, g) => sum + (Number(g.target) || 0), 0);

  return (
    <main className="min-h-screen bg-[#f5f7f6] text-gray-900 pt-10 pb-14 px-5 sm:px-8">
      <div className="max-w-5xl mx-auto">
        {/* TOP HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-emerald-600 transition mb-3"
            >
              <ArrowLeft size={16} />
              Back to dashboard
            </Link>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
              Savings
            </p>
            <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-[#0b0f0d]">
              Manage goals
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Track your targets, add funds, or remove completed goals.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setError("");
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0b0f0d] text-white text-sm font-semibold hover:bg-emerald-700 transition shrink-0"
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Close" : "Add new goal"}
          </button>
        </div>

        {/* SUMMARY STRIP */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <div className="rounded-[1.75rem] bg-[#0b0f0d] p-6 text-white">
            <p className="text-xs uppercase tracking-wider text-gray-400">
              Total saved
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-emerald-400">
              {formatMoney(totalSaved)}
            </p>
          </div>

          <div className="rounded-[1.75rem] bg-white border border-gray-100 p-6">
            <p className="text-xs uppercase tracking-wider text-gray-400">
              Combined target
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-gray-900">
              {formatMoney(totalTarget)}
            </p>
          </div>

          <div className="rounded-[1.75rem] bg-white border border-gray-100 p-6">
            <p className="text-xs uppercase tracking-wider text-gray-400">
              Active goals
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-gray-900">
              {goals.length}
            </p>
          </div>
        </div>

        {/* ADD GOAL FORM */}
        {showForm && (
          <form
            onSubmit={handleAddGoal}
            className="mb-8 rounded-[2rem] bg-white border border-emerald-100 p-6 sm:p-7 shadow-xs"
          >
            <h2 className="text-lg font-bold text-[#0b0f0d] mb-4">
              Create a savings goal
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Goal Name
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Goa Trip"
                  maxLength={40}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Target Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="60000"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Already Saved (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={saved}
                  onChange={(e) => setSaved(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white transition"
                >
                  <option value="Personal">Personal</option>
                  <option value="Tech">Tech</option>
                  <option value="Travel">Travel</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Education">Education</option>
                </select>
              </div>
            </div>

            {error && (
              <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-black text-sm font-semibold hover:bg-emerald-400 transition"
              >
                <Plus size={16} />
                Save goal
              </button>
            </div>
          </form>
        )}

        {/* GOALS LIST */}
        {loaded && goals.length === 0 ? (
          <div className="rounded-[2rem] bg-white border border-gray-100 p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <Target size={22} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              No savings goals yet
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Create your first goal to start tracking your progress.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b0f0d] text-white text-sm font-semibold hover:bg-emerald-700 transition"
            >
              <Plus size={16} />
              Add new goal
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {goals.map((goal) => {
              const pct = Math.min(
                100,
                Math.round(((Number(goal.saved) || 0) / (Number(goal.target) || 1)) * 100)
              );
              const remaining = Math.max(0, goal.target - goal.saved);
              const completed = pct >= 100;

              return (
                <div
                  key={goal.id}
                  className="rounded-[2rem] bg-[#0b0f0d] p-6 sm:p-7 text-white relative overflow-hidden"
                >
                  <div className="absolute -right-12 -bottom-12 w-40 h-40 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                          {goal.category || "Savings goal"}
                        </span>
                        <h3 className="mt-1 text-xl font-bold">{goal.title}</h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(goal.id)}
                        title="Delete goal"
                        className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-gray-400 hover:text-red-400 hover:border-red-400/30 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-end justify-between mt-7">
                      <div>
                        <p className="text-3xl font-bold">
                          {formatMoney(goal.saved)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          of {formatMoney(goal.target)}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-sm">
                        {completed && <CheckCircle2 size={15} />}
                        {pct}%
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-white/10 mt-4 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-white/10">
                      <p className="text-xs text-gray-400">
                        {completed
                          ? "Goal reached! 🎉"
                          : `${formatMoney(remaining)} more to go`}
                      </p>

                      {!completed && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(goal.id, 1000)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/15 transition"
                          >
                            <Wallet size={12} />
                            +₹1,000
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(goal.id, 5000)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-400 text-black text-xs font-semibold hover:bg-emerald-300 transition"
                          >
                            +₹5,000
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
