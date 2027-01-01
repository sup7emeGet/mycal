const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  DISCORD_WEBHOOK_URL,
  RESEND_API_KEY,
  REMINDER_EMAIL,
  GITHUB_EVENT_NAME,
  MYCAL_OWNER_USER_ID,
} = process.env;

const ownerUserId = MYCAL_OWNER_USER_ID?.trim();
const ownerFilter = ownerUserId
  ? `&user_id=eq.${encodeURIComponent(ownerUserId)}`
  : '';

const APP_URL = 'https://mycal-kappa.vercel.app';
const isManualTest = GITHUB_EVENT_NAME === 'workflow_dispatch';

const sbHeaders = {
  apikey: SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
};

// Exact IST (UTC+5:30) date & time
const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
const today = ist.toISOString().slice(0, 10);
const hh = ist.getUTCHours();
const mm = ist.getUTCMinutes();
const nowMins = hh * 60 + mm;

async function sendDiscord(content) {
  if (!DISCORD_WEBHOOK_URL) return;
  const res = await fetch(DISCORD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error(`Discord error: ${res.status}`);
}

async function sendEmail(subject, html) {
  if (!RESEND_API_KEY || !REMINDER_EMAIL) return;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'MyCal <onboarding@resend.dev>',
      to: [REMINDER_EMAIL],
      subject,
      html,
    }),
  });
  if (!res.ok) console.error('Resend error:', await res.text());
}

async function checkNightCheckin() {
  // Runs at 10:00 PM IST (mm < 25 avoids overlap with 10:30 PM hourly run) or manual test
  if (!(hh === 22 && mm < 25) && !isManualTest) return;

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/daily_notes?note_date=eq.${today}${ownerFilter}&select=night_reflection`,
    { headers: sbHeaders }
  );
  const notes = await res.json();
  const alreadyDone = Array.isArray(notes) && notes.some((n) => n.night_reflection?.trim());

  if (!alreadyDone || isManualTest) {
    const msg = `🌙 **Aaj ka din kaisa gya?** (${today})\nApna aaj ka summary, mood ya voice note record kar lo:\n${APP_URL}`;
    await sendDiscord(msg);
    await sendEmail(
      `🌙 Aaj ka din kaisa gya? (${today})`,
      `<p>Apna aaj ka summary, mood ya voice note record kar lo:</p><p><a href="${APP_URL}">Open MyCal</a></p>`
    );
    console.log('Sent Night Check-in reminder.');
  }
}

async function checkEvents() {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/events?event_date=eq.${today}&reminded=eq.false${ownerFilter}&select=*`,
    { headers: sbHeaders }
  );
  const events = await res.json();
  if (!Array.isArray(events)) return;

  for (const ev of events) {
    let isDue = false;
    if (!ev.start_time) {
      isDue = hh >= 8 || isManualTest;
    } else {
      const [eh, em] = ev.start_time.split(':').map(Number);
      const evMins = eh * 60 + (em || 0);
      isDue = evMins >= nowMins - 15 && evMins <= nowMins + 65;
    }

    if (!isDue) continue;

    const timeLabel = ev.start_time ? ` at **${ev.start_time.slice(0, 5)}**` : ' (Today)';
    const msg = `⏰ **MyCal Reminder:** ${ev.title}${timeLabel}\n${ev.description ? `> ${ev.description}\n` : ''}${APP_URL}`;

    if (ev.remind_discord) await sendDiscord(msg);
    if (ev.remind_email) {
      await sendEmail(
        `⏰ Reminder: ${ev.title}`,
        `<p><strong>${ev.title}</strong>${ev.start_time ? ` at ${ev.start_time.slice(0, 5)}` : ''}</p><p>${ev.description || ''}</p><p><a href="${APP_URL}">Open MyCal</a></p>`
      );
    }

    if (ev.remind_discord || ev.remind_email) {
      await fetch(`${SUPABASE_URL}/rest/v1/events?id=eq.${ev.id}`, {
        method: 'PATCH',
        headers: sbHeaders,
        body: JSON.stringify({ reminded: true }),
      });
      console.log(`Reminded event: ${ev.title}`);
    }
  }
}

await checkNightCheckin();
await checkEvents();