"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { readPill, type PillState } from "@/shell/usage/pillAction";

const SYSTEMS = "/preview/systems";
const EVERY = 5 * 60_000;
const dot = { fine: "bg-success", bad: "bg-danger", quiet: "bg-border-strong" } as const;
const word = { fine: "Fine", bad: "Needs a look", quiet: "Waiting" } as const;

// A small "is it running?" note: a pill in the bottom corner on a computer, a dot in the top bar on a phone, on every page except Systems. It loads after the page and checks again when the
// window comes back. Click it to see each check; the link opens Systems. Owner only: the server returns nothing for anyone else.
export default function HealthPill({ compact = false }: { compact?: boolean }) {
  const path = usePathname();
  const [pill, setPill] = useState<PillState | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const hidden = path.startsWith(SYSTEMS);

  useEffect(() => {
    if (hidden) return;
    // The pill and the dot both exist in the page; only the one on show asks.
    if (compact === window.matchMedia("(min-width: 1024px)").matches) return;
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
  }, [hidden, compact]);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (hidden || !pill) return null;
  const bad = pill.level === "bad";
  return (
    <div ref={box} className={compact ? "relative lg:hidden" : "fixed bottom-5 right-8 z-[15] hidden animate-[pill-in_200ms_ease-out] flex-col items-end gap-2 motion-reduce:animate-none lg:flex"}>
      {open && (
        <div role="dialog" aria-label="Is it running?" className={`grid animate-[pill-in_150ms_ease-out] gap-3 rounded-xl border border-border bg-card p-4 text-[13px] shadow-lg motion-reduce:animate-none ${compact ? "absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-2rem))]" : "w-80"}`}>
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
          <Link href={SYSTEMS} className="font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent">
            Open Systems
          </Link>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        aria-label={compact ? pill.words : undefined}
        className={`flex items-center gap-2 rounded-full border bg-card text-[13px] font-medium shadow-sm ${compact ? "h-9 w-9 justify-center" : "px-3.5 py-2"} transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-accent ${bad ? "border-danger text-danger" : "border-border text-text-soft"}`}
      >
        <span aria-hidden className={`h-2 w-2 rounded-full ${bad ? "bg-danger" : "bg-success"}`} />
        {!compact && pill.words}
      </button>
    </div>
  );
}
