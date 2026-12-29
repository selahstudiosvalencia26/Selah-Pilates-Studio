"use client";

import { useState, useTransition } from "react";
import { buttonClass } from "@/kit/Button";
import { saveDomain } from "./actions";
import { EMAIL_LIMITS, emailWarning, FULL_WARNING, megabytes, SPACE_LIMITS, spaceParts, spaceWarning, type EmailCount, type Space } from "./count";
import type { DomainState } from "./domain";
import type { Domain } from "./store";

// What can run out: the domain, the emails and the database space. Only what is truly known is shown as a number;
// the rest says why not, or where to look.
const box = "h-11 w-full min-w-0 rounded-xl border border-border-strong bg-card px-3 text-base text-text sm:text-sm focus-visible:outline-2 focus-visible:outline-accent";
const tone = { fine: "text-success", soon: "text-warning", lapsed: "text-danger" } as const;

type Row = { label: string; used: number; limit: number; words: string };

const emailRows = (e: Extract<EmailCount, { ok: true }>): Row[] => {
  const limit = EMAIL_LIMITS[e.via];
  return [
    { label: "Today", used: e.today, limit: limit.day, words: `${e.today} of ${limit.day}` },
    { label: "This month", used: e.month, limit: limit.month, words: `${e.month} of ${limit.month}` },
  ];
};
const spaceRows = (s: Extract<Space, { ok: true }>): Row[] => [
  { label: "Information", used: s.database, limit: SPACE_LIMITS.database, words: `${megabytes(s.database)} of ${megabytes(SPACE_LIMITS.database)}` },
  { label: "Photos", used: s.files, limit: SPACE_LIMITS.files, words: `${megabytes(s.files)} of ${megabytes(SPACE_LIMITS.files)}` },
];
const emailWords = (e: EmailCount) =>
  e.ok ? `Sent by this dashboard through ${e.via === "gmail" ? "Gmail" : "Resend"}. Days are counted in UTC.` : "Counted once email is connected.";
const spaceWords = (s: Space) =>
  s.ok ? "Free plan limits." : s.why === "off" ? "Shown once Supabase is connected." : "Run the file 002_usage.sql in Supabase to see this.";

function Meter({ title, rows, note, warn = null, extra = null }: { title: string; note: string; rows: Row[]; warn?: string | null; extra?: React.ReactNode }) {
  return (
    <li className="grid min-w-0 content-start gap-3 rounded-xl border border-border bg-card p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      {rows.map((r) => (
        <div key={r.label} className="grid gap-1.5">
          <p className="flex justify-between gap-3 text-[13px]">
            <span className="text-text-soft">{r.label}</span>
            <span className="font-medium tabular-nums">{r.words}</span>
          </p>
          <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-selected">
            <span className={`block h-full rounded-full transition-[width] duration-200 motion-reduce:transition-none ${r.used / r.limit >= FULL_WARNING ? "bg-warning" : "bg-accent"}`} style={{ width: `${Math.min(100, r.used > 0 ? Math.max(2, (r.used / r.limit) * 100) : 0)}%` }} />
          </span>
        </div>
      ))}
      {warn && (
        <p role="status" className="text-[13px] font-medium text-warning">
          {warn}
        </p>
      )}
      {extra}
      <p className="text-[13px] text-text-soft">{note}</p>
    </li>
  );
}

// What the database space is used by, so the owner knows what to clear first. Hidden until the numbers exist.
function SpaceParts({ space }: { space: Space }) {
  const parts = spaceParts(space);
  if (parts.length === 0) return null;
  return (
    <div className="grid gap-1.5 border-t border-border pt-3">
      <p className="text-xs font-semibold text-text-soft">What is using the information space</p>
      {parts.map((p) => (
        <p key={p.label} className="flex justify-between gap-3 text-[13px]">
          <span className="min-w-0 text-text-soft">{p.label}</span>
          <span className="shrink-0 font-medium tabular-nums">{megabytes(p.bytes)}</span>
        </p>
      ))}
    </div>
  );
}

export default function UsagePanel({ domain, state, emails, space }: { domain: Domain; state: DomainState | null; emails: EmailCount; space: Space }) {
  const [v, setV] = useState(domain);
  const [saved, setSaved] = useState(domain);
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const dirty = v.name !== saved.name || v.renewsOn !== saved.renewsOn;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const r = await saveDomain(v);
      if (r.ok) setSaved(v);
      setNote(r.ok ? "Saved." : r.message);
    });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <form onSubmit={save} noValidate aria-label="Domain renewal" className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="text-sm font-semibold">Domain{saved.name ? ` · ${saved.name}` : ""}</h3>
          <span role="status" className={`text-[13px] ${state ? tone[state.level] : "text-text-soft"}`}>
            {state ? state.words : "Add your renewal date to be reminded."}
          </span>
        </div>
        {!saved.name.trim() && (
          <div role="note" className="grid gap-1 rounded-lg border border-warning bg-warning/10 p-3 text-[13px]">
            <p className="font-semibold text-warning">No domain added yet</p>
            <p className="text-text-soft">Your site uses a free Vercel address (vercel.app). Customers trust it less and it ranks lower in Google. Buy a domain and add it here.</p>
          </div>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <label className="grid gap-1.5 text-[13px] font-medium">
            Domain name
            <input className={box} value={v.name} placeholder="yourshop.com" autoComplete="off" onChange={(e) => (setV({ ...v, name: e.target.value }), setNote(""))} />
          </label>
          <label className="grid gap-1.5 text-[13px] font-medium">
            Renews on
            <input type="date" className={box} value={v.renewsOn} onChange={(e) => (setV({ ...v, renewsOn: e.target.value }), setNote(""))} />
          </label>
          <button type="submit" className={buttonClass("primary")} disabled={pending || !dirty}>
            {pending ? "Saving" : "Save"}
          </button>
        </div>
        <p className="text-[13px] text-text-soft">{note || "Find the date where you bought the domain, for example Namecheap, under Domain List."}</p>
      </form>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
        <Meter title="Emails sent" note={emailWords(emails)} rows={emails.ok ? emailRows(emails) : []} warn={emailWarning(emails)} />
        <Meter title="Database space" note={spaceWords(space)} rows={space.ok ? spaceRows(space) : []} warn={spaceWarning(space)} extra={<SpaceParts space={space} />} />
      </ul>
    </div>
  );
}
