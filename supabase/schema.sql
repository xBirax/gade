-- =====================================================================
-- GADE Barbearia — Schema do banco (Supabase / PostgreSQL)
-- =====================================================================
-- Rode este script uma vez no SQL Editor do Supabase (ou via CLI).
-- RLS está DESABILITADO por enquanto. Vamos ligar nas próximas tracks
-- quando começarmos a separar permissões de admin, cliente e público.
-- =====================================================================

-- Extensões necessárias
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- =====================================================================
-- SERVIÇOS
-- =====================================================================
create table if not exists public.services (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  duration_minutes int not null check (duration_minutes > 0),
  price_cents int not null check (price_cents >= 0),
  active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- AGENDAMENTOS
-- =====================================================================
create table if not exists public.appointments (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid not null references public.services(id) on delete restrict,
  client_name text not null,
  client_phone text not null,
  client_email text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'done', 'cancelled', 'no_show')
  ),
  is_vip boolean not null default false,
  vip_user_id uuid,
  google_event_id text,
  cancel_token uuid not null default gen_random_uuid(),
  notes text,
  reminder_sent_at timestamptz,
  calendar_sync_status text not null default 'pending' check (
    calendar_sync_status in ('pending', 'synced', 'failed', 'skipped')
  ),
  calendar_sync_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_time_check check (ends_at > starts_at),
  constraint appointments_no_overlap exclude using gist (
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('pending', 'confirmed'))
);

create index if not exists appointments_starts_at_idx on public.appointments (starts_at);
create index if not exists appointments_user_id_idx on public.appointments (vip_user_id);
create index if not exists appointments_status_idx on public.appointments (status);
create index if not exists appointments_service_idx on public.appointments (service_id);

-- =====================================================================
-- HORÁRIO DE FUNCIONAMENTO
-- day_of_week: 0 = domingo, 1 = segunda, ... 6 = sábado
-- =====================================================================
create table if not exists public.business_hours (
  id uuid primary key default uuid_generate_v4(),
  day_of_week int not null unique check (day_of_week between 0 and 6),
  open_time time not null,
  close_time time not null,
  active boolean not null default true,
  constraint business_hours_time_check check (close_time > open_time)
);

-- =====================================================================
-- SLOTS BLOQUEADOS (almoço, férias, folga, etc.)
-- =====================================================================
create table if not exists public.blocked_slots (
  id uuid primary key default uuid_generate_v4(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text,
  created_at timestamptz not null default now(),
  constraint blocked_slots_time_check check (ends_at > starts_at)
);

create index if not exists blocked_slots_starts_at_idx on public.blocked_slots (starts_at);

-- =====================================================================
-- CONFIGURACOES ADMIN
-- =====================================================================
create table if not exists public.admin_settings (
  id text primary key default 'singleton',
  google_refresh_token text,
  google_access_token text,
  google_connected_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_settings_singleton_check check (id = 'singleton')
);

create table if not exists public.site_settings (
  id text primary key default 'singleton',
  content jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton_check check (id = 'singleton')
);

insert into public.site_settings (id, content)
values ('singleton', '{}'::jsonb)
on conflict (id) do nothing;

-- =====================================================================
-- USERS (clientes que criam conta, ligados a auth.users)
-- =====================================================================
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text unique not null,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- PLANOS DE ASSINATURA
-- =====================================================================
create table if not exists public.subscription_plans (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  price_cents int not null check (price_cents >= 0),
  billing_period text not null default 'monthly' check (
    billing_period in ('monthly', 'yearly')
  ),
  includes_all_services boolean not null default true,
  fair_use_limit_per_day int not null default 1 check (fair_use_limit_per_day > 0),
  active boolean not null default true,
  mercado_pago_plan_id text,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- ASSINATURAS DOS CLIENTES
-- =====================================================================
create table if not exists public.client_subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id) on delete restrict,
  status text not null check (
    status in ('pending', 'authorized', 'paused', 'cancelled', 'past_due')
  ),
  mercado_pago_subscription_id text unique,
  mercado_pago_payer_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  next_billing_date timestamptz,
  payment_method text check (
    payment_method in ('credit_card', 'pix') or payment_method is null
  ),
  card_brand text,
  card_last_four text,
  started_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists client_subscriptions_user_id_idx on public.client_subscriptions (user_id);
create index if not exists client_subscriptions_status_idx on public.client_subscriptions (status);

-- =====================================================================
-- USO DA ASSINATURA (rastreabilidade, fair use, relatórios)
-- =====================================================================
create table if not exists public.subscription_usage (
  id uuid primary key default uuid_generate_v4(),
  subscription_id uuid not null references public.client_subscriptions(id) on delete cascade,
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  used_at timestamptz not null default now(),
  -- Impede contagem duplicada do mesmo appointment
  constraint subscription_usage_appointment_unique unique (appointment_id)
);

create index if not exists subscription_usage_sub_idx on public.subscription_usage (subscription_id);
create index if not exists subscription_usage_used_at_idx on public.subscription_usage (used_at);

-- =====================================================================
-- PAGAMENTOS RECEBIDOS (renovações mensais)
-- =====================================================================
create table if not exists public.subscription_payments (
  id uuid primary key default uuid_generate_v4(),
  subscription_id uuid not null references public.client_subscriptions(id) on delete cascade,
  mercado_pago_payment_id text unique,
  amount_cents int not null check (amount_cents >= 0),
  status text check (
    status in ('approved', 'rejected', 'pending', 'refunded', 'cancelled') or status is null
  ),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists subscription_payments_sub_idx on public.subscription_payments (subscription_id);

-- =====================================================================
-- IDEMPOTÊNCIA DE WEBHOOKS
-- event_id vem do provider (Mercado Pago, etc.) — UNIQUE impede
-- processamento duplicado do mesmo evento.
-- =====================================================================
create table if not exists public.webhook_events (
  id uuid primary key default uuid_generate_v4(),
  source text not null,                 -- 'mercadopago' | 'google_calendar' | ...
  event_id text not null,               -- id do evento no provider
  payload jsonb not null,
  processed_at timestamptz not null default now(),
  constraint webhook_events_source_event_unique unique (source, event_id)
);

create index if not exists webhook_events_source_idx on public.webhook_events (source);

-- =====================================================================
-- TRIGGER: atualiza updated_at automaticamente
-- =====================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at
  before update on public.appointments
  for each row execute function public.set_updated_at();

drop trigger if exists trg_client_subscriptions_updated_at on public.client_subscriptions;
create trigger trg_client_subscriptions_updated_at
  before update on public.client_subscriptions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_admin_settings_updated_at on public.admin_settings;
create trigger trg_admin_settings_updated_at
  before update on public.admin_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- =====================================================================
-- RLS desabilitado (vamos ligar nas próximas tracks)
-- =====================================================================

alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.business_hours enable row level security;
alter table public.blocked_slots enable row level security;
alter table public.admin_settings enable row level security;
alter table public.site_settings enable row level security;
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

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings
  for select
  using (id = 'singleton');

drop policy if exists "Public can read active subscription plans" on public.subscription_plans;
create policy "Public can read active subscription plans"
  on public.subscription_plans
  for select
  using (active = true);

-- =====================================================================
-- FIM DO SCHEMA
-- =====================================================================
