import type { InviteTheme } from "@/types/invite";

export interface ThemeMeta {
  id: InviteTheme;
  name: string;
  emoji: string;
  tagline: string;
  swatch: string;
  // Tailwind classes for DatePassTicket
  cardShell: string;
  headerBg: string;
  headerBgConfirmed: string;
  badgeBg: string;
  heartColor: string;
  taglineText: string;
  dividerBg: string;
  dividerBorder: string;
  metaBox: string;
  metaLabel: string;
  metaValue: string;
  sectionBorder: string;
  fieldLabel: string;
  fieldValue: string;
  fieldSub: string;
  quoteBox: string;
  mapsBtn: string;
  // Hex colors for high-DPI HTML5 Canvas PNG / IG Story renderer
  canvas: {
    storyBgStart: string;
    storyBgMid: string;
    storyBgEnd: string;
    storyTextPrimary: string;
    storyTextMuted: string;
    cardBg: string;
    cardBorder: string;
    headerStart: string;
    headerEnd: string;
    headerConfirmedStart: string;
    headerConfirmedEnd: string;
    headerText: string;
    headerSubText: string;
    dividerDash: string;
    metaBg: string;
    accentLabel: string;
    mutedLabel: string;
    bodyText: string;
    subText: string;
    quoteBg: string;
    quoteBorder: string;
    quoteText: string;
    replyBg: string;
    replyBorder: string;
    replyLabel: string;
    replyText: string;
  };
}

