import { describe, expect, it } from "vitest";
import { countDays, emailWarning, leftRows, megabytes, SPACE_LIMITS, spaceParts, spaceWarning } from "./count";

describe("what can run out", () => {
  it("adds up what was sent today and this month", () => {
    const now = new Date("2026-11-25T10:00:00Z");
    expect(countDays({ "2026-11-25": 2, "2026-11-01": 3, "2026-10-31": 9 }, now)).toEqual({ today: 2, month: 5 });
    expect(countDays({}, now)).toEqual({ today: 0, month: 0 });
  });
  it("warns from 70% full, and says which part", () => {
    const mb = 1024 * 1024;
    expect(spaceWarning({ ok: true, database: 13 * mb, files: 1 * mb })).toBeNull();
    expect(spaceWarning({ ok: false, why: "off" })).toBeNull();
    expect(spaceWarning({ ok: true, database: 0.7 * SPACE_LIMITS.database, files: 0 })).toMatch(/information \(70% full\)/);
    expect(spaceWarning({ ok: true, database: 0.8 * SPACE_LIMITS.database, files: 0.9 * SPACE_LIMITS.files })).toMatch(/information \(80% full\) and photos \(90% full\)/);
    expect(spaceWarning({ ok: true, database: 2 * SPACE_LIMITS.database, files: 0 })).toMatch(/100% full/);
  });
  it("says what is left, and only what is known", () => {
    const mb = 1024 * 1024;
    const rows = leftRows({ ok: true, today: 20, month: 90, via: "gmail" }, { ok: true, database: 13 * mb, files: 1 * mb });
    expect(rows.map((r) => [r.label, r.words])).toEqual([
      ["Emails left today", "480 of 500"],
      ["Information space left", "487 MB of 500 MB"],
      ["Photo space left", "1023 MB of 1 GB"],
    ]);
    expect(leftRows({ ok: false, why: "off" }, { ok: false, why: "off" })).toEqual([]);
    expect(leftRows({ ok: true, today: 900, month: 900, via: "gmail" }, { ok: false, why: "missing" })[0]?.words).toBe("0 of 500");
  });
  it("says what is using the space, biggest first, and nothing until the numbers exist", () => {
    const mb = 1024 * 1024;
    expect(spaceParts({ ok: true, database: 13 * mb, files: 0 })).toEqual([]);
    const parts = spaceParts({ ok: true, database: 13 * mb, files: 0, parts: { receipts: 3 * mb, receiptCount: 5, documents: 4 * mb, bookings: 1 * mb } });
    expect(parts.map((p) => [p.label, p.bytes / mb])).toEqual([
      ["Supabase itself (cannot be removed)", 8],
      ["Payment screenshots (5)", 3],
      ["Saved settings and website words", 1],
      ["Bookings", 1],
    ]);
  });
  it("warns when today's emails are close to the day's limit", () => {
    expect(emailWarning({ ok: true, today: 100, month: 100, via: "gmail" })).toBeNull();
    expect(emailWarning({ ok: true, today: 350, month: 350, via: "gmail" })).toMatch(/350 of 500/);
    expect(emailWarning({ ok: true, today: 80, month: 80, via: "resend" })).toMatch(/80 of 100/);
    expect(emailWarning({ ok: false, why: "off" })).toBeNull();
  });
  it("writes sizes in plain words", () => {
    expect(megabytes(0)).toBe("0 MB");
    expect(megabytes(3.25 * 1024 * 1024)).toBe("3.3 MB");
    expect(megabytes(500 * 1024 * 1024)).toBe("500 MB");
    expect(megabytes(1024 * 1024 * 1024)).toBe("1 GB");
  });
});
