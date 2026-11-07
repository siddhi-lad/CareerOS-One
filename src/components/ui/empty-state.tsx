import * as React from "react";
import { cn } from "@/lib/utils";

/** Reusable empty state: says what's missing and offers the next action. */
export function EmptyState({
  icon, title, description, action, className,
}: { icon?: React.ReactNode; title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-space-sm px-space-md py-space-xl text-center", className)}>
      {icon && <div className="text-outline [&_svg]:size-6">{icon}</div>}
      <p className="font-title-md text-title-md text-primary">{title}</p>
      {description && <p className="max-w-sm font-body-sm text-body-sm text-on-surface-variant">{description}</p>}
      {action && <div className="mt-space-xs">{action}</div>}
    </div>
  );
}
