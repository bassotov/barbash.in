"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { FunProject } from "@/content/fun";
import { hand } from "@/lib/hand";
import { cn } from "@/lib/utils";
import css from "./header.module.css";

/** Where the row is. `rest`: in its place on the page, and it scrolls away with it. Once out of sight it is `parked` over
 *  the top of the screen, from where it can come down (`shown`) and go back up (`hidden`). */
type Row = "rest" | "parked" | "shown" | "hidden";

/** In px of scrolling. Less than `JITTER` is a finger at rest. With the menu open, `READING` means you are back to
 *  reading, and the menu folds away. */
const JITTER = 6;
const READING = 40;

/**
 * The signature and the nav: a row that hides as you scroll down and comes back as you scroll up. The fun projects
 * fold out of it from their word in the nav. On phones the whole nav does, from a burger button. No popover, dialog or
 * scroll-driven animation: this has to work in browsers without them.
 */
export function Header({ contact, projects }: { contact: string; projects: FunProject[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [row, setRow] = useState<Row>("rest");
  const header = useRef<HTMLElement>(null);
  /** The button that opened the menu, for Escape to go back to. */
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const top = header.current!;
    const onScroll = () => {
      // Safari scrolls past both ends and springs back, which is not you changing direction.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, end));
      const still = Math.abs(y - last) < JITTER;
      const next = y > last ? "hidden" : "shown";
      const above = parseFloat(getComputedStyle(top).getPropertyValue("--above"));
      const { offsetHeight } = top;
      setRow((now) => {
        if (y <= above) return "rest";
        if (now === "rest") return y < offsetHeight ? "rest" : "parked";
        return still || (now === "parked" && next === "hidden") ? now : next;
      });
      if (!still) last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const close = () => setOpen(false);
    const onScroll = () => Math.abs(window.scrollY - from) > READING && close();
    const onFocus = (event: FocusEvent) => !header.current?.contains(event.target as Node) && close();
    const onKey = ({ key }: KeyboardEvent) => {
      if (key !== "Escape") return;
      close();
      opener.current?.focus();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const here = (href: string) => (path === href ? "page" : undefined);
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget;
    setOpen(!open);
  };

  return (
    <>
      <div className={cn(css.scrim, open && css.dim)} onClick={() => setOpen(false)} aria-hidden />
      <header ref={header} className={cn(css.top, css[row], open && css.open)}>
        <div className={css.surface}>
          <Link href="/" className={cn(css.sign, hand.className)} onClick={() => setOpen(false)}>
            Pasha Barbashin
          </Link>
          <button
            type="button"
            className={css.burger}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={toggle}
          >
            <i />
            <i />
          </button>
          <div id="menu" className={css.fold}>
            <nav
              className={css.nav}
              aria-label="Main"
              onClick={(event) => (event.target as Element).closest("a") && setOpen(false)}
            >
              <Link href="/" aria-current={here("/")}>
                home
              </Link>
              <Link href="/newsletter" aria-current={here("/newsletter") ?? (path.startsWith("/newsletter/") || undefined)}>
                newsletter
              </Link>
              <div className={css.fun}>
                {/* A heading on phones, where the menu is open already. */}
                <span id="fun">fun</span>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls="projects"
                  data-here={projects.some(({ href, years }) => [href, ...years.map((year) => year.href)].includes(path)) || undefined}
                  onClick={toggle}
                >
                  fun
                  <i />
                </button>
                <div id="projects" className={css.projects}>
                  <ul aria-labelledby="fun">
                    {projects.map(({ name, href, years, standalone }) => (
                      <li key={name}>
                        {/* When it opens one of the years, that year is the one marked. */}
                        {standalone ? (
                          <a href={href} target="_blank">
                            {name}
                          </a>
                        ) : (
                          <Link href={href} aria-current={years.some((year) => year.href === href) ? undefined : here(href)}>
                            {name}
                          </Link>
                        )}
                        {years.map((year) => (
                          <Link
                            key={year.href}
                            href={year.href}
                            aria-label={`${name} ${year.label}`}
                            aria-current={here(year.href)}
                          >
                            {year.label}
                          </Link>
                        ))}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <Link href={contact}>contact</Link>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