export const TICKET_THEMES: Record<InviteTheme, ThemeMeta> = {
  blush: {
    id: "blush",
    name: "Romantic Blush",
    emoji: "🌸",
    tagline: "Manis & romantis",
    swatch: "from-pink-600 to-rose-400",
    cardShell:
      "border-pink-100 bg-white shadow-[0_24px_60px_-20px_rgba(225,29,100,0.22)]",
    headerBg: "bg-gradient-to-br from-pink-600 via-rose-500 to-rose-400",
    headerBgConfirmed:
      "bg-gradient-to-br from-rose-600 via-pink-500 to-orange-400",
    badgeBg: "bg-white/20 text-white",
    heartColor: "text-pink-200",
    taglineText: "text-pink-100/95",
    dividerBg: "bg-white",
    dividerBorder: "border-pink-200",
    metaBox: "bg-pink-50/70",
    metaLabel: "text-rose-500/85",
    metaValue: "text-slate-900",
    sectionBorder: "border-pink-100/80",
    fieldLabel: "text-slate-400",
    fieldValue: "text-slate-900",
    fieldSub: "text-slate-500",
    quoteBox:
      "border-pink-100 bg-gradient-to-br from-rose-50/80 to-orange-50/40 text-rose-900",
    mapsBtn:
      "border-pink-200 bg-pink-50/80 text-pink-700 hover:bg-pink-100/80",
    canvas: {
      storyBgStart: "#fff1f5",
      storyBgMid: "#fce7f3",
      storyBgEnd: "#ffedd5",
      storyTextPrimary: "#881337",
      storyTextMuted: "#be185d",
      cardBg: "#ffffff",
      cardBorder: "#fbcfe8",
      headerStart: "#db2777",
      headerEnd: "#fb7185",
      headerConfirmedStart: "#e11d48",
      headerConfirmedEnd: "#fb923c",
      headerText: "#ffffff",
      headerSubText: "#ffe4e6",
      dividerDash: "#f472b6",
      metaBg: "#fff1f5",
      accentLabel: "#e11d48",
      mutedLabel: "#94a3b8",
      bodyText: "#0f172a",
      subText: "#64748b",
      quoteBg: "#fff5f7",
      quoteBorder: "#fbcfe8",
      quoteText: "#881337",
      replyBg: "#ecfdf5",
      replyBorder: "#a7f3d0",
      replyLabel: "#047857",
      replyText: "#064e3b",
    },
  },
  midnight: {
    id: "midnight",
    name: "Midnight Neon",
    emoji: "🌙",
    tagline: "Elegan buat night date",
    swatch: "from-violet-700 via-fuchsia-600 to-slate-900",
    cardShell:
      "border-fuchsia-500/30 bg-slate-950 shadow-[0_24px_65px_-18px_rgba(168,85,247,0.45)]",
    headerBg: "bg-gradient-to-br from-violet-700 via-fuchsia-600 to-indigo-900",
    headerBgConfirmed:
      "bg-gradient-to-br from-fuchsia-600 via-purple-600 to-cyan-500",
    badgeBg: "bg-white/15 text-fuchsia-100 ring-1 ring-white/25",
    heartColor: "text-cyan-300",
    taglineText: "text-fuchsia-100/90",
    dividerBg: "bg-slate-950",
    dividerBorder: "border-fuchsia-500/40",
    metaBox: "bg-slate-900/90 ring-1 ring-white/10",
    metaLabel: "text-fuchsia-400",
    metaValue: "text-white",
    sectionBorder: "border-slate-800",
    fieldLabel: "text-slate-400",
    fieldValue: "text-slate-100",
    fieldSub: "text-slate-400",
    quoteBox:
      "border-fuchsia-500/30 bg-gradient-to-br from-fuchsia-950/70 to-indigo-950/70 text-fuchsia-100",
    mapsBtn:
      "border-fuchsia-500/40 bg-fuchsia-950/60 text-fuchsia-200 hover:bg-fuchsia-900/70",
    canvas: {
      storyBgStart: "#09090b",
      storyBgMid: "#1e1b4b",
      storyBgEnd: "#3b0764",
      storyTextPrimary: "#f5d0fe",
      storyTextMuted: "#c084fc",
      cardBg: "#0f172a",
      cardBorder: "#7e22ce",
      headerStart: "#6d28d9",
      headerEnd: "#db2777",
      headerConfirmedStart: "#c026d3",
      headerConfirmedEnd: "#06b6d4",
      headerText: "#ffffff",
      headerSubText: "#f5d0fe",
      dividerDash: "#a855f7",
      metaBg: "#1e293b",
      accentLabel: "#e879f9",
      mutedLabel: "#94a3b8",
      bodyText: "#f8fafc",
      subText: "#94a3b8",
      quoteBg: "#2e1065",
      quoteBorder: "#7e22ce",
      quoteText: "#f5d0fe",
      replyBg: "#064e3b",
      replyBorder: "#10b981",
      replyLabel: "#6ee7b7",
      replyText: "#ecfdf5",
    },
  },
  matcha: {
    id: "matcha",
    name: "Matcha Cozy",
    emoji: "🍵",
    tagline: "Hangat buat coffee date",
    swatch: "from-emerald-700 to-lime-600",
    cardShell:
      "border-emerald-200/80 bg-[#fdfcf7] shadow-[0_24px_60px_-20px_rgba(45,106,79,0.22)]",
    headerBg: "bg-gradient-to-br from-emerald-800 via-emerald-700 to-lime-700",
    headerBgConfirmed:
      "bg-gradient-to-br from-teal-700 via-emerald-600 to-lime-600",
    badgeBg: "bg-white/20 text-emerald-50",
    heartColor: "text-lime-200",
    taglineText: "text-emerald-100/90",
    dividerBg: "bg-[#fdfcf7]",
    dividerBorder: "border-emerald-300/80",
    metaBox: "bg-emerald-50/75",
    metaLabel: "text-emerald-700",
    metaValue: "text-emerald-950",
    sectionBorder: "border-emerald-100",
    fieldLabel: "text-emerald-700/60",
    fieldValue: "text-emerald-950",
    fieldSub: "text-emerald-800/70",
    quoteBox:
      "border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-amber-50/50 text-emerald-950",
    mapsBtn:
      "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
    canvas: {
      storyBgStart: "#f4f7f0",
      storyBgMid: "#e4efe0",
      storyBgEnd: "#f7f3e8",
      storyTextPrimary: "#14532d",
      storyTextMuted: "#3f6212",
      cardBg: "#fdfcf7",
      cardBorder: "#bbf7d0",
      headerStart: "#166534",
      headerEnd: "#4d7c0f",
      headerConfirmedStart: "#0f766e",
      headerConfirmedEnd: "#65a30d",
      headerText: "#ffffff",
      headerSubText: "#dcfce7",
      dividerDash: "#86efac",
      metaBg: "#f0fdf4",
      accentLabel: "#15803d",
      mutedLabel: "#6b7280",
      bodyText: "#052e16",
      subText: "#4b5563",
      quoteBg: "#ecfdf5",
      quoteBorder: "#a7f3d0",
      quoteText: "#064e3b",
      replyBg: "#fef9c3",
      replyBorder: "#fde047",
      replyLabel: "#854d0e",
      replyText: "#713f12",
    },
  },
  polaroid: {
    id: "polaroid",
    name: "Vintage Polaroid",
    emoji: "🎞️",
    tagline: "Klasik & estetik retro",
    swatch: "from-amber-800 via-orange-700 to-amber-500",
    cardShell:
      "border-amber-200 bg-[#fffdf7] shadow-[0_24px_60px_-20px_rgba(180,83,9,0.24)]",
    headerBg: "bg-gradient-to-br from-amber-900 via-amber-700 to-orange-500",
    headerBgConfirmed:
      "bg-gradient-to-br from-orange-700 via-amber-600 to-yellow-500",
    badgeBg: "bg-white/20 text-amber-50",
    heartColor: "text-amber-200",
    taglineText: "text-amber-100/95",
    dividerBg: "bg-[#fffdf7]",
    dividerBorder: "border-amber-300",
    metaBox: "bg-amber-50/80",
    metaLabel: "text-amber-700",
    metaValue: "text-stone-900",
    sectionBorder: "border-amber-100",
    fieldLabel: "text-stone-400",
    fieldValue: "text-stone-900",
    fieldSub: "text-stone-500",
    quoteBox:
      "border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/70 text-amber-950",
    mapsBtn:
      "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
    canvas: {
      storyBgStart: "#fef3c7",
      storyBgMid: "#fde68a",
      storyBgEnd: "#ffedd5",
      storyTextPrimary: "#78350f",
      storyTextMuted: "#b45309",
      cardBg: "#fffdf7",
      cardBorder: "#fcd34d",
      headerStart: "#92400e",
      headerEnd: "#ea580c",
      headerConfirmedStart: "#c2410c",
      headerConfirmedEnd: "#eab308",
      headerText: "#ffffff",
      headerSubText: "#fef3c7",
      dividerDash: "#f59e0b",
      metaBg: "#fffbeb",
      accentLabel: "#b45309",
      mutedLabel: "#78716c",
      bodyText: "#1c1917",
      subText: "#57534e",
      quoteBg: "#fef3c7",
      quoteBorder: "#fcd34d",
      quoteText: "#78350f",
      replyBg: "#ecfdf5",
      replyBorder: "#a7f3d0",
      replyLabel: "#047857",
      replyText: "#064e3b",
    },
  },
};

export const THEME_LIST: ThemeMeta[] = [
  TICKET_THEMES.blush,
  TICKET_THEMES.midnight,
  TICKET_THEMES.matcha,
  TICKET_THEMES.polaroid,
];

export function getThemeMeta(theme?: string | null): ThemeMeta {
  if (
    theme === "blush" ||
    theme === "midnight" ||
    theme === "matcha" ||
    theme === "polaroid"
  ) {
    return TICKET_THEMES[theme];
  }
  return TICKET_THEMES.blush;
}

