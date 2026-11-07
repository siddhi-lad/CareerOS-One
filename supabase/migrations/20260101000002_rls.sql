-- Row Level Security: every user-owned table is locked to its owner.
-- `(select auth.uid())` is wrapped so Postgres evaluates it once per statement.
-- Insert/update policies also verify that any referenced parent row (company,
-- application, opportunity) belongs to the same user, so rows can't be attached
-- to someone else's records by guessing a UUID.

alter table public.profiles           enable row level security;
alter table public.companies          enable row level security;
alter table public.opportunities      enable row level security;
alter table public.applications       enable row level security;
alter table public.application_events enable row level security;
alter table public.reminders          enable row level security;
alter table public.documents          enable row level security;

-- profiles (id == auth user id)
create policy "profiles_select_own" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles_insert_own" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- companies
create policy "companies_select_own" on public.companies for select to authenticated
  using (user_id = (select auth.uid()));
create policy "companies_insert_own" on public.companies for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "companies_update_own" on public.companies for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "companies_delete_own" on public.companies for delete to authenticated
  using (user_id = (select auth.uid()));

-- opportunities
create policy "opportunities_select_own" on public.opportunities for select to authenticated
  using (user_id = (select auth.uid()));
create policy "opportunities_insert_own" on public.opportunities for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.companies c where c.id = company_id and c.user_id = (select auth.uid()))
  );
create policy "opportunities_update_own" on public.opportunities for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.companies c where c.id = company_id and c.user_id = (select auth.uid()))
  );
create policy "opportunities_delete_own" on public.opportunities for delete to authenticated
  using (user_id = (select auth.uid()));

-- applications
create policy "applications_select_own" on public.applications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "applications_insert_own" on public.applications for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.companies c where c.id = company_id and c.user_id = (select auth.uid()))
    and (opportunity_id is null or exists
         (select 1 from public.opportunities o where o.id = opportunity_id and o.user_id = (select auth.uid())))
  );
create policy "applications_update_own" on public.applications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.companies c where c.id = company_id and c.user_id = (select auth.uid()))
    and (opportunity_id is null or exists
         (select 1 from public.opportunities o where o.id = opportunity_id and o.user_id = (select auth.uid())))
  );
create policy "applications_delete_own" on public.applications for delete to authenticated
  using (user_id = (select auth.uid()));

-- application_events
create policy "events_select_own" on public.application_events for select to authenticated
  using (user_id = (select auth.uid()));
create policy "events_insert_own" on public.application_events for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (application_id is null or exists
         (select 1 from public.applications a where a.id = application_id and a.user_id = (select auth.uid())))
  );
create policy "events_update_own" on public.application_events for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (application_id is null or exists
         (select 1 from public.applications a where a.id = application_id and a.user_id = (select auth.uid())))
  );
create policy "events_delete_own" on public.application_events for delete to authenticated
  using (user_id = (select auth.uid()));

-- reminders
create policy "reminders_select_own" on public.reminders for select to authenticated
  using (user_id = (select auth.uid()));
create policy "reminders_insert_own" on public.reminders for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (application_id is null or exists
         (select 1 from public.applications a where a.id = application_id and a.user_id = (select auth.uid())))
  );
create policy "reminders_update_own" on public.reminders for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (application_id is null or exists
         (select 1 from public.applications a where a.id = application_id and a.user_id = (select auth.uid())))
  );
create policy "reminders_delete_own" on public.reminders for delete to authenticated
  using (user_id = (select auth.uid()));

-- documents
create policy "documents_select_own" on public.documents for select to authenticated
  using (user_id = (select auth.uid()));
create policy "documents_insert_own" on public.documents for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (application_id is null or exists
         (select 1 from public.applications a where a.id = application_id and a.user_id = (select auth.uid())))
  );
create policy "documents_update_own" on public.documents for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "documents_delete_own" on public.documents for delete to authenticated
  using (user_id = (select auth.uid()));
