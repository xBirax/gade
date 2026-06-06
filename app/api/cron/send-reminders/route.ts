import { NextRequest, NextResponse } from "next/server";
import { bookingReminderTemplate } from "@/lib/email-templates";
import { sendEmail } from "@/lib/resend";
import { createAdminClient } from "@/lib/supabase/server";
import { listServices } from "@/lib/admin-data";
import { isDemoMode } from "@/lib/services";

export async function GET(req: NextRequest) {
  const expectedSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!expectedSecret || authHeader !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const tomorrowStart = new Date(now);
  tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);
  tomorrowStart.setUTCHours(0, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrowStart);
  tomorrowEnd.setUTCDate(tomorrowEnd.getUTCDate() + 1);

  const [appointments, services] = await Promise.all([
    listReminderAppointments(tomorrowStart, tomorrowEnd),
    listServices(),
  ]);

  let sent = 0;
  let skipped = 0;
  let errors = 0;

  for (const appt of appointments) {
    if (!appt.client_email) {
      skipped++;
      continue;
    }

    const service = services.find((s) => s.id === appt.service_id);
    if (!service) {
      skipped++;
      continue;
    }

    const baseUrl = process.env.NEXTAUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "";
    const cancelUrl = appt.cancel_token
      ? `${baseUrl}/api/appointments/cancel?token=${appt.cancel_token}`
      : `${baseUrl}/`;
    const tpl = bookingReminderTemplate({
      clientName: appt.client_name,
      serviceName: service.name,
      startsAt: appt.starts_at,
      address: process.env.BARBEARIA_ENDERECO ?? "Endereco a confirmar",
      cancelUrl,
    });

    try {
      if (isDemoMode() || !process.env.RESEND_API_KEY) {
        console.log("[cron reminders] would send:", tpl.subject, "to", appt.client_email);
      } else {
        await sendEmail({
          to: appt.client_email,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
      }
      await markReminderSent(appt.id);
      sent++;
    } catch (err) {
      console.error("[cron reminders] error:", err);
      errors++;
    }
  }

  return NextResponse.json({
    ok: true,
    checked: appointments.length,
    sent,
    skipped,
    errors,
    window: {
      from: tomorrowStart.toISOString(),
      to: tomorrowEnd.toISOString(),
    },
  });
}

async function listReminderAppointments(from: Date, to: Date) {
  if (isDemoMode()) return [];

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("appointments")
    .select("*")
    .eq("status", "confirmed")
    .gte("starts_at", from.toISOString())
    .lt("starts_at", to.toISOString())
    .is("reminder_sent_at", null)
    .order("starts_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

async function markReminderSent(appointmentId: string) {
  if (isDemoMode()) return;

  const admin = createAdminClient();
  const { error } = await admin
    .from("appointments")
    .update({
      reminder_sent_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", appointmentId);

  if (error) throw new Error(error.message);
}
