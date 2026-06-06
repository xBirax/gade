export default async function sendReminders() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.URL;
  const cronSecret = process.env.CRON_SECRET;

  if (!baseUrl || !cronSecret) {
    console.error("[netlify scheduled reminders] Missing NEXT_PUBLIC_APP_URL/URL or CRON_SECRET");
    return new Response(null, { status: 204 });
  }

  const response = await fetch(new URL("/api/cron/send-reminders", baseUrl), {
    method: "GET",
    headers: {
      authorization: `Bearer ${cronSecret}`,
    },
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(
      "[netlify scheduled reminders] Reminder route failed",
      response.status,
      body.slice(0, 500),
    );
  }

  return new Response(null, { status: 204 });
}
