"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  MessageCircle,
  Palette,
  Sparkles,
  UserPlus,
} from "lucide-react";
import type { GuestClaimItem, Invite, InviteTheme } from "@/types/invite";
import {
  ACTIVITY_OPTIONS,
  DEFAULT_LOCATION_TEXT,
  DRESS_OPTIONS,
  FOOD_OPTIONS,
  QUICK_TIMES,
  buildInviteUrl,
  buildWhatsAppInviteLink,
  getTomorrowDateString,
} from "@/lib/invites";
import { THEME_LIST } from "@/lib/themes";
import { downloadTicketPng } from "@/lib/ticket-canvas";
import { saveGuestClaim } from "@/lib/guest-claims";
import { DatePassTicket } from "@/components/DatePassTicket";

interface DatePlannerStudioProps {
  isAuthenticated: boolean;
  defaultFromName?: string;
  initialEditInvite?: Invite | null;
}

export function DatePlannerStudio({
  isAuthenticated,
  defaultFromName = "",
  initialEditInvite = null,
}: DatePlannerStudioProps) {
  const isEditing = Boolean(initialEditInvite);

  const initialFoodPreset = initialEditInvite
    ? FOOD_OPTIONS.find((f) => f.value === initialEditInvite.food)?.value ?? ""
    : FOOD_OPTIONS[0].value;

  const [fromName, setFromName] = useState(
    initialEditInvite?.from_name ?? defaultFromName
  );
  const [toName, setToName] = useState(initialEditInvite?.to_name ?? "");
  const [date, setDate] = useState(
    initialEditInvite?.date ?? getTomorrowDateString()
  );
  const [time, setTime] = useState(initialEditInvite?.time ?? "18:30");
  const [selectedFood, setSelectedFood] = useState<string>(
    initialFoodPreset || FOOD_OPTIONS[0].value
  );
  const [customFood, setCustomFood] = useState(
    initialEditInvite && !initialFoodPreset ? initialEditInvite.food : ""
  );
  const [location, setLocation] = useState(
    initialEditInvite?.location === DEFAULT_LOCATION_TEXT
      ? ""
      : initialEditInvite?.location ?? ""
  );
  const [mapsUrl, setMapsUrl] = useState(initialEditInvite?.maps_url ?? "");
  const [selectedActivity, setSelectedActivity] = useState<string>(
    initialEditInvite?.activity ?? ACTIVITY_OPTIONS[0].value
  );
  const [selectedDress, setSelectedDress] = useState<string>(
    initialEditInvite?.dress_code ?? DRESS_OPTIONS[0].value
  );
  const [note, setNote] = useState(
    initialEditInvite?.note === "Aku udah nggak sabar ketemu kamu!"
      ? ""
      : initialEditInvite?.note ?? ""
  );
  const [theme, setTheme] = useState<InviteTheme>(
    initialEditInvite?.theme ?? "blush"
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdInvite, setCreatedInvite] = useState<Invite | null>(null);
  const [createdAsGuest, setCreatedAsGuest] = useState(false);
  const [copied, setCopied] = useState(false);

  const effectiveFood = customFood.trim() || selectedFood;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!fromName.trim() || !toName.trim()) {
      setErrorMsg(
        "Isi dulu Nama Kamu dan Nama Doi ya biar undangannya personal 😊"
      );
      return;
    }

    if (!date || !time) {
      setErrorMsg("Tanggal dan jam kencan jangan lupa dipilih ya!");
      return;
    }

    if (mapsUrl.trim() && !/^https?:\/\/.+/i.test(mapsUrl.trim())) {
      setErrorMsg(
        "Link Google Maps harus diawali https:// ya (atau kosongkan saja)."
      );
      return;
    }

    setSubmitting(true);

    const payload = {
      fromName: fromName.trim(),
      toName: toName.trim(),
      date,
      time,
      food: effectiveFood,
      location: location.trim(),
      mapsUrl: mapsUrl.trim(),
      activity: selectedActivity,
      dressCode: selectedDress,
      note: note.trim(),
      theme,
    };

    try {
      const endpoint = isEditing
        ? `/api/invites/${encodeURIComponent(initialEditInvite!.id)}`
        : "/api/invites";

      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        invite?: Invite;
        isGuest?: boolean;
        guestClaim?: GuestClaimItem;
        error?: string;
      };

      if (!res.ok || !data.invite) {
        throw new Error(data.error || "Gagal menyimpan undangan.");
      }

      if (data.isGuest && data.guestClaim) {
        saveGuestClaim(data.guestClaim);
      }

      setCreatedInvite(data.invite);
      setCreatedAsGuest(Boolean(data.isGuest));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan jaringan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const shareUrl = createdInvite ? buildInviteUrl(createdInvite.id) : "";

  async function handleCopyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/90 px-4 py-1.5 text-xs font-bold text-pink-700 shadow-sm">
          {isEditing
            ? "✏️ Mode Edit Undangan"
            : isAuthenticated
              ? "✨ Tersimpan Otomatis ke Dashboard"
              : "⚡ Mode Tamu Aktif · Tanpa Perlu Login"}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {isEditing ? (
            <>
              Ubah Detail{" "}
              <span className="font-serif text-pink-600 italic">
                Janji Kencan
              </span>
            </>
          ) : (
            <>
              Rancang{" "}
              <span className="font-serif text-pink-600 italic">
                Undangan Spesial
              </span>{" "}
              untuk Doi
            </>
          )}
        </h1>
        <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
          Pilih jadwal, tempat makan, pin Google Maps, dan tema tiket — lihat
          live preview-nya langsung berubah di sebelah kanan!
        </p>
      </div>

      {/* Main 2-column grid */}
      <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-8 rounded-[30px] border border-pink-100 bg-white/95 p-6 shadow-[0_20px_50px_-25px_rgba(225,29,100,0.18)] sm:p-8"
        >
          {/* Step 1 */}
          <section className="space-y-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-sm font-extrabold text-white shadow-sm">
                1
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Siapa &amp; Kapan?
                </h2>
                <p className="text-xs text-slate-500">
                  Isi nama kalian dan jadwal kencan yang pas
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fromName"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Nama Kamu
                </label>
                <input
                  id="fromName"
                  type="text"
                  maxLength={50}
                  required
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  placeholder="misal: Zawai"
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>
              <div>
                <label
                  htmlFor="toName"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Nama Doi
                </label>
                <input
                  id="toName"
                  type="text"
                  maxLength={50}
                  required
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                  placeholder="misal: Aulia"
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="dateInput"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Tanggal Kencan
                </label>
                <input
                  id="dateInput"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>
              <div>
                <label
                  htmlFor="timeInput"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Jam Ketemuan
                </label>
                <input
                  id="timeInput"
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_TIMES.map((qt) => (
                <button
                  key={qt.value}
                  type="button"
                  onClick={() => setTime(qt.value)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    time === qt.value
                      ? "border-pink-400 bg-pink-50 text-pink-700 shadow-xs"
                      : "border-pink-100 bg-white text-slate-600 hover:border-pink-200 hover:bg-pink-50/40"
                  }`}
                >
                  {qt.label}
                </button>
              ))}
            </div>
          </section>

          <hr className="border-pink-100" />

          {/* Step 2 */}
          <section className="space-y-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-sm font-extrabold text-white shadow-sm">
                2
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Mau Makan di Mana?
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih menu favorit, tulis lokasi, dan tambahkan pin Google Maps
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {FOOD_OPTIONS.map((opt) => {
                const active = !customFood.trim() && selectedFood === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSelectedFood(opt.value);
                      setCustomFood("");
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? "border-pink-400 bg-pink-50/80 ring-2 ring-pink-200"
                        : "border-pink-100 bg-white hover:border-pink-200 hover:bg-pink-50/30"
                    }`}
                  >
                    <span className="text-xl">{opt.emoji}</span>
                    <span className="mt-2 text-xs font-bold text-slate-900">
                      {opt.title}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500">
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="customFood"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Atau Tulis Menu / Resto Lain (Opsional)
                </label>
                <input
                  id="customFood"
                  type="text"
                  maxLength={80}
                  value={customFood}
                  onChange={(e) => setCustomFood(e.target.value)}
                  placeholder="misal: Mie Gacoan / Bakso President"
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>
              <div>
                <label
                  htmlFor="locationInput"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Nama Lokasi / Daerah
                </label>
                <input
                  id="locationInput"
                  type="text"
                  maxLength={100}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="misal: Kayutangan Heritage, Malang"
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="mapsUrlInput"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
              >
                <MapPin className="h-3.5 w-3.5 text-pink-500" />
                Link Google Maps (Opsional)
              </label>
              <input
                id="mapsUrlInput"
                type="url"
                maxLength={300}
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="https://maps.app.goo.gl/... (biar doi tinggal 1 klik langsung arah!)"
                className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
              />
            </div>
          </section>

          <hr className="border-pink-100" />

          {/* Step 3 */}
          <section className="space-y-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-sm font-extrabold text-white shadow-sm">
                3
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Habis Makan Ngapain?
                </h2>
                <p className="text-xs text-slate-500">
                  Lengkapi agenda biar kencannya makin berkesan
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {ACTIVITY_OPTIONS.map((act) => (
                <button
                  key={act.value}
                  type="button"
                  onClick={() => setSelectedActivity(act.value)}
                  className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                    selectedActivity === act.value
                      ? "border-pink-400 bg-pink-50 text-pink-700 shadow-xs"
                      : "border-pink-100 bg-white text-slate-600 hover:border-pink-200 hover:bg-pink-50/40"
                  }`}
                >
                  {act.label}
                </button>
              ))}
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold text-slate-700">
                Dress Code / Vibe
              </span>
              <div className="flex flex-wrap gap-2">
                {DRESS_OPTIONS.map((dr) => (
                  <button
                    key={dr.value}
                    type="button"
                    onClick={() => setSelectedDress(dr.value)}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      selectedDress === dr.value
                        ? "border-pink-400 bg-pink-50 text-pink-700 shadow-xs"
                        : "border-pink-100 bg-white text-slate-600 hover:border-pink-200 hover:bg-pink-50/40"
                    }`}
                  >
                    {dr.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="noteInput"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Pesan Manis untuk Doi
              </label>
              <textarea
                id="noteInput"
                rows={3}
                maxLength={280}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="misal: Udah lama nih nggak quality time bareng. Kamu nggak perlu mikir apa-apa, aku yang traktir!"
                className="w-full rounded-2xl border border-pink-100 bg-pink-50/25 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
              />
            </div>
          </section>

          <hr className="border-pink-100" />

          {/* Step 4: Theme Picker */}
          <section className="space-y-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-sm font-extrabold text-white shadow-sm">
                4
              </span>
              <div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  Pilih Tema Tiket
                  <Palette className="h-4 w-4 text-pink-500" />
                </h2>
                <p className="text-xs text-slate-500">
                  Sesuaikan mood Date Pass dengan suasana kencan kalian
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {THEME_LIST.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    className={`group flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-pink-500 bg-pink-50/70 ring-2 ring-pink-200"
                        : "border-pink-100 bg-white hover:border-pink-200 hover:bg-pink-50/25"
                    }`}
                  >
                    <div
                      className={`h-8 w-full rounded-xl bg-gradient-to-r ${item.swatch} shadow-xs`}
                    />
                    <span className="mt-2.5 text-xs font-extrabold text-slate-900">
                      {item.emoji} {item.name}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500">
                      {item.tagline}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              {errorMsg}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-500 to-rose-500 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-pink-500/30 transition hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60 sm:text-base"
          >
            <Sparkles className="h-4 w-4" />
            {submitting
              ? isEditing
                ? "Menyimpan perubahan..."
                : "Menyiapkan undangan..."
              : isEditing
                ? "Simpan Perubahan Undangan"
                : "💌 Buat Undangan & Dapatkan Link"}
          </button>
        </form>

        {/* Sticky Live Preview & Share Column */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="text-center text-xs font-extrabold tracking-[0.14em] text-pink-600 uppercase">
            ✨ Live Preview Tiket Kencan
          </div>

          <DatePassTicket
            fromName={fromName || "Kamu"}
            toName={toName || "Doi"}
            date={date}
            time={time}
            food={effectiveFood}
            location={location || DEFAULT_LOCATION_TEXT}
            mapsUrl={mapsUrl}
            activity={selectedActivity}
            dressCode={selectedDress}
            note={note || "Aku udah nggak sabar ketemu kamu!"}
            theme={theme}
          />

          {/* Quick Preview PNG Download */}
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadTicketPng(
                  {
                    fromName: fromName || "Kamu",
                    toName: toName || "Doi",
                    date,
                    time,
                    food: effectiveFood,
                    location: location || DEFAULT_LOCATION_TEXT,
                    activity: selectedActivity,
                    dressCode: selectedDress,
                    note: note || "Aku udah nggak sabar ketemu kamu!",
                    theme,
                  },
                  "story"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/90 px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700"
            >
              <Download className="h-3.5 w-3.5 text-pink-600" />
              Unduh Preview IG Story (9:16)
            </button>
          </div>

          {createdInvite ? (
            <div className="space-y-4 rounded-[26px] border border-emerald-200 bg-white p-5 shadow-xl shadow-emerald-500/10">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-lg">
                  🎉
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {isEditing
                      ? "Undangan Diperbarui!"
                      : "Undangan Siap Dikirim!"}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Bagikan link ini ke <strong>{createdInvite.to_name}</strong>{" "}
                    biar dia bisa klik <strong>Mau!</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Link undangan kencan"
                  className="w-full rounded-xl border border-pink-100 bg-pink-50/40 px-3 py-2.5 text-xs font-medium text-slate-700 outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-pink-200 bg-white px-3.5 py-2.5 text-xs font-bold text-pink-700 transition hover:bg-pink-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href={`/invite/${encodeURIComponent(createdInvite.id)}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Buka Mode Doi
                </Link>
                <a
                  href={buildWhatsAppInviteLink(createdInvite, shareUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Kirim via WA
                </a>
              </div>

              {createdAsGuest ? (
                <div className="rounded-2xl border border-pink-200 bg-gradient-to-br from-pink-50 to-orange-50/60 p-4">
                  <p className="text-xs font-bold text-slate-900">
                    💡 Mau pantau status &amp; balasan doi nanti?
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    Kamu membuat undangan ini sebagai Tamu. Daftar atau masuk
                    gratis — undangan ini bakal <strong>otomatis diklaim</strong>{" "}
                    ke Dashboard pribadimu!
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Link
                      href="/register"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Daftar &amp; Simpan
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Masuk
                    </Link>
                  </div>
                </div>
              ) : (
                <Link
                  href="/dashboard"
                  className="block rounded-xl border border-pink-100 bg-pink-50/60 py-2.5 text-center text-xs font-bold text-pink-700 transition hover:bg-pink-100/70"
                >
                  📅 Pantau di Dashboard Janji →
                </Link>
              )}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
