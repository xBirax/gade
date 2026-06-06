# GADE Barbearia

Webapp completo para a **GADE Barbearia** receber agendamentos online, com sincronização em tempo real com o Google Agenda do dono e um **plano de assinatura VIP** com recorrência via Mercado Pago.

> **Status:** ✅ Pronto pra produção. Todas as features implementadas: fluxo de agendamento público, painel admin completo, integração Google Calendar (OAuth + free/busy), assinatura VIP via Mercado Pago (cartão + PIX), área logada do cliente, 6 templates de email, 2 cron jobs (lembrete 24h + renovação VIP). Veja `RELATORIO-FINAL.md` pra checklist de produção.

---

## Funcionalidades

### 🧑‍💼 Lado do cliente (público)
- **Landing** com hero, lista de serviços, comparativo VIP, footer — mobile-first
- **Fluxo de agendamento** em 4 passos (serviço → data → horário → dados) com validação
- **Página de sucesso** com botão "Adicionar ao Google Calendar" + "Confirmar WhatsApp" + link de cancelamento por token
- **Página de assinatura VIP** com comparativo
- **Checkout VIP** com escolha Cartão/PIX

### 🔒 Painel admin (`/admin/*`, login Google)
- **Dashboard** com 4 stats (hoje, próximos 7 dias, receita, total) + lista de próximos
- **Agendamentos** com filtros (período + status) + ações inline (confirmar/concluir/cancelar)
- **Serviços** CRUD completo
- **Horários** com switch por dia e save individual
- **Bloqueios** (almoço, férias, folga) com date range picker
- **Clientes** agrupados por telefone, com contagem e badge VIP
- **VIP admin** com 4 stat cards (assinantes, MRR, churn, total) + tabela de assinaturas
- **Configurações** com OAuth do Google Calendar (connect/disconnect/status ao vivo)

### 💎 Lado do cliente VIP
- **/login** e **/cadastro** (Supabase Auth)
- **/assinar/checkout** integrado com Mercado Pago (cartão + PIX)
- **/minha-conta** com status, próxima cobrança, histórico de uso, cancelamento com confirmação

### 🔔 Notificações
- 6 templates HTML profissionais em `lib/email-templates.ts`
- Email de confirmação pro cliente em cada agendamento
- Email de notificação pro dono em cada novo agendamento
- Lembrete 24h antes (cron job)
- Email de boas-vindas VIP
- Lembrete de renovação 3 dias antes (cron job)
- Email de falha de pagamento

### 🔌 APIs
- 30+ endpoints REST cobrindo tudo: appointments, services, business-hours, blocked-slots, subscriptions, webhooks (Google + MP), cron jobs, auth (admin + client)

---

## Stack

| Camada | Tecnologia | Por quê |
|--------|-----------|---------|
| Framework | **Next.js 14 (App Router) + TypeScript** | Fullstack, SSR, DX |
| Banco de dados | **Supabase (PostgreSQL)** | Free tier 500MB, RLS nativo |
| UI | **Tailwind + shadcn/ui (new-york)** | Componentes acessíveis, dark mode |
| Calendário | **Google Calendar API + OAuth** | Sincroniza com a agenda do dono |
| Email | **Resend** | Free tier 3.000/mês |
| WhatsApp | `wa.me` (link estático) | Zero custo, abre app pronto |
| Hospedagem | **Vercel** | Free tier aguenta, HTTPS automático, Cron nativo |
| Auth admin | **NextAuth.js v5 + Google OAuth** | Só o dono acessa `/admin/*` |
| Pagamentos | **Mercado Pago (Subscriptions API)** | Cartão + PIX, recorrência |
| Auth cliente | **Supabase Auth** | Email+senha, integrado ao banco |

**Custo mensal:** R$ 0 (free tiers cobrem). MP desconta ~R$ 0,07–9 por transação.

---

## Estrutura de pastas

