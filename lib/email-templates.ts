// Templates de email transacional. HTML inline (sem React Email)
// pra manter simples e leve. Cada função retorna { subject, html, text }.
//
// Paleta: preto + dourado (#C9A961). Compatível com clientes de email
// que ignoram CSS (gmail, outlook web).

const GADE_GOLD = "#C9A961";
const GADE_BLACK = "#0A0A0A";

const BASE_STYLES = `
  body { margin: 0; padding: 0; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
  .header { background-color: ${GADE_BLACK}; padding: 24px; text-align: center; }
  .logo { color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
  .content { padding: 32px 24px; color: #1a1a1a; font-size: 15px; line-height: 1.6; }
  .h1 { font-size: 24px; font-weight: 700; margin: 0 0 16px 0; }
  .h2 { font-size: 18px; font-weight: 600; margin: 24px 0 8px 0; }
  .info-box { background-color: #fafafa; border-left: 3px solid ${GADE_GOLD}; padding: 16px 20px; margin: 16px 0; border-radius: 4px; }
  .info-row { margin: 4px 0; }
  .label { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
  .value { font-weight: 600; }
  .button { display: inline-block; background-color: ${GADE_GOLD}; color: #ffffff !important; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 16px 0; }
  .button-secondary { background-color: #1a1a1a; }
  .footer { background-color: #fafafa; padding: 24px; text-align: center; color: #6b7280; font-size: 12px; border-top: 1px solid #e5e5e5; }
  .divider { border: 0; border-top: 1px solid #e5e5e5; margin: 24px 0; }
`;

function wrap(content: string, preheader: string = "") {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${BASE_STYLES}</style>
</head>
<body>
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>` : ""}
<div class="container">
  <div class="header">
    <div class="logo">GADE Barbearia</div>
  </div>
  <div class="content">
    ${content}
  </div>
  <div class="footer">
    <p>GADE Barbearia · Agendamento online</p>
    <p>Em caso de dúvidas, responda este email ou chame no WhatsApp.</p>
  </div>
</div>
</body>
</html>`;
}

function formatDateBR(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
}

