"use client";

import Link from "next/link";
import type { Dispatch, FormEvent, InputHTMLAttributes, SetStateAction } from "react";
import { ArrowLeft } from "@phosphor-icons/react";
import { Button } from "@/components/Button";
import { BOOKING_RULES } from "@/content/rules";
import { formatPhoneBox } from "@/lib/phone";
import { empty, enter, field, peso, remember, type Deposit, type Slot, type Values } from "./lib";
import { Summary } from "./Summary";

const stepper =
  "inline-flex size-11 items-center justify-center rounded-full bg-page text-xl transition-colors hover:bg-stone focus-visible:outline-2 focus-visible:outline-ink disabled:opacity-35";
const card = "grid gap-5 rounded-panel bg-sand p-5 sm:p-8";

// Step two: who is coming. The form on the left, the booking and its price on the right.
export function DetailsStep({
  slot,
  v,
  setV,
  known,
  setKnown,
  askEmail,
  keep,
  setKeep,
  more,
  setMore,
  agreed,
  setAgreed,
  busy,
  problem,
  deposit,
  ask,
  price,
  onBack,
  onSubmit,
}: {
  slot: Slot;
  v: Values;
  setV: Dispatch<SetStateAction<Values>>;
  known: boolean;
  setKnown: (b: boolean) => void;
  askEmail: boolean;
  keep: boolean;
  setKeep: (b: boolean) => void;
  more: boolean;
  setMore: (b: boolean) => void;
  agreed: boolean;
  setAgreed: (b: boolean) => void;
  busy: boolean;
  problem: string;
  deposit: Deposit;
  ask: number;
  price: number | null;
  onBack: () => void;
  onSubmit: (e: FormEvent) => void;
}) {
  const spots = Number(v.spots) || 1;
  const most = Math.max(1, Math.min(20, slot.spotsLeft));
  const emailWhy = <p className="mt-2 text-base text-muted">So the studio can reach you about your booking, such as a change of time or your payment.</p>;

  const input = (name: "customerName" | "phone" | "email", label: string, props: InputHTMLAttributes<HTMLInputElement>) => (
    <label className="block text-base">
      {label}
      <input
        name={name}
        value={v[name]}
        onChange={(e) => {
          const value = name === "phone" ? formatPhoneBox(e.target) : e.target.value;
          setV((now) => ({ ...now, [name]: value }));
        }}
        className={field}
        {...props}
      />
    </label>
  );

  const note =
    ask > 0 ? (
      <p className="text-base text-muted">
        {price !== null && ask < price ? `Pay ${peso(ask)} now and ${peso(price - ask)} at the studio.` : `Pay ${peso(ask)} to keep your slot.`} You will see how to pay next
        {deposit?.hours ? `, within ${deposit.hours} hours` : ""}.
      </p>
    ) : null;
  const confirm = (
    <Button type="submit" form="book-form" variant="dark" className="w-full" disabled={busy}>
      {busy ? "Booking" : "Confirm booking"}
    </Button>
  );

  return (
    <div className={enter}>
      <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 text-base underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ink">
        <ArrowLeft aria-hidden="true" size={18} />
        Change time
      </button>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10">
        <form id="book-form" onSubmit={onSubmit} aria-label="Your details" className="grid gap-6">
          <section aria-labelledby="who" className={card}>
            <h3 id="who" className="font-serif text-2xl">
              Your details
            </h3>
            {known ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-page px-5 py-3">
                <p className="min-w-0">
                  <span className="block truncate text-lg">{v.customerName}</span>
                  <span className="block text-base text-muted">{v.phone}</span>
                </p>
                <button
                  type="button"
                  className="min-h-11 text-base underline underline-offset-4"
                  onClick={() => {
                    remember(null);
                    setKnown(false);
                    setV({ ...empty, spots: v.spots });
                  }}
                >
                  Not you?
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {input("customerName", "Your name", { required: true, autoComplete: "name" })}
                {input("phone", "Phone number", { required: true, type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "0917 123 4567" })}
                <div className="sm:col-span-2">
                  {input("email", "Email", { required: true, type: "email", autoComplete: "email", placeholder: "you@example.com" })}
                  {emailWhy}
                </div>
              </div>
            )}
            {/* Someone remembered from before the email was asked still gives it once. */}
            {known && askEmail && (
              <div>
                {input("email", "Email", { required: true, type: "email", autoComplete: "email", placeholder: "you@example.com" })}
                {emailWhy}
              </div>
            )}
            {!known && (
              <label className="flex min-h-11 items-center gap-3 text-base">
                <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="size-5 accent-ink" />
                Remember me on this phone
              </label>
            )}
            {/* Hidden from people. A bot that fills it is ignored by the dashboard. */}
            <input name="website" tabIndex={-1} aria-hidden="true" autoComplete="off" className="sr-only" value={v.website} onChange={(e) => setV((now) => ({ ...now, website: e.target.value }))} />
          </section>

          {most > 1 && (
            <section aria-labelledby="count" className={`${card} sm:grid-cols-[1fr_auto] sm:items-center`}>
              <div>
                <h3 id="count" className="font-serif text-2xl">
                  How many people?
                </h3>
                <p className="mt-1 text-base text-muted">{slot.spotsLeft} {slot.spotsLeft === 1 ? "slot is" : "slots are"} left in this class.</p>
              </div>
              <span className="flex items-center gap-4" role="group" aria-label="How many people">
                <button type="button" aria-label="One person less" className={stepper} disabled={spots <= 1} onClick={() => setV((now) => ({ ...now, spots: String(spots - 1) }))}>
                  −
                </button>
                <output className="w-8 text-center font-sans text-3xl font-medium tabular-nums">{spots}</output>
                <button type="button" aria-label="One person more" className={stepper} disabled={spots >= most} onClick={() => setV((now) => ({ ...now, spots: String(spots + 1) }))}>
                  +
                </button>
              </span>
            </section>
          )}

          <section aria-labelledby="rules" className={card}>
            {more ? (
              <label className={`block text-base ${enter}`}>
                Note (optional)
                <textarea rows={2} maxLength={500} value={v.notes} onChange={(e) => setV((now) => ({ ...now, notes: e.target.value }))} className={`${field} py-3`} />
              </label>
            ) : (
              <button type="button" className="min-h-11 justify-self-start text-base underline underline-offset-4" onClick={() => setMore(true)}>
                Add a note (optional)
              </button>
            )}
            <div className="rounded-3xl bg-page p-6">
              <h3 id="rules" className="font-serif text-2xl">
                Before you book
              </h3>
              <ul className="mt-3 grid list-disc gap-2 pl-5 text-base text-muted">
                {BOOKING_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
              <label className="mt-4 flex min-h-11 items-start gap-3 text-base">
                <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 size-5 shrink-0 accent-ink" />
                <span>
                  I agree to these rules and the{" "}
                  <Link href="/privacy" target="_blank" className="underline underline-offset-4">
                    privacy notice
                  </Link>
                  .
                </span>
              </label>
            </div>
          </section>

          <p role="alert" className="text-base text-red-800 empty:hidden">
            {problem}
          </p>
          <div className="grid gap-3 lg:hidden">
            {note}
            {confirm}
          </div>
        </form>

        <Summary slot={slot} spots={spots} price={price} ask={ask} className="lg:sticky lg:top-28">
          <div className="mt-6 hidden gap-3 lg:grid">
            {note}
            {confirm}
          </div>
        </Summary>
      </div>
    </div>
  );
}
