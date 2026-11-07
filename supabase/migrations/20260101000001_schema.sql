-- CareerOS schema. All timestamps are timestamptz (stored in UTC).
-- Statuses and enums are validated with CHECK constraints.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  headline    text,
  location    text,
  bio         text,
  timezone    text not null default 'UTC',
  preferences jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile row automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- --------------------------------------------------------------- companies
create table public.companies (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 160),
  website    text,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index companies_user_name_key on public.companies (user_id, lower(name));
create trigger companies_updated_at before update on public.companies
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------- opportunities
create table public.opportunities (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  company_id      uuid not null references public.companies (id) on delete cascade,
  role            text not null check (char_length(btrim(role)) between 1 and 200),
  description     text,
  url             text,
  location        text,
  employment_type text check (employment_type in
                    ('full_time','part_time','contract','internship','freelance','other')),
  source          text,
  status          text not null default 'saved' check (status in ('saved','converted','archived')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index opportunities_user_status_idx  on public.opportunities (user_id, status, created_at desc);
create index opportunities_company_idx      on public.opportunities (company_id);
create trigger opportunities_updated_at before update on public.opportunities
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------ applications
create table public.applications (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  company_id      uuid not null references public.companies (id) on delete cascade,
  opportunity_id  uuid references public.opportunities (id) on delete set null,
  role            text not null check (char_length(btrim(role)) between 1 and 200),
  status          text not null default 'applied'
                    check (status in ('wishlist','applied','assessment','interview','offer','rejected')),
  applied_on      date,
  salary_min      numeric(12,2) check (salary_min is null or salary_min >= 0),
  salary_max      numeric(12,2) check (salary_max is null or salary_max >= 0),
  salary_currency text not null default 'USD' check (char_length(salary_currency) = 3),
  job_url         text,
  location        text,
  employment_type text check (employment_type in
                    ('full_time','part_time','contract','internship','freelance','other')),
  source          text,
  notes           text,
  position        double precision not null default 0,   -- ordering inside a kanban column
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint applications_salary_range check
    (salary_min is null or salary_max is null or salary_max >= salary_min)
);
create index applications_user_status_idx  on public.applications (user_id, status, position);
create index applications_user_applied_idx on public.applications (user_id, applied_on desc nulls last);
create index applications_company_idx      on public.applications (company_id);
create index applications_opportunity_idx  on public.applications (opportunity_id);
create trigger applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------ application_events
-- Dual purpose: (1) immutable-ish history of an application (status changes, notes),
-- (2) scheduled calendar items (interviews, deadlines, follow-ups) via starts_at.
create table public.application_events (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  application_id uuid references public.applications (id) on delete cascade,
  event_type     text not null check (event_type in
                   ('status_change','note','interview','assessment','deadline','follow_up','offer','other')),
  title          text not null check (char_length(btrim(title)) between 1 and 200),
  description    text,
  location       text,
  starts_at      timestamptz,
  ends_at        timestamptz,
  from_status    text,
  to_status      text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint application_events_range check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create index application_events_user_start_idx on public.application_events (user_id, starts_at)
  where starts_at is not null;
create index application_events_app_idx on public.application_events (application_id, created_at desc);
create trigger application_events_updated_at before update on public.application_events
  for each row execute function public.set_updated_at();

-- Record history automatically whenever an application is created or changes stage.
create or replace function public.log_application_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.application_events (user_id, application_id, event_type, title, to_status)
    values (new.user_id, new.id, 'status_change', 'Added as ' || new.status, new.status);
  elsif new.status is distinct from old.status then
    insert into public.application_events (user_id, application_id, event_type, title, from_status, to_status)
    values (new.user_id, new.id, 'status_change', 'Moved to ' || new.status, old.status, new.status);
  end if;
  return new;
end;
$$;

create trigger applications_status_history
  after insert or update of status on public.applications
  for each row execute function public.log_application_status();

-- --------------------------------------------------------------- reminders
create table public.reminders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  application_id uuid references public.applications (id) on delete cascade,
  title          text not null check (char_length(btrim(title)) between 1 and 200),
  notes          text,
  due_at         timestamptz not null,
  completed_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index reminders_user_due_idx on public.reminders (user_id, due_at) where completed_at is null;
create index reminders_app_idx      on public.reminders (application_id);
create trigger reminders_updated_at before update on public.reminders
  for each row execute function public.set_updated_at();

-- --------------------------------------------------------------- documents
-- Metadata only; files live in the private `documents` Storage bucket.
create table public.documents (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  application_id uuid references public.applications (id) on delete cascade,
  kind           text not null default 'other' check (kind in ('resume','cover_letter','other')),
  file_name      text not null,
  storage_path   text not null unique,
  mime_type      text,
  size_bytes     bigint check (size_bytes is null or size_bytes >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index documents_user_idx on public.documents (user_id, created_at desc);
create index documents_app_idx  on public.documents (application_id);
create trigger documents_updated_at before update on public.documents
  for each row execute function public.set_updated_at();
