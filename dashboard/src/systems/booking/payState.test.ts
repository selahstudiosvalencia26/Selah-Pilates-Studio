import { describe, expect, it } from "vitest";
import { listAction, payState } from "./payState";

const base = { status: "confirmed", deposit: "paid", depositAmount: 17500, price: 35000, settledOn: null } as const;

describe("listAction", () => {
  it("asks for the deposit, then for the rest, then nothing", () => {
    expect(listAction({ ...base, status: "requested", deposit: "waiting" })?.pay).toBe("deposit");
    expect(listAction(base)?.pay).toBe("settle");
    expect(listAction({ ...base, settledOn: "2026-12-30" })).toBeNull();
    expect(listAction({ ...base, status: "cancelled" })).toBeNull();
  });
});

describe("payState", () => {
  it("is part when only the deposit is paid", () => expect(payState(base)).toBe("part"));
  it("is full when the rest was paid", () => expect(payState({ ...base, settledOn: "2026-12-30" })).toBe("full"));
  it("is full when the deposit covers the price", () => expect(payState({ ...base, depositAmount: 35000 })).toBe("full"));
  it("says nothing when no deposit is paid or the booking is cancelled", () => {
    expect(payState({ ...base, deposit: "waiting" })).toBeNull();
    expect(payState({ ...base, status: "cancelled" })).toBeNull();
  });
});
