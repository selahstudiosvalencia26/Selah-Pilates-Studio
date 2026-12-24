"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { buttonClass } from "@/kit/Button";
import { Field, Input } from "@/kit/Input";
import { firstProblem, passwordProblems, PASSWORD_MIN } from "@/shell/account/password";
import { resetPassword } from "./forgot";

// Choose a new password from the link in the email. One field, one button. When it works, you are signed in.
export default function ResetForm({ code }: { code: string }) {
  const [next, setNext] = useState("");
  const [show, setShow] = useState(false);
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
      <Field label="New password" hint={`At least ${PASSWORD_MIN} characters. A short sentence works well.`} error={weak}>
        {(p) => <Input {...p} type={show ? "text" : "password"} autoComplete="new-password" autoFocus value={next} onChange={(e) => (setNext(e.target.value), setProblem(null))} />}
      </Field>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-4 w-4 accent-accent" />
        Show what I type
      </label>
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
