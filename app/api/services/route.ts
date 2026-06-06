import { NextResponse } from "next/server";
import { getActiveServices } from "@/lib/services";

// Lista serviços ativos. Cache de 60s.
export const dynamic = "force-dynamic";
export const revalidate = 60;

export async function GET() {
  const services = await getActiveServices();
  return NextResponse.json({ services });
}
