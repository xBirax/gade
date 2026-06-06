// Logout admin. Limpa cookie de demo OU chama signOut do NextAuth.
import { NextResponse } from "next/server";
import { DEMO_ADMIN_COOKIE } from "@/lib/admin-auth";
import { signOut } from "@/lib/auth";

export async function POST(req: Request) {
  const isForm = req.headers.get("content-type")?.includes("form");
  if (isForm) {
    // Form submit: redireciona de volta pro login
    const res = NextResponse.redirect(new URL("/admin/login", req.url));
    res.cookies.delete(DEMO_ADMIN_COOKIE);
    return res;
  }
  // API: tenta signOut
  try {
    await signOut({ redirect: false });
  } catch {
    // ignora
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(DEMO_ADMIN_COOKIE);
  return res;
}
