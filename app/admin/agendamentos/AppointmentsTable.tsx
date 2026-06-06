"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Phone, Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTimeBR, formatDuration, formatPhone } from "@/lib/utils";
import { toast } from "sonner";
import type { Appointment, Service } from "@/lib/types";

type EnrichedAppointment = Appointment & {
  service_name: string;
  service_duration: number;
  service_price: number;
};

interface Props {
  appointments: EnrichedAppointment[];
}

export function AppointmentsTable({ appointments }: Props) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  const updateStatus = async (id: string, status: Appointment["status"]) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Falha ao atualizar");
      toast.success("Agendamento atualizado");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setUpdatingId(null);
    }
  };

  if (appointments.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
        Nenhum agendamento nesse filtro.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th className="p-3">Data/hora</th>
            <th className="p-3">Cliente</th>
            <th className="p-3">Serviço</th>
            <th className="p-3 text-right">Valor</th>
            <th className="p-3">Status</th>
            <th className="p-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {appointments.map((a) => (
            <tr key={a.id} className="hover:bg-muted/30">
              <td className="p-3">
                <p className="font-medium">{formatDateTimeBR(a.starts_at)}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDuration(a.service_duration)}
                </p>
              </td>
              <td className="p-3">
                <p className="font-medium">{a.client_name}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  {formatPhone(a.client_phone)}
                </p>
                {a.client_email && (
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {a.client_email}
                  </p>
                )}
              </td>
              <td className="p-3">{a.service_name}</td>
              <td className="p-3 text-right font-medium">
                {formatCurrency(a.service_price)}
              </td>
              <td className="p-3">
                <StatusBadge status={a.status} />
              </td>
              <td className="p-3 text-right">
                <div className="flex justify-end gap-1">
                  {a.status === "pending" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={updatingId === a.id}
                      onClick={() => updateStatus(a.id, "confirmed")}
                    >
                      {updatingId === a.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      Confirmar
                    </Button>
                  )}
                  {a.status === "confirmed" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={updatingId === a.id}
                      onClick={() => updateStatus(a.id, "done")}
                    >
                      {updatingId === a.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      Concluir
                    </Button>
                  )}
                  {(a.status === "pending" || a.status === "confirmed") && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      disabled={updatingId === a.id}
                      onClick={() => updateStatus(a.id, "cancelled")}
                    >
                      <XCircle className="h-3 w-3" />
                      Cancelar
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }: { status: Appointment["status"] }) {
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
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${colors[status]}`}
    >
      {labels[status]}
    </span>
  );
}
