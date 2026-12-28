"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  AtSign,
  BadgeCheck,
  Camera,
  Check,
  CheckCircle2,
  CircleAlert,
  Copy,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mail,
  MessageSquareText,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";
import { broadcastProfileUpdate } from "@/lib/profileSync";


const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const AVATAR_PRESETS = [
  {
    label: "Emerald",
    url: "https://api.dicebear.com/9.x/notionists/svg?seed=PaylyEmerald&backgroundColor=d1fae5",
  },
  {
    label: "Midnight",
    url: "https://api.dicebear.com/9.x/notionists/svg?seed=PaylyMidnight&backgroundColor=e2e8f0",
  },
  {
    label: "Mint",
    url: "https://api.dicebear.com/9.x/micah/svg?seed=PaylyMint&backgroundColor=a7f3d0",
  },
  {
    label: "Sky",
    url: "https://api.dicebear.com/9.x/micah/svg?seed=PaylySky&backgroundColor=bae6fd",
  },
  {
    label: "Amber",
    url: "https://api.dicebear.com/9.x/lorelei/svg?seed=PaylyAmber&backgroundColor=fde68a",
  },
  {
    label: "Violet",
    url: "https://api.dicebear.com/9.x/lorelei/svg?seed=PaylyViolet&backgroundColor=ddd6fe",
  },
];

function compressDevicePhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const targetSize = 220;
        const canvas = document.createElement("canvas");
        canvas.width = targetSize;
        canvas.height = targetSize;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas is not supported in this browser."));
          return;
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetSize, targetSize);

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(
          img,
          sx,
          sy,
          minSide,
          minSide,
          0,
          0,
          targetSize,
          targetSize
        );

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () =>
        reject(new Error("Unable to decode the selected image."));
      img.src = String(reader.result || "");
    };
    reader.onerror = () =>
      reject(new Error("Unable to read the selected file."));
    reader.readAsDataURL(file);
  });
}

