"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ExternalLink, Inbox, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { convertOpportunityAction, deleteOpportunityAction } from "@/app/actions/opportunities";
import { EMPLOYMENT_TYPES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Opportunity } from "@/types/database";
import { OpportunityFormDialog } from "./opportunity-form-dialog";

export function OpportunitiesList({ opportunities, filtered }: { opportunities: Opportunity[]; filtered: boolean }) {
  const router = useRouter();
  const [dialog, setDialog] = React.useState<{ open: boolean; opp?: Opportunity }>({ open: false });
  const [deleting, setDeleting] = React.useState<Opportunity | undefined>();
  const [converting, setConverting] = React.useState<string | null>(null);

  async function convert(o: Opportunity) {
    setConverting(o.id);
    const r = await convertOpportunityAction(o.id);
    setConverting(null);
    if (r.ok && r.data) { toast.success(r.message); router.push(`/applications/${r.data.applicationId}`); }
    else if (!r.ok) toast.error(r.error);
  }

  return (
    <>
      <div className="mb-space-md flex justify-end">
        <Button variant="primary" onClick={() => setDialog({ open: true })}><Plus className="size-4" aria-hidden /> Add opportunity</Button>
      </div>

      {opportunities.length === 0 ? (
        <div className="rounded-xl border border-hairline bg-surface-container-lowest">
          <EmptyState
            icon={<Inbox />}
            title={filtered ? "No opportunities match" : "No saved opportunities"}
            description={filtered ? "Try a different search or clear the filters." : "Save roles you're considering. When you're ready, convert them into applications."}
            action={!filtered && <Button variant="primary" onClick={() => setDialog({ open: true })}><Plus className="size-4" aria-hidden /> Add opportunity</Button>}
          />
        </div>
      ) : (
        <ul className="grid gap-space-md lg:grid-cols-2">
          {opportunities.map((o) => {
            const type = EMPLOYMENT_TYPES.find((t) => t.value === o.employment_type)?.label;
            const converted = o.status === "converted";
            return (
              <li key={o.id} className="flex flex-col gap-space-sm rounded-xl border border-hairline bg-surface-container-lowest p-space-md">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="min-w-0">
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{o.company?.name}</p>
                    <h2 className="font-title-md text-title-md text-primary">{o.role}</h2>
                  </div>
                  {converted && <Badge className="border-status-emerald-line bg-status-emerald-bg text-status-emerald">Converted</Badge>}
                </div>
                <p className="flex flex-wrap items-center gap-x-space-md gap-y-1 font-body-sm text-body-sm text-on-surface-variant">
                  {o.location && <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden /> {o.location}</span>}
                  {type && <span>{type}</span>}
                  {o.source && <span>{o.source}</span>}
                  <span className="font-mono-meta text-mono-meta">Saved {formatDate(o.created_at, "MMM d")}</span>
                </p>
                {o.description && <p className="line-clamp-3 whitespace-pre-line font-body-sm text-body-sm text-on-surface-variant">{o.description}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-space-sm pt-space-xs">
                  {converted ? (
                    <Button asChild variant="secondary"><Link href="/applications">View in applications <ArrowRight className="size-4" aria-hidden /></Link></Button>
                  ) : (
                    <Button variant="primary" loading={converting === o.id} onClick={() => convert(o)}>Convert to application</Button>
                  )}
                  {o.url && (
                    <Button asChild variant="ghost"><a href={o.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" aria-hidden /> Job post</a></Button>
                  )}
                  <span className="ml-auto flex gap-1">
                    <Button variant="ghost" size="sm" aria-label={`Edit ${o.role}`} onClick={() => setDialog({ open: true, opp: o })}><Pencil className="size-4" /></Button>
                    <Button variant="ghost" size="sm" aria-label={`Delete ${o.role}`} onClick={() => setDeleting(o)}><Trash2 className="size-4" /></Button>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <OpportunityFormDialog open={dialog.open} onOpenChange={(o) => setDialog((s) => ({ ...s, open: o }))} opportunity={dialog.opp} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        title="Delete opportunity?"
        description={`${deleting?.role ?? ""} at ${deleting?.company?.name ?? ""} will be removed. Applications created from it are kept.`}
        onConfirm={async () => {
          if (!deleting) return;
          const r = await deleteOpportunityAction(deleting.id);
          if (r.ok) { toast.success(r.message); setDeleting(undefined); } else toast.error(r.error);
        }}
      />
    </>
  );
}
