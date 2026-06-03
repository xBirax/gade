# GADE Barbearia — Webapp de Agendamentos + Assinatura VIP

## Visão geral

Webapp completo para a GADE Barbearia receber agendamentos online, com sincronização em tempo real com o Google Agenda do dono. Inclui um **plano de assinatura VIP** com recorrência via Mercado Pago, garantindo receita previsível e fidelização de clientes. O cliente agenda em ~30 segundos pelo celular, o dono recebe tudo organizado na agenda dele, e ninguém esquece mais um horário.

**Tipo de entrega:** MVP funcional em produção (não é protótipo, é pra usar de verdade).
**Equipe:** 1 barbeiro (o próprio dono).
**Cadastro de cliente avulso:** Não. Só nome + telefone + (opcional) email.
**Cadastro de assinante VIP:** Sim, com email + senha (acesso à área "Minha Conta" pra gerenciar a assinatura).

---

## Stack escolhida

| Camada            | Tecnologia                     | Por quê                                                                                  |
|-------------------|--------------------------------|------------------------------------------------------------------------------------------|
| Framework         | **Next.js 14+ (App Router)**   | Fullstack num lugar só, SSR, ótima DX, fácil de hospedar                                |
| Banco de dados    | **Supabase (PostgreSQL)**      | Grátis até 500MB, painel visual, RLS nativo, perfeito pra MVP                            |
| UI                | **Tailwind + shadcn/ui**       | Visual moderno, responsivo, mobile-first (cliente agenda do celular)                    |
| Calendário        | **Google Calendar API + OAuth**| Sincronização real com a agenda do dono, lê horários ocupados, cria eventos              |
| Email             | **Resend**                     | API simples, free tier 3000 emails/mês, perfeito pra barbearia                           |
| WhatsApp          | **wa.me link + Evolution API** | wa.me pra MVP (grátis, abre WhatsApp pronto); Evolution API se quiser automação total      |
| Hospedagem        | **Vercel**                     | Free tier aguenta, deploy com git push, HTTPS automático                                  |
| Auth do admin     | **NextAuth.js + Google OAuth** | Só o dono acessa o painel, usando a mesma conta Google da agenda                         |
| Pagamentos        | **Mercado Pago (Subscriptions API)** | Recorrência nativa, PIX + cartão, webhooks pra automação total                       |
| Auth do cliente   | **Supabase Auth**               | Email + senha nativo, integrado com o banco, JWT seguro                                  |

**Custo mensal:** R$ 0 (free tiers cobrem). Mercado Pago desconta ~R$ 0,07 a R$ 9 por transação (taxa normal).

---

## Funcionalidades

### 🧑‍💼 Lado do cliente (público)

1. **Landing `/`** — Hero com a logo GADE, lista de serviços com preço, botão "Agendar agora", link pro Instagram.
2. **Fluxo de agendamento `/agendar`** — 4 passos simples:
   - **Passo 1:** Escolhe o serviço (Corte, Barba, Corte+Barba, etc.)
   - **Passo 2:** Escolhe a data (calendário mostra dias disponíveis)
   - **Passo 3:** Escolhe o horário (slots livres considerando duração do serviço + agenda Google)
   - **Passo 4:** Preenche nome, telefone e email → confirma
3. **Confirmação `/sucesso`** — Mostra os detalhes, gera link "Adicionar ao meu Google Calendar", abre WhatsApp com mensagem pronta pra mandar pra barbearia confirmando.
4. **Reagendamento via link** — Email de confirmação tem link pra cancelar/remarcar com token único.

### 🔒 Lado do admin (dono, protegido por login Google)

1. **Login `/admin/login`** — Google OAuth, só a conta do dono entra.
2. **Dashboard `/admin`** — Visão do dia: agendamentos de hoje, próximos, faturamento do dia.
3. **Agenda `/admin/agenda`** — Calendário visual com todos os agendamentos, arrastar pra remarcar.
4. **Agendamentos `/admin/agendamentos`** — Lista filtrável por status (pendente, confirmado, concluído, cancelado).
5. **Serviços `/admin/servicos`** — CRUD de serviços (nome, duração, preço).
6. **Horários `/admin/horarios`** — Configura dias/horários de funcionamento.
7. **Bloqueios `/admin/bloqueios`** — Férias, almoço, folga — bloqueia slots específicos.
8. **Clientes `/admin/clientes`** — Lista de quem já agendou, com histórico.

