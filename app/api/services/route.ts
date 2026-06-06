import { NextResponse } from "next/server";
import { hasSupabaseConfig, isProductionRuntime } from "@/lib/env";
import { getActiveServices } from "@/lib/services";

// Lista serviços ativos. Cache de 60s.
export const dynamic = "force-dynamic";
export const revalidate = 60;

export async function GET() {
  if (isProductionRuntime() && !hasSupabaseConfig()) {
    return NextResponse.json(
      { error: "Supabase configuration missing" },
      { status: 503 }
    );
  }

  const services = await getActiveServices();
  return NextResponse.json({ services });
}
