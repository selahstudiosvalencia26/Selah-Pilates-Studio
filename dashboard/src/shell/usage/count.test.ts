import { describe, expect, it } from "vitest";
import { countDays, megabytes, SPACE_LIMITS, spaceWarning } from "./count";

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
  it("writes sizes in plain words", () => {
    expect(megabytes(0)).toBe("0 MB");
    expect(megabytes(3.25 * 1024 * 1024)).toBe("3.3 MB");
    expect(megabytes(500 * 1024 * 1024)).toBe("500 MB");
    expect(megabytes(1024 * 1024 * 1024)).toBe("1 GB");
  });
});
