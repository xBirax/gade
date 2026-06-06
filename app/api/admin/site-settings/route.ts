import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeSiteSettings } from "@/lib/site-settings";
import { updateSiteSettingsAdmin } from "@/lib/site-settings-store";

const colorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use uma cor em hexadecimal, ex: #C9A961");

const differentialSchema = z.object({
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().min(8).max(240),
});

const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().max(120),
  text: z.string().trim().min(8).max(420),
  stars: z.number().int().min(1).max(5),
});

const faqSchema = z.object({
  question: z.string().trim().min(4).max(140),
  answer: z.string().trim().min(8).max(520),
});

const settingsSchema = z.object({
  brandName: z.string().trim().min(2).max(40),
  brandSubtitle: z.string().trim().min(2).max(60),
  heroBadge: z.string().trim().min(2).max(120),
  heroTitleStart: z.string().trim().min(2).max(80),
  heroTitleHighlight: z.string().trim().min(2).max(80),
  heroTitleEnd: z.string().trim().min(2).max(120),
  heroDescription: z.string().trim().min(20).max(520),
  primaryCtaLabel: z.string().trim().min(2).max(40),
  secondaryCtaLabel: z.string().trim().min(2).max(40),
  statYears: z.string().trim().min(1).max(20),
  statYearsLabel: z.string().trim().min(2).max(40),
  statClients: z.string().trim().min(1).max(20),
  statClientsLabel: z.string().trim().min(2).max(40),
  statRating: z.string().trim().min(1).max(20),
  statRatingLabel: z.string().trim().min(2).max(40),
  servicesEyebrow: z.string().trim().min(2).max(80),
  servicesTitle: z.string().trim().min(4).max(140),
  servicesDescription: z.string().trim().min(10).max(360),
  aboutEyebrow: z.string().trim().min(2).max(80),
  aboutTitle: z.string().trim().min(4).max(140),
  aboutBody: z.string().trim().min(20).max(1200),
  barberCardTitle: z.string().trim().min(2).max(80),
  barberCardDescription: z.string().trim().min(10).max(420),
  differentialsEyebrow: z.string().trim().min(2).max(80),
  differentialsTitle: z.string().trim().min(4).max(140),
  differentials: z.array(differentialSchema).min(1).max(6),
  testimonialsEyebrow: z.string().trim().min(2).max(80),
  testimonialsTitle: z.string().trim().min(4).max(140),
  testimonials: z.array(testimonialSchema).min(1).max(6),
  faqEyebrow: z.string().trim().min(2).max(80),
  faqTitle: z.string().trim().min(4).max(140),
  faqs: z.array(faqSchema).min(1).max(8),
  finalCtaEyebrow: z.string().trim().min(2).max(80),
  finalCtaTitle: z.string().trim().min(4).max(140),
  finalCtaDescription: z.string().trim().min(10).max(360),
  footerDescription: z.string().trim().min(10).max(360),
  footerCredit: z.string().trim().min(4).max(120),
  whatsapp: z.string().trim().min(8).max(24),
  address: z.string().trim().min(5).max(220),
  ownerEmail: z.string().trim().email(),
  instagramUrl: z.string().trim().url(),
  seoTitle: z.string().trim().min(8).max(80),
  seoDescription: z.string().trim().min(20).max(180),
  themeAccentColor: colorSchema,
  themeCreamColor: colorSchema,
  themeDarkColor: colorSchema,
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Nao autorizado" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalido" }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados invalidos" },
      { status: 400 }
    );
  }

  const settings = await updateSiteSettingsAdmin(
    normalizeSiteSettings(parsed.data)
  );
  return NextResponse.json({ settings });
}
