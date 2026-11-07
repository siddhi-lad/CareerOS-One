import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { EVENT_DOT, EVENT_LABEL } from "@/lib/constants";
import { cn, formatDateTime } from "@/lib/utils";
import type { ApplicationEvent, Reminder } from "@/types/database";

export function UpcomingEvents({ events, timeZone }: { events: ApplicationEvent[]; timeZone: string }) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="Nothing scheduled"
        description="Interviews and deadlines you add will appear here."
        action={<Link href="/calendar" className="font-label-md text-label-md text-status-indigo hover:underline">Open calendar</Link>}
      />
    );
  }
  return (
    <ul className="divide-y divide-hairline">
      {events.map((e) => (
        <li key={e.id} className="flex items-start gap-space-sm py-3 first:pt-0 last:pb-0">
          <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", EVENT_DOT[e.event_type])} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate font-label-md text-label-md text-on-surface">{e.title}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {EVENT_LABEL[e.event_type]}{e.application?.company?.name ? ` · ${e.application.company.name}` : ""}
            </p>
          </div>
          <time dateTime={e.starts_at ?? undefined} className="shrink-0 font-mono-meta text-mono-meta text-on-surface-variant">
            {formatDateTime(e.starts_at, timeZone)}
          </time>
        </li>
      ))}
    </ul>
  );
}

export function UpcomingReminders({ reminders, timeZone }: { reminders: Reminder[]; timeZone: string }) {
  if (reminders.length === 0) return <p className="font-body-sm text-body-sm text-on-surface-variant">No open reminders.</p>;
  const now = Date.now();
  return (
    <ul className="divide-y divide-hairline">
      {reminders.map((r) => {
        const overdue = Date.parse(r.due_at) < now;
        return (
          <li key={r.id} className="flex items-start justify-between gap-space-sm py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate font-label-md text-label-md text-on-surface">{r.title}</p>
              {r.application?.company?.name && <p className="font-body-sm text-body-sm text-on-surface-variant">{r.application.company.name}</p>}
            </div>
            <time dateTime={r.due_at} className={cn("shrink-0 font-mono-meta text-mono-meta", overdue ? "text-status-rose" : "text-on-surface-variant")}>
              {overdue ? "Overdue · " : ""}{formatDateTime(r.due_at, timeZone)}
            </time>
          </li>
        );
      })}
    </ul>
  );
}
