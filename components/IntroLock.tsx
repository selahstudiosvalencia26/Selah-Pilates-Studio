"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Both are counted from when the page started loading, and must match the opening in globals.css.
const CURTAIN_UP = 1300; // scrolling is held until the curtain is on its way up
const ALL_DONE = 2000; // the last words have risen
export const INTRO_SEEN = "selah-intro";

// Looks after the opening on the home page: holds scrolling while the curtain is down, and any click, key press, scroll or touch
// skips it. It plays once per visit: if the visitor starts on another page, or leaves home, it is used up. (A small script in the
// layout reads the same note before the first paint, so a reload does not replay it.)
export function IntroLock() {
  const pathname = usePathname();
  const firstPath = useRef(pathname);

  useEffect(() => {
    const root = document.documentElement;
    try {
      sessionStorage.setItem(INTRO_SEEN, "1");
    } catch {
      /* private windows may refuse: the opening just plays again next time */
    }
    if (root.dataset.intro === "done" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (firstPath.current !== "/") {
      root.dataset.intro = "done";
      return;
    }

    root.classList.add("intro-lock");
    window.scrollTo(0, 0);

    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const unlock = () => root.classList.remove("intro-lock");
    const quit = () => {
      window.clearTimeout(lift);
      window.clearTimeout(finish);
      events.forEach((name) => window.removeEventListener(name, end));
    };
    const end = () => {
      root.dataset.intro = "done";
      unlock();
      quit();
    };
    const since = performance.now();
    const lift = window.setTimeout(unlock, Math.max(0, CURTAIN_UP - since));
    const finish = window.setTimeout(end, Math.max(0, ALL_DONE - since));
    events.forEach((name) => window.addEventListener(name, end, { passive: true }));

    return () => {
      quit();
      unlock();
    };
  }, []);

  useEffect(() => {
    if (pathname !== "/") document.documentElement.dataset.intro = "done";
  }, [pathname]);

  return null;
}
