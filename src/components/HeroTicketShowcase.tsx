"use client";

import { useState } from "react";
import type { InviteTheme } from "@/types/invite";
import { THEME_LIST } from "@/lib/themes";
import { DatePassTicket } from "@/components/DatePassTicket";

export function HeroTicketShowcase() {
  const [theme, setTheme] = useState<InviteTheme>("blush");

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      {/* Interactive Theme Switcher Pills */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5">
        {THEME_LIST.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTheme(item.id)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
              theme === item.id
                ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                : "border-pink-100 bg-white/90 text-slate-600 hover:border-pink-200 hover:bg-pink-50"
            }`}
          >
            <span>{item.emoji}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>

      <div className="animate-float-slow">
        <DatePassTicket
          fromName="Zawai"
          toName="Aulia"
          date="2026-12-19"
          time="18:30"
          food="Ramen & Gyoza Hangat"
          location="Kayutangan Heritage, Malang"
          activity="Photobox & Jalan Sore"
          dressCode="Outfit Warna Senada"
          note="Kamu nggak perlu mikir apa-apa, cukup dandan paling nyaman. Aku yang traktir!"
          theme={theme}
          confirmed
        />
      </div>

      {/* Floating notification badge */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md sm:absolute sm:-bottom-5 sm:-left-6 sm:mt-0 sm:max-w-xs">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base">
          🎉
        </span>
        <div className="text-xs">
          <p className="font-bold text-slate-900">Aulia klik “Mau Banget!”</p>
          <p className="text-slate-500">“Gas!! Jangan telat jemput ya 😆”</p>
        </div>
      </div>
    </div>
  );
}

