// POST /api/webhooks/google
// Recebe push notifications do Google Calendar (quando configurado watch).
//
// Pra configurar:
// 1. Chamar calendar.events.watch em algum setup
// 2. Google vai POSTar pra cá quando algum evento mudar
// 3. Validamos channel token, depois sincronizamos com a tabela appointments
//
// Por enquanto, este endpoint é um stub que valida e loga. Em produção,
// faz refresh de slots e atualiza appointments.

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  resourceId: z.string().optional(),
  resourceUri: z.string().optional(),
  channelId: z.string().optional(),
  channelToken: z.string().optional(),
  channelExpiration: z.string().optional(),
  state: z.string().optional(),
});

export async function POST(req: NextRequest) {
  // Validação básica do body (Google manda JSON)
  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Body inválido" }, { status: 400 });
  }

  // TODO em produção:
  // - Validar channelToken (compartilhar secret com Google na config)
  // - Chamar calendar.events.list com syncToken pra pegar mudanças
  // - Atualizar appointments conforme eventos criados/modificados/deletados
  // - Idempotência: guardar channelId+resourceId pra não processar 2x

  console.log("[webhook google]", parsed.data);

  return NextResponse.json({ ok: true });
}

// Google também valida o endpoint enviando GET com header "X-Goog-Channel-Token"
// ou simplesmente esperando um 200. Se quiser handshake, implementar aqui.
export async function GET() {
  return NextResponse.json({ ok: true });
}
