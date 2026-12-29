"use server";

import { z } from "zod";
import { addDevice, pushReady, removeDevice, sendAlert } from "@/kit/push";
import { createLimiter, waitWords } from "@/kit/rateLimit";
import { err, ok, type Result } from "@/kit/result";
import { canSave } from "@/kit/session";
import { currentUser } from "@/lib/auth/server";

// Turning alerts on or off for the phone in your hand. Owner only, like the Settings page it sits on.
const deviceSchema = z.strictObject({ endpoint: z.string().url().max(1000), p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) });
const limit = createLimiter({ max: 10, windowMs: 3_600_000 });

const who = async () => (process.env.NODE_ENV === "production" ? ((await currentUser())?.email ?? "") : "dev@local");

export async function turnOnAlerts(input: unknown): Promise<Result> {
  if (!(await canSave()) || !pushReady()) return err("Alerts are not set up yet. Ask your builder.");
  const parsed = deviceSchema.safeParse(input);
  const email = await who();
  if (!parsed.success || !email) return err("This phone could not be added. Try again.");
  await addDevice({ ...parsed.data, email });
  return ok(undefined);
}

export async function turnOffAlerts(endpoint: unknown): Promise<Result> {
  if (!(await canSave())) return err("Saving is not connected yet.");
  if (typeof endpoint !== "string" || endpoint.length > 1000) return err("Alerts could not be turned off. Try again.");
  await removeDevice(endpoint);
  return ok(undefined);
}

/** A real alert to your own devices, so you can see it works. A few a hour. */
export async function sendTestAlert(): Promise<Result<{ sent: number }>> {
  if (!(await canSave()) || !pushReady()) return err("Alerts are not set up yet. Ask your builder.");
  const email = await who();
  const wait = limit.hit(email || "anyone");
  if (!wait.allowed) return err(`Please wait ${waitWords(wait.retryAfterSeconds)} before another test.`);
  const sent = await sendAlert({ title: "Alerts are working", body: "You will see new bookings and receipts here.", url: "/", tag: "test" }, email);
  return sent > 0 ? ok({ sent }) : err("Nothing was sent. Turn alerts on for this phone first.");
}
