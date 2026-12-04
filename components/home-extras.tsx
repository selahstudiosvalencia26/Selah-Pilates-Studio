import Link from "next/link";
import { PostCard } from "@/components/BlogCards";
import { NextClasses } from "@/components/NextClasses";
import { Reveal } from "@/components/Reveal";
import { Sketch } from "@/components/Sketch";
import { h2, Kicker, wrap } from "@/components/sections";
import { bookHref } from "@/content/booking";
import { PLACEHOLDERS } from "@/content/placeholders";
import { posts } from "@/content/blog";
import { home } from "@/content/home";
import { reviews } from "@/content/reviews";

// This week: only when the website takes bookings itself.
export function ThisWeekSection() {
  if (bookHref !== "/book") return null;
  return (
    <section className="bg-page pb-24 sm:pb-32">
      <Reveal className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Kicker>This week</Kicker>
            <h2 className={`mt-4 ${h2}`}>{home.week.title}</h2>
            <p className="mt-3 max-w-sm text-muted">{home.week.text}</p>
          </div>
          <Link
            href="/class"
            className="inline-flex min-h-11 items-center text-base underline underline-offset-4"
          >
            See the full schedule
          </Link>
        </div>
        <NextClasses />
      </Reveal>
    </section>
  );
}

// One drawing for each step: a calendar to pick a time, a ticket for the slot, a water bottle to bring.
const STEP_DRAWINGS = [
  ["M34 22H86V74H34Z", "M34 36H86", "M47 15V28", "M73 15V28", "M62 50H74V62H62Z"],
  ["M26 28H94V39a7 7 0 0 0 0 14V64H26V53a7 7 0 0 0 0-14Z", "M49 46l8 8l15-16"],
  ["M52 14H68V24H52Z", "M52 24L45 36V73a5 5 0 0 0 5 5H70a5 5 0 0 0 5-5V36L68 24", "M45 48H75", "M45 62H75"],
];

export function FirstVisitSection() {
  return (
    <section className="bg-page pb-24 sm:pb-32">
      <Reveal className={wrap}>
        <Kicker>New here?</Kicker>
        <h2 className={`mt-4 ${h2}`}>{home.first.title}</h2>
        {/* The same hover as the next classes cards: navy spreads from the number, the drawing redraws, the others step back. */}
        <ol className="mt-10 grid gap-4 md:grid-cols-3 [&:has(li:hover)>li:not(:hover)]:opacity-75">
          {home.first.steps.map((step, i) => (
            <li
              key={step.title}
              className="group relative isolate overflow-hidden rounded-panel bg-sand p-7 transition-[color,translate,box-shadow,opacity] duration-600 ease-[var(--ease-out)] hover:-translate-y-1 hover:text-page hover:shadow-[0_18px_40px_rgb(27_42_53/0.18)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-ink [clip-path:circle(0_at_3rem_3rem)] transition-[clip-path] duration-900 ease-[var(--ease-out)] group-hover:[clip-path:circle(150%_at_3rem_3rem)] motion-reduce:transition-none"
              />
              <Sketch
                paths={STEP_DRAWINGS[i % STEP_DRAWINGS.length]}
                className="absolute right-4 top-4 -z-10 w-28 [stroke-opacity:0.18] transition-[stroke-opacity] duration-600 group-hover:[stroke-opacity:0.4] motion-reduce:transition-none"
              />
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-ink text-page transition-[background-color,color] duration-600 group-hover:bg-page group-hover:text-ink motion-reduce:transition-none">
                {i + 1}
              </span>
              <h3 className="mt-8 font-serif text-3xl leading-tight transition-[translate] duration-600 ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transition-none">
                {step.title}
              </h3>
              <p className="mt-2 text-muted transition-[color,translate] delay-75 duration-600 ease-[var(--ease-out)] group-hover:translate-x-1 group-hover:text-page/80 motion-reduce:transition-none">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

// What clients say. With no reviews yet, the live site shows nothing at all; while building, empty marked frames hold the place.
export function ReviewsSection() {
  const list = reviews();
  if (list.length === 0 && !PLACEHOLDERS) return null;
  return (
    <section className="bg-page pb-24 sm:pb-32">
      <Reveal className={wrap}>
        <div className="text-center">
          <Kicker center>Reviews</Kicker>
          <h2 className={`mt-4 ${h2}`}>{home.reviewsTitle}</h2>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {list.length > 0
            ? list.map((r) => (
                <li
                  key={r.slug}
                  className="flex flex-col rounded-3xl bg-sand p-7"
                >
                  <blockquote className="break-words text-lg leading-relaxed">
                    {r.review}
                  </blockquote>
                  <p className="mt-auto pt-5 text-base text-muted">{r.name}</p>
                </li>
              ))
            : [1, 2, 3].map((n) => (
                <li
                  key={n}
                  className="rounded-3xl border border-dashed border-line p-7 text-muted"
                >
                  <p>
                    Placeholder: a real review from a client goes here, with
                    their permission.
                  </p>
                  <p className="mt-4 text-base">Client name</p>
                </li>
              ))}
        </ul>
      </Reveal>
    </section>
  );
}

// The three newest blog posts. Hidden while there are none, so the home page never shows an empty frame to a visitor.
export function BlogSection() {
  const latest = posts().slice(0, 3);
  if (latest.length === 0) return null;
  return (
    <section className="bg-page pb-24 sm:pb-32">
      <Reveal className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Kicker>Blog</Kicker>
            <h2 className={`mt-4 ${h2}`}>{home.blogTitle}</h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center text-base underline underline-offset-4"
          >
            See all posts
          </Link>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((post, i) => (
            <li key={post.slug}>
              <PostCard post={post} shade={i % 2 ? "bg-stone" : "bg-sand"} />
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
