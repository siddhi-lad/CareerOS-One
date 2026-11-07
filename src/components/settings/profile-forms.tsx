"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, Label } from "@/components/ui/label";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/checkbox";
import { changePasswordAction } from "@/app/actions/auth";
import { savePreferencesAction, saveProfileAction } from "@/app/actions/profile";
import { CURRENCIES } from "@/lib/constants";
import { handleResult } from "@/lib/form-utils";
import { changePasswordSchema, type ResetValues } from "@/lib/validations/auth";
import { preferencesSchema, profileSchema, type Preferences, type ProfileValues } from "@/lib/validations/profile";

const TIMEZONES = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["UTC"];

export function ProfileForm({ initial, email }: { initial: ProfileValues; email: string }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting, isDirty }, reset } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema), defaultValues: initial,
  });
  const zones = TIMEZONES.includes(initial.timezone) ? TIMEZONES : [initial.timezone, ...TIMEZONES];

  return (
    <form
      noValidate
      className="grid gap-space-md sm:grid-cols-2"
      onSubmit={handleSubmit(async (v) => { if (handleResult(await saveProfileAction(v), setError)) reset(v); })}
    >
      <Field label="Full name" htmlFor="pf-name" error={errors.full_name?.message}>
        <Input id="pf-name" autoComplete="name" aria-invalid={!!errors.full_name} {...register("full_name")} />
      </Field>
      <Field label="Email" htmlFor="pf-email" hint="Your sign-in email.">
        <Input id="pf-email" value={email} readOnly disabled />
      </Field>
      <Field label="Headline" htmlFor="pf-headline" error={errors.headline?.message} hint="e.g. Product designer targeting senior roles">
        <Input id="pf-headline" {...register("headline")} />
      </Field>
      <Field label="Location" htmlFor="pf-location" error={errors.location?.message}>
        <Input id="pf-location" {...register("location")} />
      </Field>
      <Field label="Timezone" htmlFor="pf-tz" error={errors.timezone?.message} hint="Used to display times on the dashboard and history.">
        <Select id="pf-tz" {...register("timezone")}>{zones.map((z) => <option key={z}>{z}</option>)}</Select>
      </Field>
      <Field label="About" htmlFor="pf-bio" error={errors.bio?.message} className="sm:col-span-2">
        <Textarea id="pf-bio" {...register("bio")} />
      </Field>
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" variant="primary" loading={isSubmitting} disabled={!isDirty}>Save profile</Button>
      </div>
    </form>
  );
}

export function PreferencesForm({ initial }: { initial: Preferences }) {
  const [prefs, setPrefs] = React.useState(initial);
  const [saving, setSaving] = React.useState(false);
  const dirty = JSON.stringify(prefs) !== JSON.stringify(initial);

  return (
    <form
      className="flex flex-col gap-space-md"
      onSubmit={async (e) => {
        e.preventDefault();
        const parsed = preferencesSchema.safeParse(prefs);
        if (!parsed.success) return;
        setSaving(true);
        handleResult(await savePreferencesAction(parsed.data));
        setSaving(false);
      }}
    >
      {([
        ["reminder_alerts", "Reminder alerts", "Show overdue reminders with a marker in the header."],
        ["weekly_digest", "Weekly summary", "Save your preference for a weekly pipeline summary. Email delivery isn't enabled yet."],
      ] as const).map(([key, title, desc]) => (
        <div key={key} className="flex items-start justify-between gap-space-md">
          <div>
            <Label htmlFor={`pref-${key}`}>{title}</Label>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{desc}</p>
          </div>
          <Switch id={`pref-${key}`} checked={prefs[key]} onCheckedChange={(c) => setPrefs((p) => ({ ...p, [key]: c }))} />
        </div>
      ))}
      <Field label="Default currency" htmlFor="pref-currency" hint="Pre-selected when you add an application.">
        <Select id="pref-currency" className="max-w-40" value={prefs.default_currency} onChange={(e) => setPrefs((p) => ({ ...p, default_currency: e.target.value }))}>
          {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </Field>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={saving} disabled={!dirty}>Save preferences</Button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ResetValues>({
    resolver: zodResolver(changePasswordSchema), defaultValues: { password: "", confirm: "" },
  });
  return (
    <form
      noValidate
      className="grid max-w-md gap-space-md"
      onSubmit={handleSubmit(async (v) => { if (handleResult(await changePasswordAction(v), setError)) reset(); })}
    >
      <Field label="New password" htmlFor="pw-new" error={errors.password?.message} hint="At least 8 characters, with a letter and a number.">
        <Input id="pw-new" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="Confirm new password" htmlFor="pw-confirm" error={errors.confirm?.message}>
        <Input id="pw-confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
      </Field>
      <div><Button type="submit" variant="primary" loading={isSubmitting}>Update password</Button></div>
    </form>
  );
}