---

## Modelo de dados (Supabase)

```sql
-- Serviços oferecidos
services (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,                    -- "Corte Masculino"
  description TEXT,
  duration_minutes INT NOT NULL,          -- 30, 45, 60...
  price_cents INT NOT NULL,               -- 5000 = R$ 50,00
  active BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
)

-- Agendamentos
appointments (
  id UUID PRIMARY KEY,
  service_id UUID REFERENCES services(id),
  client_name TEXT NOT NULL,
  client_phone TEXT NOT NULL,             -- "(11) 98765-4321"
  client_email TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'pending',          -- pending|confirmed|done|cancelled|no_show
  google_event_id TEXT,                   -- ID do evento no Google Calendar
  cancel_token UUID DEFAULT gen_random_uuid(),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
)

-- Horário de funcionamento
business_hours (
  id UUID PRIMARY KEY,
  day_of_week INT NOT NULL,               -- 0=domingo, 6=sábado
  open_time TIME NOT NULL,                -- "09:00"
  close_time TIME NOT NULL,               -- "19:00"
  active BOOLEAN DEFAULT TRUE
)

-- Slots bloqueados (almoço, férias, folga)
blocked_slots (
  id UUID PRIMARY KEY,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
)

-- ===== ASSINATURA VIP =====

-- Clientes que criam conta (só assinantes VIP precisam)
users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
)

-- Plano VIP (apenas 1 no MVP, mas estrutura permite vários)
subscription_plans (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,                    -- "VIP Ilimitado"
  description TEXT,
  price_cents INT NOT NULL,              -- 15000 = R$ 150,00
  billing_period TEXT NOT NULL,          -- 'monthly'
  includes_all_services BOOLEAN DEFAULT TRUE,
  fair_use_limit_per_day INT DEFAULT 1,  -- limite anti-abuso: 1 serviço/dia
  active BOOLEAN DEFAULT TRUE,
  mercado_pago_plan_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
)

-- Assinaturas ativas dos clientes
client_subscriptions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  plan_id UUID REFERENCES subscription_plans(id),
  status TEXT NOT NULL,                  -- 'pending'|'authorized'|'paused'|'cancelled'|'past_due'
  mercado_pago_subscription_id TEXT,
  mercado_pago_payer_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  next_billing_date TIMESTAMPTZ,
  payment_method TEXT,                   -- 'credit_card'|'pix'
  card_brand TEXT,                       -- 'visa', 'master', etc
  card_last_four TEXT,
  started_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancel_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
)

-- Histórico de uso da assinatura (rastreabilidade, relatórios, "fair use")
subscription_usage (
  id UUID PRIMARY KEY,
  subscription_id UUID REFERENCES client_subscriptions(id),
  appointment_id UUID REFERENCES appointments(id),
  service_id UUID REFERENCES services(id),
  used_at TIMESTAMPTZ DEFAULT NOW()
)

-- Pagamentos recebidos do Mercado Pago (renovações mensais)
subscription_payments (
  id UUID PRIMARY KEY,
  subscription_id UUID REFERENCES client_subscriptions(id),
  mercado_pago_payment_id TEXT UNIQUE,
  amount_cents INT NOT NULL,
  status TEXT,                           -- 'approved'|'rejected'|'pending'|'refunded'
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
)
```

**Seed inicial (serviços padrão pra barbearia):**
- Corte Masculino — 30min — R$ 50
- Barba — 30min — R$ 35
- Corte + Barba — 60min — R$ 75
- Sobrancelha — 15min — R$ 20
- Pezinho — 15min — R$ 15

**Horários padrão:**
- Seg a Sex: 09:00 às 19:00
- Sábado: 09:00 às 14:00
- Domingo: fechado

---

## Fluxo de agendamento (detalhe técnico)

