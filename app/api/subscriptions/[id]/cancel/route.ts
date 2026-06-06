import { NextRequest, NextResponse } from "next/server";
import { requireClient } from "@/lib/client-auth";
import {
  getSubscriptionByUserId,
  updateSubscriptionRecord,
} from "@/lib/subscription-store";
import { cancelSubscription as cancelMpSub } from "@/lib/mercadopago";
import { isDemoMode } from "@/lib/services";
import { isVipEnabled } from "@/lib/env";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isVipEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const user = await requireClient();
  const sub = await getSubscriptionByUserId(user.id);
  if (!sub || sub.id !== params.id) {
    return NextResponse.json({ error: "Assinatura não encontrada" }, { status: 404 });
  }
  if (sub.status === "cancelled") {
    return NextResponse.json({ error: "Já cancelada" }, { status: 400 });
  }

  // Tenta cancelar no MP (se não for demo)
  if (
    !isDemoMode() &&
    sub.mercado_pago_subscription_id &&
    !sub.mercado_pago_subscription_id.startsWith("demo-")
  ) {
    try {
      await cancelMpSub(sub.mercado_pago_subscription_id);
    } catch (err) {
      console.error("[subscriptions cancel] MP error:", err);
      // Continua e cancela local mesmo assim
    }
  }

  const updated = await updateSubscriptionRecord(sub.id, {
    status: "cancelled",
    cancelled_at: new Date().toISOString(),
    cancel_reason: "user_cancelled",
  });
  if (!updated) {
    return NextResponse.json({ error: "Falha ao atualizar" }, { status: 500 });
  }
  return NextResponse.json({ subscription: updated });
}
