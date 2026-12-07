"use client";

import { CaretRight, FacebookLogo, InstagramLogo } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { askHref, bookHref } from "@/content/booking";
import { pages } from "@/content/pages";
import { LinkButton } from "@/components/Button";
import { NavLinks } from "@/components/NavLinks";
import { useNavScroll } from "@/components/useNavScroll";

// A floating bar, centered and fixed at the top.
export function Navigation() {
  const pathname = usePathname();
  // Already on the classes: the button asks for a booking rather than reloading the same page.
  const book = pathname.startsWith("/class") ? askHref : bookHref;
  const [open, setOpen] = useState(false);
  // Only the first load of the home page plays the intro. Later page changes show the bar at once.
  const [intro] = useState(pathname === "/");

  // At the top the bar is wide, and see-through when a photo is behind it. Once scrolled it draws in to a small frosted pill,
  // slips away while reading downwards and returns on the way back up.
  const { atTop, away, overPhoto } = useNavScroll(pathname);
  // Only see-through when there really is a photo behind it, or the white words would not be readable.
  const clear = atTop && overPhoto && !open;
  const small = !atTop && !open;
  const hidden = away && !open;
  // One slow, soft movement for every part of the bar, so the shape, colours and logo arrive together.
  const glideTime = "duration-[1100ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  const rise = `transition-[opacity,translate] duration-250 ease-[var(--ease-out)] motion-reduce:transition-none ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`;

  return (
    <>
      <header
        // Reached with the keyboard while hidden, it comes back into view.
        className={`fixed inset-x-0 top-5 z-50 flex flex-col items-center px-gutter transition-[translate,opacity] focus-within:translate-y-0 focus-within:opacity-100 max-sm:px-6 sm:top-9 ${glideTime} ${hidden ? "-translate-y-[calc(100%+3rem)] opacity-0" : small ? "sm:-translate-y-3" : ""} ${intro ? "intro-nav" : ""}`}
      >
        <div
          className={`flex w-full items-center justify-between gap-3 rounded-full py-1.5 pl-5 pr-1.5 transition-[max-width,padding,background-color,box-shadow,color,backdrop-filter] sm:pl-7 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 ${glideTime} ${small ? "lg:max-w-[58rem] lg:py-1.5 lg:pl-7 lg:pr-2" : clear ? "sm:px-5 lg:max-w-full lg:px-5 lg:py-2" : "lg:max-w-[85rem] lg:py-2 lg:pl-8 lg:pr-2"} ${clear ? "bg-page/0 text-page shadow-[0_8px_30px_rgb(27_42_53/0),0_0_0_1px_rgb(188_211_226/0)]" : small ? "bg-page/80 text-ink shadow-[0_14px_40px_rgb(27_42_53/0.16),0_0_0_1px_var(--color-line)] backdrop-blur-xl" : "bg-page text-ink shadow-[0_10px_34px_rgb(27_42_53/0.12),0_0_0_1px_var(--color-line)]"}`}
        >
          <Link
            href="/"
            onClick={() => setOpen(false)}
            aria-label={site.name}
            className={`inline-flex min-h-11 flex-col items-center justify-center whitespace-nowrap leading-none transition-[padding] lg:justify-self-start ${glideTime} ${small ? "pb-0.5 pt-1.5" : "pb-1 pt-2.5"}`}
          >
            {/* A hair of outline gives the thin handwriting the same weight as on the slogan. */}
            <span className={`font-script leading-[1.05] [-webkit-text-stroke:0.45px_currentColor] text-[1.7rem] transition-[scale] lg:text-[1.9rem] ${glideTime} ${small ? "lg:scale-[0.92]" : ""}`}>
              {site.name.split(" ")[0]}
            </span>
            {/* The second line folds away in the small bar. */}
            <span className={`overflow-hidden pl-[0.4em] font-sans text-[0.6rem] font-medium uppercase tracking-[0.4em] transition-[max-height,margin,opacity] ${glideTime} ${small ? "max-h-0 opacity-0" : "mt-0.5 max-h-5 opacity-85"}`}>
              {site.name.split(" ").slice(1).join(" ")}
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <NavLinks light={clear} />
          </nav>

          <div className="hidden lg:block lg:justify-self-end">
            <LinkButton
              href={book}
              variant={clear ? "light" : "dark"}
              className="min-h-11 px-6 text-base transition-[transform,opacity,background-color,color]! duration-700!"
            >
              Book a session
            </LinkButton>
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className={`inline-flex h-11 items-center gap-3 rounded-full border pl-5 pr-4 text-base transition-[transform,background-color,color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 lg:hidden ${clear ? "border-transparent bg-sand text-ink max-sm:border-page/40 max-sm:bg-page/15 max-sm:text-page" : "border-transparent bg-sand text-ink"}`}
          >
            {/* The two words sit on top of each other and slide past, so the button never changes width. */}
            <span className="relative grid overflow-hidden text-left">
              <span
                aria-hidden={open}
                className={`col-start-1 row-start-1 transition-[translate,opacity] duration-300 motion-reduce:transition-none ${open ? "-translate-y-full opacity-0" : ""}`}
              >
                Menu
              </span>
              <span
                aria-hidden={!open}
                className={`col-start-1 row-start-1 transition-[translate,opacity] duration-300 motion-reduce:transition-none ${open ? "" : "translate-y-full opacity-0"}`}
              >
                Close
              </span>
            </span>
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-[1.5px] w-5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${open ? "top-[5px] rotate-45" : "top-[1px]"}`}
              />
              <span
                className={`absolute left-0 h-[1.5px] w-5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${open ? "top-[5px] -rotate-45" : "top-[9px]"}`}
              />
            </span>
          </button>
        </div>
      </header>

      {/* Always on the page so it can fade out too. While closed it is invisible and cannot be reached by keyboard. */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto bg-page px-gutter pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-28 transition-[clip-path,visibility] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:hidden ${open ? "visible [clip-path:circle(160%_at_85%_5%)]" : "invisible [clip-path:circle(0%_at_85%_5%)]"}`}
      >
        <nav aria-label="Mobile">
          <ul className="grid gap-2">
            {pages.map((p, i) => {
              const current =
                p.href === "/" ? pathname === "/" : pathname.startsWith(p.href);
              return (
                <li
                  key={p.href}
                  style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
                  className={rise}
                >
                  <Link
                    href={p.href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-13 items-center justify-between gap-4 rounded-2xl px-5 text-xl transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none ${current ? "bg-sand" : ""}`}
                  >
                    {p.label}
                    {current ? (
                      <span className="text-base font-normal text-muted">
                        You are here
                      </span>
                    ) : (
                      <CaretRight aria-hidden="true" size={22} />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          style={{
            transitionDelay: open ? `${60 + pages.length * 40}ms` : "0ms",
          }}
          className={`mt-auto grid gap-3 pt-8 ${rise}`}
        >
          <LinkButton
            href={book}
            variant="dark"
            className=" w-full"
            onClick={() => setOpen(false)}
          >
            Book a session
          </LinkButton>
          {(site.facebook || site.instagram) && (
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  href: site.facebook,
                  label: "Facebook",
                  Icon: FacebookLogo,
                },
                {
                  href: site.instagram,
                  label: "Instagram",
                  Icon: InstagramLogo,
                },
              ].map(
                ({ href, label, Icon }) =>
                  href && (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-line text-base"
                    >
                      <Icon aria-hidden="true" size={22} />
                      {label}
                    </a>
                  ),
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
