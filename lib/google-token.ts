import { isProductionRuntime } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/services";

declare global {
  // eslint-disable-next-line no-var
  var __gadeGoogleTokens:
    | { refreshToken?: string; accessToken?: string; connectedAt?: string }
    | undefined;
}

function getStore() {
  if (!globalThis.__gadeGoogleTokens) {
    globalThis.__gadeGoogleTokens = {};
  }
  return globalThis.__gadeGoogleTokens;
}

export async function getStoredGoogleTokens(): Promise<{
  refreshToken: string | null;
  accessToken: string | null;
  connectedAt: string | null;
}> {
  if (!isDemoMode()) {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("admin_settings")
        .select("google_refresh_token, google_access_token, google_connected_at")
        .eq("id", "singleton")
        .maybeSingle();

      if (error) throw new Error(error.message);
      return {
        refreshToken: data?.google_refresh_token ?? null,
        accessToken: data?.google_access_token ?? null,
        connectedAt: data?.google_connected_at ?? null,
      };
    } catch (err) {
      if (isProductionRuntime()) throw err;
    }
  }

  const store = getStore();
  return {
    refreshToken: store.refreshToken ?? null,
    accessToken: store.accessToken ?? null,
    connectedAt: store.connectedAt ?? null,
  };
}

export async function storeGoogleTokens(input: {
  refreshToken: string;
  accessToken?: string;
}): Promise<void> {
  if (!isDemoMode()) {
    try {
      const supabase = createAdminClient();
      const { error } = await supabase.from("admin_settings").upsert({
        id: "singleton",
        google_refresh_token: input.refreshToken,
        google_access_token: input.accessToken ?? null,
        google_connected_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
      return;
    } catch (err) {
      if (isProductionRuntime()) throw err;
    }
  }

  const store = getStore();
  store.refreshToken = input.refreshToken;
  store.accessToken = input.accessToken;
  store.connectedAt = new Date().toISOString();
}

export async function clearGoogleTokens(): Promise<void> {
  if (!isDemoMode()) {
    try {
      const supabase = createAdminClient();
      const { error } = await supabase.from("admin_settings").upsert({
        id: "singleton",
        google_refresh_token: null,
        google_access_token: null,
        google_connected_at: null,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
      return;
    } catch (err) {
      if (isProductionRuntime()) throw err;
    }
  }

  const store = getStore();
  store.refreshToken = undefined;
  store.accessToken = undefined;
  store.connectedAt = undefined;
}
