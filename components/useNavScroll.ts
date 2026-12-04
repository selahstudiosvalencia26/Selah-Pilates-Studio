"use client";

import { useEffect, useState } from "react";

// What the top bar needs to know about scrolling.
// - atTop: the page has not been scrolled yet, so the bar is at its full size. Two different limits (leave at 40px, come back at
//   12px) stop it flickering when the page rests near the edge.
// - away: the person is reading downwards, so the bar steps out of the way. Any scroll upwards brings it straight back.
// - overPhoto: the page opens with a big photo behind the bar.
const LEAVE_TOP = 40;
const BACK_TO_TOP = 12;
const HIDE_AFTER = 480; // never hidden this close to the top
const DOWN = 24; // how far down before it hides
const UP = 8; // how far up before it returns

export function useNavScroll(pathname: string) {
  const [state, setState] = useState({ atTop: true, away: false, overPhoto: pathname === "/" });

  useEffect(() => {
    let last = window.scrollY;
    let travel = 0; // distance gone in the current direction
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const step = y - last;
      last = y;
      travel = Math.sign(step) === Math.sign(travel) ? travel + step : step;
      const overPhoto = Boolean(document.querySelector("[data-hero-photo]"));
      setState((now) => {
        const atTop = y < (now.atTop ? LEAVE_TOP : BACK_TO_TOP);
        let away = now.away;
        if (y < HIDE_AFTER || travel < -UP) away = false;
        else if (travel > DOWN) away = true;
        return atTop === now.atTop && away === now.away && overPhoto === now.overPhoto ? now : { atTop, away, overPhoto };
      });
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    // A new page: show the bar and look again.
    setState((now) => ({ ...now, away: false }));
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return state;
}
