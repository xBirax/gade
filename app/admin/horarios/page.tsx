import { getBusinessHoursAdmin } from "@/lib/admin-data";
import { BusinessHoursForm } from "./BusinessHoursForm";

const WEEKDAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

export default async function HorariosPage() {
  const hours = await getBusinessHoursAdmin();
  // Normalizar para ter sempre 7 dias
  const byDow = new Map(hours.map((h) => [h.day_of_week, h]));
  const full = Array.from({ length: 7 }, (_, dow) => byDow.get(dow)).filter(
    (h): h is NonNullable<typeof h> => !!h
  );

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Horário de funcionamento</h1>
        <p className="text-sm text-muted-foreground">
          Configure os dias e horários que a barbearia atende
        </p>
      </div>
      <BusinessHoursForm initial={full} weekdays={WEEKDAYS} />
    </div>
  );
}
