"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { clearGuestClaims, readGuestClaims } from "@/lib/guest-claims";

interface GuestClaimSyncProps {
  isAuthenticated: boolean;
}

export function GuestClaimSync({ isAuthenticated }: GuestClaimSyncProps) {
  const router = useRouter();
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    const claims = readGuestClaims();
    if (claims.length === 0) return;

    let cancelled = false;

    async function syncClaims() {
      try {
        const res = await fetch("/api/invites/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            claims: claims.map((c) => ({ id: c.id, token: c.token })),
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { claimedCount?: number };
        clearGuestClaims();

        if (!cancelled && (data.claimedCount ?? 0) > 0) {
          setBannerMessage(
            `${data.claimedCount} undangan tamu barusan berhasil diklaim otomatis ke Dashboard-mu!`
          );
          router.refresh();
        }
      } catch {
        // retry next page load
      }
    }

    syncClaims();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, router]);

  if (!bannerMessage) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 max-w-sm animate-bounce">
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-white/95 p-4 shadow-xl backdrop-blur-md">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="text-sm">
          <p className="font-bold text-slate-900">Auto-Claim Berhasil!</p>
          <p className="mt-0.5 text-xs text-slate-600">{bannerMessage}</p>
        </div>
        <button
          type="button"
          onClick={() => setBannerMessage(null)}
          aria-label="Tutup notifikasi"
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

