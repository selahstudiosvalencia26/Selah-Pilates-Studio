"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readPill } from "@/shell/usage/pillAction";

type Pill = { level: "fine" | "bad"; words: string };
const SYSTEMS = "/preview/systems";
const EVERY = 5 * 60_000;

// A small "is it running?" note in the bottom corner of every page except Systems. It loads after the page, checks again when the
// window comes back, and opens Systems on click. Owner only: the server returns nothing for anyone else.
export default function HealthPill() {
  const path = usePathname();
  const [pill, setPill] = useState<Pill | null>(null);
  const hidden = path.startsWith(SYSTEMS);

  useEffect(() => {
    if (hidden) return;
    let stop = false;
    let at = 0;
    const check = () => {
      at = Date.now();
      readPill().then((p) => !stop && setPill(p)).catch(() => {});
    };
    check();
    const again = () => document.visibilityState === "visible" && Date.now() - at > EVERY && check();
    document.addEventListener("visibilitychange", again);
    return () => {
      stop = true;
      document.removeEventListener("visibilitychange", again);
    };
  }, [hidden]);

  if (hidden || !pill) return null;
  const bad = pill.level === "bad";
  return (
    <Link
      href={SYSTEMS}
      role="status"
      className={`fixed bottom-5 right-8 z-[15] hidden animate-[pill-in_200ms_ease-out] items-center gap-2 rounded-full border bg-card px-3.5 py-2 text-[13px] font-medium shadow-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-accent motion-reduce:animate-none lg:flex ${bad ? "border-danger text-danger" : "border-border text-text-soft"}`}
    >
      <span aria-hidden className={`h-2 w-2 rounded-full ${bad ? "bg-danger" : "bg-success"}`} />
      {pill.words}
    </Link>
  );
}
