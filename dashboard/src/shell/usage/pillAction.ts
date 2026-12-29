"use server";

import { isOwner } from "@/shell/systems/owner";
import { emailWarning, FULL_WARNING, leftRows, spaceWarning, type Left } from "./count";
import { healthSummary, type Health } from "./health";
import { readHealth } from "./healthRead";
import { readEmails, readSpace } from "./numbers";
import { readVercel } from "./vercelRead";

export type PillState = { level: "fine" | "warn" | "bad"; words: string; items: Health[]; left: Left[]; warnings: string[] };

// The small status pill asks this once the page is open, so no page waits for the checks. Owner only, like the Systems page.
export async function readPill(): Promise<PillState | null> {
  if (!(await isOwner())) return null;
  try {
    const [{ items }, emails, space, vercel] = await Promise.all([
      readHealth(),
      readEmails().catch(() => ({ ok: false, why: "off" }) as const),
      readSpace().catch(() => ({ ok: false, why: "off" }) as const),
      readVercel().catch(() => ({ state: "off" }) as const),
    ]);
    const site = vercel.state === "ok" ? vercel.rows.map((r) => ({ label: r.name, words: r.words, used: r.used })) : [];
    const warnings = [emailWarning(emails), spaceWarning(space), ...site.filter((r) => r.used >= FULL_WARNING).map((r) => `${r.label} on Vercel is getting full (${r.words}).`)].filter((w): w is string => w !== null);
    return { ...healthSummary(items, warnings.length), items, left: [...leftRows(emails, space), ...site], warnings };
  } catch {
    return null;
  }
}
