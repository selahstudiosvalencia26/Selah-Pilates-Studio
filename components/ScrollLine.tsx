"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { linePath } from "@/lib/linePath";

// One soft line down the whole home page, drawn as the person scrolls and rewound on the way back up: one long, slow breath.
// Decoration only. It is measured from the real page, so it always fits, and with "reduce motion" on it is simply there.
const TIP = 0.72; // how far down the screen the end of the line is kept
const SAMPLES = 600;

export function ScrollLine({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);

  useEffect(() => {
    const holder = box.current;
    const canvas = svg.current;
    const path = line.current;
    if (!holder || !canvas || !path) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let total = 0;
    let reached: number[] = []; // the lowest point the line has touched, at even steps along it

    const draw = () => {
      frame = 0;
      if (still) {
        path.style.strokeDashoffset = "0";
        path.style.opacity = "1";
        return;
      }
      const y = window.innerHeight * TIP - holder.getBoundingClientRect().top;
      let low = 0;
      let high = reached.length - 1;
      while (low < high) {
        const mid = (low + high) >> 1;
        if (reached[mid] < y) low = mid + 1;
        else high = mid;
      }
      const drawn = y <= 0 ? 0 : (total * low) / SAMPLES;
      path.style.strokeDashoffset = String(total - drawn);
      // A round line end would leave a dot before anything is drawn.
      path.style.opacity = drawn > 1 ? "1" : "0";
    };
    const ask = () => {
      frame ||= requestAnimationFrame(draw);
    };
    // The page grows and shrinks (photos arrive, a question opens), so the line is laid out again each time.
    const lay = () => {
      const width = holder.clientWidth;
      const height = holder.clientHeight;
      canvas.setAttribute("viewBox", `0 0 ${width} ${height}`);
      path.setAttribute("d", linePath(width, height));
      total = path.getTotalLength();
      path.style.strokeDasharray = `${total} ${total}`;
      let lowest = 0;
      reached = Array.from({ length: SAMPLES + 1 }, (_, i) => (lowest = Math.max(lowest, path.getPointAtLength((total * i) / SAMPLES).y)));
      draw();
    };

    const watch = new ResizeObserver(lay);
    watch.observe(holder);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    // The sections inside give up their own white so the line can pass behind their words, cards and photos.
    <div ref={box} className="relative isolate overflow-x-clip bg-page [&>section]:bg-transparent">
      <svg ref={svg} aria-hidden="true" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 size-full">
        <path ref={line} fill="none" strokeWidth={1.5} strokeLinecap="round" className="stroke-accent/30" style={{ opacity: 0 }} />
      </svg>
      {children}
    </div>
  );
}
