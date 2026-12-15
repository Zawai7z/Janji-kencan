import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Invite } from "@/types/invite";
import { formatDateID } from "@/lib/invites";
import { DoiInviteClient } from "@/components/DoiInviteClient";

async function fetchPublicInvite(id: string): Promise<Invite | null> {
  if (!id || !/^[A-Za-z0-9_-]{8,32}$/.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("get_public_invite", { p_id: id })
    .maybeSingle();

  if (error || !data) return null;
  return data as Invite;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const invite = await fetchPublicInvite(id);

  if (!invite) {
    return {
      title: "Undangan Tidak Ditemukan",
      description: "Link undangan kencan ini tidak tersedia atau sudah dihapus.",
    };
  }

  const title = `💌 Undangan Kencan untuk ${invite.to_name} dari ${invite.from_name}`;
  const description = `${formatDateID(invite.date)} · ${invite.time} WIB · ${invite.food} — Buka undangan spesial ini dan konfirmasi sekarang!`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "id_ID",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function InvitePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invite = await fetchPublicInvite(id);

  if (!invite) {
    notFound();
  }

  return <DoiInviteClient initialInvite={invite} />;
}

