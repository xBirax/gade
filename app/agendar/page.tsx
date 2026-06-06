import Link from "next/link";
import { ArrowLeft, CalendarCheck, ShieldCheck } from "lucide-react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { Logo } from "@/components/shared/Logo";
import { getPublicServicesForDisplay } from "@/lib/public-services";
import { getSiteSettingsForDisplay } from "@/lib/site-settings-store";
import { isDemoMode } from "@/lib/services";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AgendarPageProps {
  searchParams: {
    servico?: string;
    data?: string;
  };
}

export default async function AgendarPage({ searchParams }: AgendarPageProps) {
  const [{ services, configurationMissing }, { settings }] = await Promise.all([
    getPublicServicesForDisplay(),
    getSiteSettingsForDisplay(),
  ]);
  const demo = isDemoMode();

  return (
    <main className="min-h-screen bg-gade-cream">
      <header className="border-b border-gade-gold/20 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Logo priority width={56} height={56} />
            <div className="hidden sm:block">
              <p className="font-display text-base font-bold leading-none">
                {settings.brandName}
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {settings.brandSubtitle}
              </p>
            </div>
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link href="/">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Voltar
            </Link>
          </Button>
        </div>
      </header>

      <section className="border-b border-gade-gold/15 bg-white/40">
        <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 sm:py-12">
          <Badge variant="outline" className="mb-4 gap-1.5 border-gade-gold/40 bg-white">
            <CalendarCheck className="h-3.5 w-3.5 text-gade-gold" />
            Agendamento online
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-normal sm:text-5xl">
            Escolha seu horario sem ligar.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Selecione o servico, escolha um horario livre e confirme seus dados.
            O processo leva menos de 1 minuto.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-gade-gold/20 bg-white px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-gade-gold" />
              Confirmacao instantanea
            </span>
            <span className="rounded-full border border-gade-gold/20 bg-white px-3 py-1">
              Lembrete 24h antes
            </span>
            <span className="rounded-full border border-gade-gold/20 bg-white px-3 py-1">
              Cancelamento por link
            </span>
          </div>
          {(demo || configurationMissing) && (
            <p className="mx-auto mt-5 max-w-xl rounded-full border border-amber-500/30 bg-amber-50 px-4 py-2 text-xs text-amber-700">
              {configurationMissing
                ? "Configuracao pendente: conecte o Supabase para liberar agendamento real."
                : "Modo demo: os agendamentos nao serao salvos permanentemente."}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <BookingWizard
          services={services}
          initialServiceId={searchParams.servico}
          initialDate={searchParams.data}
        />
      </div>
    </main>
  );
}
