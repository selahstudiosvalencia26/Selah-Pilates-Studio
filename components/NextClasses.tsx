"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import Link from "next/link";
import { SkyDrawing } from "./SkyDrawing";
import { useEffect, useState } from "react";
import { bookingApi } from "@/content/booking";

// The next few class times on the home page, from the studio's dashboard, each one tap from booking. While there is nothing to
// show (no times yet, or the dashboard cannot be reached) it holds its place with plain empty cards.

type Slot = {
  key: string;
  title: string;
  startsAt: string;
  spotsLeft: number;
};

const ZONE = "Asia/Manila";
const fmt = (options: Intl.DateTimeFormatOptions, iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: ZONE, ...options }).format(
    new Date(iso),
  );
const SHOWN = 4;

// The hour of the class at the studio, to pick the sky drawn on its card.
const hourOf = (iso: string) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "numeric", hourCycle: "h23" }).format(new Date(iso)));

// "Today" and "Tomorrow" read faster than a weekday.
function day(iso: string) {
  const on = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(d);
  const when = on(new Date(iso));
  if (when === on(new Date())) return "Today";
  if (when === on(new Date(Date.now() + 86_400_000))) return "Tomorrow";
  return fmt({ weekday: "long" }, iso);
}

export function NextClasses() {
  const [slots, setSlots] = useState<Slot[] | null>(null);

  useEffect(() => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(
      new Date(),
    );
    fetch(`${bookingApi}/api/booking/availability?from=${today}&days=8`)
      .then((r) => r.json())
      .then((j) =>
        setSlots(
          j.ok
            ? j.data.classes
                .filter((c: Slot) => c.spotsLeft > 0)
                .slice(0, SHOWN)
            : [],
        ),
      )
      .catch(() => setSlots([]));
  }, []);

  const grid = "mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4";
  if (!slots || slots.length === 0)
    return (
      <ul className={grid} aria-busy={!slots}>
        {Array.from({ length: SHOWN }, (_, i) => (
          <li key={i} className="flex min-h-44 items-end rounded-panel border border-dashed border-line bg-page p-4 sm:min-h-60 sm:p-6 text-muted">
            {slots ? "Class times will show here." : "Loading"}
          </li>
        ))}
      </ul>
    );

  return (
    // While one card is under the pointer, the others step back.
    <ul className={`${grid} transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none [&:has(a:hover)>li:not(:hover)]:opacity-75`}>
      {slots.map((s) => (
        <li key={s.key} className="transition-opacity duration-600 motion-reduce:transition-none">
          {/* The whole card is the button. */}
          <Link
            href={`/book?class=${encodeURIComponent(s.title)}`}
            aria-label={`Book ${s.title}, ${fmt({ weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }, s.startsAt)}`}
            className="group relative isolate flex h-full min-h-44 flex-col overflow-hidden rounded-panel bg-sand p-4 transition-[color,translate,scale,box-shadow] duration-600 ease-[var(--ease-out)] [--dot:2.125rem] hover:-translate-y-1 hover:text-page hover:shadow-[0_18px_40px_rgb(27_42_53/0.18)] focus-visible:text-page active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:min-h-60 sm:p-6 sm:[--dot:2.875rem]"
          >
            {/* The navy spreads out from the arrow button until it covers the card. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-ink [clip-path:circle(0_at_calc(100%-var(--dot))_calc(100%-var(--dot)))] transition-[clip-path] duration-900 ease-[var(--ease-out)] group-hover:[clip-path:circle(150%_at_calc(100%-var(--dot))_calc(100%-var(--dot)))] group-focus-visible:[clip-path:circle(150%_at_calc(100%-var(--dot))_calc(100%-var(--dot)))] motion-reduce:transition-none"
            />
            <SkyDrawing hour={hourOf(s.startsAt)} className="absolute right-4 top-14 -z-10 hidden w-24 [stroke-opacity:0.15] transition-[stroke-opacity] duration-600 group-hover:[stroke-opacity:0.35] sm:block motion-reduce:transition-none" />
            <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm uppercase tracking-widest">
              <span>{day(s.startsAt)}</span>
              <span className="opacity-70">{fmt({ month: "short", day: "numeric" }, s.startsAt)}</span>
            </span>
            <span className="mt-4 block origin-left whitespace-nowrap font-serif text-[1.75rem] leading-none transition-[translate] duration-600 ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transition-none sm:mt-6 sm:text-4xl">
              {fmt({ hour: "numeric", minute: "2-digit" }, s.startsAt)}
            </span>
            <span className="mt-2 block text-lg transition-[translate] delay-75 duration-600 ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transition-none sm:text-xl">{s.title}</span>
            <span className="mt-auto flex items-center justify-between gap-2 pt-4 sm:gap-3 sm:pt-6">
              <span className="text-sm opacity-75 sm:text-base">
                {s.spotsLeft} {s.spotsLeft === 1 ? "slot" : "slots"} left
              </span>
              {/* The round arrow opens into a "Book" button. */}
              <span
                aria-hidden="true"
                className="inline-flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full bg-ink text-page transition-[background-color,color] duration-600 group-hover:bg-page group-hover:text-ink group-focus-visible:bg-page group-focus-visible:text-ink motion-reduce:transition-none sm:h-11 sm:min-w-11"
              >
                <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-600 ease-[var(--ease-out)] sm:group-hover:grid-cols-[1fr] sm:group-focus-visible:grid-cols-[1fr] motion-reduce:transition-none">
                  <span className="overflow-hidden">
                    <span className="block whitespace-nowrap pl-5 pr-2 text-base">Book</span>
                  </span>
                </span>
                <span className="inline-flex size-9 items-center justify-center transition-[rotate] duration-600 group-hover:rotate-45 motion-reduce:transition-none sm:size-11">
                  <ArrowUpRight size={18} />
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
