// POST /api/admin/google/disconnect
// Limpa os tokens do Google Calendar (desconecta).

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { clearGoogleTokens } from "@/lib/google-token";

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  await clearGoogleTokens();
  return NextResponse.redirect(new URL("/admin/configuracoes?google=disconnected", req.url));
}
