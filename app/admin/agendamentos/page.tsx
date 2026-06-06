import Link from "next/link";
import { listAppointmentsAdmin, listServices } from "@/lib/admin-data";
import { AppointmentsTable } from "./AppointmentsTable";

export default async function AgendamentosPage({
  searchParams,
}: {
  searchParams: { status?: string; range?: string };
}) {
  const status = searchParams.status || "";
  const range = searchParams.range || "upcoming";

  let from: string | undefined;
  let to: string | undefined;
  const now = new Date();
  if (range === "today") {
    const t = new Date(now);
    t.setHours(0, 0, 0, 0);
    from = t.toISOString();
    to = new Date(t.getTime() + 24 * 60 * 60 * 1000).toISOString();
  } else if (range === "week") {
    from = now.toISOString();
    to = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
  } else if (range === "past") {
    to = now.toISOString();
  }

  const [appointments, services] = await Promise.all([
    listAppointmentsAdmin({ status: status || undefined, from, to }),
    listServices(),
  ]);

  // Hydrate with service name
  const enriched = appointments.map((a) => {
    const svc = services.find((s) => s.id === a.service_id);
    return {
      ...a,
      service_name: svc?.name ?? "Serviço removido",
      service_duration: svc?.duration_minutes ?? 0,
      service_price: svc?.price_cents ?? 0,
    };
  });

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Agendamentos</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie todos os horários marcados
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Período:</span>
        <FilterLink href="/admin/agendamentos" label="Futuros" active={range === "upcoming"} />
        <FilterLink href="/admin/agendamentos?range=today" label="Hoje" active={range === "today"} />
        <FilterLink href="/admin/agendamentos?range=week" label="7 dias" active={range === "week"} />
        <FilterLink href="/admin/agendamentos?range=past" label="Passados" active={range === "past"} />
        <span className="ml-2 text-muted-foreground">·</span>
        <span className="text-muted-foreground">Status:</span>
        <FilterLink href={`/admin/agendamentos?${range ? `range=${range}` : ""}`} label="Todos" active={!status} />
        <FilterLink href={`/admin/agendamentos?${range ? `range=${range}&` : ""}status=pending`} label="Pendentes" active={status === "pending"} />
        <FilterLink href={`/admin/agendamentos?${range ? `range=${range}&` : ""}status=confirmed`} label="Confirmados" active={status === "confirmed"} />
        <FilterLink href={`/admin/agendamentos?${range ? `range=${range}&` : ""}status=done`} label="Concluídos" active={status === "done"} />
        <FilterLink href={`/admin/agendamentos?${range ? `range=${range}&` : ""}status=cancelled`} label="Cancelados" active={status === "cancelled"} />
      </div>

      <AppointmentsTable appointments={enriched} />
    </div>
  );
}

function FilterLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:bg-muted/70"
      }`}
    >
      {label}
    </Link>
  );
}
