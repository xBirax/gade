-- Stabilize GADE booking for Vercel/Supabase production deploy.

create extension if not exists "btree_gist";

alter table public.appointments
  add column if not exists reminder_sent_at timestamptz,
  add column if not exists calendar_sync_status text not null default 'pending',
  add column if not exists calendar_sync_error text;

alter table public.appointments
  drop constraint if exists appointments_calendar_sync_status_check;

alter table public.appointments
  add constraint appointments_calendar_sync_status_check
  check (calendar_sync_status in ('pending', 'synced', 'failed', 'skipped'));

alter table public.appointments
  drop constraint if exists appointments_no_overlap;

alter table public.appointments
  add constraint appointments_no_overlap
  exclude using gist (
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('pending', 'confirmed'));

create table if not exists public.admin_settings (
  id text primary key default 'singleton',
  google_refresh_token text,
  google_access_token text,
  google_connected_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_settings_singleton_check check (id = 'singleton')
);

drop trigger if exists trg_admin_settings_updated_at on public.admin_settings;
create trigger trg_admin_settings_updated_at
  before update on public.admin_settings
  for each row execute function public.set_updated_at();

alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.business_hours enable row level security;
alter table public.blocked_slots enable row level security;
alter table public.admin_settings enable row level security;
alter table public.users enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.client_subscriptions enable row level security;
alter table public.subscription_usage enable row level security;
alter table public.subscription_payments enable row level security;
alter table public.webhook_events enable row level security;

drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services"
  on public.services
  for select
  using (active = true);

drop policy if exists "Public can read active business hours" on public.business_hours;
create policy "Public can read active business hours"
  on public.business_hours
  for select
  using (active = true);

drop policy if exists "Public can read active subscription plans" on public.subscription_plans;
create policy "Public can read active subscription plans"
  on public.subscription_plans
  for select
  using (active = true);
