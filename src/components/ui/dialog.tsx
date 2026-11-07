"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className, children, title, description, hideTitle, ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { title: string; description?: string; hideTitle?: boolean }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-primary/30 backdrop-blur-[2px]" />
      <DialogPrimitive.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-[70] flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-hairline bg-surface-container-lowest shadow-[0_16px_32px_-8px_rgba(17,19,21,0.08),0_4px_8px_-4px_rgba(17,19,21,0.03)]",
          className,
        )}
        {...props}
      >
        <div className={cn("flex items-start justify-between gap-space-md px-space-lg py-space-md", hideTitle ? "absolute right-0 top-0 z-10 p-space-sm" : "border-b border-hairline")}>
          <div className="min-w-0">
            <DialogPrimitive.Title className={hideTitle ? "sr-only" : "font-headline-sm text-headline-sm text-primary"}>{title}</DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
                {description}
              </DialogPrimitive.Description>
            ) : (
              <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
            )}
          </div>
          <DialogPrimitive.Close
            aria-label="Close"
            className="-mr-1 rounded-lg p-1.5 text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface"
          >
            <X className="size-4" />
          </DialogPrimitive.Close>
        </div>
        <div className="overflow-y-auto px-space-lg py-space-md">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
