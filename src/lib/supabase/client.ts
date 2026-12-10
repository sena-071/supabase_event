import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Public client configuration (API_CONTRACT.md: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY).
 * Only the publishable key belongs here. Never a service-role key.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const supabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!supabaseConfigured) throw new Error("Supabase is not configured");
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}
