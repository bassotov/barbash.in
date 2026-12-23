"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { memo, type PointerEvent, useRef } from "react";
import board from "@/components/fun/board/board.module.css";
import { Tile } from "@/components/fun/board/tile";
import { LAST, months } from "@/components/fun/pull-ups/data";
import { plate } from "@/components/fun/pull-ups/path";
import { cn } from "@/lib/utils";
import { monthAt, type Picking } from "./picking";
import css from "./best.module.css";

/** A plate for every pull-up in a row. */
const WIDE = 18;
const PITCH = 7;
const HEIGHT = Math.max(...months.map(({ bestSet }) => bestSet)) * PITCH;
const piles = months.map(({ bestSet }) =>
  Array.from({ length: bestSet }, (_, n) => plate(0, HEIGHT - (n + 1) * PITCH + 2, WIDE, PITCH - 2, 1.5)).join(""),
);

const said = (reps: number, name: string) =>
  reps === 1 ? `pull-up in a row in ${name}` : `pull-ups in a row in ${name}`;

/** The most pull-ups in a row in each month, up to ten in December. The whole tile leads to the page about them. */
export const Best = memo(function Best({ month, onPick }: Picking) {
  const picture = useRef<HTMLDivElement>(null);
  const shown = month ?? LAST;
  // A finger that touches the tile is on its way to that page.
  const point = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !picture.current) return;
    const box = picture.current.getBoundingClientRect();
    onPick(event.clientY < box.top ? null : monthAt(event.clientX, box));
  };
  return (
    <Tile
      chartClassName={css.chart}
      logo={
        <Link
          className={css.link}
          href="/pull-ups/2025"
          aria-label="How I got to 10 pull-ups in 2025"
          onPointerMove={point}
          onPointerLeave={(event) => event.pointerType === "mouse" && onPick(null)}
        >
          <ArrowRight aria-hidden />
        </Link>
      }
      saying={{ value: months[shown].bestSet, words: said(months[shown].bestSet, months[shown].name) }}
    >
      <div ref={picture} className={css.months}>
        {months.map(({ name, bestSet }, m) => (
          <div key={name} className={cn(css.month, month === m && css.picked)}>
            <svg
              className={cn(board.mark, month !== null && month !== m && board.faded)}
              viewBox={`0 0 ${WIDE} ${HEIGHT}`}
            >
              {bestSet ? (
                <path className={cn(css.pile, m === shown && css.shown)} style={{ animationDelay: `${m * 45}ms` }} d={piles[m]} />
              ) : (
                // January, before the first one.
                <path className={css.none} d={plate(0.5, HEIGHT - PITCH + 2.5, WIDE - 1, PITCH - 3, 1.5)} />
              )}
            </svg>
            {name[0]}
          </div>
        ))}
      </div>
    </Tile>
  );
});
