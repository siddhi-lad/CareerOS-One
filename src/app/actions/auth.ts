"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fail, parse, refresh, safeNext, type ActionResult } from "@/lib/action-helpers";
import { forgotSchema, loginSchema, resetSchema, signupSchema } from "@/lib/validations/auth";

async function siteOrigin() {
  const h = await headers();
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Incorrect email or password.";
  if (m.includes("email not confirmed")) return "Confirm your email first — check your inbox for the link.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Wait a few minutes and try again.";
  if (m.includes("weak") || m.includes("password should")) return "Choose a stronger password.";
  if (m.includes("same password")) return "Choose a password you haven't used for this account.";
  return "We couldn't complete that. Please try again.";
}

export async function signInAction(input: unknown, next?: string): Promise<ActionResult> {
  const p = parse(loginSchema, input);
  if (!p.ok) return p.result;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: p.data.email, password: p.data.password });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  refresh();
  redirect(safeNext(next));
}

export async function signUpAction(input: unknown): Promise<ActionResult> {
  const p = parse(signupSchema, input);
  if (!p.ok) return p.result;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: p.data.email,
    password: p.data.password,
    options: { data: { full_name: p.data.fullName }, emailRedirectTo: `${await siteOrigin()}/auth/callback` },
  });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  if (data.session) {
    refresh();
    redirect("/dashboard");
  }
  return { ok: true, message: "Check your email for a confirmation link to finish creating your account." };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  refresh();
  redirect("/login");
}

export async function requestPasswordResetAction(input: unknown): Promise<ActionResult> {
  const p = parse(forgotSchema, input);
  if (!p.ok) return p.result;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(p.data.email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/reset-password`,
  });
  if (error && /rate|too many/i.test(error.message)) return { ok: false, error: friendlyAuthError(error.message) };
  // Same response whether or not the account exists, so emails can't be probed.
  return { ok: true, message: "If an account exists for that email, a reset link is on its way." };
}

export async function updatePasswordAction(input: unknown): Promise<ActionResult> {
  const p = parse(resetSchema, input);
  if (!p.ok) return p.result;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { ok: false, error: "Your reset link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: p.data.password });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  return { ok: true, message: "Password updated." };
}

/** Used by Settings → Account to change the password of a signed-in user. */
export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  try {
    return await updatePasswordAction(input);
  } catch (e) {
    return fail(e);
  }
}
