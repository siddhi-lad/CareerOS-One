import * as React from "react";
import { STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types/database";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-container px-2 py-0.5 font-label-md text-body-sm text-on-surface-variant",
        className,
      )}
      {...props}
    />
  );
}

/** The single status indicator used by tables, cards, kanban and detail pages. */
export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <Badge className={cn(meta.badge, className)}>
      <span className={cn("size-1.5 rounded-full", status === "offer" ? "bg-on-primary" : meta.dot)} aria-hidden />
      {meta.label}
    </Badge>
  );
}
