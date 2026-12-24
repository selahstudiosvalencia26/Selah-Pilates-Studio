import { readDocument, writeDocument } from "@/kit/database";

// How many reset emails may go out. Kept in the database, not in memory, because a live site runs several copies of the server
// that do not share memory: a counter in memory could be dodged by landing on another copy. Only emails that are really about
// to be sent are counted, so strangers' addresses never use it up.
//   - the same person: at most 3 an hour, and not twice within 2 minutes;
//   - everyone together: at most 10 an hour, so the studio's Gmail (about 500 a day) can never be drained through this door.
export const PER_PERSON = 3;
export const IN_ALL = 10;
export const HOUR = 60 * 60 * 1000;
export const GAP = 2 * 60 * 1000;

export type Sent = { to: string; at: number }[];

/** Pure rule: may another reset email go to this address now? `history` is what was sent before. */
export function mayEmail(history: Sent, to: string, now: number): boolean {
  const recent = history.filter((s) => now - s.at < HOUR);
  const mine = recent.filter((s) => s.to === to);
  return recent.length < IN_ALL && mine.length < PER_PERSON && !mine.some((s) => now - s.at < GAP);
}

/** Ask for a place in the budget, and take it when there is one. Anything unclear (the database cannot be read) is a no. */
export async function reserveSend(to: string, now: number = Date.now()): Promise<boolean> {
  try {
    const saved = (await readDocument("reset-sent")) as { sent?: Sent } | undefined;
    const history = (Array.isArray(saved?.sent) ? saved.sent : []).filter((s) => typeof s?.to === "string" && typeof s?.at === "number" && now - s.at < HOUR);
    if (!mayEmail(history, to, now)) return false;
    await writeDocument("reset-sent", { sent: [...history, { to, at: now }] });
    return true;
  } catch (e) {
    console.error("reset budget could not be read", e instanceof Error ? e.name : "unknown");
    return false;
  }
}
