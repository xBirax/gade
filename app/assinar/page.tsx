import Link from "next/link";
import { Crown, ArrowLeft, Sparkles, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/shared/Logo";
import { isVipEnabled } from "@/lib/env";
import { formatCurrency } from "@/lib/utils";
import { notFound } from "next/navigation";

export default function AssinarPage() {
  if (!isVipEnabled()) notFound();

  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-primary/10">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Voltar
            </Link>
          </Button>
          <Logo priority width={52} height={52} />
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20">
        <div className="text-center">
          <Badge variant="default" className="mb-4 gap-1.5">
            <Crown className="h-3 w-3" />
            Plano VIP
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Cabelo em dia, barba alinhada.
            <br />
            <span className="text-primary">Todo santo dia.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Serviços ilimitados na GADE Barbearia por{" "}
            <strong className="text-foreground">{formatCurrency(15000)}/mês</strong>.
            Sem fidelidade. Cancela quando quiser.
          </p>
        </div>

        {/* Pricing Card */}
        <Card className="mx-auto mt-10 max-w-md border-primary shadow-2xl">
          <CardContent className="p-8 text-center">
            <Crown className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-4 text-2xl font-bold">VIP Ilimitado</h2>
            <div className="mt-6">
              <span className="text-5xl font-bold text-primary">R$ 150</span>
              <span className="text-muted-foreground">/mês</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Equivale a 1 corte+barba por semana
            </p>

            <ul className="mt-6 space-y-2 text-left">
              <Feature text="Corte masculino" />
              <Feature text="Barba com toalha quente" />
              <Feature text="Sobrancelha" />
              <Feature text="Pezinho" />
              <Feature text="1 serviço por dia (agendamento prévio)" />
              <Feature text="Cancele quando quiser" />
            </ul>

            <Button
              size="lg"
              className="mt-8 w-full"
              disabled
              title="Em breve — assinatura será integrada com Mercado Pago na próxima fase"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Assinar VIP (em breve)
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">
              A integração com Mercado Pago (cartão e PIX) está sendo finalizada.
            </p>
          </CardContent>
        </Card>

        {/* Comparativo */}
        <div className="mt-16">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">Vale a pena?</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold">Cliente avulso</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Vai 1-2x por mês → gasta em média R$ 85 a 170
                </p>
                <p className="mt-4 text-3xl font-bold text-muted-foreground">~R$ 85-170</p>
                <p className="text-xs text-muted-foreground">por mês, variável</p>
              </CardContent>
            </Card>
            <Card className="border-primary">
              <CardContent className="p-6">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">VIP</h3>
                  <Badge className="gap-1">
                    <Star className="h-3 w-3" />
                    Melhor
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Vai 4x+ por mês → valor fixo, sem susto
                </p>
                <p className="mt-4 text-3xl font-bold text-primary">R$ 150</p>
                <p className="text-xs text-muted-foreground">fixo por mês</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <p className="mt-12 text-center text-sm text-muted-foreground">
          Ficou com dúvida? <Link href="/" className="text-foreground underline">Volta pra home</Link> e conhece os serviços avulsos.
        </p>
      </div>
    </main>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-2">
      <Check className="h-4 w-4 shrink-0 text-primary" />
      <span className="text-sm">{text}</span>
    </li>
  );
}
