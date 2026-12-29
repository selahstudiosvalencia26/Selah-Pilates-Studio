"use server";

import { isOwner } from "@/shell/systems/owner";
import { healthSummary, type Health } from "./health";
import { readHealth } from "./healthRead";

export type PillState = { level: "fine" | "bad"; words: string; items: Health[] };

// The small status pill asks this once the page is open, so no page waits for the checks. Owner only, like the Systems page.
export async function readPill(): Promise<PillState | null> {
  if (!(await isOwner())) return null;
  try {
    const { items } = await readHealth();
    return { ...healthSummary(items), items };
  } catch {
    return null;
  }
}
