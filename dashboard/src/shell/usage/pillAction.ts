"use server";

import { isOwner } from "@/shell/systems/owner";
import { healthSummary } from "./health";
import { readHealth } from "./healthRead";

// The small status pill asks this once the page is open, so no page waits for the checks. Owner only, like the Systems page.
export async function readPill(): Promise<{ level: "fine" | "bad"; words: string } | null> {
  if (!(await isOwner())) return null;
  try {
    return healthSummary((await readHealth()).items);
  } catch {
    return null;
  }
}