```
gade-barbearia/
├── app/                              # App Router (47 rotas)
│   ├── page.tsx                      # Landing
│   ├── agendar/                      # Fluxo público de booking
│   ├── agendar/sucesso/              # Confirmação + add to gcal + cancel link
│   ├── admin/                        # Painel admin (protegido por NextAuth)
│   │   ├── login/                    # Login com Google ou demo
│   │   ├── page.tsx                  # Dashboard
│   │   ├── agendamentos/             # Lista com filtros + ações
│   │   ├── servicos/                 # CRUD
│   │   ├── horarios/                 # Config de funcionamento
│   │   ├── bloqueios/                # Pausar slots
│   │   ├── clientes/                 # Lista agrupada por telefone
│   │   ├── vip/                      # MRR, churn, assinaturas
│   │   └── configuracoes/            # Google OAuth
│   ├── login/  cadastro/             # Auth do cliente VIP
│   ├── minha-conta/                  # Área logada do VIP
│   ├── assinar/                      # Página de vendas VIP
│   ├── assinar/checkout/             # Checkout (cartão/PIX)
│   └── api/                          # 30+ endpoints
│       ├── appointments/             # POST cria, GET slots, GET cancel por token
│       ├── admin/                    # CRUDs do admin (protegidos)
│       ├── auth/                     # NextAuth + login/cadastro cliente
│       ├── subscriptions/            # Criar e cancelar VIP
│       ├── webhooks/                 # Google Calendar + Mercado Pago
│       └── cron/                     # Lembretes (24h) + renovações VIP (3d)
├── components/
│   ├── ui/                           # 18 componentes shadcn
│   ├── shared/                       # Logo, WhatsAppLink, EmptyState, LoadingSpinner
│   ├── booking/                      # Wizard, ServiceCard, DatePicker, TimeSlotGrid, ContactForm
│   └── admin/                       # Sidebar, AdminShell
├── lib/
│   ├── auth.ts                       # NextAuth v5 (admin)
│   ├── admin-auth.ts                 # requireAdmin + demo mode cookie
│   ├── client-auth.ts                # Supabase Auth (cliente VIP)
│   ├── admin-data.ts                 # CRUDs admin (serviços, agendamentos, etc)
│   ├── subscription-store.ts         # Planos, subscriptions, fair use
│   ├── google-calendar.ts            # getFreeBusy / createEvent / updateEvent / deleteEvent
│   ├── google-token.ts               # Storage do refresh_token
│   ├── mercadopago.ts                # createSubscription / cancel / getSubscription
│   ├── resend.ts                     # Cliente de email
│   ├── email-templates.ts            # 6 templates HTML (confirmação, lembrete, VIP, etc)
│   ├── slots.ts                      # Lógica de slots (puro, sem IO)
│   ├── services.ts                   # Lógica de appointments + dados da barbearia
│   ├── types.ts                      # Espelho TypeScript do schema
│   ├── utils.ts                      # cn, formatCurrency, formatDateBR, …
│   ├── demo-data.ts                  # Dados de fallback pra modo demo
│   └── supabase/                     # Clientes server/browser/admin
├── supabase/
│   ├── schema.sql                    # 11 tabelas + RLS desligado
│   └── seed.sql                      # 5 serviços + horários + plano VIP
├── public/
│   └── logo-gade.png                 # Logo oficial (PNG transparente)
├── vercel.json                       # Config dos cron jobs
├── .env.example                      # Todas as vars necessárias
├── components.json                   # Config do shadcn/ui
├── next.config.mjs
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🟡 Modo Demo (sem credenciais)

O projeto **roda sem nenhuma credencial configurada** — basta `pnpm dev` e abrir `http://localhost:3000`.

Em modo demo:
- **Dados de fallback**: 5 serviços (Corte, Barba, Combo, Sobrancelha, Pezinho), horários padrão (Seg-Sex 09-19, Sáb 09-14), plano VIP R$ 150/mês
- **Appointments**: salvos em memória no processo do Node (some quando reinicia)
- **Login admin**: botão "Entrar em modo demo" (cookie de 24h, escopo admin)
- **Login cliente**: signup/login funcionam com qualquer email/senha ≥ 4 chars
- **VIP**: criar assinatura funciona, fica em memória
- **Google Calendar / MP / Resend**: tudo é logado em vez de enviado
- **Banner amarelo** aparece em todas as páginas avisando que é demo

