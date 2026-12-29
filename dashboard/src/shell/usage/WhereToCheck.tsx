import type { Place } from "./links";
import { buttonClass } from "@/kit/Button";

// Under the numbers: for each free plan, the page that has the full picture. Opens in a new tab, so the dashboard stays where it was.
export default function WhereToCheck({ places }: { places: Place[] }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4">
      <div>
        <h3 className="text-sm font-semibold">Where to check each free plan</h3>
        <p className="text-[13px] text-text-soft">The numbers above are only what this dashboard can see. These pages show the full picture.</p>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3">
        {places.map((p) => (
          <li key={p.title} className="grid min-w-0 content-between gap-3">
            <div className="grid gap-0.5">
              <p className="text-[13px] font-medium">{p.title}</p>
              <p className="text-[13px] text-text-soft">{p.words}</p>
              {p.limits && (
                <ul className="mt-1 grid gap-2">
                  {p.limits.map((l) => (
                    <li key={l.name} className="grid gap-0.5 text-[13px]">
                      <p className="flex justify-between gap-3">
                        <span className="font-medium">{l.name}</span>
                        <span className="shrink-0 tabular-nums">{l.limit}</span>
                      </p>
                      <p className="text-text-soft">{l.why}</p>
                      <p className="text-xs text-text-soft">On Vercel: {l.vercel}</p>
                    </li>
                  ))}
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
