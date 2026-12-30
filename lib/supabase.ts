import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is the preferred name (sb_publishable_...).
// NEXT_PUBLIC_SUPABASE_ANON_KEY is kept as a backward-compat fallback.
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  "";

const placeholder =
  url.includes("your-project-ref") ||
  publishableKey.includes("your-anon") ||
  publishableKey.includes("<PASTE_");

export const isSupabaseConfigured = Boolean(url && publishableKey && !placeholder);

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a browser-safe Supabase client using the public URL + publishable key,
 * or null when env vars are missing so the UI can degrade to demo mode.
 * Never reads or exposes SUPABASE_SECRET_KEY (server-only).
 */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedClient;
}
