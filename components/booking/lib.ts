// Shared pieces of the booking flow: the shapes of what the studio's dashboard sends, dates in the studio's own time, and the small
// memory kept on a returning customer's phone.
export type Slot = {
  key: string;
  title: string;
  instructor: string;
  startsAt: string;
  endsAt: string;
  spotsLeft: number;
  price: number | null; // centavos
  started?: boolean; // today, already begun: shown, never offered
};
export type Deposit = { amount: number; percent: number | null; hours: number } | null;
export type Pay = {
  amount: number;
  payBy: string | null;
  accounts: { label: string; name: string; number: string; qr: string }[];
  id?: string; // for attaching the receipt
  code?: string;
};
// `pending` is a booking shown before the studio has answered. It is replaced by the real answer, or taken back if the studio says no.
export type Sent = { slot: Slot; spots: number; pay: Pay | null; ref?: string; pending?: boolean };

export const WEEKS = 3; // this week and the next two, each Monday to Sunday
export const ZONE = "Asia/Manila";

export const peso = (centavos: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: centavos % 100 ? 2 : 0,
  }).format(centavos / 100);
export const fmt = (options: Intl.DateTimeFormatOptions, iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: ZONE, ...options }).format(new Date(iso));
export const dayOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date(iso));
export const clock = (iso: string) => fmt({ hour: "numeric", minute: "2-digit" }, iso);
export const longDay = (iso: string) => fmt({ weekday: "long", month: "long", day: "numeric" }, iso);
export const minutesOf = (s: Slot) => Math.round((Date.parse(s.endsAt) - Date.parse(s.startsAt)) / 60_000);
export const todayHere = () => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date());
// Today and the Monday that starts this week. A day is read at noon (04:00 UTC), so no clock change can move it.
export const thisWeek = () => {
  const today = todayHere();
  const noon = Date.parse(`${today}T04:00:00Z`);
  const sinceMonday = (new Date(noon).getUTCDay() + 6) % 7;
  return { today, monday: noon - sinceMonday * 86_400_000, sinceMonday };
};

// One soft movement for things that appear.
export const enter = "transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none";
export const field =
  "mt-2 block min-h-14 w-full rounded-2xl bg-page px-5 text-lg outline-none transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-ink";

export type Values = { customerName: string; phone: string; email: string; spots: string; notes: string; website: string };
export const empty: Values = { customerName: "", phone: "", email: "", spots: "1", notes: "", website: "" };

// A returning customer's details are kept on their own device only, so next time booking is one tap. Storage can be blocked
// (private window), so every use is wrapped and the form works without it.
const REMEMBER = "selah-booker";
export type Booker = { customerName: string; phone: string; email: string };
export const recall = (): Booker | null => {
  try {
    const v = JSON.parse(localStorage.getItem(REMEMBER) ?? "null");
    return v?.customerName && v?.phone ? { customerName: v.customerName, phone: v.phone, email: v.email ?? "" } : null;
  } catch {
    return null;
  }
};
export const remember = (b: Booker | null) => {
  try {
    if (b) localStorage.setItem(REMEMBER, JSON.stringify(b));
    else localStorage.removeItem(REMEMBER);
  } catch {
    /* not available: nothing to remember */
  }
};
