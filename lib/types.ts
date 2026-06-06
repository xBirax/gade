// =====================================================================
// GADE Barbearia — Tipos TypeScript
// =====================================================================
// Espelham 1:1 as tabelas em supabase/schema.sql.
// Para usar com Supabase, importe Database de "@/lib/supabase/types"
// (gerado via `supabase gen types typescript`).
// Aqui ficam os tipos "narrativos" para uso no app.
// =====================================================================

// ---- Serviços ---------------------------------------------------------

export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price_cents: number;
  active: boolean;
  display_order: number;
  created_at: string; // ISO 8601 timestamptz
}

// ---- Agendamentos -----------------------------------------------------

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "done"
  | "cancelled"
  | "no_show";

export type CalendarSyncStatus = "pending" | "synced" | "failed" | "skipped";

export interface Appointment {
  id: string;
  service_id: string;
  client_name: string;
  client_phone: string;
  client_email: string | null;
  starts_at: string; // ISO 8601 timestamptz
  ends_at: string;
  status: AppointmentStatus;
  is_vip: boolean;
  vip_user_id: string | null;
  google_event_id: string | null;
  cancel_token: string;
  notes: string | null;
  reminder_sent_at: string | null;
  calendar_sync_status: CalendarSyncStatus;
  calendar_sync_error: string | null;
  created_at: string;
  updated_at: string;
}

// Helper usado em listas/calendários (com join de service)
export interface AppointmentWithService extends Appointment {
  service: Pick<Service, "id" | "name" | "duration_minutes" | "price_cents">;
}

// ---- Horário de funcionamento ----------------------------------------

export interface BusinessHour {
  id: string;
  day_of_week: number; // 0 = domingo, 6 = sábado
  open_time: string; // "HH:mm:ss"
  close_time: string; // "HH:mm:ss"
  active: boolean;
}

// ---- Slots bloqueados -------------------------------------------------

export interface BlockedSlot {
  id: string;
  starts_at: string;
  ends_at: string;
  reason: string | null;
  created_at: string;
}

// ---- Usuários (clientes logados / VIP) --------------------------------

export interface User {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  created_at: string;
}

// ---- Planos de assinatura --------------------------------------------

export type BillingPeriod = "monthly" | "yearly";

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string | null;
  price_cents: number;
  billing_period: BillingPeriod;
  includes_all_services: boolean;
  fair_use_limit_per_day: number;
  active: boolean;
  mercado_pago_plan_id: string | null;
  created_at: string;
}

// ---- Assinaturas dos clientes -----------------------------------------

export type SubscriptionStatus =
  | "pending"
  | "authorized"
  | "paused"
  | "cancelled"
  | "past_due";

export type PaymentMethod = "credit_card" | "pix";

export interface ClientSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  mercado_pago_subscription_id: string | null;
  mercado_pago_payer_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  next_billing_date: string | null;
  payment_method: PaymentMethod | null;
  card_brand: string | null;
  card_last_four: string | null;
  started_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
}

// Helper com join de plan + user
export interface ClientSubscriptionWithPlan extends ClientSubscription {
  plan: SubscriptionPlan;
  user: User;
}

// ---- Uso da assinatura ------------------------------------------------

export interface SubscriptionUsage {
  id: string;
  subscription_id: string;
  appointment_id: string;
  service_id: string;
  used_at: string;
}

// ---- Pagamentos da assinatura -----------------------------------------

export type PaymentStatus =
  | "approved"
  | "rejected"
  | "pending"
  | "refunded"
  | "cancelled";

export interface SubscriptionPayment {
  id: string;
  subscription_id: string;
  mercado_pago_payment_id: string | null;
  amount_cents: number;
  status: PaymentStatus | null;
  paid_at: string | null;
  created_at: string;
}

// ---- Webhook events (idempotência) ------------------------------------

export type WebhookSource = "mercadopago" | "google_calendar" | "other";

export interface WebhookEvent {
  id: string;
  source: WebhookSource;
  event_id: string;
  payload: Record<string, unknown>;
  processed_at: string;
}

// ---- Helpers de slot ---------------------------------------------------

export interface BusyRange {
  start: string; // ISO
  end: string; // ISO
  source: "appointment" | "blocked" | "google_calendar";
}

export interface AvailableSlot {
  start: string; // ISO
  end: string; // ISO
  label: string; // "09:00"
}

// ---- Google Calendar --------------------------------------------------

export interface GoogleCalendarEvent {
  id: string | null;
  summary: string;
  description?: string;
  start: string; // ISO
  end: string; // ISO
  attendees?: { email: string }[];
}
