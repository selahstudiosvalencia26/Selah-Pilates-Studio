// Counting and wording for "What can run out". No server code, so the screen can use it too.
// The limits are those of the free plans (Gmail's sending limit; resend.com account quotas; supabase.com pricing). Days are UTC.
export const EMAIL_LIMITS = { gmail: { day: 500, month: 15000 }, resend: { day: 100, month: 3000 } };
export const SPACE_LIMITS = { database: 500 * 1024 * 1024, files: 1024 * 1024 * 1024 };

export type EmailCount = { ok: true; today: number; month: number; via: "gmail" | "resend" } | { ok: false; why: "off" };
// "parts" says what the database space is used by; it is missing until db/006_usage_detail.sql has been run.
export type SpaceParts = { receipts: number; receiptCount: number; documents: number; bookings: number };
export type Space = { ok: true; database: number; files: number; parts?: SpaceParts } | { ok: false; why: "off" | "missing" };

export type Part = { label: string; bytes: number };

/** What the database space is used by, biggest first, in plain words. The part nobody can remove is named as such. */
export function spaceParts(s: Space): Part[] {
  if (!s.ok || !s.parts) return [];
  const { receipts, receiptCount, documents, bookings } = s.parts;
  const parts: Part[] = [
    { label: `Payment screenshots (${receiptCount})`, bytes: receipts },
    { label: "Saved settings and website words", bytes: Math.max(0, documents - receipts) },
    { label: "Bookings", bytes: bookings },
    { label: "Supabase itself (cannot be removed)", bytes: Math.max(0, s.database - documents - bookings) },
  ];
  return parts.sort((a, b) => b.bytes - a.bytes);
}

/** A plain warning when today's emails are close to the day's limit. */
export function emailWarning(e: EmailCount): string | null {
  if (!e.ok) return null;
  const day = EMAIL_LIMITS[e.via].day;
  if (e.today / day < FULL_WARNING) return null;
  return `Getting close: ${e.today} of ${day} sent today. Over the limit, emails stop until tomorrow.`;
}

// From this share of the free limit, the Systems page says space is getting full. Receipt screenshots and photos fill it, not bookings.
export const FULL_WARNING = 0.7;

/** A plain warning when the database or the photos are 70% full, otherwise nothing. */
export function spaceWarning(s: Space): string | null {
  if (!s.ok) return null;
  const parts = [
    { name: "Information", share: s.database / SPACE_LIMITS.database },
    { name: "Photos", share: s.files / SPACE_LIMITS.files },
  ].filter((p) => p.share >= FULL_WARNING);
  if (parts.length === 0) return null;
  const names = parts.map((p) => `${p.name.toLowerCase()} (${Math.round(Math.min(1, p.share) * 100)}% full)`).join(" and ");
  return `Getting full: ${names}. Tell your builder soon, before it reaches the limit.`;
}

export type Left = { label: string; words: string; used: number };

/** What is left, in plain words, for the little status card: emails today, and room for information and photos. Only what is known. */
export function leftRows(emails: EmailCount, space: Space): Left[] {
  const rows: Left[] = [];
  if (emails.ok) {
    const day = EMAIL_LIMITS[emails.via].day;
    rows.push({ label: "Emails left today", words: `${Math.max(0, day - emails.today)} of ${day}`, used: emails.today / day });
  }
  if (space.ok) {
    const left = (limit: number, used: number) => `${megabytes(Math.max(0, limit - used))} of ${megabytes(limit)}`;
    rows.push({ label: "Information space left", words: left(SPACE_LIMITS.database, space.database), used: space.database / SPACE_LIMITS.database });
    rows.push({ label: "Photo space left", words: left(SPACE_LIMITS.files, space.files), used: space.files / SPACE_LIMITS.files });
  }
  return rows;
}

export function countDays(days: Record<string, number>, now: Date): { today: number; month: number } {
  const day = now.toISOString().slice(0, 10);
  const month = Object.entries(days).reduce((n, [d, c]) => (d.slice(0, 7) === day.slice(0, 7) ? n + c : n), 0);
  return { today: days[day] ?? 0, month };
}

export const megabytes = (bytes: number): string => {
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${+(mb / 1024).toFixed(1)} GB` : `${mb > 0 && mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
};
