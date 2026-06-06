import { hasSupabaseConfig, isProductionRuntime } from "@/lib/env";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettings,
  type SiteSettings,
} from "@/lib/site-settings";

declare global {
  // eslint-disable-next-line no-var
  var __gadeDemoSiteSettings: SiteSettings | undefined;
}

function getDemoSettings() {
  if (!globalThis.__gadeDemoSiteSettings) {
    globalThis.__gadeDemoSiteSettings = DEFAULT_SITE_SETTINGS;
  }
  return globalThis.__gadeDemoSiteSettings;
}

export async function getSiteSettingsForDisplay(): Promise<{
  settings: SiteSettings;
  storageError: string | null;
}> {
  if (!hasSupabaseConfig()) {
    return { settings: getDemoSettings(), storageError: null };
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("content")
      .eq("id", "singleton")
      .maybeSingle();

    if (error) {
      return {
        settings: DEFAULT_SITE_SETTINGS,
        storageError: error.message,
      };
    }

    return {
      settings: normalizeSiteSettings(data?.content),
      storageError: null,
    };
  } catch (err) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      storageError: err instanceof Error ? err.message : "unknown",
    };
  }
}

export async function getSiteSettingsAdmin(): Promise<SiteSettings> {
  if (!hasSupabaseConfig()) return getDemoSettings();

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("content")
      .eq("id", "singleton")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return normalizeSiteSettings(data?.content);
  } catch (err) {
    if (isProductionRuntime()) throw err;
    return getDemoSettings();
  }
}

export async function updateSiteSettingsAdmin(
  settings: SiteSettings
): Promise<SiteSettings> {
  const normalized = normalizeSiteSettings(settings);

  if (!hasSupabaseConfig()) {
    globalThis.__gadeDemoSiteSettings = normalized;
    return normalized;
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: "singleton",
          content: normalized,
          published_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select("content")
      .single();

    if (error) throw new Error(error.message);
    return normalizeSiteSettings(data.content);
  } catch (err) {
    if (isProductionRuntime()) throw err;
    globalThis.__gadeDemoSiteSettings = normalized;
    return normalized;
  }
}
