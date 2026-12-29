import { timingSafeEqual } from "node:crypto";
import { databaseOn, writeDocument } from "@/kit/database";
import { CRON_DOC } from "@/shell/usage/healthRead";
import { sendReminders } from "@/systems/booking/reminders";

// Vercel calls this each morning (vercel.json, "crons") with CRON_SECRET, which only Vercel and the server know. Without that
// variable, or without the right one, nothing is done.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const right = (header: string | null): boolean => {
  const secret = (process.env.CRON_SECRET ?? "").trim();
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
};

export async function GET(request: Request) {
  if (!right(request.headers.get("authorization"))) return Response.json({ ok: false }, { status: 401 });
  // Each run leaves a note, so the Systems page can say whether the job is running and warn when a morning is missed.
  const note = (ok: boolean, sent: number) => (databaseOn() ? writeDocument(CRON_DOC, { at: new Date().toISOString(), ok, sent }).catch(() => undefined) : Promise.resolve());
  try {
    const sent = await sendReminders();
    await note(true, sent);
    return Response.json({ ok: true, sent });
  } catch (e) {
    console.error("reminders failed", e instanceof Error ? e.message : "unknown");
    await note(false, 0);
    return Response.json({ ok: false }, { status: 500 });
  }
}
