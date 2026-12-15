import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`reschedule:${ip}`, 25, 60_000)) {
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

  let body: {
    proposedDate?: unknown;
    proposedTime?: unknown;
    replyNote?: unknown;
  };
  try {
    body = (await request.json()) as {
      proposedDate?: unknown;
      proposedTime?: unknown;
      replyNote?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Format data tidak valid." },
      { status: 400 }
    );
  }

  const proposedDate =
    typeof body.proposedDate === "string" ? body.proposedDate.trim() : "";
  const proposedTime =
    typeof body.proposedTime === "string"
      ? body.proposedTime.trim().slice(0, 20)
      : "";
  const replyNote =
    typeof body.replyNote === "string"
      ? body.replyNote.trim().slice(0, 240)
      : "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(proposedDate) || !proposedTime) {
    return NextResponse.json(
      { error: "Tanggal dan jam usulan wajib diisi dengan benar ya!" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("propose_reschedule", {
      p_id: id,
      p_proposed_date: proposedDate,
      p_proposed_time: proposedTime,
      p_reply_note: replyNote,
    })
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Undangan tidak ditemukan atau sudah dikonfirmasi." },
      { status: 404 }
    );
  }

  return NextResponse.json({ invite: data });
}

