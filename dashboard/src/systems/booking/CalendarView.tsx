import Link from "next/link";
import Icon from "@/kit/Icon";
import { isPendingHold, occurrencesOn, partOn, spotsLeft } from "./rules";
import type { Booking, Settings } from "./schema";
import { addDays, clockWords, localParts, weekdayOf, WEEKDAYS } from "./time";
import { card } from "./ui";

// The month, one small box per day: how many classes there are and how many slots are booked, nothing more. Press a day to see its
// classes (or bookings) in a list beside the month. Venue mode lists each booking (a held date is solid, a request says "Request" in
// words, so colour is never the only signal). The chosen day is in the address (?d=), so it can be shared and Back works.
type Item = { key: string; text: string; href: string; held: boolean; booked: number };

const monthName = (m: string) => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));
const shift = (m: string, by: number) => addDays(`${m}-01`, by > 0 ? 32 : -1).slice(0, 7);

function itemsFor(date: string, s: Settings, bookings: readonly Booking[]): Item[] {
  if (s.mode === "classes") {
    return occurrencesOn(s, date).map((o) => ({ key: o.key, text: `${clockWords(localParts(o.startsAt, s.zone).time)} ${o.title} · ${o.capacity - spotsLeft(bookings, o)}/${o.capacity}`, href: `/booking?session=${o.key}`, held: true, booked: o.capacity - spotsLeft(bookings, o) }));
  }
  return bookings
    .filter((b) => b.deletedAt === null && b.status !== "cancelled" && partOn(s.zone, b, date))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((b) => {
      const waiting = isPendingHold(s, b);
      const first = localParts(b.startsAt, s.zone).date === date;
      const label = waiting ? " (On hold)" : b.status === "requested" ? " (Request)" : "";
      return { key: b.id, text: `${first ? clockWords(localParts(b.startsAt, s.zone).time) : "All day"} ${b.customerName}${label}`, href: `/booking/${b.id}`, held: b.status !== "requested", booked: 1 };
    });
}

export default function CalendarView({ month, today, settings, bookings, picked }: { month: string; today: string; settings: Settings; bookings: Booking[]; picked?: string }) {
  const first = `${month}-01`;
  const lead = WEEKDAYS.indexOf(weekdayOf(first));
  const days: string[] = [];
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  const cells: (string | null)[] = [...Array(lead).fill(null), ...days];

  const byDay = new Map(days.map((d) => [d, itemsFor(d, settings, bookings)]));
  const classMode = settings.mode === "classes";
  const taken = (d: string) => (byDay.get(d) ?? []).reduce((n, it) => n + it.booked, 0);
  // The day shown at the side: the one asked for, else today, else the first day that has bookings, else the first with anything.
  const open =
    picked && byDay.has(picked) ? picked : byDay.has(today) ? today : (days.find((d) => taken(d) > 0 && (byDay.get(d) ?? []).length > 0) ?? days.find((d) => (byDay.get(d) ?? []).length > 0) ?? days[0]);
  const shown = byDay.get(open) ?? [];
  const href = (d: string) => `/booking/calendar?m=${month}&d=${d}`;
  const long = (d: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2">
        <Link href={`/booking/calendar?m=${shift(month, -1)}`} aria-label="Previous month" className="grid h-11 w-11 place-items-center rounded-lg text-text-soft transition-colors hover:bg-hover hover:text-text focus-visible:outline-2 focus-visible:outline-accent">
          <Icon name="chevron-down" className="h-5 w-5 rotate-90" />
        </Link>
        <h2 className="min-w-40 text-center text-base font-medium">{monthName(month)}</h2>
        <Link href={`/booking/calendar?m=${shift(month, 1)}`} aria-label="Next month" className="grid h-11 w-11 place-items-center rounded-lg text-text-soft transition-colors hover:bg-hover hover:text-text focus-visible:outline-2 focus-visible:outline-accent">
          <Icon name="chevron-down" className="h-5 w-5 -rotate-90" />
        </Link>
        {month !== today.slice(0, 7) && (
          <Link href="/booking/calendar" className="ml-2 text-sm text-text-soft underline underline-offset-4 hover:text-text">
            Today
          </Link>
        )}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ol className={`${card} grid grid-cols-7 overflow-hidden`}>
          {WEEKDAYS.map((d) => (
            <li key={d} aria-hidden className="border-b border-border px-1 py-2 text-center text-xs capitalize text-text-soft sm:px-2 sm:text-left">
              <span className="sm:hidden">{d.slice(0, 1)}</span>
              <span className="max-sm:hidden">{d}</span>
            </li>
          ))}
          {cells.map((date, i) => {
            if (!date) return <li key={`gap-${i}`} aria-hidden className="min-h-14 border-b border-border sm:min-h-20" />;
            const items = byDay.get(date) ?? [];
            const booked = taken(date);
            const on = date === open;
            const inner = (
              <>
                <span className={`text-sm ${date === today ? "font-semibold text-accent-ink" : on ? "font-medium" : "text-text-soft"}`}>{Number(date.slice(8))}</span>
                {items.length > 0 && (
                  <span className="mt-1 grid gap-0.5 text-xs">
                    <span className="max-sm:hidden text-text-soft">{classMode ? (items.length === 1 ? "1 class" : `${items.length} classes`) : items.length === 1 ? "1 booking" : `${items.length} bookings`}</span>
                    {booked > 0 ? (
                      <span className="w-fit rounded-md bg-selected px-1.5 py-0.5 font-medium text-text">
                        {booked}
                        <span className="max-sm:hidden"> booked</span>
                      </span>
                    ) : (
                      <span aria-hidden className="size-1.5 rounded-full bg-border-strong sm:hidden" />
                    )}
                  </span>
                )}
              </>
            );
            return (
              <li key={date} className="border-b border-border p-0.5 sm:border-r sm:p-1">
                {items.length > 0 ? (
                  <Link
                    href={href(date)}
                    scroll={false}
                    aria-label={`${long(date)}: ${items.length} ${classMode ? "classes" : "bookings"}, ${booked} booked`}
                    aria-current={on ? "date" : undefined}
                    className={`block min-h-14 rounded-lg p-1.5 transition-colors duration-150 hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent sm:min-h-20 sm:p-2 ${on ? "bg-hover ring-1 ring-inset ring-border-strong" : ""}`}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div className="min-h-14 p-1.5 sm:min-h-20 sm:p-2">{inner}</div>
                )}
              </li>
            );
          })}
        </ol>
        <section aria-label={long(open)} className={`${card} p-4 lg:sticky lg:top-4`}>
          <h3 className="text-base font-medium">{long(open)}</h3>
          {shown.length === 0 ? (
            <p className="mt-3 text-sm text-text-soft">{classMode ? "No classes this day." : "No bookings this day."}</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {shown.map((it) => (
                <li key={it.key}>
                  <Link href={it.href} className={`block rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent ${it.held ? "bg-selected text-text" : "border border-dashed border-border-strong text-text-soft"}`}>
                    {it.text}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <p className="text-xs text-text-soft">{classMode ? "Each class shows booked slots out of all slots. Press a day to see its classes." : "A solid box is a locked date. A dashed box is a request, and On hold means someone is paying for it."}</p>
    </div>
  );
}
