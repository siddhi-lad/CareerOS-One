"use server";

import { authed, fail, parse, refresh, type ActionResult } from "@/lib/action-helpers";
import { applicationSchema, moveSchema } from "@/lib/validations/application";
import { createApplication, deleteApplication, moveApplication, updateApplication } from "@/services/applications";
import type { ApplicationStatus } from "@/types/database";

export async function createApplicationAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  const p = parse(applicationSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    const id = await createApplication(supabase, user.id, p.data);
    refresh();
    return { ok: true, data: { id }, message: "Application added" };
  } catch (e) {
    return fail(e);
  }
}

export async function updateApplicationAction(id: string, input: unknown): Promise<ActionResult> {
  const p = parse(applicationSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await updateApplication(supabase, user.id, id, p.data);
    refresh();
    return { ok: true, message: "Application updated" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteApplicationAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await authed();
    await deleteApplication(supabase, id);
    refresh();
    return { ok: true, message: "Application deleted" };
  } catch (e) {
    return fail(e);
  }
}

/** Persists a Kanban drop: new stage and position. History is logged by a database trigger. */
export async function moveApplicationAction(input: { id: string; status: ApplicationStatus; position: number }): Promise<ActionResult> {
  const p = parse(moveSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase } = await authed();
    await moveApplication(supabase, p.data.id, p.data.status as ApplicationStatus, p.data.position);
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
