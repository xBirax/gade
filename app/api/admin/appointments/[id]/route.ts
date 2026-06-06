// PATCH /api/admin/appointments/[id] — atualiza status
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { updateAppointmentStatus, listAppointmentsAdmin } from "@/lib/admin-data";
import { deleteEvent } from "@/lib/google-calendar";
import { getStoredGoogleTokens } from "@/lib/google-token";

const bodySchema = z.object({
  status: z.enum(["pending", "confirmed", "done", "cancelled", "no_show"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const updated = await updateAppointmentStatus(params.id, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }

  // Se cancelou e tinha evento no Google, tenta deletar (best effort)
  if (parsed.data.status === "cancelled" && updated.google_event_id) {
    try {
      const stored = await getStoredGoogleTokens();
      const refreshToken = stored.refreshToken ?? process.env.GOOGLE_REFRESH_TOKEN;
      if (refreshToken) {
        await deleteEvent(updated.google_event_id, refreshToken);
      }
    } catch (err) {
      console.error("[admin appointments] google delete error:", err);
    }
  }

  return NextResponse.json({ appointment: updated });
}
