// Where to look when a free plan could be filling up, for the things this dashboard cannot count itself. Vercel does not share its
// usage numbers with an app on a free plan, so for the website the honest answer is a button to the page that has them. Plain rules,
// no screen, so they are tested alone.
// "match", "max" and "unit" let the live report be matched to a limit: any of the words in a service name, the limit as a number, and the unit it is in.
export type Limit = { name: string; vercel: string; limit: string; why: string; match: string[]; max: number; unit: "count" | "gb" | "hours" };
export type Place = { title: string; words: string; href: string; button: string; limits?: Limit[] };

// The free Vercel plan's monthly limits that matter for this site, as its Usage page shows them. Written by hand: Vercel does not hand these
// numbers to an app on a free plan, so the limits are fixed words and the current use is read on Vercel's own page.
export const VERCEL_LIMITS: Limit[] = [
  { name: "Photos resized", vercel: "Image Optimization, Transformations", limit: "5,000", why: "Fills first on a photo-heavy website. Each new photo or size counts once.", match: ["transformation"], max: 5000, unit: "count" },
  { name: "Page visits", vercel: "CDN Requests", limit: "1 million", why: "Every page, picture and file a visitor loads.", match: ["cdn request", "edge request"], max: 1_000_000, unit: "count" },
  { name: "Times the site ran", vercel: "Function Invocations", limit: "1 million", why: "Bookings, sign-ins and the open-times check.", match: ["function invocation"], max: 1_000_000, unit: "count" },
  { name: "Server working time", vercel: "Fluid Active CPU", limit: "4 hours", why: "Time spent building pages and handling bookings.", match: ["active cpu"], max: 4, unit: "hours" },
  { name: "Data from the server", vercel: "Fast Origin Transfer", limit: "10 GB", why: "Data the site pulls from its own server.", match: ["fast origin transfer"], max: 10, unit: "gb" },
];

/** The Supabase project's own address, from the public project address ("https://abcd1234.supabase.co"). */
export function supabasePage(projectUrl: string): string {
  const ref = /^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/i.exec(projectUrl.trim())?.[1];
  return ref ? `https://supabase.com/dashboard/project/${ref}` : "https://supabase.com/dashboard";
}

export function whereToCheck(projectUrl: string, via: "gmail" | "resend"): Place[] {
  return [
    {
      title: "Website and dashboard",
      words: "This is the one most likely to stop the website if a limit fills up. Open Usage and compare these, once a month:",
      href: "https://vercel.com/dashboard",
      button: "Open Vercel, then Usage",
      limits: VERCEL_LIMITS,
    },
    {
      title: "Information and photos",
      words: "The exact space used and the traffic. Open the project, then Reports.",
      href: supabasePage(projectUrl),
      button: "Open Supabase",
    },
    via === "resend"
      ? { title: "Emails", words: "Every email sent, and which ones failed.", href: "https://resend.com/emails", button: "Open Resend" }
      : { title: "Emails", words: "Gmail itself knows how many emails went out today. Check the Sent folder.", href: "https://mail.google.com/mail/u/0/#sent", button: "Open Gmail Sent" },
  ];
}
