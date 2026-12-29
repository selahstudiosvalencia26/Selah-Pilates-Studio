import webpush from "web-push";
import { databaseOn, readDocument, writeDocument } from "@/kit/database";

// Alerts to phones and computers that said yes. Each device keeps one "subscription" (an address the phone's own push service gives it);
// this file keeps them, and sends to them. Server only. Without the two keys in Vercel, nothing is offered and nothing is sent.
const DOC = "push-devices";
const MAX_DEVICES = 50; // a studio team is small; this stops the list from growing without end

export type Device = { endpoint: string; p256dh: string; auth: string; email: string; at: string };
export type Alert = { title: string; body: string; url: string; tag?: string };

export const publicKey = (): string => (process.env.VAPID_PUBLIC_KEY ?? "").trim();
const privateKey = (): string => (process.env.VAPID_PRIVATE_KEY ?? "").trim();
export const pushReady = (): boolean => databaseOn() && publicKey() !== "" && privateKey() !== "";

const clean = (raw: unknown): Device[] =>
  (Array.isArray(raw) ? raw : []).filter((d): d is Device => Boolean(d) && typeof d === "object" && typeof (d as Device).endpoint === "string" && typeof (d as Device).p256dh === "string" && typeof (d as Device).auth === "string" && typeof (d as Device).email === "string");

export async function readDevices(): Promise<Device[]> {
  if (!databaseOn()) return [];
  return clean(await readDocument(DOC).catch(() => []));
}

/** Add or replace this device. Only a push service address (https) is kept. */
export async function addDevice(d: Omit<Device, "at">): Promise<void> {
  if (!/^https:\/\//.test(d.endpoint) || d.endpoint.length > 1000) throw new Error("bad device");
  const rest = (await readDevices()).filter((x) => x.endpoint !== d.endpoint);
  await writeDocument(DOC, [{ ...d, at: new Date().toISOString() }, ...rest].slice(0, MAX_DEVICES));
}

export async function removeDevice(endpoint: string): Promise<void> {
  const all = await readDevices();
  const rest = all.filter((x) => x.endpoint !== endpoint);
  if (rest.length !== all.length) await writeDocument(DOC, rest);
}

/** Send to every device (or only one person's). A device that is gone for good is forgotten. Never throws, so a broken alert cannot undo a booking. */
export async function sendAlert(alert: Alert, only?: string): Promise<number> {
  if (!pushReady()) return 0;
  try {
    webpush.setVapidDetails(`mailto:${(process.env.VAPID_CONTACT ?? "alerts@example.com").trim()}`, publicKey(), privateKey());
    const devices = (await readDevices()).filter((d) => !only || d.email === only);
    const payload = JSON.stringify(alert);
    const gone: string[] = [];
    let sent = 0;
    await Promise.all(
      devices.map(async (d) => {
        try {
          await webpush.sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, payload, { TTL: 3600 });
          sent += 1;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) gone.push(d.endpoint);
        }
      }),
    );
    for (const endpoint of gone) await removeDevice(endpoint).catch(() => {});
    return sent;
  } catch (e) {
    console.error("push failed", e instanceof Error ? e.name : "unknown");
    return 0;
  }
}
