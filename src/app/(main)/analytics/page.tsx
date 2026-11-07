import { ActivityChart, ChartLegend } from "@/components/analytics/activity-chart";
import { StatusDistribution } from "@/components/dashboard/status-distribution";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { avgDaysToInterview, bySource, funnel, MIN_SAMPLE, monthlyActivity, pct, statusCounts, summarize } from "@/lib/analytics";
import { STATUS_META } from "@/lib/constants";
import { pageContext } from "@/lib/page-context";
import { StatCard } from "@/components/dashboard/stat-card";
import { loadAnalyticsData } from "@/services/analytics";
import { BarChart3 } from "lucide-react";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const { supabase } = await pageContext();
  const { apps, history } = await loadAnalyticsData(supabase);
  const summary = summarize(apps, history);
  const enough = summary.submitted >= MIN_SAMPLE;
  const counts = statusCounts(apps);
  const steps = funnel(apps, history);
  const sources = bySource(apps, history);
  const activity = monthlyActivity(apps, history, 6);
  const speed = avgDaysToInterview(history);
  const need = `Needs ${MIN_SAMPLE}+ submitted applications`;

  if (apps.length === 0) {
    return (
      <PageContainer>
        <PageHeader title="Analytics" description="Conversion and response rates from your own applications." />
        <Card><EmptyState icon={<BarChart3 />} title="No data yet" description="Charts and rates are calculated from your applications. Add a few to get started." /></Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader title="Analytics" description="Conversion and response rates, calculated from your own applications." />

      <section aria-label="Key rates" className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Submitted" value={summary.submitted} hint={`${summary.total} tracked in total`} />
        <StatCard label="Response rate" value={enough ? pct(summary.responseRate) : "—"} hint={enough ? "Moved past “applied” or rejected" : need} />
        <StatCard label="Interview rate" value={enough ? pct(summary.interviewRate) : "—"} hint={enough ? "Reached an interview" : need} />
        <StatCard label="Offer rate" value={enough ? pct(summary.offerRate) : "—"} hint={enough ? "Reached an offer" : need} />
      </section>

      <div className="mt-gutter grid gap-gutter lg:grid-cols-3">
        <Card className="p-space-lg lg:col-span-2">
          <CardHeader title="Monthly activity" description="Applications submitted and interviews reached" action={<ChartLegend />} />
          <div className="mt-space-md"><ActivityChart data={activity} /></div>
        </Card>
        <Card className="p-space-lg">
          <CardHeader title="Current stages" />
          <div className="mt-space-md"><StatusDistribution counts={counts} /></div>
        </Card>
      </div>

      <div className="mt-gutter grid gap-gutter lg:grid-cols-2">
        <Card className="p-space-lg">
          <CardHeader title="Conversion funnel" description="Share of submitted applications that reached each stage" />
          {!enough ? (
            <p className="mt-space-md font-body-sm text-body-sm text-on-surface-variant">{need} before conversion is meaningful.</p>
          ) : (
            <ol className="mt-space-md flex flex-col gap-space-md">
              {steps.map((s) => (
                <li key={s.status}>
                  <div className="mb-1 flex items-baseline justify-between font-label-md text-label-md">
                    <span>{STATUS_META[s.status].label}</span>
                    <span className="font-mono-meta text-mono-meta text-on-surface-variant">
                      {s.count}{s.rateFromPrevious != null ? ` · ${pct(s.rateFromPrevious)} of previous` : ""}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-container">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((s.rateOfTotal ?? 0) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-space-md border-t border-hairline pt-space-sm font-body-sm text-body-sm text-on-surface-variant">
            {speed.days == null
              ? "Average time from applying to interview: not enough history yet."
              : `Average time from applying to interview: ${speed.days.toFixed(1)} days (${speed.sample} ${speed.sample === 1 ? "application" : "applications"}).`}
          </p>
        </Card>

        <Card className="p-space-lg">
          <CardHeader title="By source" description="Where your applications come from and how they do" />
          {sources.length === 0 ? (
            <p className="mt-space-md font-body-sm text-body-sm text-on-surface-variant">Set a source on your applications to compare channels.</p>
          ) : (
            <div className="mt-space-md overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-hairline">
                    {["Source", "Applied", "Interviews", "Offers"].map((h, i) => (
                      <th key={h} scope="col" className={`py-2 font-label-sm text-label-sm uppercase text-outline ${i ? "text-right" : ""}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sources.map((s) => (
                    <tr key={s.source} className="border-b border-hairline last:border-0">
                      <td className="py-2.5 font-body-md text-body-md text-on-surface">{s.source}</td>
                      <td className="py-2.5 text-right font-mono-meta text-mono-meta">{s.applications}</td>
                      <td className="py-2.5 text-right font-mono-meta text-mono-meta">{s.interviews}</td>
                      <td className="py-2.5 text-right font-mono-meta text-mono-meta">{s.offers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}
