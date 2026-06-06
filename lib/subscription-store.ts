// Helpers de assinatura VIP (store + verificação de fair use).

import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/services";
import type {
  ClientSubscription,
  SubscriptionPlan,
  SubscriptionUsage,
} from "@/lib/types";

declare global {
  // eslint-disable-next-line no-var
  var __gadeSubs: {
    plans: SubscriptionPlan[];
    subscriptions: ClientSubscription[];
    usage: SubscriptionUsage[];
  } | undefined;
}

function getStore() {
  if (!globalThis.__gadeSubs) {
    globalThis.__gadeSubs = { plans: [], subscriptions: [], usage: [] };
    // Seed inicial: 1 plano VIP
    globalThis.__gadeSubs.plans.push({
      id: "plan-vip-1",
      name: "VIP Ilimitado",
      description: "Corte, barba, sobrancelha e pezinho ilimitados (1 por dia)",
      price_cents: 15000,
      billing_period: "monthly",
      includes_all_services: true,
      fair_use_limit_per_day: 1,
      active: true,
      mercado_pago_plan_id: null,
      created_at: new Date().toISOString(),
    });
  }
  return globalThis.__gadeSubs;
}

// ---- Plans ----

export async function getActivePlans(): Promise<SubscriptionPlan[]> {
  if (isDemoMode()) return getStore().plans.filter((p) => p.active);
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("active", true);
    if (error || !data) return [];
    return data as SubscriptionPlan[];
  } catch {
    return [];
  }
}

export async function getPlanById(id: string): Promise<SubscriptionPlan | null> {
  if (isDemoMode()) return getStore().plans.find((p) => p.id === id) ?? null;
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data as SubscriptionPlan | null;
  } catch {
    return null;
  }
}

// ---- Subscriptions ----

export async function createSubscriptionRecord(input: {
  userId: string;
  planId: string;
  mercadoPagoSubscriptionId: string | null;
  mercadoPagoPayerId: string | null;
  status: ClientSubscription["status"];
  paymentMethod?: ClientSubscription["payment_method"] | null;
}): Promise<ClientSubscription> {
  const now = new Date().toISOString();
  const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const sub: ClientSubscription = {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    user_id: input.userId,
    plan_id: input.planId,
    status: input.status,
    mercado_pago_subscription_id: input.mercadoPagoSubscriptionId,
    mercado_pago_payer_id: input.mercadoPagoPayerId,
    current_period_start: now,
    current_period_end: periodEnd,
    next_billing_date: periodEnd,
    payment_method: input.paymentMethod ?? null,
    card_brand: null,
    card_last_four: null,
    started_at: now,
    cancelled_at: null,
    cancel_reason: null,
    created_at: now,
    updated_at: now,
  };
  if (isDemoMode()) {
    getStore().subscriptions.push(sub);
    return sub;
  }
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("client_subscriptions")
      .insert(sub)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message ?? "insert_failed");
    return data as ClientSubscription;
  } catch {
    getStore().subscriptions.push(sub);
    return sub;
  }
}

export async function updateSubscriptionRecord(
  id: string,
  patch: Partial<ClientSubscription>
): Promise<ClientSubscription | null> {
  if (isDemoMode()) {
    const s = getStore().subscriptions.find((x) => x.id === id);
    if (!s) return null;
    Object.assign(s, patch, { updated_at: new Date().toISOString() });
    return s;
  }
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("client_subscriptions")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) return null;
    return data as ClientSubscription;
  } catch {
    return null;
  }
}

export async function getSubscriptionByUserId(userId: string): Promise<ClientSubscription | null> {
  if (isDemoMode()) {
    return getStore().subscriptions.find((s) => s.user_id === userId) ?? null;
  }
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("client_subscriptions")
      .select("*")
      .eq("user_id", userId)
      .in("status", ["pending", "authorized", "past_due"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return data as ClientSubscription | null;
  } catch {
    return null;
  }
}

export async function getSubscriptionByMpId(mpId: string): Promise<ClientSubscription | null> {
  if (isDemoMode()) {
    return getStore().subscriptions.find((s) => s.mercado_pago_subscription_id === mpId) ?? null;
  }
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("client_subscriptions")
      .select("*")
      .eq("mercado_pago_subscription_id", mpId)
      .maybeSingle();
    return data as ClientSubscription | null;
  } catch {
    return null;
  }
}

