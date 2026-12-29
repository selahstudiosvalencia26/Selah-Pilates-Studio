import { describe, expect, it } from "vitest";
import { ago, cronHealth, databaseHealth, emailHealth, HOUR, healthSummary, updateHealth } from "./health";

const now = new Date("2026-12-29T08:00:00Z");
const before = (hours: number) => new Date(now.getTime() - hours * HOUR).toISOString();

describe("ago", () => {
  it("says it in plain words", () => {
    expect(ago(before(0), now)).toBe("just now");
    expect(ago(before(1), now)).toBe("1 hour ago");
    expect(ago(before(5), now)).toBe("5 hours ago");
    expect(ago(before(72), now)).toBe("3 days ago");
  });
});

describe("reminder job", () => {
  it("is fine after a recent run, and says nothing is sent when reminders are off", () => {
    expect(cronHealth({ at: before(6), ok: true, sent: 2 }, now, true, true)).toMatchObject({ level: "fine" });
    expect(cronHealth({ at: before(6), ok: true, sent: 0 }, now, true, false).words).toMatch(/switched off/);
  });
  it("warns when a morning was missed, when the last run failed, and when the secret is missing", () => {
    expect(cronHealth({ at: before(40), ok: true, sent: 0 }, now, true, true)).toMatchObject({ level: "bad" });
    expect(cronHealth({ at: before(2), ok: false, sent: 0 }, now, true, true)).toMatchObject({ level: "bad" });
    expect(cronHealth(null, now, false, true)).toMatchObject({ level: "bad" });
  });
  it("waits quietly before the first run", () => expect(cronHealth(null, now, true, true).level).toBe("quiet"));
});

describe("email", () => {
  it("is fine, failed or quiet", () => {
    expect(emailHealth({ at: before(1), ok: true, why: "" }, now, true).level).toBe("fine");
    expect(emailHealth({ at: before(1), ok: false, why: "Gmail did not accept the address and app password." }, now, true)).toMatchObject({ level: "bad" });
    expect(emailHealth(null, now, true).level).toBe("quiet");
    expect(emailHealth(null, now, false).level).toBe("quiet");
  });
});

describe("database and the database update", () => {
  it("says awake, not answering, or not connected", () => {
    expect(databaseHealth("up").level).toBe("fine");
    expect(databaseHealth("down")).toMatchObject({ level: "bad" });
    expect(databaseHealth("off").level).toBe("quiet");
  });
  it("reads the last run of the update", () => {
    expect(updateHealth({ status: "completed", conclusion: "success", at: before(3) }, now).level).toBe("fine");
    expect(updateHealth({ status: "completed", conclusion: "failure", at: before(3) }, now).level).toBe("bad");
    expect(updateHealth({ status: "in_progress", conclusion: null, at: before(0) }, now).words).toMatch(/Running/);
    expect(updateHealth(null, now).level).toBe("quiet");
    expect(updateHealth(undefined, now).level).toBe("quiet");
  });
});

describe("the status pill", () => {
  const h = (level: "fine" | "bad" | "quiet") => ({ title: "x", level, words: "" });
  it("says all running unless something is bad", () => {
    expect(healthSummary([h("fine"), h("quiet")])).toEqual({ level: "fine", words: "All running" });
    expect(healthSummary([h("fine"), h("bad")])).toEqual({ level: "bad", words: "1 thing needs a look" });
    expect(healthSummary([h("bad"), h("bad")]).words).toBe("2 things need a look");
    expect(healthSummary([h("fine")], 2)).toEqual({ level: "warn", words: "2 limits getting full" });
    expect(healthSummary([h("bad")], 2).level).toBe("bad");
  });
});