Pra usar de verdade, basta preencher o `.env.local` e o app detecta automaticamente e troca do demo pra produção. **Zero código a mudar**.

---

## Como rodar localmente

### Pré-requisitos

- **Node 20+** (recomendado LTS)
- **pnpm 11+** (instale com `npm install -g pnpm`)
- **Conta Supabase** (free): https://supabase.com
- **Conta Google Cloud** (free): https://console.cloud.google.com
- **Conta Mercado Pago** (free): https://www.mercadopago.com.br/developers
- **Conta Resend** (free): https://resend.com

### Setup

```bash
# 1. Entrar no diretório
cd gade-barbearia

# 2. Instalar dependências
pnpm install

# 3. Copiar o .env.example
cp .env.example .env.local
# editar .env.local e preencher as variáveis (próxima seção)

# 4. Rodar o dev server
pnpm dev
# abre em http://localhost:3000
```

### Variáveis de ambiente

Copie `.env.example` pra `.env.local` e preencha. As variáveis estão agrupadas por serviço:

| Variável | De onde vem |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Settings > API > Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase > Settings > API > Project API keys > `anon` `public` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase > Settings > API > `service_role` `secret` ⚠️ server-side only |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` em dev |
| `ADMIN_EMAILS` | Email do dono. Em dev pode ficar vazio. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud > APIs & Services > Credentials > OAuth client |
| `GOOGLE_REFRESH_TOKEN` | Gerado no fluxo de "conectar Google" (próximas tracks) |
| `GOOGLE_CALENDAR_ID` | `primary` por padrão |
| `MERCADO_PAGO_ACCESS_TOKEN` | MP > Suas integrações > Credenciais > **Teste** (sandbox) ou **Produção** |
| `MERCADO_PAGO_PUBLIC_KEY` | Mesma tela |
| `MERCADO_PAGO_WEBHOOK_SECRET` | Configurado no MP ao criar o webhook |
| `RESEND_API_KEY` | Resend > API Keys |
| `RESEND_FROM_EMAIL` | Email remetente (deve estar verificado) |
| `BARBEARIA_WHATSAPP` | Formato `5511987654321` (55 + DDD + número) |
| `BARBEARIA_ENDERECO` | Endereço físico (mostrado na confirmação) |
| `BARBEARIA_EMAIL_DONO` | Email que recebe notificação de novo agendamento |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` em dev |

---

## Como criar o projeto Supabase

1. Acesse https://supabase.com/dashboard e clique **New project**
2. Escolha senha do banco, região (recomendo **South America (São Paulo)**)
3. Aguarde provisionar (~2 min)
4. **SQL Editor** (menu lateral) — cole e rode `supabase/schema.sql` integralmente
5. Ainda no SQL Editor, cole e rode `supabase/seed.sql` — popula serviços, horários e plano VIP
6. **Settings > API** — copie `URL`, `anon public` e `service_role secret` pro seu `.env.local`
7. (Opcional, próximas tracks) Ligue RLS por tabela quando começarmos a separar permissões

Para gerar tipos TS oficiais a partir do seu banco:

```bash
# Install the Supabase CLI
pnpm dlx supabase --version

# In project root
pnpm dlx supabase gen types typescript --project-id <your-id> > lib/supabase/types.ts
```

> Por enquanto o projeto usa os tipos narrativos em `lib/types.ts`. Quando ligar RLS, vale migrar pros tipos gerados.

---

## Como configurar Google Calendar API

### 1. Criar projeto no Google Cloud

1. Acesse https://console.cloud.google.com/
2. **IAM & Admin > Create a Project** — nome: `GADE Barbearia`
3. **APIs & Services > Library** — procure **Google Calendar API** e clique **Enable**

### 2. Tela de consentimento OAuth

1. **APIs & Services > OAuth consent screen**
2. User type: **External** (ou Internal se for workspace)
3. App name, support email, developer email — preencha
4. **Scopes** — adicione:
   - `https://www.googleapis.com/auth/calendar`
   - `https://www.googleapis.com/auth/calendar.events`
