import { DEMO_SERVICES } from "@/lib/demo-data";
import { hasSupabaseConfig } from "@/lib/env";
import { getActiveServices } from "@/lib/services";
import type { Service } from "@/lib/types";

export async function getPublicServicesForDisplay(): Promise<{
  services: Service[];
  configurationMissing: boolean;
}> {
  if (!hasSupabaseConfig()) {
    return {
      services: DEMO_SERVICES,
      configurationMissing: true,
    };
  }

  return {
    services: await getActiveServices(),
    configurationMissing: false,
  };
}
