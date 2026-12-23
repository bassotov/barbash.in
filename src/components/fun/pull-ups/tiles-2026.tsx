"use client";

import { memo, type PointerEvent, useState } from "react";
import board from "@/components/fun/board/board.module.css";
import { Tile } from "@/components/fun/board/tile";
import type { Picking } from "@/components/fun/wrapped/picking";
import { cn } from "@/lib/utils";
import { GOAL, months, record, running, totals, weights } from "./data-2026";
import { crowd, EveryRep } from "./marks";
import { across, pullUps, share } from "./months";
import { plate } from "./path";
import css from "./year-2026.module.css";

/* The belt: every weight hangs lower than the one before. As wide as the tile, so 1 is a pixel. */

const WIDTH = 274;
const BELT = 5;
const heaviest = weights[weights.length - 1];
/** The area of a plate is its weight. */
const radius = (kg: number) => 56 * Math.sqrt(kg / heaviest.kg);
/** The middle of the first one. */
const LEFT = radius(weights[0].kg);
const HANGING = weights.map(({ kg, month }, i) => {
  const r = radius(kg);
  const part = i / (weights.length - 1);
  return { kg, month, r, x: LEFT + part * (WIDTH - radius(heaviest.kg) - LEFT), y: 104 + part * 126 };
});
const TALL = Math.max(...HANGING.map(({ y, r }) => y + r)) + 27;

/** The month in which the plate under the pointer was new. */
const plateAt = (event: PointerEvent) => {
  const x = share(event) * WIDTH;
  const away = (one: (typeof HANGING)[number]) => Math.abs(one.x - x) - one.r;
  return HANGING.reduce((nearest, one) => (away(one) < away(nearest) ? one : nearest)).month;
};

function Hanging({ kg, month, r, x, y, state }: (typeof HANGING)[number] & { state: "rest" | "picked" | "faded" }) {
  // Swings to the end, even when the pointer has already left.
  const [swinging, setSwinging] = useState(false);
  const [was, setWas] = useState(state);
  if (state !== was) {
    setWas(state);
    if (state === "picked") setSwinging(true);
  }
  return (
    <g className={cn(board.mark, state === "faded" && board.faded)}>
      <g
        className={cn(css.hanging, swinging && css.swinging)}
        style={{ transformOrigin: `${x}px ${BELT}px` }}
        onAnimationEnd={() => setSwinging(false)}
      >
        <line className={css.chain} x1={x} x2={x} y1={BELT} y2={y - r * 0.8} />
        <circle cx={x} cy={y} r={r} fill={kg === heaviest.kg ? "var(--chart-1)" : "var(--chart-2)"} />
        <circle className={css.rim} cx={x} cy={y} r={r - 5} />
        <circle className={css.hole} cx={x} cy={y - r * 0.68} r={3.5} />
        <text className={cn(css.kg, kg === heaviest.kg && css.onOrange)} x={x} y={y} dy="0.36em">
          {kg} kg
        </text>
      </g>
      <text className={cn(css.since, state === "picked" && board.current)} x={x} y={y + r + 22}>
        {months[month].month}
      </text>
    </g>
  );
}

/** What hung from the belt. */
export const Belt = memo(function Belt({ month, onPick }: Picking) {
  const now = month === null ? null : months[month].kg;
  const state = (kg: number) => {
    if (now === null) return "rest";
    return now === kg ? "picked" : "faded";
  };
  return (
    <Tile
      chartClassName={css.hangings}
      saying={{
        value: now ?? heaviest.kg,
        prefix: now === 0 ? "" : "+",
        suffix: " kg",
        words: month === null ? `on my belt since ${months[heaviest.month].name}` : `on my belt in ${months[month].name}`,
      }}
      locate={plateAt}
      onPick={onPick}
    >
      <svg viewBox={`0 0 ${WIDTH} ${TALL}`}>
        <line className={css.strap} x1={2.5} x2={WIDTH - 2.5} y1={BELT} y2={BELT} />
        {HANGING.map((one) => (
          <Hanging key={one.kg} {...one} state={state(one.kg)} />
        ))}
      </svg>
    </Tile>
  );
});

