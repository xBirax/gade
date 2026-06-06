// Endpoint que seta o cookie de demo (só funciona em demo mode).
import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/services";
import { DEMO_ADMIN_COOKIE } from "@/lib/admin-auth";
import { isProductionRuntime } from "@/lib/env";

export async function POST() {
  if (isProductionRuntime()) {
    return NextResponse.json(
      { error: "Demo login bloqueado em producao" },
      { status: 403 }
    );
  }

  if (!isDemoMode()) {
    return NextResponse.json(
      { error: "Demo login só funciona em modo demo (sem Supabase configurado)" },
      { status: 403 }
    );
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(DEMO_ADMIN_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 24h
  });
  return res;
}
