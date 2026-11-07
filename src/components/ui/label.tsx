"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn("font-label-md text-label-md text-on-surface", className)} {...props} />
));
Label.displayName = "Label";

/** Label + control + inline error, wired together for accessibility. */
export function Field({
  label, htmlFor, error, hint, children, className,
}: {
  label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && !error && <p className="font-body-sm text-body-sm text-on-surface-variant">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="font-body-sm text-body-sm text-status-rose">
          {error}
        </p>
      )}
    </div>
  );
}