/* Sets of ten. */

const ROOM = { width: 274, height: 78, gap: 1.6 };
const MOST_TENS = Math.max(...months.map(({ tens }) => tens));
const THICK = ROOM.height / MOST_TENS;
const COLUMN = 17;
const STEP = (ROOM.width - COLUMN) / 11;
const FIRST_TENS = months.find(({ tens }) => tens > 0)!;
const piles = months.map(({ tens }, i) =>
  tens
    ? Array.from({ length: tens }, (_, n) =>
        plate(i * STEP, ROOM.height - (n + 1) * THICK + ROOM.gap, COLUMN, THICK - ROOM.gap, 1.5),
      ).join("")
    : plate(i * STEP, ROOM.height - 1.5, COLUMN, 1.5, 0.75),
);

/** The sets that count towards the goal, piled up by month. */
export const Tens = memo(function Tens({ month, onPick }: Picking) {
  const count = month === null ? totals.tens : months[month].tens;
  return (
    <Tile
      chartClassName={css.picture}
      saying={{
        value: count,
        words:
          month === null
            ? `sets of ten, the first in ${FIRST_TENS.name}`
            : `set${count === 1 ? "" : "s"} of ten in ${months[month].name}`,
      }}
      locate={across}
      onPick={onPick}
    >
      <svg viewBox={`0 0 ${ROOM.width} ${ROOM.height}`}>
        {piles.map((d, i) => (
          <g key={i} className={cn(board.mark, month !== null && month !== i && board.faded)}>
            <path
              className={css.pile}
              style={{ animationDelay: `${i * 45}ms` }}
              d={d}
              fill={months[i].tens ? "var(--chart-1)" : "var(--chart-5)"}
            />
          </g>
        ))}
      </svg>
      <div className={css.letters}>
        {months.map(({ name }, i) => (
          <span key={name} className={cn(month === i && css.now)}>
            {name[0]}
          </span>
        ))}
      </div>
    </Tile>
  );
});

/* The best set. */

const APART = 5;
const PLATE = (ROOM.width - APART * (record.reps - 1)) / record.reps;

/** A plate for each rep of it. The ones after the tenth are orange. */
export const Best = memo(function Best({ month, onPick }: Picking) {
  const reps = month === null ? record.reps : months[month].bestSet;
  return (
    <Tile
      chartClassName={css.picture}
      saying={pullUps(reps, month === null ? "in a row, my longest set" : `in a row in ${months[month].name}`)}
      onPick={onPick}
    >
      <svg viewBox={`0 0 ${ROOM.width} ${ROOM.height}`}>
        {Array.from({ length: record.reps }, (_, n) => (
          <rect
            key={n}
            className={css.rep}
            x={n * (PLATE + APART)}
            y={0}
            width={PLATE}
            height={ROOM.height}
            rx={4}
            fill={n >= reps ? "var(--dot)" : n < GOAL ? "var(--chart-2)" : "var(--chart-1)"}
          />
        ))}
      </svg>
      <div className={css.ends}>
        <span>
          {GOAL} in {FIRST_TENS.name}
        </span>
        <span>
          {record.reps} in {months[record.session.month].name}
        </span>
      </div>
    </Tile>
  );
});

/* Every rep. */

const reps = crowd(running, 43);
const FULLEST = months.reduce((most, { reps }, i) => (reps > months[most].reps ? i : most), 0);

export const Reps = memo(function Reps({ month, onPick }: Picking) {
  const { name, reps: count } = months[month ?? FULLEST];
  return (
    <Tile
      chartClassName={css.crowd}
      saying={pullUps(count, month === null ? `in ${name}, the most` : `in ${name}`)}
      onPick={onPick}
    >
      <EveryRep {...reps} month={month} rest={FULLEST} />
    </Tile>
  );
});
