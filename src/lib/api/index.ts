import { supabaseConfigured } from "@/lib/supabase/client";
import { createMockApi } from "./mock-adapter";
import { createSupabaseApi } from "./supabase-adapter";
import type { GedamakApi } from "./types";

/**
 * The mode is decided once, from configuration only:
 *  - NEXT_PUBLIC_GEDAMAK_MODE=mock  → demo adapter
 *  - Supabase URL + publishable key → real backend
 *  - neither                        → demo adapter (the UI shows a demo banner)
 * A failing real request is reported as an error, never replaced with mock data.
 */
export const apiMode: GedamakApi["mode"] =
  process.env.NEXT_PUBLIC_GEDAMAK_MODE === "mock" || !supabaseConfigured ? "mock" : "supabase";

let api: GedamakApi | null = null;

export function getApi(): GedamakApi {
  if (typeof window === "undefined") throw new Error("getApi() is browser-only");
  if (!api) api = apiMode === "mock" ? createMockApi() : createSupabaseApi();
  return api;
}

export * from "./types";
export { ApiError, toApiError } from "./errors";