```
1. Cliente acessa /agendar
2. Sistema verifica se tem sessão VIP ativa (Supabase Auth)
   a. Se sim: mostra "Você é VIP ✨ - Serviços ilimitados, escolha abaixo"
   b. Se não: fluxo normal avulso
3. Sistema busca serviços ativos do Supabase
4. Cliente escolhe serviço → busca horários disponíveis:
   a. Lê `business_hours` do dia da semana escolhido
   b. Subtrai `appointments` já existentes (status pending|confirmed)
   c. Subtrai `blocked_slots`
   d. Chama Google Calendar API (freebusy) com o access_token do dono
   e. Gera slots de N em N minutos (baseado na duração do serviço)
   f. Filtra: remove slots passados, slots que conflitam
   g. Se VIP: aplica fair use (1 serviço por dia, configurável)
5. Cliente escolhe slot + preenche dados (se avulso)
6. POST /api/appointments:
   a. Valida slot ainda disponível (re-checa)
   b. Se VIP: valida fair use (já usou hoje?)
   c. INSERT no Supabase (com flag is_vip=true se aplicável)
   d. Se VIP: INSERT em subscription_usage
   e. Cria evento no Google Calendar do dono
   f. UPDATE appointment SET google_event_id
   g. Envia email de confirmação pro cliente (Resend)
   h. Envia email de notificação pro dono
   i. Retorna link wa.me pronto
7. Redireciona pra /sucesso com token
```

**Por que é robusto contra double-booking:**
- Verificação dupla (no SELECT dos slots E no INSERT)
- Transação atômica no Supabase
- Operação do Google Calendar dentro de try/catch — se falhar, marca appointment como "needs_sync" pra retry depois
- VIP: constraint única no banco `(user_id, date(used_at))` impede uso duplicado no mesmo dia

---

## Sincronização Google Calendar

**Setup (one-time, pelo dono):**
1. Dono acessa `/admin/configuracoes`
2. Clica "Conectar Google Calendar"
3. OAuth consent screen → escopo `https://www.googleapis.com/auth/calendar`
4. Sistema armazena `refresh_token` criptografado no Supabase

**Operações diárias:**
- **Criar agendamento** → `calendar.events.insert` no calendário do dono
- **Cancelar agendamento** → `calendar.events.delete`
- **Remarcar** → `calendar.events.patch` (ou delete+insert)
- **Verificar disponibilidade** → `calendar.freebusy.query` (sincroniza com eventos pessoais do dono também)

**Bonus (futuro, mas deixo estrutura pronta):**
- Webhook do Google Calendar → se dono criar evento manual na agenda, app detecta e bloqueia slot

---

## Notificações

### Email (Resend) — total integração

**Template 1 — Confirmação pro cliente (enviado ao criar):**
```
Assunto: Agendamento confirmado na GADE Barbearia ✓

Oi, [nome]!

Seu horário tá marcado:
📅 [dia da semana], [data] às [hora]
✂️ [serviço]
💰 R$ [preço]
📍 [endereço da barbearia]

[botão: Adicionar ao meu Google Calendar]
[botão: Cancelar agendamento]

Até lá!
GADE Barbearia
```

**Template 2 — Lembrete 24h antes (cron job diário):**
```
Assunto: Lembrete: seu horário na GADE Barbearia é amanhã ✂️

Oi, [nome]!

Passando pra lembrar do seu horário amanhã:
📅 [data] às [hora]
✂️ [serviço]

Te esperamos!
```

**Template 3 — Notificação pro dono (ao criar agendamento):**
```
Assunto: Novo agendamento — [nome do cliente]

📅 [data] às [hora]
✂️ [serviço]
👤 [nome] — [telefone]
[botão: Ver no painel]
```

### WhatsApp — link wa.me (MVP) + Evolution API (produção)

**MVP (zero custo):**
- Após confirmar agendamento, tela de sucesso mostra botão "Enviar confirmação por WhatsApp"
- Abre `https://wa.me/5511999999999?text=...` com mensagem pronta
- Cliente envia pro número da barbearia (1 toque)

**Produção (se quiser automatizar):**
- Evolution API (open source, self-hosted) ou Twilio
- Mesmo fluxo, mas envio automático
- Decisão fica pra depois do MVP validado

---

## 💎 Assinatura VIP — Plano Ilimitado R$ 150/mês

### Conceito

A GADE oferece um **plano VIP ilimitado** por **R$ 150/mês**: o cliente paga uma vez por mês e tem acesso ilimitado a todos os serviços (corte, barba, sobrancelha, pezinho, etc.), bastando agendar previamente.

