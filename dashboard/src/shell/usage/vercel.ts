import { VERCEL_LIMITS, type Limit } from "./links";

// Live use of the free Vercel plan, read from Vercel's billing report (one line per day and service). Plain rules, no network, so they
// are tested alone. A line or a unit that cannot be understood is left out, never guessed.
export type Charge = { service: string; unit: string; quantity: number };
export type VercelUse = { name: string; words: string; used: number };

/** Add up the report by service and unit. Lines that are not whole JSON, or that have no measured use, are skipped. */
export function parseCharges(text: string): Charge[] {
  const sums = new Map<string, Charge>();
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      const c = JSON.parse(line) as { ServiceName?: unknown; ChargeDescription?: unknown; ConsumedQuantity?: unknown; ConsumedUnit?: unknown };
      const quantity = Number(c.ConsumedQuantity);
      const service = String(c.ServiceName ?? c.ChargeDescription ?? "").trim();
      const unit = String(c.ConsumedUnit ?? "").trim();
      if (!service || !unit || c.ConsumedQuantity == null || !Number.isFinite(quantity)) continue;
      const key = `${service}|${unit}`;
      sums.set(key, { service, unit, quantity: (sums.get(key)?.quantity ?? 0) + quantity });
    } catch {
      // a broken line is skipped
    }
  }
  return [...sums.values()];
}

const GB = 1024 ** 3;
// The quantity in the unit the limit is written in (a count, gigabytes or hours), or null when the unit is not one we know.
function inUnit(c: Charge, want: Limit["unit"]): number | null {
  const u = c.unit.toLowerCase();
  if (want === "count") return /^(requests?|invocations?|count|transformations?|images?|reads?|writes?)$/.test(u) ? c.quantity : null;
  if (want === "gb") {
    if (u === "gb" || u === "gigabytes") return c.quantity;
    if (u === "mb" || u === "megabytes") return c.quantity / 1024;
    if (u === "tb" || u === "terabytes") return c.quantity * 1024;
    if (u === "bytes" || u === "b") return c.quantity / GB;
    return null;
  }
  if (u.startsWith("hour")) return c.quantity;
  if (u.startsWith("minute")) return c.quantity / 60;
  if (u.startsWith("second")) return c.quantity / 3600;
  return null;
}

const number = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 10_000 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : `${Math.round(n)}`);
const hours = (h: number) => (h < 1 ? `${Math.round(h * 60)}m` : `${+h.toFixed(1)}h`);

/** The use of each limit that matters, for the ones the report names. A limit the report does not mention is left out. */
export function vercelUse(charges: Charge[], limits: Limit[] = VERCEL_LIMITS): VercelUse[] {
  const rows: VercelUse[] = [];
  for (const l of limits) {
    const found = charges.filter((c) => l.match.some((m) => c.service.toLowerCase().includes(m)));
    const values = found.map((c) => inUnit(c, l.unit)).filter((v): v is number => v !== null);
    if (values.length === 0) continue;
    const used = values.reduce((a, b) => a + b, 0);
    const words = l.unit === "gb" ? `${+used.toFixed(2)} GB of ${l.max} GB` : l.unit === "hours" ? `${hours(used)} of ${l.max}h` : `${number(used)} of ${number(l.max)}`;
    rows.push({ name: l.name, words, used: used / l.max });
  }
  return rows;
}
