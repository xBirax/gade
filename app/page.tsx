import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  HelpCircle,
  Heart,
  Mail,
  MapPin,
  Phone,
  Plus,
  Quote,
  Scissors,
  Shield,
  Sparkles,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ServiceCard } from "@/components/booking/ServiceCard";
import { Logo } from "@/components/shared/Logo";
import { Reveal } from "@/components/shared/Reveal";
import { isVipEnabled } from "@/lib/env";
import { getPublicServicesForDisplay } from "@/lib/public-services";
import { getSiteSettingsForDisplay } from "@/lib/site-settings-store";
import { isDemoMode } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteSettingsForDisplay();
  return {
    title: settings.seoTitle,
    description: settings.seoDescription,
  };
}

export default async function Home() {
  const [{ services, configurationMissing }, { settings, storageError }] =
    await Promise.all([getPublicServicesForDisplay(), getSiteSettingsForDisplay()]);
  const demo = isDemoMode();
  const vipEnabled = isVipEnabled();
  const navItems = vipEnabled
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.href !== "#vip");
  const whatsappFmt = settings.whatsapp
    ? `https://wa.me/55${settings.whatsapp.replace(/\D/g, "")}`
    : "https://wa.me/5511900000000";
  const themeStyle = {
    "--site-accent": settings.themeAccentColor,
    "--site-cream": settings.themeCreamColor,
    "--site-dark": settings.themeDarkColor,
  } as CSSProperties;

  return (
    <main className="min-h-screen bg-background" style={themeStyle}>
      <header className="sticky top-0 z-40 border-b border-gade-gold/15 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-3">
            <Logo priority width={56} height={56} className="transition-transform group-hover:scale-105" />
            <div className="hidden sm:block">
              <p className="font-display text-lg font-bold leading-none tracking-tight">
                {settings.brandName}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                {settings.brandSubtitle}
              </p>
            </div>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-gade-cream hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <Button asChild size="sm" className="rounded-full bg-gade-black px-5 text-white hover:bg-gade-gold hover:text-gade-black">
            <Link href="/agendar">
              Agendar
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      {(demo || configurationMissing || storageError) && (
        <div className="border-b border-amber-500/30 bg-amber-50 px-4 py-2 text-center text-xs text-amber-700 sm:text-sm">
          {configurationMissing || storageError
            ? "Configuracao pendente: Supabase/envs de producao ainda nao foram conectadas."
            : "Modo demo: Supabase nao configurado. Os dados vem de um fallback local."}
        </div>
      )}

      <section className="relative overflow-hidden border-b border-gade-gold/20 bg-gade-cream">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "linear-gradient(rgba(201, 169, 97, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(201, 169, 97, 0.07) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-5 lg:py-24">
          <div className="lg:col-span-3">
            <Reveal>
              <Badge variant="outline" className="mb-6 gap-1.5 border-gade-gold/40 bg-white/60 px-3 py-1 text-xs font-medium text-gade-black">
                <Sparkles className="h-3 w-3 text-gade-gold" />
                {settings.heroBadge}
              </Badge>
            </Reveal>
            <Reveal delay={100}>
              <h1 className="text-balance font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                {settings.heroTitleStart}{" "}
                <em className="text-gade-gold not-italic">
                  {settings.heroTitleHighlight}
                </em>{" "}
                {settings.heroTitleEnd}
              </h1>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
                {settings.heroDescription}
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="rounded-full bg-gade-black px-6 text-white shadow-gade-lift hover:bg-gade-gold hover:text-gade-black">
                  <Link href="/agendar">
                    {settings.primaryCtaLabel}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                {vipEnabled && (
                  <Button asChild size="lg" variant="outline" className="rounded-full border-gade-gold/40 bg-white/60 px-6 hover:border-gade-gold hover:bg-white">
                    <Link href="#vip">
                      <Crown className="mr-2 h-4 w-4 text-gade-gold" />
                      {settings.secondaryCtaLabel}
                    </Link>
                  </Button>
                )}
              </div>
            </Reveal>
            <Reveal delay={400}>
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-gade-gold/20 pt-6">
                <Stat value={settings.statYears} label={settings.statYearsLabel} />
                <Stat value={settings.statClients} label={settings.statClientsLabel} />
                <Stat value={settings.statRating} label={settings.statRatingLabel} />
              </div>
            </Reveal>
          </div>

          <Reveal variant="fade" delay={300} className="lg:col-span-2">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-gade-gold/20 via-transparent to-gade-gold/10 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-gade-gold/25 bg-gradient-to-br from-white via-white to-gade-cream p-10 shadow-gade-lift">
                <Logo priority width={140} height={140} className="mx-auto" />
                <div className="my-4 flex items-center justify-center gap-3">
                  <span className="h-px w-12 bg-gade-gold" />
                  <span className="font-display text-xs uppercase tracking-[0.3em] text-gade-gold">
                    Est. 2018
                  </span>
                  <span className="h-px w-12 bg-gade-gold" />
                </div>
                <h3 className="text-center font-display text-2xl font-bold">
                  {settings.brandName}
                </h3>
                <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground">
                  {settings.brandSubtitle}
                </p>
                <div className="mt-6 space-y-2.5 text-sm">
                  {["Sem precisar ligar", "Confirmacao instantanea", "Lembrete 24h antes", "Cancele em 1 clique"].map((item) => (
                    <div key={item} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-gade-gold" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="servicos" className="border-t border-gade-gold/10 bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow={settings.servicesEyebrow}
            title={settings.servicesTitle}
            description={settings.servicesDescription}
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <Reveal key={service.id} delay={((index + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button asChild size="lg" className="bg-gade-black text-white hover:bg-gade-gold hover:text-gade-black">
              <Link href="/agendar">
                {settings.primaryCtaLabel}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="sobre" className="relative bg-gade-black py-20 text-white sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <Reveal>
            <div>
              <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                {settings.aboutEyebrow}
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                {settings.aboutTitle}
              </h2>
              <div className="mt-6 space-y-4 text-pretty text-lg leading-relaxed text-white/80">
                {settings.aboutBody
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {ABOUT_BADGES.map((item) => (
                  <div key={item.label} className="rounded-lg border border-white/10 bg-white/5 p-3 text-center">
                    <item.icon className="mx-auto h-5 w-5 text-gade-gold" />
                    <p className="mt-1.5 text-xs font-medium leading-tight">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal variant="slide-right" delay={200}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-gade-gold/30 bg-gradient-to-br from-gade-gold/20 to-gade-black shadow-2xl">
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="rounded-full border-2 border-gade-gold bg-gade-black/40 p-6 backdrop-blur">
                  <Scissors className="h-12 w-12 text-gade-gold" />
                </div>
                <p className="mt-6 font-display text-2xl font-bold">
                  {settings.barberCardTitle}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-white/70">
                  {settings.barberCardDescription}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-gade-gold/10 bg-gade-cream py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow={settings.differentialsEyebrow}
            title={settings.differentialsTitle}
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {settings.differentials.map((item, index) => {
              const Icon = DIFFERENTIAL_ICONS[index % DIFFERENTIAL_ICONS.length];
              return (
                <Reveal key={`${item.title}-${index}`} delay={((index + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                  <Card className="group h-full border-2 border-transparent bg-white transition-all hover:-translate-y-1 hover:border-gade-gold/30 hover:shadow-xl">
                    <CardContent className="p-6">
                      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gade-black text-gade-gold transition-transform group-hover:scale-110">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-display text-xl font-bold">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <SectionHeading eyebrow="Passo a passo" title="Agendar leva menos de 1 minuto." />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <Reveal key={step.num} delay={((index + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <div>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gade-black font-display text-2xl font-bold text-gade-gold shadow-lg">
                    {step.num}
                  </div>
                  <h3 className="font-display text-lg font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {vipEnabled && (
        <section id="vip" className="bg-gade-black py-20 text-white sm:py-28">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <Crown className="mx-auto h-12 w-12 text-gade-gold" />
            <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
              Estilo todo mes, sem susto.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/75">
              O Plano VIP volta quando a fase de pagamentos estiver ativada.
            </p>
          </div>
        </section>
      )}

      <section className="bg-gade-cream py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow={settings.testimonialsEyebrow}
            title={settings.testimonialsTitle}
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {settings.testimonials.map((item, index) => (
              <Reveal key={`${item.name}-${index}`} delay={((index + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <Card className="h-full border-2 border-transparent bg-white transition-all hover:-translate-y-1 hover:border-gade-gold/30 hover:shadow-xl">
                  <CardContent className="p-6">
                    <Quote className="h-8 w-8 text-gade-gold/30" />
                    <p className="mt-3 text-pretty text-sm leading-relaxed">{item.text}</p>
                    <div className="mt-5 flex items-center gap-3 border-t border-gade-gold/10 pt-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gade-black font-display text-sm font-bold text-gade-gold">
                        {getInitials(item.name)}
                      </div>
                      <div>
                        <p className="font-display text-sm font-bold leading-none">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{item.role}</p>
                      </div>
                      <div className="ml-auto flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${star < item.stars ? "fill-gade-gold text-gade-gold" : "text-muted"}`}
                          />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <HelpCircle className="mx-auto h-10 w-10 text-gade-gold" />
          <SectionHeading eyebrow={settings.faqEyebrow} title={settings.faqTitle} />
          <div className="mt-12 space-y-3">
            {settings.faqs.map((item, index) => (
              <Reveal key={`${item.question}-${index}`} delay={((index + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <FAQItem q={item.question} a={item.answer} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-gade-black py-20 text-white sm:py-28">
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
            {settings.finalCtaEyebrow}
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
            {settings.finalCtaTitle}
          </h2>
          <p className="mt-4 text-pretty text-lg text-white/70">
            {settings.finalCtaDescription}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="bg-gade-gold text-gade-black hover:bg-white">
              <Link href="/agendar">
                {settings.primaryCtaLabel}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:border-gade-gold hover:bg-gade-gold/10 hover:text-gade-gold">
              <a href={whatsappFmt} target="_blank" rel="noopener noreferrer">
                <Phone className="mr-2 h-4 w-4" />
                Falar no WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </section>

      <footer className="bg-gade-black pb-8 pt-16 text-white/80">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo priority width={40} height={40} />
              <div>
                <p className="font-display text-base font-bold leading-none text-white">
                  {settings.brandName}
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                  {settings.brandSubtitle}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              {settings.footerDescription}
            </p>
          </div>
          <FooterList title="Navegacao">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="text-white/70 hover:text-gade-gold">
                {item.label}
              </a>
            ))}
            <Link href="/agendar" className="text-white/70 hover:text-gade-gold">
              Agendar
            </Link>
          </FooterList>
          <FooterList title="Horario">
            <span>Seg - Sex: 09:00 - 19:00</span>
            <span>Sabado: 09:00 - 14:00</span>
            <span>Domingo: fechado</span>
          </FooterList>
          <FooterList title="Contato">
            <span className="inline-flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gade-gold" />
              {settings.address}
            </span>
            <a href={whatsappFmt} className="inline-flex gap-2 text-white/70 hover:text-gade-gold">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gade-gold" />
              {settings.whatsapp}
            </a>
            <a href={`mailto:${settings.ownerEmail}`} className="inline-flex gap-2 text-white/70 hover:text-gade-gold">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gade-gold" />
              {settings.ownerEmail}
            </a>
          </FooterList>
        </div>
        <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center gap-3 border-t border-white/10 px-4 pt-6 text-center text-xs text-white/40 sm:flex-row sm:justify-between sm:px-6 sm:text-left">
          <p>© {new Date().getFullYear()} {settings.brandName} {settings.brandSubtitle}. Todos os direitos reservados.</p>
          <p><span className="text-gade-gold">✦</span> {settings.footerCredit}</p>
        </div>
      </footer>
    </main>
  );
}

const NAV_ITEMS = [
  { href: "#servicos", label: "Servicos" },
  { href: "#sobre", label: "Sobre" },
  { href: "#vip", label: "VIP" },
];

const DIFFERENTIAL_ICONS = [Clock, Shield, Award, Sparkles, Heart, Scissors];

const ABOUT_BADGES = [
  { icon: Award, label: "Barbeiros certificados" },
  { icon: Shield, label: "Ferramentas esterilizadas" },
  { icon: Heart, label: "Produtos premium" },
  { icon: Clock, label: "Pontualidade" },
];

const STEPS = [
  { num: 1, title: "Escolha o servico", desc: "Corte, barba, sobrancelha, pezinho ou combo." },
  { num: 2, title: "Veja os horarios", desc: "Disponibilidade em tempo real." },
  { num: 3, title: "Confirme seus dados", desc: "Nome, telefone e email opcional." },
  { num: 4, title: "Compareca e relaxe", desc: "A gente manda lembrete antes." },
];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-3xl font-bold text-gade-gold">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <Reveal>
      <div className="text-center">
        <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
          {eyebrow}
        </p>
        <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
          {title}
        </h2>
        {description && (
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </Reveal>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group rounded-xl border border-gade-gold/20 bg-white transition-all open:border-gade-gold/40 open:shadow-md">
      <summary className="flex cursor-pointer items-center justify-between gap-4 p-5 font-display text-base font-bold">
        <span>{q}</span>
        <Plus className="h-5 w-5 shrink-0 text-gade-gold transition-transform group-open:rotate-45" />
      </summary>
      <div className="border-t border-gade-gold/10 px-5 pb-5 pt-4 text-sm leading-relaxed text-muted-foreground">
        {a}
      </div>
    </details>
  );
}

function FooterList({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
        {title}
      </h4>
      <div className="mt-4 flex flex-col gap-2.5 text-sm text-white/70">
        {children}
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
