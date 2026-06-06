import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { signUpClient } from "@/lib/client-auth";
import { isVipEnabled } from "@/lib/env";

const schema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  password: z.string().min(4),
});

export async function POST(req: NextRequest) {
  if (!isVipEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 }
    );
  }
  const result = await signUpClient(parsed.data);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ user: result });
}
