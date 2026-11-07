import { z } from "zod";
import { EVENT_TYPES } from "@/lib/constants";
import { localDateTime, optionalText } from "./common";

const types = EVENT_TYPES.map((t) => t.value) as [string, ...string[]];

/** Form-side schema: datetime-local strings. The client converts to UTC ISO before calling the action. */
export const eventFormSchema = z
  .object({
    application_id: z.string().optional(),
    event_type: z.enum(types),
    title: z.string().trim().min(1, "Enter a title").max(200),
    description: optionalText(5000),
    location: optionalText(200),
    starts_at: localDateTime,
    ends_at: z.string().optional(),
  })
  .refine((v) => !v.ends_at || Date.parse(v.ends_at) >= Date.parse(v.starts_at), {
    path: ["ends_at"],
    message: "End must be after the start",
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;

export const reminderFormSchema = z.object({
  application_id: z.string().optional(),
  title: z.string().trim().min(1, "Enter a title").max(200),
  notes: optionalText(2000),
  due_at: localDateTime,
});

export type ReminderFormValues = z.infer<typeof reminderFormSchema>;
