import "server-only";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { ZodType } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ServiceError } from "@/services/errors";
import type { ActionResult } from "@/types/action";
import { getSessionUser } from "@/services/session";

export type { ActionResult };

/** Verified user + request-scoped Supabase client. Redirects to /login when signed out. */
export async function authed() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return { user, supabase: await createClient() };
}

/** Validates input on the server (never trust the client) and flattens issues into field errors. */
export function parse<T>(schema: ZodType<T>, input: unknown): { ok: true; data: T } | { ok: false; result: ActionResult } {
  const r = schema.safeParse(input);
  if (r.success) return { ok: true, data: r.data };
  const fieldErrors: Record<string, string> = {};
  for (const issue of r.error.issues) {
    const key = issue.path.join(".") || "_";
    fieldErrors[key] ??= issue.message;
  }
  return { ok: false, result: { ok: false, error: "Please fix the highlighted fields.", fieldErrors } };
}

export function fail(e: unknown): ActionResult {
  if (e instanceof ServiceError) return { ok: false, error: e.message };
  // Next.js control-flow errors (redirect/notFound) must propagate.
  if (e && typeof e === "object" && "digest" in e) throw e;
  console.error("[action]", e);
  return { ok: false, error: "Something went wrong. Please try again." };
}

export function refresh() {
  revalidatePath("/", "layout");
}

/** Only same-site relative paths are allowed as post-login destinations (prevents open redirects). */
export function safeNext(next: unknown, fallback = "/dashboard"): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : fallback;
}
