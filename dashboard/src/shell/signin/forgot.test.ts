import { beforeEach, describe, expect, it, vi } from "vitest";

let from = "3.3.3.3";
const sent: { to: string; text: string }[] = [];
const onTeam = (e: string) => /^owner\d*@example\.com$/.test(e);
const codes = new Set(["good-code"]);
const changed: string[] = [];

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": from }) }));
vi.mock("next/server", () => ({ after: (run: () => Promise<void>) => run() }));
const store: Record<string, unknown> = {};
vi.mock("@/kit/database", () => ({ databaseOn: () => true, readDocument: async (n: string) => store[n], writeDocument: async (n: string, v: unknown) => void (store[n] = v) }));
vi.mock("@/kit/mailer", () => ({ mailReady: () => true, sendMail: async (m: { to: string; text: string }) => (sent.push(m), { ok: true }) }));
vi.mock("@/lib/auth/config", () => ({ authOn: () => true }));
vi.mock("@/lib/auth/access", () => ({ accessFor: async (e: string) => (onTeam(e) ? { email: e } : null) }));
vi.mock("@/lib/auth/admin", () => ({
  recoveryCode: async (e: string) => (onTeam(e) ? "good-code" : null),
  setPasswordFor: async (id: string) => void changed.push(id),
}));
vi.mock("@/lib/auth/server", () => ({
  openRecovery: async (c: string) => (codes.has(c) ? { id: "u1", email: "owner@example.com" } : null),
  passwordSignIn: async () => true,
}));
vi.mock("@/shell/people/teamStore", () => ({ readMembers: async () => [], writeTeamDoc: async () => undefined }));

import { requestReset, resetPassword } from "./forgot";

// The email goes out after the answer, so give it a moment before looking.
const later = () => new Promise((r) => setTimeout(r, 20));

let n = 0;
beforeEach(() => {
  n += 1;
  from = `10.3.0.${n}`;
  sent.length = 0;
  changed.length = 0;
  delete store["reset-sent"];
  vi.stubEnv("DASHBOARD_URL", "https://dash.example.com/");
});

describe("forgot password", () => {
  it("gives ONE answer for a team email and a stranger, and sends only to the team", async () => {
    const team1 = await requestReset("Owner@Example.com");
    const stranger = await requestReset("stranger@example.com");
    expect(team1).toEqual(stranger);
    await later();
    expect(sent.map((m) => m.to)).toEqual(["owner@example.com"]);
  });

  it("points the link at the server's own address, with the code", async () => {
    await requestReset("owner2@example.com");
    await later();
    expect(sent[0].text).toContain("https://dash.example.com/reset?c=good-code");
  });

  it("ignores a bot that fills the hidden field", async () => {
    expect((await requestReset("owner@example.com", "http://spam.test")).ok).toBe(true);
    await later();
    expect(sent).toHaveLength(0);
  });

  it("refuses something that is not an email", async () => {
    expect((await requestReset("not an email")).ok).toBe(false);
  });

  it("sends only one link when it is asked for again and again, with the same answer each time", async () => {
    for (let i = 0; i < 5; i++) expect((await requestReset("owner3@example.com")).ok).toBe(true);
    await later();
    expect(sent).toHaveLength(1); // the 2-minute gap (resetBudget.ts); the hourly caps are tested there
  });
});

describe("choose a new password from the link", () => {
  it("changes the password with a good code", async () => {
    expect(await resetPassword({ code: "good-code", password: "a long quiet sentence 42" })).toEqual({ ok: true, data: undefined });
    expect(changed).toEqual(["u1"]);
  });

  it("refuses a wrong or used code, and changes nothing", async () => {
    const r = await resetPassword({ code: "old-code", password: "a long quiet sentence 42" });
    expect(r.ok).toBe(false);
    expect(changed).toHaveLength(0);
  });

  it("refuses a weak password, a password with the email in it, and an empty link", async () => {
    expect((await resetPassword({ code: "good-code", password: "short" })).ok).toBe(false);
    expect((await resetPassword({ code: "good-code", password: "owner@example.com is mine" })).ok).toBe(false);
    expect((await resetPassword({ code: "", password: "a long quiet sentence 42" })).ok).toBe(false);
    expect(changed).toHaveLength(0);
  });

  it("stops a bot that guesses codes", async () => {
    for (let i = 0; i < 20; i++) await resetPassword({ code: `guess-${i}`, password: "a long quiet sentence 42" });
    const r = await resetPassword({ code: "good-code", password: "a long quiet sentence 42" });
    expect(!r.ok && r.message).toMatch(/Too many tries/);
  });
});
