import { Header, type HeaderReminder } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { TimezoneSync } from "@/components/layout/timezone-sync";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";
import { resolvePreferences } from "@/lib/validations/profile";
import { countSavedOpportunities } from "@/services/opportunities";
import { getProfile } from "@/services/profile";
import { listReminders } from "@/services/reminders";
import { requireUser } from "@/services/session";

/** Authenticated shell. One sidebar + header for every route, so navigation never shifts between pages. */
export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const supabase = await createClient();
  const [profile, saved, reminders] = await Promise.all([
    getProfile(user.id),
    countSavedOpportunities(supabase),
    listReminders(supabase, { limit: 5 }),
  ]);

  const prefs = resolvePreferences(profile?.preferences);
  const tz = profile?.timezone ?? "UTC";
  const now = Date.now();
  const alerts = prefs.reminder_alerts;
  const headerReminders: HeaderReminder[] = reminders.map((r) => ({
    id: r.id,
    title: r.title,
    label: formatDateTime(r.due_at, tz),
    overdue: alerts && Date.parse(r.due_at) < now,
  }));
  const counts = {
    savedOpportunities: saved,
    dueToday: alerts ? reminders.filter((r) => Date.parse(r.due_at) <= now + 86_400_000).length : 0,
  };

  return (
    <div className="min-h-dvh">
      <Sidebar counts={counts} name={profile?.full_name ?? ""} email={user.email} />
      <div className="lg:pl-64">
        <Header counts={counts} reminders={headerReminders} defaultCurrency={prefs.default_currency} name={profile?.full_name ?? ""} email={user.email} />
        <main id="main">{children}</main>
      </div>
      <TimezoneSync current={tz} />
    </div>
  );
}
