"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { SiGoogle, SiGithub, SiApple } from "@icons-pack/react-simple-icons";

export default function SignInPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(""); // "google" | "github" | ""
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Sign In - Payly";
    if (session) {
      router.replace("/dashboard");
    }
  }, [session, router]);

  async function handleManualSignIn(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    try {
      setLoading(true);
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOAuthSignIn(provider) {
    try {
      setError("");
      setOauthLoading(provider);
      await signIn(provider, { callbackUrl: "/dashboard" });
    } catch {
      setError(`Unable to continue with ${provider}.`);
      setOauthLoading("");
    }
  }

  return (
    <main className="min-h-screen bg-[#050806] text-white flex items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* ================= BACKGROUND ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-250px] left-1/2 -translate-x-1/2 w-[650px] h-[650px] bg-emerald-500/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-200px] left-[-150px] w-[450px] h-[450px] bg-green-500/5 rounded-full blur-[120px]" />
        <div className="absolute top-[35%] right-[-200px] w-[400px] h-[400px] bg-emerald-400/5 rounded-full blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* ================= MAIN CONTAINER ================= */}
      <div className="relative w-full max-w-[440px]">
        {/* ================= LOGO ================= */}
        <Link
          href="/"
          className="flex items-center justify-center gap-3 mb-7 group"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-emerald-400/30 blur-xl rounded-2xl group-hover:bg-emerald-400/50 transition" />
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-300 via-emerald-400 to-green-600 flex items-center justify-center shadow-xl shadow-emerald-500/20 group-hover:scale-105 transition duration-300">
              <Wallet size={22} className="text-black" />
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Pay<span className="text-emerald-400">ly</span>
            </h1>
            <p className="text-[9px] text-gray-500 uppercase tracking-[0.3em]">
              Move money simply
            </p>
          </div>
        </Link>

        {/* ================= SECURITY BADGE ================= */}
        <div className="flex justify-center mb-5">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-400/5 border border-emerald-400/10">
            <ShieldCheck size={13} className="text-emerald-400" />
            <span className="text-[11px] text-emerald-300/80">
              Secure & encrypted
            </span>
          </div>
        </div>

        {/* ================= CARD ================= */}
        <div className="relative">
          <div className="absolute -inset-[1px] rounded-[30px] bg-gradient-to-b from-emerald-400/20 via-white/5 to-transparent" />

          <div className="relative bg-[#0b100d]/95 backdrop-blur-2xl border border-white/[0.08] rounded-[30px] p-7 sm:p-9 shadow-[0_30px_100px_rgba(0,0,0,0.55)]">
            {/* ================= HEADER ================= */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold tracking-tight mb-2">
                Welcome back
                <span className="text-emerald-400">.</span>
              </h2>
              <p className="text-sm text-gray-500">
                Sign in to access your Payly account.
              </p>
            </div>

            {/* ================= LOGIN FORM ================= */}
            <form onSubmit={handleManualSignIn} className="space-y-5">
              {/* EMAIL */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
                  EMAIL ADDRESS
                </label>

                <div className="relative group">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-400 transition"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="you@example.com"
                    required
                    className="w-full h-13 pl-11 pr-4 rounded-2xl bg-white/[0.035] border border-white/[0.08] text-white text-sm placeholder:text-gray-700 outline-none focus:border-emerald-400/40 focus:bg-emerald-400/[0.025] focus:ring-4 focus:ring-emerald-400/[0.04] transition-all"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-gray-400">
                    PASSWORD
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs text-emerald-400 hover:text-emerald-300 transition"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative group">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-emerald-400 transition"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter your password"
                    required
                    className="w-full h-13 pl-11 pr-12 rounded-2xl bg-white/[0.035] border border-white/[0.08] text-white text-sm placeholder:text-gray-700 outline-none focus:border-emerald-400/40 focus:bg-emerald-400/[0.025] focus:ring-4 focus:ring-emerald-400/[0.04] transition-all"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white transition"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* ERROR */}
              {error && (
                <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300">
                  {error}
                </p>
              )}

              {/* REMEMBER ME */}
              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-emerald-400"
                  />
                  <span className="text-xs text-gray-500">
                    Keep me signed in
                  </span>
                </label>
              </div>

              {/* SIGN IN BUTTON */}
              <button
                type="submit"
                disabled={loading || Boolean(oauthLoading)}
                className="relative w-full h-13 flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 text-black text-sm font-bold overflow-hidden shadow-[0_10px_35px_rgba(52,211,153,0.15)] hover:bg-emerald-300 hover:shadow-[0_15px_40px_rgba(52,211,153,0.25)] hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-60 group"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in to Payly</span>
                    <ArrowRight
                      size={17}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </>
                )}
              </button>
            </form>

            {/* ================= DIVIDER ================= */}
            <div className="flex items-center gap-4 my-7">
              <div className="h-px flex-1 bg-white/[0.07]" />
              <span className="text-[10px] font-medium text-gray-600 tracking-widest whitespace-nowrap">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-white/[0.07]" />
            </div>

            {/* ================= SOCIAL LOGIN ================= */}
            <div className="grid grid-cols-3 gap-3">
              {/* GOOGLE */}
              <button
                onClick={() => handleOAuthSignIn("google")}
                disabled={loading || Boolean(oauthLoading)}
                type="button"
                title="Continue with Google"
                className="h-12 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center gap-2 hover:bg-white/[0.07] hover:border-white/[0.15] hover:-translate-y-0.5 transition-all disabled:opacity-50"
              >
                {oauthLoading === "google" ? (
                  <Loader2 size={17} className="animate-spin text-white" />
                ) : (
                  <>
                    <SiGoogle size={19} color="#ffffff" />
                    <span className="hidden sm:block text-xs text-gray-400">
                      Google
                    </span>
                  </>
                )}
              </button>

              {/* GITHUB */}
              <button
                onClick={() => handleOAuthSignIn("github")}
                disabled={loading || Boolean(oauthLoading)}
                type="button"
                title="Continue with GitHub"
                className="h-12 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center gap-2 hover:bg-white/[0.07] hover:border-white/[0.15] hover:-translate-y-0.5 transition-all disabled:opacity-50"
              >
                {oauthLoading === "github" ? (
                  <Loader2 size={17} className="animate-spin text-white" />
                ) : (
                  <>
                    <SiGithub size={19} color="#ffffff" />
                    <span className="hidden sm:block text-xs text-gray-400">
                      GitHub
                    </span>
                  </>
                )}
              </button>

              {/* APPLE (disabled until configured) */}
              <button
                type="button"
                disabled
                title="Apple Sign-In coming soon"
                className="h-12 rounded-xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-center gap-2 opacity-45 cursor-not-allowed"
              >
                <SiApple size={19} color="#ffffff" />
                <span className="hidden sm:block text-xs text-gray-500">
                  Apple
                </span>
              </button>
            </div>

            {/* ================= SIGN UP ================= */}
            <div className="text-center mt-7">
              <p className="text-sm text-gray-600">
                New to Payly?{" "}
                <Link
                  href="/signup"
                  className="text-emerald-400 hover:text-emerald-300 font-semibold transition"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* ================= FOOTER ================= */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mt-6 text-[10px] text-gray-700">
          <span>256-bit encryption</span>
          <span className="w-1 h-1 rounded-full bg-gray-700" />
          <span>Secure payments</span>
          <span className="w-1 h-1 rounded-full bg-gray-700" />
          <span>© 2026 Payly</span>
        </div>
      </div>
    </main>
  );
}
