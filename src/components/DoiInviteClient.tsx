"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarClock,
  CalendarPlus,
  Download,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import type { Invite } from "@/types/invite";
import {
  TEASE_MESSAGES,
  buildGoogleCalendarUrl,
  buildWhatsAppReplyLink,
  buildWhatsAppRescheduleLink,
  formatDateID,
  getCountdownLabel,
  resolveMapsLink,
} from "@/lib/invites";
import { getThemeMeta } from "@/lib/themes";
import { downloadTicketPng } from "@/lib/ticket-canvas";
import { DatePassTicket } from "@/components/DatePassTicket";
import { ConfettiCanvas } from "@/components/ConfettiCanvas";

interface DoiInviteClientProps {
  initialInvite: Invite;
}

export function DoiInviteClient({ initialInvite }: DoiInviteClientProps) {
  const [invite, setInvite] = useState<Invite>(initialInvite);
  const [replyNote, setReplyNote] = useState(initialInvite.reply_note || "");
  const [accepting, setAccepting] = useState(false);
  const [declineCount, setDeclineCount] = useState(0);
  const [dodgeOffset, setDodgeOffset] = useState({ x: 0, y: 0 });
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  // Reschedule state
  const [showRescheduleForm, setShowRescheduleForm] = useState(false);
  const [proposedDate, setProposedDate] = useState(
    initialInvite.proposed_date || initialInvite.date
  );
  const [proposedTime, setProposedTime] = useState(
    initialInvite.proposed_time || initialInvite.time || "19:00"
  );
  const [rescheduleNote, setRescheduleNote] = useState(
    initialInvite.reply_note || ""
  );
  const [rescheduling, setRescheduling] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  const isAccepted = invite.status === "accepted";
  const isReschedule = invite.status === "reschedule";
  const themeMeta = getThemeMeta(invite.theme);
  const mapsLink = resolveMapsLink(invite.maps_url, invite.location);

  function dodgeDeclineButton() {
    const nextCount = declineCount + 1;
    setDeclineCount(nextCount);
    const maxX = 105;
    const maxY = 50;
    setDodgeOffset({
      x: Math.round((Math.random() * 2 - 1) * maxX),
      y: Math.round((Math.random() * 2 - 1) * maxY),
    });
  }

  async function handleAccept() {
    setAccepting(true);
    try {
      const res = await fetch(
        `/api/invites/${encodeURIComponent(invite.id)}/rsvp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ replyNote: replyNote.trim() }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as { invite?: Invite };
        if (data.invite) {
          setInvite(data.invite);
        }
      } else {
        setInvite((prev) => ({
          ...prev,
          status: "accepted",
          reply_note: replyNote.trim(),
        }));
      }
      setShowRescheduleForm(false);
      setConfettiTrigger((c) => c + 1);
    } finally {
      setAccepting(false);
    }
  }

  async function handleSubmitReschedule(e: React.FormEvent) {
    e.preventDefault();
    setRescheduleError(null);

    if (!proposedDate || !proposedTime) {
      setRescheduleError("Pilih tanggal dan jam usulan dulu ya!");
      return;
    }

    setRescheduling(true);
    try {
      const res = await fetch(
        `/api/invites/${encodeURIComponent(invite.id)}/reschedule`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            proposedDate,
            proposedTime,
            replyNote: rescheduleNote.trim(),
          }),
        }
      );

      const data = (await res.json()) as { invite?: Invite; error?: string };
      if (!res.ok || !data.invite) {
        throw new Error(data.error || "Gagal mengirim usulan jadwal.");
      }

      setInvite(data.invite);
      setShowRescheduleForm(false);
    } catch (err) {
      setRescheduleError(
        err instanceof Error ? err.message : "Terjadi kesalahan jaringan."
      );
    } finally {
      setRescheduling(false);
    }
  }

  const acceptScale = Math.min(1.22, 1 + declineCount * 0.05);
  const teaseMessage =
    declineCount > 0
      ? TEASE_MESSAGES[(declineCount - 1) % TEASE_MESSAGES.length]
      : "";

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
      <ConfettiCanvas trigger={confettiTrigger} />

      {isAccepted ? (
        <div className="space-y-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-extrabold text-emerald-700">
              ✅ JANJI KENCAN RESMI DIKONFIRMASI!
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Yeay!{" "}
              <span className="font-serif text-pink-600 italic">
                {invite.to_name}
              </span>{" "}
              bilang MAU! 🎉
            </h1>
            <p className="mt-2 inline-block rounded-full bg-white/90 px-4 py-1.5 text-xs font-bold text-slate-700 shadow-xs ring-1 ring-pink-100">
              {getCountdownLabel(invite.date, invite.time)}
            </p>
          </div>

          <DatePassTicket
            fromName={invite.from_name}
            toName={invite.to_name}
            date={invite.date}
            time={invite.time}
            food={invite.food}
            location={invite.location}
            mapsUrl={invite.maps_url}
            activity={invite.activity}
            dressCode={invite.dress_code}
            note={invite.note}
            replyNote={invite.reply_note}
            theme={invite.theme}
            confirmed
          />

          {/* Download PNG & IG Story */}
          <div className="rounded-3xl border border-pink-100 bg-white/90 p-4 shadow-sm">
            <p className="mb-3 text-center text-xs font-bold text-slate-600">
              📸 Pamerin Date Pass kamu ke Story / Status!
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  downloadTicketPng(
                    {
                      fromName: invite.from_name,
                      toName: invite.to_name,
                      date: invite.date,
                      time: invite.time,
                      food: invite.food,
                      location: invite.location,
                      activity: invite.activity,
                      dressCode: invite.dress_code,
                      note: invite.note,
                      replyNote: invite.reply_note,
                      theme: invite.theme,
                      confirmed: true,
                    },
                    "story"
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                Simpan IG Story (9:16)
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTicketPng(
                    {
                      fromName: invite.from_name,
                      toName: invite.to_name,
                      date: invite.date,
                      time: invite.time,
                      food: invite.food,
                      location: invite.location,
                      activity: invite.activity,
                      dressCode: invite.dress_code,
                      note: invite.note,
                      replyNote: invite.reply_note,
                      theme: invite.theme,
                      confirmed: true,
                    },
                    "card"
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-pink-200 bg-pink-50/70 px-4 py-3 text-xs font-bold text-pink-700 transition hover:bg-pink-100/70"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Simpan Tiket (PNG)
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <a
              href={buildGoogleCalendarUrl(invite)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-3 text-xs font-bold text-white shadow-md shadow-pink-500/25 transition hover:brightness-105"
            >
              <CalendarPlus className="h-4 w-4" />
              Simpan ke Google Calendar
            </a>
            <a
              href={buildWhatsAppReplyLink(invite)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Kabari via WhatsApp
            </a>
            <Link
              href="/create"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-pink-200 bg-white px-5 py-3 text-xs font-bold text-pink-700 transition hover:bg-pink-50"
            >
              <Sparkles className="h-4 w-4" />
              Buat Ajakan Sendiri
            </Link>
          </div>
        </div>
      ) : isReschedule && !showRescheduleForm ? (
        <div className="rounded-[32px] border border-violet-200 bg-white/95 p-6 text-center shadow-[0_24px_70px_-24px_rgba(124,58,237,0.2)] sm:p-9">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-pink-500 text-3xl text-white shadow-lg">
            🗓️
          </div>
          <span className="inline-block rounded-full border border-violet-200 bg-violet-50 px-4 py-1 text-xs font-bold text-violet-700">
            Usulan Jadwal Alternatif Terkirim!
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Usulanmu sudah masuk ke{" "}
            <span className="font-serif text-pink-600 italic">
              {invite.from_name}
            </span>
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Tinggal tunggu {invite.from_name} menyetujui jadwal barunya di
            Dashboard, atau kabari langsung lewat WhatsApp biar makin cepat!
          </p>

          <div className="mt-6 space-y-2 rounded-3xl border border-violet-100 bg-violet-50/50 p-5 text-left text-sm">
            <div className="flex items-baseline justify-between gap-4 border-b border-violet-100 pb-2.5">
              <span className="text-xs font-semibold text-slate-500">
                🗓️ Usulan Baru
              </span>
              <strong className="text-right font-extrabold text-violet-900">
                {invite.proposed_date ? formatDateID(invite.proposed_date) : "-"}{" "}
                · {invite.proposed_time || "-"} WIB
              </strong>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-xs font-semibold text-slate-500">
                🍽️ Rencana Awal
              </span>
              <span className="text-right text-xs font-semibold text-slate-700">
                {invite.food} ({invite.location})
              </span>
            </div>
            {invite.reply_note ? (
              <div className="mt-2 rounded-2xl bg-white px-4 py-3 text-xs italic text-slate-700 ring-1 ring-violet-100">
                “{invite.reply_note}”
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <a
              href={buildWhatsAppRescheduleLink(invite)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Kabari {invite.from_name} via WA
            </a>
            <button
              type="button"
              onClick={() => setShowRescheduleForm(true)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-violet-200 bg-white px-5 py-3 text-xs font-bold text-violet-700 transition hover:bg-violet-50"
            >
              <CalendarClock className="h-4 w-4" />
              Ubah Usulan
            </button>
          </div>

          <button
            type="button"
            onClick={handleAccept}
            disabled={accepting}
            className="mt-4 text-xs font-semibold text-pink-600 underline-offset-4 hover:underline"
          >
            Ternyata aku bisa di jadwal awal! Terima sekarang 💕
          </button>
        </div>
      ) : (
        <div className="rounded-[32px] border border-pink-100 bg-white/95 p-6 text-center shadow-[0_24px_70px_-24px_rgba(225,29,100,0.25)] backdrop-blur-md sm:p-9">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br ${themeMeta.swatch} text-3xl shadow-lg`}
          >
            💌
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-4 py-1 text-xs font-bold text-pink-700">
            <span>{themeMeta.emoji}</span>
            <span>Ada Undangan Spesial Buat Kamu!</span>
          </span>

          <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Hai{" "}
            <span className="font-serif text-pink-600 italic">
              {invite.to_name}
            </span>
            ,
            <br />
            mau kencan sama{" "}
            <span className="text-slate-900">{invite.from_name}</span>?
          </h1>

          {/* Itinerary Summary */}
          <div className="mt-6 space-y-2.5 rounded-3xl border border-pink-100 bg-pink-50/45 p-5 text-left text-sm">
            <div className="flex items-baseline justify-between gap-4 border-b border-pink-100/80 pb-2.5">
              <span className="text-xs font-semibold text-slate-500">
                📅 Kapan
              </span>
              <strong className="text-right font-bold text-slate-900">
                {formatDateID(invite.date)} · {invite.time} WIB
              </strong>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-pink-100/80 pb-2.5">
              <span className="text-xs font-semibold text-slate-500">
                🍽️ Makan
              </span>
              <strong className="text-right font-bold text-slate-900">
                {invite.food}
              </strong>
            </div>
            <div className="border-b border-pink-100/80 pb-2.5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs font-semibold text-slate-500">
                  📍 Tempat
                </span>
                <strong className="text-right font-bold text-slate-900">
                  {invite.location}
                </strong>
              </div>
              {mapsLink ? (
                <div className="mt-2 flex justify-end">
                  <a
                    href={mapsLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white px-3 py-1 text-[11px] font-bold text-pink-700 shadow-2xs transition hover:bg-pink-50"
                  >
                    <MapPin className="h-3 w-3" />
                    {mapsLink.isDirect
                      ? "Lihat Pin Google Maps"
                      : "Cari Lokasi di Google Maps"}
                  </a>
                </div>
              ) : null}
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-pink-100/80 pb-2.5">
              <span className="text-xs font-semibold text-slate-500">
                🎡 Aktivitas
              </span>
              <strong className="text-right font-bold text-slate-900">
                {invite.activity}
              </strong>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-xs font-semibold text-slate-500">
                👗 Dress Code
              </span>
              <strong className="text-right font-bold text-slate-900">
                {invite.dress_code}
              </strong>
            </div>
          </div>

          <blockquote className="mt-5 rounded-2xl border border-pink-100 bg-gradient-to-br from-rose-50/80 to-orange-50/40 px-5 py-4 font-serif text-base italic text-rose-900">
            “{invite.note}”
          </blockquote>

          {!showRescheduleForm ? (
            <>
              {/* Optional reply */}
              <div className="mt-6 text-left">
                <label
                  htmlFor="replyNoteInput"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Tulis balasan manis untuk {invite.from_name} (opsional):
                </label>
                <input
                  id="replyNoteInput"
                  type="text"
                  maxLength={240}
                  value={replyNote}
                  onChange={(e) => setReplyNote(e.target.value)}
                  placeholder="misal: Mau banget! Jangan telat jemput ya 😆"
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/30 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>

              {/* RSVP Buttons */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleAccept}
                  disabled={accepting}
                  style={{ transform: `scale(${acceptScale})` }}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-600 via-rose-500 to-rose-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-500/30 transition duration-200 hover:brightness-105 disabled:opacity-60 sm:text-base"
                >
                  {accepting ? "Mengonfirmasi... 💕" : "💕 Mau Banget! Gas!"}
                </button>

                <button
                  type="button"
                  onMouseEnter={dodgeDeclineButton}
                  onClick={(e) => {
                    e.preventDefault();
                    dodgeDeclineButton();
                  }}
                  style={{
                    transform: `translate(${dodgeOffset.x}px, ${dodgeOffset.y}px)`,
                  }}
                  className="rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-500 transition-transform duration-150 hover:bg-slate-50 sm:text-sm"
                >
                  😅 Nggak dulu deh
                </button>
              </div>

              {teaseMessage ? (
                <p className="mt-4 min-h-[20px] text-xs font-bold text-pink-600">
                  {teaseMessage}
                </p>
              ) : null}

              {/* Subtle Reschedule Option */}
              <div className="mt-6 border-t border-pink-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRescheduleForm(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-violet-700"
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  Lagi nggak bisa di jam ini? Ajukan jadwal alternatif →
                </button>
              </div>
            </>
          ) : (
            <form
              onSubmit={handleSubmitReschedule}
              className="mt-6 space-y-4 rounded-3xl border border-violet-200 bg-violet-50/50 p-5 text-left"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-extrabold text-violet-950">
                    🗓️ Ajukan Jadwal Alternatif
                  </h2>
                  <p className="text-[11px] text-slate-600">
                    Biar {invite.from_name} tahu kapan kamu senggang!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRescheduleForm(false)}
                  aria-label="Tutup form nego jadwal"
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-white hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proposedDate"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Usulan Tanggal
                  </label>
                  <input
                    id="proposedDate"
                    type="date"
                    required
                    value={proposedDate}
                    onChange={(e) => setProposedDate(e.target.value)}
                    className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="proposedTime"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Usulan Jam
                  </label>
                  <input
                    id="proposedTime"
                    type="time"
                    required
                    value={proposedTime}
                    onChange={(e) => setProposedTime(e.target.value)}
                    className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="rescheduleNote"
                  className="mb-1 block text-xs font-bold text-slate-700"
                >
                  Catatan / Request Menu (Opsional)
                </label>
                <input
                  id="rescheduleNote"
                  type="text"
                  maxLength={240}
                  value={rescheduleNote}
                  onChange={(e) => setRescheduleNote(e.target.value)}
                  placeholder="misal: Sabtu aku ada kelas, Minggu jam 19:00 gimana? 🥺"
                  className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {rescheduleError ? (
                <p className="text-xs font-semibold text-rose-600">
                  {rescheduleError}
                </p>
              ) : null}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={rescheduling}
                  className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                >
                  {rescheduling ? "Mengirim usulan..." : "Kirim Usulan Jadwal"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowRescheduleForm(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600"
                >
                  Batal
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
