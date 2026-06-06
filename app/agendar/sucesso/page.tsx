import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Calendar, MapPin, Scissors, MessageCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/shared/Logo";
import { SuccessActions } from "./SuccessActions";
import { formatCurrency, formatDateTimeBR, formatPhone } from "@/lib/utils";

interface SucessoPageProps {
  searchParams: {
    id?: string;
    cancelToken?: string;
    serviceName?: string;
    startsAt?: string;
    endsAt?: string;
    clientName?: string;
    clientPhone?: string;
    clientEmail?: string;
    price?: string;
    isDemo?: string;
  };
}

function buildGoogleCalendarLink(opts: {
  title: string;
  startISO: string;
  endISO: string;
  details: string;
}) {
  const format = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: opts.title,
    dates: `${format(opts.startISO)}/${format(opts.endISO)}`,
    details: opts.details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function buildWhatsAppLink(phone: string, message: string) {
  const cleanPhone = phone.replace(/\D/g, "");
  return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export default function SucessoPage({ searchParams }: SucessoPageProps) {
  const {
    id,
    serviceName,
    startsAt,
    endsAt,
    clientName,
    clientPhone,
    price,
    isDemo,
  } = searchParams;

  const allGood = id && serviceName && startsAt && endsAt && clientName;

  if (!allGood) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h1 className="text-xl font-semibold">Agendamento não encontrado</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Verifique o link ou tente agendar novamente.
            </p>
            <Button asChild className="mt-4">
              <Link href="/agendar">Agendar novamente</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const isDemoMode = isDemo === "1";

  const gcalLink = buildGoogleCalendarLink({
    title: `${serviceName} — GADE Barbearia`,
    startISO: startsAt,
    endISO: endsAt,
    details: `Agendamento confirmado na GADE Barbearia. ID: ${id}`,
  });

  const waMessage =
    `Olá! Acabei de agendar na GADE Barbearia:\n\n` +
    `✂️ ${serviceName}\n` +
    `📅 ${formatDateTimeBR(startsAt)}\n` +
    `\nAté lá!`;

  const shopWhatsApp = process.env.BARBEARIA_WHATSAPP ?? "";
  const waLink = shopWhatsApp
    ? buildWhatsAppLink(shopWhatsApp, waMessage)
    : "#";

  const address = process.env.BARBEARIA_ENDERECO ?? "Endereço a confirmar";

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-3 sm:px-6">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Voltar
            </Link>
          </Button>
          <div className="ml-auto">
            <Logo priority width={52} height={52} />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="text-center">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Agendamento confirmado!</h1>
          <p className="mt-2 text-muted-foreground">
            {clientName}, seu horário tá marcado. Te esperamos!
          </p>
          {isDemoMode && (
            <p className="mt-3 text-xs text-amber-600">
              ⚠️ Modo demo: este agendamento não foi salvo permanentemente.
            </p>
          )}
        </div>

        <Card className="mt-8">
          <CardContent className="space-y-4 p-6">
            <Row icon={<Scissors className="h-5 w-5" />} label="Serviço" value={serviceName!} />
            <Row icon={<Calendar className="h-5 w-5" />} label="Data e hora" value={formatDateTimeBR(startsAt!)} />
            {price && (
              <Row icon={<span className="font-semibold">R$</span>} label="Valor" value={formatCurrency(Number(price))} />
            )}
            <Row icon={<MapPin className="h-5 w-5" />} label="Endereço" value={address} />
          </CardContent>
        </Card>

        <Suspense fallback={null}>
          <SuccessActions
            gcalLink={gcalLink}
            waLink={waLink}
            shopWhatsApp={shopWhatsApp}
            clientPhone={clientPhone ?? ""}
            serviceName={serviceName!}
            startsAt={startsAt!}
            clientName={clientName!}
          />
        </Suspense>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Te enviamos um email de confirmação{" "}
          {clientPhone ? "e o link pra cancelar pelo WhatsApp" : ""}.
          Qualquer coisa é só chamar!
        </p>
      </div>
    </main>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0 text-muted-foreground">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