function formatCurrency(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// =====================================================================
// 1. Confirmação de agendamento pro cliente
// =====================================================================

export function bookingConfirmationTemplate(input: {
  clientName: string;
  serviceName: string;
  startsAt: string;
  priceCents: number;
  cancelUrl: string;
  gcalUrl: string;
  address: string;
}) {
  const subject = `Agendamento confirmado — ${input.serviceName}`;
  const html = wrap(`
    <h1 class="h1">Olá, ${input.clientName}!</h1>
    <p>Seu agendamento na <strong>GADE Barbearia</strong> está confirmado:</p>

    <div class="info-box">
      <div class="info-row">
        <span class="label">Serviço</span><br>
        <span class="value">${input.serviceName}</span>
      </div>
      <div class="info-row">
        <span class="label">Data e hora</span><br>
        <span class="value">${formatDateBR(input.startsAt)}</span>
      </div>
      <div class="info-row">
        <span class="label">Valor</span><br>
        <span class="value">${formatCurrency(input.priceCents)}</span>
      </div>
      <div class="info-row">
        <span class="label">Endereço</span><br>
        <span class="value">${input.address}</span>
      </div>
    </div>

    <p>Lembrete: a gente manda um aviso 24h antes. Se precisar desmarcar, é só clicar abaixo:</p>

    <a href="${input.gcalUrl}" class="button">Adicionar ao Google Calendar</a>
    <a href="${input.cancelUrl}" class="button button-secondary">Cancelar agendamento</a>

    <p>Até lá! 💈</p>
  `, `Agendamento confirmado em ${formatDateBR(input.startsAt)}`);

  return { subject, html, text: `Olá ${input.clientName}! Seu agendamento de ${input.serviceName} em ${formatDateBR(input.startsAt)} está confirmado.` };
}

// =====================================================================
// 2. Notificação de novo agendamento pro dono
// =====================================================================

export function newBookingOwnerTemplate(input: {
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  serviceName: string;
  startsAt: string;
  adminUrl: string;
}) {
  const subject = `Novo agendamento — ${input.clientName}`;
  const html = wrap(`
    <h1 class="h1">Novo agendamento! 📅</h1>

    <div class="info-box">
      <div class="info-row">
        <span class="label">Cliente</span><br>
        <span class="value">${input.clientName}</span>
      </div>
      <div class="info-row">
        <span class="label">Telefone</span><br>
        <span class="value">${input.clientPhone}</span>
      </div>
      ${input.clientEmail ? `
      <div class="info-row">
        <span class="label">Email</span><br>
        <span class="value">${input.clientEmail}</span>
      </div>` : ""}
      <div class="info-row">
        <span class="label">Serviço</span><br>
        <span class="value">${input.serviceName}</span>
      </div>
      <div class="info-row">
        <span class="label">Data e hora</span><br>
        <span class="value">${formatDateBR(input.startsAt)}</span>
      </div>
    </div>

    <a href="${input.adminUrl}" class="button">Ver no painel</a>
  `);

  return { subject, html, text: `Novo agendamento de ${input.clientName} (${input.clientPhone}) - ${input.serviceName} em ${formatDateBR(input.startsAt)}` };
}

// =====================================================================
// 3. Lembrete 24h antes
// =====================================================================

export function bookingReminderTemplate(input: {
  clientName: string;
  serviceName: string;
  startsAt: string;
  address: string;
  cancelUrl: string;
}) {
  const subject = `Lembrete: seu horário é amanhã ✂️`;
  const html = wrap(`
    <h1 class="h1">Oi, ${input.clientName}!</h1>
    <p>Passando pra lembrar do seu horário <strong>amanhã</strong> na GADE Barbearia:</p>

    <div class="info-box">
      <div class="info-row">
        <span class="label">Serviço</span><br>
        <span class="value">${input.serviceName}</span>
      </div>
      <div class="info-row">
        <span class="label">Data e hora</span><br>
        <span class="value">${formatDateBR(input.startsAt)}</span>
      </div>
      <div class="info-row">
        <span class="label">Endereço</span><br>
        <span class="value">${input.address}</span>
      </div>
    </div>

    <p>Se não puder ir, avisa com antecedência:</p>
    <a href="${input.cancelUrl}" class="button button-secondary">Cancelar agendamento</a>

    <p>Até amanhã! 💈</p>
  `, `Lembrete: ${input.serviceName} amanhã às ${formatDateBR(input.startsAt)}`);

  return { subject, html, text: `Lembrete: ${input.serviceName} amanhã às ${formatDateBR(input.startsAt)}` };
}

// =====================================================================
// 4. Boas-vindas VIP
// =====================================================================

export function vipWelcomeTemplate(input: {
  clientName: string;
  priceCents: number;
  nextBillingDate: string;
  paymentMethod: string;
  accountUrl: string;
  bookUrl: string;
}) {
  const subject = `Bem-vindo ao GADE VIP! ✨`;
  const html = wrap(`
    <h1 class="h1">Bem-vindo ao VIP, ${input.clientName}! ✨</h1>
    <p>Sua assinatura VIP está <strong>ativa</strong>. Agora você tem acesso a serviços ilimitados na GADE Barbearia (1 por dia, basta agendar).</p>

    <div class="info-box">
      <div class="info-row">
        <span class="label">Mensalidade</span><br>
        <span class="value">${formatCurrency(input.priceCents)}/mês</span>
      </div>
      <div class="info-row">
        <span class="label">Próxima cobrança</span><br>
        <span class="value">${formatDateBR(input.nextBillingDate)}</span>
      </div>
      <div class="info-row">
        <span class="label">Meio de pagamento</span><br>
        <span class="value">${input.paymentMethod}</span>
      </div>
    </div>

    <p>Seus benefícios:</p>
    <ul>
      <li>Corte, barba, sobrancelha e pezinho ilimitados</li>
      <li>1 serviço por dia (basta agendar pelo site)</li>
      <li>Cancele quando quiser, sem multa</li>
    </ul>

    <a href="${input.bookUrl}" class="button">Agendar agora</a>
    <a href="${input.accountUrl}" class="button button-secondary">Ver minha conta</a>
  `, `Bem-vindo ao VIP! Sua assinatura está ativa.`);

  return { subject, html, text: `Bem-vindo ao VIP! Assinatura ativa, próxima cobrança em ${formatDateBR(input.nextBillingDate)}.` };
}

// =====================================================================
// 5. Lembrete de renovação (3 dias antes)
// =====================================================================

export function vipRenewalReminderTemplate(input: {
  clientName: string;
  priceCents: number;
  nextBillingDate: string;
  paymentMethod: string;
  accountUrl: string;
}) {
  const subject = `Sua assinatura VIP renova em 3 dias`;
  const html = wrap(`
    <h1 class="h1">Oi, ${input.clientName}!</h1>
    <p>Sua assinatura GADE VIP renova automaticamente em <strong>3 dias</strong>:</p>

    <div class="info-box">
      <div class="info-row">
        <span class="label">Valor</span><br>
        <span class="value">${formatCurrency(input.priceCents)}</span>
      </div>
      <div class="info-row">
        <span class="label">Data</span><br>
        <span class="value">${formatDateBR(input.nextBillingDate)}</span>
      </div>
      <div class="info-row">
        <span class="label">Meio de pagamento</span><br>
        <span class="value">${input.paymentMethod}</span>
      </div>
    </div>

    <p>Não quer renovar? Cancele até a véspera:</p>
    <a href="${input.accountUrl}" class="button button-secondary">Gerenciar assinatura</a>
  `, `Sua assinatura VIP renova em 3 dias - ${formatCurrency(input.priceCents)}`);

  return { subject, html, text: `Sua assinatura VIP renova em 3 dias (${formatCurrency(input.priceCents)} em ${formatDateBR(input.nextBillingDate)}).` };
}

// =====================================================================
// 6. Falha de pagamento
// =====================================================================

export function vipPaymentFailedTemplate(input: {
  clientName: string;
  priceCents: number;
  accountUrl: string;
}) {
  const subject = `⚠️ Não conseguimos renovar sua assinatura VIP`;
  const html = wrap(`
    <h1 class="h1" style="color: #c0392b;">⚠️ Problema com o pagamento</h1>
    <p>Oi, ${input.clientName}, tentamos renovar sua assinatura VIP mas o cartão foi recusado.</p>

    <p>Você tem <strong>7 dias</strong> pra atualizar o cartão antes de perder o acesso VIP.</p>

    <div class="info-box">
      <div class="info-row">
        <span class="label">Valor</span><br>
        <span class="value">${formatCurrency(input.priceCents)}</span>
      </div>
    </div>

    <a href="${input.accountUrl}" class="button">Atualizar cartão agora</a>
  `, `Atualize seu cartão pra manter o VIP`);

  return { subject, html, text: `Não conseguimos renovar sua assinatura VIP (${formatCurrency(input.priceCents)}). Atualize seu cartão.` };
}
