import { z } from "zod";
import { optionalText } from "./common";

export const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Enter your name").max(120),
  headline: optionalText(160),
  location: optionalText(160),
  bio: optionalText(1000),
  timezone: z.string().min(1).max(64),
});

export type ProfileValues = z.infer<typeof profileSchema>;

export const preferencesSchema = z.object({
  weekly_digest: z.boolean(),
  reminder_alerts: z.boolean(),
  default_currency: z.string().length(3),
});

export type Preferences = z.infer<typeof preferencesSchema>;
export const DEFAULT_PREFERENCES: Preferences = { weekly_digest: false, reminder_alerts: true, default_currency: "USD" };

/** Merges stored (possibly partial or malformed) preferences over the defaults. */
export function resolvePreferences(raw: unknown): Preferences {
  const r = preferencesSchema.partial().safeParse(raw ?? {});
  return { ...DEFAULT_PREFERENCES, ...(r.success ? Object.fromEntries(Object.entries(r.data).filter(([, v]) => v !== undefined)) : {}) };
}