O "agendamento prévio" funciona naturalmente como moderador — sem limite de "quantos", mas com disciplina de horário, igual a uma academia. Pra evitar abuso, o sistema aplica um **fair use** de 1 serviço por dia (configurável pelo dono).

### Comparativo de valor pro cliente

| Modalidade | Custo mensal (estimado) | Cenário típico |
|---|---|---|
| Cliente avulso | ~R$ 85/mês (1 corte + 1 barba) | Vai 2x por mês |
| **VIP Ilimitado** | **R$ 150/mês fixo** | Vai 4x+ por mês (1x por semana) |
| VIP power user | R$ 150/mês fixo | Vai 8x+ por mês (2x por semana) |

**Pra barbearia**: um VIP que vai 4x/mês paga R$ 150 e usa R$ 200 em serviços → lucro garantido. Power users (2x/semana) pagam R$ 150 por R$ 400 em serviços → **margem absurda**, sem aumentar custo de mão de obra (já é o dono cortando).

### Fluxo de assinatura (cliente novo)

```
1. Cliente acessa /assinar
2. Vê página de vendas do plano VIP:
   - "Tudo ilimitado por R$ 150/mês"
   - "Sem fidelidade, cancele quando quiser"
   - "Apenas 1 serviço por dia (agendamento prévio)"
3. Clica "Quero ser VIP"
4. Se não tem conta: tela de cadastro
   - Nome, email, telefone, senha
   - Supabase Auth cria user
5. Login automático → tela de checkout
6. Botões de escolha:
   - [Pagar com Cartão de Crédito]
   - [Pagar com PIX]
7. Cartão: CardForm Brick do MP (embed) → tokeniza → cria preapproval
   PIX: gera QR Code + copia/cola → cria preapproval com "modo PIX"
8. Webhook do MP: preapproval.created → status='authorized'
9. Cliente volta pra /sucesso-vip
10. Email de boas-vindas enviado
11. Cliente já pode agendar como VIP
```

### Fluxo de assinatura (cliente já logado)

```
1. Cliente logado vai em /minha-conta
2. Vê "Você ainda não é VIP" + CTA "Assinar VIP"
3. Pula direto pro checkout (passo 6 acima)
```

### Integração Mercado Pago — detalhe técnico

**Setup (one-time, pelo dono):**
1. Dono acessa `/admin/configuracoes/pagamentos`
2. Conecta conta Mercado Pago (OAuth ou access_token)
3. Sistema valida credenciais e armazena token criptografado
4. Plano VIP é criado no MP via API (`/preapproval_plan`) automaticamente

**Operações diárias:**

| Evento | Ação MP | Ação no Banco |
|---|---|---|
| Cliente assina | `POST /preapproval` | INSERT `client_subscriptions` status=`pending` → `authorized` (via webhook) |
| Renovação mensal | `payment.created` (webhook) | INSERT `subscription_payments` status=`approved` |
| Cartão falha | `payment.rejected` (webhook) | UPDATE `client_subscriptions` status=`past_due` + email "Atualize seu cartão" |
| Cliente cancela | `PUT /preapproval/:id` status=`cancelled` | UPDATE `client_subscriptions` status=`cancelled`, `cancelled_at`=NOW() |
| Cliente atualiza cartão | `PUT /preapproval/:id` payment_method | UPDATE `client_subscriptions` card_brand, card_last_four |

**Webhook handler (`/api/webhooks/mercadopago`):**
- Valida assinatura do webhook (header `x-signature`)
- Idempotência: checa se `data.id` já foi processado (tabela `webhook_events`)
- Atualiza DB conforme o tipo de evento
- Retorna 200 OK em < 5s (MP tem timeout curto)

**URL de notificação configurada no MP:** `https://gadebarbearia.com.br/api/webhooks/mercadopago`

### Áreas do sistema afetadas

**Novas páginas públicas:**
- `/assinar` — Página de vendas do plano VIP
- `/checkout/sucesso` — Confirmou pagamento, boas-vindas
- `/checkout/pendente` — PIX aguardando (mostra QR code se aplicável)
- `/checkout/erro` — Falha no pagamento, instruções pra tentar de novo

