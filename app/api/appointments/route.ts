import { addMinutes } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_BUSINESS_HOURS } from "@/lib/demo-data";
import { hasSupabaseConfig, isProductionRuntime, isVipEnabled } from "@/lib/env";
import {
  bookingConfirmationTemplate,
  newBookingOwnerTemplate,
} from "@/lib/email-templates";
import { createEvent } from "@/lib/google-calendar";
import { getStoredGoogleTokens } from "@/lib/google-token";
import {
  createAppointment,
  getActiveServices,
  getBusinessHours,
  getBusyRangesForDate,
  updateAppointmentGoogleSync,
} from "@/lib/services";
import { computeAvailableSlots } from "@/lib/slots";
import { sendEmail } from "@/lib/resend";
import { getClientSession } from "@/lib/client-auth";
import {
  checkVipFairUse,
  getSubscriptionByUserId,
  recordVipUsage,
} from "@/lib/subscription-store";

const bodySchema = z.object({
  serviceId: z.string().min(1),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  clientName: z.string().min(2),
  clientPhone: z.string().min(8),
  clientEmail: z.string().email().or(z.literal("")).nullable().optional(),
});

export async function POST(req: NextRequest) {
  if (isProductionRuntime() && !hasSupabaseConfig()) {
    return NextResponse.json(
      { error: "Supabase configuration missing" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalido" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados invalidos" },
      { status: 400 }
    );
  }

  const { serviceId, startsAt, endsAt, clientName, clientPhone, clientEmail } =
    parsed.data;
  const cleanEmail = clientEmail && clientEmail !== "" ? clientEmail : null;

  let isVip = false;
  let vipUserId: string | null = null;

  if (isVipEnabled()) {
    const clientSession = await getClientSession();
    if (clientSession) {
      const sub = await getSubscriptionByUserId(clientSession.id);
      if (sub && sub.status === "authorized") {
        const fair = await checkVipFairUse(clientSession.id, startsAt.slice(0, 10));
        if (!fair.allowed) {
          return NextResponse.json(
            {
              error:
                "Limite diario do VIP atingido. Volte amanha ou agende como avulso.",
            },
            { status: 429 }
          );
        }
        isVip = true;
        vipUserId = clientSession.id;
      }
    }
  }

  const services = await getActiveServices();
  const service = services.find((s) => s.id === serviceId);
  if (!service) {
    return NextResponse.json({ error: "Servico nao encontrado" }, { status: 404 });
  }

  const startDate = new Date(startsAt);
  const dateISO = startDate.toISOString().slice(0, 10);
  const hours = (await getBusinessHours()) as Array<{
    day_of_week: number;
    open_time: string;
    close_time: string;
    active: boolean;
  }>;
  const businessHours = hours.length > 0 ? hours : DEMO_BUSINESS_HOURS;
  const dayMid = new Date(dateISO + "T12:00:00Z");
  const startOfDay = new Date(dayMid);
  startOfDay.setUTCHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);
  const busyTimes = await getBusyRangesForDate(dateISO, startOfDay, endOfDay);

  const expectedEnd = addMinutes(startDate, service.duration_minutes);
  if (expectedEnd.toISOString() !== new Date(endsAt).toISOString()) {
    return NextResponse.json(
      { error: "Horario nao corresponde a duracao do servico" },
      { status: 400 }
    );
  }

  const slotCheck = computeAvailableSlots({
    date: dateISO,
    service: { duration_minutes: service.duration_minutes },
    businessHours: businessHours as any,
    busyTimes,
  });

  if (slotCheck.closed || !slotCheck.slots.some((s) => s.start === startsAt)) {
    return NextResponse.json(
      { error: "Esse horario nao esta mais disponivel" },
      { status: 409 }
    );
  }

  const result = await createAppointment({
    serviceId,
    clientName,
    clientPhone,
    clientEmail: cleanEmail,
    startsAt,
    endsAt,
    isVip,
    vipUserId,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: "Nao foi possivel criar o agendamento", detail: result.error },
      { status: 500 }
    );
  }

  let googleEventId: string | null = null;
  try {
    const stored = await getStoredGoogleTokens();
    const refreshToken = stored.refreshToken ?? process.env.GOOGLE_REFRESH_TOKEN;
    if (refreshToken) {
      const gcalEvent = await createEvent(
        {
          summary: `${service.name} - ${clientName}`,
          description: `Telefone: ${clientPhone}${
            cleanEmail ? ` | Email: ${cleanEmail}` : ""
          }`,
          start: startsAt,
          end: endsAt,
          attendeeEmails: cleanEmail ? [cleanEmail] : undefined,
        },
        refreshToken
      );
      googleEventId = gcalEvent.id ?? null;
      if (googleEventId && !result.isDemo) {
        await updateAppointmentGoogleSync(result.appointment.id, {
          status: "synced",
          googleEventId,
        });
      }
    } else if (!result.isDemo) {
      await updateAppointmentGoogleSync(result.appointment.id, {
        status: "skipped",
        error: "Google Calendar refresh token not configured.",
      });
    }
  } catch (err) {
    console.error("[appointments] google calendar error:", err);
    if (!result.isDemo) {
      await updateAppointmentGoogleSync(result.appointment.id, {
        status: "failed",
        error: err instanceof Error ? err.message : "unknown",
      });
    }
  }

  try {
    if (!result.isDemo && process.env.RESEND_API_KEY) {
      const baseUrl = process.env.NEXTAUTH_URL ?? new URL(req.url).origin;
      const ownerEmail = process.env.BARBEARIA_EMAIL_DONO;
      const address = process.env.BARBEARIA_ENDERECO ?? "Endereco a confirmar";
      const cancelUrl = `${baseUrl}/api/appointments/cancel?token=${result.appointment.cancel_token}`;

      if (cleanEmail) {
        const tpl = bookingConfirmationTemplate({
          clientName,
          serviceName: service.name,
          startsAt,
          priceCents: service.price_cents,
          cancelUrl,
          gcalUrl: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
            service.name + " - GADE Barbearia"
          )}&dates=${startsAt.replace(/[-:]|\.\d{3}/g, "")}/${endsAt.replace(
            /[-:]|\.\d{3}/g,
            ""
          )}`,
          address,
        });
        await sendEmail({
          to: cleanEmail,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
      }

      if (ownerEmail) {
        const tpl = newBookingOwnerTemplate({
          clientName,
          clientPhone,
          clientEmail: cleanEmail,
          serviceName: service.name,
          startsAt,
          adminUrl: `${baseUrl}/admin/agendamentos`,
        });
        await sendEmail({
          to: ownerEmail,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
      }
    }
  } catch (err) {
    console.error("[appointments] email error:", err);
  }

  if (isVipEnabled() && isVip && vipUserId) {
    const sub = await getSubscriptionByUserId(vipUserId);
    if (sub) {
      await recordVipUsage({
        subscriptionId: sub.id,
        appointmentId: result.appointment.id,
        serviceId,
      });
    }
  }

  return NextResponse.json({
    appointment: { ...result.appointment, google_event_id: googleEventId },
    isDemo: result.isDemo,
  });
}
