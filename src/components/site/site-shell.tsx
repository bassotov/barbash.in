import Link from "next/link";
import type { ReactNode } from "react";
import { hand } from "@/lib/hand";
import { cn } from "@/lib/utils";
import { BrowserBars } from "./browser-bars";
import css from "./site-shell.module.css";

type Props = {
  /** Homepage only: marks "home" as current, writes the signature in and brings the page into focus. */
  opening?: boolean;
  /** The newsletter's pages: the library is the link's own page, an issue is inside it. */
  newsletter?: "page" | "issue";
  /** Sits under the page and is uncovered by scrolling on. */
  under?: ReactNode;
  children: ReactNode;
};

/** The frame every page except /cv shares: paper background, signature, nav. Colours: globals.css. */
export function SiteShell({ opening, newsletter, under, children }: Props) {
  return (
    <div id="top" className={css.frame}>
      <BrowserBars />
      {/* Safari colours its bars and the overscroll area from these, not from the wrapper. */}
      <style>{`:root,body{background-color:var(--paper)}:root{overscroll-behavior-y:none;scroll-behavior:smooth}@media(prefers-reduced-motion:reduce){:root{scroll-behavior:auto}}`}</style>
      <div className={cn(css.site, opening && css.opening, !under && css.last)}>
        <div className={cn(css.column, under && css.recede)}>
          <header className={css.top}>
            <Link href="/" className={cn(css.sign, hand.className)}>
              Pasha Barbashin
            </Link>
            <nav className={css.nav} aria-label="Main">
              {/* Phones drop it for room: the name beside it goes home too. */}
              <Link href="/" aria-current={opening ? "page" : undefined} className={css.home}>
                home
              </Link>
              <Link href="/newsletter" aria-current={newsletter === "page" ? "page" : newsletter && "true"}>
                newsletter
              </Link>
              {/* The footer holds every way to reach me. Pages without one send you to the homepage's. */}
              <Link href={under ? "#contact" : "/#contact"}>contact</Link>
            </nav>
          </header>
          {children}
        </div>
      </div>
      {under}
      {/* The bottom of the page, where the subscribe field is. The footer is pinned there, so it can't be the target itself. */}
      <i id="subscribe" className={css.end} />
      <i id="contact" className={css.end} />
    </div>
  );
}
