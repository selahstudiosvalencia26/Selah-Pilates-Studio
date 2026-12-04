"use client";

import { useEffect, useRef, type ReactNode } from "react";

// A single soft line that draws itself behind a section as the person scrolls down, and rewinds on the way up: one slow breath
// across the page. Decoration only. With "reduce motion" on, the line is simply there.
const SHAPES = {
  breath: "M -40 360 C 160 360 220 120 400 150 C 560 175 540 420 430 405 C 330 390 400 220 640 260 C 900 305 940 500 1140 430 C 1300 372 1320 200 1480 190",
  loop: "M 1480 90 C 1250 60 1170 300 1300 380 C 1410 445 1440 300 1320 270 C 1140 230 900 560 620 520 C 380 485 260 300 -40 420",
  rise: "M -40 520 C 200 520 260 380 420 380 C 600 380 640 500 800 440 C 960 380 900 170 1060 170 C 1200 170 1150 330 1300 260 C 1390 215 1400 100 1480 60",
};

export function Drawn({ shape, children }: { shape: keyof typeof SHAPES; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);

  useEffect(() => {
    const holder = box.current;
    const path = line.current;
    if (!holder || !path) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      path.style.strokeDashoffset = "0";
      return;
    }
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = holder.getBoundingClientRect();
      const screen = window.innerHeight;
      // Starts as the section comes up from the bottom, finished by the time its end nears the middle of the screen.
      const done = Math.min(1, Math.max(0, (screen * 0.9 - r.top) / (r.height + screen * 0.25)));
      path.style.strokeDashoffset = String(1 - done);
      // A round line end would leave a dot before anything is drawn.
      path.style.opacity = done > 0.002 ? "1" : "0";
    };
    const ask = () => {
      frame ||= requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    // The section inside gives up its own white so the line can pass behind its words, cards and photos.
    <div ref={box} className="relative isolate overflow-hidden bg-page [&>section]:bg-transparent">
      <svg aria-hidden="true" viewBox="0 0 1440 600" className="pointer-events-none absolute left-[-40%] top-1/2 -z-10 w-[180%] -translate-y-1/2 sm:left-0 sm:w-full">
        <path ref={line} d={SHAPES[shape]} pathLength={1} fill="none" strokeWidth={2.5} strokeLinecap="round" className="stroke-accent/55" style={{ strokeDasharray: "1 1", strokeDashoffset: 1, opacity: 0 }} />
      </svg>
      {children}
    </div>
  );
}
