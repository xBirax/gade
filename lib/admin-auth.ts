// Helper de auth do admin. Decide se tá logado via NextAuth, ou em
// demo mode (sem Supabase/Google configurados) aceita um cookie de demo.
//
// Por que não usar Supabase Auth aqui? Porque o admin usa Google OAuth
// direto (escopos de Google Calendar), e o cliente VIP usa Supabase
// Auth. Mantemos os dois separados.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { isDemoMode } from "./services";

export const DEMO_ADMIN_COOKIE = "gade_demo_admin";

export type AdminSession = {
  email: string;
  name?: string | null;
  picture?: string | null;
  isDemo: boolean;
};

export async function getAdminSession(): Promise<AdminSession | null> {
  // 1. Tenta NextAuth primeiro
  try {
    const session = await auth();
    if (session?.user?.email) {
      return {
        email: session.user.email,
        name: session.user.name,
        picture: session.user.image,
        isDemo: false,
      };
    }
  } catch {
    // Auth não configurado, cai pro demo
  }

  // 2. Em demo mode, aceita cookie de demo
  if (isDemoMode()) {
    const cookieStore = cookies();
    const demo = cookieStore.get(DEMO_ADMIN_COOKIE)?.value;
    if (demo === "1") {
      return {
        email: "demo@gadebarbearia.local",
        name: "Dono (Demo)",
        picture: null,
        isDemo: true,
      };
    }
  }

  return null;
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
