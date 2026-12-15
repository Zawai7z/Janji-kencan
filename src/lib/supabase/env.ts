export interface PublicSupabaseEnv {
  url: string;
  publishableKey: string;
}

declare global {
  interface Window {
    __JANJIKENCAN_ENV__?: PublicSupabaseEnv;
  }
}

/**
 * Reads Supabase public configuration dynamically at runtime on the server
 * (avoiding Next.js build-time inlining of `process.env.NEXT_PUBLIC_*` in Docker/PaaS)
 * and reads injected runtime config on the browser.
 */
export function getSupabaseEnv(): PublicSupabaseEnv {
  if (typeof window === "undefined") {
    const runtimeEnv = process.env;
    const prefix = "NEXT_PUBLIC";
    const urlKey = [prefix, "SUPABASE", "URL"].join("_");
    const pubKey = [prefix, "SUPABASE", "PUBLISHABLE", "KEY"].join("_");
    const legacyAnonKey = [prefix, "SUPABASE", "ANON", "KEY"].join("_");

    return {
      url: (runtimeEnv[urlKey] || "").trim(),
      publishableKey: (
        runtimeEnv[pubKey] ||
        runtimeEnv[legacyAnonKey] ||
        ""
      ).trim(),
    };
  }

  return {
    url: (
      window.__JANJIKENCAN_ENV__?.url ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      ""
    ).trim(),
    publishableKey: (
      window.__JANJIKENCAN_ENV__?.publishableKey ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      ""
    ).trim(),
  };
}
