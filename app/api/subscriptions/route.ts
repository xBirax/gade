import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getClientSession } from "@/lib/client-auth";
import {
  createSubscriptionRecord,
  getActivePlans,
} from "@/lib/subscription-store";
import { createSubscription as createMpSubscription } from "@/lib/mercadopago";
import { isDemoMode } from "@/lib/services";
import { sendEmail } from "@/lib/resend";
import { vipWelcomeTemplate } from "@/lib/email-templates";
import { isVipEnabled } from "@/lib/env";

const schema = z.object({
  planId: z.string().min(1),
  paymentMethod: z.enum(["card", "pix"]),
});

export async function POST(req: NextRequest) {
  if (!isVipEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const session = await getClientSession();
  if (!session) {
    return NextResponse.json({ error: "Faça login para assinar" }, { status: 401 });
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

  const plan = (await getActivePlans()).find((p) => p.id === parsed.data.planId);
  if (!plan) {
    return NextResponse.json({ error: "Plano não encontrado" }, { status: 404 });
  }

  // 1. Tenta criar no Mercado Pago
  if (!isDemoMode() && process.env.MERCADO_PAGO_ACCESS_TOKEN) {
    try {
      const baseUrl = process.env.NEXTAUTH_URL ?? new URL(req.url).origin;
      const mpRes = await createMpSubscription({
        planIdInternal: plan.id,
        payerEmail: session.email,
        amountCents: plan.price_cents,
        backUrl: `${baseUrl}/minha-conta?welcome=1`,
      });
      const sub = await createSubscriptionRecord({
        userId: session.id,
        planId: plan.id,
        mercadoPagoSubscriptionId: mpRes.id,
        mercadoPagoPayerId: null,
        status: (mpRes.status as any) ?? "pending",
        paymentMethod: parsed.data.paymentMethod === "pix" ? "pix" : "credit_card",
      });
      // Envia email de boas-vindas VIP (best effort)
      try {
        if (!isDemoMode() && process.env.RESEND_API_KEY && sub.next_billing_date) {
          const baseUrl = process.env.NEXTAUTH_URL ?? new URL(req.url).origin;
          const tpl = vipWelcomeTemplate({
            clientName: session.full_name || session.email,
            priceCents: plan.price_cents,
            nextBillingDate: sub.next_billing_date,
            paymentMethod: parsed.data.paymentMethod === "pix" ? "PIX" : "Cartão de crédito",
            accountUrl: `${baseUrl}/minha-conta`,
            bookUrl: `${baseUrl}/agendar`,
          });
          await sendEmail({
            to: session.email,
            subject: tpl.subject,
            html: tpl.html,
            text: tpl.text,
          });
        }
      } catch (err) {
        console.error("[subscriptions] welcome email error:", err);
      }
      return NextResponse.json({
        subscription: sub,
        initPoint: mpRes.initPoint,
        isDemo: false,
      });
    } catch (err) {
      console.error("[subscriptions] MP error:", err);
      return NextResponse.json(
        { error: "Erro ao processar pagamento. Tente novamente." },
        { status: 502 }
      );
    }
  }

  // 2. Modo demo / sem MP: cria direto
  const sub = await createSubscriptionRecord({
    userId: session.id,
    planId: plan.id,
    mercadoPagoSubscriptionId: `demo-${Date.now()}`,
    mercadoPagoPayerId: null,
    status: "authorized",
    paymentMethod: parsed.data.paymentMethod === "pix" ? "pix" : "credit_card",
  });
  return NextResponse.json({ subscription: sub, isDemo: true });
}
