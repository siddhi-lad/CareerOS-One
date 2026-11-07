import { ArrowRight, CalendarClock, NotebookPen } from "lucide-react";
import { EVENT_LABEL, STATUS_META } from "@/lib/constants";
import { formatInZone } from "@/lib/utils";
import type { ApplicationEvent } from "@/types/database";

const stamp = (iso: string, tz: string) =>
  formatInZone(iso, tz, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Full history for one application: stage changes, notes and scheduled events, newest first. */
export function ApplicationTimeline({ events, timeZone }: { events: ApplicationEvent[]; timeZone: string }) {
  if (events.length === 0) return <p className="font-body-sm text-body-sm text-on-surface-variant">No history yet.</p>;
  return (
    <ol className="relative flex flex-col gap-space-md border-l border-hairline pl-space-md">
      {events.map((e) => {
        const Icon = e.event_type === "status_change" ? ArrowRight : e.event_type === "note" ? NotebookPen : CalendarClock;
        return (
          <li key={e.id} className="relative">
            <span className="absolute -left-[calc(1rem+9px)] top-0.5 flex size-[18px] items-center justify-center rounded-full border border-hairline bg-surface-container-lowest text-on-surface-variant">
              <Icon className="size-2.5" aria-hidden />
            </span>
            {e.event_type === "status_change" ? (
              <p className="font-label-md text-label-md text-on-surface">
                {e.from_status ? `${STATUS_META[e.from_status].label} → ${e.to_status ? STATUS_META[e.to_status].label : ""}` : `Added as ${e.to_status ? STATUS_META[e.to_status].label : "application"}`}
              </p>
            ) : (
              <p className="font-label-md text-label-md text-on-surface">
                {EVENT_LABEL[e.event_type] ? `${EVENT_LABEL[e.event_type]}: ` : ""}{e.title}
              </p>
            )}
            {e.description && <p className="mt-0.5 whitespace-pre-wrap font-body-sm text-body-sm text-on-surface-variant">{e.description}</p>}
            <p className="mt-0.5 font-mono-meta text-mono-meta text-outline">
              {e.starts_at ? `Scheduled ${stamp(e.starts_at, timeZone)}` : stamp(e.created_at, timeZone)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
