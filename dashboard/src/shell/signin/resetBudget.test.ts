import { describe, expect, it } from "vitest";
import { GAP, HOUR, IN_ALL, mayEmail, PER_PERSON, type Sent } from "./resetBudget";

const now = 10 * HOUR;

describe("the reset email budget", () => {
  it("allows the first email", () => expect(mayEmail([], "a@x.com", now)).toBe(true));

  it("does not send twice to one person within 2 minutes, but does after", () => {
    const h: Sent = [{ to: "a@x.com", at: now - (GAP - 1000) }];
    expect(mayEmail(h, "a@x.com", now)).toBe(false);
    expect(mayEmail(h, "b@x.com", now)).toBe(true);
    expect(mayEmail([{ to: "a@x.com", at: now - GAP - 1000 }], "a@x.com", now)).toBe(true);
  });

  it("stops one person at 3 an hour, then allows again when the hour is over", () => {
    const h: Sent = Array.from({ length: PER_PERSON }, (_, i) => ({ to: "a@x.com", at: now - (i + 3) * GAP }));
    expect(mayEmail(h, "a@x.com", now)).toBe(false);
    expect(mayEmail(h, "a@x.com", now + HOUR)).toBe(true);
  });

  it("stops everyone together at 10 an hour", () => {
    const h: Sent = Array.from({ length: IN_ALL }, (_, i) => ({ to: `p${i}@x.com`, at: now - 5 * GAP }));
    expect(mayEmail(h, "new@x.com", now)).toBe(false);
  });
});
