import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Invite } from "@/types/invite";
import { DatePlannerStudio } from "@/components/DatePlannerStudio";

export const metadata: Metadata = {
  title: "Buat Undangan Kencan",
  description:
    "Rancang undangan kencan interaktif lengkap dengan 4 tema tiket digital & pin Google Maps — bisa langsung dicoba tanpa login!",
};

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  let isAuthenticated = false;
  let defaultFromName = "";
  let initialEditInvite: Invite | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      isAuthenticated = true;
      if (typeof user.user_metadata?.full_name === "string") {
        defaultFromName = user.user_metadata.full_name;
      }

      if (edit && /^[A-Za-z0-9_-]{8,32}$/.test(edit)) {
        const { data } = await supabase
          .from("invites")
          .select(
            "id, user_id, from_name, to_name, date, time, food, location, maps_url, activity, dress_code, note, theme, status, reply_note, proposed_date, proposed_time, accepted_at, created_at, updated_at"
          )
          .eq("id", edit)
          .in("status", ["pending", "reschedule"])
          .maybeSingle();

        if (data) {
          initialEditInvite = data as Invite;
        }
      }
    }
  } catch {
    // Graceful fallback to Guest Mode if auth check fails
  }

  return (
    <DatePlannerStudio
      isAuthenticated={isAuthenticated}
      defaultFromName={defaultFromName}
      initialEditInvite={initialEditInvite}
    />
  );
}
