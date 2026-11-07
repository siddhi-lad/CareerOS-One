"use server";

import { authed } from "@/lib/action-helpers";

/**
 * One-time sync: profiles default to UTC. When the browser reports a different IANA zone,
 * store it so server-rendered times match what the user sees locally. Editable in Settings.
 */
export async function syncTimezoneAction(timeZone: string): Promise<void> {
  try {
    new Intl.DateTimeFormat("en", { timeZone }); // throws on invalid zones
  } catch {
    return;
  }
  const { supabase, user } = await authed();
  await supabase.from("profiles").update({ timezone: timeZone }).eq("id", user.id).eq("timezone", "UTC");
}
