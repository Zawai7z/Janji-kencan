import type { GuestClaimItem } from "@/types/invite";

const STORAGE_KEY = "janjikencan_guest_claims_v2";

export function readGuestClaims(): GuestClaimItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestClaimItem =>
        typeof item?.id === "string" && typeof item?.token === "string"
    );
  } catch {
    return [];
  }
}

export function saveGuestClaim(item: GuestClaimItem): void {
  if (typeof window === "undefined") return;
  const existing = readGuestClaims().filter((x) => x.id !== item.id);
  const next = [item, ...existing].slice(0, 20);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function clearGuestClaims(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

