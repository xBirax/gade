"use client";

import * as React from "react";
import { Loader2, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AvailableSlot } from "@/lib/types";

interface TimeSlotGridProps {
  serviceId: string;
  date?: string; // yyyy-mm-dd
  onSelect: (slot: AvailableSlot) => void;
  selected?: AvailableSlot;
}

export function TimeSlotGrid({ serviceId, date, onSelect, selected }: TimeSlotGridProps) {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [slots, setSlots] = React.useState<AvailableSlot[] | null>(null);
  const [reason, setReason] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!date) {
      setSlots(null);
      setError(null);
      setReason(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setReason(null);
    setSlots(null);

    fetch(`/api/slots?serviceId=${encodeURIComponent(serviceId)}&date=${encodeURIComponent(date)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error) {
          setError(data.error);
        } else {
          setSlots(data.slots ?? []);
          setReason(data.reason ?? null);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message ?? "Erro ao buscar horários");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [serviceId, date]);

  if (!date) {
    return (
      <div className="rounded-2xl border border-dashed border-gade-gold/30 bg-gade-cream/40 p-8 text-center text-sm text-muted-foreground">
        <Clock className="mx-auto mb-2 h-6 w-6" />
        Selecione uma data pra ver os horários
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-gade-gold/20 bg-white p-8 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Buscando horários disponíveis...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
        <XCircle className="h-4 w-4" />
        {error}
      </div>
    );
  }

  if (reason === "no_business_hours") {
    return (
      <div className="rounded-2xl border border-dashed border-gade-gold/30 bg-gade-cream/40 p-8 text-center text-sm text-muted-foreground">
        A barbearia não abre nesse dia. Tente outra data.
      </div>
    );
  }

  if (reason === "all_past") {
    return (
      <div className="rounded-2xl border border-dashed border-gade-gold/30 bg-gade-cream/40 p-8 text-center text-sm text-muted-foreground">
        Todos os horários dessa data já passaram. Escolha outro dia.
      </div>
    );
  }

  if (reason === "all_busy" || !slots || slots.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gade-gold/30 bg-gade-cream/40 p-8 text-center text-sm text-muted-foreground">
        Sem horários livres nesse dia. Tente outra data.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
      {slots.map((slot) => {
        const isSelected = selected?.start === slot.start;
        return (
          <Button
            key={slot.start}
            type="button"
            variant={isSelected ? "default" : "outline"}
            onClick={() => onSelect(slot)}
            className={cn(
              "h-12 rounded-xl text-sm font-semibold transition-all",
              !isSelected && "border-gade-gold/25 bg-white hover:border-gade-gold hover:bg-gade-cream",
              isSelected && "bg-gade-black text-white ring-2 ring-gade-gold/35 hover:bg-gade-black"
            )}
          >
            {slot.label}
          </Button>
        );
      })}
    </div>
  );
}
