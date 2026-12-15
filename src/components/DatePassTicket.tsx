import { MapPin } from "lucide-react";
import type { InviteTheme } from "@/types/invite";
import { formatDateID, resolveMapsLink } from "@/lib/invites";
import { getThemeMeta } from "@/lib/themes";

interface DatePassTicketProps {
  fromName: string;
  toName: string;
  date: string;
  time: string;
  food: string;
  location: string;
  mapsUrl?: string;
  activity: string;
  dressCode: string;
  note: string;
  replyNote?: string;
  theme?: InviteTheme;
  confirmed?: boolean;
  className?: string;
}

export function DatePassTicket({
  fromName,
  toName,
  date,
  time,
  food,
  location,
  mapsUrl,
  activity,
  dressCode,
  note,
  replyNote,
  theme = "blush",
  confirmed = false,
  className = "",
}: DatePassTicketProps) {
  const t = getThemeMeta(theme);
  const mapsLink = resolveMapsLink(mapsUrl, location);

  return (
    <div
      className={`overflow-hidden rounded-[28px] border transition-colors duration-300 ${t.cardShell} ${className}`}
    >
      {/* Ticket Header */}
      <div
        className={`relative px-6 py-7 text-center text-white ${
          confirmed ? t.headerBgConfirmed : t.headerBg
        }`}
      >
        <div
          className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] uppercase backdrop-blur-sm ${t.badgeBg}`}
        >
          {confirmed ? "CONFIRMED DATE PASS ♥" : "DATE PASS"}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-2xl font-extrabold tracking-tight sm:text-[26px]">
          <span className="max-w-[140px] truncate">{fromName || "Kamu"}</span>
          <span className={t.heartColor} aria-hidden="true">
            ♥
          </span>
          <span className="max-w-[140px] truncate">{toName || "Doi"}</span>
        </div>

        <p className={`mt-1.5 text-xs font-medium ${t.taglineText}`}>
          {confirmed
            ? "Simpan tiket ini sebagai bukti janji anti-batal!"
            : "Undangan Kencan Spesial"}
        </p>
      </div>

      {/* Perforated Divider */}
      <div className={`relative py-3 ${t.dividerBg}`}>
        <div className={`mx-5 border-t-2 border-dashed ${t.dividerBorder}`} />
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-3 h-6 w-6 -translate-y-1/2 rounded-full bg-[#fff7fa] ring-1 ring-pink-100/80"
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 -right-3 h-6 w-6 -translate-y-1/2 rounded-full bg-[#fff7fa] ring-1 ring-pink-100/80"
        />
      </div>

      {/* Ticket Body */}
      <div className={`space-y-4 px-6 pt-1 pb-6 ${t.dividerBg}`}>
        <div className={`grid grid-cols-2 gap-3 rounded-2xl p-3.5 ${t.metaBox}`}>
          <div>
            <span
              className={`block text-[10px] font-bold tracking-[0.12em] uppercase ${t.metaLabel}`}
            >
              TANGGAL
            </span>
            <strong className={`mt-0.5 block text-sm font-bold ${t.metaValue}`}>
              {formatDateID(date)}
            </strong>
          </div>
          <div>
            <span
              className={`block text-[10px] font-bold tracking-[0.12em] uppercase ${t.metaLabel}`}
            >
              JAM
            </span>
            <strong className={`mt-0.5 block text-sm font-bold ${t.metaValue}`}>
              {time || "18:30"} WIB
            </strong>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className={`border-b pb-3 ${t.sectionBorder}`}>
            <span
              className={`block text-[10px] font-bold tracking-[0.12em] uppercase ${t.fieldLabel}`}
            >
              MAKAN &amp; LOKASI
            </span>
            <strong className={`mt-0.5 block font-bold ${t.fieldValue}`}>
              {food || "Ramen & Gyoza Hangat"}
            </strong>
            <span className={`block text-xs ${t.fieldSub}`}>
              {location || "Nanti kita pilih spot terbaik bareng"}
            </span>
            {mapsLink ? (
              <a
                href={mapsLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${t.mapsBtn}`}
              >
                <MapPin className="h-3 w-3" />
                {mapsLink.isDirect ? "Buka di Google Maps" : "Cari Lokasi di Maps"}
              </a>
            ) : null}
          </div>

          <div
            className={`grid grid-cols-2 gap-3 border-b pb-3 ${t.sectionBorder}`}
          >
            <div>
              <span
                className={`block text-[10px] font-bold tracking-[0.12em] uppercase ${t.fieldLabel}`}
              >
                AKTIVITAS
              </span>
              <strong
                className={`mt-0.5 block text-[13px] font-semibold ${t.fieldValue}`}
              >
                {activity || "Nonton Bioskop"}
              </strong>
            </div>
            <div>
              <span
                className={`block text-[10px] font-bold tracking-[0.12em] uppercase ${t.fieldLabel}`}
              >
                DRESS CODE
              </span>
              <strong
                className={`mt-0.5 block text-[13px] font-semibold ${t.fieldValue}`}
              >
                {dressCode || "Kasual Santai & Nyaman"}
              </strong>
            </div>
          </div>

          <blockquote
            className={`rounded-2xl border px-4 py-3 font-serif text-sm italic ${t.quoteBox}`}
          >
            “{note || "Aku udah nggak sabar ketemu kamu!"}”
          </blockquote>

          {replyNote ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3">
              <span className="block text-[10px] font-bold tracking-[0.12em] text-emerald-700 uppercase">
                BALASAN {toName.toUpperCase()}
              </span>
              <p className="mt-1 text-sm font-medium text-emerald-950">
                “{replyNote}”
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
