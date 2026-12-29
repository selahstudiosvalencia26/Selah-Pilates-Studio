import { buttonClass } from "@/kit/Button";
import { FULL_WARNING } from "./count";
import type { Place } from "./links";
import type { VercelState } from "./vercelRead";

// Under the numbers: for each free plan, the page that has the full picture. Opens in a new tab, so the dashboard stays where it was.
export default function WhereToCheck({ places, vercel }: { places: Place[]; vercel: VercelState }) {
  const live = new Map(vercel.state === "ok" ? vercel.rows.map((r) => [r.name, r]) : []);
  // The Vercel numbers are listed only when they are live. Without them it is just a button.
  const showLimits = live.size > 0;
  const status =
    vercel.state === "off" ? "Live numbers are not connected yet. Ask your builder." : vercel.state === "refused" ? `Live numbers are not available: ${vercel.why}` : live.size === 0 ? "Vercel answered, but with nothing to match yet." : "Live, from the last 30 days.";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4">
      <div>
        <h3 className="text-sm font-semibold">Where to check each free plan</h3>
        <p className="text-[13px] text-text-soft">The numbers above are what this dashboard can see. These pages show the rest.</p>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3">
        {places.map((p) => (
          <li key={p.title} className="grid min-w-0 content-between gap-3">
            <div className="grid gap-0.5">
              <p className="text-[13px] font-medium">{p.title}</p>
              <p className="text-[13px] text-text-soft">{p.words}</p>
              {p.limits && showLimits && (
                <ul className="mt-1 grid gap-2">
                  <li role="status" className="text-xs text-text-soft">
                    {status}
                  </li>
                  {p.limits.map((l) => {
                    const use = live.get(l.name);
                    return (
                    <li key={l.name} className="grid gap-0.5 text-[13px]">
                      <p className="flex justify-between gap-3">
                        <span className="font-medium">{l.name}</span>
                        <span className="shrink-0 tabular-nums">{use ? use.words : `limit ${l.limit}`}</span>
                      </p>
                      {use && (
                        <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-selected">
                          <span className={`block h-full rounded-full ${use.used >= FULL_WARNING ? "bg-warning" : "bg-accent"}`} style={{ width: `${Math.min(100, Math.max(use.used > 0 ? 2 : 0, use.used * 100))}%` }} />
                        </span>
                      )}
                      <p className="text-text-soft">{l.why}</p>
                      <p className="text-xs text-text-soft">On Vercel: {l.vercel}</p>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <a href={p.href} target="_blank" rel="noopener noreferrer" className={`${buttonClass("secondary")} justify-center`}>
              {p.button}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
