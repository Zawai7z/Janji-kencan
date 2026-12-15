import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const INVITE_SELECT_FIELDS =
  "id, user_id, from_name, to_name, date, time, food, location, maps_url, activity, dress_code, note, theme, status, reply_note, proposed_date, proposed_time, accepted_at, created_at, updated_at";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan login untuk menyetujui usulan jadwal." },
      { status: 401 }
    );
  }

  // Fetch owner's invite (RLS ensures ownership)
  const { data: existing, error: fetchError } = await supabase
    .from("invites")
    .select("id, status, proposed_date, proposed_time")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json(
      { error: "Undangan tidak ditemukan." },
      { status: 404 }
    );
  }

  if (
    existing.status !== "reschedule" ||
    !existing.proposed_date ||
    !existing.proposed_time
  ) {
    return NextResponse.json(
      { error: "Tidak ada usulan jadwal baru untuk disetujui." },
      { status: 400 }
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("invites")
    .update({
      date: existing.proposed_date,
      time: existing.proposed_time,
      status: "accepted",
      proposed_date: null,
      proposed_time: "",
      accepted_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("status", "reschedule")
    .select(INVITE_SELECT_FIELDS)
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: "Gagal menyetujui usulan jadwal." },
      { status: 500 }
    );
  }

  return NextResponse.json({ invite: updated });
}

