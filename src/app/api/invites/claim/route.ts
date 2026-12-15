import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  let claims: Array<{ id: string; token: string }> = [];
  try {
    const body = (await request.json()) as {
      claims?: Array<{ id?: unknown; token?: unknown }>;
    };
    if (Array.isArray(body?.claims)) {
      claims = body.claims
        .filter(
          (item): item is { id: string; token: string } =>
            typeof item?.id === "string" && typeof item?.token === "string"
        )
        .slice(0, 20);
    }
  } catch {
    return NextResponse.json(
      { error: "Format klaim tidak valid." },
      { status: 400 }
    );
  }

  if (claims.length === 0) {
    return NextResponse.json({ claimedCount: 0 });
  }

  const { data, error } = await supabase.rpc("claim_guest_invites", {
    p_claims: claims,
  });

  if (error) {
    return NextResponse.json(
      { error: "Gagal mengklaim undangan tamu." },
      { status: 500 }
    );
  }

  return NextResponse.json({ claimedCount: Number(data ?? 0) });
}

