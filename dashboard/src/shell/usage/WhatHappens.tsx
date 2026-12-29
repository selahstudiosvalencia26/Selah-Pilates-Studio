// Plain words for the owner: what stops if a free plan fills up, and what to do. Kept short on purpose.
const ROWS = [
  { title: "Website host (Vercel)", words: "The website goes offline until use drops. Wait, or move to a paid plan, and tell Barth." },
  { title: "Information space (Supabase)", words: "Bookings and changes cannot be saved. Remove old payment pictures, or move to a paid plan." },
  { title: "Emails (Gmail)", words: "Customer emails stop until tomorrow. Bookings still arrive, so message customers yourself." },
  { title: "Domain (if you buy one)", words: "Your own address stops working. Renew before the date in the domain card." },
];

export default function WhatHappens() {
  return (
    <div className="kit-fade grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4">
      <div>
        <h3 className="text-sm font-semibold">What happens at 100%</h3>
        <p className="text-[13px] text-text-soft">Nothing is deleted. Things pause, then come back. Free plans have no backups.</p>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-2">
        {ROWS.map((r) => (
          <li key={r.title} className="grid content-start gap-0.5">
            <p className="text-[13px] font-medium">{r.title}</p>
            <p className="text-[13px] text-text-soft">{r.words}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
