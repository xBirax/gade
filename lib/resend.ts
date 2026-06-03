// Resend — cliente de email transacional.
// Templates vivem em lib/email-templates/ (serão criados nas próximas
// tracks) — aqui fica só o client + função helper genérica.
import { Resend } from "resend";

function getClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Resend: RESEND_API_KEY não configurado.");
  }
  return new Resend(apiKey);
}

const FROM_DEFAULT =
  process.env.RESEND_FROM_EMAIL ?? "GADE Barbearia <nao-responda@gadebarbearia.com.br>";

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  id: string;
}

/**
 * Envia email via Resend. Retorna o id da mensagem (pra rastreamento).
 * Erros são lançados pra serem tratados no caller (route handler).
 */
export async function sendEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  const client = getClient();
  const { data, error } = await client.emails.send({
    from: FROM_DEFAULT,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    replyTo: input.replyTo,
  });
  if (error) {
    throw new Error(`Resend: ${error.message}`);
  }
  if (!data?.id) {
    throw new Error("Resend: resposta sem id da mensagem.");
  }
  return { id: data.id };
}
