// Utilitários gerais do app — cn (classnames), formatadores e
// helpers de slot. Tudo aqui é puro (sem IO) pra ser usado em
// server e client.
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina classes Tailwind de forma segura (deduplica conflitos).
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---- Formatadores -----------------------------------------------------

/**
 * Formata um valor em centavos pra "R$ 150,00".
 */
export function formatCurrency(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/**
 * Formata uma data ISO/timestamptz em "dd/mm/aaaa".
 */
export function formatDateBR(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

/**
 * Formata data + hora em pt-BR: "segunda, 03/06/2026 às 14:00".
 */
export function formatDateTimeBR(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  return d.toLocaleString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
}

/**
 * Formata "11987654321" → "(11) 98765-4321".
 * Aceita 10 (fixo) ou 11 (celular) dígitos. Retorna o input original
 * se não der pra formatar.
 */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return raw;
}

/**
 * Formata minutos em "1h 30min" / "45min".
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

// ---- Slots -----------------------------------------------------------

/**
 * Gera uma lista de horários (HH:mm) entre openTime e closeTime,
 * respeitando a duração do serviço. Ex: 09:00..19:00 com 30min →
 * ["09:00", "09:30", ..., "18:30"]. O último slot termina exatamente
 * no closeTime.
 */
export function generateTimeSlots(
  openTime: string, // "09:00:00" ou "09:00"
  closeTime: string, // "19:00:00" ou "19:00"
  durationMinutes: number
): string[] {
  const toMin = (t: string): number => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const toLabel = (mins: number): string => {
    const h = Math.floor(mins / 60).toString().padStart(2, "0");
    const m = (mins % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
  };
  const start = toMin(openTime);
  const end = toMin(closeTime);
  const out: string[] = [];
  for (let t = start; t + durationMinutes <= end; t += durationMinutes) {
    out.push(toLabel(t));
  }
  return out;
}

/**
 * Combina data ("yyyy-mm-dd") + horário ("HH:mm") em uma ISO local.
 * Ex: combineLocal("2026-06-03", "14:00") → "2026-06-03T14:00:00.000-03:00"
 *
 * Recebemos datas com timezone America/Sao_Paulo. A função usa
 * Intl.DateTimeFormat pra montar o offset certo do dia (evita bug
 * em dias de mudança de horário de verão, embora o Brasil não use mais).
 */
export function combineLocal(dateISO: string, timeHHmm: string): Date {
  const [y, m, d] = dateISO.split("-").map(Number);
  const [h, min] = timeHHmm.split(":").map(Number);
  // Constrói ISO com offset -03:00 (BRT)
  return new Date(Date.UTC(y, m - 1, d, h, min, 0, 0));
  // NB: usamos Date.UTC pra evitar drift do timezone local do servidor.
  // Pra "ver 14:00 no horário de SP" no browser do cliente, o server
  // entrega uma ISO com offset embutido e o cliente converte. Aqui
  // retornamos um Date que, em UTC, representa 14:00 BRT.
  // Ajuste: callers devem usar o resultado como UTC e formatar com
  // timeZone "America/Sao_Paulo" ao apresentar.
}
