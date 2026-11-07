import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ApplicationActions } from "@/components/applications/application-actions";
import { ApplicationTimeline } from "@/components/applications/application-timeline";
import { NoteComposer } from "@/components/applications/note-composer";
import { AddEventButton } from "@/components/calendar/add-event-button";
import { RemindersPanel } from "@/components/calendar/reminders-panel";
import { DocumentManager } from "@/components/documents/document-manager";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { EMPLOYMENT_TYPES } from "@/lib/constants";
import { pageContext } from "@/lib/page-context";
import { formatDate, formatSalary } from "@/lib/utils";
import { getApplication } from "@/services/applications";
import { listDocuments } from "@/services/documents";
import { listApplicationEvents } from "@/services/events";
import { listReminders } from "@/services/reminders";

export const metadata = { title: "Application" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { supabase, user, tz, prefs } = await pageContext();
  const app = await getApplication(supabase, id); // RLS: other users' ids resolve to null
  if (!app) notFound();

  const [events, documents, reminders] = await Promise.all([
    listApplicationEvents(supabase, id),
    listDocuments(supabase, id),
    listReminders(supabase, { limit: 50 }).then((r) => r.filter((x) => x.application_id === id)),
  ]);
  const options = [{ id: app.id, label: `${app.company?.name} — ${app.role}` }];
  const salary = formatSalary(app.salary_min, app.salary_max, app.salary_currency);
  const type = EMPLOYMENT_TYPES.find((t) => t.value === app.employment_type)?.label;

  const details: [string, React.ReactNode][] = [
    ["Status", <StatusBadge key="s" status={app.status} />],
    ["Date applied", formatDate(app.applied_on)],
    ["Salary", salary ?? "—"],
    ["Location", app.location ?? "—"],
    ["Employment type", type ?? "—"],
    ["Source", app.source ?? "—"],
    ["Job post", app.job_url ? (
      <a key="u" href={app.job_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-status-indigo hover:underline">
        Open link <ExternalLink className="size-3.5" aria-hidden />
      </a>
    ) : "—"],
  ];

  return (
    <PageContainer>
      <Link href="/applications" className="mb-space-md inline-flex items-center gap-1 font-label-md text-label-md text-on-surface-variant hover:text-on-surface">
        <ArrowLeft className="size-4" aria-hidden /> Applications
      </Link>
      <PageHeader title={app.role} description={app.company?.name} actions={<ApplicationActions application={app} defaultCurrency={prefs.default_currency} />} />

      <div className="grid gap-gutter lg:grid-cols-3">
        <div className="flex flex-col gap-gutter lg:col-span-2">
          <Card className="p-space-lg">
            <CardHeader title="Details" />
            <dl className="mt-space-md grid gap-x-space-lg gap-y-space-md sm:grid-cols-2">
              {details.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-body-sm text-body-sm text-on-surface-variant">{k}</dt>
                  <dd className="mt-0.5 font-body-md text-body-md text-on-surface">{v}</dd>
                </div>
              ))}
            </dl>
            {app.notes && (
              <div className="mt-space-md border-t border-hairline pt-space-md">
                <h3 className="font-body-sm text-body-sm text-on-surface-variant">Notes</h3>
                <p className="mt-1 whitespace-pre-wrap font-body-md text-body-md text-on-surface">{app.notes}</p>
              </div>
            )}
          </Card>

          <Card className="p-space-lg">
            <CardHeader title="History" description="Stage changes, notes and scheduled events" action={<AddEventButton applicationId={app.id} applications={options} />} />
            <div className="mt-space-md flex flex-col gap-space-lg">
              <NoteComposer applicationId={app.id} />
              <ApplicationTimeline events={events} timeZone={tz} />
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-gutter">
          <Card className="p-space-lg">
            <CardHeader title="Reminders" />
            <div className="mt-space-md"><RemindersPanel reminders={reminders} applications={options} applicationId={app.id} timeZone={tz} /></div>
          </Card>
          <Card className="p-space-lg">
            <CardHeader title="Documents" description="Resume, cover letter and other files" />
            <div className="mt-space-md"><DocumentManager userId={user.id} documents={documents} applicationId={app.id} defaultKind="resume" /></div>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
