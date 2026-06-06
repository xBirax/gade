// GET /api/appointments/cancel?token=xxx
// Cancela um agendamento via token (recebido no email).

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/services";
import { deleteEvent } from "@/lib/google-calendar";
import { getStoredGoogleTokens } from "@/lib/google-token";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/?cancel=invalid", req.url));
  }

  if (isDemoMode()) {
    // Em demo, não tem como cancelar de verdade — redireciona pra home
    return NextResponse.redirect(new URL("/?cancel=demo_unavailable", req.url));
  }

  try {
    const admin = createAdminClient();
    const { data: appt, error } = await admin
      .from("appointments")
      .select("*")
      .eq("cancel_token", token)
      .maybeSingle();
    if (error || !appt) {
      return NextResponse.redirect(new URL("/?cancel=not_found", req.url));
    }
    if (appt.status === "cancelled") {
      return NextResponse.redirect(new URL("/?cancel=already", req.url));
    }
    // Cancela
    await admin
      .from("appointments")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", appt.id);
    // Deleta evento do Google Calendar
    if (appt.google_event_id) {
      try {
        const stored = await getStoredGoogleTokens();
        const refreshToken = stored.refreshToken ?? process.env.GOOGLE_REFRESH_TOKEN;
        if (refreshToken) {
          await deleteEvent(appt.google_event_id, refreshToken);
        }
      } catch {
        // ignore
      }
    }
    return NextResponse.redirect(new URL("/?cancel=ok", req.url));
  } catch (err) {
    console.error("[cancel appointment]", err);
    return NextResponse.redirect(new URL("/?cancel=error", req.url));
  }
}
