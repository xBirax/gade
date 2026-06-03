// Lógica de geração de slots disponíveis para uma data/serviço.
//
// Dado:
//   - data (yyyy-mm-dd no horário local de SP)
//   - service (duration_minutes)
//   - businessHours (horário de funcionamento do dia da semana)
//   - busyTimes (intervalos ocupados: appointments + blocked_slots + google)
//
// Retorna: lista de AvailableSlot (start/end ISO + label "HH:mm")
// contendo APENAS slots que:
//   - cabem dentro do horário de funcionamento
//   - não conflitam com nenhum busy range
//   - não estão no passado
//
// Lógica é pura (sem IO) pra ser fácil de testar e reusar em server
// actions, route handlers e (no futuro) cache.
import { addMinutes, isAfter, max as maxDate, min as minDate } from "date-fns";
import type {
  AvailableSlot,
  BusinessHour,
  BusyRange,
  Service,
} from "@/lib/types";
import { generateTimeSlots } from "@/lib/utils";

export interface ComputeAvailableSlotsInput {
  /** Data alvo no formato yyyy-mm-dd (horário local SP) */
  date: string;
  /** Serviço escolhido */
  service: Pick<Service, "duration_minutes">;
  /** Horário de funcionamento (pode ser [] se barbearia fechada) */
  businessHours: BusinessHour[];
  /** Slots ocupados: appointments confirmados/pendentes + bloqueios + Google */
  busyTimes: BusyRange[];
  /** Data/hora atual (default: new Date()). Injetável pra testes. */
  now?: Date;
}

export interface ComputeAvailableSlotsResult {
  /** Slots livres */
  slots: AvailableSlot[];
  /** True se a barbearia está fechada nesse dia */
  closed: boolean;
  /** Razão pela qual não há slots (se closed) */
  reason?: "no_business_hours" | "all_busy" | "all_past";
}

const SP_TZ_OFFSET_MIN = -3 * 60; // -03:00 (BRT, sem horário de verão)

/** Constrói um Date "local" representando o meio-dia UTC do dia
 *  alvo. Útil como referência pra derivar open/close. */
function dayMidpoint(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

/** Constrói Date UTC pra um slot de tempo HH:mm dentro do dia. */
function slotStart(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, h - SP_TZ_OFFSET_MIN / 60, min, 0, 0));
}

function overlaps(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function computeAvailableSlots(
  input: ComputeAvailableSlotsInput
): ComputeAvailableSlotsResult {
  const { date, service, businessHours, busyTimes } = input;
  const now = input.now ?? new Date();

  // 1. Descobre o dia da semana da data (em SP)
  const mid = dayMidpoint(date);
  const dow = Number(
    new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: "America/Sao_Paulo",
    }).format(mid)
  );
  // Intl retorna "Mon", "Tue" etc. → converter pra 1-7 (ISO-like)
  // Na verdade, melhor: usar weekday com timeZone pra evitar bug de fuso.
  // Vamos pedir o número direto:
  const dowIso = Number(
    new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: "America/Sao_Paulo",
    })
      .format(mid)
      .replace("Sun", "0")
      .replace("Mon", "1")
      .replace("Tue", "2")
      .replace("Wed", "3")
      .replace("Thu", "4")
      .replace("Fri", "5")
      .replace("Sat", "6")
  );
  // fallback caso a string não case
  const effectiveDow = Number.isFinite(dowIso) ? dowIso : dow;

  void dow; // silencia lint

  const hours = businessHours.find(
    (h) => h.day_of_week === effectiveDow && h.active
  );

  if (!hours) {
    return {
      slots: [],
      closed: true,
      reason: "no_business_hours",
    };
  }

  // 2. Gera todos os slots possíveis (HH:mm) que cabem no expediente
  const slotLabels = generateTimeSlots(
    hours.open_time,
    hours.close_time,
    service.duration_minutes
  );

  if (slotLabels.length === 0) {
    return { slots: [], closed: true, reason: "no_business_hours" };
  }

  // 3. Converte busyTimes (string ISO) pra Date
  const busyRanges = busyTimes
    .map((b) => ({ start: new Date(b.start), end: new Date(b.end) }))
    .filter((b) => !Number.isNaN(b.start.getTime()));

  // 4. Para cada slot, verifica conflitos
  // Margem de 30min pra o barbeiro conseguir se preparar entre clientes
  const cutoff = addMinutes(now, 30);
  const slots: AvailableSlot[] = [];
  for (const label of slotLabels) {
    const start = slotStart(date, label);
    const end = addMinutes(start, service.duration_minutes);

    // Ignora slots que já passaram (ou estão muito próximos)
    if (!isAfter(start, cutoff)) continue;

    const conflict = busyRanges.some((b) => overlaps(start, end, b.start, b.end));
    if (conflict) continue;

    slots.push({
      start: start.toISOString(),
      end: end.toISOString(),
      label,
    });
  }

  if (slots.length === 0) {
    // Descobre o motivo
    const allLabels = slotLabels;
    const allGenerated = allLabels.length > 0;
    if (!allGenerated) {
      return { slots: [], closed: true, reason: "no_business_hours" };
    }
    // Se nenhum slot foi gerado depois do cutoff, é porque todos
    // já passaram
    const allPast = slotLabels.every((label) => {
      const s = slotStart(date, label);
      return !isAfter(s, cutoff);
    });
    return {
      slots: [],
      closed: false,
      reason: allPast ? "all_past" : "all_busy",
    };
  }

  return { slots, closed: false };
}

// ---- Helpers públicos para os callers montarem busyTimes ------------

/** Combina busy ranges, normalizando (ordenando + unindo overlaps). */
export function mergeBusyRanges(ranges: BusyRange[]): BusyRange[] {
  if (ranges.length === 0) return [];
  const sorted = [...ranges]
    .map((r) => ({ start: new Date(r.start), end: new Date(r.end) }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const merged: { start: Date; end: Date }[] = [];
  for (const r of sorted) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) {
      last.end = maxDate([last.end, r.end]);
    } else {
      merged.push({ ...r });
    }
  }
  return merged.map((m) => ({
    start: m.start.toISOString(),
    end: m.end.toISOString(),
    source: "appointment" as const,
  }));
}

void minDate; // silencia import não usado
