-- Site Studio: conteudo e aparencia editaveis pelo admin.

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

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings
  for select
  using (id = 'singleton');
