import { listAllSubscriptions, getVipStats, getActivePlans } from "@/lib/subscription-store";
import { listAppointmentsAdmin } from "@/lib/admin-data";
import { VipAdminClient } from "./VipAdminClient";
import { isVipEnabled } from "@/lib/env";
import { notFound } from "next/navigation";

export default async function VipPage() {
  if (!isVipEnabled()) notFound();

  const [subscriptions, stats, plans, appointments] = await Promise.all([
    listAllSubscriptions(),
    getVipStats(),
    getActivePlans(),
    listAppointmentsAdmin(),
  ]);

  // Hidrata subscription com nome do user (vou pegar via id por enquanto)
  const enriched = subscriptions.map((s) => {
    const plan = plans.find((p) => p.id === s.plan_id);
    const usage = appointments.filter(
      (a) => a.vip_user_id === s.user_id && a.is_vip
    ).length;
    return { ...s, plan, usageCount: usage };
  });

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Programa VIP</h1>
        <p className="text-sm text-muted-foreground">
          Assinaturas, receita recorrente e churn
        </p>
      </div>

      <VipAdminClient subscriptions={enriched} stats={stats} plans={plans} />
    </div>
  );
}
