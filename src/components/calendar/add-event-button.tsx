"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventFormDialog, type ApplicationOption } from "./event-form-dialog";

export function AddEventButton({ applicationId, applications }: { applicationId: string; applications: ApplicationOption[] }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus className="size-4" aria-hidden /> Add event</Button>
      <EventFormDialog open={open} onOpenChange={setOpen} applications={applications} applicationId={applicationId} />
    </>
  );
}
