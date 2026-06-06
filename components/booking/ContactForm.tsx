"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, User, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  clientName: z.string().min(2, "Nome é obrigatório"),
  clientPhone: z.string().min(8, "Telefone inválido"),
  clientEmail: z.string().optional(),
});

export type ContactFormValues = {
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
};

interface ContactFormProps {
  defaultValues?: Partial<ContactFormValues>;
  onSubmit: (values: ContactFormValues) => Promise<void> | void;
  loading?: boolean;
  submitLabel?: string;
}

export function ContactForm({
  defaultValues,
  onSubmit,
  loading,
  submitLabel = "Confirmar agendamento",
}: ContactFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      clientName: defaultValues?.clientName ?? "",
      clientPhone: defaultValues?.clientPhone ?? "",
      clientEmail: defaultValues?.clientEmail ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="clientName">Nome completo</Label>
        <div className="relative mt-1.5">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="clientName"
            placeholder="João Silva"
            autoComplete="name"
            className="h-11 rounded-xl border-gade-gold/20 bg-white pl-10 focus-visible:ring-gade-gold"
            {...register("clientName")}
            aria-invalid={!!errors.clientName}
          />
        </div>
        {errors.clientName && (
          <p className="mt-1 text-xs text-destructive">{errors.clientName.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="clientPhone">WhatsApp</Label>
        <div className="relative mt-1.5">
          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="clientPhone"
            type="tel"
            inputMode="tel"
            placeholder="(11) 98765-4321"
            autoComplete="tel"
            className="h-11 rounded-xl border-gade-gold/20 bg-white pl-10 focus-visible:ring-gade-gold"
            {...register("clientPhone")}
            aria-invalid={!!errors.clientPhone}
          />
        </div>
        {errors.clientPhone && (
          <p className="mt-1 text-xs text-destructive">{errors.clientPhone.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="clientEmail">
          Email <span className="text-muted-foreground">(opcional, pra receber confirmação)</span>
        </Label>
        <div className="relative mt-1.5">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="clientEmail"
            type="email"
            inputMode="email"
            placeholder="seu@email.com"
            autoComplete="email"
            className="h-11 rounded-xl border-gade-gold/20 bg-white pl-10 focus-visible:ring-gade-gold"
            {...register("clientEmail")}
            aria-invalid={!!errors.clientEmail}
          />
        </div>
        {errors.clientEmail && (
          <p className="mt-1 text-xs text-destructive">{errors.clientEmail.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={loading}
        className="h-11 w-full bg-gade-black text-white hover:bg-gade-gold hover:text-gade-black"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Confirmando...
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  );
}

// Pequeno export silenciado pra não dar warning de import não usado em alguns setups
void cn;
