"use client";

import * as React from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

export function DropdownMenuContent({ className, sideOffset = 6, ...props }: React.ComponentPropsWithoutRef<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={sideOffset}
        align="end"
        className={cn(
          "z-[65] min-w-44 rounded-xl border border-hairline bg-surface-container-lowest p-1 shadow-[0_4px_12px_-2px_rgba(17,19,21,0.06),0_2px_4px_-2px_rgba(17,19,21,0.04)]",
          className,
        )}
        {...props}
      />
    </Menu.Portal>
  );
}

export function DropdownMenuItem({
  className, danger, ...props
}: React.ComponentPropsWithoutRef<typeof Menu.Item> & { danger?: boolean }) {
  return (
    <Menu.Item
      className={cn(
        "flex cursor-pointer select-none items-center gap-space-sm rounded-lg px-space-sm py-2 font-label-md text-label-md outline-none transition-colors duration-150 data-[highlighted]:bg-surface-container",
        danger ? "text-status-rose" : "text-on-surface",
        className,
      )}
      {...props}
    />
  );
}

export const DropdownMenuSeparator = ({ className }: { className?: string }) => (
  <Menu.Separator className={cn("my-1 h-px bg-hairline", className)} />
);
export const DropdownMenuLabel = ({ children }: { children: React.ReactNode }) => (
  <Menu.Label className="px-space-sm py-1.5 font-body-sm text-body-sm text-on-surface-variant">{children}</Menu.Label>
);
