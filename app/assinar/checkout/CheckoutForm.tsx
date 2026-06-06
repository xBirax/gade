"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, CreditCard, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

interface Props {
  planId: string;
  priceCents: number;
  isLoggedIn: boolean;
}

export function CheckoutForm({ planId, priceCents, isLoggedIn }: Props) {
  const router = useRouter();
  const [loading, setLoading] = React.useState<"card" | "pix" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const startCheckout = async (paymentMethod: "card" | "pix") => {
    if (!isLoggedIn) {
      router.push(`/login?next=/assinar/checkout`);
      return;
    }
    setLoading(paymentMethod);
    setError(null);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, paymentMethod }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao criar assinatura");
        return;
      }
      // Em modo demo (sem MP), vai direto pra sucesso
      if (data.isDemo) {
        toast.success("Assinatura criada em modo demo!");
        router.push(`/minha-conta?welcome=1`);
      } else if (data.initPoint) {
        // Redireciona pro checkout do Mercado Pago
        window.location.href = data.initPoint;
      } else {
        // PIX QR Code na própria página (placeholder)
        toast.info("Modo de pagamento não configurado — ative o Mercado Pago em produção");
        router.push(`/minha-conta?welcome=1`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro de conexão");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold">Forma de pagamento</h3>
        <p className="text-xs text-muted-foreground">
          Você pode mudar a qualquer momento na sua conta.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card
          className="cursor-pointer transition-colors hover:border-primary"
          onClick={() => !loading && startCheckout("card")}
        >
          <CardContent className="flex items-center gap-3 p-4">
            <CreditCard className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">Cartão de crédito</p>
              <p className="text-xs text-muted-foreground">Recorrência automática</p>
            </div>
            {loading === "card" && <Loader2 className="ml-auto h-4 w-4 animate-spin" />}
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer transition-colors hover:border-primary"
          onClick={() => !loading && startCheckout("pix")}
        >
          <CardContent className="flex items-center gap-3 p-4">
            <QrCode className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">PIX</p>
              <p className="text-xs text-muted-foreground">QR code ou copia/cola</p>
            </div>
            {loading === "pix" && <Loader2 className="ml-auto h-4 w-4 animate-spin" />}
          </CardContent>
        </Card>
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>
      )}

      <Button
        size="lg"
        className="w-full"
        disabled={!!loading}
        onClick={() => startCheckout("card")}
      >
        {loading === "card" ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="mr-2 h-4 w-4" />
        )}
        Assinar por {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(priceCents / 100)}/mês
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        Ao assinar, você concorda com os termos. Cancele a qualquer momento.
      </p>
    </div>
  );
}
