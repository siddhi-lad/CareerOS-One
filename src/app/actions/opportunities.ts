"use server";

import { authed, fail, parse, refresh, type ActionResult } from "@/lib/action-helpers";
import { opportunitySchema } from "@/lib/validations/opportunity";
import {
  convertOpportunity, createOpportunity, deleteOpportunity, updateOpportunity,
} from "@/services/opportunities";

export async function createOpportunityAction(input: unknown): Promise<ActionResult> {
  const p = parse(opportunitySchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await createOpportunity(supabase, user.id, p.data);
    refresh();
    return { ok: true, message: "Opportunity saved" };
  } catch (e) {
    return fail(e);
  }
}

export async function updateOpportunityAction(id: string, input: unknown): Promise<ActionResult> {
  const p = parse(opportunitySchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await updateOpportunity(supabase, user.id, id, p.data);
    refresh();
    return { ok: true, message: "Opportunity updated" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteOpportunityAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await authed();
    await deleteOpportunity(supabase, id);
    refresh();
    return { ok: true, message: "Opportunity deleted" };
  } catch (e) {
    return fail(e);
  }
}

export async function convertOpportunityAction(id: string): Promise<ActionResult<{ applicationId: string }>> {
  try {
    const { supabase, user } = await authed();
    const applicationId = await convertOpportunity(supabase, user.id, id);
    refresh();
    return { ok: true, data: { applicationId }, message: "Added to your applications as Wishlist" };
  } catch (e) {
    return fail(e);
  }
}
