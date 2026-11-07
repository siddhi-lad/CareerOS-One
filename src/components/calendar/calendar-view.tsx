"use client";

import * as React from "react";
import Link from "next/link";
import {
  addDays, addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday,
  parseISO, startOfMonth, startOfWeek, subMonths,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { EVENT_DOT, EVENT_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ApplicationEvent } from "@/types/database";
import { EventFormDialog, type ApplicationOption } from "./event-form-dialog";

export type CalendarMode = "month" | "week" | "agenda";

/** Date-only strings ("2026-11-06") → local Date without timezone drift. */
const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const toKey = (d: Date) => format(d, "yyyy-MM-dd");

// Avoids hydration mismatches: events are bucketed by the *browser's* timezone, so they render after mount.
const subscribe = () => () => {};
const useMounted = () => React.useSyncExternalStore(subscribe, () => true, () => false);

export function CalendarView({
  mode, anchor, events, applications,
}: { mode: CalendarMode; anchor: string; events: ApplicationEvent[]; applications: ApplicationOption[] }) {
  const mounted = useMounted();
  const [dialog, setDialog] = React.useState<{ open: boolean; event?: ApplicationEvent; start?: string }>({ open: false });
  const anchorDate = fromKey(anchor);

  const byDay = React.useMemo(() => {
    const map = new Map<string, ApplicationEvent[]>();
    if (!mounted) return map;
    for (const e of events) {
      if (!e.starts_at) continue;
      const k = toKey(parseISO(e.starts_at));
      map.set(k, [...(map.get(k) ?? []), e]);
    }
    return map;
  }, [events, mounted]);

  const step = mode === "month" ? { prev: toKey(subMonths(anchorDate, 1)), next: toKey(addMonths(anchorDate, 1)) }
    : { prev: toKey(addDays(anchorDate, mode === "week" ? -7 : -30)), next: toKey(addDays(anchorDate, mode === "week" ? 7 : 30)) };

  const title = mode === "month" ? format(anchorDate, "MMMM yyyy")
    : mode === "week" ? `${format(startOfWeek(anchorDate), "MMM d")} – ${format(endOfWeek(anchorDate), "MMM d, yyyy")}`
    : `${format(anchorDate, "MMM d")} – ${format(addDays(anchorDate, 29), "MMM d, yyyy")}`;

  const href = (m: CalendarMode, date?: string) => `/calendar?view=${m}${date ? `&date=${date}` : ""}`;
  const openNew = (day?: Date) => setDialog({ open: true, start: day ? `${toKey(day)}T09:00` : undefined });

  const chip = (e: ApplicationEvent) => (
    <button
      key={e.id}
      onClick={() => setDialog({ open: true, event: e })}
      className="flex w-full items-center gap-1.5 rounded-lg px-1.5 py-1 text-left transition-colors duration-150 hover:bg-surface-container"
      title={`${format(parseISO(e.starts_at!), "h:mm a")} · ${e.title}${e.application?.company?.name ? ` · ${e.application.company.name}` : ""}`}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", EVENT_DOT[e.event_type])} aria-hidden />
      {mode === "week" && (
        <span className="shrink-0 font-mono-meta text-mono-meta text-on-surface-variant">{format(parseISO(e.starts_at!), "h:mma").toLowerCase()}</span>
      )}
      <span className="truncate font-body-sm text-body-sm text-on-surface">{e.title}</span>
    </button>
  );

  const days = mode === "month"
    ? eachDayOfInterval({ start: startOfWeek(startOfMonth(anchorDate)), end: endOfWeek(endOfMonth(anchorDate)) })
    : eachDayOfInterval({ start: startOfWeek(anchorDate), end: endOfWeek(anchorDate) });

  return (
    <div className="min-w-0">
      <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <Button asChild size="icon" aria-label="Previous"><Link href={href(mode, step.prev)}><ChevronLeft className="size-4" /></Link></Button>
          <Button asChild size="icon" aria-label="Next"><Link href={href(mode, step.next)}><ChevronRight className="size-4" /></Link></Button>
          <Button asChild><Link href={href(mode)}>Today</Link></Button>
          <h2 className="ml-space-xs font-headline-sm text-headline-sm text-primary">{title}</h2>
        </div>
        <div className="flex items-center gap-space-sm">
          <div role="tablist" aria-label="Calendar view" className="inline-flex rounded-lg border border-hairline bg-surface-container-low p-1">
            {(["month", "week", "agenda"] as const).map((m) => (
              <Link
                key={m}
                role="tab"
                aria-selected={mode === m}
                href={href(m, anchor)}
                className={cn(
                  "rounded-lg px-space-md py-1.5 font-label-md text-label-md capitalize transition-colors duration-150",
                  mode === m ? "bg-surface-container-lowest text-primary shadow-[0_1px_2px_rgba(17,19,21,0.05)]" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {m}
              </Link>
            ))}
          </div>
          <Button variant="primary" onClick={() => openNew()}><Plus className="size-4" aria-hidden /> Add event</Button>
        </div>
      </div>

      {mode === "agenda" ? (
        <AgendaList events={events} mounted={mounted} onSelect={(e) => setDialog({ open: true, event: e })} onAdd={() => openNew()} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface-container-lowest">
          <div className="grid min-w-[760px] grid-cols-7 border-b border-hairline">
            {days.slice(0, 7).map((d) => (
              <div key={d.getDay()} className="px-space-sm py-2 font-label-sm text-label-sm uppercase text-outline">{format(d, "EEE")}</div>
            ))}
          </div>
          <div className="grid min-w-[760px] grid-cols-7">
            {days.map((d, i) => {
              const list = byDay.get(toKey(d)) ?? [];
              const shown = mode === "month" ? list.slice(0, 3) : list;
              const muted = mode === "month" && !isSameMonth(d, anchorDate);
              return (
                <div
                  key={toKey(d)}
                  className={cn(
                    "group relative flex flex-col gap-0.5 border-hairline p-1.5",
                    mode === "month" ? "min-h-28" : "min-h-72",
                    i % 7 !== 6 && "border-r",
                    i < days.length - 7 && "border-b",
                    muted && "bg-surface-container-low/60",
                  )}
                >
                  <div className="flex items-center justify-between px-1">
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full font-label-md text-label-md",
                        mounted && isToday(d) ? "bg-primary text-on-primary" : muted ? "text-outline" : "text-on-surface-variant",
                      )}
                    >
                      {format(d, "d")}
                    </span>
                    <button
                      aria-label={`Add event on ${format(d, "MMM d")}`}
                      onClick={() => openNew(d)}
                      className="rounded-lg p-0.5 text-outline opacity-0 transition-opacity duration-150 hover:text-on-surface focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                  {shown.map(chip)}
                  {mode === "month" && list.length > 3 && (
                    <Link href={href("week", toKey(d))} className="px-1.5 font-body-sm text-body-sm text-status-indigo hover:underline">
                      +{list.length - 3} more
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-space-md flex flex-wrap gap-x-space-md gap-y-1">
        {Object.entries(EVENT_LABEL).map(([k, label]) => (
          <span key={k} className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
            <span className={cn("size-1.5 rounded-full", EVENT_DOT[k])} aria-hidden /> {label}
          </span>
        ))}
      </div>

      <EventFormDialog
        open={dialog.open}
        onOpenChange={(o) => setDialog((s) => ({ ...s, open: o }))}
        event={dialog.event}
        initialStart={dialog.start}
        applications={applications}
      />
    </div>
  );
}

function AgendaList({
  events, mounted, onSelect, onAdd,
}: { events: ApplicationEvent[]; mounted: boolean; onSelect: (e: ApplicationEvent) => void; onAdd: () => void }) {
  if (!mounted) return <div className="h-40" aria-hidden />;
  if (events.length === 0) {
    return (
      <div className="rounded-xl border border-hairline bg-surface-container-lowest">
        <EmptyState
          icon={<CalendarDays />}
          title="Nothing scheduled"
          description="Add an interview, assessment or deadline and it will show up here."
          action={<Button variant="primary" onClick={onAdd}><Plus className="size-4" aria-hidden /> Add event</Button>}
        />
      </div>
    );
  }
  const groups = new Map<string, ApplicationEvent[]>();
  for (const e of events) {
    const k = toKey(parseISO(e.starts_at!));
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }
  return (
    <div className="flex flex-col gap-space-md">
      {[...groups.entries()].map(([k, list]) => (
        <section key={k} aria-label={format(fromKey(k), "EEEE, MMM d")} className="rounded-xl border border-hairline bg-surface-container-lowest">
          <h3 className="border-b border-hairline px-space-md py-2 font-label-md text-label-md text-on-surface">
            {format(fromKey(k), "EEEE, MMM d")}
            {isSameDay(fromKey(k), new Date()) && <span className="ml-2 font-body-sm text-body-sm text-status-indigo">Today</span>}
          </h3>
          <ul className="divide-y divide-hairline">
            {list.map((e) => (
              <li key={e.id}>
                <button onClick={() => onSelect(e)} className="flex w-full items-start gap-space-md px-space-md py-3 text-left transition-colors duration-150 hover:bg-surface-container-low">
                  <span className="w-16 shrink-0 pt-0.5 font-mono-meta text-mono-meta text-on-surface-variant">{format(parseISO(e.starts_at!), "h:mm a")}</span>
                  <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", EVENT_DOT[e.event_type])} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-label-md text-label-md text-on-surface">{e.title}</span>
                    <span className="block font-body-sm text-body-sm text-on-surface-variant">
                      {EVENT_LABEL[e.event_type]}
                      {e.application?.company?.name ? ` · ${e.application.company.name}` : ""}
                      {e.location ? ` · ${e.location}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
