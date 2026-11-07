import { cn } from "@/lib/utils";

/** Static placeholder (no pulsing) — keeps loading states calm. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("rounded-lg bg-surface-container", className)} aria-hidden />;
}
