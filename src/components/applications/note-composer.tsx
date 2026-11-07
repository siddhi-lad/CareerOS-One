"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { addNoteAction } from "@/app/actions/events";

export function NoteComposer({ applicationId }: { applicationId: string }) {
  const [text, setText] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  return (
    <form
      className="flex flex-col gap-space-sm"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const r = await addNoteAction(applicationId, text);
          if (r.ok) { setText(""); toast.success(r.message); } else toast.error(r.error);
        });
      }}
    >
      <label htmlFor="note" className="sr-only">Add a note</label>
      <Textarea id="note" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a note — recruiter call, feedback, next steps…" className="min-h-20" />
      <Button type="submit" variant="primary" className="self-end" loading={pending} disabled={!text.trim()}>Add note</Button>
    </form>
  );
}
