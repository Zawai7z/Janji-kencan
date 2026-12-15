import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`rsvp:${ip}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan, coba sebentar lagi ya." },
      { status: 429 }
    );
  }

  const { id } = await context.params;
  if (!id || !/^[A-Za-z0-9_-]{8,32}$/.test(id)) {
    return NextResponse.json(
      { error: "Undangan kencan tidak ditemukan." },
      { status: 404 }
    );
  }

  let replyNote = "";
  try {
    const body = (await request.json()) as { replyNote?: unknown };
    if (typeof body?.replyNote === "string") {
      replyNote = body.replyNote.trim().slice(0, 240);
    }
  } catch {
    // empty body allowed
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("rsvp_invite", {
      p_id: id,
      p_reply_note: replyNote,
    })
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Undangan kencan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ invite: data });
}

