import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getActiveServices,
  getBusinessHours,
  getBusyRangesForDate,
} from "@/lib/services";
import { hasSupabaseConfig, isProductionRuntime } from "@/lib/env";
import { computeAvailableSlots } from "@/lib/slots";
import { DEMO_BUSINESS_HOURS } from "@/lib/demo-data";
import { getFreeBusy } from "@/lib/google-calendar";
import { getStoredGoogleTokens } from "@/lib/google-token";

const querySchema = z.object({
  serviceId: z.string().min(1, "serviceId obrigatório"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date deve ser yyyy-mm-dd"),
});

export async function GET(req: NextRequest) {
  if (isProductionRuntime() && !hasSupabaseConfig()) {
    return NextResponse.json(
      { error: "Supabase configuration missing" },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse({
    serviceId: searchParams.get("serviceId"),
    date: searchParams.get("date"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Parâmetros inválidos" },
      { status: 400 }
    );
  }

  const { serviceId, date } = parsed.data;

  // 1. Pega o serviço
  const allServices = await getActiveServices();
  const service = allServices.find((s) => s.id === serviceId);
  if (!service) {
    return NextResponse.json({ error: "Serviço não encontrado" }, { status: 404 });
  }

  // 2. Pega horário de funcionamento (do banco ou demo)
  const hours = (await getBusinessHours()) as Array<{
    day_of_week: number;
    open_time: string;
    close_time: string;
    active: boolean;
  }>;
  const businessHours = hours.length > 0 ? hours : DEMO_BUSINESS_HOURS;

  // 3. Pega busy times pra esse dia
  const dayMid = new Date(date + "T12:00:00Z");
  const startOfDay = new Date(dayMid);
  startOfDay.setUTCHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

  let busyTimes = (await getBusyRangesForDate(date, startOfDay, endOfDay)) as Array<{
    start: string;
    end: string;
    source: "appointment" | "blocked" | "google_calendar";
  }>;

  // 3b. Soma com Google Calendar freebusy (se conectado)
  try {
    const stored = await getStoredGoogleTokens();
    const refreshToken = stored.refreshToken ?? process.env.GOOGLE_REFRESH_TOKEN;
    if (refreshToken) {
      const fb = await getFreeBusy(
        startOfDay.toISOString(),
        endOfDay.toISOString(),
        refreshToken
      );
      const gcalBusy = fb.busy.map((b) => ({
        start: b.start,
        end: b.end,
        source: "google_calendar" as const,
      }));
      busyTimes = [...busyTimes, ...gcalBusy];
    }
  } catch (err) {
    console.error("[slots] google freebusy error:", err);
  }

  // Modo demo: gera alguns slots ocupados pra não parecer tudo livre
  if (process.env.NODE_ENV !== "production" && busyTimes.length === 0) {
    const demoDate = new Date(date + "T12:00:00Z");
    if (demoDate.getDay() >= 1 && demoDate.getDay() <= 5) {
      busyTimes = [
        {
          start: new Date(date + "T12:00:00Z").toISOString(),
          end: new Date(date + "T12:30:00Z").toISOString(),
          source: "appointment" as const,
        },
      ];
    }
  }

  // 4. Computa slots
  const result = computeAvailableSlots({
    date,
    service: { duration_minutes: service.duration_minutes },
    businessHours: businessHours as any,
    busyTimes,
  });

  return NextResponse.json(result);
}
