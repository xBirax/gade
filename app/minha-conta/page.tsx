import { requireClient } from "@/lib/client-auth";
import { getSubscriptionByUserId, getPlanById, getUsageThisMonth } from "@/lib/subscription-store";
import { Logo } from "@/components/shared/Logo";
import { MinhaContaClient } from "./MinhaContaClient";
import { isVipEnabled } from "@/lib/env";
import { formatCurrency, formatDateBR } from "@/lib/utils";
import { notFound } from "next/navigation";

export default async function MinhaContaPage({
  searchParams,
}: {
  searchParams: { welcome?: string };
}) {
  if (!isVipEnabled()) notFound();

  const user = await requireClient();
  const sub = await getSubscriptionByUserId(user.id);
  const plan = sub ? await getPlanById(sub.plan_id) : null;
  const usage = sub ? await getUsageThisMonth(sub.id) : [];

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <Logo priority width={52} height={52} />
            <span className="text-sm font-semibold">Minha conta</span>
          </div>
          <form action="/api/auth/client/logout" method="post">
            <button
              type="submit"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Sair
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Olá, {user.full_name || user.email}!</h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>

        {searchParams.welcome === "1" && sub && (
          <div className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-50 p-4 text-sm text-emerald-700">
            🎉 Bem-vindo ao VIP! Sua assinatura está ativa.
          </div>
        )}

        <MinhaContaClient
          user={user}
          subscription={sub}
          plan={plan}
          usageCount={usage.length}
        />
      </div>
    </main>
  );
}

void formatCurrency;
void formatDateBR;
