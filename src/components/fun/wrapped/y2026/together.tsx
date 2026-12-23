"use client";

import { memo, useMemo } from "react";
import board from "@/components/fun/board/board.module.css";
import { Tile } from "@/components/fun/board/tile";
import { cn } from "@/lib/utils";
import { monthUnder, type Picking } from "../picking";
import css from "./together.module.css";

const months = Array.from({ length: 12 }, (_, m) => ({
  name: new Date(2026, m).toLocaleDateString("en-GB", { month: "long" }),
  length: new Date(2026, m + 1, 0).getDate(),
}));

/** Hearts beside each other in a month: on a wide tile, and on a phone. */
const WIDE = 4;
const NARROW = 3;

/** From the notch on top. One unit wide, with the gap. */
const HEART = "c0.08 -0.24 0.45 -0.22 0.45 0.1c0 0.24 -0.25 0.36 -0.45 0.55c-0.2 -0.19 -0.45 -0.31 -0.45 -0.55c0 -0.32 0.37 -0.34 0.45 -0.1z";

const hearts = (first: number, end: number, across: number) =>
  Array.from({ length: end - first }, (_, i) => {
    const day = first + i;
    return `M${(day % across) + 0.5} ${Math.floor(day / across) + 0.25}${HEART}`;
  }).join("");

/** The months, with `passed` days of the year filled in. The last of them is the one in orange. */
function fill(passed: number) {
  let before = 0;
  return months.map(({ name, length }) => {
    const days = Math.max(0, Math.min(length, passed - before));
    const last = passed > before && passed <= before + length ? days - 1 : days;
    before += length;
    return {
      name,
      days,
      sizes: [WIDE, NARROW].map((across) => ({
        across,
        past: hearts(0, last, across),
        last: hearts(last, days, across),
        ahead: hearts(days, length, across),
      })),
    };
  });
}

type HeartsProps = { m: number; drawn: ReturnType<typeof fill>[number]; picked: boolean; faded: boolean };

const Hearts = memo(function Hearts({ m, drawn, picked, faded }: HeartsProps) {
  const { name, sizes } = drawn;
  return (
    <div className={cn(css.month, picked && css.picked)}>
      <div className={cn(board.mark, faded && board.faded)}>
        {sizes.map(({ across, past, last, ahead }) => (
          <svg
            key={across}
            className={across === WIDE ? css.wide : css.narrow}
            viewBox={`0 0 ${across} ${Math.ceil(31 / across)}`}
            style={{ animationDelay: `${m * 45}ms` }}
          >
            {past && <path className={css.past} d={past} />}
            {last && <path className={css.last} d={last} />}
            {ahead && <path className={css.ahead} d={ahead} />}
          </svg>
        ))}
      </div>
      <span className={css.wide}>{name.slice(0, 3)}</span>
      <span className={css.narrow}>{name[0]}</span>
    </div>
  );
});

/** Every day of the year with his wife, a heart a day. */
export const Together = memo(function Together({ passed, month, onPick }: Picking & { passed: number }) {
  const drawn = useMemo(() => fill(passed), [passed]);
  return (
    <Tile
      className={cn(board.wide, css.together)}
      chartClassName={css.chart}
      plotClassName={css.plot}
      saying={{
        value: month === null ? passed : drawn[month].days,
        words: month === null ? "days of 2026 with Lika" : `days in ${months[month].name} with Lika`,
      }}
      locate={monthUnder}
      onPick={onPick}
    >
      {drawn.map((hearts, m) => (
        <Hearts key={hearts.name} m={m} drawn={hearts} picked={month === m} faded={month !== null && month !== m} />
      ))}
    </Tile>
  );
});
