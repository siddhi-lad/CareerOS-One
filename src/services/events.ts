import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ApplicationEvent } from "@/types/database";
import { toNull } from "@/lib/utils";
import { assertOk, ServiceError } from "./errors";

const SELECT = "*, application:applications(id, role, company:companies(name))";

/** Scheduled items (interviews, deadlines, follow-ups) whose start falls in [from, to). */
export async function listScheduledEvents(supabase: SupabaseClient, from: string, to: string): Promise<ApplicationEvent[]> {
  const { data, error } = await supabase
    .from("application_events").select(SELECT)
    .not("starts_at", "is", null).gte("starts_at", from).lt("starts_at", to)
    .order("starts_at", { ascending: true }).limit(1000);
  assertOk(error);
  return (data ?? []) as unknown as ApplicationEvent[];
}

export async function listUpcomingEvents(supabase: SupabaseClient, limit = 5): Promise<ApplicationEvent[]> {
  const { data, error } = await supabase
    .from("application_events").select(SELECT)
    .not("starts_at", "is", null).gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true }).limit(limit);
  assertOk(error);
  return (data ?? []) as unknown as ApplicationEvent[];
}

/** Full history + schedule for one application, newest first. */
export async function listApplicationEvents(supabase: SupabaseClient, applicationId: string): Promise<ApplicationEvent[]> {
  const { data, error } = await supabase
    .from("application_events").select("*").eq("application_id", applicationId)
    .order("created_at", { ascending: false }).limit(200);
  assertOk(error);
  return (data ?? []) as unknown as ApplicationEvent[];
}

export interface EventInput {
  application_id?: string;
  event_type: string;
  title: string;
  description?: string;
  location?: string;
  starts_at: string;
  ends_at?: string;
}

const toRow = (v: EventInput) => ({
  application_id: toNull(v.application_id),
  event_type: v.event_type,
  title: v.title.trim(),
  description: toNull(v.description),
  location: toNull(v.location),
  starts_at: v.starts_at,
  ends_at: toNull(v.ends_at),
});

export async function createEvent(supabase: SupabaseClient, userId: string, v: EventInput) {
  const { error } = await supabase.from("application_events").insert({ ...toRow(v), user_id: userId });
  assertOk(error);
}

export async function updateEvent(supabase: SupabaseClient, id: string, v: EventInput) {
  const { data, error } = await supabase.from("application_events").update(toRow(v)).eq("id", id).select("id").maybeSingle();
  assertOk(error);
  if (!data) throw new ServiceError("That event no longer exists.");
}

export async function deleteEvent(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from("application_events").delete().eq("id", id);
  assertOk(error);
}

export async function addNote(supabase: SupabaseClient, userId: string, applicationId: string, text: string) {
  const { error } = await supabase.from("application_events").insert({
    user_id: userId, application_id: applicationId, event_type: "note", title: text.trim().slice(0, 200),
    description: text.trim().length > 200 ? text.trim() : null,
  });
  assertOk(error);
}
