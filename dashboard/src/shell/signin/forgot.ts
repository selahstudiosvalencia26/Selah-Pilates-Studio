"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { databaseOn } from "@/kit/database";
import { mailReady, sendMail } from "@/kit/mailer";
import { createLimiter, waitWords } from "@/kit/rateLimit";
import { err, ok, type Result } from "@/kit/result";
import { recoveryCode, setPasswordFor } from "@/lib/auth/admin";
import { accessFor } from "@/lib/auth/access";
import { authOn } from "@/lib/auth/config";
import { openRecovery, passwordSignIn } from "@/lib/auth/server";
import { firstProblem, passwordProblems, PASSWORD_INPUT_MAX } from "@/shell/account/password";
import { readMembers, writeTeamDoc } from "@/shell/people/teamStore";
import { reserveSend } from "./resetBudget";

// Forgot password. Two safe steps:
//  1. `requestReset`: the person types their email. The answer is ALWAYS the same ("if it is on the team, we sent a link"), so
//     nobody can test which emails have an account. The email is sent only to people on the team, and only to their own inbox.
//  2. `resetPassword`: the link in that email opens /reset. The code in it works once and for a short time, and only the person
//     who opens their inbox has it.
// Counts are kept per email and per address, so nobody can flood an inbox or guess codes. On top of that, a budget kept in the
// database (resetBudget.ts) caps the emails themselves: it holds on a live site with many server copies, where memory counts do not.
const WINDOW = 60 * 60 * 1000;
const email = z.string().trim().toLowerCase().email().max(254);
const asksPerEmail = createLimiter({ max: 3, windowMs: WINDOW });
const asksPerAddress = createLimiter({ max: 10, windowMs: WINDOW });
const triesPerAddress = createLimiter({ max: 20, windowMs: WINDOW });

const SAME_ANSWER = "If that email is on the team, we sent a link to it. It works for about an hour.";

async function address(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim().slice(0, 64);
}

// Where the link points. Taken from the server's own settings, never from the request, so nobody can make an email that sends
// a person to another site. Vercel sets the address of the live dashboard by itself.
function dashboardAddress(): string {
  const set = (process.env.DASHBOARD_URL ?? "").trim().replace(/\/$/, "");
  if (set) return set;
  const vercel = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "").trim();
  if (vercel) return `https://${vercel}`;
  return process.env.NODE_ENV === "production" ? "" : "http://localhost:3101";
}

// Why a reset email was not sent goes to the server log (only the reason, never the email or the code), so the owner can find out
// from Vercel's logs. The person asking is never told, so nobody can learn who is on the team.
async function sendLink(to: string): Promise<void> {
  const skip = (why: string) => console.warn("reset email not sent:", why);
  const base = dashboardAddress();
  if (!base) return skip("no dashboard address (set DASHBOARD_URL)");
  if (!mailReady()) return skip("email sending is not set up");
  if (!authOn() || !databaseOn()) return skip("sign-in or database is not set up");
  if (!(await accessFor(to))) return skip("not on the team");
  if (!(await reserveSend(to))) return skip("hourly budget used up"); // resetBudget.ts
  const code = await recoveryCode(to);
  if (!code) return skip("no sign-in exists for this email in the database");
  const sent = await sendMail({
    to,
    subject: "Reset your password",
    text: ["Someone asked to reset the password for this dashboard.", "", "To choose a new password, open this link:", `${base}/reset?c=${encodeURIComponent(code)}`, "", "It works once, for about an hour. If you did not ask for this, ignore this email. Your password stays the same."].join("\n"),
  });
  if (!sent.ok) skip(`the mail service refused it (${sent.why}); see Settings, Email, last email`);
}

// `trap` is the hidden field only a bot fills in: it gets the same answer as everyone, and nothing is sent.
export async function requestReset(input: string, trap = ""): Promise<Result<string>> {
  if (trap !== "") return ok(SAME_ANSWER);
  const parsed = email.safeParse(input);
  if (!parsed.success) return err("That email does not look right. Check it and try again.");
  const byAddress = asksPerAddress.hit(await address());
  if (!byAddress.allowed) return err(`Too many tries. Please wait ${waitWords(byAddress.retryAfterSeconds)} and try again.`);
  // Past the limit for one email, nothing more is sent, and the answer does not change.
  if (asksPerEmail.hit(parsed.data).allowed) {
    // After the answer is given, so a quick answer never tells whether an email was sent.
    after(() => sendLink(parsed.data).catch((e) => console.error("reset email failed", e instanceof Error ? e.name : "unknown")));
  }
  return ok(SAME_ANSWER);
}

export async function resetPassword(input: { code: string; password: string }): Promise<Result> {
  const code = typeof input?.code === "string" ? input.code.trim().slice(0, 200) : "";
  const next = typeof input?.password === "string" ? input.password.slice(0, PASSWORD_INPUT_MAX) : "";
  if (!code || !authOn() || !databaseOn()) return err("This link does not work. Ask for a new one.");
  const tries = triesPerAddress.hit(await address());
  if (!tries.allowed) return err(`Too many tries. Please wait ${waitWords(tries.retryAfterSeconds)} and try again.`);
  const weak = firstProblem(passwordProblems({ password: next }));
  if (weak) return err(weak);
  const who = await openRecovery(code);
  if (!who) return err("This link has run out or was already used. Ask for a new one.");
  // The email is known now, so the rules that look at it (no part of it in the password) are checked too.
  const personal = firstProblem(passwordProblems({ password: next, email: who.email }));
  if (personal) return err(personal);
  try {
    await setPasswordFor(who.id, next);
    const members = await readMembers();
    if (members.some((m) => m.email === who.email && m.mustChange)) {
      await writeTeamDoc("people", members.map((m) => (m.email === who.email ? { ...m, mustChange: false } : m)));
    }
    await passwordSignIn(who.email, next); // a changed password ends the old session, so sign straight back in
    return ok(undefined);
  } catch (e) {
    console.error("password reset failed", e instanceof Error ? e.message : "unknown");
    return err("Could not change the password. Try again in a minute.");
  }
}
