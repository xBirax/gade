import type { LucideIcon } from "lucide-react";

export type SiteDifferential = {
  title: string;
  description: string;
};

export type SiteTestimonial = {
  name: string;
  role: string;
  text: string;
  stars: number;
};

export type SiteFaq = {
  question: string;
  answer: string;
};

export type SiteSettings = {
  brandName: string;
  brandSubtitle: string;
  heroBadge: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroTitleEnd: string;
  heroDescription: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  statYears: string;
  statYearsLabel: string;
  statClients: string;
  statClientsLabel: string;
  statRating: string;
  statRatingLabel: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesDescription: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutBody: string;
  barberCardTitle: string;
  barberCardDescription: string;
  differentialsEyebrow: string;
  differentialsTitle: string;
  differentials: SiteDifferential[];
  testimonialsEyebrow: string;
  testimonialsTitle: string;
  testimonials: SiteTestimonial[];
  faqEyebrow: string;
  faqTitle: string;
  faqs: SiteFaq[];
  finalCtaEyebrow: string;
  finalCtaTitle: string;
  finalCtaDescription: string;
  footerDescription: string;
  footerCredit: string;
  whatsapp: string;
  address: string;
  ownerEmail: string;
  instagramUrl: string;
  seoTitle: string;
  seoDescription: string;
  themeAccentColor: string;
  themeCreamColor: string;
  themeDarkColor: string;
};

export type SiteDifferentialWithIcon = SiteDifferential & {
  icon?: LucideIcon;
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "GADE",
  brandSubtitle: "Barbearia",
  heroBadge: "Desde 2018 cuidando do visual masculino",
  heroTitleStart: "Onde",
  heroTitleHighlight: "tradicao",
  heroTitleEnd: "encontra a conveniencia moderna.",
  heroDescription:
    "Cortes classicos executados com tecnica, navalha e os melhores produtos. Sem precisar ligar, sem fila - agende seu horario em 1 minuto e apareca so pra sentar.",
  primaryCtaLabel: "Agendar meu horario",
  secondaryCtaLabel: "Conheca o VIP",
  statYears: "7+",
  statYearsLabel: "anos de estrada",
  statClients: "2.4k+",
  statClientsLabel: "clientes ativos",
  statRating: "4.9*",
  statRatingLabel: "no Google",
  servicesEyebrow: "O que oferecemos",
  servicesTitle: "Servicos com tecnica, nao pressa.",
  servicesDescription:
    "Cada corte e executado por um barbeiro certificado, com produtos profissionais importados e ferramentas esterilizadas.",
  aboutEyebrow: "Quem esta por tras",
  aboutTitle: "Mais que corte. Uma experiencia.",
  aboutBody:
    "A GADE nasceu em 2018 para respeitar o tempo do cliente e a tradicao do oficio.\n\nHoje somos referencia em corte masculino na regiao, com atendimento pontual, produtos premium e agendamento online.\n\nTrabalhamos com navalha, tesoura, maquina e ferramentas esterilizadas entre clientes.",
  barberCardTitle: "O barbeiro",
  barberCardDescription:
    "Especialista em cortes classicos, degrade, navalhado e barbas desenhadas. Atualize este texto no Studio do Site.",
  differentialsEyebrow: "Por que nos escolher",
  differentialsTitle: "Seis motivos pra agendar hoje.",
  differentials: [
    {
      title: "Pontualidade britanica",
      description: "Se seu horario e 14h, voce senta as 14h. Sem espera no balcao.",
    },
    {
      title: "Ferramentas esterilizadas",
      description: "Navalha, tesoura e maquina recebem cuidado entre cada atendimento.",
    },
    {
      title: "Produtos premium",
      description: "Acabamento com produtos profissionais para pele, barba e cabelo.",
    },
    {
      title: "Atendimento sem friccao",
      description: "Agende pelo celular, receba confirmacao e lembrete automatico.",
    },
    {
      title: "Barbearia classica",
      description: "Ambiente pensado para voce respirar antes de voltar para a rua.",
    },
    {
      title: "Experiencia consistente",
      description: "Servicos padronizados para o cliente saber o que esperar sempre.",
    },
  ],
  testimonialsEyebrow: "Depoimentos",
  testimonialsTitle: "O que dizem os clientes.",
  testimonials: [
    {
      name: "Rafael Mendes",
      role: "Cliente ha 3 anos",
      stars: 5,
      text: "Melhor barbearia que ja fui. Pontualidade absurda, ambiente bom e corte impecavel.",
    },
    {
      name: "Bruno Cavalcanti",
      role: "Cliente recorrente",
      stars: 5,
      text: "O que me ganhou foi a praticidade. Abro o site, escolho o horario e pronto.",
    },
    {
      name: "Diego Santos",
      role: "Cliente desde 2024",
      stars: 5,
      text: "Sem fila, sem surpresa na conta e com acabamento muito bem feito.",
    },
  ],
  faqEyebrow: "Perguntas frequentes",
  faqTitle: "Tirou suas duvidas?",
  faqs: [
    {
      question: "Preciso ligar pra agendar?",
      answer:
        "Nao. Todo o processo e online: escolha o servico, veja os horarios livres e confirme.",
    },
    {
      question: "E se eu precisar cancelar?",
      answer:
        "Use o link de cancelamento enviado na confirmacao ou chame no WhatsApp.",
    },
    {
      question: "Aceita cartao, PIX ou dinheiro?",
      answer: "Sim. O pagamento dos servicos avulsos pode ser feito no local.",
    },
  ],
  finalCtaEyebrow: "Proximo passo",
  finalCtaTitle: "Seu proximo corte esta a 1 minuto.",
  finalCtaDescription:
    "Escolha o servico, veja os horarios livres e confirme. Sem ligar, sem fila.",
  footerDescription:
    "Estilo, tradicao e agendamento sem friccao. Cortes classicos executados por barbeiros certificados.",
  footerCredit: "Feito por um time que respeita seu tempo",
  whatsapp: "5511900000000",
  address: "Rua Augusta, 1234 - Sao Paulo, SP",
  ownerEmail: "contato@gadebarbearia.com.br",
  instagramUrl: "https://instagram.com/gadebarbearia",
  seoTitle: "GADE Barbearia - Agendamento Online",
  seoDescription:
    "Barbearia tradicional com agendamento em 1 minuto pelo celular. Corte, barba e acabamento com horario online.",
  themeAccentColor: "#C9A961",
  themeCreamColor: "#F5F0E8",
  themeDarkColor: "#0A0A0A",
};

