"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "./ServiceCard";
import { DatePicker } from "./DatePicker";
import { TimeSlotGrid } from "./TimeSlotGrid";
import { ContactForm, type ContactFormValues } from "./ContactForm";
import { formatCurrency, formatDateBR, formatDuration } from "@/lib/utils";
import type { AvailableSlot, Service } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BookingWizardProps {
  services: Service[];
  initialServiceId?: string;
  initialDate?: string;
}

const STEPS = [
  { id: 1, label: "Servico" },
  { id: 2, label: "Data" },
  { id: 3, label: "Horario" },
  { id: 4, label: "Dados" },
];

export function BookingWizard({
  services,
  initialServiceId,
  initialDate,
}: BookingWizardProps) {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [service, setService] = React.useState<Service | null>(
    initialServiceId ? services.find((s) => s.id === initialServiceId) ?? null : null
  );
  const [date, setDate] = React.useState<string | undefined>(initialDate);
  const [slot, setSlot] = React.useState<AvailableSlot | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const canNext = () => {
    if (step === 1) return !!service;
    if (step === 2) return !!date;
    if (step === 3) return !!slot;
    return true;
  };

  const goNext = () => {
    if (canNext()) setStep((s) => Math.min(4, s + 1));
  };
  const goPrev = () => setStep((s) => Math.max(1, s - 1));

  const onContactSubmit = async (values: ContactFormValues) => {
    if (!service || !date || !slot) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          startsAt: slot.start,
          endsAt: slot.end,
          clientName: values.clientName,
          clientPhone: values.clientPhone,
          clientEmail: values.clientEmail ?? null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error ?? "Erro ao confirmar agendamento");
        return;
      }

      const params = new URLSearchParams({
        id: data.appointment.id,
        cancelToken: data.appointment.cancel_token,
        serviceName: service.name,
        startsAt: data.appointment.starts_at,
        endsAt: data.appointment.ends_at,
        clientName: data.appointment.client_name,
        clientPhone: data.appointment.client_phone,
        clientEmail: data.appointment.client_email ?? "",
        price: String(service.price_cents),
        isDemo: data.isDemo ? "1" : "0",
      });
      router.push(`/agendar/sucesso?${params.toString()}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Erro de conexao");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <ol
        className="mb-6 grid grid-cols-4 gap-2 rounded-2xl border border-gade-gold/20 bg-white/80 p-2 shadow-sm"
        aria-label="Etapas do agendamento"
      >
        {STEPS.map((s, i) => {
          const completed = step > s.id;
          const current = step === s.id;
          return (
            <li
              key={s.id}
              className="relative flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-2 text-center"
            >
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                  completed && "border-gade-black bg-gade-black text-white",
                  current && "border-gade-gold bg-gade-gold text-gade-black",
                  !completed && !current && "border-gade-gold/25 bg-white text-muted-foreground"
                )}
              >
                {completed ? <Check className="h-4 w-4" /> : s.id}
              </div>
              <span
                className={cn(
                  "truncate text-[11px] font-medium sm:text-sm",
                  current ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {s.label}
              </span>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    "absolute left-[calc(50%+1.15rem)] top-6 hidden h-px w-[calc(100%-2.3rem)] sm:block",
                    completed ? "bg-gade-black" : "bg-gade-gold/20"
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      <div className="rounded-2xl border border-gade-gold/20 bg-white/95 p-5 shadow-gade-soft sm:p-7">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Escolha o servico</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Selecione o que voce quer fazer hoje.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((s) => (
                <ServiceCard
                  key={s.id}
                  service={s}
                  selected={service?.id === s.id}
                  onSelect={setService}
                />
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Escolha a data</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Dias indisponiveis aparecem desativados no calendario.
              </p>
            </div>
            <DatePicker selected={date} onSelect={setDate} />
          </div>
        )}

        {step === 3 && service && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Escolha o horario</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {service.name} - {formatDuration(service.duration_minutes)} -{" "}
                {formatCurrency(service.price_cents)}
              </p>
            </div>
            <TimeSlotGrid
              serviceId={service.id}
              date={date}
              selected={slot ?? undefined}
              onSelect={setSlot}
            />
          </div>
        )}

        {step === 4 && service && slot && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Seus dados</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {service.name} em {formatDateBR(slot.start)} as {slot.label}
              </p>
            </div>
            <ContactForm onSubmit={onContactSubmit} loading={submitting} />
            {submitError && (
              <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                {submitError}
              </p>
            )}
          </div>
        )}
      </div>

      {step < 4 && (
        <div className="mt-5 flex justify-between">
          <Button type="button" variant="outline" onClick={goPrev} disabled={step === 1}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Voltar
          </Button>
          <Button
            type="button"
            onClick={goNext}
            disabled={!canNext()}
            className="bg-gade-black text-white hover:bg-gade-gold hover:text-gade-black"
          >
            Proximo
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      )}

      {step === 4 && (
        <div className="mt-5">
          <Button type="button" variant="outline" onClick={goPrev} disabled={submitting}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Voltar
          </Button>
        </div>
      )}
    </div>
  );
}
