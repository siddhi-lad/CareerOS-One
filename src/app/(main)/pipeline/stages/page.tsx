import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { avgDaysInStage, statusCounts } from "@/lib/analytics";
import { STATUSES, STATUS_META } from "@/lib/constants";
import { pageContext } from "@/lib/page-context";
import { cn } from "@/lib/utils";
import { loadAnalyticsData } from "@/services/analytics";

export const metadata = { title: "Stage overview" };

/** The Stitch "Recruitment Pipelines" stage sequencer, driven by real counts and time-in-stage from your history. */
export default async function StagesPage() {
  const { supabase } = await pageContext();
  const { apps, history } = await loadAnalyticsData(supabase);
  const counts = statusCounts(apps);
  const days = avgDaysInStage(apps, history);

  return (
    <PageContainer>
      <PageHeader
        title="Stage overview"
        description="How many applications sit in each stage, and how long they typically stay."
        actions={<Link href="/pipeline" className="flex items-center gap-1 font-label-md text-label-md text-status-indigo hover:underline"><ArrowLeft className="size-4" aria-hidden /> Back to board</Link>}
      />
      <ol className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-3">
        {STATUSES.map((s, i) => (
          <li key={s}>
            <Card className="h-full p-space-lg">
              <div className="flex items-center justify-between">
                <span className="font-mono-meta text-mono-meta text-outline">Stage {i + 1}</span>
                <span className={cn("size-2 rounded-full", STATUS_META[s].dot)} aria-hidden />
              </div>
              <h2 className="mt-1 font-headline-sm text-headline-sm text-primary">{STATUS_META[s].label}</h2>
              <p className="mt-space-md font-headline-lg text-headline-lg text-primary">{counts[s]}</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">{counts[s] === 1 ? "application" : "applications"}</p>
              <p className="mt-space-sm border-t border-hairline pt-space-sm font-body-sm text-body-sm text-on-surface-variant">
                {days[s] == null ? "Average time: not enough history yet" : `Average time in stage: ${days[s]! < 1 ? "under a day" : `${days[s]!.toFixed(1)} days`}`}
              </p>
            </Card>
          </li>
        ))}
      </ol>
    </PageContainer>
  );
}
