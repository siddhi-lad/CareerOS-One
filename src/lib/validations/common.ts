import { z } from "zod";
import { EMPLOYMENT_TYPES } from "@/lib/constants";

export const optionalText = (max = 2000) =>
  z.string().max(max, `Keep this under ${max} characters`).optional().or(z.literal(""));

export const optionalUrl = z
  .string()
  .max(2048)
  .refine((v) => v === "" || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v), "Enter a full link starting with http:// or https://")
  .optional();

export const employmentTypeField = z
  .enum(EMPLOYMENT_TYPES.map((t) => t.value) as [string, ...string[]])
  .optional()
  .or(z.literal(""));

export const optionalMoney = z
  .string()
  .refine((v) => v === "" || (/^\d{1,10}(\.\d{1,2})?$/.test(v) && Number(v) >= 0), "Enter a positive number")
  .optional();

export const dateOnly = z
  .string()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Enter a valid date")
  .optional();

/** ISO timestamp with an explicit offset (clients convert local input to UTC before sending). */
export const isoTimestamp = z
  .string()
  .refine((v) => /^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|[+-]\d{2}:\d{2})$/.test(v) && !Number.isNaN(Date.parse(v)), "Enter a valid date and time");

/** Value typed into a datetime-local input (no offset). */
export const localDateTime = z
  .string()
  .refine((v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v) && !Number.isNaN(Date.parse(v)), "Enter a valid date and time");
