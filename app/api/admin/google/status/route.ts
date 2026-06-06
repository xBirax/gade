// GET /api/admin/google/status
// Retorna se o Google Calendar está conectado e info básica.

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getStoredGoogleTokens } from "@/lib/google-token";
import { getFreeBusy } from "@/lib/google-calendar";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const tokens = await getStoredGoogleTokens();
  const connected = !!tokens.refreshToken;

  if (!connected) {
    return NextResponse.json({
      connected: false,
      refreshToken: null,
      accessToken: null,
      connectedAt: null,
    });
  }

  // Tenta uma chamada real pra confirmar que ainda funciona
  let live = false;
  let nextEventTitle: string | null = null;
  try {
    const now = new Date();
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const res = await getFreeBusy(
      now.toISOString(),
      weekLater.toISOString(),
      tokens.accessToken ?? undefined
    );
    live = Array.isArray(res.busy);
  } catch {
    live = false;
  }

  return NextResponse.json({
    connected: true,
    live,
    connectedAt: tokens.connectedAt,
    nextEventTitle, // TODO: implementar listagem de próximos eventos se útil
  });
}
