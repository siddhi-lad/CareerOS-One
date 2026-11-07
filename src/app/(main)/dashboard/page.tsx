import Link from "next/link";
import { ActivityChart, ChartLegend } from "@/components/analytics/activity-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusDistribution } from "@/components/dashboard/status-distribution";
import { UpcomingEvents, UpcomingReminders } from "@/components/dashboard/upcoming-list";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MIN_SAMPLE, pct } from "@/lib/analytics";
import { pageContext } from "@/lib/page-context";
import { formatDate } from "@/lib/utils";
import { loadDashboard } from "@/services/dashboard";
import { Plus } from "lucide-react";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { supabase, profile, tz } = await pageContext();
  const d = await loadDashboard(supabase);
  const first = profile?.full_name?.split(" ")[0];
  const enough = d.summary.submitted >= MIN_SAMPLE;

  return (
    <PageContainer>
      <PageHeader
        title={first ? `Welcome back, ${first}` : "Dashboard"}
        description="Where your search stands today."
        actions={<Button asChild variant="secondary"><Link href="/opportunities"><Plus className="size-4" aria-hidden /> Log opportunity</Link></Button>}
      />

      <section aria-label="Summary" className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Applications" value={d.summary.total} hint={`${d.summary.active} in progress`} />
        <StatCard label="Interviewing" value={d.counts.interview} hint={`${d.upcoming.filter((e) => e.event_type === "interview").length} upcoming`} />
        <StatCard label="Offers" value={d.counts.offer} />
        <StatCard
          label="Response rate"
          value={enough ? pct(d.summary.responseRate) : "—"}
          hint={enough ? `Of ${d.summary.submitted} submitted` : `Shown after ${MIN_SAMPLE} submitted applications`}
        />
      </section>

      <div className="mt-gutter grid gap-gutter lg:grid-cols-3">
        <Card className="p-space-lg lg:col-span-2">
          <CardHeader title="Activity" description="Applications submitted and interviews reached, last 6 months" action={<ChartLegend />} />
          <div className="mt-space-md">
            {d.summary.submitted === 0 ? (
              <EmptyState title="No activity yet" description="Your monthly chart appears once you've added applications." />
            ) : (
              <ActivityChart data={d.activity} />
            )}
          </div>
        </Card>
        <Card className="p-space-lg">
          <CardHeader title="Stages" description="Where your applications are now" />
          <div className="mt-space-md"><StatusDistribution counts={d.counts} /></div>
        </Card>
      </div>

      <div className="mt-gutter grid gap-gutter lg:grid-cols-2">
        <Card className="p-space-lg">
          <CardHeader title="Upcoming" description="Interviews, deadlines and follow-ups" action={<Link href="/calendar" className="font-label-md text-label-md text-status-indigo hover:underline">Calendar</Link>} />
          <div className="mt-space-md"><UpcomingEvents events={d.upcoming} timeZone={tz} /></div>
        </Card>
        <Card className="p-space-lg">
          <CardHeader title="Reminders" description="Open follow-ups, soonest first" action={<Link href="/calendar" className="font-label-md text-label-md text-status-indigo hover:underline">Manage</Link>} />
          <div className="mt-space-md"><UpcomingReminders reminders={d.reminders} timeZone={tz} /></div>
        </Card>
      </div>

      <Card className="mt-gutter">
        <div className="p-space-lg pb-space-sm">
          <CardHeader title="Recent applications" action={<Link href="/applications" className="font-label-md text-label-md text-status-indigo hover:underline">View all</Link>} />
        </div>
        {d.recent.length === 0 ? (
          <EmptyState
            title="No applications yet"
            description="Add your first application, or convert a saved opportunity."
            action={<Button asChild variant="primary"><Link href="/applications">Go to applications</Link></Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-y border-hairline">
                  {["Company & role", "Status", "Applied"].map((h) => (
                    <th key={h} scope="col" className="px-space-lg py-space-sm font-label-sm text-label-sm uppercase text-outline">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.recent.map((a) => (
                  <tr key={a.id} className="border-b border-hairline last:border-0 hover:bg-surface-container-low">
                    <td className="px-space-lg py-3">
                      <Link href={`/applications/${a.id}`} className="block">
                        <span className="block font-body-md text-body-md font-semibold text-primary">{a.company?.name}</span>
                        <span className="block font-body-sm text-body-sm text-on-surface-variant">{a.role}</span>
                      </Link>
                    </td>
                    <td className="px-space-lg py-3"><StatusBadge status={a.status} /></td>
                    <td className="px-space-lg py-3 font-mono-meta text-mono-meta text-on-surface-variant">{formatDate(a.applied_on)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </PageContainer>
  );
}
