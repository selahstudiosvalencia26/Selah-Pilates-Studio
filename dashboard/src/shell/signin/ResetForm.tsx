"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { buttonClass } from "@/kit/Button";
import PasswordField from "@/shell/account/PasswordField";
import { firstProblem, passwordProblems, PASSWORD_MIN } from "@/shell/account/password";
import { resetPassword } from "./forgot";

// Choose a new password from the link in the email. One field, one button. When it works, you are signed in.
export default function ResetForm({ code }: { code: string }) {
  const [next, setNext] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const weak = next ? firstProblem(passwordProblems({ password: next })) : null;

  if (!code) {
    return (
      <div className="grid gap-4 text-center">
        <p className="text-sm text-text-soft">This link does not work. Ask for a new one on the sign-in page.</p>
        <Link href="/sign-in" className={buttonClass("primary", { block: true })}>
          Back to sign in
        </Link>
      </div>
    );
  }

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!next || weak) return;
    start(async () => {
      const r = await resetPassword({ code, password: next });
      if (!r.ok) return setProblem(r.message);
      window.location.assign("/preview");
    });
  };

  return (
    <form onSubmit={save} noValidate aria-label="Choose a new password" className="grid gap-4">
      <div>
        <PasswordField id="reset-new" label="New password" autoComplete="new-password" autoFocus value={next} onChange={(v) => (setNext(v), setProblem(null))} invalid={Boolean(weak)} describedBy="reset-note" />
        <p id="reset-note" role={weak ? "alert" : undefined} className={`mt-1.5 text-xs ${weak ? "text-danger" : "text-text-soft"}`}>
          {weak ?? `At least ${PASSWORD_MIN} characters. A short sentence works well.`}
        </p>
      </div>
      {problem && (
        <p role="alert" className="text-[13px] text-danger">
          {problem}{" "}
          <Link href="/sign-in" className="underline underline-offset-4">
            Ask for a new link
          </Link>
        </p>
      )}
      <button type="submit" disabled={pending || !next || Boolean(weak)} className={`${buttonClass("primary", { block: true })} min-h-12 text-[15px]`}>
        {pending ? "Saving..." : "Save password and sign in"}
      </button>
    </form>
  );
}
