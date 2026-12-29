"use client";

import { useId, useState } from "react";
import Icon from "@/kit/Icon";
import { card } from "./ui";

// One row of a settings screen. Closed, it shows the name and what is set now, so most people never need to open it.
// It slides open and shut. The fields stay in the page while closed (they keep what was typed). The panel is clipped only
// while it moves or is shut, so once open a dropdown can hang out below it.
export default function Fold({ title, now, children }: { title: string; now: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [settled, setSettled] = useState(false); // fully open, done moving
  const id = useId();
  const toggle = () => (setSettled(false), setOpen(!open));
  return (
    <section className={card}>
      <h2>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle} className={`flex min-h-16 w-full items-center gap-4 ${open ? "rounded-t-2xl" : "rounded-2xl"} px-5 py-3 text-left transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none`}>
          <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
            <span className="block text-base font-medium">{title}</span>
            <span className="block truncate text-sm text-text-soft">{now}</span>
          </span>
          <Icon name="chevron-down" className={`h-5 w-5 shrink-0 text-text-soft transition-transform duration-250 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </h2>
      <div
        id={id}
        inert={!open}
        onTransitionEnd={(e) => e.target === e.currentTarget && setSettled(open)}
        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        {/* With reduced motion nothing moves, so no "finished" event comes: it is not clipped there either. */}
        <div className={`min-h-0 ${open && settled ? "" : "overflow-hidden"} ${open ? "motion-reduce:overflow-visible" : ""}`}>
          <div className="grid gap-4 border-t border-border p-5">{children}</div>
        </div>
      </div>
    </section>
  );
}
