import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Invite } from "@/types/invite";
import { DashboardClient } from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard Janji Kencan",
  description: "Pantau semua undangan kencan pribadi dan konfirmasi dari doi.",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const { data } = await supabase
    .from("invites")
    .select(
      "id, user_id, from_name, to_name, date, time, food, location, maps_url, activity, dress_code, note, theme, status, reply_note, proposed_date, proposed_time, accepted_at, created_at, updated_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const userName =
    (typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name.trim()) ||
    user.email?.split("@")[0] ||
    "Kamu";

  return (
    <DashboardClient
      userName={userName}
      initialInvites={(data as Invite[] | null) ?? []}
    />
  );
}
