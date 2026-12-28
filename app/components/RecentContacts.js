"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, ArrowUpRight, Loader2 } from "lucide-react";

export default function RecentContacts() {
  const router = useRouter();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadRecent() {
      try {
        const res = await fetch("/api/contacts");
        const data = await res.json();

        if (!cancelled && res.ok) {
          // Sort strictly by most recently interacted and show top 5
          const recent = [...(data.frequentContacts || [])]
            .sort((a, b) => new Date(b.lastPaidAt) - new Date(a.lastPaidAt))
            .slice(0, 6);

          setContacts(recent);
        }
      } catch (err) {
        console.error("Failed to load recent contacts:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRecent();
    return () => {
      cancelled = true;
    };
  }, []);

  const getInitial = (user) =>
    (user?.name || user?.username || "P").charAt(0).toUpperCase();

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#070b09]/95 border border-white/[0.09] p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl">
      {/* Subtle Ambient Top Glow */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Header */}
      <div className="relative flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.08)]">
            <Users size={17} />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-white">
              Recent Contacts
            </h3>
            <p className="text-[11px] text-gray-400">
              Tap to send via Razorpay
            </p>
          </div>
        </div>

        <Link
          href="/contacts"
          className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] border border-white/[0.1] px-3 py-1.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-400/15 hover:border-emerald-400/35 hover:text-emerald-200 transition-all"
        >
          View all
          <ArrowUpRight size={13} />
        </Link>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="relative py-8 flex items-center justify-center gap-2.5 text-gray-400 text-xs">
          <Loader2 size={16} className="animate-spin text-emerald-400" />
          <span>Loading recent contacts...</span>
        </div>
      ) : contacts.length === 0 ? (
        /* Empty State */
        <div className="relative rounded-2xl border border-dashed border-white/10 bg-white/[0.015] py-8 px-4 text-center">
          <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
            <Users size={18} />
          </div>
          <p className="text-xs font-medium text-gray-300">
            No recent contacts yet.
          </p>
          <Link
            href="/contacts"
            className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
          >
            Find someone to pay
            <ArrowUpRight size={13} />
          </Link>
        </div>
      ) : (
        /* Dynamic Recent Contacts Row */
        <div className="relative flex items-center gap-3.5 overflow-x-auto pt-2 pb-1">
          {contacts.map((user) => (
            <button
              key={user._id}
              type="button"
              onClick={() =>
                router.push(`/send?to=${encodeURIComponent(user.username)}`)
              }
              className="group relative flex flex-col items-center gap-2.5 shrink-0 w-[96px] rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-3.5 hover:bg-emerald-400/[0.07] hover:border-emerald-400/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
              title={`Pay ${user.name} (@${user.username})`}
            >
              {/* Avatar Wrapper */}
              <div className="relative">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-13 w-13 rounded-2xl object-cover border border-white/20 ring-2 ring-transparent group-hover:border-emerald-400/70 group-hover:ring-emerald-400/20 transition-all"
                  />
                ) : (
                  <div className="h-13 w-13 rounded-2xl bg-gradient-to-br from-emerald-400/25 to-teal-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 font-bold text-lg shadow-inner group-hover:from-emerald-400 group-hover:to-emerald-300 group-hover:text-black group-hover:shadow-[0_8px_25px_rgba(52,211,153,0.3)] transition-all">
                    {getInitial(user)}
                  </div>
                )}

                {/* Tiny Hover Pay Indicator */}
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-black opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all shadow-md">
                  <ArrowUpRight size={11} strokeWidth={3} />
                </span>
              </div>

              {/* Name & @handle */}
              <div className="w-full text-center">
                <span className="block text-[13px] font-semibold text-white truncate transition">
                  {user.name?.split(" ")[0] || user.username}
                </span>
                <span className="block text-[11px] text-gray-400 group-hover:text-emerald-300 truncate transition mt-0.5">
                  @{user.username}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
