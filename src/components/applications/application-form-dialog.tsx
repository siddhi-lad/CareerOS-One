"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field } from "@/components/ui/label";
import { Input, Select, Textarea } from "@/components/ui/input";
import { createApplicationAction, updateApplicationAction } from "@/app/actions/applications";
import { CURRENCIES, EMPLOYMENT_TYPES, SOURCE_SUGGESTIONS, STATUSES, STATUS_META } from "@/lib/constants";
import { handleResult } from "@/lib/form-utils";
import { applicationSchema, type ApplicationValues } from "@/lib/validations/application";
import type { Application } from "@/types/database";

const today = () => new Date().toISOString().slice(0, 10);

function defaultsFor(app: Application | undefined, currency: string): ApplicationValues {
  return {
    company_name: app?.company?.name ?? "",
    role: app?.role ?? "",
    status: app?.status ?? "applied",
    applied_on: app?.applied_on ?? (app ? "" : today()),
    salary_min: app?.salary_min != null ? String(app.salary_min) : "",
    salary_max: app?.salary_max != null ? String(app.salary_max) : "",
    salary_currency: app?.salary_currency ?? currency,
    job_url: app?.job_url ?? "",
    location: app?.location ?? "",
    employment_type: app?.employment_type ?? "",
    source: app?.source ?? "",
    notes: app?.notes ?? "",
  };
}

export function ApplicationFormDialog({
  open, onOpenChange, application, defaultCurrency = "USD", defaultStatus,
}: {
  open: boolean; onOpenChange: (o: boolean) => void; application?: Application; defaultCurrency?: string;
  defaultStatus?: ApplicationValues["status"];
}) {
  const router = useRouter();
  const editing = Boolean(application);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: defaultsFor(application, defaultCurrency),
  });

  // Re-seed whenever the dialog opens (or switches to a different record).
  React.useEffect(() => {
    if (open) reset({ ...defaultsFor(application, defaultCurrency), ...(defaultStatus && !application ? { status: defaultStatus } : {}) });
  }, [open, application, defaultCurrency, defaultStatus, reset]);

  async function onSubmit(values: ApplicationValues) {
    const result = application
      ? await updateApplicationAction(application.id, values)
      : await createApplicationAction(values);
    if (handleResult(result, setError)) {
      onOpenChange(false);
      if (!editing && result.data && "id" in result.data) router.push(`/applications/${result.data.id}`);
    }
  }

  const err = (k: keyof ApplicationValues) => errors[k]?.message as string | undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={editing ? "Edit application" : "Add application"} description={editing ? undefined : "Track a role you've applied for or want to apply to."}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-space-md sm:grid-cols-2">
          <Field label="Company" htmlFor="company_name" error={err("company_name")}>
            <Input id="company_name" autoFocus aria-invalid={!!errors.company_name} {...register("company_name")} />
          </Field>
          <Field label="Role" htmlFor="role" error={err("role")}>
            <Input id="role" aria-invalid={!!errors.role} {...register("role")} />
          </Field>
          <Field label="Status" htmlFor="status" error={err("status")}>
            <Select id="status" {...register("status")}>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
            </Select>
          </Field>
          <Field label="Date applied" htmlFor="applied_on" error={err("applied_on")}>
            <Input id="applied_on" type="date" {...register("applied_on")} />
          </Field>
          <Field label="Salary min" htmlFor="salary_min" error={err("salary_min")}>
            <Input id="salary_min" inputMode="decimal" placeholder="e.g. 90000" aria-invalid={!!errors.salary_min} {...register("salary_min")} />
          </Field>
          <Field label="Salary max" htmlFor="salary_max" error={err("salary_max")}>
            <Input id="salary_max" inputMode="decimal" placeholder="e.g. 120000" aria-invalid={!!errors.salary_max} {...register("salary_max")} />
          </Field>
          <Field label="Currency" htmlFor="salary_currency" error={err("salary_currency")}>
            <Select id="salary_currency" {...register("salary_currency")}>
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Employment type" htmlFor="employment_type" error={err("employment_type")}>
            <Select id="employment_type" {...register("employment_type")}>
              <option value="">Not specified</option>
              {EMPLOYMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </Field>
          <Field label="Job link" htmlFor="job_url" error={err("job_url")} className="sm:col-span-2">
            <Input id="job_url" type="url" placeholder="https://" aria-invalid={!!errors.job_url} {...register("job_url")} />
          </Field>
          <Field label="Location" htmlFor="location" error={err("location")}>
            <Input id="location" {...register("location")} />
          </Field>
          <Field label="Source" htmlFor="source" error={err("source")}>
            <Input id="source" list="source-suggestions" {...register("source")} />
            <datalist id="source-suggestions">
              {SOURCE_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
            </datalist>
          </Field>
          <Field label="Notes" htmlFor="notes" error={err("notes")} className="sm:col-span-2">
            <Textarea id="notes" {...register("notes")} />
          </Field>
          <div className="flex justify-end gap-space-sm sm:col-span-2">
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={isSubmitting}>{editing ? "Save changes" : "Add application"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
