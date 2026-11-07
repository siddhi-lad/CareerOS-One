"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field } from "@/components/ui/label";
import { Input, Select, Textarea } from "@/components/ui/input";
import { createEventAction, deleteEventAction, updateEventAction } from "@/app/actions/events";
import { EVENT_TYPES } from "@/lib/constants";
import { handleResult, isoToLocal, localToIso } from "@/lib/form-utils";
import { eventFormSchema, type EventFormValues } from "@/lib/validations/event";
import type { ApplicationEvent } from "@/types/database";

export interface ApplicationOption { id: string; label: string }

function defaultsFor(event: ApplicationEvent | undefined, start: string | undefined, applicationId: string | undefined): EventFormValues {
  return {
    application_id: event?.application_id ?? applicationId ?? "",
    event_type: (event?.event_type as EventFormValues["event_type"]) ?? "interview",
    title: event?.title ?? "",
    description: event?.description ?? "",
    location: event?.location ?? "",
    starts_at: isoToLocal(event?.starts_at) || start || "",
    ends_at: isoToLocal(event?.ends_at),
  };
}

export function EventFormDialog({
  open, onOpenChange, event, applications, initialStart, applicationId,
}: {
  open: boolean; onOpenChange: (o: boolean) => void; event?: ApplicationEvent; applications: ApplicationOption[];
  /** datetime-local value to pre-fill when creating from a calendar slot */
  initialStart?: string; applicationId?: string;
}) {
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: defaultsFor(event, initialStart, applicationId),
  });

  React.useEffect(() => {
    if (open) reset(defaultsFor(event, initialStart, applicationId));
  }, [open, event, initialStart, applicationId, reset]);

  async function onSubmit(v: EventFormValues) {
    // datetime-local has no timezone: convert to UTC here, where the user's timezone is known.
    const payload = { ...v, starts_at: localToIso(v.starts_at), ends_at: localToIso(v.ends_at) };
    const result = event ? await updateEventAction(event.id, payload) : await createEventAction(payload);
    if (handleResult(result, setError)) onOpenChange(false);
  }

  const err = (k: keyof EventFormValues) => errors[k]?.message as string | undefined;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent title={event ? "Edit event" : "Add event"} description="Interviews, assessments, deadlines and follow-ups appear on your calendar.">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-space-md sm:grid-cols-2">
            <Field label="Title" htmlFor="ev-title" error={err("title")} className="sm:col-span-2">
              <Input id="ev-title" autoFocus aria-invalid={!!errors.title} {...register("title")} />
            </Field>
            <Field label="Type" htmlFor="ev-type" error={err("event_type")}>
              <Select id="ev-type" {...register("event_type")}>
                {EVENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Select>
            </Field>
            <Field label="Application" htmlFor="ev-app" error={err("application_id")}>
              <Select id="ev-app" {...register("application_id")}>
                <option value="">None</option>
                {applications.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </Select>
            </Field>
            <Field label="Starts" htmlFor="ev-start" error={err("starts_at")}>
              <Input id="ev-start" type="datetime-local" aria-invalid={!!errors.starts_at} {...register("starts_at")} />
            </Field>
            <Field label="Ends (optional)" htmlFor="ev-end" error={err("ends_at")}>
              <Input id="ev-end" type="datetime-local" aria-invalid={!!errors.ends_at} {...register("ends_at")} />
            </Field>
            <Field label="Location or link" htmlFor="ev-loc" error={err("location")} className="sm:col-span-2">
              <Input id="ev-loc" {...register("location")} />
            </Field>
            <Field label="Notes" htmlFor="ev-desc" error={err("description")} className="sm:col-span-2">
              <Textarea id="ev-desc" {...register("description")} />
            </Field>
            <div className="flex items-center justify-between gap-space-sm sm:col-span-2">
              {event ? <Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button> : <span />}
              <div className="flex gap-space-sm">
                <Button onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit" variant="primary" loading={isSubmitting}>{event ? "Save changes" : "Add event"}</Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete event?"
        description={`"${event?.title ?? ""}" will be removed from your calendar.`}
        onConfirm={async () => {
          if (!event) return;
          const r = await deleteEventAction(event.id);
          if (r.ok) { toast.success(r.message); setConfirmDelete(false); onOpenChange(false); } else toast.error(r.error);
        }}
      />
    </>
  );
}
