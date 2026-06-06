// Lê/insere dados de admin no Supabase, com fallback demo.
//
// Em modo demo, mantém tudo em memória no processo (variável global).
// Em produção, lê/escreve no Supabase via service role.

import { isProductionRuntime } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/services";
import { DEMO_SERVICES, DEMO_BUSINESS_HOURS } from "@/lib/demo-data";
import type { Service, BusinessHour, BlockedSlot, Appointment } from "@/lib/types";

function fallbackOrThrow<T>(fallback: T, err?: unknown): T {
  if (isProductionRuntime()) {
    throw err instanceof Error ? err : new Error("Supabase admin operation failed.");
  }
  return fallback;
}

// ---------------- Demo in-memory store ----------------
// (reset toda vez que o dev server reinicia — ok pra preview)

type DemoStore = {
  services: Service[];
  businessHours: BusinessHour[];
  blockedSlots: BlockedSlot[];
  appointments: Appointment[];
  nextServiceOrder: number;
};

declare global {
  // eslint-disable-next-line no-var
  var __gadeDemoStore: DemoStore | undefined;
}

function getStore(): DemoStore {
  if (!globalThis.__gadeDemoStore) {
    globalThis.__gadeDemoStore = {
      services: [...DEMO_SERVICES],
      businessHours: [...DEMO_BUSINESS_HOURS],
      blockedSlots: [],
      appointments: [],
      nextServiceOrder: 6,
    };
  }
  return globalThis.__gadeDemoStore;
}

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------------- Services ----------------

export async function listServices(): Promise<Service[]> {
  if (isDemoMode()) return getStore().services;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });
    if (error || !data) return fallbackOrThrow(getStore().services, error);
    return data as Service[];
  } catch (err) {
    return fallbackOrThrow(getStore().services, err);
  }
}

export async function createService(input: {
  name: string;
  description: string | null;
  duration_minutes: number;
  price_cents: number;
  display_order?: number;
}): Promise<Service> {
  const service: Service = {
    id: newId("svc"),
    name: input.name,
    description: input.description,
    duration_minutes: input.duration_minutes,
    price_cents: input.price_cents,
    active: true,
    display_order: input.display_order ?? getStore().nextServiceOrder++,
    created_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    getStore().services.push(service);
    return service;
  }
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("services")
      .insert(service)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message ?? "insert_failed");
    return data as Service;
  } catch (err) {
    if (isProductionRuntime()) throw err;
    getStore().services.push(service);
    return service;
  }
}

export async function updateService(
  id: string,
  patch: Partial<Pick<Service, "name" | "description" | "duration_minutes" | "price_cents" | "active" | "display_order">>
): Promise<Service | null> {
  if (isDemoMode()) {
    const s = getStore().services.find((x) => x.id === id);
    if (!s) return null;
    Object.assign(s, patch);
    return s;
  }
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("services")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) return fallbackOrThrow(null, error);
    return data as Service;
  } catch (err) {
    return fallbackOrThrow(null, err);
  }
}

// ---------------- Business hours ----------------

export async function getBusinessHoursAdmin(): Promise<BusinessHour[]> {
  if (isDemoMode()) return getStore().businessHours;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("business_hours")
      .select("*")
      .order("day_of_week", { ascending: true });
    if (error || !data) return fallbackOrThrow(getStore().businessHours, error);
    return data as BusinessHour[];
  } catch (err) {
    return fallbackOrThrow(getStore().businessHours, err);
  }
}

export async function updateBusinessHour(
  dayOfWeek: number,
  patch: { open_time: string; close_time: string; active: boolean }
): Promise<BusinessHour | null> {
  if (isDemoMode()) {
    let h = getStore().businessHours.find((x) => x.day_of_week === dayOfWeek);
    if (!h) {
      h = {
        id: newId("bh"),
        day_of_week: dayOfWeek,
        open_time: patch.open_time,
        close_time: patch.close_time,
        active: patch.active,
      };
      getStore().businessHours.push(h);
    } else {
      h.open_time = patch.open_time;
      h.close_time = patch.close_time;
      h.active = patch.active;
    }
    return h;
  }
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("business_hours")
      .upsert({ day_of_week: dayOfWeek, ...patch }, { onConflict: "day_of_week" })
      .select("*")
      .single();
    if (error || !data) return fallbackOrThrow(null, error);
    return data as BusinessHour;
  } catch (err) {
    return fallbackOrThrow(null, err);
  }
}

