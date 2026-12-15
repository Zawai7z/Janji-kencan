import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { InviteTheme } from "@/types/invite";

const ALLOWED_THEMES: InviteTheme[] = ["blush", "midnight", "matcha", "polaroid"];

const INVITE_SELECT_FIELDS =
  "id, user_id, from_name, to_name, date, time, food, location, maps_url, activity, dress_code, note, theme, status, reply_note, proposed_date, proposed_time, accepted_at, created_at, updated_at";

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

function cleanTheme(val: unknown): InviteTheme {
  if (typeof val === "string" && ALLOWED_THEMES.includes(val as InviteTheme)) {
    return val as InviteTheme;
  }
  return "blush";
}

function validateMapsUrl(val: unknown): { url: string; valid: boolean } {
  const cleaned = cleanText(val, 300);
  if (!cleaned) return { url: "", valid: true };
  if (/^https?:\/\/.+/i.test(cleaned)) return { url: cleaned, valid: true };
  return { url: "", valid: false };
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan login untuk melihat daftar janji kencanmu." },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("invites")
    .select(INVITE_SELECT_FIELDS)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat daftar janji kencan." },
      { status: 500 }
    );
  }

  return NextResponse.json({ invites: data ?? [] });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`create:${ip}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan, coba sebentar lagi ya." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Format data tidak valid." },
      { status: 400 }
    );
  }

  const fromName = cleanText(body.fromName, 50);
  const toName = cleanText(body.toName, 50);
  const date = cleanText(body.date, 20);
  const time = cleanText(body.time, 20);
  const food = cleanText(body.food, 80);
  const location =
    cleanText(body.location, 100) || "Nanti kita pilih spot terbaik bareng";
  const mapsCheck = validateMapsUrl(body.mapsUrl);
  const activity =
    cleanText(body.activity, 80) || "Ngobrol santai & jalan bareng";
  const dressCode =
    cleanText(body.dressCode, 60) || "Bebas yang bikin nyaman";
  const note =
    cleanText(body.note, 280) || "Aku udah nggak sabar ketemu kamu!";
  const theme = cleanTheme(body.theme);

  if (!fromName || !toName || !date || !time || !food) {
    return NextResponse.json(
      {
        error:
          "Nama kamu, nama doi, tanggal, jam, dan pilihan makan wajib diisi.",
      },
      { status: 400 }
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Format tanggal tidak valid." },
      { status: 400 }
    );
  }

  if (!mapsCheck.valid) {
    return NextResponse.json(
      {
        error:
          "Link Google Maps harus diawali dengan https:// ya (atau kosongkan saja).",
      },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const id = crypto.randomBytes(9).toString("base64url");

  if (user) {
    const { data, error } = await supabase
      .from("invites")
      .insert({
        id,
        user_id: user.id,
        from_name: fromName,
        to_name: toName,
        date,
        time,
        food,
        location,
        maps_url: mapsCheck.url,
        activity,
        dress_code: dressCode,
        note,
        theme,
      })
      .select(INVITE_SELECT_FIELDS)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Gagal menyimpan undangan ke database." },
        { status: 500 }
      );
    }

    return NextResponse.json({ invite: data, isGuest: false }, { status: 201 });
  }

  // Guest Mode
  const claimToken = crypto.randomBytes(24).toString("hex");
  const { data, error } = await supabase.rpc("create_guest_invite", {
    p_id: id,
    p_claim_token: claimToken,
    p_from_name: fromName,
    p_to_name: toName,
    p_date: date,
    p_time: time,
    p_food: food,
    p_location: location,
    p_maps_url: mapsCheck.url,
    p_activity: activity,
    p_dress_code: dressCode,
    p_note: note,
    p_theme: theme,
  });

  if (error || !data) {
    return NextResponse.json(
      { error: "Gagal membuat undangan tamu. Coba lagi sebentar ya." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      invite: data,
      isGuest: true,
      guestClaim: {
        id,
        token: claimToken,
        toName,
        createdAt: new Date().toISOString(),
      },
    },
    { status: 201 }
  );
}
