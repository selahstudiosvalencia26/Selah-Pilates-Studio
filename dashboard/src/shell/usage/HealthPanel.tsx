import type { Health } from "./health";

// "Is it running?": one small card for each thing that can stop quietly. A dot and a word, so colour is never the only signal.
const dot = { fine: "bg-success", bad: "bg-danger", quiet: "bg-border-strong" } as const;
const word = { fine: "Fine", bad: "Needs a look", quiet: "Waiting" } as const;
const tone = { fine: "text-success", bad: "text-danger", quiet: "text-text-soft" } as const;

export default function HealthPanel({ items, updatePage }: { items: Health[]; updatePage: string | null }) {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
      {items.map((h) => (
        <li key={h.title} className="grid min-w-0 content-start gap-2 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">{h.title}</h3>
            <span className={`flex items-center gap-2 text-[13px] font-medium ${tone[h.level]}`}>
              <span aria-hidden className={`h-2 w-2 rounded-full ${dot[h.level]}`} />
              {word[h.level]}
            </span>
          </div>
          <p className="text-[13px] text-text-soft">{h.words}</p>
          {h.title === "Database update" && updatePage && (
            <a href={updatePage} target="_blank" rel="noopener noreferrer" className="justify-self-start text-[13px] font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent">
              Open the update page, then press Run workflow
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
