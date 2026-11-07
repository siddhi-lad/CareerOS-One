import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { monthlyActivity, statusCounts, summarize } from "@/lib/analytics";
import { listApplications } from "./applications";
import { loadAnalyticsData } from "./analytics";
import { listUpcomingEvents } from "./events";
import { listReminders } from "./reminders";

export async function loadDashboard(supabase: SupabaseClient) {
  const [{ apps, history }, recent, upcoming, reminders] = await Promise.all([
    loadAnalyticsData(supabase),
    listApplications(supabase, { sort: "created_at", dir: "desc" }).then((a) => a.slice(0, 6)),
    listUpcomingEvents(supabase, 5),
    listReminders(supabase, { limit: 6 }),
  ]);

  return {
    counts: statusCounts(apps),
    summary: summarize(apps, history),
    activity: monthlyActivity(apps, history, 6),
    recent,
    upcoming,
    reminders,
  };
}
