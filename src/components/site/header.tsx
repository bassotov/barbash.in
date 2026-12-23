"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { hand } from "@/lib/hand";
import { cn } from "@/lib/utils";
import css from "./header.module.css";

type Project = { name: string; href: string; years: { label: string; href: string }[] };

/** In px of scrolling. The row leaves its place on the page after `REST` (the column's top padding on phones), can hide
 *  after `ROW` (its height), and takes less than `JITTER` for a finger at rest. With the menu open, `READING` means you
 *  are back to reading, and the menu folds away. */
const REST = 17;
const ROW = 64;
const JITTER = 6;
const READING = 40;

/**
 * The signature and the nav. On phones it is a blurred row that hides as you scroll down and comes back as you scroll up,
 * and the nav folds out of it from a burger button, with the fun projects in it. No popover, dialog or scroll-driven
 * animation: this has to work in browsers without them.
 */
export function Header({ contact, projects }: { contact: string; projects: Project[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [away, setAway] = useState(false);
  const header = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      // Safari scrolls past both ends and springs back, which is not you changing direction.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, end));
      setStuck(y > REST);
      if (y > ROW && Math.abs(y - last) < JITTER) return;
      setAway(y > ROW && y > last);
      last = y;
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
      burger.current?.focus();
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

  return (
    <>
      <div className={cn(css.scrim, open && css.dim)} onClick={() => setOpen(false)} aria-hidden />
      <header ref={header} className={cn(css.top, stuck && css.stuck, open ? css.open : away && css.away)}>
        <div className={css.surface}>
          <Link href="/" className={cn(css.sign, hand.className)} onClick={() => setOpen(false)}>
            Pasha Barbashin
          </Link>
          <button
            ref={burger}
            type="button"
            className={css.burger}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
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
              {/* Phones only: on larger screens the homepage's list has room for these. */}
              <div className={css.fun}>
                <span id="fun">fun projects</span>
                <ul aria-labelledby="fun">
                  {projects.map(({ name, href, years }) => (
                    <li key={name}>
                      {/* When it opens one of the years, that year is the one marked. */}
                      <Link href={href} aria-current={years.some((year) => year.href === href) ? undefined : here(href)}>
                        {name}
                      </Link>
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
              <Link href={contact}>contact</Link>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
