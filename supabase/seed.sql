-- =====================================================================
-- GADE Barbearia — Seed inicial
-- =====================================================================
-- Roda DEPOIS do schema.sql. Limpa e popula as tabelas de catálogo.
-- Idempotente: pode rodar várias vezes durante o desenvolvimento.
-- =====================================================================

-- Limpa dados de catálogo
truncate table public.subscription_usage restart identity cascade;
truncate table public.subscription_payments restart identity cascade;
truncate table public.client_subscriptions restart identity cascade;
truncate table public.subscription_plans restart identity cascade;
truncate table public.appointments restart identity cascade;
truncate table public.blocked_slots restart identity cascade;
truncate table public.business_hours restart identity cascade;
truncate table public.services restart identity cascade;
truncate table public.webhook_events restart identity cascade;

-- =====================================================================
-- SERVIÇOS padrão
-- =====================================================================
insert into public.services (name, description, duration_minutes, price_cents, display_order) values
  ('Corte Masculino', 'Corte tradicional com tesoura e máquina, do jeito que você gosta.', 30, 5000, 1),
  ('Barba', 'Barba feita com toalha quente, navalha e creme.', 30, 3500, 2),
  ('Corte + Barba', 'Pacote completo: corte masculino + barba.', 60, 7500, 3),
  ('Sobrancelha', 'Design de sobrancelha masculina com pinça e navalha.', 15, 2000, 4),
  ('Pezinho', 'Acabamento e contorno do corte.', 15, 1500, 5);

-- =====================================================================
-- HORÁRIO DE FUNCIONAMENTO
-- =====================================================================
-- 0 = domingo (fechado), 1-5 = seg-sex 09:00-19:00, 6 = sábado 09:00-14:00
insert into public.business_hours (day_of_week, open_time, close_time, active) values
  (0, '00:00:00', '00:00:00', false), -- domingo fechado
  (1, '09:00:00', '19:00:00', true),
  (2, '09:00:00', '19:00:00', true),
  (3, '09:00:00', '19:00:00', true),
  (4, '09:00:00', '19:00:00', true),
  (5, '09:00:00', '19:00:00', true),
  (6, '09:00:00', '14:00:00', true);

-- =====================================================================
-- PLANO VIP (único no MVP)
-- =====================================================================
insert into public.subscription_plans (
  name, description, price_cents, billing_period,
  includes_all_services, fair_use_limit_per_day, active
) values (
  'VIP Ilimitado',
  'Serviços ilimitados na GADE Barbearia por um valor fixo mensal. Fair use: 1 serviço por dia. Sem fidelidade, cancele quando quiser.',
  15000,
  'monthly',
  true,
  1,
  true
);

-- =====================================================================
-- FIM DO SEED
-- =====================================================================
