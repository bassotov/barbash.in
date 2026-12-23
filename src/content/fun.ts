import { PAGES } from "./profile";

/** The fun projects and their years, oldest first: the switch on their pages, and the menu on phones. */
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
};
