"use client";

import * as React from "react";
import { Calendar, Check, X, ExternalLink, RefreshCw, Unlink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { formatDateTimeBR } from "@/lib/utils";

interface Props {
  googleStatus: {
    connected: boolean;
    connectedAt: string | null;
  };
  flashMessage?: string;
  flashReason?: string;
}

export function ConfiguracoesClient({ googleStatus, flashMessage, flashReason }: Props) {
  const [checking, setChecking] = React.useState(false);
  const [live, setLive] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    if (flashMessage === "connected") {
      toast.success("Google Calendar conectado com sucesso!");
    } else if (flashMessage === "disconnected") {
      toast.success("Google Calendar desconectado");
    } else if (flashMessage === "error") {
      toast.error("Erro ao conectar: " + (flashReason ?? "desconhecido"));
    }
  }, [flashMessage, flashReason]);

  const checkStatus = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/admin/google/status");
      const data = await res.json();
      setLive(data.live);
      if (data.connected && data.live) {
        toast.success("Conexão ativa e funcional");
      } else if (data.connected && !data.live) {
        toast.error("Conectado mas o token pode ter expirado. Tente reconectar.");
      } else {
        toast.info("Não conectado");
      }
    } catch {
      toast.error("Erro ao verificar");
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-5 w-5" />
            Google Calendar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {googleStatus.connected ? (
            <>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium">Conectado</span>
                <Badge variant="secondary" className="ml-1">
                  {googleStatus.connectedAt &&
                    `desde ${formatDateTimeBR(googleStatus.connectedAt)}`}
                </Badge>
                {live === true && (
                  <Badge className="bg-emerald-100 text-emerald-700">Token ativo</Badge>
                )}
                {live === false && (
                  <Badge variant="destructive">Token expirado</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Quando alguém agenda, um evento é criado automaticamente na sua agenda
                do Google. Mudanças na agenda também refletem nos horários disponíveis.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={checkStatus} disabled={checking} variant="outline" size="sm">
                  {checking ? (
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-1 h-4 w-4" />
                  )}
                  Testar conexão
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                >
                  <a href="/api/admin/google/connect">
                    <RefreshCw className="mr-1 h-4 w-4" />
                    Reconectar
                  </a>
                </Button>
                <form action="/api/admin/google/disconnect" method="post">
                  <Button type="submit" variant="ghost" size="sm" className="text-destructive">
                    <Unlink className="mr-1 h-4 w-4" />
                    Desconectar
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <X className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Não conectado</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Conecte sua conta Google pra sincronizar agendamentos com sua agenda
                pessoal. Os eventos aparecem automaticamente quando alguém marca.
              </p>
              <div className="space-y-2 rounded-md border bg-muted/30 p-3 text-xs">
                <p className="font-medium">Pré-requisitos:</p>
                <ol className="list-decimal space-y-1 pl-4 text-muted-foreground">
                  <li>
                    Criar projeto no{" "}
                    <a
                      href="https://console.cloud.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-primary underline"
                    >
                      Google Cloud Console
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>Habilitar a API &quot;Google Calendar API&quot;</li>
                  <li>
                    Criar credencial OAuth 2.0 (tipo Web) com redirect
                    <code className="ml-1 rounded bg-background px-1">
                      {"<NEXTAUTH_URL>/api/admin/google/callback"}
                    </code>
                  </li>
                  <li>
                    Setar <code>GOOGLE_CLIENT_ID</code> e{" "}
                    <code>GOOGLE_CLIENT_SECRET</code> no <code>.env</code>
                  </li>
                </ol>
              </div>
              <Button asChild>
                <a href="/api/admin/google/connect">
                  <Calendar className="mr-2 h-4 w-4" />
                  Conectar Google Calendar
                </a>
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Webhook do Google</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Endpoint receptor de push notifications (criado automaticamente em produção):{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">
              /api/webhooks/google
            </code>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Essa URL é a que o Google usa pra notificar a GADE quando você cria ou
            edita eventos direto na sua agenda. A implementação completa virá na
            próxima fase.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
