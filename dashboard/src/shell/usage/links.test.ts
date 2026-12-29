import { describe, expect, it } from "vitest";
import { supabasePage, VERCEL_LIMITS, whereToCheck } from "./links";

describe("where to check the free plans", () => {
  it("opens the project's own Supabase page when the project address is known", () => {
    expect(supabasePage("https://abcd1234.supabase.co")).toBe("https://supabase.com/dashboard/project/abcd1234");
    expect(supabasePage("https://abcd1234.supabase.co/")).toBe("https://supabase.com/dashboard/project/abcd1234");
  });
  it("falls back to the Supabase dashboard for anything else", () => {
    expect(supabasePage("")).toBe("https://supabase.com/dashboard");
    expect(supabasePage("https://evil.example/abcd.supabase.co")).toBe("https://supabase.com/dashboard");
  });
  it("lists the Vercel free limits that matter, each with the name Vercel uses", () => {
    expect(whereToCheck("", "gmail")[0]?.limits).toBe(VERCEL_LIMITS);
    expect(VERCEL_LIMITS.map((l) => l.vercel)).toContain("Image Optimization, Transformations");
    for (const l of VERCEL_LIMITS) expect([l.name, l.limit, l.why].every((t) => t.length > 0)).toBe(true);
  });
  it("points emails at Gmail or Resend, whichever sends them", () => {
    expect(whereToCheck("", "gmail")[2]?.href).toContain("mail.google.com");
    expect(whereToCheck("", "resend")[2]?.href).toBe("https://resend.com/emails");
    expect(whereToCheck("", "gmail")[0]?.href).toBe("https://vercel.com/dashboard");
  });
});
