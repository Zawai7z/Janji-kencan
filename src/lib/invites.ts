import type { Invite } from "@/types/invite";

export const QUICK_TIMES = [
  { label: "☕ Brunch 10:30", value: "10:30" },
  { label: "🌅 Sore Santai 16:00", value: "16:00" },
  { label: "🌙 Dinner 18:30", value: "18:30" },
  { label: "✨ Night Date 20:00", value: "20:00" },
] as const;

export const FOOD_OPTIONS = [
  {
    emoji: "🍜",
    title: "Ramen Jepang",
    desc: "Kuah hangat & gyoza",
    value: "Ramen & Gyoza Hangat",
  },
  {
    emoji: "🥩",
    title: "AYCE BBQ",
    desc: "Nge-grill bareng sepuasnya",
    value: "All You Can Eat BBQ",
  },
  {
    emoji: "☕",
    title: "Kafe Estetik",
    desc: "Kopi, pastry & deep talk",
    value: "Kafe Estetik & Kopi",
  },
  {
    emoji: "🍣",
    title: "Sushi Date",
    desc: "Salmon mentai & matcha",
    value: "Sushi & Matcha",
  },
  {
    emoji: "🕯️",
    title: "Romantic Dinner",
    desc: "Candle light & steak",
    value: "Steak & Fine Dining",
  },
  {
    emoji: "🍢",
    title: "Street Food",
    desc: "Jajan santai malam-malam",
    value: "Street Food & Angkringan",
  },
] as const;

export const ACTIVITY_OPTIONS = [
  { label: "🎬 Nonton Bioskop", value: "Nonton Bioskop" },
  { label: "📸 Photobox & Jalan", value: "Photobox & Jalan Sore" },
  { label: "🍦 Es Krim & Ngobrol", value: "Beli Es Krim & Ngobrol" },
  { label: "🕹️ Main Arcade", value: "Main Arcade / Timezone" },
  { label: "🎤 Karaoke Bareng", value: "Karaoke Berdua" },
  { label: "🛵 Night Ride", value: "Night Ride Keliling Kota" },
] as const;

export const DRESS_OPTIONS = [
  { label: "👕 Kasual Santai", value: "Kasual Santai & Nyaman" },
  { label: "✨ Rapi Elegan", value: "Rapi & Elegan" },
  { label: "🫶 Couple Senada", value: "Outfit Warna Senada" },
  { label: "🌈 Bebas Aja", value: "Bebas Sesuka Hatimu" },
] as const;

export const TEASE_MESSAGES = [
  "Eits, tombolnya kabur! Coba pikir-pikir lagi deh 🥺",
  "Yakin mau nolak makan enak bareng? 🍜✨",
  "Tombol yang pink lebih gampang diklik loh 👉💕",
  "Masa tega nolak undangan se-niat ini sih 😆",
  'Udah deh, klik "Mau Banget!" aja, dijamin seru! 🎉',
] as const;

export const DEFAULT_LOCATION_TEXT = "Nanti kita pilih spot terbaik bareng";

export function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const dd = String(tomorrow.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDateID(dateStr: string): string {
  if (!dateStr) return "Pilih tanggal";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

export function getCountdownLabel(dateStr: string, timeStr: string): string {
  if (!dateStr) return "Sampai ketemu di hari-H! 💕";
  const target = new Date(`${dateStr}T${timeStr || "18:00"}:00`);
  const diffMs = target.getTime() - Date.now();
  if (Number.isNaN(diffMs)) return "Sampai ketemu di hari-H! 💕";
  if (diffMs <= 0) return "🔥 Waktunya kencan! Selamat bersenang-senang!";
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) return `⏳ ${days} hari ${hours} jam lagi menuju kencan!`;
  const mins = Math.max(
    1,
    Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
  );
  return `⏳ ${hours} jam ${mins} menit lagi menuju kencan!`;
}

export function resolveMapsLink(
  mapsUrl?: string | null,
  location?: string | null
): { href: string; isDirect: boolean } | null {
  const cleanUrl = (mapsUrl || "").trim();
  if (cleanUrl && /^https?:\/\//i.test(cleanUrl)) {
    return { href: cleanUrl, isDirect: true };
  }
  const cleanLoc = (location || "").trim();
  if (cleanLoc && cleanLoc !== DEFAULT_LOCATION_TEXT) {
    return {
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleanLoc)}`,
      isDirect: false,
    };
  }
  return null;
}

export function buildInviteUrl(id: string, origin?: string): string {
  const base =
    origin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  return `${base.replace(/\/$/, "")}/invite/${encodeURIComponent(id)}`;
}

export function buildWhatsAppInviteLink(invite: Invite, url: string): string {
  const text = `Hai ${invite.to_name}! 💌 Aku udah bikin undangan kencan spesial buat kita (${formatDateID(invite.date)}, jam ${invite.time} WIB). Buka link ini ya:\n${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppReplyLink(invite: Invite): string {
  const replyPart = invite.reply_note
    ? `\nCatatan: "${invite.reply_note}"`
    : "";
  const text = `Hai ${invite.from_name}! Aku udah terima undangan kencannya 💕 Sampai ketemu tanggal ${formatDateID(invite.date)} jam ${invite.time} WIB untuk ${invite.food}!${replyPart}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppRescheduleLink(invite: Invite): string {
  const datePart = invite.proposed_date
    ? formatDateID(invite.proposed_date)
    : "hari lain";
  const timePart = invite.proposed_time
    ? ` jam ${invite.proposed_time} WIB`
    : "";
  const notePart = invite.reply_note ? `\nCatatan: "${invite.reply_note}"` : "";
  const text = `Hai ${invite.from_name}! Aku mau banget kencan bareng kamu 💕 tapi boleh nggak kita geser ke ${datePart}${timePart}?${notePart}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildGoogleCalendarUrl(invite: Invite): string {
  const cleanDate = (invite.date || "").replace(/-/g, "");
  const [hh, mm] = (invite.time || "18:30").split(":");
  const startH = String(Number(hh || 18)).padStart(2, "0");
  const startM = String(Number(mm || 0)).padStart(2, "0");
  const endHourNum = (Number(hh || 18) + 2) % 24;
  const endH = String(endHourNum).padStart(2, "0");
  const dates = cleanDate
    ? `${cleanDate}T${startH}${startM}00/${cleanDate}T${endH}${startM}00`
    : "";
  const title = `Kencan ${invite.from_name} & ${invite.to_name} 💕`;
  const mapsLine = invite.maps_url ? `\nMaps: ${invite.maps_url}` : "";
  const details = `Makan: ${invite.food}\nAktivitas: ${invite.activity}\nDress Code: ${invite.dress_code}\nCatatan: ${invite.note}${mapsLine}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    details,
    location: invite.location || "",
  });
  if (dates) params.set("dates", dates);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
