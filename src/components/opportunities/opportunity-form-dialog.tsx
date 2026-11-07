"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field } from "@/components/ui/label";
import { Input, Select, Textarea } from "@/components/ui/input";
import { createOpportunityAction, updateOpportunityAction } from "@/app/actions/opportunities";
import { EMPLOYMENT_TYPES, SOURCE_SUGGESTIONS } from "@/lib/constants";
import { handleResult } from "@/lib/form-utils";
import { opportunitySchema, type OpportunityValues } from "@/lib/validations/opportunity";
import type { Opportunity } from "@/types/database";

const defaultsFor = (o?: Opportunity): OpportunityValues => ({
  company_name: o?.company?.name ?? "",
  role: o?.role ?? "",
  description: o?.description ?? "",
  url: o?.url ?? "",
  location: o?.location ?? "",
  employment_type: o?.employment_type ?? "",
  source: o?.source ?? "",
});

export function OpportunityFormDialog({
  open, onOpenChange, opportunity,
}: { open: boolean; onOpenChange: (o: boolean) => void; opportunity?: Opportunity }) {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<OpportunityValues>({
    resolver: zodResolver(opportunitySchema),
    defaultValues: defaultsFor(opportunity),
  });
  React.useEffect(() => { if (open) reset(defaultsFor(opportunity)); }, [open, opportunity, reset]);

  async function onSubmit(v: OpportunityValues) {
    const r = opportunity ? await updateOpportunityAction(opportunity.id, v) : await createOpportunityAction(v);
    if (handleResult(r, setError)) onOpenChange(false);
  }
  const err = (k: keyof OpportunityValues) => errors[k]?.message as string | undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={opportunity ? "Edit opportunity" : "Add opportunity"} description={opportunity ? undefined : "Save a role to review later, then convert it into an application."}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-space-md sm:grid-cols-2">
          <Field label="Company" htmlFor="op-company" error={err("company_name")}>
            <Input id="op-company" autoFocus aria-invalid={!!errors.company_name} {...register("company_name")} />
          </Field>
          <Field label="Role" htmlFor="op-role" error={err("role")}>
            <Input id="op-role" aria-invalid={!!errors.role} {...register("role")} />
          </Field>
          <Field label="Job link" htmlFor="op-url" error={err("url")} className="sm:col-span-2">
            <Input id="op-url" type="url" placeholder="https://" aria-invalid={!!errors.url} {...register("url")} />
          </Field>
          <Field label="Location" htmlFor="op-location" error={err("location")}>
            <Input id="op-location" {...register("location")} />
          </Field>
          <Field label="Employment type" htmlFor="op-type" error={err("employment_type")}>
            <Select id="op-type" {...register("employment_type")}>
              <option value="">Not specified</option>
              {EMPLOYMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </Field>
          <Field label="Source" htmlFor="op-source" error={err("source")} className="sm:col-span-2">
            <Input id="op-source" list="op-sources" {...register("source")} />
            <datalist id="op-sources">{SOURCE_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
          </Field>
          <Field label="Job description" htmlFor="op-desc" error={err("description")} className="sm:col-span-2">
            <Textarea id="op-desc" className="min-h-32" {...register("description")} />
          </Field>
          <div className="flex justify-end gap-space-sm sm:col-span-2">
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={isSubmitting}>{opportunity ? "Save changes" : "Save opportunity"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