**Nova área logada do cliente (Supabase Auth):**
- `/login` — Login email+senha
- `/cadastro` — Criar conta
- `/minha-conta` — Dashboard pessoal:
  - Status da assinatura (ativa, próxima cobrança em X dias)
  - Meio de pagamento cadastrado (bandeira + últimos 4 dígitos)
  - Botão "Atualizar cartão" (redireciona pro MP)
  - Botão "Cancelar assinatura" (com confirmação)
  - Histórico de uso no mês atual
  - Histórico de faturas com link de download
- `/minha-conta/alterar-senha`
- `/minha-conta/esqueci-senha` (envia email)

**Novas áreas admin:**
- `/admin/assinaturas` — Lista de todas as assinaturas (ativas, canceladas, inadimplentes)
- `/admin/assinaturas/:id` — Detalhe de uma assinatura (dono pode cancelar, estender, reembolsar)
- `/admin/financeiro` — Dashboard com:
  - **MRR** (Monthly Recurring Revenue) — soma das assinaturas ativas
  - **Churn** (% que cancelou no mês)
  - **LTV médio** (tempo médio que um assinante fica)
  - Gráfico de receita últimos 6 meses
  - Lista de pagamentos falhados (pra ação manual)
- `/admin/configuracoes/pagamentos` — Conectar/desconectar MP, ver taxas

### Booking para VIP — diferenças

- Detecta sessão logada automaticamente
- Banner: "✨ Você é VIP — serviços ilimitados!"
- Pula a tela de preço (não tem custo)
- Pula campo de pagamento
- Aplica fair use: 1 serviço por dia (configurável)
- Resto do fluxo idêntico (escolhe serviço, data, horário, confirma)

### Notificações extras (cliente VIP)

**Email de boas-vindas (ao assinar):**
```
Assunto: Bem-vindo ao GADE VIP! ✨

Oi, [nome]!

Sua assinatura VIP tá ativa. Agora você tem serviços ilimitados
na GADE Barbearia por R$ 150/mês.

📋 Seus benefícios:
- Corte, barba, sobrancelha, pezinho — tudo incluso
- Basta agendar pelo site
- Cancele quando quiser, sem multa

Próxima cobrança: [data]
Meio de pagamento: [bandeira] final [xxxx]

[botão: Agendar agora]
[botão: Ver minha conta]
```

**Email 3 dias antes da renovação:**
```
Assunto: Sua assinatura VIP renova em 3 dias

Lembrete: no dia [data] será cobrado R$ 150 na sua [bandeira] final [xxxx].

Não quer renovar? Cancele até [data-1] pelo seu painel.
[botão: Gerenciar assinatura]
```

**Email de pagamento falhou:**
```
Assunto: ⚠️ Não conseguimos renovar sua assinatura VIP

Oi, [nome], o cartão final [xxxx] foi recusado. Você tem até
[data + 7 dias] pra atualizar, senão perde o acesso VIP.

[botão: Atualizar cartão agora]
```

---

## Design / UX

- **Identidade visual:** Usa a logo GADE que já temos. Paleta: preto + branco + um acento (proposta: dourado `#C9A961` ou vermelho `#A0252E`).
- **Tipografia:** Mesmo estilo da logo (geometric sans como Montserrat/Inter).
- **Mobile-first:** 80% dos agendamentos vão ser pelo celular.
- **Acessibilidade:** Botões grandes, contraste alto, navegação simples.

**Telas principais (mockup mental):**

```
┌─────────────────────────┐
│  [LOGO GADE]            │
│                         │
│  Barbearia tradicional  │
│  com agendamento fácil  │
│                         │
│  ┌────────────────────┐ │
│  │  Agendar agora  →  │ │
│  └────────────────────┘ │
│                         │
│  Nossos serviços:       │
│  • Corte — R$ 50 (30m)  │
│  • Barba  — R$ 35 (30m) │
│  • Combo — R$ 75 (60m)  │
│                         │
│  [Instagram] [Maps]     │
└─────────────────────────┘
```

---

## Cronograma de execução

