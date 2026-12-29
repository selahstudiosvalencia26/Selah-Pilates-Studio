import Link from "next/link";
import { HeroDrift } from "@/components/HeroDrift";
import { ScrollLine } from "@/components/ScrollLine";
import { CountUp } from "@/components/CountUp";
import { LinkButton } from "@/components/Button";
import { JsonLd } from "@/components/JsonLd";
import { HeroTitle } from "@/components/HeroTitle";
import { PhotoSlot } from "@/components/PhotoSlot";
import { Reveal } from "@/components/Reveal";
import { ScrollText } from "@/components/ScrollText";
import {
  BenefitsSection,
  ClassesSection,
  FaqSection,
  InstructorsSection,
  Kicker,
  LocationSection,
  wrap,
} from "@/components/sections";
import { classes } from "@/content/classes";
import { home } from "@/content/home";
import {
  BlogSection,
  FirstVisitSection,
  ReviewsSection,
  ThisWeekSection,
} from "@/components/home-extras";
import { STORY_PLACEHOLDER, written } from "@/content/placeholders";
import { pages } from "@/content/pages";
import { savedPhoto } from "@/content/photos";
import { bookHref } from "@/content/booking";
import { pageMeta } from "@/lib/seo";

const page = pages[0];

export const metadata = {
  ...pageMeta(page.title, page.description, page.href),
  title: {
    absolute: "Pilates in Valencia City, Bukidnon | Selah Pilates Studio",
  },
};

