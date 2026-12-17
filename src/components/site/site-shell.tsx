import Link from "next/link";
import type { ReactNode } from "react";
import { hand } from "@/lib/hand";
import { cn } from "@/lib/utils";
import { BrowserBars } from "./browser-bars";
import css from "./site-shell.module.css";

type Props = {
  /** Homepage only: marks "home" as current, writes the signature in and brings the page into focus. */
  opening?: boolean;
  /** Sits under the page and is uncovered by scrolling on. */
  under?: ReactNode;
  children: ReactNode;
};

/** The frame every page except /cv shares: paper background, signature, nav. Colours: globals.css. */
export function SiteShell({ opening, under, children }: Props) {
  return (
    <div id="top">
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
              <Link href="/" aria-current={opening ? "page" : undefined}>
                home
              </Link>
              <a href="https://pasha.beehiiv.com/" target="_blank" rel="noreferrer">
                newsletter
              </a>
            </nav>
          </header>
          {children}
        </div>
      </div>
      {under}
    </div>
  );
}
