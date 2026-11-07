import { addDays, endOfMonth, endOfWeek, format, isValid, parse, startOfMonth, startOfWeek, subDays } from "date-fns";
import { CalendarView, type CalendarMode } from "@/components/calendar/calendar-view";
import { RemindersPanel } from "@/components/calendar/reminders-panel";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { pageContext } from "@/lib/page-context";
import { listApplications } from "@/services/applications";
import { listScheduledEvents } from "@/services/events";
import { listReminders } from "@/services/reminders";

export const metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ view?: string; date?: string }> }) {
  const sp = await searchParams;
  const { supabase, tz } = await pageContext();
  const mode: CalendarMode = sp.view === "week" || sp.view === "agenda" ? sp.view : "month";
  const parsed = sp.date ? parse(sp.date, "yyyy-MM-dd", new Date()) : new Date();
  const anchor = isValid(parsed) ? parsed : new Date();

  // Fetch a padded window: events are bucketed into days in the *browser's* timezone, which can differ from the server's.
  const [from, to] =
    mode === "month" ? [subDays(startOfWeek(startOfMonth(anchor)), 1), addDays(endOfWeek(endOfMonth(anchor)), 2)]
    : mode === "week" ? [subDays(startOfWeek(anchor), 1), addDays(endOfWeek(anchor), 2)]
    : [subDays(anchor, 1), addDays(anchor, 31)];

  const [events, reminders, apps] = await Promise.all([
    listScheduledEvents(supabase, from.toISOString(), to.toISOString()),
    listReminders(supabase, { limit: 50 }),
    listApplications(supabase, {}),
  ]);
  const options = apps.map((a) => ({ id: a.id, label: `${a.company?.name} — ${a.role}` }));

  return (
    <PageContainer>
      <PageHeader title="Calendar" description="Interviews, deadlines and follow-ups for your applications." />
      <div className="grid gap-gutter xl:grid-cols-[1fr_320px]">
        <CalendarView mode={mode} anchor={format(anchor, "yyyy-MM-dd")} events={events} applications={options} />
        <Card className="h-fit p-space-lg">
          <CardHeader title="Reminders" description="Tick them off as you go" />
          <div className="mt-space-md"><RemindersPanel reminders={reminders} applications={options} timeZone={tz} /></div>
        </Card>
      </div>
    </PageContainer>
  );
}
