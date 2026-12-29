import type { Booking } from "./schema";

// How much of the price has arrived, in one word, so the list can show who is fully paid and who still owes.
// "part" is a deposit paid with the rest still to come. "full" is everything paid. Anything else says nothing.
export type PayState = "full" | "part" | null;

export function payState(b: Pick<Booking, "deposit" | "depositAmount" | "price" | "settledOn" | "status">): PayState {
  if (b.status === "cancelled" || b.deposit !== "paid") return null;
  const rest = (b.price ?? 0) - b.depositAmount;
  return rest <= 0 || b.settledOn ? "full" : "part";
}

// The one step worth a button on the list: money that is waiting to be recorded. Pressing it opens that booking with the payment box ready.
export type ListAction = { label: string; pay: "deposit" | "settle" };
export function listAction(b: Pick<Booking, "deposit" | "depositAmount" | "price" | "settledOn" | "status">): ListAction | null {
  if (b.status === "requested" && b.deposit === "waiting") return { label: "Payment received", pay: "deposit" };
  if (b.status === "confirmed" && payState(b) === "part") return { label: "Rest received", pay: "settle" };
  return null;
}

export const payStateWords = (s: Exclude<PayState, null>) => (s === "full" ? "Paid in full" : "Partly paid");
