// NextAuth (v5 / Auth.js) — config do admin (dono da barbearia).
// Usado em /admin/login e pra proteger todas as rotas /admin/*
// Cliente VIP usa Supabase Auth separado (lib/supabase/*).
import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

// Email do dono (env). Único admin permitido. Em produção, comparar
// o email retornado pelo Google com esta lista.
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // Scopes necessários pra ler/escrever a agenda do dono.
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events",
          access_type: "offline",
          prompt: "consent", // garante refresh_token sempre
        },
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    async signIn({ profile }) {
      const email = profile?.email?.toLowerCase();
      if (!email) return false;
      // Bloqueia qualquer conta que não esteja na lista de admins.
      if (ADMIN_EMAILS.length === 0) {
        // Em dev, libera qualquer um logado pra acelerar testes
        return process.env.NODE_ENV !== "production";
      }
      return ADMIN_EMAILS.includes(email);
    },
    async jwt({ token, account, profile }) {
      // Persiste access/refresh token e info do perfil
      if (account) {
        (token as Record<string, unknown>).accessToken = account.access_token;
        (token as Record<string, unknown>).refreshToken = account.refresh_token;
        (token as Record<string, unknown>).expiresAt = account.expires_at;
      }
      if (profile?.email) {
        token.email = profile.email;
      }
      return token;
    },
    async session({ session, token }) {
      // Disponibiliza tokens no objeto session pra uso no server
      // (cast via unknown pra satisfazer o strict mode)
      const s = session as unknown as Record<string, unknown>;
      const t = token as unknown as Record<string, unknown>;
      s.accessToken = t.accessToken;
      s.refreshToken = t.refreshToken;
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

// Helpers tipados para session/token (sem augment de módulo pra
// evitar problemas de resolução no v5 beta).
export function getAccessToken(session: unknown): string | undefined {
  return (session as { accessToken?: string } | null)?.accessToken;
}

export function getRefreshToken(session: unknown): string | undefined {
  return (session as { refreshToken?: string } | null)?.refreshToken;
}
