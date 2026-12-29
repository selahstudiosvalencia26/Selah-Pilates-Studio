"use client";

import { createContext, useContext, useOptimistic, type ReactNode } from "react";
import type { Booking } from "./schema";
import StatusTag from "./StatusTag";

// One booking as it is right now on this screen. A step (Confirm, Mark done, Cancel...) changes it at once, before the server has
// answered, so the buttons and the status already show the next state. If the server refuses, it goes back by itself.
type Patch = Partial<Pick<Booking, "status" | "deposit" | "settledOn">>;
type Live = { booking: Booking; change: (patch: Patch) => void };

const Ctx = createContext<Live | null>(null);

export function LiveBooking({ booking, children }: { booking: Booking; children: ReactNode }) {
  const [live, change] = useOptimistic(booking, (now: Booking, patch: Patch) => ({ ...now, ...patch }));
  return <Ctx.Provider value={{ booking: live, change }}>{children}</Ctx.Provider>;
}

/** The booking with any step that is still being saved already applied. */
export const useLive = (fallback: Booking): Live => useContext(Ctx) ?? { booking: fallback, change: () => {} };

export function LiveStatus({ fallback }: { fallback: Booking }) {
  return <StatusTag booking={useLive(fallback).booking} />;
}
