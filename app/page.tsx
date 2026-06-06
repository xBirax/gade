import Link from "next/link";
import {
  Scissors,
  Calendar,
  Crown,
  ArrowRight,
  Star,
  Sparkles,
  Shield,
  Clock,
  Heart,
  Award,
  Quote,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  HelpCircle,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/shared/Logo";
import { ServiceCard } from "@/components/booking/ServiceCard";
import { Reveal } from "@/components/shared/Reveal";
import { isVipEnabled } from "@/lib/env";
import { getPublicServicesForDisplay } from "@/lib/public-services";
import { isDemoMode } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { services, configurationMissing } = await getPublicServicesForDisplay();
  const demo = isDemoMode();
  const vipEnabled = isVipEnabled();
  const navItems = vipEnabled
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.href !== "#vip");
  const faqs = vipEnabled
    ? FAQS
    : FAQS.filter((faq) => !/vip|plano/i.test(`${faq.q} ${faq.a}`));
  const testimonials = vipEnabled
    ? TESTIMONIALS
    : TESTIMONIALS.filter((t) => !/vip|plano/i.test(`${t.role} ${t.text}`));
  const address = process.env.BARBEARIA_ENDERECO ?? "Rua Augusta, 1234 · São Paulo, SP";
  const whatsapp = process.env.BARBEARIA_WHATSAPP ?? "";
  const whatsappFmt = whatsapp
    ? `https://wa.me/55${whatsapp.replace(/\D/g, "")}`
    : "https://wa.me/5511900000000";
  const instagram = "https://instagram.com/gadebarbearia";

  return (
    <main className="min-h-screen bg-background">
      {/* ============================== NAV ============================== */}
      <header className="sticky top-0 z-40 border-b border-gade-gold/15 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-3">
            <Logo priority width={56} height={56} className="transition-transform group-hover:scale-105" />
            <div className="hidden sm:block">
              <p className="font-display text-lg font-bold leading-none tracking-tight">GADE</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Barbearia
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
          <div className="flex items-center gap-2">
            <Button asChild size="sm" className="hidden rounded-full bg-gade-black px-5 text-white shadow-sm hover:bg-gade-gold hover:text-gade-black sm:inline-flex">
              <Link href="/agendar">
                Agendar
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="md:hidden">
              <Link href="/agendar">Agendar</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Demo banner */}
      {(demo || configurationMissing) && (
        <div className="border-b border-amber-500/30 bg-amber-50 px-4 py-2 text-center text-xs text-amber-700 sm:text-sm">
          {configurationMissing
            ? "Configuracao pendente: Supabase/envs de producao ainda nao foram conectadas."
            : "Modo demo: Supabase nao configurado. Os dados vem de um fallback local."}
        </div>
      )}

      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden border-b border-gade-gold/20 bg-gade-cream">
        {/* Patterns de fundo */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "linear-gradient(rgba(201, 169, 97, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(201, 169, 97, 0.07) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-gade-gold/10 blur-3xl" />
        <div className="absolute -right-32 bottom-20 h-96 w-96 rounded-full bg-gade-gold/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Reveal delay={0}>
                <Badge
                  variant="outline"
                  className="mb-6 gap-1.5 border-gade-gold/40 bg-white/60 px-3 py-1 text-xs font-medium text-gade-black"
                >
                  <Sparkles className="h-3 w-3 text-gade-gold" />
                  Desde 2018 cuidando do visual masculino
                </Badge>
              </Reveal>

              <Reveal delay={100}>
                <h1 className="text-balance font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                  Onde <em className="text-gade-gold not-italic">tradição</em> encontra
                  <br />
                  a conveniência moderna.
                </h1>
              </Reveal>

              <Reveal delay={200}>
                <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
                  Cortes clássicos executados com técnica, navalha e os melhores produtos.
                  Sem precisar ligar, sem fila —{" "}
                  <strong className="text-foreground">agende seu horário em 1 minuto</strong> e
                  apareça só pra sentar.
                </p>
              </Reveal>

              <Reveal delay={300}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button
                    asChild
                    size="lg"
                    className="rounded-full bg-gade-black px-6 text-white shadow-gade-lift hover:bg-gade-gold hover:text-gade-black"
                  >
                    <Link href="/agendar">
                      Agendar meu horário
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  {vipEnabled && (
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="rounded-full border-gade-gold/40 bg-white/60 px-6 hover:border-gade-gold hover:bg-white"
                  >
                    <Link href="#vip">
                      <Crown className="mr-2 h-4 w-4 text-gade-gold" />
                      Conheça o VIP
                    </Link>
                  </Button>
                  )}
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-gade-gold/20 pt-6">
                  <div>
                    <p className="font-display text-3xl font-bold text-gade-gold">7+</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                      anos de estrada
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-3xl font-bold text-gade-gold">2.4k+</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                      clientes ativos
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-3xl font-bold text-gade-gold">4.9★</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                      no Google
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Card de marca */}
            <div className="relative lg:col-span-2">
              <Reveal variant="fade" delay={300}>
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-gade-gold/20 via-transparent to-gade-gold/10 blur-2xl" />

                  <div className="relative overflow-hidden rounded-[2rem] border border-gade-gold/25 bg-gradient-to-br from-white via-white to-gade-cream p-10 shadow-gade-lift">
                    <div
                      className="absolute inset-0 opacity-30"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle, #C9A961 0.5px, transparent 0.5px)",
                        backgroundSize: "24px 24px",
                      }}
                    />

                    <div className="relative">
                      <Logo priority width={140} height={140} className="mx-auto" />

                      <div className="my-4 flex items-center justify-center gap-3">
                        <span className="h-px w-12 bg-gade-gold" />
                        <span className="font-display text-xs uppercase tracking-[0.3em] text-gade-gold">
                          Est. 2018
                        </span>
                        <span className="h-px w-12 bg-gade-gold" />
                      </div>

                      <h3 className="text-center font-display text-2xl font-bold">GADE</h3>
                      <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground">
                        Barbearia
                      </p>

                      <div className="mt-6 space-y-2.5 text-sm">
                        {[
                          "Sem precisar ligar",
                          "Confirmação instantânea",
                          "Lembrete 24h antes",
                          "Cancele em 1 clique",
                        ].map((t) => (
                          <div key={t} className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-gade-gold" />
                            <span>{t}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Floating badges */}
                  <div className="absolute -left-6 top-12 hidden -rotate-8 sm:block">
                    <div className="rounded-2xl border border-gade-gold/50 bg-white/95 px-4 py-3 shadow-gade-soft backdrop-blur">
                      <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 fill-gade-gold text-gade-gold" />
                        <div>
                          <p className="font-display text-lg font-bold leading-none">4.9</p>
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            +500 reviews
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {vipEnabled && (
                  <div className="absolute -right-4 bottom-12 hidden rotate-6 sm:block">
                    <div className="rounded-2xl border-2 border-gade-black bg-gade-black px-4 py-3 text-white shadow-lg">
                      <div className="flex items-center gap-2">
                        <Crown className="h-5 w-5 text-gade-gold" />
                        <div>
                          <p className="font-display text-sm font-bold leading-none">Plano VIP</p>
                          <p className="text-[10px] uppercase tracking-wide text-white/60">
                            ilimitado
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  )}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== SERVIÇOS ============================== */}
      <section id="servicos" className="border-t border-gade-gold/10 bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center">
              <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                O que oferecemos
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                Serviços com técnica, <em className="text-gade-gold not-italic">não pressa</em>.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground">
                Cada corte é executado por um barbeiro certificado, com produtos profissionais
                importados e ferramentas esterilizadas em autoclave.
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={((i + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <ServiceCard service={s} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={300}>
            <div className="mt-12 text-center">
              <Button asChild size="lg" className="bg-gade-black text-white hover:bg-gade-gold hover:text-gade-black">
                <Link href="/agendar">
                  Quero agendar agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <p className="mt-3 text-sm text-muted-foreground">
                Resposta em até <strong>5 segundos</strong> · sem espera no balcão
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== SOBRE ============================== */}
      <section id="sobre" className="relative bg-gade-black py-20 text-white sm:py-28">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle, #C9A961 0.5px, transparent 0.5px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <div>
                <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                  Quem está por trás
                </p>
                <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                  Mais que corte. Uma <em className="text-gade-gold not-italic">experiência</em>.
                </h2>
                <div className="mt-6 space-y-4 text-pretty text-lg leading-relaxed text-white/80">
                  <p>
                    A <strong className="text-gade-gold">GADE</strong> nasceu em 2018 do inconformismo com
                    barbearias genéricas. Queríamos um lugar que respeitasse o tempo do
                    cliente e a tradição do ofício.
                  </p>
                  <p>
                    Hoje somos referência em corte masculino na região, com mais de{" "}
                    <strong className="text-gade-gold">2.400 clientes ativos</strong> e um programa
                    VIP que virou modelo: assinatura mensal com serviços ilimitados, sem
                    fidelidade, sem letra miúda.
                  </p>
                  <p>
                    Trabalhamos com navalha, tesoura, máquina e produtos das melhores marcas
                    (American Crew, Suavecito, Reuzel). Cada ferramenta é{" "}
                    <strong className="text-gade-gold">esterilizada em autoclave</strong> entre
                    clientes.
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { icon: Award, label: "Barbeiros certificados" },
                    { icon: Shield, label: "Ferramentas esterilizadas" },
                    { icon: Heart, label: "Produtos premium" },
                    { icon: Clock, label: "Pontualidade britânica" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-white/10 bg-white/5 p-3 text-center"
                    >
                      <item.icon className="mx-auto h-5 w-5 text-gade-gold" />
                      <p className="mt-1.5 text-xs font-medium leading-tight">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal variant="slide-right" delay={200}>
              <div className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-gade-gold/30 bg-gradient-to-br from-gade-gold/20 to-gade-black shadow-2xl">
                  <div
                    className="absolute inset-0 opacity-30"
                    style={{
                      backgroundImage:
                        "linear-gradient(rgba(201, 169, 97, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(201, 169, 97, 0.1) 1px, transparent 1px)",
                      backgroundSize: "60px 60px",
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                    <div className="rounded-full border-2 border-gade-gold bg-gade-black/40 p-6 backdrop-blur">
                      <Scissors className="h-12 w-12 text-gade-gold" />
                    </div>
                    <p className="mt-6 font-display text-2xl font-bold">O barbeiro</p>
                    <div className="my-4 flex items-center justify-center gap-3">
                      <span className="h-1 w-1 rounded-full bg-gade-gold" />
                    </div>
                    <p className="text-sm leading-relaxed text-white/70">
                      7 anos de experiência em cortes clássicos, dégradê, navalhado e barbas
                      desenhadas. Formado pela escola [nome] e especializado em [técnica].
                    </p>
                    <p className="mt-4 text-xs uppercase tracking-[0.2em] text-gade-gold">
                      — Foto em breve
                    </p>
                  </div>
                </div>

                <div className="absolute -bottom-6 -right-6 -rotate-3 rounded-xl border border-gade-gold/30 bg-white px-4 py-3 text-gade-black shadow-xl">
                  <p className="font-display text-lg font-bold italic">&quot;Estilo e detalhe&quot;</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== DIFERENCIAIS ============================== */}
      <section className="border-t border-gade-gold/10 bg-gade-cream py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center">
              <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                Por que nos escolher
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                Seis motivos pra agendar hoje.
              </h2>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {DIFERENCIAIS.map((d, i) => (
              <Reveal key={d.title} delay={((i + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <Card className="group h-full border-2 border-transparent bg-white transition-all hover:-translate-y-1 hover:border-gade-gold/30 hover:shadow-xl">
                  <CardContent className="p-6">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gade-black text-gade-gold transition-transform group-hover:scale-110">
                      <d.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-xl font-bold">{d.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.desc}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== COMO FUNCIONA ============================== */}
      <section className="bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center">
              <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                Passo a passo
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                Agendar leva menos de 1 minuto.
              </h2>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <Reveal key={step.num} delay={((i + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <div className="relative">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gade-black font-display text-2xl font-bold text-gade-gold shadow-lg">
                    {step.num}
                  </div>
                  <h3 className="font-display text-lg font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={300}>
            <div className="mt-12 text-center">
              <Button asChild size="lg" className="bg-gade-black text-white hover:bg-gade-gold hover:text-gade-black">
                <Link href="/agendar">
                  Começar agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== VIP ============================== */}
      {vipEnabled && (
      <section
        id="vip"
        className="relative overflow-hidden bg-gradient-to-br from-gade-black via-gade-black to-gade-gold/30 py-20 text-white sm:py-28"
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle, #C9A961 0.5px, transparent 0.5px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-gade-gold/20 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center">
              <Crown className="mx-auto h-12 w-12 text-gade-gold" />
              <p className="mt-4 font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                Programa VIP
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                Estilo todo mês, <em className="text-gade-gold not-italic">sem susto</em>.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-white/80">
                Por <strong className="text-gade-gold">R$ 150/mês</strong>, você tem serviços
                ilimitados (1 por dia, basta agendar). Cancele quando quiser, sem multa, sem
                ligação, sem letra miúda.
              </p>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <VIPComparison
                title="Cliente avulso"
                subtitle="Sem compromisso"
                price="R$ 85 – 170"
                period="por mês, variável"
                features={[
                  { text: "Vai 1-2x por mês", included: true },
                  { text: "Corte + barba avulso", included: true },
                  { text: "Sem desconto em produtos", included: false },
                  { text: "Sem prioridade de agenda", included: false },
                  { text: "Cancela até 2h antes sem custo", included: true },
                  { text: "Sem fidelidade", included: true },
                ]}
                tone="muted"
              />
              <VIPComparison
                title="VIP Ilimitado"
                subtitle="Para quem cuida do visual toda semana"
                price="R$ 150"
                period="fixo por mês"
                features={[
                  { text: "Vai quantas vezes quiser (1/dia)", included: true, highlight: true },
                  { text: "Corte, barba, sobrancelha, pezinho", included: true },
                  { text: "20% off em produtos e extras", included: true },
                  { text: "Prioridade na agenda", included: true, highlight: true },
                  { text: "Cancele quando quiser, sem multa", included: true, highlight: true },
                  { text: "Bônus de aniversário: corte grátis", included: true },
                ]}
                tone="primary"
                badge="RECOMENDADO"
              />
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div className="mt-12 flex flex-col items-center gap-2 text-center">
              <Button asChild size="lg" className="bg-gade-gold text-gade-black hover:bg-white">
                <Link href="/assinar">
                  Quero ser VIP
                  <Crown className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <p className="max-w-md text-sm text-white/60">
                Equivale a 1 corte+barba por semana com 17% de desconto. Sem fidelidade, sem letra miúda.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
      )}

      {/* ============================== DEPOIMENTOS ============================== */}
      <section className="bg-gade-cream py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center">
              <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                Depoimentos
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                O que dizem os clientes.
              </h2>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={((i + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <Card className="h-full border-2 border-transparent bg-white transition-all hover:-translate-y-1 hover:border-gade-gold/30 hover:shadow-xl">
                  <CardContent className="p-6">
                    <Quote className="h-8 w-8 text-gade-gold/30" />
                    <p className="mt-3 text-sm leading-relaxed text-pretty">{t.text}</p>
                    <div className="mt-5 flex items-center gap-3 border-t border-gade-gold/10 pt-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gade-black font-display text-sm font-bold text-gade-gold">
                        {t.initials}
                      </div>
                      <div>
                        <p className="font-display text-sm font-bold leading-none">{t.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{t.role}</p>
                      </div>
                      <div className="ml-auto flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <Star
                            key={j}
                            className={`h-3.5 w-3.5 ${j < t.stars ? "fill-gade-gold text-gade-gold" : "text-muted"}`}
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

      {/* ============================== FAQ ============================== */}
      <section className="bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center">
              <HelpCircle className="mx-auto h-10 w-10 text-gade-gold" />
              <p className="mt-4 font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
                Perguntas frequentes
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
                Tirou suas dúvidas?
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 space-y-3">
            {faqs.map((faq, i) => (
              <Reveal key={faq.q} delay={((i + 1) * 100) as 100 | 200 | 300 | 400 | 500}>
                <FAQItem q={faq.q} a={faq.a} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== CTA FINAL ============================== */}
      <section className="relative overflow-hidden bg-gade-black py-20 text-white sm:py-28">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(rgba(201, 169, 97, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(201, 169, 97, 0.08) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-gade-gold/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Reveal>
            <p className="font-display text-sm uppercase tracking-[0.3em] text-gade-gold">
              Próximo passo
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
              Seu próximo corte está a 1 minuto.
            </h2>
            <p className="mt-4 text-pretty text-lg text-white/70">
              Escolhe o serviço, vê os horários livres, e pronto. Sem ligar, sem fila.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="bg-gade-gold text-gade-black hover:bg-white">
                <Link href="/agendar">
                  Agendar agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:border-gade-gold hover:bg-gade-gold/10 hover:text-gade-gold"
              >
                <a href={whatsappFmt} target="_blank" rel="noopener noreferrer">
                  <Phone className="mr-2 h-4 w-4" />
                  Falar no WhatsApp
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== FOOTER ============================== */}
      <footer className="bg-gade-black pb-8 pt-16 text-white/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5">
                <Logo priority width={40} height={40} />
                <div>
                  <p className="font-display text-base font-bold leading-none text-white">GADE</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">Barbearia</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-white/60">
                Estilo, tradição e agendamento sem fricção. Cortes clássicos executados por
                barbeiros certificados desde 2018.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-white/10 p-2 transition-colors hover:border-gade-gold hover:text-gade-gold"
                  aria-label="Instagram"
                >
                  <span className="font-display text-sm">@</span>
                </a>
                <a
                  href={whatsappFmt}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-white/10 p-2 transition-colors hover:border-gade-gold hover:text-gade-gold"
                  aria-label="WhatsApp"
                >
                  <Phone className="h-4 w-4" />
                </a>
                <a
                  href="mailto:contato@gadebarbearia.com.br"
                  className="rounded-md border border-white/10 p-2 transition-colors hover:border-gade-gold hover:text-gade-gold"
                  aria-label="Email"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Navegação
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-white/70 transition-colors hover:text-gade-gold"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link href="/agendar" className="text-white/70 transition-colors hover:text-gade-gold">
                    Agendar
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Horário
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li className="flex items-center justify-between text-white/70">
                  <span>Seg – Sex</span>
                  <span className="text-white">09:00 – 19:00</span>
                </li>
                <li className="flex items-center justify-between text-white/70">
                  <span>Sábado</span>
                  <span className="text-white">09:00 – 14:00</span>
                </li>
                <li className="flex items-center justify-between text-white/70">
                  <span>Domingo</span>
                  <span className="text-gade-gold">Fechado</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Contato
              </h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-2 text-white/70">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gade-gold" />
                  <span>{address}</span>
                </li>
                {whatsapp && (
                  <li className="flex items-start gap-2 text-white/70">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gade-gold" />
                    <a href={whatsappFmt} className="hover:text-gade-gold">
                      {whatsapp}
                    </a>
                  </li>
                )}
                <li className="flex items-start gap-2 text-white/70">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gade-gold" />
                  <a href="mailto:contato@gadebarbearia.com.br" className="hover:text-gade-gold">
                    contato@gadebarbearia.com.br
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center gap-3 border-t border-white/10 pt-6 text-center text-xs text-white/40 sm:flex-row sm:justify-between sm:text-left">
            <p>© {new Date().getFullYear()} GADE Barbearia. Todos os direitos reservados.</p>
            <p>
              Feito com <span className="text-gade-gold">✦</span> por um time que respeita seu tempo
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

// =====================================================================
// Sub-componentes
// =====================================================================

const NAV_ITEMS = [
  { href: "#servicos", label: "Serviços" },
  { href: "#sobre", label: "Sobre" },
  { href: "#vip", label: "VIP" },
];

const DIFERENCIAIS = [
  {
    icon: Clock,
    title: "Pontualidade britânica",
    desc: "Se seu horário é 14h, você senta às 14h. Sem ficar esperando mudo no balcão.",
  },
  {
    icon: Shield,
    title: "Ferramentas esterilizadas",
    desc: "Navalha, tesoura e máquina passam por autoclave a cada uso. Sem exceção.",
  },
  {
    icon: Award,
    title: "Produtos premium",
    desc: "Trabalhamos só com American Crew, Suavecito, Reuzel. Pele e cabelo agradecem.",
  },
  {
    icon: Crown,
    title: "Programa VIP inteligente",
    desc: "R$ 150/mês e você corta/barba à vontade. Sem fidelidade, sem ligar, sem letra miúda.",
  },
  {
    icon: Sparkles,
    title: "Atendimento sem fricção",
    desc: "Agende em 1 minuto pelo celular, receba confirmação instantânea, cancele em 1 clique.",
  },
  {
    icon: Heart,
    title: "Atmosfera de barbearia clássica",
    desc: "Bancada de madeira, jazz tocando, café na chegada. Aqui você respira antes de voltar pra rua.",
  },
];

const STEPS = [
  { num: 1, title: "Escolha o serviço", desc: "Corte, barba, sobrancelha, pezinho ou combo." },
  { num: 2, title: "Veja os horários", desc: "Em tempo real, direto da agenda do barbeiro. Sem ligar." },
  { num: 3, title: "Confirme seu nome", desc: "Nome, telefone, email (opcional). Leva 30 segundos." },
  { num: 4, title: "Compareça e relaxe", desc: "A gente manda lembrete 24h antes. Você só chega e senta." },
];

const TESTIMONIALS = [
  {
    name: "Rafael Mendes",
    initials: "RM",
    role: "Cliente há 3 anos · Plano VIP",
    stars: 5,
    text: "Melhor barbearia que já fui em SP. Pontualidade absurda (chego 14h, sento 14h), ambiente massa, e o barbeiro entende o que eu quero sem eu precisar explicar 3 vezes. O programa VIP vale cada centavo — vou 2x por semana e saiu R$ 7,50 por visita.",
  },
  {
    name: "Bruno Cavalcanti",
    initials: "BC",
    role: "Cliente há 1 ano",
    stars: 5,
    text: "O que me ganhou foi a praticidade. Antes eu perdia 20min no telefone tentando marcar. Agora abro o app, escolho, e pronto. O corte é impecável, as ferramentas são visivelmente limpas, e o café na chegada é um toque que faz diferença.",
  },
  {
    name: "Diego Santos",
    initials: "DS",
    role: "Primeira visita em 2024",
    stars: 5,
    text: "Ia em outra barbearia há 5 anos, mas o sistema de agendamento da GADE me fez trocar. Sem fila, sem espera, sem surpresa na conta. O corte degradê com navalhado ficou perfeito. Virei cliente.",
  },
];

const FAQS = [
  {
    q: "Preciso ligar pra agendar?",
    a: "Não. Todo o processo é online: escolha o serviço, veja os horários livres em tempo real, confirme e pronto. A confirmação chega por email na hora. Se preferir, também temos WhatsApp pra quem é old school.",
  },
  {
    q: "E se eu precisar cancelar?",
    a: "Cancele em 1 clique pelo link no email de confirmação (ou na sua área VIP). Cancelou com 2h de antecedência = sem cobrança. Em cima da hora, só chama no WhatsApp que a gente resolve.",
  },
  {
    q: "Como funciona o Plano VIP?",
    a: "Você paga R$ 150 por mês e tem acesso a TODOS os serviços (corte, barba, sobrancelha, pezinho) — pode vir quantas vezes quiser, respeitando o limite de 1 serviço por dia. Cancele quando quiser pelo seu painel, sem multa. Pagamento via cartão de crédito ou PIX com débito automático.",
  },
  {
    q: "Aceita cartão / PIX / dinheiro?",
    a: "Cartão (débito e crédito), PIX e dinheiro. Para avulsos, paga no local. Para o Plano VIP, é cartão recorrente ou PIX com débito automático (Mercado Pago).",
  },
  {
    q: "Posso levar meu filho / meu pai?",
    a: "Pode! Traga a família. Cada um agenda o próprio horário, mas avisamos com antecedência pra encaixar todo mundo no mesmo dia se preferir vir junto.",
  },
  {
    q: "Vocês fazem barba com toalha quente?",
    a: "Sim, é parte do serviço de Barba incluso no preço. Toalha quente, navalha, creme hidratante e finalização com balm.",
  },
];

function VIPComparison({
  title,
  subtitle,
  price,
  period,
  features,
  tone,
  badge,
}: {
  title: string;
  subtitle?: string;
  price: string;
  period: string;
  features: { text: string; included: boolean; highlight?: boolean }[];
  tone: "primary" | "muted";
  badge?: string;
}) {
  return (
    <div
      className={`relative flex h-full flex-col rounded-3xl border-2 p-8 transition-all ${
        tone === "primary"
          ? "border-gade-gold bg-gradient-to-br from-gade-gold/20 to-gade-gold/5 shadow-2xl"
          : "border-white/10 bg-white/5"
      }`}
    >
      {badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="rounded-full bg-gade-gold px-4 py-1 font-display text-xs font-bold uppercase tracking-wider text-gade-black shadow-lg">
            {badge}
          </span>
        </div>
      )}

      <div className="flex-1">
        <h3 className="font-display text-2xl font-bold">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-white/70">{subtitle}</p>}

        <div className="mt-5 flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold sm:text-4xl">{price}</span>
          <span className="text-sm text-white/60">/ {period}</span>
        </div>

        <div className="mt-6 h-px w-full bg-white/10" />

        <ul className="mt-6 space-y-3">
          {features.map((f) => (
            <li
              key={f.text}
              className={`flex items-start gap-2.5 text-sm ${
                f.highlight ? "text-white font-medium" : "text-white/80"
              }`}
            >
              {f.included ? (
                <CheckCircle2
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    f.highlight ? "text-gade-gold" : "text-gade-gold/70"
                  }`}
                />
              ) : (
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-white/20" />
              )}
              <span className={f.included ? "" : "line-through opacity-50"}>
                {f.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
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
