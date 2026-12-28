"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  Send,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  ArrowUpRight,
} from "lucide-react";

export default function ContactUsPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText("+917039196035");
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/contact-us", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e7ede9] text-slate-900 px-4 py-8 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="mx-auto w-full max-w-5xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-sm border border-slate-300/60 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#0a120e] hover:text-white hover:border-[#0a120e] transition-all shadow-sm"
          >
            <ArrowLeft size={14} />
            Back to Payly
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300/70 px-3 py-1 text-[11px] font-semibold text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Support Online
          </span>
        </div>

        {/* Unified Split-Panel Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[30px] border border-slate-300/60 shadow-[0_25px_70px_rgba(6,15,10,0.14)] bg-white">
          {/* LEFT: Dark Obsidian-Emerald Info Panel */}
          <div className="lg:col-span-5 relative overflow-hidden bg-gradient-to-b from-[#0b1410] via-[#09110d] to-[#050907] p-7 sm:p-9 text-white flex flex-col justify-between">
            {/* Ambient Glows */}
            <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />

            <div className="relative space-y-7">
              {/* Heading */}
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3 py-1 text-[11px] font-semibold text-emerald-300 mb-4">
                  <ShieldCheck size={13} />
                  Payly Support
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white">
                  Get in touch
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-300/90">
                  Have a question about payments, security, or found a bug? Reach
                  out directly or drop a report on the right.
                </p>
              </div>

              {/* Direct Contact Rows */}
              <div className="space-y-3">
                {/* Founder */}
                <div className="flex items-center gap-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400">
                    <User size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-400">
                      Founder & Developer
                    </p>
                    <p className="text-sm font-semibold text-white truncate">
                      Suraj Dalvi
                    </p>
                  </div>
                </div>

                {/* Phone with Copy Button */}
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 hover:border-emerald-400/35 transition">
                  <a
                    href="tel:+917039196035"
                    className="flex items-center gap-3.5 min-w-0"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400">
                      <Phone size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-400">
                        Phone / Support
                      </p>
                      <p className="text-sm font-semibold text-white truncate">
                        +91 7039196035
                      </p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    title="Copy number"
                    className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-gray-300 hover:bg-emerald-400 hover:text-black transition"
                  >
                    {copiedPhone ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>

                {/* Email */}
                <a
                  href="mailto:support@payly.app"
                  className="group flex items-center justify-between gap-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 hover:border-emerald-400/35 transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400">
                      <Mail size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-400">Email</p>
                      <p className="text-sm font-semibold text-white truncate">
                        danerdalvi@gmail.com
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-gray-500 group-hover:text-emerald-400 transition"
                  />
                </a>

                {/* Location */}
                <div className="flex items-center gap-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400">
                    <MapPin size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-400">Headquarters</p>
                    <p className="text-sm font-semibold text-white truncate">
                      Mumbai, Maharashtra, India
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Meta Strip */}
            <div className="relative mt-8 pt-5 border-t border-white/10 grid grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-2 text-gray-300">
                <Calendar size={14} className="text-emerald-400 shrink-0" />
                <span>Est. 2026</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Clock size={14} className="text-emerald-400 shrink-0" />
                <span>9 AM – 8 PM IST</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Crisp Light Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-10 bg-white flex flex-col justify-center">
            <div className="mb-7">
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Report a problem or send a message
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Messages go straight to Suraj&apos;s inbox — usually replies
                within 24 hours.
              </p>
            </div>

            {submitted ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-9 text-center">
                <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-[0_10px_25px_rgba(16,185,129,0.3)]">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Message Sent!
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 max-w-sm mx-auto">
                  Thanks for reaching out. Your report has been emailed to Suraj
                  and he&apos;ll get back to you soon.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0a120e] px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Payment issue, bug report, feature request..."
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Message
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Describe the problem or how we can help..."
                    className="w-full resize-none rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
                  <p className="text-[11px] text-slate-400">
                    Protected by direct SMTP delivery to Payly support.
                  </p>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a120e] px-7 py-3 text-sm font-semibold text-white hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-[0_10px_25px_rgba(10,18,14,0.2)]"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
