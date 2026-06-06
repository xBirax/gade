"use client";

import { Calendar, MessageCircle, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPhone } from "@/lib/utils";
import { toast } from "sonner";

interface SuccessActionsProps {
  gcalLink: string;
  waLink: string;
  shopWhatsApp: string;
  clientPhone: string;
  serviceName: string;
  startsAt: string;
  clientName: string;
}

export function SuccessActions({
  gcalLink,
  waLink,
  shopWhatsApp,
  clientPhone,
  serviceName,
  startsAt,
  clientName,
}: SuccessActionsProps) {
  const copyPhone = () => {
    if (!shopWhatsApp) {
      toast.error("Número da barbearia não configurado");
      return;
    }
    navigator.clipboard.writeText(formatPhone(shopWhatsApp));
    toast.success("Telefone copiado!");
  };

  return (
    <div className="mt-6 space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Próximos passos
      </h2>

      <Card>
        <CardContent className="space-y-3 p-4">
          <Button asChild className="w-full" size="lg">
            <a href={gcalLink} target="_blank" rel="noopener noreferrer">
              <Calendar className="mr-2 h-4 w-4" />
              Adicionar ao meu Google Calendar
            </a>
          </Button>

          {waLink !== "#" && (
            <Button asChild variant="outline" className="w-full" size="lg">
              <a href={waLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-4 w-4" />
                Confirmar por WhatsApp
              </a>
            </Button>
          )}

          {shopWhatsApp ? (
            <Button onClick={copyPhone} variant="ghost" className="w-full" size="sm">
              <Phone className="mr-2 h-4 w-4" />
              {formatPhone(shopWhatsApp)} (copiar)
            </Button>
          ) : (
            <p className="text-center text-xs text-muted-foreground">
              <Send className="mr-1 inline h-3 w-3" />
              Anote o horário: {serviceName} em {new Date(startsAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
            </p>
          )}
        </CardContent>
      </Card>

      {clientPhone && (
        <p className="text-center text-xs text-muted-foreground">
          Mandaremos um lembrete pra {formatPhone(clientPhone)} 24h antes.
        </p>
      )}
    </div>
  );
}
