// Plain words for the owner: what stops if a free plan fills up, and what to do. The numbers sit above; this says why they matter.
const ROWS = [
  {
    title: "Website host at 100% (Vercel)",
    happens: "Your website goes offline. Visitors see an error page and cannot book.",
    then: "Wait, because it comes back by itself when use drops (Vercel counts the last 30 days). Or upgrade to a paid plan. Tell Barth either way.",
  },
  {
    title: "Information space at 100% (Supabase)",
    happens: "New bookings, photos and changes cannot be saved. Pages may show errors.",
    then: "Free space by removing old payment pictures, or move to a paid plan.",
  },
  {
    title: "Emails at 100% (Gmail)",
    happens: "Emails to customers stop for the rest of the day. Bookings still arrive, but nobody is told.",
    then: "Sending starts again the next day. Check Bookings and message customers yourself.",
  },
  {
    title: "The domain runs out (if you buy one)",
    happens: "Your own web address stops working. The site is still there on its free Vercel address.",
    then: "Set the renewal date in the domain card above. Renew before that day.",
  },
];

export default function WhatHappens() {
  return (
    <div className="kit-fade grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4">
      <div>
        <h3 className="text-sm font-semibold">What happens at 100%</h3>
        <p className="text-[13px] text-text-soft">These plans are free, so each has a limit. When a bar reaches 100%, this is what happens. The Status button turns yellow at 70% to warn you early.</p>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {ROWS.map((r) => (
          <li key={r.title} className="grid content-start gap-0.5">
            <p className="text-[13px] font-medium">{r.title}</p>
            <p className="text-[13px] text-text-soft">{r.happens}</p>
            <p className="text-[13px] text-text-soft">What to do: {r.then}</p>
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-text-soft">Your data is never deleted when a limit fills. Things stop working for a while, then come back. Free plans do not make daily backups, so keep a copy of anything you cannot lose.</p>
    </div>
  );
}
