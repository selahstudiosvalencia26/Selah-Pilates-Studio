import { parseCharges, vercelUse, type VercelUse } from "./vercel";

// Live use of the free Vercel plan: the last 30 days, the same window Vercel's own Usage page shows. It needs a read-only key from Vercel
// in VERCEL_TOKEN (and VERCEL_TEAM_ID for a team). Vercel may refuse a free plan, so every answer says what happened, in plain words,
// and nothing is guessed. The key is only ever sent to Vercel and never written to a log.
export type VercelState = { state: "off" } | { state: "refused"; why: string } | { state: "ok"; rows: VercelUse[]; found: number };

const env = (name: string) => (process.env[name] ?? "").trim();

export async function readVercel(now = new Date()): Promise<VercelState> {
  const token = env("VERCEL_TOKEN");
  if (!token) return { state: "off" };
  const from = new Date(now.getTime() - 30 * 86_400_000).toISOString();
  const query = new URLSearchParams({ from, to: now.toISOString(), ...(env("VERCEL_TEAM_ID") ? { teamId: env("VERCEL_TEAM_ID") } : {}) });
  try {
    const answer = await fetch(`https://api.vercel.com/v1/billing/charges?${query}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000), next: { revalidate: 600 } });
    if (answer.status === 401 || answer.status === 403) return { state: "refused", why: "Vercel did not accept the key. Check VERCEL_TOKEN (and VERCEL_TEAM_ID)." };
    if (answer.status === 404) return { state: "refused", why: "Vercel does not share usage numbers for this plan." };
    if (!answer.ok) return { state: "refused", why: `Vercel could not answer (${answer.status}).` };
    const charges = parseCharges(await answer.text());
    return { state: "ok", rows: vercelUse(charges), found: charges.length };
  } catch (e) {
    console.error("vercel usage not read", e instanceof Error ? e.name : "unknown");
    return { state: "refused", why: "Vercel could not be reached." };
  }
}
