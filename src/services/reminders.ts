import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Reminder } from "@/types/database";
import { toNull } from "@/lib/utils";
import { assertOk, ServiceError } from "./errors";

const SELECT = "*, application:applications(id, role, company:companies(name))";

export async function listReminders(supabase: SupabaseClient, opts: { includeDone?: boolean; limit?: number } = {}): Promise<Reminder[]> {
  let q = supabase.from("reminders").select(SELECT);
  if (!opts.includeDone) q = q.is("completed_at", null);
  const { data, error } = await q.order("due_at", { ascending: true }).limit(opts.limit ?? 100);
  assertOk(error);
  return (data ?? []) as unknown as Reminder[];
}

export async function createReminder(
  supabase: SupabaseClient, userId: string,
  v: { application_id?: string; title: string; notes?: string; due_at: string },
) {
  const { error } = await supabase.from("reminders").insert({
    user_id: userId, application_id: toNull(v.application_id), title: v.title.trim(), notes: toNull(v.notes), due_at: v.due_at,
  });
  assertOk(error);
}

export async function setReminderDone(supabase: SupabaseClient, id: string, done: boolean) {
  const { data, error } = await supabase
    .from("reminders").update({ completed_at: done ? new Date().toISOString() : null }).eq("id", id).select("id").maybeSingle();
  assertOk(error);
  if (!data) throw new ServiceError("That reminder no longer exists.");
}

export async function deleteReminder(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from("reminders").delete().eq("id", id);
  assertOk(error);
}
