"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/kit/Button";
import { FULL_WARNING } from "@/shell/usage/count";
import { readPill, type PillState } from "@/shell/usage/pillAction";

const SYSTEMS = "/preview/systems";
const EVERY = 5 * 60_000;
const dot = { fine: "bg-success", bad: "bg-danger", quiet: "bg-border-strong" } as const;
const word = { fine: "Fine", bad: "Needs a look", quiet: "Waiting" } as const;

// A small "is it running?" pill in the bottom right corner of every page except Systems. It loads after the page and checks again
// when the window comes back. Click it to see each check: a card above it on a computer, a drawer from the bottom with the page
// dimmed on a phone. Owner only: the server returns nothing for anyone else.
export default function HealthPill() {
  const path = usePathname();
  const [pill, setPill] = useState<PillState | null>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [moving, setMoving] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const hidden = path.startsWith(SYSTEMS);

  useEffect(() => {
    if (hidden) return;
    let stop = false;
    let at = 0;
    const check = () => {
      at = Date.now();
      readPill().then((p) => !stop && setPill(p)).catch(() => {});
    };
    check();
    const again = () => document.visibilityState === "visible" && Date.now() - at > EVERY && check();
    document.addEventListener("visibilitychange", again);
    return () => {
      stop = true;
      document.removeEventListener("visibilitychange", again);
    };
  }, [hidden]);

  // On a phone the pill steps aside while the page scrolls, so it never sits on top of what is being read.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const move = () => {
      setMoving(true);
      clearTimeout(timer);
      timer = setTimeout(() => setMoving(false), 700);
    };
    document.addEventListener("scroll", move, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("scroll", move, true);
    };
  }, []);

  // Closing plays the same motion backwards, then removes the drawer. With reduced motion it closes at once.
  const close = () => {
    if (!open || closing) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return setOpen(false);
    setClosing(true);
    setTimeout(() => (setOpen(false), setClosing(false)), 200);
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && closeRef.current();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (hidden || !pill) return null;
  const bad = pill.level === "bad";
  const warn = pill.level === "warn";
  const alert = bad || warn;
  return (
    <div ref={box} className={`fixed bottom-4 right-4 flex animate-[pill-in_200ms_ease-out] flex-col items-end gap-2 motion-reduce:animate-none lg:bottom-5 lg:right-8 ${open ? "z-40" : "z-[15]"} ${moving && !open ? "max-lg:pointer-events-none max-lg:opacity-0" : ""} transition-opacity duration-200 motion-reduce:transition-none`}>
      {open && <div aria-hidden onClick={close} className={`fixed inset-0 bg-scrim lg:hidden ${closing ? "animate-[fade-out_200ms_ease-in_both]" : "kit-fade"}`} />}
      {open && (
        <div
          role="dialog"
          aria-label="Is it running?"
          className={`relative grid gap-3 border border-border bg-card p-4 text-[13px] shadow-lg max-lg:max-h-[85dvh] max-lg:overflow-y-auto max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 ${closing ? "max-lg:animate-[sheet-out_200ms_cubic-bezier(0.4,0,1,1)_both] lg:animate-[pill-out_150ms_ease-in_both]" : "max-lg:animate-[kit-sheet_240ms_cubic-bezier(0.2,0,0,1)_both] lg:animate-[pill-in_150ms_ease-out]"} max-lg:rounded-t-2xl max-lg:border-b-0 max-lg:pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:w-80 lg:rounded-xl motion-reduce:animate-none`}
        >
          <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-border-strong lg:hidden" />
          <ul className="grid gap-3">
            {pill.items.map((h) => (
              <li key={h.title} className="grid gap-0.5">
                <p className="flex items-center justify-between gap-3 font-semibold">
                  {h.title}
                  <span className="flex items-center gap-2 text-[12px] font-medium text-text-soft">
                    <span aria-hidden className={`h-2 w-2 rounded-full ${dot[h.level]}`} />
                    {word[h.level]}
                  </span>
                </p>
                <p className="text-text-soft">{h.words}</p>
              </li>
            ))}
          </ul>
          {pill.left.length > 0 && (
            <div className="grid gap-2.5 border-t border-border pt-3">
              <p className="text-xs font-semibold text-text-soft">How full it is</p>
              {pill.warnings.map((w) => (
                <p key={w} role="status" className="font-medium text-warning">
                  {w}
                </p>
              ))}
              {pill.left.map((r) => (
                <div key={r.label} className="grid gap-1.5">
                  <p className="flex justify-between gap-3">
                    <span className="text-text-soft">{r.label}</span>
                    <span className="font-medium tabular-nums">{r.words}</span>
                  </p>
                  <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-selected">
                    <span className={`block h-full rounded-full ${r.used >= FULL_WARNING ? "bg-warning" : "bg-accent"}`} style={{ width: `${Math.min(100, r.used > 0 ? Math.max(2, r.used * 100) : 0)}%` }} />
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link href={SYSTEMS} className={`${buttonClass("secondary")} mt-1 w-full justify-center`}>
            Open Systems
          </Link>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-label={pill.words}
        onClick={() => (open ? close() : setOpen(true))}
        className={`flex items-center gap-2 rounded-full border bg-card text-[13px] max-lg:h-9 max-lg:px-3 lg:px-3.5 lg:py-2 font-medium shadow-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-accent ${bad ? "border-danger text-danger" : warn ? "border-warning text-warning" : "border-border text-text-soft"}`}
      >
        <span aria-hidden className={`h-2 w-2 rounded-full ${bad ? "bg-danger" : warn ? "bg-warning" : "bg-success"}`} />
        {/* On a phone, short: "Status" when all is fine, and the problem itself when not. */}
        <span className="lg:hidden">{alert ? pill.words : "Status"}</span>
        <span className="max-lg:hidden">{pill.words}</span>
      </button>
    </div>
  );
}
