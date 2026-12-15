import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { Navbar } from "@/components/Navbar";
import { GuestClaimSync } from "@/components/GuestClaimSync";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "JanjiKencan — Buat Undangan Kencan Interaktif & Tiket Digital",
    template: "%s · JanjiKencan",
  },
  description:
    "Rencanakan kencan anti-wacana: pilih tanggal, tempat makan, aktivitas, lalu kirim link undangan interaktif lengkap dengan Date Pass digital & tombol tolak kabur!",
  openGraph: {
    title: "JanjiKencan — Undangan Kencan Interaktif Anti-Wacana 💌",
    description:
      "Buat undangan kencan spesial lengkap dengan live preview tiket digital, tombol tolak kabur, dan integrasi Google Calendar & WhatsApp.",
    type: "website",
    locale: "id_ID",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publicEnv = getSupabaseEnv();
  const safeRuntimeEnvScript = `window.__JANJIKENCAN_ENV__=${JSON.stringify(publicEnv).replace(/</g, "\\u003c")};`;

  let navUser: { id: string; email?: string; name: string } | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const displayName =
        (typeof user.user_metadata?.full_name === "string" &&
          user.user_metadata.full_name.trim()) ||
        user.email?.split("@")[0] ||
        "Pengguna";

      navUser = {
        id: user.id,
        email: user.email,
        name: displayName,
      };
    }
  } catch {
    // Graceful fallback if env vars are missing during build
  }

  return (
    <html lang="id" className={`${jakarta.variable} ${playfair.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: safeRuntimeEnvScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        {/* Ambient background orbs */}
        <div
          aria-hidden="true"
          className="bg-ambient-orb -top-28 -left-24 h-80 w-80 bg-pink-300/30"
        />
        <div
          aria-hidden="true"
          className="bg-ambient-orb top-1/3 -right-24 h-96 w-96 bg-orange-200/35"
        />
        <div
          aria-hidden="true"
          className="bg-ambient-orb -bottom-24 left-1/3 h-80 w-80 bg-rose-200/30"
        />

        <Navbar user={navUser} />
        <GuestClaimSync isAuthenticated={Boolean(navUser)} />

        <main className="flex-1">{children}</main>

        <footer className="mt-16 border-t border-pink-100/80 bg-white/60 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-7 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left">
            <p>
              Dibuat dengan <span aria-label="cinta">💖</span> untuk{" "}
              <strong className="font-semibold text-slate-700">
                JanjiKencan v2.0
              </strong>{" "}
              · Next.js, TypeScript, Tailwind &amp; Supabase
            </p>
            <p className="text-slate-400">
              Anti-Wacana Date Planner · Ready for SKALO Cloud &amp; Vercel
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

