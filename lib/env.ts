export const REQUIRED_PRODUCTION_ENV = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXTAUTH_SECRET",
  "NEXTAUTH_URL",
  "NEXT_PUBLIC_APP_URL",
  "ADMIN_EMAILS",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_CALENDAR_ID",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "BARBEARIA_WHATSAPP",
  "BARBEARIA_ENDERECO",
  "BARBEARIA_EMAIL_DONO",
  "CRON_SECRET",
  "NEXT_PUBLIC_ENABLE_VIP",
] as const;

const PRODUCTION_BUILD_PHASE = "phase-production-build";

export function isProductionRuntime(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== PRODUCTION_BUILD_PHASE
  );
}

export function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function isDemoMode(): boolean {
  return !isProductionRuntime() && !hasSupabaseConfig();
}

export function isVipEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_VIP === "true";
}

export function getMissingProductionEnv(): string[] {
  return REQUIRED_PRODUCTION_ENV.filter((key) => !process.env[key]);
}

export function assertProductionEnvReady(): void {
  if (!isProductionRuntime()) return;
  const missing = getMissingProductionEnv();
  if (missing.length > 0) {
    throw new Error(`Missing production environment variables: ${missing.join(", ")}`);
  }
}

export function assertSupabaseReady(): void {
  if (hasSupabaseConfig()) return;
  if (isProductionRuntime()) {
    throw new Error(
      "Supabase environment variables are required in production runtime."
    );
  }
}
