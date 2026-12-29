"use client";

import { useState } from "react";

// A name that appears beside an icon when the menu is folded. It is drawn on top of everything (fixed), so the menu's own
// edges cannot cut it off. It shows on hover and on keyboard focus, and Escape hides it. When the menu is open it does nothing.
export default function RailTip({ label, show, children }: { label: string; show: boolean; children: React.ReactNode }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const open = (e: React.SyntheticEvent<HTMLDivElement>) => {
    if (!show) return;
    const r = e.currentTarget.getBoundingClientRect();
    setAt({ x: r.right + 10, y: r.top + r.height / 2 });
  };
  const close = () => setAt(null);
  return (
    <div onMouseEnter={open} onMouseLeave={close} onFocus={open} onBlur={close} onClick={close} onKeyDown={(e) => e.key === "Escape" && close()}>
      {children}
      {show && at && (
        <span role="tooltip" style={{ left: at.x, top: at.y }} className="kit-fade pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-md bg-text px-2.5 py-1.5 text-xs font-medium text-card shadow-lg">
          {label}
        </span>
      )}
    </div>
  );
}
