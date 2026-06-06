import { NextResponse } from "next/server";
import {
  getMissingProductionEnv,
  hasSupabaseConfig,
  isDemoMode,
  isProductionRuntime,
  isVipEnabled,
} from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const missingEnv = getMissingProductionEnv();
  let supabase: "configured" | "missing" | "ok" | "error" = hasSupabaseConfig()
    ? "configured"
    : "missing";

  if (hasSupabaseConfig()) {
    try {
      const admin = createAdminClient();
      const { error } = await admin.from("services").select("id", { count: "exact" }).limit(1);
      supabase = error ? "error" : "ok";
    } catch {
      supabase = "error";
    }
  }

  const ok = !isProductionRuntime() || (missingEnv.length === 0 && supabase === "ok");

  return NextResponse.json(
    {
      ok,
      app: "gade-barbearia",
      environment: {
        nodeEnv: process.env.NODE_ENV ?? "unknown",
        productionRuntime: isProductionRuntime(),
        demoMode: isDemoMode(),
        vipEnabled: isVipEnabled(),
      },
      config: {
        missingProductionEnv: missingEnv,
      },
      services: {
        supabase,
      },
    },
    { status: ok ? 200 : 503 }
  );
}
