"use client";

import { Crown, DollarSign, TrendingDown, Users, CreditCard, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateBR } from "@/lib/utils";
import type { ClientSubscription, SubscriptionPlan } from "@/lib/types";
import { toast } from "sonner";

type Enriched = ClientSubscription & { plan?: SubscriptionPlan; usageCount: number };

interface Props {
  subscriptions: Enriched[];
  stats: { activeCount: number; mrrCents: number; churnCount30d: number; totalCount: number };
  plans: SubscriptionPlan[];
}

export function VipAdminClient({ subscriptions, stats, plans }: Props) {
  const handleCancel = async (sub: Enriched) => {
    if (!confirm(`Cancelar assinatura de ${sub.user_id}?`)) return;
    try {
      const res = await fetch(`/api/subscriptions/${sub.id}/cancel`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro");
        return;
      }
      toast.success("Assinatura cancelada");
      window.location.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  };

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={<Users className="h-4 w-4" />}
          label="Assinantes ativos"
          value={stats.activeCount}
        />
        <Stat
          icon={<DollarSign className="h-4 w-4" />}
          label="MRR"
          value={formatCurrency(stats.mrrCents)}
          subtext="Receita recorrente mensal"
        />
        <Stat
          icon={<TrendingDown className="h-4 w-4" />}
          label="Churn (30d)"
          value={stats.churnCount30d}
          subtext="Cancelamentos"
        />
        <Stat
          icon={<Crown className="h-4 w-4" />}
          label="Total de assinaturas"
          value={stats.totalCount}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Planos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {plans.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum plano configurado.</p>
          ) : (
            plans.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(p.price_cents)}/mês</p>
                  <p className="text-xs text-muted-foreground">
                    Fair use: {p.fair_use_limit_per_day} serviço/dia
                  </p>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assinaturas</CardTitle>
        </CardHeader>
        <CardContent>
          {subscriptions.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhuma assinatura ainda. O primeiro VIP aparece aqui assim que assinar.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="p-3">User ID</th>
                    <th className="p-3">Plano</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Valor</th>
                    <th className="p-3">Próx. cobrança</th>
                    <th className="p-3 text-right">Uso</th>
                    <th className="p-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {subscriptions.map((s) => {
                    const statusColor: Record<string, string> = {
                      authorized: "bg-emerald-100 text-emerald-700",
                      pending: "bg-amber-100 text-amber-700",
                      paused: "bg-zinc-100 text-zinc-700",
                      cancelled: "bg-rose-100 text-rose-700",
                      past_due: "bg-rose-100 text-rose-700",
                    };
                    return (
                      <tr key={s.id}>
                        <td className="p-3 font-mono text-xs">{s.user_id.slice(0, 12)}…</td>
                        <td className="p-3">{s.plan?.name ?? "—"}</td>
                        <td className="p-3">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColor[s.status]}`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="p-3 text-right font-medium">
                          {s.plan ? formatCurrency(s.plan.price_cents) : "—"}
                        </td>
                        <td className="p-3 text-xs">
                          {s.next_billing_date ? formatDateBR(s.next_billing_date) : "—"}
                        </td>
                        <td className="p-3 text-right">{s.usageCount}</td>
                        <td className="p-3 text-right">
                          {s.status !== "cancelled" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleCancel(s)}
                            >
                              <X className="h-3 w-3" />
                              Cancelar
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {stats.totalCount > 0 && stats.churnCount30d > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Métricas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              Churn rate mensal:{" "}
              <strong>
                {((stats.churnCount30d / Math.max(1, stats.totalCount)) * 100).toFixed(1)}%
              </strong>{" "}
              (cancelamentos / total de assinaturas)
            </p>
          </CardContent>
        </Card>
      )}
    </>
  );
}

function Stat({
  icon,
  label,
  value,
  subtext,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          {icon}
          {label}
        </div>
        <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
        {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
      </CardContent>
    </Card>
  );
}

void Badge;
void CreditCard;
