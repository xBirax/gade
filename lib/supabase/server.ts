// Cliente Supabase para uso SERVER-SIDE (Server Components, Route Handlers, Server Actions).
// Lê os cookies da request para manter a sessão do usuário logado.
import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient as createRawClient } from "@supabase/supabase-js";

export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Em Server Components o set pode falhar (read-only). Ignorar
            // e deixar o middleware atualizar os cookies no próximo request.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // ver comentário acima
          }
        },
      },
    }
  );
}

// Cliente admin (service role) — IGNORA RLS. Usar APENAS em código
// server-side confiável (webhooks, jobs admin, etc.). Nunca importar em
// componentes que rodem no client.
export function createAdminClient() {
  return createRawClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
