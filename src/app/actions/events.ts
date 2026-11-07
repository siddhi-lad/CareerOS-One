"use server";

import { z } from "zod";
import { authed, fail, parse, refresh, type ActionResult } from "@/lib/action-helpers";
import { EVENT_TYPES } from "@/lib/constants";
import { isoTimestamp, optionalText } from "@/lib/validations/common";
import { createEvent, deleteEvent, updateEvent, addNote } from "@/services/events";
import { createReminder, deleteReminder, setReminderDone } from "@/services/reminders";

const eventSchema = z
  .object({
    application_id: z.string().optional(),
    event_type: z.enum(EVENT_TYPES.map((t) => t.value) as [string, ...string[]]),
    title: z.string().trim().min(1, "Enter a title").max(200),
    description: optionalText(5000),
    location: optionalText(200),
    starts_at: isoTimestamp,
    ends_at: isoTimestamp.optional().or(z.literal("")),
  })
  .refine((v) => !v.ends_at || Date.parse(v.ends_at) >= Date.parse(v.starts_at), {
    path: ["ends_at"],
    message: "End must be after the start",
  });

const reminderSchema = z.object({
  application_id: z.string().optional(),
  title: z.string().trim().min(1, "Enter a title").max(200),
  notes: optionalText(2000),
  due_at: isoTimestamp,
});

export async function createEventAction(input: unknown): Promise<ActionResult> {
  const p = parse(eventSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await createEvent(supabase, user.id, p.data);
    refresh();
    return { ok: true, message: "Event added" };
  } catch (e) {
    return fail(e);
  }
}

export async function updateEventAction(id: string, input: unknown): Promise<ActionResult> {
  const p = parse(eventSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase } = await authed();
    await updateEvent(supabase, id, p.data);
    refresh();
    return { ok: true, message: "Event updated" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await authed();
    await deleteEvent(supabase, id);
    refresh();
    return { ok: true, message: "Event deleted" };
  } catch (e) {
    return fail(e);
  }
}

export async function addNoteAction(applicationId: string, text: string): Promise<ActionResult> {
  const p = parse(z.string().trim().min(1, "Write a note first").max(5000), text);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await addNote(supabase, user.id, applicationId, p.data);
    refresh();
    return { ok: true, message: "Note added" };
  } catch (e) {
    return fail(e);
  }
}

export async function createReminderAction(input: unknown): Promise<ActionResult> {
  const p = parse(reminderSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await createReminder(supabase, user.id, p.data);
    refresh();
    return { ok: true, message: "Reminder added" };
  } catch (e) {
    return fail(e);
  }
}

export async function setReminderDoneAction(id: string, done: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await authed();
    await setReminderDone(supabase, id, done);
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteReminderAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await authed();
    await deleteReminder(supabase, id);
    refresh();
    return { ok: true, message: "Reminder deleted" };
  } catch (e) {
    return fail(e);
  }
}
