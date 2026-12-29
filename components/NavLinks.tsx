"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { pages } from "@/content/pages";

type Box = { x: number; w: number };

// The page links. A thin line sits under the current page and slides when the page changes. `light` is for sitting over a photo.
export function NavLinks({ light = false }: { light?: boolean }) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState<Box | null>(null);

  const current = pages.findIndex((p) =>
    p.href === "/" ? pathname === "/" : pathname.startsWith(p.href),
  );

  const box = useCallback((i: number): Box | null => {
    const el = items.current[i];
    return el ? { x: el.offsetLeft, w: el.offsetWidth } : null;
  }, []);

  useLayoutEffect(() => {
    const measure = () => setActive(current >= 0 ? box(current) : null);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [current, box]);

  return (
    <ul ref={list} className="relative flex gap-0.5 text-base">
      {active && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-2 left-0 h-px transition-[transform,width,background-color] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${light ? "bg-page" : "bg-ink"}`}
          style={{ transform: `translateX(${active.x + 16}px)`, width: Math.max(0, active.w - 32) }}
        />
      )}

      {pages.map((p, i) => {
        const isCurrent = i === current;
        return (
          <li
            key={p.href}
            ref={(el) => {
              items.current[i] = el;
            }}
          >
            <Link
              href={p.href}
              aria-current={isCurrent ? "page" : undefined}
              className={`relative z-10 inline-flex min-h-11 items-center rounded-full px-4 transition-colors duration-700 ${
                isCurrent
                  ? `${light ? "text-page" : "text-ink"}`
                  : light
                    ? "text-page/80 hover:text-page focus-visible:text-page"
                    : "text-ink/65 hover:text-ink focus-visible:text-ink"
              }`}
            >
              {p.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
