"use client";

import { useState, useTransition } from "react";
import { buttonClass } from "@/kit/Button";
import { signOut } from "@/shell/signin/actions";
import { changeOwnPassword } from "./ownPassword";
import PasswordField from "./PasswordField";
import { firstProblem, passwordProblems, PASSWORD_MIN } from "./password";

// Choose a new password. `first` is the first sign-in: no current password is asked, it moves on to the dashboard when done, and a
// Sign out button sits beside Save, so a person who landed here by mistake can leave. Each box has its own eye to show what was typed.
export default function OwnPasswordForm({ first = false }: { first?: boolean }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const [pending, start] = useTransition();
  const [leaving, leave] = useTransition();
  const problem = next ? firstProblem(passwordProblems({ password: next })) : null;
  const ready = next !== "" && !problem && (first || current !== "");

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    start(async () => {
      const r = await changeOwnPassword({ current, next });
      if (!r.ok) return setNote({ text: r.message, bad: true });
      if (first) return window.location.assign("/preview");
      setCurrent("");
      setNext("");
      setNote({ text: "Password changed.", bad: false });
    });
  };

  return (
    <form onSubmit={save} noValidate aria-label="Change password" className="grid gap-4">
      {!first && <PasswordField id="own-current" label="Current password" autoComplete="current-password" value={current} onChange={(v) => (setCurrent(v), setNote(null))} />}
      <div>
        <PasswordField id="own-new" label="New password" autoComplete="new-password" autoFocus={first} value={next} onChange={(v) => (setNext(v), setNote(null))} invalid={Boolean(problem)} describedBy="own-new-note" />
        <p id="own-new-note" role={problem ? "alert" : undefined} className={`mt-1.5 text-xs ${problem ? "text-danger" : "text-text-soft"}`}>
          {problem ?? `At least ${PASSWORD_MIN} characters. A short sentence works well.`}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={!ready || pending || leaving} className={buttonClass("primary")}>
          {pending ? "Saving" : "Save password"}
        </button>
        {first && (
          <button type="button" disabled={pending || leaving} onClick={() => leave(() => signOut())} className={buttonClass()}>
            {leaving ? "Signing out" : "Sign out"}
          </button>
        )}
        {note && (
          <p role="status" className={`text-sm ${note.bad ? "text-danger" : "text-text-soft"}`}>
            {note.text}
          </p>
        )}
      </div>
    </form>
  );
}
