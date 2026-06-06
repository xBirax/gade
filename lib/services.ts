import {
  assertSupabaseReady,
  isDemoMode as getIsDemoMode,
  isProductionRuntime,
} from "@/lib/env";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Service } from "@/lib/types";
import { DEMO_SERVICES } from "./demo-data";

export async function getActiveServices(): Promise<Service[]> {
  if (isDemoMode()) return DEMO_SERVICES;
  assertSupabaseReady();

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("active", true)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      if (isProductionRuntime()) {
        throw new Error(error?.message ?? "Nenhum serviço ativo encontrado.");
      }
      return DEMO_SERVICES;
    }
    return data as Service[];
  } catch (err) {
    if (isProductionRuntime()) throw err;
    return DEMO_SERVICES;
  }
}

export async function getServiceById(id: string): Promise<Service | null> {
  if (isDemoMode()) {
    return DEMO_SERVICES.find((s) => s.id === id) ?? null;
  }
  assertSupabaseReady();

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("id", id)
      .eq("active", true)
      .maybeSingle();

    if (error || !data) {
      if (isProductionRuntime() && error) throw new Error(error.message);
      return null;
    }
    return data as Service;
  } catch (err) {
    if (isProductionRuntime()) throw err;
    return null;
  }
}

export async function getBusinessHours() {
  if (isDemoMode()) return [];
  assertSupabaseReady();

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("business_hours")
      .select("*")
      .order("day_of_week", { ascending: true });

    if (error || !data) {
      if (isProductionRuntime() && error) throw new Error(error.message);
      return [];
    }
    return data;
  } catch (err) {
    if (isProductionRuntime()) throw err;
    return [];
  }
}

export async function getBusyRangesForDate(
  _dateISO: string,
  startOfDay: Date,
  endOfDay: Date
) {
  if (isDemoMode()) return [];
  assertSupabaseReady();

  try {
    const supabase = createAdminClient();
    const [appointmentsRes, blockedRes] = await Promise.all([
      supabase
        .from("appointments")
        .select("id, starts_at, ends_at, status")
        .gte("starts_at", startOfDay.toISOString())
        .lt("starts_at", endOfDay.toISOString())
        .in("status", ["pending", "confirmed"]),
      supabase
        .from("blocked_slots")
        .select("id, starts_at, ends_at, reason")
        .gte("starts_at", startOfDay.toISOString())
        .lt("starts_at", endOfDay.toISOString()),
    ]);

    if (appointmentsRes.error) throw new Error(appointmentsRes.error.message);
    if (blockedRes.error) throw new Error(blockedRes.error.message);

    const appts = (appointmentsRes.data ?? []).map((a) => ({
      start: a.starts_at as string,
      end: a.ends_at as string,
      source: "appointment" as const,
    }));
    const blocks = (blockedRes.data ?? []).map((b) => ({
      start: b.starts_at as string,
      end: b.ends_at as string,
      source: "blocked" as const,
    }));
    return [...appts, ...blocks];
  } catch (err) {
    if (isProductionRuntime()) throw err;
    return [];
  }
}

export async function createAppointment(input: {
  serviceId: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  startsAt: string;
  endsAt: string;
  isVip: boolean;
  vipUserId: string | null;
}) {
  if (isDemoMode()) {
    const fake = {
      id: `demo-${Date.now()}`,
      service_id: input.serviceId,
      client_name: input.clientName,
      client_phone: input.clientPhone,
      client_email: input.clientEmail,
      starts_at: input.startsAt,
      ends_at: input.endsAt,
      status: "confirmed" as const,
      is_vip: input.isVip,
      vip_user_id: input.vipUserId,
      google_event_id: null,
      cancel_token: `demo-${Math.random().toString(36).slice(2, 12)}`,
      notes: null,
      reminder_sent_at: null,
      calendar_sync_status: "skipped",
      calendar_sync_error: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { ok: true as const, appointment: fake, isDemo: true };
  }

  assertSupabaseReady();

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("appointments")
      .insert({
        service_id: input.serviceId,
        client_name: input.clientName,
        client_phone: input.clientPhone,
        client_email: input.clientEmail,
        starts_at: input.startsAt,
        ends_at: input.endsAt,
        status: "confirmed",
        is_vip: input.isVip,
        vip_user_id: input.vipUserId,
        calendar_sync_status: "pending",
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "insert_failed");
    }
    return { ok: true as const, appointment: data, isDemo: false };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "unknown",
      isDemo: false,
    };
  }
}

export async function updateAppointmentGoogleSync(
  appointmentId: string,
  input: {
    status: "pending" | "synced" | "failed" | "skipped";
    googleEventId?: string | null;
    error?: string | null;
  }
): Promise<void> {
  if (isDemoMode()) return;
  assertSupabaseReady();

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("appointments")
      .update({
        google_event_id: input.googleEventId ?? null,
        calendar_sync_status: input.status,
        calendar_sync_error: input.error ? input.error.slice(0, 500) : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", appointmentId);

    if (error) throw new Error(error.message);
  } catch (err) {
    if (isProductionRuntime()) throw err;
  }
}

export function isDemoMode(): boolean {
  return getIsDemoMode();
}
