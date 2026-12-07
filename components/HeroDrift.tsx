"use client";

import { useEffect } from "react";

// As the opening picture is scrolled away, the photo trails behind a little and the words lift and fade ahead of it, which gives
// the first scroll some depth. Only position and see-through change, and nothing moves for people who asked for less motion.
// Not on phones: there the photo stops part way down the card, so moving it would drag its edge across the words.
export function HeroDrift() {
  useEffect(() => {
    const photo = document.querySelector<HTMLElement>("[data-drift='photo']");
    const words = document.querySelector<HTMLElement>("[data-drift='words']");
    if (!photo || !words || window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 639px)").matches) return;
    let frame = 0;
    const move = () => {
      frame = 0;
      const screen = window.innerHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / screen));
      photo.style.translate = `0 ${(p * screen * 0.18).toFixed(1)}px`;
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
