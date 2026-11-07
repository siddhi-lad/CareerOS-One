"use client";

import * as React from "react";
import { BellRing, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/label";
import { Input, Select, Textarea } from "@/components/ui/input";
import { createReminderAction, deleteReminderAction, setReminderDoneAction } from "@/app/actions/events";
import { handleResult, localToIso } from "@/lib/form-utils";
import { cn, formatDateTime } from "@/lib/utils";
import { reminderFormSchema, type ReminderFormValues } from "@/lib/validations/event";
import type { Reminder } from "@/types/database";
import type { ApplicationOption } from "./event-form-dialog";

export function RemindersPanel({
  reminders, applications, applicationId, timeZone = "UTC",
}: { reminders: Reminder[]; applications: ApplicationOption[]; applicationId?: string; timeZone?: string }) {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderFormSchema),
    defaultValues: { application_id: applicationId ?? "", title: "", notes: "", due_at: "" },
  });
  const now = Date.now();

  async function onSubmit(v: ReminderFormValues) {
    const result = await createReminderAction({ ...v, due_at: localToIso(v.due_at) });
    if (handleResult(result, setError)) {
      setOpen(false);
      reset({ application_id: applicationId ?? "", title: "", notes: "", due_at: "" });
    }
  }

  return (
    <div className="flex flex-col gap-space-sm">
      {reminders.length === 0 ? (
        <EmptyState icon={<BellRing />} title="No reminders" description="Add a follow-up so nothing slips." className="py-space-lg" />
      ) : (
        <ul className="flex flex-col gap-space-xs">
          {reminders.map((r) => {
            const done = Boolean(r.completed_at);
            const overdue = !done && Date.parse(r.due_at) < now;
            return (
              <li key={r.id} className="group flex items-start gap-space-sm rounded-lg px-space-xs py-2 transition-colors duration-150 hover:bg-surface-container-low">
                <Checkbox
                  className="mt-0.5"
                  checked={done}
                  aria-label={`Mark "${r.title}" ${done ? "not done" : "done"}`}
                  onCheckedChange={async (c) => {
                    const res = await setReminderDoneAction(r.id, c === true);
                    if (!res.ok) toast.error(res.error);
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn("font-label-md text-label-md text-on-surface", done && "text-outline line-through")}>{r.title}</p>
                  <p className={cn("font-body-sm text-body-sm", overdue ? "text-status-rose" : "text-on-surface-variant")}>
                    {overdue ? "Overdue · " : ""}{formatDateTime(r.due_at, timeZone)}
                    {r.application?.company?.name ? ` · ${r.application.company.name}` : ""}
                  </p>
                </div>
                <button
                  aria-label={`Delete reminder "${r.title}"`}
                  className="rounded-lg p-1 text-outline opacity-0 transition-colors duration-150 hover:bg-surface-container hover:text-status-rose focus-visible:opacity-100 group-hover:opacity-100"
                  onClick={async () => {
                    const res = await deleteReminderAction(r.id);
                    if (res.ok) toast.success(res.message); else toast.error(res.error);
                  }}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <Button onClick={() => setOpen(true)} className="self-start"><Plus className="size-4" aria-hidden /> Add reminder</Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Add reminder" description="Follow-ups and to-dos with a due date.">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-space-md">
            <Field label="Title" htmlFor="rem-title" error={errors.title?.message}>
              <Input id="rem-title" autoFocus aria-invalid={!!errors.title} {...register("title")} />
            </Field>
            <Field label="Due" htmlFor="rem-due" error={errors.due_at?.message}>
              <Input id="rem-due" type="datetime-local" aria-invalid={!!errors.due_at} {...register("due_at")} />
            </Field>
            {!applicationId && (
              <Field label="Application" htmlFor="rem-app">
                <Select id="rem-app" {...register("application_id")}>
                  <option value="">None</option>
                  {applications.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                </Select>
              </Field>
            )}
            <Field label="Notes" htmlFor="rem-notes" error={errors.notes?.message}>
              <Textarea id="rem-notes" {...register("notes")} />
            </Field>
            <div className="flex justify-end gap-space-sm">
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" loading={isSubmitting}>Add reminder</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
