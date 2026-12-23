import { PAGES } from "./profile";

export type FunProject = {
  name: string;
  href: string;
  years: { label: string; href: string }[];
  /** Not a page of this app: a plain link that opens in a new tab. */
  standalone?: boolean;
};

/** The fun projects and their years, oldest first: the switch on their pages, the header's menu and the homepage. */
export const FUN = {
  pullUps: {
    name: "Pull-Ups",
    /** Every year at once. */
    href: PAGES.pullUps.path,
    years: [
      { label: "2025", href: PAGES.pullUps2025.path },
      { label: "2026", href: PAGES.pullUps2026.path },
    ],
  },
  wrapped: {
    name: "Wrapped",
    /** The latest year. */
    href: PAGES.wrapped2026.path,
    years: [
      { label: "2025", href: PAGES.wrapped.path },
      { label: "2026", href: PAGES.wrapped2026.path },
    ],
  },
  /** Not in PAGES, so it stays out of the sitemap and llms.txt: it is a family card, and noindex. */
  papa: {
    name: "Papa’s Birthday",
    href: "/papa",
    years: [],
    standalone: true,
  },
} satisfies Record<string, FunProject>;