// The same questions and answers shown on the page, in the form answer engines read.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: home.faq.items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function Home() {
  const [lead, ...rest] = home.about.text;
  // With a photo behind it, the words turn light and a soft shade keeps them readable.
  const heroPhoto = Boolean(savedPhoto("home-hero") ?? home.heroImage.src);
  // Short facts under the buttons on phones, worked out from the real class list so they are never out of date.
  const prices = classes.flatMap((c) => c.pricePhp ?? []);
  const lengths = [...new Set(classes.flatMap((c) => c.durationMinutes ?? []))];
  const facts = [
    prices.length ? `From ₱${Math.min(...prices).toLocaleString("en-PH")}` : "",
    lengths.length === 1 ? `${lengths[0]} minutes` : "",
    "Valencia City",
  ].filter(Boolean);

  return (
    <>
      <HeroDrift />
      {/* Hero: full width on purpose (an exception to the page max width), the nav floats on top */}
      <div className="p-3 sm:p-5">
        <section className={`hero-intro relative flex h-[calc(100dvh-1.5rem)] min-h-[30rem] flex-col overflow-hidden rounded-panel sm:h-[calc(100dvh-2.5rem)] ${heroPhoto ? "bg-ink sm:bg-stone" : "bg-stone"}`}>
          {/* On phones the photo fills the top two thirds only: more of the room shows, and the words sit on plain navy. */}
          <div className={`absolute inset-0 overflow-hidden ${heroPhoto ? "max-sm:bottom-[34%]" : ""}`}>
          <PhotoSlot
            slot="home-hero"
            src={home.heroImage.src}
            alt={home.heroImage.alt}
            hint={home.heroImage.hint}
            hintSide="right"
            priority
            // Full screen. On an upright phone the wide photo is cropped at the sides, so it is drawn far wider than the screen.
            sizes="(orientation: portrait) 180vh, 100vw"
            // With no photo yet, the note sits at the top, clear of the words along the bottom.
            // On phones it stops just short of the shade, so no bright hairline shows where the two end.
            className="hero-photo absolute inset-0 max-sm:bottom-0.5 !rounded-none [&[role=img]]:items-start [&[role=img]]:pt-32"
          />
          {heroPhoto && (
            <div
              aria-hidden="true"
              data-hero-photo
              // Only the edges are shaded (behind the menu and behind the words), so the room itself stays bright.
              className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(27_42_53/0.55)_0%,rgb(27_42_53/0)_24%,rgb(27_42_53/0)_42%,rgb(27_42_53/0.65)_70%,rgb(27_42_53)_100%)] sm:bg-[linear-gradient(to_right,rgb(27_42_53/0.62),rgb(27_42_53/0.3)_38%,rgb(27_42_53/0)_62%),linear-gradient(to_bottom,rgb(27_42_53/0.5)_0%,rgb(27_42_53/0)_24%,rgb(27_42_53/0)_45%,rgb(27_42_53/0.45)_70%,rgb(27_42_53/0.8)_100%)]"
            />
          )}
          </div>
          <div
            data-drift="words"
            // Along the bottom, over the floor, out to the edges of the card and in line with the menu above.
            className="relative z-10 flex w-full flex-1 flex-col px-6 pb-6 pt-28 sm:px-gutter sm:pb-10"
          >
            <Reveal now className="mt-auto sm:my-auto">
              <HeroTitle text={home.hero.title} light={heroPhoto} />
              <p
                className={`intro-rise intro-d2 mt-2 max-w-xl text-pretty text-lg sm:mt-3 sm:text-xl ${heroPhoto ? "text-page/90" : "text-muted"}`}
              >
                {home.hero.text}
              </p>
              <div className="intro-rise intro-d3 mt-6 grid grid-cols-[1.5fr_1fr] gap-2 [&>a]:whitespace-nowrap [&>a]:max-sm:px-3 sm:mt-8 sm:flex">
                <LinkButton
                  href={bookHref}
                  variant={heroPhoto ? "light" : "dark"}
                  className="text-base sm:text-sm"
                >
                  {home.hero.cta}
                </LinkButton>
                {/* A second way in: look before booking. */}
                <Link
                  href="/class"
                  className={`inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-base backdrop-blur-md transition-colors duration-200 sm:px-6 sm:text-sm ${heroPhoto ? "border-page/30 bg-page/15 text-page hover:bg-page/25" : "border-ink/30 hover:bg-ink/5"}`}
                >
                  {home.secondCta}
                </Link>
              </div>
            </Reveal>

            <div className="mt-8 flex items-end justify-between gap-10">
              {facts.length > 0 ? (
                <ul
                  className={`intro-rise intro-d4 flex min-w-0 divide-x text-sm sm:text-base ${heroPhoto ? "divide-page/25 text-page/90" : "divide-ink/20"}`}
                >
                  {facts.map((fact) => (
                    <li key={fact} className="px-3 first:pl-0 last:pr-0 sm:px-6">
                      {fact}
                    </li>
                  ))}
                </ul>
              ) : (
                <span />
              )}
            <Reveal now className="intro-rise intro-d4 hidden shrink-0 lg:block">
              <div
                className={`w-72 rounded-panel border px-6 py-5 backdrop-blur-xl ${heroPhoto ? "border-page/25 bg-page/10 text-page" : "border-ink/15"}`}
              >
                <p
                  className={`text-base ${heroPhoto ? "text-page/85" : "text-muted"}`}
                >
                  {home.hero.pointsTitle}
                </p>
                <ol className="mt-3">
                  {home.hero.points.map((point, i) => (
                    <li
                      key={point}
                      className={`flex items-baseline border-t py-3 text-base last:pb-0 ${heroPhoto ? "border-page/25" : "border-ink/20"}`}
                    >
                      <span
                        className={`w-10 shrink-0 tabular-nums ${heroPhoto ? "text-page/80" : "text-muted"}`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {point}
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
            </div>
          </div>
        </section>
      </div>

      {/* Everything under the opening picture shares one line, drawn as the page scrolls. */}
      <ScrollLine>
        {/* About: one big sentence */}
        <section className="bg-page py-24 sm:py-32">
          <Reveal className={wrap}>
            <div className="mx-auto max-w-4xl text-center">
              <Kicker center>{home.about.kicker}</Kicker>
              <h2 className="sr-only">{home.about.title}</h2>
              <ScrollText
                lead={lead}
                rest={rest.join(" ")}
                className="mt-8 text-2xl leading-snug sm:text-3xl"
              />
              <p className="mt-6 text-base text-muted">
                {written(home.about.storyNote, STORY_PLACEHOLDER)}
              </p>
              {/* Numbers row: placeholders until real numbers are added in content/home.ts (about.stats) */}
              <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
                {(home.about.stats.length > 0
                  ? home.about.stats
                  : [0, 1, 2, 3].map(() => ({
                      value: "—",
                      label: home.about.statsEmptyLabel,
                    }))
                ).map((stat, i) => (
                  <div
                    key={`${stat.label}-${i}`}
                    className="flex flex-col-reverse justify-end"
                  >
                    <dt className="mx-auto mt-3 max-w-[10rem] text-base text-muted">
                      {stat.label}
                    </dt>
                    <dd className="font-serif text-4xl sm:text-5xl">
                      <CountUp value={stat.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </section>
        <ClassesSection />
        <ThisWeekSection />
        <BenefitsSection />
        <FirstVisitSection />
        <InstructorsSection />
        <ReviewsSection />
        <BlogSection />
        <FaqSection />
        <JsonLd data={faqJsonLd} />
        <LocationSection />
      </ScrollLine>
    </>
  );
}
