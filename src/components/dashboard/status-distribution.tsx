import { STATUSES, STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types/database";

/** Horizontal bars per stage (the Stitch "stage progression" treatment), driven by real counts. */
export function StatusDistribution({ counts }: { counts: Record<ApplicationStatus, number> }) {
  const total = STATUSES.reduce((n, s) => n + counts[s], 0);
  if (total === 0) return <p className="font-body-sm text-body-sm text-on-surface-variant">Add applications to see how they spread across stages.</p>;
  const max = Math.max(...STATUSES.map((s) => counts[s]));
  return (
    <ul className="flex flex-col gap-space-sm">
      {STATUSES.map((s) => (
        <li key={s}>
          <div className="mb-1 flex items-baseline justify-between font-label-md text-label-md">
            <span className="text-on-surface">{STATUS_META[s].label}</span>
            <span className="font-mono-meta text-mono-meta text-on-surface-variant">
              {counts[s]} · {Math.round((counts[s] / total) * 100)}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-container" role="presentation">
            <div className={cn("h-full rounded-full", STATUS_META[s].dot)} style={{ width: `${max ? (counts[s] / max) * 100 : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
