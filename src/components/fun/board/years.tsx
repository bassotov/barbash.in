"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import css from "./years.module.css";

/** Switches between the years of a board. In a layout, so it stays on the page and its thumb can slide. */
export function Years({ years }: { years: { label: string; href: string }[] }) {
  const path = usePathname();
  const now = years.findIndex(({ href }) => href === path);
  return (
    <nav className={css.years} aria-label="Year">
      <span
        className={css.thumb}
        style={{ width: `calc((100% - 6px) / ${years.length})`, translate: `${Math.max(0, now) * 100}% 0` }}
      />
      {years.map(({ label, href }, i) => (
        <Link key={href} href={href} scroll={false} aria-current={i === now ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
