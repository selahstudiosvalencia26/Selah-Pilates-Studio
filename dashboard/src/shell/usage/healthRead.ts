import { readEmailSettings, isEmailOn } from "@/kit/emailSettings";
import { databaseOn, readDocument } from "@/kit/database";
import { lastEmail, mailReady } from "@/kit/mailer";
import { cronHealth, databaseHealth, emailHealth, updateHealth, type CronLast, type Health, type UpdateRun } from "./health";

// Where the morning job leaves a note each time it runs (src/app/api/cron/reminders/route.ts).
export const CRON_DOC = "cron-last";

const timeout = <T,>(work: Promise<T>, ms: number): Promise<T> => Promise.race([work, new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);

async function databaseState(): Promise<"off" | "up" | "down"> {
  if (!databaseOn()) return "off";
  try {
    await timeout(readDocument("health-ping"), 4000);
    return "up";
  } catch {
    return "down";
  }
}

// The address of the database update on GitHub. Vercel tells the server which repository it was built from, so nothing is typed in.
export function updatePage(): string | null {
  const owner = (process.env.VERCEL_GIT_REPO_OWNER ?? "").trim();
  const repo = (process.env.VERCEL_GIT_REPO_SLUG ?? "").trim();
  return owner && repo ? `https://github.com/${owner}/${repo}/actions/workflows/database.yml` : null;
}

// The newest run of the database update. A public repository can be asked without a key. undefined means it could not be checked.
async function lastUpdate(): Promise<UpdateRun | undefined> {
  const page = updatePage();
  if (!page) return undefined;
  try {
    const api = page.replace("https://github.com/", "https://api.github.com/repos/") + "/runs?per_page=1";
    const answer = await timeout(fetch(api, { headers: { Accept: "application/vnd.github+json" }, next: { revalidate: 60 } }), 4000);
    if (!answer.ok) return undefined;
    const run = ((await answer.json()) as { workflow_runs?: { status: string; conclusion: string | null; updated_at: string }[] }).workflow_runs?.[0];
    return run ? { status: run.status, conclusion: run.conclusion, at: run.updated_at } : null;
  } catch {
    return undefined;
  }
}

export async function readHealth(now = new Date()): Promise<{ items: Health[]; updatePage: string | null }> {
  const [cron, mail, db, update, settings] = await Promise.all([
    databaseOn() ? (readDocument(CRON_DOC).catch(() => undefined) as Promise<CronLast | undefined>) : Promise.resolve(undefined),
    lastEmail(),
    databaseState(),
    lastUpdate(),
    readEmailSettings(),
  ]);
  const cronLast = cron && typeof cron.at === "string" ? cron : null;
  return {
    items: [
      cronHealth(cronLast, now, Boolean((process.env.CRON_SECRET ?? "").trim()), isEmailOn(settings, "booking", "reminder", false)),
      emailHealth(mail, now, mailReady()),
      databaseHealth(db),
      updateHealth(update, now),
    ],
    updatePage: updatePage(),
  };
}
