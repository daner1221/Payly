"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  LogOut,
  AlertCircle,
  LifeBuoy,
  ChevronRight,
  KeyRound,
} from "lucide-react";

export default function SecuritySettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [hasPassword, setHasPassword] = useState(true);
  const [pageLoading, setPageLoading] = useState(true);

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    document.title = "Security Settings - Payly";
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/signin");
      return;
    }

    if (status !== "authenticated") return;

    async function loadSecurityStatus() {
      try {
        const res = await fetch("/api/security/password");
        const data = await res.json();
        if (res.ok) {
          setHasPassword(Boolean(data.hasPassword));
        }
      } catch {
        // Leave default state if check fails
      } finally {
        setPageLoading(false);
      }
    }

    loadSecurityStatus();
  }, [status, router]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
    setSuccess("");
  };

  async function handleUpdatePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (hasPassword && !form.currentPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (form.newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch("/api/security/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Unable to update password.");
      }

      setHasPassword(true);
      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccess(data.message || "Password updated successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading" || pageLoading) {
    return (
      <main className="min-h-screen bg-[#e7ede9] text-slate-800 flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-slate-600">
          <Loader2 size={18} className="animate-spin text-emerald-600" />
          <span className="text-sm font-medium">
            Loading security settings...
          </span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#e7ede9] text-slate-900 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Back Link */}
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
        <header className="rounded-2xl bg-[#0a120e] text-white p-6 sm:p-7 shadow-[0_12px_30px_rgba(6,15,10,0.12)]">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3 py-1 text-[11px] font-semibold text-emerald-300 mb-3">
            <ShieldCheck size={13} />
            Account Security
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Security settings
          </h1>
          <p className="text-sm text-gray-300/90 mt-1">
            Manage your password and session for{" "}
            <span className="text-white font-medium">
              {session?.user?.email}
            </span>
            .
          </p>
        </header>

        {/* 2. Separate White Password Card */}
        <section className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-7 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
              <KeyRound size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {hasPassword ? "Change password" : "Set a password"}
              </h2>
              <p className="text-xs text-slate-500">
                {hasPassword
                  ? "Enter your current password to choose a new one."
                  : "You signed in with Google or GitHub. Add a password for email sign-in."}
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            {hasPassword && (
              <div>
                <label
                  htmlFor="currentPassword"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Current password
                </label>
                <div className="relative">
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type={showCurrent ? "text" : "password"}
                    value={form.currentPassword}
                    onChange={handleChange}
                    placeholder="Enter current password"
                    required
                    className="w-full h-11 pl-4 pr-11 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
                    aria-label={
                      showCurrent
                        ? "Hide current password"
                        : "Show current password"
                    }
                  >
                    {showCurrent ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="newPassword"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                New password
              </label>
              <div className="relative">
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showNew ? "text" : "password"}
                  value={form.newPassword}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                  className="w-full h-11 pl-4 pr-11 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
                  aria-label={
                    showNew ? "Hide new password" : "Show new password"
                  }
                >
                  {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showNew ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter new password"
                minLength={6}
                required
                className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto h-11 px-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a120e] text-white text-sm font-semibold hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_8px_20px_rgba(10,18,14,0.16)]"
              >
                {saving ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Saving...
                  </>
                ) : hasPassword ? (
                  "Update password"
                ) : (
                  "Set password"
                )}
              </button>
            </div>
          </form>
        </section>

        {/* 3. Separate Contact Us Card */}
        <section>
          <Link
            href="/contact"
            className="group flex items-center justify-between gap-4 rounded-2xl bg-white border border-white/10 p-5 sm:p-6 hover:border-emerald-400/40 transition-all shadow-[0_10px_28px_rgba(6,15,10,0.1)]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 border border-emerald-400/20 text-emerald-400">
                <LifeBuoy size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-black ">Contact us</h2>
                <p className="text-xs text-gray-400 truncate mt-0.5">
                  Report a problem, ask a question, or reach Payly support.
                </p>
              </div>
            </div>
            <ChevronRight
              size={18}
              className="text-gray-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0"
            />
          </Link>
        </section>

        {/* 4. Separate Active Session Card */}
        <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_8px_25px_rgba(15,23,42,0.04)]">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Active session</h2>
            <p className="text-xs text-slate-500 mt-1">
              Signed in as {session?.user?.name || session?.user?.email}.
            </p>
          </div>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-all shrink-0"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </section>
      </div>
    </main>
  );
}
