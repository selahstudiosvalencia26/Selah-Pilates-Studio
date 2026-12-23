"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { clock, dayOf, enter, fmt, longDay, minutesOf, peso, thisWeek, WEEKS, type Slot } from "./lib";

const chip = (on: boolean) =>
  `min-h-11 shrink-0 snap-start rounded-full border px-5 text-base transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${on ? "border-ink bg-ink text-page" : "border-line hover:border-ink"}`;
const arrow =
  "inline-flex size-11 items-center justify-center rounded-full border border-line transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-ink disabled:opacity-30";

// Step one: a class (optional), a day, then a time. Choosing a time moves straight on to the details.
export function PickStep({
  slots,
  gone,
  picked,
  only,
  setOnly,
  day,
  setDay,
  week,
  setWeek,
  onPick,
}: {
  slots: Slot[];
  gone: Slot[];
  picked: string;
  only: string;
  setOnly: (v: string) => void;
  day: string;
  setDay: (v: string) => void;
  week: number | null;
  setWeek: (v: number) => void;
  onPick: (s: Slot) => void;
}) {
  const names = [...new Set(slots.map((s) => s.title))];
  const match = names.find((n) => n.toLowerCase() === only.toLowerCase());
  const shown = match ? slots.filter((s) => s.title === match) : slots;
  const everything = [...gone.filter((s) => !match || s.title === match), ...shown];
  const has = new Set(shown.map((s) => dayOf(s.startsAt)));
  // Whole weeks, Monday to Sunday. Days already gone are shown, greyed out.
  const { today, monday } = thisWeek();
  const all = Array.from({ length: WEEKS * 7 }, (_, i) => dayOf(new Date(monday + i * 86_400_000).toISOString()));
  const first = all.find((d) => d >= today && has.has(d)) ?? today;
  const activeDay = all.includes(day) && day >= today ? day : first;
  const page = week ?? Math.floor(all.indexOf(activeDay) / 7);
  const days = all.slice(page * 7, page * 7 + 7);
  const times = everything.filter((s) => dayOf(s.startsAt) === activeDay).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const turn = (to: number) => {
    const open = all.slice(to * 7, to * 7 + 7).filter((d) => d >= today);
    setWeek(to);
    setDay(open.find((d) => has.has(d)) ?? open[0] ?? "");
  };
  // What each day offers, in a few words.
  const about = (d: string) => {
    const mine = shown.filter((s) => dayOf(s.startsAt) === d);
    const open = mine.filter((s) => s.spotsLeft > 0).length;
    return { open, label: open > 0 ? `${open} ${open === 1 ? "time" : "times"}` : mine.length > 0 ? "Full" : "No times" };
  };

  return (
    <div className="grid gap-8">
      {names.length > 1 && (
        <div role="group" aria-label="Class" className="flex gap-2 max-sm:-mx-4 max-sm:snap-x max-sm:scroll-px-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden sm:flex-wrap sm:justify-center">
          {["", ...names].map((n) => (
            <button key={n || "all"} type="button" aria-pressed={(match ?? "") === n} onClick={() => setOnly(n)} className={chip((match ?? "") === n)}>
              {n || "All classes"}
            </button>
          ))}
        </div>
      )}
      {picked && !match && only === picked && (
        <p className="text-muted">{picked} has no open time in the next two weeks. These classes do.</p>
      )}

      <div>
        <div className="flex items-center justify-between gap-4">
          <button type="button" aria-label="Previous week" disabled={page === 0} onClick={() => turn(page - 1)} className={arrow}>
            <CaretLeft aria-hidden="true" size={20} />
          </button>
          <p className="text-xl font-medium" aria-live="polite">
            {fmt({ month: "long", year: "numeric" }, `${days.includes(activeDay) ? activeDay : days[0]}T04:00:00Z`)}
          </p>
          <button type="button" aria-label="Next week" disabled={page >= WEEKS - 1} onClick={() => turn(page + 1)} className={arrow}>
            <CaretRight aria-hidden="true" size={20} />
          </button>
        </div>
        <div key={page} role="group" aria-label="Day" className={`mt-5 grid grid-cols-7 gap-1 sm:gap-3 ${enter}`}>
          {days.map((d) => {
            const iso = `${d}T04:00:00Z`;
            const on = d === activeDay;
            const { open, label } = about(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                disabled={d < today}
                aria-label={`${longDay(iso)}, ${label.toLowerCase()}`}
                onClick={() => setDay(d)}
                className={`flex flex-col items-center gap-1 rounded-xl px-0.5 py-3 transition-[background-color,color,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink enabled:hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none sm:rounded-2xl sm:px-1 sm:py-4 ${on ? "bg-ink text-page" : open > 0 ? "bg-sand hover:bg-stone" : "bg-sand/50 text-muted"}`}
              >
                <span className="text-sm">{fmt({ weekday: "short" }, iso)}</span>
                <span className="font-sans font-medium text-2xl sm:text-3xl">{fmt({ day: "numeric" }, iso)}</span>
                <span className="flex h-4 items-center gap-1.5 text-xs sm:text-sm">
                  <span aria-hidden="true" className={`size-1.5 rounded-full bg-current ${open > 0 ? "" : "opacity-30 max-sm:opacity-0"}`} />
                  <span className="max-sm:sr-only">{label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div key={activeDay} className={enter}>
        <p className="mb-4 flex flex-wrap items-baseline gap-x-3 text-xl font-medium">
          {longDay(`${activeDay}T04:00:00Z`)}
          {times.length > 0 && <span className="text-base font-normal text-muted">{times.length === 1 ? "1 class" : `${times.length} classes`}</span>}
        </p>
        {times.length === 0 && <p className="py-10 text-muted">No classes this day. Pick another.</p>}
        <ul className="grid gap-3">
          {times.map((s) => {
            const full = s.spotsLeft === 0; // also true for one that has started
            const state = s.started ? "Already started" : full ? "Fully booked" : `${s.spotsLeft} ${s.spotsLeft === 1 ? "slot" : "slots"} left`;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  disabled={full}
                  onClick={() => onPick(s)}
                  aria-label={`Book ${s.title} at ${clock(s.startsAt)}. ${state}`}
                  className={`group grid w-full grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-sand/60 px-4 py-5 text-left transition-[background-color,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink enabled:hover:-translate-y-0.5 enabled:hover:bg-sand disabled:cursor-not-allowed motion-reduce:transition-none sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-6 sm:px-7 ${full ? "opacity-55" : ""}`}
                >
                  <span>
                    <span className="block text-xl font-medium">{clock(s.startsAt)}</span>
                    <span className="block text-base text-muted">{minutesOf(s)} min</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xl font-medium">{s.title}</span>
                    {s.instructor && <span className="block text-base text-muted">With {s.instructor}</span>}
                    <span className="block text-base text-muted">{[state, s.price ? peso(s.price) : ""].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`inline-flex min-h-11 items-center rounded-full px-5 text-base transition-[background-color,color,padding] duration-300 motion-reduce:transition-none ${full ? "border border-line text-muted" : "bg-ink text-page group-hover:px-7"}`}
                  >
                    {s.started ? "Closed" : full ? "Full" : "Book"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