// ---------------- Blocked slots ----------------

export async function listBlockedSlots(): Promise<BlockedSlot[]> {
  if (isDemoMode()) return getStore().blockedSlots;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("blocked_slots")
      .select("*")
      .order("starts_at", { ascending: true });
    if (error || !data) return fallbackOrThrow([], error);
    return data as BlockedSlot[];
  } catch (err) {
    return fallbackOrThrow([], err);
  }
}

export async function createBlockedSlot(input: {
  starts_at: string;
  ends_at: string;
  reason: string | null;
}): Promise<BlockedSlot> {
  const slot: BlockedSlot = {
    id: newId("blk"),
    starts_at: input.starts_at,
    ends_at: input.ends_at,
    reason: input.reason,
    created_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    getStore().blockedSlots.push(slot);
    return slot;
  }
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("blocked_slots")
      .insert(slot)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message ?? "insert_failed");
    return data as BlockedSlot;
  } catch (err) {
    if (isProductionRuntime()) throw err;
    getStore().blockedSlots.push(slot);
    return slot;
  }
}

export async function deleteBlockedSlot(id: string): Promise<boolean> {
  if (isDemoMode()) {
    const i = getStore().blockedSlots.findIndex((x) => x.id === id);
    if (i >= 0) {
      getStore().blockedSlots.splice(i, 1);
      return true;
    }
    return false;
  }
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("blocked_slots").delete().eq("id", id);
    if (error) return fallbackOrThrow(false, error);
    return true;
  } catch (err) {
    return fallbackOrThrow(false, err);
  }
}

// ---------------- Appointments ----------------

export async function listAppointmentsAdmin(opts?: {
  from?: string;
  to?: string;
  status?: string;
  limit?: number;
}): Promise<Appointment[]> {
  if (isDemoMode()) {
    let arr = [...getStore().appointments];
    if (opts?.status) arr = arr.filter((a) => a.status === opts.status);
    if (opts?.from) arr = arr.filter((a) => a.starts_at >= opts.from!);
    if (opts?.to) arr = arr.filter((a) => a.starts_at <= opts.to!);
    arr.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    if (opts?.limit) arr = arr.slice(0, opts.limit);
    return arr;
  }
  try {
    const supabase = createAdminClient();
    let q = supabase.from("appointments").select("*").order("starts_at", { ascending: true });
    if (opts?.status) q = q.eq("status", opts.status);
    if (opts?.from) q = q.gte("starts_at", opts.from);
    if (opts?.to) q = q.lte("starts_at", opts.to);
    if (opts?.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    if (error || !data) return fallbackOrThrow([], error);
    return data as Appointment[];
  } catch (err) {
    return fallbackOrThrow([], err);
  }
}

export async function updateAppointmentStatus(
  id: string,
  status: Appointment["status"]
): Promise<Appointment | null> {
  if (isDemoMode()) {
    const a = getStore().appointments.find((x) => x.id === id);
    if (!a) return null;
    a.status = status;
    a.updated_at = new Date().toISOString();
    return a;
  }
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("appointments")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) return fallbackOrThrow(null, error);
    return data as Appointment;
  } catch (err) {
    return fallbackOrThrow(null, err);
  }
}

// ---------------- Stats ----------------

export async function getAdminStats() {
  const [appointments, services] = await Promise.all([
    listAppointmentsAdmin(),
    listServices(),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date();
  const sevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const todayAppts = appointments.filter((a) => a.starts_at.startsWith(today));
  const upcoming = appointments.filter(
    (a) => a.starts_at > now.toISOString() && a.starts_at <= sevenDays && a.status !== "cancelled"
  );
  const completedToday = todayAppts.filter((a) => a.status === "done");
  const revenueToday = completedToday.reduce((sum, a) => {
    const s = services.find((sv) => sv.id === a.service_id);
    return sum + (s?.price_cents ?? 0);
  }, 0);
  return {
    todayCount: todayAppts.length,
    upcomingCount: upcoming.length,
    revenueTodayCents: revenueToday,
    totalCount: appointments.length,
  };
}
