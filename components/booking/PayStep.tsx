"use client";

import { CalendarPlus, Check, Copy } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Button, LinkButton } from "@/components/Button";
import PayProof from "@/components/PayProof";
import { site } from "@/content/site";
import { clock, enter, fmt, longDay, peso, type Sent } from "./lib";
import { Summary } from "./Summary";

// How long is left, said the way a person would: "19m 57s", or "23h 59m" when there is a day to go.
function left(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0
    ? `${h}h ${String(m).padStart(2, "0")}m`
    : `${m}m ${String(s).padStart(2, "0")}s`;
}

// A calendar file, so the class lands in the customer's own calendar with one tap.
function calendarFile(sent: Sent) {
  const stamp = (iso: string) =>
    new Date(iso)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const place = [site.address.street, site.address.barangay, site.address.city]
    .filter(Boolean)
    .join(", ");
  const text = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Selah Pilates Studio//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${sent.ref ?? sent.slot.key}@selah-pilates-studio`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(sent.slot.startsAt)}`,
    `DTEND:${stamp(sent.slot.endsAt)}`,
    `SUMMARY:${text(`${sent.slot.title} at ${site.name}`)}`,
    place ? `LOCATION:${text(place)}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}

// The last step. With a deposit: how to pay, and a place to send the receipt. Without one: simply, you are booked.
export function PayStep({
  sent,
  price,
  ask,
  messenger,
  onAnother,
  onPaid,
  onUnpaid,
}: {
  sent: Sent;
  price: number | null;
  ask: number;
  messenger: string | null;
  onAnother: () => void;
  onPaid: () => void;
  onUnpaid: () => void;
}) {
  const { slot, spots, pay, ref } = sent;
  const [copied, setCopied] = useState("");
  const [paid, setPaid] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const due = pay?.payBy ? Date.parse(pay.payBy) : null;
  useEffect(() => {
    if (!due) return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [due]);
  const remaining = due ? due - now : null;
  const copy = async (text: string, mark: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(mark);
      window.setTimeout(() => setCopied((c) => (c === mark ? "" : c)), 2000);
    } catch {
      setCopied("");
    }
  };

  const summary = (
    <Summary
      slot={slot}
      spots={spots}
      price={price}
      ask={ask}
      className="lg:sticky lg:top-28"
    >
      {ref && (
        <button
          type="button"
          onClick={() => void copy(ref, "ref")}
          className="mt-6 flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl bg-page px-5 text-left text-base transition-colors hover:bg-stone focus-visible:outline-2 focus-visible:outline-ink"
        >
          <span className="flex min-w-0 items-baseline gap-3">
            <span className="shrink-0 text-sm text-muted">Booking ID</span>
            <span className="font-medium tracking-[0.12em]">{ref}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm">
            {copied === "ref" ? (
              <Check aria-hidden="true" size={16} />
            ) : (
              <Copy aria-hidden="true" size={16} />
            )}
            <span className="sr-only sm:not-sr-only">{copied === "ref" ? "Copied" : "Copy"}</span>
          </span>
        </button>
      )}
    </Summary>
  );

  if (!pay)
    return (
      <div
        className={`grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10 ${enter}`}
      >
        <div
          role="status"
          tabIndex={-1}
          id="booking-top"
          className="rounded-panel bg-sand p-7 outline-none sm:p-10"
        >
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-ink text-page">
            <Check aria-hidden="true" size={24} weight="bold" />
          </span>
          <h2 className="mt-5 font-serif text-3xl sm:text-4xl">
            You are booked. See you in class.
          </h2>
          <p className="mt-3 text-lg text-muted">
            {slot.title}, {longDay(slot.startsAt)} at {clock(slot.startsAt)}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={calendarFile(sent)}
              download={`${slot.title}.ics`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-6 text-base text-page transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <CalendarPlus aria-hidden="true" size={20} />
              Add to calendar
            </a>
            <Button variant="outline" onClick={onAnother}>
              Book another class
            </Button>
          </div>
        </div>
        {summary}
      </div>
    );

  return (
    <div
      className={`grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10 ${enter}`}
    >
      <div className="grid gap-6">
        <div
          role="status"
          tabIndex={-1}
          id="booking-top"
          className="rounded-panel bg-sand p-6 outline-none sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl sm:text-4xl">
              {paid
                ? "Thank you. We got your receipt."
                : "Your slot is on hold"}
            </h2>
            {!paid && remaining !== null && (
              <span
                className={`inline-flex min-h-9 items-center rounded-full px-4 text-base tabular-nums ${remaining > 0 ? "bg-page" : "bg-ink text-page"}`}
              >
                {remaining > 0 ? `${left(remaining)} left` : "Time is up"}
              </span>
            )}
          </div>
          <p className="mt-3 text-muted">
            {slot.title}, {longDay(slot.startsAt)} at {clock(slot.startsAt)}.{" "}
            {paid
              ? "We will check it and confirm your slot soon"
              : "It is confirmed once we receive your payment"}
            {!paid && pay.payBy
              ? `, so please pay before ${fmt({ month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }, pay.payBy)}`
              : ""}
            .
          </p>
          {!paid && (
            <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-ink/15 pt-5">
              <span className="text-muted">Amount to send</span>
              <span className="font-sans font-medium text-4xl tabular-nums sm:text-5xl">
                {peso(pay.amount)}
              </span>
            </div>
          )}
        </div>

        <section
          aria-labelledby="pay-1"
          hidden={paid}
          className="rounded-panel bg-sand p-6 sm:p-8"
        >
          <h3
            id="pay-1"
            className="flex items-center gap-3 font-serif text-2xl"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-full bg-ink font-sans text-sm text-page"
            >
              1
            </span>
            Pay with GCash or any bank app
          </h3>
          <p className="mt-2 text-muted">
            Scan the QR code, or send the amount to the number below.
          </p>
          <ul className="mt-5 grid gap-4">
            {sent.pending && (
              <li aria-hidden="true" className="h-44 animate-pulse rounded-3xl bg-page motion-reduce:animate-none" />
            )}
            {pay.accounts.map((a) => (
              <li
                key={`${a.label}-${a.number}`}
                className="grid items-center justify-items-center gap-6 rounded-3xl bg-page p-6 text-center sm:grid-cols-[minmax(0,1fr)_auto] sm:justify-items-start sm:p-8 sm:text-left"
              >
                <div className="w-full">
                  <p className="text-base text-muted">{a.label}</p>
                  {a.number && (
                    <p className="font-sans font-medium text-3xl tabular-nums">
                      {a.number}
                    </p>
                  )}
                  <p>{a.name}</p>
                  {a.number && (
                    <Button
                      variant="outline"
                      className="mt-3"
                      onClick={() =>
                        void copy(a.number.replace(/\s/g, ""), a.number)
                      }
                    >
                      {copied === a.number ? "Copied" : "Copy number"}
                    </Button>
                  )}
                </div>
                {a.qr && (
                  // eslint-disable-next-line @next/next/no-img-element -- the studio's QR picture, sent with the answer
                  <img
                    src={a.qr}
                    alt={`${a.label} QR code`}
                    className="size-48 max-w-full rounded-2xl border border-line bg-white object-contain p-3 sm:size-56"
                  />
                )}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="pay-2"
          className="rounded-panel bg-sand p-6 sm:p-8"
        >
          <h3
            id="pay-2"
            className="flex items-center gap-3 font-serif text-2xl"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-full bg-ink font-sans text-sm text-page"
            >
              2
            </span>
            Send us the receipt
          </h3>
          {sent.pending && (
            <div aria-hidden="true" className="mt-6 h-40 animate-pulse rounded-3xl bg-page motion-reduce:animate-none" />
          )}
          {pay.id && pay.code && (
            <PayProof
              id={pay.id}
              code={pay.code}
              onSent={() => {
                setPaid(true);
                onPaid();
              }}
              onFail={() => {
                setPaid(false);
                onUnpaid();
              }}
            />
          )}
          <p className="mt-6 text-muted">
            You can also send it
            {messenger ? (
              <>
                {" "}
                on{" "}
                <a
                  href={messenger}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >
                  Messenger
                </a>
              </>
            ) : (
              " to us in a message"
            )}
            .
          </p>
        </section>

        <div>
          {paid && (
            <LinkButton href="/" variant="dark" className="mr-3">
              Back to homepage
            </LinkButton>
          )}
          <Button variant="outline" onClick={onAnother}>
            Book another class
          </Button>
        </div>
      </div>
      {summary}
    </div>
  );
}