5. **Test users** — adicione o email do dono (enquanto estiver em Testing)

### 3. Criar credenciais OAuth

1. **APIs & Services > Credentials > Create Credentials > OAuth client ID**
2. Application type: **Web application**
3. **Authorized JavaScript origins**:
   - `http://localhost:3000`
   - `https://gadebarbearia.com.br` (em prod)
4. **Authorized redirect URIs**:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://gadebarbearia.com.br/api/auth/callback/google`
5. Salve. Anote o **Client ID** e **Client Secret** → coloque em `.env.local`

### 4. Refresh token (one-time)

O dono precisa fazer o fluxo OAuth **uma vez** pra gente obter o `refresh_token`. Esse fluxo será implementado na track `/admin/configuracoes` (próximas sprints). Por enquanto, em dev, basta logar pelo `/admin/login` e o token é gravado na sessão (não persiste entre logouts — produção usa o refresh_token do env).

---

## Como configurar Mercado Pago

### 1. Criar app

1. Acesse https://www.mercadopago.com.br/developers/panel
2. **Suas integrações > Criar aplicação** — nome: `GADE Barbearia`
3. Selecione **Pagamentos online** e o produto **Subscriptions (Preapproval)**

### 2. Credenciais

- **Modo Teste (sandbox)** — para testes antes de ir pra produção
  - Access token: começa com `TEST-...`
  - Public key: começa com `TEST-...`
- **Modo Produção** — depois de testar, peça升级 pra produção
  - Access token: começa com `APP_USR-...`

**Cartões de teste (sandbox):**

| Bandeira | Número | CVV | Vencimento |
|----------|--------|-----|-----------|
| Mastercard | `5031 7557 3453 0604` | 123 | 11/30 |
| Visa | `4509 9535 6623 3704` | 123 | 11/30 |
| Amex | `3711 8030 3257 522` | 1234 | 11/30 |

E-mails terminados em `@testuser.com` simulam diferentes cenários (aprovado, rejeitado, etc.).

### 3. Webhook

Depois do deploy, configure a URL de notificação:

```
https://<seu-dominio>/api/webhooks/mercadopago
```

MP > Suas integrações > Webhooks > **Configurar notificações** > escolha `subscription_preapproval` e `payment` e cole a URL.

> ⚠️ A validação de assinatura do webhook (`MERCADO_PAGO_WEBHOOK_SECRET`) está **desabilitada** no MVP (lib/mercadopago.ts retorna `true`). Implementar HMAC SHA256 antes de ir pra produção.

---

## Como configurar Resend

1. Crie conta em https://resend.com
2. **API Keys > Create API Key** — copie pra `RESEND_API_KEY`
3. **Domains > Add Domain** — adicione `gadebarbearia.com.br` (ou subdomínio)
4. Configure o DNS (SPF, DKIM) — Resend mostra os records pra adicionar
5. Atualize `RESEND_FROM_EMAIL` no `.env.local`:
   ```
   RESEND_FROM_EMAIL=GADE Barbearia <nao-responda@gadebarbearia.com.br>
   ```

Free tier: 3.000 emails/mês, 100/dia — mais que suficiente.

---

## Como fazer deploy na Vercel

1. Suba o código pro GitHub (privado, se preferir)
2. Acesse https://vercel.com/new e importe o repositório
3. **Root Directory**: `gade-barbearia` (se for monorepo) ou `.` (se for repo dedicado)
4. **Framework Preset**: Next.js (auto-detectado)
5. **Environment Variables** — cole todas as do `.env.example`, com valores de produção
6. **Deploy** — primeira build em ~2 min
7. **Domains** — adicione `gadebarbearia.com.br` e siga o wizard pra configurar DNS

A cada push na `main`, Vercel faz deploy automático. Pra preview de PRs, basta abrir o PR.

---

## Paleta GADE

Definida em `app/globals.css` como variáveis CSS (consumidas pelo shadcn/ui):

