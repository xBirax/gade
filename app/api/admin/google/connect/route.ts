// GET /api/admin/google/connect
// Inicia o fluxo OAuth2 do Google Calendar.
// Gera URL de autorização com scopes de Calendar + offline access.

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { google } from "googleapis";

const SCOPES = [
  "https://www.googleapis.com/auth/calendar",
  "https://www.googleapis.com/auth/calendar.events",
];

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const baseUrl = process.env.NEXTAUTH_URL ?? new URL(req.url).origin;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET não configurados" },
      { status: 500 }
    );
  }

  const oauth2 = new google.auth.OAuth2(
    clientId,
    clientSecret,
    `${baseUrl}/api/admin/google/callback`
  );

  const url = oauth2.generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // garante refresh_token
    scope: SCOPES,
  });

  return NextResponse.redirect(url);
}
