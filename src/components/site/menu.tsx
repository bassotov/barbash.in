"use client";

import type { ReactNode } from "react";
import css from "./site-shell.module.css";

/**
 * The nav: a row of links, or on phones a card behind a burger button. It is a native popover, so opening it, Escape and
 * a tap outside are the browser's. Only a tap on a link needs code: one to this same page would leave the card open.
 */
export function Menu({ children }: { children: ReactNode }) {
  return (
    <>
      <button type="button" popoverTarget="menu" aria-label="Menu" className={css.burger}>
        <i />
        <i />
      </button>
      <nav
        id="menu"
        popover="auto"
        aria-label="Main"
        className={css.nav}
        onClick={(event) => {
          if (event.target !== event.currentTarget) event.currentTarget.hidePopover();
        }}
      >
        {children}
      </nav>
    </>
  );
}
