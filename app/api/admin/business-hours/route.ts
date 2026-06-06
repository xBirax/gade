import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { updateBusinessHour } from "@/lib/admin-data";

const bodySchema = z.object({
  day_of_week: z.number().int().min(0).max(6),
  open_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  close_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  active: z.boolean(),
});

export async function PUT(req: NextRequest) {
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
  // Normalizar para HH:mm:ss
  const norm = {
    ...parsed.data,
    open_time: parsed.data.open_time.length === 5 ? parsed.data.open_time + ":00" : parsed.data.open_time,
    close_time: parsed.data.close_time.length === 5 ? parsed.data.close_time + ":00" : parsed.data.close_time,
  };
  const hour = await updateBusinessHour(parsed.data.day_of_week, {
    open_time: norm.open_time,
    close_time: norm.close_time,
    active: norm.active,
  });
  if (!hour) {
    return NextResponse.json({ error: "Falha ao atualizar" }, { status: 500 });
  }
  return NextResponse.json({ hour });
}
