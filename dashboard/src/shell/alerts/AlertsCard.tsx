"use client";

import { useEffect, useState, useTransition } from "react";
import { buttonClass } from "@/kit/Button";
import { turnOffAlerts, turnOnAlerts, sendTestAlert } from "./actions";

// Phone alerts: install the dashboard on the home screen, then turn alerts on for that phone. The steps are written for the two kinds of
// phone, and the one in your hand is shown first. An iPhone only allows alerts from the installed app, so it must be installed first.
type Kind = "android" | "iphone";
type Install = { prompt: () => Promise<unknown> };

// "video" opens a YouTube search sorted by newest, so the person always lands on the latest how-to for their phone.
const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=CAI%253D`;

const STEPS: Record<Kind, { title: string; steps: string[]; note: string; video: string }> = {
  android: {
    title: "Android",
    steps: ["Open this page in Chrome.", "Tap the menu (three dots, top right).", "Tap Install app (or Add to Home screen).", "Tap Install.", "Open the app from your home screen, then come back here and turn alerts on."],
    note: "If you see an Install button below, you can tap that instead.",
    video: yt("how to install a website as an app on android chrome"),
  },
  iphone: {
    title: "iPhone",
    steps: ["Open this page in Safari (not Chrome).", "Tap the Share button (the square with an arrow, at the bottom).", "Scroll down and tap Add to Home Screen.", "Tap Add.", "Open the app from your home screen, then come back here and turn alerts on."],
    note: "Needs iOS 16.4 or newer. iPhones only send alerts to the installed app.",
    video: yt("how to add a website to the home screen on iphone safari"),
  },
};

const toKey = (b64: string) => {
  const raw = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

export default function AlertsCard({ publicKey }: { publicKey: string }) {
  const [kind, setKind] = useState<Kind>("android");
  const [installed, setInstalled] = useState(false);
  const [canPush, setCanPush] = useState(false);
  const [on, setOn] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [install, setInstall] = useState<Install | null>(null);
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    const ua = navigator.userAgent;
    setKind(/iPhone|iPad|iPod/.test(ua) ? "iphone" : "android");
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    const ok = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    setCanPush(ok);
    setBlocked(ok && Notification.permission === "denied");
    if (ok) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((r) => r.pushManager.getSubscription())
        .then((s) => setOn(s !== null))
        .catch(() => {});
    }
    const before = (e: Event) => (e.preventDefault(), setInstall(e as unknown as Install));
    window.addEventListener("beforeinstallprompt", before);
    return () => window.removeEventListener("beforeinstallprompt", before);
  }, []);

  const turnOn = () =>
    start(async () => {
      setNote(null);
      try {
        const asked = await Notification.requestPermission();
        if (asked !== "granted") {
          setBlocked(asked === "denied");
          return setNote({ text: "Alerts were not allowed. Allow them in your phone's settings for this app, then try again.", bad: true });
        }
        const reg = await navigator.serviceWorker.ready;
        const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(publicKey) }));
        const json = sub.toJSON();
        const r = await turnOnAlerts({ endpoint: sub.endpoint, p256dh: json.keys?.p256dh, auth: json.keys?.auth });
        if (!r.ok) return setNote({ text: r.message, bad: true });
        setOn(true);
        setNote({ text: "Alerts are on for this phone." });
      } catch {
        setNote({ text: "Could not turn alerts on. Try again.", bad: true });
      }
    });

  const turnOff = () =>
    start(async () => {
      setNote(null);
      try {
        const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if (sub) {
          await turnOffAlerts(sub.endpoint);
          await sub.unsubscribe();
        }
        setOn(false);
        setNote({ text: "Alerts are off for this phone." });
      } catch {
        setNote({ text: "Could not turn alerts off. Try again.", bad: true });
      }
    });

  const test = () =>
    start(async () => {
      const r = await sendTestAlert();
      setNote(r.ok ? { text: "Sent. It should pop up in a moment." } : { text: r.message, bad: true });
    });

  const mustInstall = kind === "iphone" && !installed;
  const steps = STEPS[kind];

  return (
    <div className="grid gap-4">
      <section aria-label="Install the app" className="card grid gap-3 p-5">
        <div>
          <h2 className="text-sm font-semibold">{installed ? "The app is installed" : "Step 1: put it on your home screen"}</h2>
          <p className="text-[13px] text-text-soft">{installed ? "You opened it from the home screen. Now turn on alerts below." : "It opens like an app, with no browser bars."}</p>
        </div>
        {!installed && (
          <>
            <div className="grid gap-2">
              <div role="tablist" aria-label="Your phone" className="flex gap-2">
                {(["android", "iphone"] as Kind[]).map((k) => (
                  <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`${buttonClass(kind === k ? "primary" : "secondary")} flex-1 justify-center sm:flex-none`}>
                    {STEPS[k].title}
                  </button>
                ))}
              </div>
              <ol className="grid list-decimal gap-1.5 pl-5 text-[13px] text-text-soft">
                {steps.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p className="text-xs text-text-soft">{steps.note}</p>
              <a href={steps.video} target="_blank" rel="noopener noreferrer" className={`${buttonClass("secondary")} justify-center`}>
                Watch a video for {steps.title}
              </a>
            </div>
            {install && kind === "android" && (
              <div>
                <button type="button" className={buttonClass("primary")} onClick={() => void install.prompt()}>
                  Install app
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section aria-label="Alerts" className="card grid gap-3 p-5">
        <div>
          <h2 className="text-sm font-semibold">Step 2: alerts on this phone</h2>
          <p className="text-[13px] text-text-soft">Get a pop-up when someone books or sends a receipt, even when the dashboard is closed.</p>
        </div>
        {!canPush ? (
          <p className="text-[13px] text-text-soft">{mustInstall ? "Install the app first (Step 1 above), then open it from your home screen." : "This browser cannot show alerts. Try Chrome on Android, or the installed app on iPhone."}</p>
        ) : mustInstall ? (
          <p role="status" className="text-[13px] text-warning">
            Install the app first (Step 1 above), then open it from your home screen to turn alerts on.
          </p>
        ) : blocked ? (
          <p role="status" className="text-[13px] text-danger">
            Alerts are blocked for this app. Allow them in your phone&apos;s settings, then come back.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {on ? (
              <>
                <button type="button" className={buttonClass()} disabled={pending} onClick={test}>
                  Send a test alert
                </button>
                <button type="button" className={buttonClass("quiet")} disabled={pending} onClick={turnOff}>
                  Turn off
                </button>
              </>
            ) : (
              <button type="button" className={buttonClass("primary")} disabled={pending} onClick={turnOn}>
                {pending ? "Turning on" : "Turn on alerts"}
              </button>
            )}
          </div>
        )}
        {note && (
          <p role="status" className={`text-[13px] ${note.bad ? "text-danger" : "text-text-soft"}`}>
            {note.text}
          </p>
        )}
      </section>
    </div>
  );
}
