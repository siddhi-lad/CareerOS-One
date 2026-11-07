"use client";

import * as React from "react";
import Link from "next/link";
import { ExternalLink, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/ui/badge";
import { deleteApplicationAction } from "@/app/actions/applications";
import { formatDate, formatSalary } from "@/lib/utils";
import type { Application } from "@/types/database";
import { ApplicationFormDialog } from "./application-form-dialog";

export function ApplicationsTable({ applications, defaultCurrency }: { applications: Application[]; defaultCurrency: string }) {
  const [editing, setEditing] = React.useState<Application | undefined>();
  const [deleting, setDeleting] = React.useState<Application | undefined>();

  return (
    <>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-hairline">
              {["Company & role", "Status", "Applied", "Salary", "Source"].map((h) => (
                <th key={h} scope="col" className="px-space-md py-space-sm font-label-sm text-label-sm uppercase text-outline">{h}</th>
              ))}
              <th scope="col" className="w-12 px-space-md py-space-sm"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {applications.map((a) => (
              <tr key={a.id} className="border-b border-hairline transition-colors duration-150 last:border-0 hover:bg-surface-container-low">
                <td className="px-space-md py-3">
                  <Link href={`/applications/${a.id}`} className="block rounded-lg">
                    <span className="block font-title-md text-body-md font-semibold text-primary">{a.company?.name ?? "—"}</span>
                    <span className="block font-body-sm text-body-sm text-on-surface-variant">{a.role}</span>
                  </Link>
                </td>
                <td className="px-space-md py-3"><StatusBadge status={a.status} /></td>
                <td className="px-space-md py-3 font-mono-meta text-mono-meta text-on-surface-variant">{formatDate(a.applied_on)}</td>
                <td className="px-space-md py-3 font-mono-meta text-mono-meta text-on-surface-variant">
                  {formatSalary(a.salary_min, a.salary_max, a.salary_currency) ?? "—"}
                </td>
                <td className="px-space-md py-3 font-body-sm text-body-sm text-on-surface-variant">{a.source ?? "—"}</td>
                <td className="px-space-md py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" aria-label={`Actions for ${a.role} at ${a.company?.name ?? "company"}`}>
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <Link href={`/applications/${a.id}`}>View details</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setEditing(a)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                      {a.job_url && (
                        <DropdownMenuItem asChild>
                          <a href={a.job_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" /> Open job post</a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem danger onSelect={() => setDeleting(a)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ApplicationFormDialog
        open={Boolean(editing)}
        onOpenChange={(o) => !o && setEditing(undefined)}
        application={editing}
        defaultCurrency={defaultCurrency}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        title="Delete application?"
        description={`${deleting?.role ?? ""} at ${deleting?.company?.name ?? ""} and its history and documents will be permanently removed.`}
        onConfirm={async () => {
          if (!deleting) return;
          const r = await deleteApplicationAction(deleting.id);
          if (r.ok) { toast.success(r.message); setDeleting(undefined); } else toast.error(r.error);
        }}
      />
    </>
  );
}
