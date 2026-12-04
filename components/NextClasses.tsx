"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import Link from "next/link";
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
    <ul className={`${grid} transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none`}>
      {slots.map((s) => (
        <li key={s.key}>
          {/* The whole card is the button. */}
          <Link
            href={`/book?class=${encodeURIComponent(s.title)}`}
            aria-label={`Book ${s.title}, ${fmt({ weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }, s.startsAt)}`}
            className="group flex h-full min-h-44 flex-col rounded-panel bg-sand p-4 sm:min-h-60 sm:p-6 transition-[background-color,color,translate,box-shadow] duration-250 ease-[var(--ease-out)] hover:-translate-y-1 hover:bg-ink hover:text-page hover:shadow-[0_18px_40px_rgb(27_42_53/0.18)] focus-visible:bg-ink focus-visible:text-page motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm uppercase tracking-widest">
              <span>{day(s.startsAt)}</span>
              <span className="opacity-70">{fmt({ month: "short", day: "numeric" }, s.startsAt)}</span>
            </span>
            <span className="mt-4 block whitespace-nowrap font-serif text-[1.75rem] leading-none sm:mt-6 sm:text-4xl">
              {fmt({ hour: "numeric", minute: "2-digit" }, s.startsAt)}
            </span>
            <span className="mt-2 block text-lg sm:text-xl">{s.title}</span>
            <span className="mt-auto flex items-center justify-between gap-2 pt-4 sm:gap-3 sm:pt-6">
              <span className="text-sm opacity-75 sm:text-base">
                {s.spotsLeft} {s.spotsLeft === 1 ? "slot" : "slots"} left
              </span>
              <span
                aria-hidden="true"
                className="inline-flex size-9 shrink-0 items-center sm:size-11 justify-center rounded-full bg-ink text-page transition-[background-color,color,rotate] duration-250 group-hover:rotate-45 group-hover:bg-page group-hover:text-ink group-focus-visible:bg-page group-focus-visible:text-ink motion-reduce:transition-none"
              >
                <ArrowUpRight size={18} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
