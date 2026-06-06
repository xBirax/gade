import Link from "next/link";
import { Calendar, DollarSign, Users, Crown, Clock, Scissors, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { listAppointmentsAdmin, getAdminStats, listServices } from "@/lib/admin-data";
import { formatCurrency, formatDateTimeBR } from "@/lib/utils";

export default async function AdminDashboard() {
  const [stats, allAppts, services] = await Promise.all([
    getAdminStats(),
    listAppointmentsAdmin({ limit: 10 }),
    listServices(),
  ]);

  const upcoming = allAppts
    .filter((a) => a.status !== "cancelled" && a.starts_at >= new Date().toISOString())
    .slice(0, 5);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visão geral da barbearia</p>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Calendar className="h-4 w-4" />}
          label="Agendamentos hoje"
          value={stats.todayCount}
          href="/admin/agendamentos"
        />
        <StatCard
          icon={<Clock className="h-4 w-4" />}
          label="Próximos 7 dias"
          value={stats.upcomingCount}
          href="/admin/agendamentos"
        />
        <StatCard
          icon={<DollarSign className="h-4 w-4" />}
          label="Receita hoje"
          value={formatCurrency(stats.revenueTodayCents)}
        />
        <StatCard
          icon={<Users className="h-4 w-4" />}
          label="Total de clientes"
          value={stats.totalCount}
          href="/admin/clientes"
        />
      </div>

      {/* Próximos agendamentos */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base">Próximos agendamentos</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/agendamentos">
              Ver todos
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhum agendamento por enquanto. Quando alguém marcar, aparece aqui.
            </p>
          ) : (
            <div className="space-y-2">
              {upcoming.map((a) => {
                const svc = services.find((s) => s.id === a.service_id);
                return (
                  <div
                    key={a.id}
                    className="flex flex-col gap-1 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{a.client_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {svc?.name ?? "Serviço"} · {a.client_phone}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-medium">{formatDateTimeBR(a.starts_at)}</p>
                      <StatusBadge status={a.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Atalhos */}
      <div className="grid gap-3 sm:grid-cols-2">
        <QuickAction
          href="/admin/servicos"
          icon={<Scissors className="h-5 w-5" />}
          title="Gerenciar serviços"
          desc="Adicione, edite ou desative serviços"
        />
        <QuickAction
          href="/admin/horarios"
          icon={<Clock className="h-5 w-5" />}
          title="Horário de funcionamento"
          desc="Configure dias e horas que a barbearia abre"
        />
        <QuickAction
          href="/admin/bloqueios"
          icon={<Calendar className="h-5 w-5" />}
          title="Bloquear agenda"
          desc="Férias, folga, almoço — pause slots específicos"
        />
        <QuickAction
          href="/admin/vip"
          icon={<Crown className="h-5 w-5" />}
          title="Programa VIP"
          desc="Acompanhe assinaturas, MRR e churn"
        />
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  href?: string;
}) {
  const inner = (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          {icon}
          {label}
        </div>
        <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
  if (href) {
    return (
      <Link href={href} className="block">
        {inner}
      </Link>
    );
  }
  return inner;
}

function QuickAction({
  href,
  icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <Link href={href}>
      <Card className="transition-colors hover:border-primary">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="rounded-md bg-primary/10 p-2 text-primary">{icon}</div>
          <div>
            <p className="font-medium">{title}</p>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-blue-100 text-blue-700",
    done: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-zinc-100 text-zinc-600",
    no_show: "bg-rose-100 text-rose-700",
  };
  const labels: Record<string, string> = {
    pending: "Pendente",
    confirmed: "Confirmado",
    done: "Concluído",
    cancelled: "Cancelado",
    no_show: "Não compareceu",
  };
  return (
    <span
      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${colors[status] ?? "bg-zinc-100 text-zinc-600"}`}
    >
      {labels[status] ?? status}
    </span>
  );
}
