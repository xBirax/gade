// POST /api/cron/vip-renewal-reminders
//
// Envia email 3 dias antes da próxima cobrança VIP.
// Chamado 1x por dia pelo Vercel Cron.

import { NextRequest, NextResponse } from "next/server";
import {
  listAllSubscriptions,
  getPlanById,
} from "@/lib/subscription-store";
import { createAdminClient } from "@/lib/supabase/server";
import { vipRenewalReminderTemplate } from "@/lib/email-templates";
import { sendEmail } from "@/lib/resend";
import { isDemoMode } from "@/lib/services";
import { isVipEnabled } from "@/lib/env";

const CRON_SECRET = process.env.CRON_SECRET;

export async function POST(req: NextRequest) {
  if (!isVipEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const providedSecret = req.headers.get("x-cron-secret") ?? req.nextUrl.searchParams.get("secret");
  if (!isDemoMode() && CRON_SECRET && providedSecret !== CRON_SECRET) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const now = new Date();
  const windowStart = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const windowEnd = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);

  const subs = await listAllSubscriptions();
  const active = subs.filter(
    (s) =>
      s.status === "authorized" &&
      s.next_billing_date &&
      new Date(s.next_billing_date) >= windowStart &&
      new Date(s.next_billing_date) <= windowEnd
  );

  let sent = 0;
  let skipped = 0;
  let errors = 0;

  // Pega emails dos users
  const userEmails = new Map<string, { name: string; email: string }>();
  if (!isDemoMode()) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("users")
        .select("id, full_name, email");
      for (const u of data ?? []) {
        userEmails.set(u.id, { name: u.full_name ?? "", email: u.email });
      }
    } catch {
      // cai pra demo
    }
  }

  const baseUrl = process.env.NEXTAUTH_URL ?? "";
  for (const sub of active) {
    const plan = await getPlanById(sub.plan_id);
    if (!plan) {
      skipped++;
      continue;
    }
    let email: string | null = null;
    let name: string = "Cliente";
    if (isDemoMode()) {
      // Em demo, usa o cookie ou um email fictício
      name = "Cliente VIP (demo)";
      email = "demo@gadebarbearia.local";
    } else {
      const u = userEmails.get(sub.user_id);
      if (!u?.email) {
        skipped++;
        continue;
      }
      email = u.email;
      name = u.name;
    }
    if (!email) {
      skipped++;
      continue;
    }
    const tpl = vipRenewalReminderTemplate({
      clientName: name,
      priceCents: plan.price_cents,
      nextBillingDate: sub.next_billing_date!,
      paymentMethod: sub.card_brand && sub.card_last_four
        ? `${sub.card_brand} final ${sub.card_last_four}`
        : sub.payment_method === "pix"
        ? "PIX"
        : "Cartão",
      accountUrl: `${baseUrl}/minha-conta`,
    });
    try {
      if (isDemoMode() || !process.env.RESEND_API_KEY) {
        console.log("[cron vip] demo mode, would send:", tpl.subject, "to", email);
      } else {
        await sendEmail({
          to: email,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
      }
      sent++;
    } catch (err) {
      console.error("[cron vip] error:", err);
      errors++;
    }
  }

  return NextResponse.json({
    ok: true,
    checked: active.length,
    sent,
    skipped,
    errors,
  });
}
