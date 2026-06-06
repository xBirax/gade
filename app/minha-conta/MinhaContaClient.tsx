"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Crown, Calendar, CreditCard, AlertTriangle, X, Loader2, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { formatCurrency, formatDateBR } from "@/lib/utils";
import type { ClientSubscription, SubscriptionPlan } from "@/lib/types";
import type { ClientUser } from "@/lib/client-auth";

interface Props {
  user: ClientUser;
  subscription: ClientSubscription | null;
  plan: SubscriptionPlan | null;
  usageCount: number;
}

export function MinhaContaClient({ user, subscription, plan, usageCount }: Props) {
  const router = useRouter();
  const [cancelling, setCancelling] = React.useState(false);
  const [confirmingCancel, setConfirmingCancel] = React.useState(false);

  if (!subscription || !plan) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <Crown className="h-10 w-10 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Você ainda não é VIP</h2>
          <p className="text-sm text-muted-foreground">
            Assine o plano VIP e tenha serviços ilimitados por R$ 150/mês.
          </p>
          <Button asChild size="lg">
            <a href="/assinar">Conhecer o plano VIP</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const statusLabel: Record<string, string> = {
    pending: "Pendente",
    authorized: "Ativa",
    paused: "Pausada",
    cancelled: "Cancelada",
    past_due: "Pagamento falhou",
  };
  const statusColor: Record<string, string> = {
    authorized: "bg-emerald-100 text-emerald-700",
    pending: "bg-amber-100 text-amber-700",
    paused: "bg-zinc-100 text-zinc-700",
    cancelled: "bg-rose-100 text-rose-700",
    past_due: "bg-rose-100 text-rose-700",
  };

  const isActive = subscription.status === "authorized";

  const cancel = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/subscriptions/${subscription.id}/cancel`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao cancelar");
        return;
      }
      toast.success("Assinatura cancelada. Sentiremos sua falta!");
      setConfirmingCancel(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Card principal da assinatura */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Crown className="h-5 w-5 text-primary" />
            {plan.name}
            <Badge className={statusColor[subscription.status]}>
              {statusLabel[subscription.status] ?? subscription.status}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <Info label="Mensalidade" value={formatCurrency(plan.price_cents)} />
            <Info
              label="Próxima cobrança"
              value={subscription.next_billing_date ? formatDateBR(subscription.next_billing_date) : "—"}
            />
            <Info
              label="Meio de pagamento"
              value={
                subscription.card_brand && subscription.card_last_four
                  ? `${subscription.card_brand} final ${subscription.card_last_four}`
                  : subscription.payment_method === "pix"
                  ? "PIX"
                  : "Não definido"
              }
            />
          </div>

          {isActive && plan.fair_use_limit_per_day > 0 && (
            <div className="rounded-md bg-muted/30 p-3 text-sm">
              <p className="font-medium">Uso este mês</p>
              <p className="text-muted-foreground">
                {usageCount} de {plan.fair_use_limit_per_day} cortes/serviços por dia
              </p>
            </div>
          )}

          {subscription.status === "past_due" && (
            <div className="flex items-start gap-2 rounded-md border border-rose-500/30 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">Pagamento falhou</p>
                <p className="text-xs">
                  Atualize seu cartão pra continuar com o benefício VIP.
                </p>
              </div>
              <Button size="sm" variant="outline" className="ml-auto">
                Atualizar
              </Button>
            </div>
          )}

          {isActive && (
            <div className="flex flex-wrap gap-2 pt-2">
              <Button asChild variant="default">
                <a href="/agendar">
                  <Calendar className="mr-1 h-4 w-4" />
                  Agendar agora
                </a>
              </Button>
              {subscription.mercado_pago_subscription_id &&
                !subscription.mercado_pago_subscription_id.startsWith("demo-") && (
                  <Button variant="outline" disabled>
                    <CreditCard className="mr-1 h-4 w-4" />
                    Atualizar cartão
                  </Button>
                )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Card de cancelamento */}
      {isActive && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Encerrar assinatura</CardTitle>
          </CardHeader>
          <CardContent>
            {!confirmingCancel ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Você pode cancelar a qualquer momento. O acesso continua até o fim do
                  período já pago ({subscription.next_billing_date ? formatDateBR(subscription.next_billing_date) : "próximo ciclo"}).
                </p>
                <Button
                  variant="ghost"
                  className="mt-3 text-destructive hover:text-destructive"
                  onClick={() => setConfirmingCancel(true)}
                >
                  <X className="mr-1 h-4 w-4" />
                  Cancelar assinatura
                </Button>
              </>
            ) : (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <p className="text-sm font-medium text-destructive">
                  Tem certeza? Você vai perder os benefícios do VIP.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pode cancelar agora — continua usando até {subscription.next_billing_date ? formatDateBR(subscription.next_billing_date) : "o fim do ciclo"}.
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={cancel}
                    disabled={cancelling}
                  >
                    {cancelling && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
                    Sim, cancelar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmingCancel(false)}
                    disabled={cancelling}
                  >
                    Manter assinatura
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

void Check;
