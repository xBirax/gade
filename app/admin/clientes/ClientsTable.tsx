"use client";

import { Phone, Mail, Crown, Calendar as CalIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateBR, formatPhone } from "@/lib/utils";
import type { Service } from "@/lib/types";

interface Client {
  name: string;
  phone: string;
  email: string | null;
  total: number;
  lastVisit: string;
  isVip: boolean;
}

interface Props {
  clients: Client[];
  services: Service[];
}

export function ClientsTable({ clients, services: _services }: Props) {
  if (clients.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
        Nenhum cliente ainda. Quando alguém agendar, aparece aqui.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {clients.map((c) => (
        <Card key={c.phone}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate font-semibold">{c.name}</p>
              {c.isVip && (
                <Badge className="gap-1">
                  <Crown className="h-3 w-3" />
                  VIP
                </Badge>
              )}
            </div>
            <div className="mt-2 space-y-1 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <Phone className="h-3 w-3" />
                {formatPhone(c.phone)}
              </p>
              {c.email && (
                <p className="flex items-center gap-1.5 truncate">
                  <Mail className="h-3 w-3" />
                  {c.email}
                </p>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs">
              <span className="text-muted-foreground">
                <CalIcon className="mr-1 inline h-3 w-3" />
                Última: {formatDateBR(c.lastVisit)}
              </span>
              <span className="font-semibold">
                {c.total} visita{c.total !== 1 ? "s" : ""}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
