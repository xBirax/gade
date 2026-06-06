import { listAppointmentsAdmin, listServices } from "@/lib/admin-data";
import { ClientsTable } from "./ClientsTable";

export default async function ClientesPage() {
  const [appointments, services] = await Promise.all([
    listAppointmentsAdmin(),
    listServices(),
  ]);

  // Agrupa por telefone (chave mais natural pra identificar cliente)
  const byPhone = new Map<
    string,
    {
      name: string;
      phone: string;
      email: string | null;
      total: number;
      lastVisit: string;
      isVip: boolean;
    }
  >();

  for (const a of appointments) {
    const key = a.client_phone;
    const existing = byPhone.get(key);
    if (existing) {
      existing.total += 1;
      if (a.starts_at > existing.lastVisit) existing.lastVisit = a.starts_at;
      if (a.is_vip) existing.isVip = true;
    } else {
      byPhone.set(key, {
        name: a.client_name,
        phone: a.client_phone,
        email: a.client_email,
        total: 1,
        lastVisit: a.starts_at,
        isVip: a.is_vip,
      });
    }
  }

  const clients = Array.from(byPhone.values()).sort(
    (a, b) => b.lastVisit.localeCompare(a.lastVisit)
  );

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Clientes</h1>
        <p className="text-sm text-muted-foreground">
          {clients.length} cliente{clients.length !== 1 ? "s" : ""} no total
        </p>
      </div>
      <ClientsTable clients={clients} services={services} />
    </div>
  );
}
