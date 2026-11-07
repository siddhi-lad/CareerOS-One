import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { type AppRow, type HistoryRow } from "@/lib/analytics";
import { assertOk } from "./errors";

/** Minimal columns needed for all analytics calculations (computed in lib/analytics.ts). */
export async function loadAnalyticsData(supabase: SupabaseClient): Promise<{ apps: AppRow[]; history: HistoryRow[] }> {
  const [apps, history] = await Promise.all([
    supabase.from("applications").select("id,status,applied_on,created_at,source").limit(5000),
    supabase.from("application_events").select("application_id,to_status,created_at")
      .eq("event_type", "status_change").limit(20000),
  ]);
  assertOk(apps.error);
  assertOk(history.error);
  return { apps: (apps.data ?? []) as AppRow[], history: (history.data ?? []) as HistoryRow[] };
}
