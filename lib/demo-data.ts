// Dados demo (fallback) usados quando o Supabase não está configurado.
// Permite rodar `pnpm dev` e ver a app funcionando sem credenciais.

import type { Service, BusinessHour } from "@/lib/types";

export const DEMO_SERVICES: Service[] = [
  {
    id: "demo-svc-1",
    name: "Corte Masculino",
    description: "Corte tradicional com máquina e tesoura. Finaliza com produtos profissionais.",
    duration_minutes: 30,
    price_cents: 5000,
    active: true,
    display_order: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-2",
    name: "Barba",
    description: "Barba feita com toalha quente, navalha e produtos hidratantes.",
    duration_minutes: 30,
    price_cents: 3500,
    active: true,
    display_order: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-3",
    name: "Corte + Barba",
    description: "Combo completo: corte + barba com toalha quente. O mais pedido.",
    duration_minutes: 60,
    price_cents: 7500,
    active: true,
    display_order: 3,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-4",
    name: "Sobrancelha",
    description: "Design de sobrancelha masculina com pinça e navalha.",
    duration_minutes: 15,
    price_cents: 2000,
    active: true,
    display_order: 4,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-5",
    name: "Pezinho",
    description: "Acabamento rápido do contorno, mantém o corte em dia.",
    duration_minutes: 15,
    price_cents: 1500,
    active: true,
    display_order: 5,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_BUSINESS_HOURS: BusinessHour[] = [
  { id: "d0", day_of_week: 0, open_time: "00:00:00", close_time: "00:00:00", active: false }, // Dom: fechado
  { id: "d1", day_of_week: 1, open_time: "09:00:00", close_time: "19:00:00", active: true },
  { id: "d2", day_of_week: 2, open_time: "09:00:00", close_time: "19:00:00", active: true },
  { id: "d3", day_of_week: 3, open_time: "09:00:00", close_time: "19:00:00", active: true },
  { id: "d4", day_of_week: 4, open_time: "09:00:00", close_time: "19:00:00", active: true },
  { id: "d5", day_of_week: 5, open_time: "09:00:00", close_time: "19:00:00", active: true },
  { id: "d6", day_of_week: 6, open_time: "09:00:00", close_time: "14:00:00", active: true },
];
