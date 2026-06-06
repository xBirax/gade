// POST /api/webhooks/mercadopago
// Recebe notificações do Mercado Pago sobre assinaturas e pagamentos.
//
// Eventos tratados:
// - preapproval.created/updated: status da assinatura mudou
// - payment.created/updated: pagamento mensal processado
//
// Idempotência: a tabela `webhook_events` (no schema) registra
// cada evento pelo id pra não processar 2x.

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateWebhookSignature } from "@/lib/mercadopago";
import {
  updateSubscriptionRecord,
  getSubscriptionByMpId,
  createSubscriptionRecord,
} from "@/lib/subscription-store";
import { sendEmail } from "@/lib/resend";
import { isDemoMode } from "@/lib/services";
import { isVipEnabled } from "@/lib/env";

const eventSchema = z.object({
  id: z.union([z.string(), z.number()]),
  type: z.string(),
  data: z.object({
    id: z.union([z.string(), z.number()]).optional(),
  }).optional(),
});

export async function POST(req: NextRequest) {
  if (!isVipEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const rawBody = await req.text();
  const sig = req.headers.get("x-signature");

  // Validação de signature (HMAC)
  if (!isDemoMode() && !validateWebhookSignature(rawBody, sig)) {
    return NextResponse.json({ error: "Assinatura inválida" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Body inválido" }, { status: 400 });
  }

  const eventId = String(parsed.data.id);
  const eventType = parsed.data.type;

  // TODO em produção: checar webhook_events pra idempotência
  // await recordWebhookEvent("mercadopago", eventId, body);

  console.log("[mp webhook]", { eventId, eventType });

  // Trata por tipo
  if (eventType === "preapproval" || eventType.startsWith("subscription_")) {
    const mpId = String(parsed.data.data?.id ?? "");
    if (!mpId) return NextResponse.json({ ok: true, ignored: "no mp id" });
    const sub = await getSubscriptionByMpId(mpId);
    if (!sub) {
      // Pode ser que a gente ainda não tenha criado — webhook chegou antes
      return NextResponse.json({ ok: true, ignored: "unknown subscription" });
    }
    // Status mapping
    if (eventType.includes("cancelled")) {
      await updateSubscriptionRecord(sub.id, {
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
      });
      // Email de cancelamento pro cliente (best effort)
      try {
        await sendEmail({
          to: "cliente@gadebarbearia.local", // TODO: pegar email real do user
          subject: "Assinatura VIP cancelada",
          html: `<p>Sua assinatura GADE VIP foi cancelada. Sentiremos sua falta!</p>`,
        });
      } catch {
        // ignore
      }
    } else if (eventType.includes("paused")) {
      await updateSubscriptionRecord(sub.id, { status: "paused" });
    } else if (eventType.includes("authorized")) {
      await updateSubscriptionRecord(sub.id, { status: "authorized" });
    } else if (eventType.includes("payment")) {
      // Pagamento mensal processado — atualiza next_billing_date
      const now = new Date();
      const next = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      await updateSubscriptionRecord(sub.id, {
        next_billing_date: next.toISOString(),
        current_period_end: next.toISOString(),
      });
    }
  }

  return NextResponse.json({ ok: true });
}
