"use client";

import * as React from "react";
import Link from "next/link";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, useDraggable, useDroppable, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core";
import { MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { moveApplicationAction } from "@/app/actions/applications";
import { STATUSES, STATUS_META } from "@/lib/constants";
import { positionFor } from "@/lib/kanban-position";
import { cn, formatDate, formatSalary } from "@/lib/utils";
import type { Application, ApplicationStatus } from "@/types/database";
import { ApplicationFormDialog } from "@/components/applications/application-form-dialog";

const byPosition = (a: Application, b: Application) => a.position - b.position;

export function KanbanBoard({ initial, defaultCurrency }: { initial: Application[]; defaultCurrency: string }) {
  const [items, setItems] = React.useState(initial);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [addStatus, setAddStatus] = React.useState<ApplicationStatus | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  // Re-sync when the server data changes (after add/edit/delete).
  React.useEffect(() => setItems(initial), [initial]);

  const columns = React.useMemo(
    () => Object.fromEntries(STATUSES.map((s) => [s, items.filter((a) => a.status === s).sort(byPosition)])) as Record<ApplicationStatus, Application[]>,
    [items],
  );
  const active = items.find((a) => a.id === activeId);

  async function move(id: string, status: ApplicationStatus, beforeId?: string) {
    const current = items.find((a) => a.id === id);
    if (!current) return;
    const target = columns[status].filter((a) => a.id !== id);
    if (current.status === status && beforeId === undefined && target.length === columns[status].length - 1 && columns[status].at(-1)?.id === id) return;
    const position = positionFor(target, beforeId);
    const snapshot = items;
    setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status, position } : a))); // optimistic
    try {
      const r = await moveApplicationAction({ id, status, position });
      if (!r.ok) {
        setItems(snapshot);
        toast.error(r.error);
      } else if (current.status !== status) {
        toast.success(`Moved to ${STATUS_META[status].label}`);
      }
    } catch {
      // Network failure: roll the card back so the board never shows an unsaved move as saved.
      setItems(snapshot);
      toast.error("Couldn't save that move. Check your connection and try again.");
    }
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const id = String(e.active.id);
    const over = e.over && String(e.over.id);
    if (!over || over === id) return;
    if (over.startsWith("col:")) return void move(id, over.slice(4) as ApplicationStatus);
    const overCard = items.find((a) => a.id === over);
    if (overCard) void move(id, overCard.status, overCard.id);
  }

  return (
    <>
      <DndContext sensors={sensors} onDragStart={(e: DragStartEvent) => setActiveId(String(e.active.id))} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
        <div className="-mx-margin-mobile flex gap-gutter overflow-x-auto px-margin-mobile pb-space-md md:-mx-margin md:px-margin" role="list" aria-label="Pipeline stages">
          {STATUSES.map((s) => (
            <Column key={s} status={s} items={columns[s]} onMove={move} onAdd={() => setAddStatus(s)} />
          ))}
        </div>
        <DragOverlay>{active ? <CardBody app={active} overlay /> : null}</DragOverlay>
      </DndContext>

      <ApplicationFormDialog
        open={addStatus !== null}
        onOpenChange={(o) => !o && setAddStatus(null)}
        defaultCurrency={defaultCurrency}
        defaultStatus={addStatus ?? undefined}
      />
    </>
  );
}

function Column({
  status, items, onMove, onAdd,
}: { status: ApplicationStatus; items: Application[]; onMove: (id: string, s: ApplicationStatus) => void; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col:${status}` });
  const meta = STATUS_META[status];
  return (
    <section
      ref={setNodeRef}
      role="listitem"
      aria-label={`${meta.label}, ${items.length} applications`}
      className={cn(
        "flex min-w-56 flex-1 basis-56 flex-col rounded-xl border bg-surface-container-low p-space-sm transition-colors duration-150",
        isOver ? "border-hairline-strong bg-surface-container" : "border-hairline",
      )}
    >
      <div className="flex items-center justify-between px-1 pb-space-sm">
        <h2 className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
          <span className={cn("size-2 rounded-full", meta.dot)} aria-hidden /> {meta.label}
          <span className="font-mono-meta text-mono-meta text-on-surface-variant">{items.length}</span>
        </h2>
        <Button variant="ghost" size="sm" aria-label={`Add to ${meta.label}`} onClick={onAdd}><Plus className="size-4" /></Button>
      </div>
      <ul className="flex min-h-24 flex-1 flex-col gap-space-sm">
        {items.map((a) => <Card key={a.id} app={a} onMove={onMove} />)}
      </ul>
    </section>
  );
}

function Card({ app, onMove }: { app: Application; onMove: (id: string, s: ApplicationStatus) => void }) {
  const drag = useDraggable({ id: app.id });
  const drop = useDroppable({ id: app.id });
  return (
    <li
      ref={(n) => { drag.setNodeRef(n); drop.setNodeRef(n); }}
      className={cn(drag.isDragging && "opacity-40", drop.isOver && !drag.isDragging && "ring-1 ring-hairline-strong rounded-xl")}
    >
      <CardBody app={app} dragProps={{ ...drag.attributes, ...drag.listeners }} onMove={onMove} />
    </li>
  );
}

function CardBody({
  app, overlay, dragProps, onMove,
}: { app: Application; overlay?: boolean; dragProps?: React.HTMLAttributes<HTMLDivElement>; onMove?: (id: string, s: ApplicationStatus) => void }) {
  const salary = formatSalary(app.salary_min, app.salary_max, app.salary_currency);
  return (
    <div
      {...dragProps}
      className={cn(
        "cursor-grab touch-manipulation rounded-xl border border-hairline bg-surface-container-lowest p-space-sm active:cursor-grabbing",
        overlay && "rotate-1 shadow-[0_4px_12px_-2px_rgba(17,19,21,0.06),0_2px_4px_-2px_rgba(17,19,21,0.04)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-body-sm text-body-sm text-on-surface-variant">{app.company?.name}</p>
          <Link href={`/applications/${app.id}`} className="line-clamp-2 font-label-md text-label-md text-primary hover:underline" onPointerDown={(e) => e.stopPropagation()}>
            {app.role}
          </Link>
        </div>
        {onMove && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="-mr-1 -mt-1 h-7 px-1" aria-label={`Move ${app.role}`} onPointerDown={(e) => e.stopPropagation()}>
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              {STATUSES.filter((s) => s !== app.status).map((s) => (
                <DropdownMenuItem key={s} onSelect={() => onMove(app.id, s)}>
                  <span className={cn("size-2 rounded-full", STATUS_META[s].dot)} aria-hidden /> {STATUS_META[s].label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {(salary || app.applied_on || app.location) && (
        <div className="mt-2 flex flex-col gap-0.5 font-mono-meta text-mono-meta text-on-surface-variant">
          {salary && <span>{salary}</span>}
          {(app.location || app.applied_on) && (
            <span>{[app.location, app.applied_on ? formatDate(app.applied_on, "MMM d") : null].filter(Boolean).join(" · ")}</span>
          )}
        </div>
      )}
    </div>
  );
}
