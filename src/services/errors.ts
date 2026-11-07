import type { PostgrestError } from "@supabase/supabase-js";

export class ServiceError extends Error {}

/** Throws a user-presentable error for a failed Supabase call. */
export function assertOk(error: PostgrestError | null, fallback = "Something went wrong. Please try again.") {
  if (!error) return;
  if (error.code === "23505") throw new ServiceError("That already exists.");
  if (error.code === "23514") throw new ServiceError("One of the values isn't allowed. Check the form and try again.");
  if (error.code === "42501") throw new ServiceError("You don't have access to that record.");
  console.error("[supabase]", error.code, error.message);
  throw new ServiceError(fallback);
}