export async function listAllSubscriptions(): Promise<ClientSubscription[]> {
  if (isDemoMode()) {
    return [...getStore().subscriptions].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("client_subscriptions")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as ClientSubscription[]) ?? [];
  } catch {
    return [];
  }
}

// ---- Fair use ----

/** Retorna true se o cliente pode agendar nesse dia (fair use). */
export async function checkVipFairUse(
  userId: string,
  dateISO: string
): Promise<{ allowed: boolean; reason?: "no_subscription" | "inactive" | "limit_reached" }> {
  const sub = await getSubscriptionByUserId(userId);
  if (!sub) return { allowed: false, reason: "no_subscription" };
  if (!["authorized", "past_due"].includes(sub.status)) {
    return { allowed: false, reason: "inactive" };
  }
  const plan = await getPlanById(sub.plan_id);
  if (!plan) return { allowed: false, reason: "no_subscription" };
  // Conta uso no dia
  const startOfDay = new Date(`${dateISO}T00:00:00-03:00`);
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  if (isDemoMode()) {
    const used = getStore().usage.filter(
      (u) =>
        u.subscription_id === sub.id &&
        new Date(u.used_at) >= startOfDay &&
        new Date(u.used_at) < endOfDay
    );
    if (used.length >= plan.fair_use_limit_per_day) {
      return { allowed: false, reason: "limit_reached" };
    }
    return { allowed: true };
  }
  try {
    const supabase = createClient();
    const { count } = await supabase
      .from("subscription_usage")
      .select("*", { count: "exact", head: true })
      .eq("subscription_id", sub.id)
      .gte("used_at", startOfDay.toISOString())
      .lt("used_at", endOfDay.toISOString());
    if ((count ?? 0) >= plan.fair_use_limit_per_day) {
      return { allowed: false, reason: "limit_reached" };
    }
    return { allowed: true };
  } catch {
    return { allowed: true }; // em erro, deixa passar
  }
}

export async function recordVipUsage(input: {
  subscriptionId: string;
  appointmentId: string;
  serviceId: string;
}): Promise<void> {
  const usage: SubscriptionUsage = {
    id: `use-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    subscription_id: input.subscriptionId,
    appointment_id: input.appointmentId,
    service_id: input.serviceId,
    used_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    getStore().usage.push(usage);
    return;
  }
  try {
    const admin = createAdminClient();
    await admin.from("subscription_usage").insert(usage);
  } catch {
    // ignore
  }
}

export async function getUsageThisMonth(subscriptionId: string): Promise<SubscriptionUsage[]> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  if (isDemoMode()) {
    return getStore().usage.filter(
      (u) => u.subscription_id === subscriptionId && u.used_at >= startOfMonth
    );
  }
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("subscription_usage")
      .select("*")
      .eq("subscription_id", subscriptionId)
      .gte("used_at", startOfMonth);
    return (data as SubscriptionUsage[]) ?? [];
  } catch {
    return [];
  }
}

// ---- Stats para admin ----

export async function getVipStats() {
  const subs = await listAllSubscriptions();
  const active = subs.filter((s) => s.status === "authorized");
  const mrrCents = active.reduce((sum, s) => {
    const plan = getStore().plans.find((p) => p.id === s.plan_id);
    return sum + (plan?.price_cents ?? 0);
  }, 0);
  // Churn últimos 30 dias
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const cancelled = subs.filter(
    (s) => s.status === "cancelled" && s.cancelled_at && s.cancelled_at >= thirtyDaysAgo
  );
  return {
    activeCount: active.length,
    mrrCents,
    churnCount30d: cancelled.length,
    totalCount: subs.length,
  };
}