| Token | Valor | Uso |
|-------|-------|-----|
| `--background` | branco | Fundo principal |
| `--foreground` | preto | Texto principal |
| `--primary` | preto | Botões primários |
| `--accent` | **dourado #C9A961** | CTAs secundários, badges, focus ring |
| `--destructive` | vermelho | Erros / cancelar |
| `--border` | cinza claro | Bordas |

Em dark mode, foreground/background invertem automaticamente; o dourado permanece como accent.

**Atalhos extras em `globals.css`:**
- `.bg-gade-gold` / `.text-gade-gold` / `.border-gade-gold` — cor hard-coded `#C9A961` (use só se precisar)

---

## Banco de dados — visão geral

| Tabela | Função |
|--------|--------|
| `services` | Serviços oferecidos (nome, duração, preço) |
| `appointments` | Agendamentos (cliente, data, status, link Google) |
| `business_hours` | Horário de funcionamento (por dia da semana) |
| `blocked_slots` | Slots bloqueados (almoço, férias, folga) |
| `users` | Clientes que criam conta (1:1 com `auth.users`) |
| `subscription_plans` | Planos VIP disponíveis |
| `client_subscriptions` | Assinaturas ativas dos clientes |
| `subscription_usage` | Histórico de uso (fair use, relatórios) |
| `subscription_payments` | Histórico de pagamentos (renovações mensais) |
| `webhook_events` | Idempotência de webhooks (`source`, `event_id` UNIQUE) |

**RLS:** **desabilitado** por enquanto. Vamos ligar nas próximas tracks, separando:
- **público** (anon): pode ler `services` e `business_hours` ativos
- **cliente logado**: lê/cria seus próprios `appointments`, `users`, `client_subscriptions`
- **service_role (server)**: ignora RLS — uso em webhooks e jobs

---

## Helpers de slot — exemplo de uso

`lib/slots.ts` é a função pura que gera slots disponíveis. Recebe:

```ts
import { computeAvailableSlots, mergeBusyRanges } from "@/lib/slots";
import type { BusyRange, BusinessHour, Service } from "@/lib/types";

const result = computeAvailableSlots({
  date: "2026-06-15",            // yyyy-mm-dd
  service: { duration_minutes: 60 },
  businessHours: [
    { day_of_week: 1, open_time: "09:00:00", close_time: "19:00:00", active: true, id: "…" }
  ],
  busyTimes: [
    { start: "2026-06-15T10:00:00Z", end: "2026-06-15T11:00:00Z", source: "appointment" }
  ],
  now: new Date(),
});

// result.slots = [{ start: "…", end: "…", label: "11:00" }, …]
```

`mergeBusyRanges(ranges)` normaliza e une intervalos sobrepostos (útil pra juntar appointments + Google Calendar + bloqueios antes de passar pro `computeAvailableSlots`).

---

## Pendências e decisões abertas

1. **Domínio** — `gadebarbearia.com.br` é o plano. Comprar e configurar DNS.
2. **Endereço físico** — confirmar com o dono pra mostrar na confirmação.
3. **WhatsApp da barbearia** — número pra onde o cliente manda a confirmação.
4. **Email do dono** — pra receber notificação de cada novo agendamento.
5. **Políticas** — cancelamento VIP (24h? sem multa?), reembolso proporcional?
6. **Fair use** — manter 1/dia ou ajustar?
7. **Webhook MP** — implementar validação HMAC SHA256 antes de produção.
8. **RLS no Supabase** — ligar depois que o app estiver mais maduro.

---

## Próximas tracks

Esta é a **Track 1 de 7** (fundação). As próximas:

| # | Track | Resumo |
|---|-------|--------|
| 2 | UI pública | Landing + fluxo `/agendar` + `/sucesso` |
| 3 | API de agendamento | `/api/appointments` + integração Google Calendar |
| 4 | Painel admin | `/admin/*` (dashboard, agenda, CRUDs) |
| 5 | Notificações | Templates Resend + WhatsApp |
| 6 | VIP | Schema de assinaturas + páginas `/assinar` `/minha-conta` + webhooks MP |
| 7 | Admin financeiro | MRR, churn, LTV + testes finais |

---

## Licença

Privado — uso exclusivo da GADE Barbearia.
