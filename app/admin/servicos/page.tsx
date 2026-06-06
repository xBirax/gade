import { listServices } from "@/lib/admin-data";
import { ServicesManager } from "./ServicesManager";

export default async function ServicosPage() {
  const services = await listServices();
  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Serviços</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie o catálogo de serviços oferecidos pela barbearia
        </p>
      </div>
      <ServicesManager initialServices={services} />
    </div>
  );
}
