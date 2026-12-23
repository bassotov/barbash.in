"use client";

import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import css from "./board.module.css";
import { Figure } from "./figure";

/** What a tile says: a number, and as few words as it takes to know what it counts. */
export type Saying = {
  value: number;
  words: string;
  prefix?: string;
  suffix?: string;
  format?: Intl.NumberFormatOptions;
  animated?: boolean;
};

type TileProps = {
  className?: string;
  /** For the box the picture is in: its height is --chart-height unless this says otherwise. */
  chartClassName?: string;
  plotClassName?: string;
  saying: Saying;
  /** Goes in the top right corner. */
  logo?: ReactNode;
  onPick?: (picked: number | null) => void;
  /** Which month, or anything else that can be picked, is under the pointer. None: the picture has nothing to pick. */
  locate?: (event: PointerEvent) => number | null;
  /** Steps back: it has nothing to say about what is picked in another tile. */
  quiet?: boolean;
  children: ReactNode;
};

/** A number, its sentence and its picture. */
export function Tile({
  className,
  chartClassName,
  plotClassName,
  saying,
  logo,
  onPick,
  locate,
  quiet,
  children,
}: TileProps) {
  const { value, words, ...flow } = saying;
  const pick = locate && onPick && ((event: PointerEvent) => onPick(locate(event)));
  return (
    <figure className={cn(css.tile, quiet && css.quiet, className)}>
      <figcaption>
        <Figure value={value} {...flow} />
        <span className={css.words}>{words}</span>
      </figcaption>
      {logo}
      <div
        className={cn(css.chart, chartClassName)}
        data-months={locate && ""}
        aria-hidden
        // Leaves the focus on Keys. Losing it would let go of the month this press picks.
        onMouseDown={(event) => event.preventDefault()}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={(event) => event.pointerType === "mouse" && onPick?.(null)}
        // The finger turned out to be scrolling the page.
        onPointerCancel={() => onPick?.(null)}
      >
        <div className={cn(css.plot, plotClassName)}>{children}</div>
      </div>
    </figure>
  );
}

/** A finger leaves what it picked on the page. Touching anything outside `within`, a selector, lets go of it. By default
 *  that is every tile with something to pick. `letGo` must not change between renders. */
export function useLetGo(letGo: () => void, within = "[data-months]") {
  useEffect(() => {
    const release = (event: globalThis.PointerEvent) => {
      if (!(event.target as Element).closest(within)) letGo();
    };
    document.addEventListener("pointerdown", release);
    return () => document.removeEventListener("pointerdown", release);
  }, [letGo, within]);
}

type KeysProps = {
  /** The month picked, from 0. */
  month: number | null;
  onPick: (month: number | null) => void;
  /** What a screen reader says about a month. */
  spoken: (month: number) => string;
};

const LAST = 11;

/** The keyboard's way to pick a month, for all the tiles at once. */
export function Keys({ month, onPick, spoken }: KeysProps) {
  // Where the arrows go on from after the mouse has been over a tile and left.
  const [last, setLast] = useState(0);
  if (month !== null && month !== last) setLast(month);
  const now = month ?? last;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") onPick(null);
    const next: Record<string, number> = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      Home: 0,
      End: LAST,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    onPick(Math.max(0, Math.min(LAST, next[event.key])));
  };

  return (
    <div
      className={css.keys}
      role="slider"
      tabIndex={0}
      aria-label="Month"
      aria-valuemin={1}
      aria-valuemax={LAST + 1}
      aria-valuenow={now + 1}
      aria-valuetext={spoken(now)}
      onKeyDown={onKeyDown}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && onPick(now)}
      onBlur={() => onPick(null)}
    />
  );
}
