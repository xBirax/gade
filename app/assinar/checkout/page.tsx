import { Suspense } from "react";
import { getActivePlans } from "@/lib/subscription-store";
import { getClientSession } from "@/lib/client-auth";
import { Logo } from "@/components/shared/Logo";
import { CheckoutForm } from "./CheckoutForm";
import { isVipEnabled } from "@/lib/env";
import { formatCurrency } from "@/lib/utils";
import { notFound } from "next/navigation";

export default async function CheckoutPage() {
  if (!isVipEnabled()) notFound();

  const [plans, session] = await Promise.all([
    getActivePlans(),
    getClientSession(),
  ]);
  const plan = plans[0]; // só tem 1 no MVP

  if (!plan) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-muted-foreground">Nenhum plano disponível.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-3 sm:px-6">
          <Logo priority width={52} height={52} />
          <h1 className="ml-3 text-sm font-semibold">Checkout VIP</h1>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2 text-primary">
              <CrownIcon />
            </div>
            <div>
              <h2 className="text-xl font-bold">{plan.name}</h2>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
            </div>
          </div>

          <div className="mb-6 rounded-lg bg-muted/30 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Mensalidade</span>
              <span className="text-3xl font-bold text-primary">
                {formatCurrency(plan.price_cents)}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Renova automaticamente todo mês. Cancele quando quiser.
            </p>
          </div>

          {!session && (
            <div className="mb-4 rounded-md border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-700">
              Você precisa estar logado pra finalizar a assinatura.{" "}
              <a href="/login?next=/assinar/checkout" className="font-medium underline">
                Entrar
              </a>{" "}
              ou{" "}
              <a href="/cadastro" className="font-medium underline">
                criar conta
              </a>
              .
            </div>
          )}

          <Suspense fallback={null}>
            <CheckoutForm planId={plan.id} priceCents={plan.price_cents} isLoggedIn={!!session} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

function CrownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M2 20h20" />
      <path d="M2 9l5 5 5-9 5 9 5-5v11H2z" />
    </svg>
  );
}
