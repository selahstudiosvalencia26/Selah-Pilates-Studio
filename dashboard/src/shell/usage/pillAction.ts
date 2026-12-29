"use server";

import { isOwner } from "@/shell/systems/owner";
import { leftRows, type Left } from "./count";
import { healthSummary, type Health } from "./health";
import { readHealth } from "./healthRead";
import { readEmails, readSpace } from "./numbers";

export type PillState = { level: "fine" | "bad"; words: string; items: Health[]; left: Left[] };

// The small status pill asks this once the page is open, so no page waits for the checks. Owner only, like the Systems page.
export async function readPill(): Promise<PillState | null> {
  if (!(await isOwner())) return null;
  try {
    const [{ items }, emails, space] = await Promise.all([readHealth(), readEmails().catch(() => ({ ok: false, why: "off" }) as const), readSpace().catch(() => ({ ok: false, why: "off" }) as const)]);
    return { ...healthSummary(items), items, left: leftRows(emails, space) };
  } catch {
    return null;
  }
}
