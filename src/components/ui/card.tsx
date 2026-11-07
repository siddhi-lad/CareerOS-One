import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-xl border border-hairline bg-surface-container-lowest", className)} {...props} />;
}

export function CardHeader({
  title, description, action, className,
}: { title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-space-md", className)}>
      <div className="min-w-0">
        <h2 className="font-headline-sm text-headline-sm text-primary">{title}</h2>
        {description && <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">{description}</p>}
      </div>
      {action}
    </div>
  );
}
