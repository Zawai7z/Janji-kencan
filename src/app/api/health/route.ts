import { NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export async function GET() {
  const { url, publishableKey } = getSupabaseEnv();
  return NextResponse.json({
    status: "ok",
    service: "janjikencan-web",
    version: "2.0.0",
    supabaseConfigured: Boolean(url && publishableKey),
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}
