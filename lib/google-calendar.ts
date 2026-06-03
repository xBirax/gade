// Google Calendar API — wrapper usando googleapis.
// Usado pelo app pra ler free/busy do dono, criar/editar/cancelar
// eventos quando há agendamentos.
//
// Auth: usa o refresh_token (env GOOGLE_REFRESH_TOKEN) do dono e troca
// por um access_token automaticamente. Em produção, pode ser substituído
// por OAuth2 client com storage do token do usuário logado.
import { google, calendar_v3 } from "googleapis";

// Cliente OAuth2
function makeOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.NEXTAUTH_URL
      ? `${process.env.NEXTAUTH_URL}/api/auth/callback/google`
      : undefined
  );
}

// Configura credenciais: ou usa access token fresco OU usa refresh token
// pra gerar um novo.
function getCalendarClient(accessToken?: string): calendar_v3.Calendar {
  const auth = makeOAuth2Client();
  if (accessToken) {
    auth.setCredentials({ access_token: accessToken });
  } else if (process.env.GOOGLE_REFRESH_TOKEN) {
    auth.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });
  } else {
    throw new Error(
      "Google Calendar: nem accessToken nem GOOGLE_REFRESH_TOKEN configurados."
    );
  }
  return google.calendar({ version: "v3", auth });
}

const DEFAULT_CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID || "primary";

export interface BusyRangeRaw {
  start: string;
  end: string;
}

export interface GoogleFreeBusyResult {
  busy: BusyRangeRaw[];
}

/**
 * Retorna os intervalos ocupados na agenda do dono entre timeMin e timeMax.
 * Serve pra subtrair dos slots disponíveis.
 */
export async function getFreeBusy(
  timeMin: string,
  timeMax: string,
  accessToken?: string
): Promise<GoogleFreeBusyResult> {
  const calendar = getCalendarClient(accessToken);
  const res = await calendar.freebusy.query({
    requestBody: {
      timeMin,
      timeMax,
      items: [{ id: DEFAULT_CALENDAR_ID }],
    },
  });
  const busy = res.data.calendars?.[DEFAULT_CALENDAR_ID]?.busy ?? [];
  return {
    busy: busy
      .filter((b) => b.start && b.end)
      .map((b) => ({ start: b.start!, end: b.end! })),
  };
}

export interface CreateEventInput {
  summary: string;
  description?: string;
  start: string; // ISO
  end: string; // ISO
  attendeeEmails?: string[];
}

export interface CreateEventResult {
  id: string;
  htmlLink?: string;
}

/**
 * Cria um evento no calendário do dono. Retorna o id (pra salvar em
 * appointments.google_event_id).
 */
export async function createEvent(
  input: CreateEventInput,
  accessToken?: string
): Promise<CreateEventResult> {
  const calendar = getCalendarClient(accessToken);
  const res = await calendar.events.insert({
    calendarId: DEFAULT_CALENDAR_ID,
    requestBody: {
      summary: input.summary,
      description: input.description,
      start: { dateTime: input.start },
      end: { dateTime: input.end },
      attendees: input.attendeeEmails?.map((email) => ({ email })),
      reminders: {
        useDefault: true,
      },
    },
  });
  if (!res.data.id) {
    throw new Error("Google Calendar: evento criado sem id de retorno.");
  }
  return { id: res.data.id, htmlLink: res.data.htmlLink ?? undefined };
}

/**
 * Atualiza um evento existente (ex: reagendamento).
 * Se for passado patch.start/end, mexe nas datas.
 */
export async function updateEvent(
  eventId: string,
  patch: Partial<CreateEventInput>,
  accessToken?: string
): Promise<CreateEventResult> {
  const calendar = getCalendarClient(accessToken);
  const res = await calendar.events.patch({
    calendarId: DEFAULT_CALENDAR_ID,
    eventId,
    requestBody: {
      ...(patch.summary ? { summary: patch.summary } : {}),
      ...(patch.description ? { description: patch.description } : {}),
      ...(patch.start ? { start: { dateTime: patch.start } } : {}),
      ...(patch.end ? { end: { dateTime: patch.end } } : {}),
      ...(patch.attendeeEmails
        ? { attendees: patch.attendeeEmails.map((email) => ({ email })) }
        : {}),
    },
  });
  if (!res.data.id) {
    throw new Error("Google Calendar: evento atualizado sem id de retorno.");
  }
  return { id: res.data.id, htmlLink: res.data.htmlLink ?? undefined };
}

/**
 * Deleta um evento (ex: cancelamento de agendamento).
 * Idempotente: 404/410 são tratados como sucesso.
 */
export async function deleteEvent(
  eventId: string,
  accessToken?: string
): Promise<void> {
  const calendar = getCalendarClient(accessToken);
  try {
    await calendar.events.delete({
      calendarId: DEFAULT_CALENDAR_ID,
      eventId,
    });
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 404 || code === 410) {
      // já não existe — ok
      return;
    }
    throw err;
  }
}
