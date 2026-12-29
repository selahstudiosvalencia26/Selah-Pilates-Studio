// The wording for "Is it running?": the morning reminder job, email, the database, and the last automatic database update. Plain rules with
// no saving and no screen, so each is tested alone. A state that cannot be known is said so, never guessed.
export type Level = "fine" | "bad" | "quiet";
export type Health = { title: string; level: Level; words: string };

export const HOUR = 3_600_000;

/** "just now", "3 hours ago", "2 days ago". */
export function ago(iso: string, now: Date): string {
  const ms = now.getTime() - Date.parse(iso);
  if (!Number.isFinite(ms) || ms < 0) return "just now";
  const hours = Math.floor(ms / HOUR);
  if (hours < 1) return ms < 120_000 ? "just now" : `${Math.floor(ms / 60_000)} minutes ago`;
  if (hours < 48) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

export type CronLast = { at: string; ok: boolean; sent: number } | null;

// The reminder job runs once each morning. Over 36 hours without a run means a morning was missed.
export function cronHealth(last: CronLast, now: Date, secretSet: boolean, remindersOn: boolean): Health {
  const title = "Class reminders";
  if (!secretSet) return { title, level: "bad", words: "Emails customers the day before their class. Not set up: add CRON_SECRET in Vercel so it can run." };
  if (!last) return { title, level: "quiet", words: "Emails customers the day before their class. It runs every morning at 8:00 AM. Nothing is wrong, it has just not had its first run yet." };
  if (now.getTime() - Date.parse(last.at) > 36 * HOUR) return { title, level: "bad", words: `Emails customers the day before their class. A morning was missed: it last ran ${ago(last.at, now)}.` };
  if (!last.ok) return { title, level: "bad", words: `Emails customers the day before their class. The last run failed ${ago(last.at, now)}. Check Vercel, Logs.` };
  return { title, level: "fine", words: `Emails customers the day before their class. Last ran ${ago(last.at, now)}.${remindersOn ? ` It sent ${last.sent} ${last.sent === 1 ? "reminder" : "reminders"}.` : " The reminder email is switched off, so nothing is sent. Turn it on in Settings, Email."}` };
}

export type LastMail = { at: string; ok: boolean; why: string } | null;

export function emailHealth(last: LastMail, now: Date, connected: boolean): Health {
  const title = "Email";
  if (!connected) return { title, level: "quiet", words: "Not connected yet." };
  if (!last) return { title, level: "quiet", words: "Nothing sent yet." };
  if (!last.ok) return { title, level: "bad", words: `The last email failed, ${ago(last.at, now)}. ${last.why}` };
  return { title, level: "fine", words: `Working. The last email went out ${ago(last.at, now)}.` };
}

export function databaseHealth(state: "off" | "up" | "down"): Health {
  const title = "Database";
  if (state === "off") return { title, level: "quiet", words: "Not connected." };
  if (state === "up") return { title, level: "fine", words: "Awake. It answered just now." };
  return { title, level: "bad", words: "Not answering. A free Supabase project pauses after a week with no use. Open Supabase and press Restore." };
}

export type UpdateRun = { status: string; conclusion: string | null; at: string } | null;

export function updateHealth(run: UpdateRun | undefined, now: Date): Health {
  const title = "Database update";
  if (run === undefined) return { title, level: "quiet", words: "Could not check. Open the run page to see." };
  if (run === null) return { title, level: "quiet", words: "Has not run yet." };
  if (run.status !== "completed") return { title, level: "quiet", words: "Running now." };
  if (run.conclusion === "success") return { title, level: "fine", words: `Up to date. It last ran ${ago(run.at, now)}.` };
  return { title, level: "bad", words: `The last update failed, ${ago(run.at, now)}. Open the run page to see why.` };
}
