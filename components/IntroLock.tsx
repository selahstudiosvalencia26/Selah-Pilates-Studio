"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Must match the home page opening in globals.css (the last words finish at about 3.5s, the pen stroke a little after).
const INTRO_MS = 3700;

// Holds the page still while the home page opening plays. A click, a tap, a key press, a scroll or a swipe skips it, and the skip is a
// quick fast-forward (about a quarter of a second), so what is left of the opening settles smoothly instead of jumping.
// The intro plays once: if the visitor starts on another page, or leaves home, it is used up.
const SKIP_MS = 250;
const INTRO_PARTS = ".hero-intro, .hero-photo, .intro-rise, .intro-nav";

// Speeds up every part of the opening that is still running so that it finishes in SKIP_MS.
function fastForward() {
  for (const a of document.getAnimations()) {
    const target = (a.effect as KeyframeEffect | null)?.target;
    const total = a.effect?.getComputedTiming().endTime;
    if (!(target instanceof Element) || !target.matches(INTRO_PARTS) || typeof total !== "number" || a.currentTime === null) continue;
    const left = total - Number(a.currentTime);
    if (left > SKIP_MS) a.updatePlaybackRate(left / SKIP_MS);
  }
}
export function IntroLock() {
  const pathname = usePathname();
  const firstPath = useRef(pathname);

  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (firstPath.current !== "/") {
      root.dataset.intro = "done";
      return;
    }

    root.classList.add("intro-lock");
    window.scrollTo(0, 0);

    const events = ["click", "keydown", "wheel", "touchmove"] as const;
    let settle = 0;
    const clear = () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, skip));
    };
    // Played to the end by itself: nothing left to do but let the page move.
    const end = () => {
      root.dataset.intro = "done";
      root.classList.remove("intro-lock");
      clear();
    };
    // Skipped: free the page at once, let the rest of the opening finish quickly, then tidy up.
    const skip = () => {
      clear();
      root.classList.remove("intro-lock");
      fastForward();
      settle = window.setTimeout(() => {
        root.dataset.intro = "done";
      }, SKIP_MS + 50);
    };
    const timer = window.setTimeout(end, INTRO_MS);
    events.forEach((name) =>
      window.addEventListener(name, skip, { passive: true }),
    );

    return () => {
      window.clearTimeout(settle);
      clear();
      root.classList.remove("intro-lock");
    };
  }, []);

  useEffect(() => {
    if (pathname !== "/") document.documentElement.dataset.intro = "done";
  }, [pathname]);

  return null;
}