| Etapa                                       | Tempo estimado |
|--------------------------------------------|----------------|
| Setup projeto, schema Supabase, auth admin  | 1 dia          |
| UI pública (landing + fluxo de agendamento) | 1.5 dias       |
| API de agendamento + Google Calendar        | 1.5 dias       |
| Painel admin (dashboard + agenda + CRUD)    | 2 dias         |
| Notificações (email + WhatsApp)             | 0.5 dia        |
| **— FASE 1 (MVP básico) —**                | **~6.5 dias** |
|                                            |                |
| Schema de assinaturas + Supabase Auth cliente | 0.5 dia     |
| Páginas /assinar, /checkout, webhooks MP    | 1.5 dias       |
| Área /minha-conta (gestão de assinatura)    | 1 dia          |
| Booking adaptado pra VIP (detecção + fair use) | 0.5 dia    |
| Admin financeiro (MRR, churn, pagamentos)   | 0.5 dia        |
| Testes com MP sandbox + deploy              | 0.5 dia        |
| **— FASE 2 (Assinatura VIP) —**            | **~4.5 dias** |
|                                            |                |
| **Total**                                  | **~11 dias úteis** |

---

## Como verificar que está pronto

**Checklist de aceitação — Fase 1 (Agendamento):**

- [ ] Cliente consegue agendar em < 1 minuto pelo celular
- [ ] Aparece no Google Calendar do dono em < 5 segundos
- [ ] Cliente recebe email de confirmação com link "Adicionar ao Google Calendar"
- [ ] Cliente recebe email de lembrete 24h antes
- [ ] Dono recebe email a cada novo agendamento
- [ ] Painel admin mostra todos agendamentos do dia
- [ ] Dono consegue bloquear um dia/horário e isso reflete no fluxo público
- [ ] Dono consegue cancelar agendamento pelo painel
- [ ] Slot já ocupado não aparece pra outro cliente (sem double-booking)
- [ ] Funciona 100% no mobile
- [ ] Site carrega em < 2 segundos (Lighthouse > 90)
- [ ] HTTPS ativo, domínio próprio (gadebarbearia.com.br ou similar)

**Checklist de aceitação — Fase 2 (Assinatura VIP):**

- [ ] Cliente consegue se cadastrar (email+senha) em < 1 minuto
- [ ] Cliente consegue assinar VIP via cartão de crédito (sandbox testado)
- [ ] Cliente consegue assinar VIP via PIX (sandbox testado)
- [ ] Webhook do MP processa eventos corretamente (assinatura criada, pagamento, cancelamento)
- [ ] Email de boas-vindas enviado ao assinar
- [ ] Email 3 dias antes da renovação enviado
- [ ] Email de pagamento falhado enviado (com link pra atualizar cartão)
- [ ] Cliente VIP consegue cancelar pelo `/minha-conta`
- [ ] Cliente VIP consegue atualizar cartão pelo `/minha-conta`
- [ ] Cliente VIP consegue baixar faturas
- [ ] Sistema impede VIP de agendar 2x no mesmo dia (fair use)
- [ ] Admin vê MRR, churn, LTV no `/admin/financeiro`
- [ ] Admin vê lista de pagamentos falhados (pra ação manual)
- [ ] Renovação mensal automática funciona (testada com sandbox)
- [ ] Funciona com cartão recusado → status past_due → grace period → cancelamento

---

## Riscos e decisões pendentes

1. **Domínio** — Qual o domínio da barbearia? Tem? Quer comprar?
2. **Endereço** — Preciso saber pra colocar na confirmação
3. **WhatsApp da barbearia** — Número pra onde vão as notificações
4. **Email do dono** — Pra receber notificações de novos agendamentos
5. **Serviços reais** — Confirmar lista de serviços, durações e preços
6. **Cor de acento** — Dourado, vermelho, ou outra?
7. **Conta Mercado Pago** — O dono tem? Se não, precisa criar (5 min, gratuito) e gerar access_token de produção
8. **CPF do dono e da barbearia** — Necessário pra configurar MP em produção (datas de cobrança,收款)
9. **Política de cancelamento** — VIP pode cancelar a qualquer momento? Avisar com X dias de antecedência? Reembolso proporcional?
10. **Fair use** — 1 serviço/dia tá bom? Ou prefere 1 por dia útil, ou 20 por mês?

Tudo isso eu pergunto no momento certo, não trava o início — pra Fase 1 só preciso de 1-5, pra Fase 2 preciso de 7-10.

---

## Próximo passo

Se você topar, eu começo HOJE:
1. Subo o projeto Next.js com tudo configurado
2. Crio o banco no Supabase com a seed
3. Te entrego uma primeira versão navegável em ~3 dias pra você mostrar pro dono
4. A gente itera a partir do feedback dele

**Posso começar?**
