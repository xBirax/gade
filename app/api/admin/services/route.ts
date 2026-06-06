import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createService, updateService } from "@/lib/admin-data";

const bodySchema = z.object({
  name: z.string().min(2),
  description: z.string().nullable().optional(),
  duration_minutes: z.number().int().min(5).max(240),
  price_cents: z.number().int().min(0),
  display_order: z.number().int().optional(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }
  const service = await createService({
    name: parsed.data.name,
    description: parsed.data.description ?? null,
    duration_minutes: parsed.data.duration_minutes,
    price_cents: parsed.data.price_cents,
    display_order: parsed.data.display_order,
  });
  return NextResponse.json({ service });
}