export default function EditProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [initialForm, setInitialForm] = useState({
    name: "",
    username: "",
    image: "",
    phone: "",
    bio: "",
  });

  const [form, setForm] = useState({
    name: "",
    username: "",
    image: "",
    phone: "",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [imgError, setImgError] = useState(false);
  const [photoTab, setPhotoTab] = useState("upload");
  const [copiedType, setCopiedType] = useState("");

  const [handleStatus, setHandleStatus] = useState("idle");
  const [handleHint, setHandleHint] = useState("");

  useEffect(() => {
    document.title = "Edit Profile - Payly";
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", { cache: "no-store" });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load profile");
        }

        if (active) {
          const loaded = {
            name: data.name || session?.user?.name || "",
            username: (data.username || "").toLowerCase(),
            image: data.image || session?.user?.image || "",
            phone: data.phone || "",
            bio: data.bio || "",
          };
          setInitialForm(loaded);
          setForm(loaded);
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load profile");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [status, session?.user?.name, session?.user?.image]);

  useEffect(() => {
    if (loading) return;

    const clean = form.username.trim().toLowerCase();

    if (!clean || clean === initialForm.username) {
      setHandleStatus("idle");
      setHandleHint("");
      return;
    }

    if (!USERNAME_REGEX.test(clean)) {
      setHandleStatus("invalid");
      setHandleHint("Use 3–30 lowercase letters, numbers, or underscores.");
      return;
    }

    setHandleStatus("checking");
    setHandleHint("Checking Payly ID availability...");

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/profile?checkUsername=${encodeURIComponent(clean)}`,
          { signal: controller.signal }
        );
        const data = await res.json();

        if (!res.ok) {
          setHandleStatus("idle");
          setHandleHint(data.error || "Unable to verify Payly ID right now.");
          return;
        }

        if (data.available) {
          setHandleStatus("available");
          setHandleHint(`@${clean} is available for payments`);
        } else {
          setHandleStatus("unavailable");
          setHandleHint(data.reason || "This Payly ID is already taken.");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setHandleStatus("idle");
          setHandleHint("");
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [form.username, initialForm.username, loading]);

  const isDirty = useMemo(() => {
    return (
      form.name.trim() !== initialForm.name.trim() ||
      form.username.trim().toLowerCase() !==
      initialForm.username.trim().toLowerCase() ||
      form.image.trim() !== initialForm.image.trim() ||
      form.phone.trim() !== initialForm.phone.trim() ||
      form.bio.trim() !== initialForm.bio.trim()
    );
  }, [form, initialForm]);

  const isHandleBlocked =
    handleStatus === "unavailable" ||
    handleStatus === "invalid" ||
    handleStatus === "checking";

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => {
      if (name === "username") {
        return { ...prev, username: value.toLowerCase().replace(/\s+/g, "") };
      }
      if (name === "phone") {
        return { ...prev, phone: value.replace(/\D/g, "").slice(0, 10) };
      }
      return { ...prev, [name]: value };
    });

    if (name === "image") setImgError(false);
    setMessage("");
    setError("");
  }

  async function handleDeviceFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a JPG, PNG, or WebP image from your device.");
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setError("Please choose an image smaller than 8 MB.");
      return;
    }

    try {
      setProcessingPhoto(true);
      setError("");
      setMessage("");
      const dataUrl = await compressDevicePhoto(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
      setImgError(false);
    } catch (err) {
      setError(err.message || "Could not process the selected photo.");
    } finally {
      setProcessingPhoto(false);
    }
  }

  function selectPresetAvatar(url) {
    setForm((prev) => ({ ...prev, image: url }));
    setImgError(false);
    setMessage("");
    setError("");
  }

  function handleReset() {
    setForm(initialForm);
    setImgError(false);
    setMessage("");
    setError("");
  }

  async function copyText(text, type) {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(""), 2000);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isDirty || isHandleBlocked || processingPhoto) return;

    if (form.phone && !PHONE_REGEX.test(form.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          username: form.username.trim().toLowerCase(),
          image: form.image.trim(),
          phone: form.phone.trim(),
          bio: form.bio.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save profile");
      }

      const updated = {
        name: data.user.name || "",
        username: data.user.username || "",
        image: data.user.image || "",
        phone: data.user.phone || "",
        bio: data.user.bio || "",
      };

      // Update both initialForm and form so saved values remain visible in the UI
      setInitialForm(updated);
      setForm(updated);
      setHandleStatus("idle");
      setHandleHint("");

      // Sync name & username to NextAuth cookie so HTTP 431 never occurs
      await update({
        name: data.user.name,
        username: data.user.username,
      });

      // Immediately notify Dashboard, Navbar, and other components
      broadcastProfileUpdate(data.user);
      router.refresh();

      setMessage("Profile saved! Your updated details are now live.");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  const displayName = form.name.trim() || session?.user?.name || "Payly User";
  const initials = displayName.charAt(0).toUpperCase() || "P";
  const usernameChanged =
    initialForm.username &&
    form.username.trim().toLowerCase() !== initialForm.username.toLowerCase();

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-[#f5f7f6] flex items-center justify-center">
        <Loader2 className="animate-spin text-emerald-600" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7f6] px-4 pt-28 pb-16 text-gray-900 sm:px-8">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleDeviceFileChange}
        className="hidden"
      />

      <div className="mx-auto max-w-5xl">
        {/* Top Navigation */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <button
              type="button"
              onClick={() => router.back()}
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-emerald-700"
            >
              <ArrowLeft size={16} />
              Back to dashboard
            </button>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
              Account & Identity
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#0b0f0d] sm:text-4xl">
              Edit profile
            </h1>
            <p className="mt-1.5 text-sm text-gray-500">
              Customize how senders verify your identity before sending money.
            </p>
          </div>

          {isDirty ? (
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              Unsaved changes
            </span>
          ) : (
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 size={14} className="text-emerald-600" />
              All changes saved
            </span>
          )}
        </div>

        <div className="grid gap-7 lg:grid-cols-[340px_1fr]">
          {/* LEFT COLUMN: DARK PAYLY IDENTITY CARD */}
          <div className="space-y-5">
            <section className="relative overflow-hidden rounded-[2rem] bg-[#0b0f0d] p-7 text-white shadow-lg">
              <div className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-emerald-400/15 blur-3xl" />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    <Wallet size={14} />
                    Payly Identity
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    <BadgeCheck size={13} />
                    Active
                  </span>
                </div>

                {/* Clickable Avatar + Name + Handle */}
                <div className="mt-7 flex flex-col items-center text-center">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload photo from your device"
                    className="group relative mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-[26px] border-2 border-emerald-400/40 bg-emerald-400/10 text-3xl font-bold text-emerald-300 shadow-lg transition hover:border-emerald-400"
                  >
                    {form.image && !imgError ? (
                      <img
                        src={form.image}
                        alt="Profile preview"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      initials
                    )}

                    <span className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 transition group-hover:opacity-100">
                      <Camera size={18} className="text-emerald-300" />
                      <span className="mt-1 text-[10px] font-semibold text-white">
                        Change
                      </span>
                    </span>
                  </button>

                  <h2 className="break-words text-xl font-bold tracking-tight text-white">
                    {displayName}
                  </h2>

                  <button
                    type="button"
                    onClick={() => copyText(form.username, "handle")}
                    disabled={!form.username}
                    title="Copy Payly ID"
                    className="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-white/10"
                  >
                    <span>
                      {form.username ? `@${form.username}` : "@yourhandle"}
                    </span>
                    {form.username &&
                      (copiedType === "handle" ? (
                        <Check size={13} className="text-emerald-400" />
                      ) : (
                        <Copy size={12} className="text-gray-400" />
                      ))}
                  </button>

                  {/* Payment Status / Bio Pill */}
                  <div className="mt-3.5 w-full rounded-2xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-2.5 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Payment Status
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-gray-200 break-words">
                      {form.bio.trim()
                        ? `“${form.bio.trim()}”`
                        : "Available for instant transfers"}
                    </p>
                  </div>
                </div>

                <div className="my-5 h-px bg-white/10" />

                {/* Account & Contact Metadata (Always visible) */}
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Mobile</span>
                    {form.phone ? (
                      <button
                        type="button"
                        onClick={() => copyText(form.phone, "phone")}
                        className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 hover:text-emerald-200 transition"
                      >
                        <span>+91 {form.phone}</span>
                        {copiedType === "phone" ? (
                          <Check size={13} className="text-emerald-400" />
                        ) : (
                          <Copy size={12} className="text-gray-500" />
                        )}
                      </button>
                    ) : (
                      <span className="text-gray-500 italic">Not added</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Payment Link</span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(`payly.app/@${form.username}`, "link")
                      }
                      disabled={!form.username}
                      className="inline-flex items-center gap-1.5 font-medium text-gray-300 hover:text-emerald-400 transition"
                    >
                      <span className="truncate max-w-[160px]">
                        payly.app/@{form.username || "handle"}
                      </span>
                      {copiedType === "link" ? (
                        <Check size={13} className="text-emerald-400" />
                      ) : (
                        <Copy size={12} className="text-gray-500" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Email</span>
                    <span className="truncate max-w-[185px] text-gray-300">
                      {session?.user?.email || "—"}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <div className="rounded-3xl border border-emerald-100 bg-emerald-50/80 p-4 flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-xs">
                <ShieldCheck size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">
                  Sender Verification
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
                  Your name, photo, and payment status are shown to senders
                  right before they confirm a transfer.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: EDIT FORM */}
          <section className="rounded-[2rem] border border-gray-100 bg-white p-6 shadow-xs sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* SECTION 1: PROFILE PHOTO */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Camera size={18} />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#0b0f0d]">
                        Profile photo
                      </h2>
                      <p className="text-xs text-gray-500">
                        Upload from your device, pick an avatar, or paste a URL.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-xl bg-[#f5f7f6] p-1">
                    <button
                      type="button"
                      onClick={() => setPhotoTab("upload")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${photoTab === "upload"
                        ? "bg-white text-gray-900 shadow-xs"
                        : "text-gray-500 hover:text-gray-800"
                        }`}
                    >
                      <Upload size={13} />
                      Device
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoTab("presets")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${photoTab === "presets"
                        ? "bg-white text-gray-900 shadow-xs"
                        : "text-gray-500 hover:text-gray-800"
                        }`}
                    >
                      <Sparkles size={13} />
                      Avatars
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoTab("url")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${photoTab === "url"
                        ? "bg-white text-gray-900 shadow-xs"
                        : "text-gray-500 hover:text-gray-800"
                        }`}
                    >
                      <Link2 size={13} />
                      URL
                    </button>
                  </div>
                </div>

                {photoTab === "upload" && (
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white border border-emerald-100 text-emerald-700 font-bold">
                        {form.image && !imgError ? (
                          <img
                            src={form.image}
                            alt="Current photo"
                            className="h-full w-full object-cover"
                            onError={() => setImgError(true)}
                          />
                        ) : (
                          initials
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          Choose a photo from your device
                        </p>
                        <p className="text-xs text-gray-500">
                          JPG, PNG, or WebP (auto-cropped & optimized)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={processingPhoto}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0b0f0d] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {processingPhoto ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Upload size={14} />
                        )}
                        {processingPhoto ? "Optimizing..." : "Upload photo"}
                      </button>

                      {form.image && (
                        <button
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, image: "" }));
                            setImgError(false);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {photoTab === "presets" && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {AVATAR_PRESETS.map((preset) => {
                      const selected = form.image === preset.url;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => selectPresetAvatar(preset.url)}
                          title={preset.label}
                          className={`group relative h-14 w-14 overflow-hidden rounded-2xl border-2 transition ${selected
                            ? "border-emerald-500 ring-4 ring-emerald-500/15 scale-105"
                            : "border-gray-200 hover:border-emerald-300"
                            }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="h-full w-full object-cover"
                          />
                          {selected && (
                            <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                              <Check size={10} />
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, image: "" }));
                        setImgError(false);
                      }}
                      title="Use initials"
                      className={`flex h-14 w-14 flex-col items-center justify-center rounded-2xl border-2 text-xs font-bold transition ${!form.image
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-4 ring-emerald-500/15"
                        : "border-dashed border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300"
                        }`}
                    >
                      <span className="text-base">{initials}</span>
                      <span className="text-[9px] font-medium">Initials</span>
                    </button>
                  </div>
                )}

                {photoTab === "url" && (
                  <div className="mt-4">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <ImageIcon
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          id="image"
                          name="image"
                          type="url"
                          value={
                            form.image.startsWith("data:") ? "" : form.image
                          }
                          onChange={handleChange}
                          maxLength={512}
                          placeholder="https://example.com/avatar.jpg"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/70 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                        />
                      </div>

                      {form.image && (
                        <button
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, image: "" }));
                            setImgError(false);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={14} />
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="h-px bg-gray-100" />

              {/* SECTION 2: BASIC & PAYMENT DETAILS */}
              <div className="space-y-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <UserRound size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#0b0f0d]">
                      Payment & personal details
                    </h2>
                    <p className="text-xs text-gray-500">
                      Used across your wallet, receipts, and contact directory.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500"
                    >
                      Display Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      maxLength={80}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="phone"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-500"
                      >
                        Mobile Number
                      </label>
                      {initialForm.phone && (
                        <span className="text-[11px] font-semibold text-emerald-600">
                          Saved
                        </span>
                      )}
                    </div>
                    <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 transition focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">
                      <Phone size={15} className="mr-2 shrink-0 text-gray-400" />
                      <span className="mr-1.5 text-sm font-semibold text-gray-500">
                        +91
                      </span>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        value={form.phone}
                        onChange={handleChange}
                        maxLength={10}
                        placeholder="9876543210"
                        className="w-full bg-transparent py-3 text-sm font-medium text-gray-900 outline-none placeholder:text-gray-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Payly Handle */}
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500"
                  >
                    Payly Handle (UPI-style ID)
                  </label>
                  <div
                    className={`flex items-center rounded-xl border bg-gray-50/70 px-4 transition focus-within:bg-white focus-within:ring-4 ${handleStatus === "unavailable" ||
                      handleStatus === "invalid"
                      ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/10"
                      : handleStatus === "available"
                        ? "border-emerald-400 focus-within:border-emerald-500 focus-within:ring-emerald-500/10"
                        : "border-gray-200 focus-within:border-emerald-500 focus-within:ring-emerald-500/10"
                      }`}
                  >
                    <AtSign size={16} className="mr-2 shrink-0 text-gray-400" />
                    <input
                      id="username"
                      name="username"
                      value={form.username}
                      onChange={handleChange}
                      required
                      minLength={3}
                      maxLength={30}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="yourhandle"
                      className="w-full bg-transparent py-3 text-sm font-semibold text-gray-900 outline-none placeholder:text-gray-400"
                    />

                    {handleStatus === "checking" && (
                      <Loader2
                        size={16}
                        className="animate-spin text-gray-400"
                      />
                    )}
                    {handleStatus === "available" && (
                      <CheckCircle2 size={17} className="text-emerald-600" />
                    )}
                    {(handleStatus === "unavailable" ||
                      handleStatus === "invalid") && (
                        <XCircle size={17} className="text-red-500" />
                      )}
                  </div>

                  {handleHint ? (
                    <p
                      className={`mt-2 text-xs font-medium ${handleStatus === "available"
                        ? "text-emerald-600"
                        : handleStatus === "checking"
                          ? "text-gray-500"
                          : "text-red-600"
                        }`}
                    >
                      {handleHint}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-gray-400">
                      Friends can pay you directly by searching{" "}
                      <span className="font-medium text-gray-600">
                        @{form.username || "yourhandle"}
                      </span>
                      .
                    </p>
                  )}

                  {usernameChanged && handleStatus === "available" && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50 p-3 text-xs text-amber-800">
                      <CircleAlert size={15} className="mt-0.5 shrink-0" />
                      <span>
                        Switching from <strong>@{initialForm.username}</strong>{" "}
                        to <strong>@{form.username}</strong> will release your
                        previous handle.
                      </span>
                    </div>
                  )}
                </div>

                {/* Payment Bio / Status */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="bio"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-500"
                    >
                      Payment Status / Bio
                    </label>
                    <span className="text-[11px] text-gray-400">
                      {form.bio.length}/120
                    </span>
                  </div>
                  <div className="relative">
                    <MessageSquareText
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="bio"
                      name="bio"
                      value={form.bio}
                      onChange={handleChange}
                      maxLength={120}
                      placeholder="e.g., Splitting dinner & trip expenses"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50/70 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>
                </div>

                {/* Read-only Registered Email */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500">
                    Registered Email
                  </label>
                  <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-[#f5f7f6] px-4 py-3 text-sm text-gray-500">
                    <span className="flex items-center gap-2 truncate">
                      <Mail size={15} className="text-gray-400 shrink-0" />
                      {session?.user?.email || "Unavailable"}
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-gray-500 border border-gray-200/70">
                      Verified
                    </span>
                  </div>
                </div>
              </div>

              {/* Feedback Banners */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                >
                  <XCircle size={18} className="shrink-0" />
                  {error}
                </div>
              )}

              {message && (
                <div
                  role="status"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                >
                  <div className="flex items-center gap-2 font-semibold text-emerald-800">
                    <Check size={18} className="shrink-0" />
                    {message}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2 text-xs text-emerald-800/90">
                    <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium">
                      Handle: <strong>@{initialForm.username}</strong>
                    </span>
                    <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium">
                      Mobile:{" "}
                      <strong>
                        {initialForm.phone ? `+91 ${initialForm.phone}` : "Not set"}
                      </strong>
                    </span>
                    <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium">
                      Status:{" "}
                      <strong>
                        {initialForm.bio || "Default"}
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
                {isDirty ? (
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    <RotateCcw size={16} />
                    Discard changes
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  disabled={
                    saving || !isDirty || isHandleBlocked || processingPhoto
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f0d] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {saving ? (
                    <Loader2 className="animate-spin" size={17} />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving profile..." : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
