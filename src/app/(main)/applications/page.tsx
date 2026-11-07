import { ClipboardList } from "lucide-react";
import { ApplicationsTable } from "@/components/applications/applications-table";
import { FilterBar } from "@/components/common/filter-bar";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { ViewToggle } from "@/components/layout/view-toggle";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { STATUSES, STATUS_META } from "@/lib/constants";
import { pageContext } from "@/lib/page-context";
import { listApplications, listSources, SORTABLE, type SortKey } from "@/services/applications";
import type { ApplicationStatus } from "@/types/database";

export const metadata = { title: "Applications" };

type Search = { q?: string; status?: string; source?: string; sort?: string };

const SORTS = [
  { value: "created_at.desc", label: "Newest added" },
  { value: "applied_on.desc", label: "Applied: newest" },
  { value: "applied_on.asc", label: "Applied: oldest" },
  { value: "role.asc", label: "Role A–Z" },
  { value: "salary_max.desc", label: "Highest salary" },
  { value: "status.asc", label: "Status" },
];

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const { supabase, prefs } = await pageContext();
  const status = STATUSES.includes(sp.status as ApplicationStatus) ? (sp.status as ApplicationStatus) : "all";
  const [key, dir] = (sp.sort ?? "created_at.desc").split(".");
  const sort = (SORTABLE as readonly string[]).includes(key) ? (key as SortKey) : "created_at";

  const [applications, sources] = await Promise.all([
    listApplications(supabase, { q: sp.q, status, source: sp.source, sort, dir: dir === "asc" ? "asc" : "desc" }),
    listSources(supabase, "applications"),
  ]);
  const filtered = Boolean(sp.q || sp.source || status !== "all");

  return (
    <PageContainer>
      <PageHeader title="Applications" description="Every role you're tracking, in one list." actions={<ViewToggle active="list" />} />
      <div className="mb-space-md">
        <FilterBar
          placeholder="Search company or role"
          selects={[
            { name: "status", label: "Status", allValue: "all", options: [{ value: "all", label: "All statuses" }, ...STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label }))] },
            { name: "source", label: "Source", allValue: "", options: [{ value: "", label: "All sources" }, ...sources.map((s) => ({ value: s, label: s }))] },
            { name: "sort", label: "Sort", allValue: "created_at.desc", options: SORTS },
          ]}
        />
      </div>
      <Card>
        {applications.length === 0 ? (
          <EmptyState
            icon={<ClipboardList />}
            title={filtered ? "No applications match" : "No applications yet"}
            description={filtered ? "Try a different search or clear the filters." : "Use “Add application” at the top to track your first role."}
          />
        ) : (
          <ApplicationsTable applications={applications} defaultCurrency={prefs.default_currency} />
        )}
      </Card>
      <p className="mt-space-sm font-body-sm text-body-sm text-on-surface-variant">{applications.length} {applications.length === 1 ? "application" : "applications"}</p>
    </PageContainer>
  );
}
