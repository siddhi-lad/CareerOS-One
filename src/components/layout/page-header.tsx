import * as React from "react";
import { cn } from "@/lib/utils";

/** Identical heading block on every page: serif H1, one line of description, actions on the right. */
export function PageHeader({
  title, description, actions, className,
}: { title: string; description?: string; actions?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("mb-space-lg flex flex-col gap-space-md md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0 max-w-2xl">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary md:font-headline-lg md:text-headline-lg">{title}</h1>
        {description && <p className="mt-1 font-body-md text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>}
    </header>
  );
}

/** Consistent page width and padding for every route. `wide` lets the Kanban board use the full viewport. */
export function PageContainer({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("mx-auto w-full px-margin-mobile py-space-lg md:px-margin", wide ? "max-w-none" : "max-w-[1280px]")}>
      {children}
    </div>
  );
}
