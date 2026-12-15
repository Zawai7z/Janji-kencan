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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !/^[A-Za-z0-9_-]{8,32}$/.test(id)) {
    return NextResponse.json(
      { error: "Undangan kencan tidak ditemukan." },
      { status: 404 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("get_public_invite", { p_id: id })
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Undangan kencan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ invite: data });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`patch:${ip}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan, coba sebentar lagi ya." },
      { status: 429 }
    );
  }

  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan login untuk mengubah undangan." },
      { status: 401 }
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
  const mapsUrl = cleanText(body.mapsUrl, 300);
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

  if (mapsUrl && !/^https?:\/\/.+/i.test(mapsUrl)) {
    return NextResponse.json(
      {
        error:
          "Link Google Maps harus diawali dengan https:// ya (atau kosongkan saja).",
      },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("invites")
    .update({
      from_name: fromName,
      to_name: toName,
      date,
      time,
      food,
      location,
      maps_url: mapsUrl,
      activity,
      dress_code: dressCode,
      note,
      theme,
      status: "pending",
      proposed_date: null,
      proposed_time: "",
    })
    .eq("id", id)
    .in("status", ["pending", "reschedule"])
    .select(INVITE_SELECT_FIELDS)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Gagal memperbarui undangan." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      {
        error:
          "Undangan tidak ditemukan atau sudah dikonfirmasi oleh doi sehingga tidak bisa diubah.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ invite: data });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`del:${ip}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan, coba sebentar lagi ya." },
      { status: 429 }
    );
  }

  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan login untuk menghapus undangan." },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("invites")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Gagal menghapus undangan." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Undangan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ deleted: true });
}
