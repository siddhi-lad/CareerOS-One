"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { requestPasswordResetAction, signInAction, signUpAction, updatePasswordAction } from "@/app/actions/auth";
import {
  forgotSchema, loginSchema, resetSchema, signupSchema,
  type ForgotValues, type LoginValues, type ResetValues, type SignupValues,
} from "@/lib/validations/auth";
import type { ActionResult } from "@/types/action";
import { useRouter } from "next/navigation";

/** Banner for a form-level failure or a success notice, announced to screen readers. */
function Notice({ error, message }: { error?: string; message?: string }) {
  if (!error && !message) return null;
  return error ? (
    <p role="alert" className="rounded-lg border border-status-rose-line bg-status-rose-bg px-space-sm py-2 font-body-sm text-body-sm text-status-rose">{error}</p>
  ) : (
    <p role="status" className="flex items-start gap-2 rounded-lg border border-status-emerald-line bg-status-emerald-bg px-space-sm py-2 font-body-sm text-body-sm text-status-emerald">
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> {message}
    </p>
  );
}

function useAuthForm<T extends Record<string, string>>(schema: Parameters<typeof zodResolver>[0], defaults: T) {
  const form = useForm<T>({ resolver: zodResolver(schema) as never, defaultValues: defaults as never });
  const [banner, setBanner] = React.useState<{ error?: string; message?: string }>({});
  async function run(call: () => Promise<ActionResult | void>) {
    setBanner({});
    const r = await call();
    if (!r) return; // redirected
    if (r.ok) setBanner({ message: r.message });
    else {
      if (r.fieldErrors) for (const [k, m] of Object.entries(r.fieldErrors)) form.setError(k as never, { message: m });
      setBanner({ error: r.error });
    }
    return r;
  }
  return { form, banner, run };
}

export function LoginForm({ next }: { next?: string }) {
  const { form: { register, handleSubmit, formState: { errors, isSubmitting } }, banner, run } =
    useAuthForm<LoginValues>(loginSchema, { email: "", password: "" });
  return (
    <form noValidate className="flex flex-col gap-space-md" onSubmit={handleSubmit((v) => run(() => signInAction(v, next)))}>
      <Notice {...banner} />
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password?.message}>
        <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <div className="-mt-1 text-right">
        <Link href="/forgot-password" className="font-body-sm text-body-sm text-status-indigo hover:underline">Forgot password?</Link>
      </div>
      <Button type="submit" variant="primary" loading={isSubmitting}>Sign in</Button>
    </form>
  );
}

export function SignupForm() {
  const { form: { register, handleSubmit, formState: { errors, isSubmitting } }, banner, run } =
    useAuthForm<SignupValues>(signupSchema, { fullName: "", email: "", password: "", confirm: "" });
  return (
    <form noValidate className="flex flex-col gap-space-md" onSubmit={handleSubmit((v) => run(() => signUpAction(v)))}>
      <Notice {...banner} />
      <Field label="Full name" htmlFor="fullName" error={errors.fullName?.message}>
        <Input id="fullName" autoComplete="name" autoFocus aria-invalid={!!errors.fullName} {...register("fullName")} />
      </Field>
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number.">
        <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="Confirm password" htmlFor="confirm" error={errors.confirm?.message}>
        <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
      </Field>
      <Button type="submit" variant="primary" loading={isSubmitting}>Create account</Button>
    </form>
  );
}

export function ForgotForm() {
  const { form: { register, handleSubmit, formState: { errors, isSubmitting } }, banner, run } =
    useAuthForm<ForgotValues>(forgotSchema, { email: "" });
  return (
    <form noValidate className="flex flex-col gap-space-md" onSubmit={handleSubmit((v) => run(() => requestPasswordResetAction(v)))}>
      <Notice {...banner} />
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Button type="submit" variant="primary" loading={isSubmitting}>Send reset link</Button>
    </form>
  );
}

export function ResetForm() {
  const router = useRouter();
  const { form: { register, handleSubmit, formState: { errors, isSubmitting } }, banner, run } =
    useAuthForm<ResetValues>(resetSchema, { password: "", confirm: "" });
  return (
    <form
      noValidate
      className="flex flex-col gap-space-md"
      onSubmit={handleSubmit(async (v) => {
        const r = await run(() => updatePasswordAction(v));
        if (r?.ok) setTimeout(() => router.replace("/dashboard"), 900);
      })}
    >
      <Notice {...banner} />
      <Field label="New password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number.">
        <Input id="password" type="password" autoComplete="new-password" autoFocus aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm" error={errors.confirm?.message}>
        <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
      </Field>
      <Button type="submit" variant="primary" loading={isSubmitting}>Update password</Button>
    </form>
  );
}
