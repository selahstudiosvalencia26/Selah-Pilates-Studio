"use client";

import { useEffect } from "react";

// As the opening picture is scrolled away, the words lift and fade a little ahead of it. The photo itself stays still.
// Not on phones, and not for people who asked for less motion.
export function HeroDrift() {
  useEffect(() => {
    const words = document.querySelector<HTMLElement>("[data-drift='words']");
    if (!words || window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 639px)").matches) return;
    let frame = 0;
    const move = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
      words.style.translate = `0 ${(p * -48).toFixed(1)}px`;
      words.style.opacity = String(Math.max(0, 1 - p * 1.4));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(move);
    };
    move();
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      window.removeEventListener("scroll", ask);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
