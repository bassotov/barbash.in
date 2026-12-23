import type { ReactNode } from "react";
import css from "./hero.module.css";

type Props = {
  title: string;
  /** The film. */
  children: ReactNode;
};

export function Hero({ title, children }: Props) {
  return (
    <main className={css.hero}>
      <h1>{title}</h1>
      {/* An address of its own, so the browser's back button leads here again: stage.tsx. */}
      <a className={css.button} href="#make">
        Make yours
      </a>
      <div className={css.film}>{children}</div>
    </main>
  );
}
