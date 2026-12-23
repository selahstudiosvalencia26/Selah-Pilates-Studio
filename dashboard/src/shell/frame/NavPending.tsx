"use client";

import { useLinkStatus } from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

// Instant feedback when a menu link is pressed. Next.js keeps the old page on screen until the next one is ready, so a slow
// page looked like the click did nothing. This closes that gap: the pressed link is current at once, and a short moment later the page
// panel turns white with a circle (no skeleton).
//
// Three parts that share one small bit of state:
//   <NavPendingProvider>   wraps the whole frame (menu AND page area), so both can reach the same state.
//   <PendingReporter />    goes inside each <Link> of the menu, the tabs and the account link, and says "I am waiting".
//   <NavPendingScope>      wraps the page content and draws the placeholder over it while anything is waiting.
// With the framework's own loading.tsx (which takes over once the new page has started to arrive) there is never a stretch
// with no sign of life.
// `target` is where the pressed link is going. The menu and the tabs show it as the current place at once (optimistic), so the
// highlight moves on the press, not when the page has arrived. If the move fails, it goes back with the real address.
type Pending = {
  pending: boolean;
  target: string | null;
  report: (id: string, pending: boolean, href?: string) => void;
};
const Context = createContext<Pending>({ pending: false, target: null, report: () => {} });

export function NavPendingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const waiting = useRef(new Map<string, string>());
  const [state, setState] = useState<{ pending: boolean; target: string | null }>({ pending: false, target: null });
  const report = useCallback((id: string, isPending: boolean, href = "") => {
    if (isPending) waiting.current.set(id, href);
    else waiting.current.delete(id);
    const last = [...waiting.current.values()].pop() ?? null;
    setState({ pending: waiting.current.size > 0, target: last || null });
  }, []);
  const value = useMemo(() => ({ ...state, report }), [state, report]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

// Wraps the page content. It only tells screen readers the page is busy; the white cover with the circle is <NavPendingCover />.
export function NavPendingScope({ children }: { children: React.ReactNode }) {
  const { pending } = useContext(Context);
  return <div aria-busy={pending || undefined}>{children}</div>;
}

// While a page loads: the whole page panel goes plain white with one small circle turning in the middle of what you can see. It waits a
// moment first, so a quick page never flashes it. The menu or tab you pressed is already shown as current (see useNavTarget).
// Goes inside the panel, which must be `relative`.
export function NavPendingCover() {
  const { pending } = useContext(Context);
  if (!pending) return null;
  return (
    <div aria-hidden className="pending-cover absolute inset-0 z-[10] rounded-2xl bg-card pt-[42dvh]">
      <span className="pending-spin sticky top-[42dvh] mx-auto block size-9 rounded-full border-[3px] border-border-strong border-t-accent" />
    </div>
  );
}

// Goes inside a <Link>. Tells the frame that this link is waiting for its page.
export function PendingReporter({ href }: { href: string }) {
  const { pending } = useLinkStatus();
  const { report } = useContext(Context);
  const id = useId();
  useEffect(() => {
    report(id, pending, href);
    return () => report(id, false);
  }, [pending, report, id, href]);
  return null;
}

/** The address a pressed link is heading to, or null when nothing is waiting. Use it in place of the current address to show the next place at once. */
export const useNavTarget = () => useContext(Context).target;
