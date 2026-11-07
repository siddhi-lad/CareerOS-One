import { FilterBar } from "@/components/common/filter-bar";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { OpportunitiesList } from "@/components/opportunities/opportunities-list";
import { EMPLOYMENT_TYPES } from "@/lib/constants";
import { pageContext } from "@/lib/page-context";
import { listSources } from "@/services/applications";
import { listOpportunities } from "@/services/opportunities";
import type { EmploymentType } from "@/types/database";

export const metadata = { title: "Opportunities" };

type Search = { q?: string; source?: string; type?: string; status?: string };

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const { supabase } = await pageContext();
  const status = (["saved", "converted", "archived", "all"].includes(sp.status ?? "") ? sp.status : "saved") as "saved" | "converted" | "archived" | "all";
  const type = EMPLOYMENT_TYPES.some((t) => t.value === sp.type) ? (sp.type as EmploymentType) : "all";

  const [opportunities, sources] = await Promise.all([
    listOpportunities(supabase, { q: sp.q, source: sp.source, type, status }),
    listSources(supabase, "opportunities"),
  ]);

  return (
    <PageContainer>
      <PageHeader title="Opportunities" description="Roles you've saved to review. Convert the good ones into applications." />
      <div className="mb-space-md">
        <FilterBar
          placeholder="Search company, role or location"
          selects={[
            { name: "status", label: "Status", allValue: "saved", options: [{ value: "saved", label: "Saved" }, { value: "converted", label: "Converted" }, { value: "all", label: "All" }] },
            { name: "source", label: "Source", allValue: "", options: [{ value: "", label: "All sources" }, ...sources.map((s) => ({ value: s, label: s }))] },
            { name: "type", label: "Employment type", allValue: "all", options: [{ value: "all", label: "All types" }, ...EMPLOYMENT_TYPES] },
          ]}
        />
      </div>
      <OpportunitiesList opportunities={opportunities} filtered={Boolean(sp.q || sp.source || (sp.type && sp.type !== "all") || (sp.status && sp.status !== "saved"))} />
    </PageContainer>
  );
}
