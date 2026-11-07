import { z } from "zod";
import { STATUSES } from "@/lib/constants";
import { CURRENCIES } from "@/lib/constants";
import { dateOnly, employmentTypeField, optionalMoney, optionalText, optionalUrl } from "./common";

export const statusField = z.enum(STATUSES as [string, ...string[]]);

export const applicationSchema = z
  .object({
    company_name: z.string().trim().min(1, "Enter the company").max(160),
    role: z.string().trim().min(1, "Enter the role").max(200),
    status: statusField,
    applied_on: dateOnly,
    salary_min: optionalMoney,
    salary_max: optionalMoney,
    salary_currency: z.enum(CURRENCIES as [string, ...string[]]),
    job_url: optionalUrl,
    location: optionalText(160),
    employment_type: employmentTypeField,
    source: optionalText(80),
    notes: optionalText(10000),
  })
  .refine(
    (v) => !v.salary_min || !v.salary_max || Number(v.salary_max) >= Number(v.salary_min),
    { path: ["salary_max"], message: "Maximum must be at least the minimum" },
  );

export type ApplicationValues = z.infer<typeof applicationSchema>;

export const moveSchema = z.object({
  id: z.string().uuid(),
  status: statusField,
  position: z.number().finite(),
});
