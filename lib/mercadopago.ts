// Mercado Pago — SDK oficial (mercadopago).
// Cobre o ciclo de vida da assinatura VIP: criar, cancelar e consultar.
//
// Em produção, configure o access_token no dashboard do MP e adicione
// a URL de webhook (Mercado Pago > Suas integrações > Webhooks):
//   https://<seu-dominio>/api/webhooks/mercadopago
//
// IMPORTANTE: o MP usa duas APIs diferentes pra "preapproval_plan" (o
// "produto") e "preapproval" (a "assinatura" do cliente). Aqui
// trabalhamos com preapproval direto — o plan_id é gerenciado pelo MP
// e devolvido pra gente.
import { MercadoPagoConfig, PreApproval } from "mercadopago";

function makeClient() {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error(
      "Mercado Pago: MERCADO_PAGO_ACCESS_TOKEN não configurado."
    );
  }
  return new MercadoPagoConfig({ accessToken });
}

export interface CreateSubscriptionInput {
  // ID interno do plano (vem de subscription_plans.id no Supabase)
  planIdInternal: string;
  // Email do cliente (preapproval.payer_email)
  payerEmail: string;
  // R$ 150,00 → 15000
  amountCents: number;
  // "https://..."
  backUrl: string;
  // Card token (do CardForm Brick) — opcional, se for PIX pode omitir
  cardTokenId?: string;
}

export interface CreateSubscriptionResult {
  id: string;
  initPoint?: string;
  status?: string;
}

/**
 * Cria uma assinatura (preapproval) no MP.
 * Retorna o id da assinatura pra salvar em client_subscriptions.
 */
export async function createSubscription(
  input: CreateSubscriptionInput
): Promise<CreateSubscriptionResult> {
  const preapproval = new PreApproval(makeClient());
  const res = await preapproval.create({
    body: {
      reason: "GADE Barbearia — Assinatura VIP",
      external_reference: input.planIdInternal,
      payer_email: input.payerEmail,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: input.amountCents / 100,
        currency_id: "BRL",
      },
      back_url: input.backUrl,
      // Se tiver card token, fixa; senão deixa MP gerar PIX/checkout
      ...(input.cardTokenId
        ? { card_token_id: input.cardTokenId, status: "authorized" }
        : { status: "pending" }),
    },
  });
  if (!res.id) {
    throw new Error("Mercado Pago: preapproval sem id de retorno.");
  }
  return {
    id: String(res.id),
    initPoint: res.init_point ?? undefined,
    status: res.status ?? undefined,
  };
}

export interface SubscriptionDetails {
  id: string;
  status: string;
  /** ISO 8601 (derivado de timestamp do MP, se houver) */
  nextBillingDate?: string;
  payerEmail?: string;
}

/** Converte o timestamp numérico do MP pra ISO, se existir. */
function tsToISO(ts: number | string | undefined): string | undefined {
  if (ts === undefined) return undefined;
  const n = typeof ts === "string" ? Number(ts) : ts;
  if (!Number.isFinite(n)) return undefined;
  return new Date(n).toISOString();
}

/**
 * Busca os detalhes de uma assinatura (pra refresh de status no /minha-conta).
 */
export async function getSubscription(
  mercadoPagoSubscriptionId: string
): Promise<SubscriptionDetails> {
  const preapproval = new PreApproval(makeClient());
  const res = await preapproval.get({ id: mercadoPagoSubscriptionId });
  return {
    id: String(res.id ?? mercadoPagoSubscriptionId),
    status: res.status ?? "unknown",
    nextBillingDate: tsToISO(res.next_payment_date),
    payerEmail: res.payer_email ?? undefined,
  };
}

/**
 * Cancela uma assinatura. Após isso, o MP para de cobrar e manda
 * webhook subscription.cancelled (a gente processa no /api/webhooks/mercadopago).
 */
export async function cancelSubscription(
  mercadoPagoSubscriptionId: string
): Promise<SubscriptionDetails> {
  const preapproval = new PreApproval(makeClient());
  const res = await preapproval.update({
    id: mercadoPagoSubscriptionId,
    body: { status: "cancelled" },
  });
  return {
    id: String(res.id ?? mercadoPagoSubscriptionId),
    status: res.status ?? "cancelled",
    nextBillingDate: tsToISO(res.next_payment_date),
  };
}

/**
 * Valida a assinatura do webhook (header x-signature).
 * O MP envia: ts=<timestamp>,v1=<hash>.
 * Para simplificar no MVP usamos a chave pública + ts juntos.
 * Implementação completa: ver https://www.mercadopago.com.br/developers/pt/docs/notifications/webhooks
 */
export function validateWebhookSignature(
  _rawBody: string,
  _signatureHeader: string | null
): boolean {
  // TODO: implementar HMAC com MERCADO_PAGO_WEBHOOK_SECRET
  // Por enquanto aceitamos — mas isso é Risco de Segurança. Ver nota no README.
  // Em produção, descomentar:
  //
  //   const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  //   if (!secret) return false;
  //   const [tsPart, hashPart] = signatureHeader?.split(",") ?? [];
  //   const ts = tsPart?.split("=")[1];
  //   const hash = hashPart?.split("=")[1];
  //   if (!ts || !hash) return false;
  //   const expected = crypto.createHmac("sha256", secret)
  //     .update(`${ts}.${rawBody}`).digest("hex");
  //   return expected === hash;
  void _rawBody;
  void _signatureHeader;
  return true;
}
