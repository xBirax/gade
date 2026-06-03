import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/Logo";

/**
 * Placeholder da landing page.
 * A versão completa (com hero, lista de serviços, links sociais)
 * será implementada na track "UI pública" — este stub garante
 * que o build passa e o dev server responde em "/".
 */
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 text-foreground">
      <Logo priority width={160} height={160} />
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          GADE Barbearia
        </h1>
        <p className="mt-3 text-muted-foreground">
          Webapp de agendamentos + assinatura VIP.
          <br />
          Fundação pronta — próximas tracks entregam a UI pública.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/agendar">Agendar agora</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/assinar">Conhecer o VIP</Link>
        </Button>
      </div>
    </main>
  );
}
