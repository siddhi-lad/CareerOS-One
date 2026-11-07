import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";
import { createClient } from "@/lib/supabase/server";
import { toNull } from "@/lib/utils";
import type { Preferences, ProfileValues } from "@/lib/validations/profile";
import { assertOk } from "./errors";

export const getProfile = cache(async (userId: string): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  assertOk(error);
  return (data as Profile) ?? null;
});

export async function saveProfile(supabase: SupabaseClient, userId: string, v: ProfileValues) {
  const { error } = await supabase.from("profiles").upsert({
    id: userId,
    full_name: v.full_name.trim(),
    headline: toNull(v.headline),
    location: toNull(v.location),
    bio: toNull(v.bio),
    timezone: v.timezone,
  });
  assertOk(error);
}

export async function savePreferences(supabase: SupabaseClient, userId: string, prefs: Preferences) {
  const { error } = await supabase.from("profiles").upsert({ id: userId, preferences: prefs });
  assertOk(error);
}
