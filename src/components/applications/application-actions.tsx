"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select } from "@/components/ui/input";
import { deleteApplicationAction, moveApplicationAction } from "@/app/actions/applications";
import { STATUSES, STATUS_META } from "@/lib/constants";
import type { Application, ApplicationStatus } from "@/types/database";
import { ApplicationFormDialog } from "./application-form-dialog";

export function ApplicationActions({ application, defaultCurrency }: { application: Application; defaultCurrency: string }) {
  const router = useRouter();
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  function changeStatus(status: ApplicationStatus) {
    startTransition(async () => {
      const r = await moveApplicationAction({ id: application.id, status, position: Date.now() });
      if (r.ok) toast.success(`Moved to ${STATUS_META[status].label}`);
      else toast.error(r.error);
    });
  }

  return (
    <>
      <Select
        aria-label="Status"
        value={application.status}
        disabled={pending}
        onChange={(e) => changeStatus(e.target.value as ApplicationStatus)}
        className="w-auto min-w-36"
      >
        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
      </Select>
      <Button onClick={() => setEditOpen(true)}><Pencil className="size-4" aria-hidden /> Edit</Button>
      <Button variant="danger" onClick={() => setDeleteOpen(true)}><Trash2 className="size-4" aria-hidden /> Delete</Button>

      <ApplicationFormDialog open={editOpen} onOpenChange={setEditOpen} application={application} defaultCurrency={defaultCurrency} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete application?"
        description="Its history, events, reminders and documents will be permanently removed."
        onConfirm={async () => {
          const r = await deleteApplicationAction(application.id);
          if (r.ok) { toast.success(r.message); router.push("/applications"); } else toast.error(r.error);
        }}
      />
    </>
  );
}
