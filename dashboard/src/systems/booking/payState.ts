import type { Booking } from "./schema";

// How much of the price has arrived, in one word, so the list can show who is fully paid and who still owes.
// "part" is a deposit paid with the rest still to come. "full" is everything paid. Anything else says nothing.
export type PayState = "full" | "part" | null;

export function payState(b: Pick<Booking, "deposit" | "depositAmount" | "price" | "settledOn" | "status">): PayState {
  if (b.status === "cancelled" || b.deposit !== "paid") return null;
  const rest = (b.price ?? 0) - b.depositAmount;
  return rest <= 0 || b.settledOn ? "full" : "part";
}

export const payStateWords = (s: Exclude<PayState, null>) => (s === "full" ? "Paid in full" : "Partly paid");
