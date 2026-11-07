"use server";

import { authed, fail, parse, refresh, type ActionResult } from "@/lib/action-helpers";
import { preferencesSchema, profileSchema } from "@/lib/validations/profile";
import { savePreferences, saveProfile } from "@/services/profile";

export async function saveProfileAction(input: unknown): Promise<ActionResult> {
  const p = parse(profileSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await saveProfile(supabase, user.id, p.data);
    refresh();
    return { ok: true, message: "Profile saved" };
  } catch (e) {
    return fail(e);
  }
}

export async function savePreferencesAction(input: unknown): Promise<ActionResult> {
  const p = parse(preferencesSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await savePreferences(supabase, user.id, p.data);
    refresh();
    return { ok: true, message: "Preferences saved" };
  } catch (e) {
    return fail(e);
  }
}
