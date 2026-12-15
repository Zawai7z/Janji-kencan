"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
} from "lucide-react";
import type { Invite } from "@/types/invite";
import {
  buildInviteUrl,
  buildWhatsAppInviteLink,
  formatDateID,
  resolveMapsLink,
} from "@/lib/invites";
import { getThemeMeta } from "@/lib/themes";
import { downloadTicketPng } from "@/lib/ticket-canvas";

interface DashboardClientProps {
  userName: string;
  initialInvites: Invite[];
}

type FilterStatus = "all" | "pending" | "reschedule" | "accepted";

export function DashboardClient({
  userName,
  initialInvites,
}: DashboardClientProps) {
  const [invites, setInvites] = useState<Invite[]>(initialInvites);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = invites.length;
    const accepted = invites.filter((i) => i.status === "accepted").length;
    const reschedule = invites.filter((i) => i.status === "reschedule").length;
    const pending = invites.filter((i) => i.status === "pending").length;
    return { total, accepted, reschedule, pending };
  }, [invites]);

  const filteredInvites = useMemo(() => {
    if (filter === "all") return invites;
    return invites.filter((i) => i.status === filter);
  }, [invites, filter]);

  async function handleCopy(inv: Invite) {
    try {
      await navigator.clipboard.writeText(buildInviteUrl(inv.id));
      setCopiedId(inv.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  }

  async function handleApproveReschedule(id: string) {
    setApprovingId(id);
    try {
      const res = await fetch(
        `/api/invites/${encodeURIComponent(id)}/approve-reschedule`,
        { method: "POST" }
      );
      if (res.ok) {
        const data = (await res.json()) as { invite?: Invite };
        if (data.invite) {
          setInvites((prev) =>
            prev.map((item) => (item.id === id ? data.invite! : item))
          );
        }
      }
    } finally {
      setApprovingId(null);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/invites/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setInvites((prev) => prev.filter((item) => item.id !== id));
        setConfirmDeleteId(null);
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Top Banner */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/90 px-3.5 py-1 text-xs font-bold text-pink-700">
            🔒 Dashboard Pribadi · Dilindungi RLS
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Halo,{" "}
            <span className="font-serif text-pink-600 italic">{userName}</span>{" "}
            💌
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau semua ajakan kencanmu, balas usulan jadwal doi, dan unduh
            Date Pass kapan saja.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/25 transition hover:-translate-y-0.5 hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          Buat Janji Baru
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-3xl border border-pink-100 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Total Janji</span>
            <Sparkles className="h-4 w-4 text-pink-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {stats.total}
          </p>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700">Diterima</span>
            <Heart className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700 sm:text-3xl">
            {stats.accepted}
          </p>
        </div>

        <div className="rounded-3xl border border-amber-100 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700">Menunggu</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-700 sm:text-3xl">
            {stats.pending}
          </p>
        </div>

        <div className="rounded-3xl border border-violet-100 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-violet-700">
              Nego Jadwal
            </span>
            <CalendarClock className="h-4 w-4 text-violet-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-violet-700 sm:text-3xl">
            {stats.reschedule}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: `Semua (${stats.total})` },
            { key: "pending", label: `Menunggu (${stats.pending})` },
            { key: "reschedule", label: `Nego Jadwal (${stats.reschedule})` },
            { key: "accepted", label: `Diterima (${stats.accepted})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              filter === tab.key
                ? "bg-slate-900 text-white shadow-sm"
                : "border border-pink-100 bg-white text-slate-600 hover:border-pink-200 hover:bg-pink-50/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Invites List */}
      {filteredInvites.length === 0 ? (
        <div className="mt-8 rounded-[30px] border border-dashed border-pink-200 bg-white/85 px-6 py-14 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-2xl">
            💌
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">
            {invites.length === 0
              ? "Belum ada janji kencan nih!"
              : "Tidak ada undangan pada filter ini"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            {invites.length === 0
              ? "Yuk buat undangan kencan pertamamu sekarang dan kirim ke doi biar nggak cuma jadi wacana."
              : "Coba pilih tab filter lainnya atau buat janji kencan baru."}
          </p>
          <Link
            href="/create"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-pink-500/25"
          >
            <Plus className="h-4 w-4" />
            Buat Undangan Pertama
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {filteredInvites.map((inv) => {
            const url = buildInviteUrl(inv.id);
            const isAccepted = inv.status === "accepted";
            const isReschedule = inv.status === "reschedule";
            const themeMeta = getThemeMeta(inv.theme);
            const mapsLink = resolveMapsLink(inv.maps_url, inv.location);

            return (
              <article
                key={inv.id}
                className="flex flex-col justify-between rounded-[26px] border border-pink-100 bg-white/95 p-6 shadow-sm transition hover:border-pink-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {inv.from_name}{" "}
                        <span className="text-pink-500" aria-hidden="true">
                          ♥
                        </span>{" "}
                        {inv.to_name}
                      </h3>
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {themeMeta.emoji} {themeMeta.name}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                        isAccepted
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : isReschedule
                            ? "bg-violet-50 text-violet-700 ring-1 ring-violet-200"
                            : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                      }`}
                    >
                      {isAccepted
                        ? "Diterima 💕"
                        : isReschedule
                          ? "Nego Jadwal 🗓️"
                          : "Menunggu ⏳"}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs font-medium text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-pink-500" />
                      <span>
                        {formatDateID(inv.date)} · {inv.time} WIB
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Utensils className="h-4 w-4 shrink-0 text-pink-500" />
                      <span className="truncate">
                        {inv.food} ({inv.location})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 shrink-0 text-pink-500" />
                      <span>
                        {inv.activity} · {inv.dress_code}
                      </span>
                    </div>
                  </div>

                  {/* Reschedule Proposal Box */}
                  {isReschedule && inv.proposed_date ? (
                    <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50/75 p-4 text-xs">
                      <p className="font-extrabold text-violet-900">
                        🗓️ Usulan Jadwal Baru dari {inv.to_name}:
                      </p>
                      <p className="mt-1 font-bold text-violet-800">
                        {formatDateID(inv.proposed_date)} ·{" "}
                        {inv.proposed_time || inv.time} WIB
                      </p>
                      {inv.reply_note ? (
                        <p className="mt-1.5 italic text-violet-900/90">
                          “{inv.reply_note}”
                        </p>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => handleApproveReschedule(inv.id)}
                        disabled={approvingId === inv.id}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-violet-700 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {approvingId === inv.id
                          ? "Menyetujui..."
                          : "Setujui Usulan & Konfirmasi!"}
                      </button>
                    </div>
                  ) : inv.reply_note ? (
                    <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
                      <span className="font-bold text-emerald-700">
                        💬 Balasan {inv.to_name}:
                      </span>{" "}
                      “{inv.reply_note}”
                    </div>
                  ) : null}
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-pink-100/80 pt-4">
                  <Link
                    href={`/invite/${encodeURIComponent(inv.id)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Buka
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopy(inv)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-semibold text-pink-700 transition hover:bg-pink-50"
                  >
                    {copiedId === inv.id ? (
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

                  <a
                    href={buildWhatsAppInviteLink(inv, url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WA
                  </a>

                  {mapsLink ? (
                    <a
                      href={mapsLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Buka di Google Maps"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      <MapPin className="h-3.5 w-3.5 text-pink-500" />
                      Maps
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={() =>
                      downloadTicketPng(
                        {
                          fromName: inv.from_name,
                          toName: inv.to_name,
                          date: inv.date,
                          time: inv.time,
                          food: inv.food,
                          location: inv.location,
                          activity: inv.activity,
                          dressCode: inv.dress_code,
                          note: inv.note,
                          replyNote: inv.reply_note,
                          theme: inv.theme,
                          confirmed: isAccepted,
                        },
                        "story"
                      )
                    }
                    title="Unduh Date Pass IG Story (PNG)"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Story
                  </button>

                  {!isAccepted ? (
                    <Link
                      href={`/create?edit=${encodeURIComponent(inv.id)}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                  ) : null}

                  <div className="ml-auto">
                    {confirmDeleteId === inv.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(inv.id)}
                          disabled={deletingId === inv.id}
                          className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {deletingId === inv.id ? "..." : "Ya, Hapus"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(inv.id)}
                        title="Hapus undangan"
                        aria-label="Hapus undangan"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
