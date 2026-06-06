// Helpers de autenticação do cliente VIP (Supabase Auth).
// Diferente do admin (que usa NextAuth/Google), o cliente usa
// email+senha via Supabase Auth.

import { createClient as createServerClient, createAdminClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/services";

export type ClientUser = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
};

declare global {
  // eslint-disable-next-line no-var
  var __gadeDemoClient: ClientUser | null | undefined;
}

function getDemoStore(): { current: ClientUser | null } {
  if (globalThis.__gadeDemoClient === undefined) {
    globalThis.__gadeDemoClient = null;
  }
  return { get current() { return globalThis.__gadeDemoClient ?? null; }, set current(v: ClientUser | null) { globalThis.__gadeDemoClient = v; } } as any;
}

const DEMO_CLIENT_COOKIE = "gade_demo_client_user";

/** Tenta autenticar com email/senha. Em demo mode, simula. */
export async function signInClient(email: string, password: string): Promise<ClientUser | { error: string }> {
  if (isDemoMode()) {
    if (!email || password.length < 4) return { error: "Email ou senha inválidos" };
    const u: ClientUser = {
      id: `demo-user-${Date.now()}`,
      email,
      full_name: email.split("@")[0] || "Cliente",
      phone: "",
    };
    const store = (globalThis as any).__gadeDemoClient;
    (globalThis as any).__gadeDemoClient = u;
    const res = await cookies();
    res.set(DEMO_CLIENT_COOKIE, u.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return u;
  }
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { error: error?.message ?? "Falha no login" };
    }
    // Pega dados extras (full_name, phone) da nossa tabela users
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("users")
      .select("full_name, phone")
      .eq("id", data.user.id)
      .single();
    return {
      id: data.user.id,
      email: data.user.email ?? email,
      full_name: profile?.full_name ?? data.user.user_metadata?.full_name ?? "",
      phone: profile?.phone ?? data.user.user_metadata?.phone ?? "",
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erro de login" };
  }
}

/** Cria conta nova (Supabase Auth + insere na tabela users). */
export async function signUpClient(input: {
  email: string;
  password: string;
  full_name: string;
  phone: string;
}): Promise<ClientUser | { error: string }> {
  if (isDemoMode()) {
    if (!input.email || input.password.length < 4) return { error: "Dados inválidos" };
    const u: ClientUser = {
      id: `demo-user-${Date.now()}`,
      email: input.email,
      full_name: input.full_name,
      phone: input.phone,
    };
    (globalThis as any).__gadeDemoClient = u;
    const res = await cookies();
    res.set(DEMO_CLIENT_COOKIE, u.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return u;
  }
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: { data: { full_name: input.full_name, phone: input.phone } },
    });
    if (error || !data.user) {
      return { error: error?.message ?? "Falha no cadastro" };
    }
    // Insere perfil na nossa tabela
    const admin = createAdminClient();
    await admin.from("users").upsert({
      id: data.user.id,
      email: input.email,
      full_name: input.full_name,
      phone: input.phone,
    });
    return {
      id: data.user.id,
      email: input.email,
      full_name: input.full_name,
      phone: input.phone,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erro no cadastro" };
  }
}

/** Retorna o cliente logado (via Supabase Auth) ou null. */
export async function getClientSession(): Promise<ClientUser | null> {
  // 1. Demo mode
  if (isDemoMode()) {
    const cookieStore = cookies();
    if (cookieStore.get(DEMO_CLIENT_COOKIE)?.value) {
      return (globalThis as any).__gadeDemoClient as ClientUser | null;
    }
    return null;
  }
  // 2. Supabase
  try {
    const supabase = createServerClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("users")
      .select("full_name, phone")
      .eq("id", data.user.id)
      .single();
    return {
      id: data.user.id,
      email: data.user.email ?? "",
      full_name: profile?.full_name ?? data.user.user_metadata?.full_name ?? "",
      phone: profile?.phone ?? data.user.user_metadata?.phone ?? "",
    };
  } catch {
    return null;
  }
}

/** Helper: redireciona pra /login se não tiver sessão. */
export async function requireClient(): Promise<ClientUser> {
  const s = await getClientSession();
  if (!s) redirect("/login?next=/minha-conta");
  return s;
}

export async function signOutClient(): Promise<void> {
  if (isDemoMode()) {
    (globalThis as any).__gadeDemoClient = null;
    const cookieStore = cookies();
    cookieStore.delete(DEMO_CLIENT_COOKIE);
    return;
  }
  try {
    const supabase = createServerClient();
    await supabase.auth.signOut();
  } catch {
    // ignora
  }
}