function pickString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function normalizeDifferentials(value: unknown): SiteDifferential[] {
  if (!Array.isArray(value)) return DEFAULT_SITE_SETTINGS.differentials;
  const items = value
    .map((item) => ({
      title: pickString((item as { title?: unknown })?.title, ""),
      description: pickString((item as { description?: unknown })?.description, ""),
    }))
    .filter((item) => item.title && item.description);
  return items.length ? items.slice(0, 6) : DEFAULT_SITE_SETTINGS.differentials;
}

function normalizeTestimonials(value: unknown): SiteTestimonial[] {
  if (!Array.isArray(value)) return DEFAULT_SITE_SETTINGS.testimonials;
  const items = value
    .map((item) => ({
      name: pickString((item as { name?: unknown })?.name, ""),
      role: pickString((item as { role?: unknown })?.role, ""),
      text: pickString((item as { text?: unknown })?.text, ""),
      stars:
        typeof (item as { stars?: unknown })?.stars === "number"
          ? Math.min(5, Math.max(1, Math.round((item as { stars: number }).stars)))
          : 5,
    }))
    .filter((item) => item.name && item.text);
  return items.length ? items.slice(0, 6) : DEFAULT_SITE_SETTINGS.testimonials;
}

function normalizeFaqs(value: unknown): SiteFaq[] {
  if (!Array.isArray(value)) return DEFAULT_SITE_SETTINGS.faqs;
  const items = value
    .map((item) => ({
      question: pickString((item as { question?: unknown })?.question, ""),
      answer: pickString((item as { answer?: unknown })?.answer, ""),
    }))
    .filter((item) => item.question && item.answer);
  return items.length ? items.slice(0, 8) : DEFAULT_SITE_SETTINGS.faqs;
}

export function normalizeSiteSettings(value: unknown): SiteSettings {
  const source =
    value && typeof value === "object" ? (value as Partial<SiteSettings>) : {};

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...source,
    brandName: pickString(source.brandName, DEFAULT_SITE_SETTINGS.brandName),
    brandSubtitle: pickString(source.brandSubtitle, DEFAULT_SITE_SETTINGS.brandSubtitle),
    differentials: normalizeDifferentials(source.differentials),
    testimonials: normalizeTestimonials(source.testimonials),
    faqs: normalizeFaqs(source.faqs),
  };
}
