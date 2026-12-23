import type { ReactNode } from "react";
import { classes } from "@/content/classes";
import { clock, longDay, minutesOf, peso, type Slot } from "./lib";

// The booking in one card, shown beside the form and beside the payment, so the customer always sees what they are booking.
export function Summary({
  slot,
  spots,
  price,
  ask,
  children,
  className = "",
}: {
  slot: Slot;
  spots: number;
  price: number | null;
  ask: number;
  children?: ReactNode;
  className?: string;
}) {
  // What the class is, from the website's own class list, matched by name.
  const about = classes.find((c) => c.name.toLowerCase() === slot.title.toLowerCase());
  const tags = [about?.level, about?.focus].filter(Boolean).join(" · ");
  const share = price !== null && ask > 0 && ask < price;
  const row = "flex items-baseline justify-between gap-4";
  return (
    <aside aria-label="Your booking" className={`rounded-panel bg-sand p-6 sm:p-7 ${className}`}>
      <p className="text-base text-muted">Your booking</p>
      <h3 className="mt-2 font-serif text-3xl leading-tight">{slot.title}</h3>
      {slot.instructor && <p className="mt-1 text-muted">With {slot.instructor}</p>}
      {about?.summary && <p className="mt-3 text-base text-muted">{about.summary}</p>}
      {tags && <p className="mt-2 text-sm text-muted">{tags}</p>}
      <dl className="mt-5 grid gap-3 border-t border-ink/15 pt-5 text-base">
        <div className={row}>
          <dt className="text-muted">Day</dt>
          <dd className="text-right">{longDay(slot.startsAt)}</dd>
        </div>
        <div className={row}>
          <dt className="text-muted">Time</dt>
          <dd className="text-right">
            {clock(slot.startsAt)} · {minutesOf(slot)} min
          </dd>
        </div>
        <div className={row}>
          <dt className="text-muted">{spots === 1 ? "Person" : "People"}</dt>
          <dd className="text-right">{spots}</dd>
        </div>
      </dl>
      {price !== null && (
        <dl className="mt-5 grid gap-3 border-t border-ink/15 pt-5 text-base tabular-nums">
          {share && (
            <>
              <div className={row}>
                <dt className="text-muted">Pay now</dt>
                <dd>{peso(ask)}</dd>
              </div>
              <div className={row}>
                <dt className="text-muted">Pay at the studio</dt>
                <dd>{peso(price - ask)}</dd>
              </div>
            </>
          )}
          <div className={`${row} font-sans text-2xl font-medium`}>
            <dt>Total</dt>
            <dd>{peso(price)}</dd>
          </div>
        </dl>
      )}
      {children}
    </aside>
  );
}
