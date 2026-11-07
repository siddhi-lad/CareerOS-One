import { z } from "zod";
import { employmentTypeField, optionalText, optionalUrl } from "./common";

export const opportunitySchema = z.object({
  company_name: z.string().trim().min(1, "Enter the company").max(160),
  role: z.string().trim().min(1, "Enter the role").max(200),
  description: optionalText(10000),
  url: optionalUrl,
  location: optionalText(160),
  employment_type: employmentTypeField,
  source: optionalText(80),
});

export type OpportunityValues = z.infer<typeof opportunitySchema>;
