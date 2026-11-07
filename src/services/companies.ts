import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { assertOk } from "./errors";

/** Finds a company by name (case-insensitive) for this user, creating it when missing. */
export async function getOrCreateCompany(supabase: SupabaseClient, userId: string, rawName: string): Promise<string> {
  const name = rawName.trim();
  const escaped = name.replace(/[\\%_]/g, (c) => `\\${c}`);

  const find = async () => {
    const { data, error } = await supabase.from("companies").select("id").eq("user_id", userId).ilike("name", escaped).limit(1);
    assertOk(error);
    return data?.[0]?.id as string | undefined;
  };

  const existing = await find();
  if (existing) return existing;

  const { data, error } = await supabase.from("companies").insert({ user_id: userId, name }).select("id").single();
  if (error?.code === "23505") {
    const raced = await find(); // created concurrently
    if (raced) return raced;
  }
  assertOk(error);
  return data!.id as string;
}
