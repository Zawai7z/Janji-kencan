import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Download,
  HeartHandshake,
  Lock,
  MapPin,
  MessageCircleHeart,
  Palette,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { HeroTicketShowcase } from "@/components/HeroTicketShowcase";

const STEPS = [
  {
    step: "01",
    title: "Rancang Kencan Impian",
    desc: "Pilih tanggal, jam, makanan favorit, lokasi, aktivitas setelah makan, dress code, dan tulis pesan manis — lihat tiketnya berubah real-time.",
    icon: Wand2,
  },
  {
    step: "02",
    title: "Kirim Link ke WhatsApp Doi",
    desc: "Dapatkan tautan undangan unik dengan preview WhatsApp personal. Doi langsung bisa buka tanpa perlu login atau install aplikasi.",
    icon: MessageCircleHeart,
  },
  {
    step: "03",
    title: "Doi Klik “Mau!” & Resmi Jadi",
    desc: "Tombol tolak bakal kabur saat didekati! Begitu doi klik Mau, confetti meluncur dan tiket Date Pass siap disimpan ke Google Calendar.",
    icon: CalendarCheck2,
  },
];

const FEATURES = [
  {
    icon: Palette,
    title: "4 Tema Tiket Estetik",
    desc: "Pilih suasana Romantic Blush, Midnight Neon, Matcha Cozy, atau Vintage Polaroid yang berubah real-time.",
  },
  {
    icon: Download,
    title: "Unduh IG Story (9:16) & PNG",
    desc: "Ekspor Date Pass beresolusi tinggi langsung ke PNG untuk dibagikan ke Instagram Story atau WhatsApp Status.",
  },
  {
    icon: HeartHandshake,
    title: "Tombol Tolak Kabur + Nego Jadwal",
    desc: "Gimmick tombol kabur tetap ada, ditambah opsi reschedule halus kalau doi ingin mengusulkan jam alternatif.",
  },
  {
    icon: MapPin,
    title: "Pin Google Maps & Calendar",
    desc: "Sematkan tautan Google Maps lokasi kencan dan simpan jadwal otomatis ke Google Calendar dalam 1 klik.",
  },
  {
    icon: Sparkles,
    title: "Guest Mode + Auto-Claim",
    desc: "Coba langsung tanpa daftar. Begitu masuk atau registrasi, undangan tamu otomatis diklaim ke Dashboard-mu.",
  },
  {
    icon: Lock,
    title: "Dashboard Pribadi + RLS",
    desc: "Riwayat undangan & usulan jadwal doi dijaga PostgreSQL Row Level Security — privat hanya untuk pemiliknya.",
  },
];

export default async function LandingPage() {
  let isLoggedIn = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isLoggedIn = Boolean(user);
  } catch {
    isLoggedIn = false;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      {/* HERO SECTION */}
      <section className="grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr]">
        <div className="space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-pink-200/90 bg-white/90 px-4 py-1.5 text-xs font-bold text-pink-700 shadow-sm">
            <span>💘</span>
            <span>Rencana Kencan Anti-Wacana · v2.0</span>
          </div>

          <h1 className="text-4xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px]">
            Ajak Doi Kencan dengan{" "}
            <span className="font-serif text-pink-600 italic">
              Undangan Spesial
            </span>
          </h1>

          <p className="mx-auto max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
            Ubah ajakan kencan biasa jadi momen yang bikin senyum-senyum
            sendiri. Rancang jadwal, tempat makan, hingga aktivitas — lalu kirim
            tiket kencan digital interaktif yang langsung bisa dikonfirmasi doi!
          </p>

          <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row lg:justify-start">
            <Link
              href="/create"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-600 via-rose-500 to-rose-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-pink-500/30 transition hover:-translate-y-0.5 hover:brightness-105 sm:w-auto sm:text-base"
            >
              <Sparkles className="h-4 w-4" />
              Buat Undangan Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-pink-200 bg-white/90 px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-pink-300 hover:bg-pink-50/70 hover:text-pink-700 sm:w-auto sm:text-base"
            >
              {isLoggedIn ? "📅 Buka Dashboard-ku" : "Masuk / Pantau Janji"}
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500 lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Bisa coba tanpa login (Guest Mode)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Doi buka link tanpa akun
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Privasi dijaga RLS
            </span>
          </div>
        </div>

        {/* Hero Visual Preview */}
        <HeroTicketShowcase />
      </section>

      {/* HOW IT WORKS */}
      <section id="cara-kerja" className="mt-24 sm:mt-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-[0.16em] text-pink-600 uppercase">
            Cara Kerja
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Cuma 3 Langkah dari{" "}
            <span className="font-serif text-pink-600 italic">
              Wacana ke Hari-H
            </span>
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Simpel, cepat, dan bikin ajakan kencanmu terasa jauh lebih niat
            daripada sekadar chat biasa.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group relative rounded-3xl border border-pink-100 bg-white/90 p-7 shadow-sm transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-xl hover:shadow-pink-500/10"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/25">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-serif text-3xl font-bold text-pink-100 transition group-hover:text-pink-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="fitur" className="mt-24 sm:mt-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-[0.16em] text-pink-600 uppercase">
            Fitur Utama v2.0
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Dirancang Manis untuk{" "}
            <span className="font-serif text-pink-600 italic">
              Pengalaman Terbaik
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-3xl border border-pink-100/90 bg-white/85 p-6 shadow-sm backdrop-blur-sm transition hover:border-pink-200 hover:shadow-md"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="mt-24 overflow-hidden rounded-[32px] bg-gradient-to-br from-pink-600 via-rose-500 to-orange-400 px-6 py-12 text-center text-white shadow-2xl shadow-pink-500/25 sm:px-12 sm:py-14">
        <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-xs font-bold tracking-wider uppercase backdrop-blur-sm">
          Siap bikin doi senyum hari ini?
        </span>
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Buat Tiket Kencan Pertamamu dalam 60 Detik 💌
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-pink-100 sm:text-base">
          Mulai langsung sebagai tamu tanpa daftar, atau buat akun gratis untuk
          menyimpan &amp; memantau semua riwayat janji kencanmu secara privat.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/create"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-pink-600 shadow-lg transition hover:bg-pink-50 sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            Buat Undangan Sekarang
          </Link>
          {!isLoggedIn ? (
            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto"
            >
              Daftar Akun Gratis
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}

