import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { PhotoSlot } from "@/components/PhotoSlot";
import { savedPhoto } from "@/content/photos";
import { site } from "@/content/site";
import { bookClassHref } from "@/content/booking";
import type { Class } from "@/content/classes";

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

// In the swipeable row, each card is about a third of the width.
const row = "w-[82%] shrink-0 snap-start sm:w-[calc((100%-3rem)/3)]";

// Class card: the photo is the card, with the facts laid over it. On hover or keyboard focus the photo draws closer.
export function ClassCard({
  item,
  grid = false,
}: {
  item: Class;
  grid?: boolean;
}) {
  const meta = [
    item.level,
    item.durationMinutes !== null ? `${item.durationMinutes} min` : null,
    item.focus,
  ].filter(Boolean);
  // Light words need a photo behind them. Without one the card stays pale and the words stay dark.
  const photo = Boolean(savedPhoto(`class-${item.slug}`) ?? item.image);
  return (
    <li className={`group relative isolate aspect-[4/5] overflow-hidden rounded-panel bg-sand ${grid ? "" : row}`}>
      <PhotoSlot
        slot={`class-${item.slug}`}
        sizes="(min-width: 640px) 55vw, 150vw"
        src={item.image}
        alt={item.image ? item.name : ""}
        hint={
          item.group === "Private reformer session"
            ? `A ${item.name} session on the reformer.`
            : `People on their mats in the ${item.name} class.`
        }
        className="absolute inset-0 transition-[scale] duration-700 ease-[var(--ease-out)] group-hover:scale-[1.05] group-focus-within:scale-[1.05] motion-reduce:transition-none [&[role=img]]:items-start [&[role=img]]:pt-20"
      />
      {photo && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(27_42_53/0.25)_0%,rgb(27_42_53/0)_22%,rgb(27_42_53/0)_45%,rgb(27_42_53/0.88)_100%)]"
        />
      )}
      <div className={`absolute inset-0 flex flex-col justify-between p-5 sm:p-6 ${photo ? "text-page" : "text-ink"}`}>
        <p className="flex flex-wrap gap-2 text-sm">
          {meta.map((m) => (
            <span key={m} className={`rounded-full border px-3 py-1 backdrop-blur-md ${photo ? "border-page/30 bg-ink/25" : "border-ink/15 bg-page/60"}`}>
              {m}
            </span>
          ))}
        </p>
        <div>
          <h3 className="font-serif text-3xl leading-tight sm:text-4xl">{item.name}</h3>
          {item.summary && (
            <p className={`mt-2 line-clamp-2 text-base ${photo ? "text-page/85" : "text-muted"}`}>{item.summary}</p>
          )}
          <div className={`mt-4 flex items-center justify-between gap-3 border-t pt-4 ${photo ? "border-page/25" : "border-ink/15"}`}>
            <p className="text-lg">{item.pricePhp !== null ? peso.format(item.pricePhp) : ""}</p>
            <BookLink name={item.name} light={photo} />
          </div>
        </div>
      </div>
    </li>
  );
}

// Shown while the real class list is missing, so the layout is visible without inventing classes.
export function ClassCardPlaceholder({ grid = false }: { grid?: boolean }) {
  return (
    <li className={`rounded-panel ${grid ? "" : row}`}>
      <PhotoSlot src={null} alt="" className="aspect-[4/5] w-full" />
      <div className="px-2 pb-2 pt-4">
        <p className="text-sm text-muted">Level and length to come</p>
        <h3 className="mt-3 text-xl font-medium text-muted">Class to come</h3>
      </div>
    </li>
  );
}

// "Book" link on a class card: the outside booking link if there is one, otherwise our own Book page (or Contact when that is off).
function BookLink({ name, light }: { name: string; light: boolean }) {
  // The link stretches over the whole card, so the whole card is clickable.
  const cls = `inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-base transition-[gap] duration-200 after:absolute after:inset-0 after:content-[''] group-hover:gap-3 motion-reduce:transition-none ${light ? "bg-page text-ink" : "bg-ink text-page"}`;
  if (site.bookingUrl) {
    return (
      <a
        href={site.bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Book ${name} (opens our booking page in a new tab)`}
        className={cls}
      >
        Book
        <ArrowUpRight aria-hidden="true" size={16} />
      </a>
    );
  }
  return (
    <Link href={bookClassHref(name)} aria-label={`Book ${name}`} className={cls}>
      Book
      <ArrowUpRight aria-hidden="true" size={16} />
    </Link>
  );
}
