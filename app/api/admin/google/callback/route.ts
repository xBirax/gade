// GET /api/admin/google/callback
// Recebe o code do Google, troca por tokens, salva o refresh_token.

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { google } from "googleapis";
import { storeGoogleTokens } from "@/lib/google-token";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  const code = req.nextUrl.searchParams.get("code");
  const error = req.nextUrl.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/admin/configuracoes?google=error&reason=${encodeURIComponent(error)}`, req.url)
    );
  }

  if (!code) {
    return NextResponse.json({ error: "code ausente" }, { status: 400 });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!;
  const baseUrl = process.env.NEXTAUTH_URL ?? new URL(req.url).origin;
  const oauth2 = new google.auth.OAuth2(
    clientId,
    clientSecret,
    `${baseUrl}/api/admin/google/callback`
  );

  try {
    const { tokens } = await oauth2.getToken(code);
    if (!tokens.refresh_token) {
      return NextResponse.redirect(
        new URL("/admin/configuracoes?google=error&reason=no_refresh_token", req.url)
      );
    }
    await storeGoogleTokens({
      refreshToken: tokens.refresh_token,
      accessToken: tokens.access_token ?? undefined,
    });
    return NextResponse.redirect(new URL("/admin/configuracoes?google=connected", req.url));
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    return NextResponse.redirect(
      new URL(`/admin/configuracoes?google=error&reason=${encodeURIComponent(msg)}`, req.url)
    );
  }
}
