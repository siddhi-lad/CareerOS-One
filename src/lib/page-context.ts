import "server-only";
import { createClient } from "@/lib/supabase/server";
import { resolvePreferences } from "@/lib/validations/profile";
import { getProfile } from "@/services/profile";
import { requireUser } from "@/services/session";

/** Everything a page needs about the viewer. The profile fetch is memoised per request, so the layout shares it. */
export async function pageContext() {
  const user = await requireUser();
  const [supabase, profile] = await Promise.all([createClient(), getProfile(user.id)]);
  return { user, supabase, profile, tz: profile?.timezone ?? "UTC", prefs: resolvePreferences(profile?.preferences) };
}
