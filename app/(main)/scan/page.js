"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { QRCodeCanvas } from "qrcode.react";
import { Html5Qrcode } from "html5-qrcode";
import {
  ArrowLeft,
  QrCode,
  ScanLine,
  Camera,
  ImagePlus,
  Download,
  Copy,
  Check,
  Share2,
  Loader2,
  IndianRupee,
  ShieldCheck,
  AlertCircle,
  X,
} from "lucide-react";

export default function MyQrPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const qrWrapperRef = useRef(null);
  const scannerRef = useRef(null);
  const fileInputRef = useRef(null);

  const [origin, setOrigin] = useState("");
  const [mode, setMode] = useState("my-qr"); // "my-qr" | "scan"
  const [customAmount, setCustomAmount] = useState("");
  const [copied, setCopied] = useState(false);

  // Scanner states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [scanError, setScanError] = useState("");
  const [scanLoading, setScanLoading] = useState(false);

  useEffect(() => {
    document.title = "My QR & Scan - Payly";
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/signin");
    }
  }, [status, router]);

  // Stop camera cleanly on unmount or tab switch
  const stopCamera = async () => {
    try {
      if (scannerRef.current && scannerRef.current.isScanning) {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      }
    } catch {
      // Ignore cleanup errors
    } finally {
      setIsCameraActive(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Parse decoded QR text and redirect to /send
  const handleDecodedText = async (decodedText) => {
    setScanError("");
    const text = (decodedText || "").trim();

    if (!text) {
      setScanError("Could not read a valid QR code.");
      return;
    }

    // 1. Full URL (e.g., https://payly.app/send?to=suraj&amount=500)
    try {
      const url = new URL(text);
      if (url.pathname === "/send" && url.searchParams.get("to")) {
        await stopCamera();
        router.push(`/send${url.search}`);
        return;
      }
    } catch {
      // Not a full URL — check relative path below
    }

    // 2. Relative path (e.g., /send?to=suraj)
    if (text.startsWith("/send?to=")) {
      await stopCamera();
      router.push(text);
      return;
    }

    // 3. Raw username fallback (e.g., @suraj or suraj)
    if (/^@?[a-zA-Z0-9._-]{2,40}$/.test(text)) {
      await stopCamera();
      const cleanUser = text.replace(/^@/, "");
      router.push(`/send?to=${encodeURIComponent(cleanUser)}`);
      return;
    }

    setScanError("This doesn't look like a valid Payly payment QR code.");
  };

  const startCamera = async () => {
    setScanError("");
    setScanLoading(true);

    try {
      await stopCamera();

      const html5QrCode = new Html5Qrcode("payly-qr-reader");
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const size = Math.floor(minEdge * 0.7);
            return { width: size, height: size };
          },
        },
        (decodedText) => {
          handleDecodedText(decodedText);
        },
        () => { }
      );


      setIsCameraActive(true);
    } catch (err) {
      setScanError(
        err?.message?.includes("Permission") || err?.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access or upload from gallery."
          : "Unable to start camera on this device. Try uploading from gallery instead."
      );
      setIsCameraActive(false);
    } finally {
      setScanLoading(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanError("");
    setScanLoading(true);

    try {
      await stopCamera();
      const html5QrCode = new Html5Qrcode("payly-qr-file-reader");
      const decodedText = await html5QrCode.scanFile(file, true);
      await html5QrCode.clear();
      await handleDecodedText(decodedText);
    } catch {
      setScanError("No readable QR code found in that image. Try another photo.");
    } finally {
      setScanLoading(false);
      e.target.value = "";
    }
  };

  const handleSwitchMode = async (nextMode) => {
    setScanError("");
    if (nextMode !== "scan") {
      await stopCamera();
    }
    setMode(nextMode);
  };

  if (status === "loading" || !origin) {
    return (
      <main className="min-h-screen bg-[#e7ede9] text-slate-800 flex items-center justify-center px-4">
        <div className="flex items-center gap-2.5 text-slate-600">
          <Loader2 size={18} className="animate-spin text-emerald-600" />
          <span className="text-sm font-medium">Loading Payly QR...</span>
        </div>
      </main>
    );
  }

  const user = session?.user;
  const username =
    user?.username || (user?.email ? user.email.split("@")[0] : "payly-user");
  const displayName = user?.name || username;

  const parsedAmount = Number(customAmount);
  const hasValidAmount =
    customAmount.trim() !== "" &&
    Number.isFinite(parsedAmount) &&
    parsedAmount > 0 &&
    parsedAmount <= 100000;

  const payPath = hasValidAmount
    ? `/send?to=${encodeURIComponent(username)}&amount=${encodeURIComponent(
      parsedAmount
    )}`
    : `/send?to=${encodeURIComponent(username)}`;

  const payUrl = `${origin}${payPath}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownload = () => {
    const canvas = qrWrapperRef.current?.querySelector("canvas");
    if (!canvas) return;
    const pngUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `payly-qr-${username}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Pay ${displayName} on Payly`,
          text: hasValidAmount
            ? `Pay ₹${parsedAmount.toLocaleString("en-IN")} to ${displayName} (@${username}) on Payly:`
            : `Pay ${displayName} (@${username}) instantly on Payly:`,
          url: payUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopy();
    }
  };

  return (
    <main className="min-h-screen bg-[#e7ede9] text-slate-900  py-8 sm:py-10 px-3 sm:px-6">
      <div className="max-w-3xl pt-20 mx-auto space-y-5">


        {/* 1. Separate Dark Header Card */}
        <header className="rounded-2xl bg-[#0a120e] text-white p-5 sm:p-7 shadow-[0_12px_30px_rgba(6,15,10,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3 py-1 text-[11px] font-semibold text-emerald-300 mb-3">
              {mode === "my-qr" ? <QrCode size={13} /> : <ScanLine size={13} />}
              {mode === "my-qr" ? "My QR" : "Scan & Pay"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {mode === "my-qr" ? "Receive money instantly" : "Scan a Payly QR"}
            </h1>
            <p className="text-xs sm:text-sm text-gray-300/90 mt-1">
              {mode === "my-qr"
                ? "Share or download your unique QR code so friends can pay you."
                : "Use your camera or pick a QR image from your gallery to pay."}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-xl bg-white/[0.08] border border-white/10 p-1 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={() => handleSwitchMode("my-qr")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${mode === "my-qr"
                ? "bg-emerald-400 text-black shadow-sm"
                : "text-gray-300 hover:text-white"
                }`}
            >
              <QrCode size={14} />
              My QR
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode("scan")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${mode === "scan"
                ? "bg-emerald-400 text-black shadow-sm"
                : "text-gray-300 hover:text-white"
                }`}
            >
              <ScanLine size={14} />
              Scan QR
            </button>
          </div>
        </header>

        {/* MODE 1: MY QR */}
        {mode === "my-qr" ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* LEFT: Crisp White QR Display Card */}
            <section className="md:col-span-7 rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-8 flex flex-col items-center text-center shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <div className="flex items-center gap-3 mb-5 w-full justify-center">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt={displayName}
                    className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-[#0a120e] text-emerald-400 font-bold text-lg flex items-center justify-center shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="text-left min-w-0">
                  <p className="text-base font-bold text-slate-900 truncate">
                    {displayName}
                  </p>
                  <p className="text-xs font-medium text-emerald-600 truncate">
                    @{username}
                  </p>
                </div>
              </div>

              <div
                ref={qrWrapperRef}
                className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-slate-100 shadow-inner"
              >
                <QRCodeCanvas
                  value={payUrl}
                  size={210}
                  bgColor="#ffffff"
                  fgColor="#0a120e"
                  level="H"
                  includeMargin={false}
                />
              </div>

              {hasValidAmount && (
                <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Requested: ₹{parsedAmount.toLocaleString("en-IN")}
                </div>
              )}

              <p className="mt-4 text-xs text-slate-500 max-w-xs">
                Scan this code to open{" "}
                <span className="font-semibold text-slate-700">
                  Payly Send Money
                </span>{" "}
                with your username pre-filled.
              </p>
            </section>

            {/* RIGHT: Dark Controls & Share Card */}
            <aside className="md:col-span-5 space-y-4">
              <section className="rounded-2xl bg-[#0d1612] text-white border border-white/10 p-5 shadow-[0_10px_28px_rgba(6,15,10,0.1)]">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-400/15 border border-emerald-400/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <IndianRupee size={15} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Set amount (optional)
                    </h2>
                    <p className="text-[11px] text-gray-400">
                      Embed a fixed amount inside your QR
                    </p>
                  </div>
                </div>

                <input
                  type="number"
                  min="1"
                  max="100000"
                  step="0.01"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full h-11 px-4 rounded-xl bg-white/[0.06] border border-white/10 text-sm text-white placeholder:text-gray-500 outline-none focus:border-emerald-400/50 transition"
                />

                {customAmount && (
                  <button
                    type="button"
                    onClick={() => setCustomAmount("")}
                    className="mt-2 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 transition"
                  >
                    Clear amount
                  </button>
                )}
              </section>

              <section className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-2.5 shadow-[0_8px_25px_rgba(15,23,42,0.04)]">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a120e] text-white text-xs font-semibold hover:bg-emerald-700 transition"
                >
                  <Download size={15} />
                  Download QR (PNG)
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 transition"
                >
                  {copied ? (
                    <>
                      <Check size={15} className="text-emerald-600" />
                      Link copied!
                    </>
                  ) : (
                    <>
                      <Copy size={15} />
                      Copy payment link
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-100 transition"
                >
                  <Share2 size={15} />
                  Share QR link
                </button>
              </section>
            </aside>
          </div>
        ) : (
          /* MODE 2: SCAN QR (CAMERA + GALLERY) */
          <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-8 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
            <div className="max-w-md mx-auto flex flex-col items-center text-center">
              {/* Camera viewport */}
              <div className="w-full rounded-2xl overflow-hidden bg-[#0a120e] border border-slate-200 relative min-h-[280px] aspect-square flex items-center justify-center">
                {/* Always rendered with full width — no "hidden" class */}
                <div id="payly-qr-reader" className="w-full h-full" />

                {!isCameraActive && (
                  <div className="absolute inset-0 bg-[#0a120e] p-8 flex flex-col items-center justify-center gap-3 text-gray-300 z-10">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center text-emerald-400">
                      <Camera size={26} />
                    </div>
                    <p className="text-sm font-semibold text-white">Ready to scan</p>
                    <p className="text-xs text-gray-400 max-w-xs">
                      Open your camera to scan a Payly QR code, or upload a screenshot from your gallery.
                    </p>
                  </div>
                )}

                {scanLoading && (
                  <div className="absolute inset-0 bg-[#0a120e]/80 flex items-center justify-center gap-2 text-emerald-300 text-xs font-medium z-20">
                    <Loader2 size={18} className="animate-spin" />
                    Starting camera...
                  </div>
                )}
              </div>


              {/* Hidden container for gallery file decoding */}
              <div id="payly-qr-file-reader" className="hidden" />

              {/* Error Banner */}
              {scanError && (
                <div className="w-full mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 text-left">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{scanError}</span>
                </div>
              )}

              {/* Camera & Gallery Action Buttons */}
              <div className="w-full mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {isCameraActive ? (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-100 transition"
                  >
                    <X size={15} />
                    Stop camera
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    disabled={scanLoading}
                    className="h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a120e] text-white text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
                  >
                    <Camera size={15} />
                    Open camera
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={scanLoading}
                  className="h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 transition disabled:opacity-60"
                >
                  <ImagePlus size={15} />
                  Upload from gallery
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </div>
          </section>
        )}

        {/* 3. Security Footer Card */}
        <div className="rounded-2xl bg-emerald-50 border border-emerald-100 px-4 py-3.5 flex items-center gap-3">
          <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
          <p className="text-xs text-slate-600">
            This QR code is unique to{" "}
            <span className="font-semibold text-slate-800">@{username}</span>{" "}
            and only routes to Payly&apos;s secure Razorpay checkout.
          </p>
        </div>
      </div>
    </main>
  );
}
