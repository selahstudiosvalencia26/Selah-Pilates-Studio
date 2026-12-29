"use client";

import { useState, useTransition } from "react";
import { buttonClass } from "@/kit/Button";
import Icon from "@/kit/Icon";
import type { EmailDetails } from "@/kit/emailSettings";
import { sendTestEmail } from "./actions";

// Set up once for the studio and used by every system's emails. These two are shown, not edited: alerts go to the studio's own email
// and customers see the studio's name, so there is nothing for the owner to get wrong. Under them, a real test, then each system's emails.
export default function EmailDetailsForm({ initial, suggestion, ready, last = null, children }: { initial: EmailDetails; suggestion?: string; ready: boolean; last?: { text: string; bad: boolean } | null; children?: React.ReactNode }) {
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [pending, start] = useTransition();
  const studio = initial.replyTo.trim() || suggestion || "";

  const test = () =>
    start(async () => {
      const r = await sendTestEmail();
      setMessage(r.ok ? { text: `Sent to ${r.data.to}. Check the inbox and spam.` } : { text: r.message, bad: true });
    });

  const row = "grid gap-1 rounded-xl bg-surface px-4 py-3";
  return (
    <div className="flex grow flex-col">
      <section aria-label="Your email" className="card grid gap-5 p-5">
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className={row}>
            <p className="text-xs text-text-soft">Your studio email</p>
            <p className="break-all text-sm font-medium">{studio || "Not set"}</p>
            <p className="text-xs text-text-soft">New booking and receipt alerts come here.</p>
          </div>
          <div className={row}>
            <p className="text-xs text-text-soft">Name customers see</p>
            <p className="text-sm font-medium">{initial.senderName}</p>
            <p className="text-xs text-text-soft">Shown as the sender in their inbox.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="grid gap-1">
            <p className="flex items-center gap-2 text-sm">
              <Icon name={ready ? "check" : "warning"} weight="medium" className={`h-4 w-4 shrink-0 ${ready ? "text-success" : "text-warning"}`} />
              {ready ? "Email is connected." : "Email is not connected yet."}
            </p>
            {last && (
              <p role="status" className={`pl-6 text-xs ${last.bad ? "text-danger" : "text-text-soft"}`}>
                {last.text}
              </p>
            )}
          </div>
          {ready && (
            <button type="button" className={buttonClass()} disabled={pending} onClick={test}>
              {pending ? "Sending" : "Send test email"}
            </button>
          )}
        </div>
        {message && (
          <p role="status" aria-live="polite" className={`text-sm ${message.bad ? "text-danger" : "text-text-soft"}`}>
            {message.text}
          </p>
        )}
        <p className="text-xs text-text-soft">These are set up for you. To change them, ask your builder.</p>
      </section>

      {/* The emails themselves, each with its switch. They save as soon as they are switched. */}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
