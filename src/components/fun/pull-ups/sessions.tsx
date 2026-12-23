"use client";

import { useReducedMotion } from "motion/react";
import { type CSSProperties, memo } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { useChartStable } from "@/components/charts/chart-context";
import board from "@/components/fun/board/board.module.css";
import { Tile } from "@/components/fun/board/tile";
import type { Picking } from "@/components/fun/wrapped/picking";
import { cn } from "@/lib/utils";
import { isTen, months, type Session } from "./data-2026";
import { Follow, Months, useColumns, usePicked } from "./marks";
import { across } from "./months";
import { plate } from "./path";
import css from "./sessions.module.css";

const LAST = months.length - 1;
const MOST = Math.max(...months.map(({ best }) => best.reps));
/** Between two sets of a session. */
const GAP = 2.5;

/** The best session of each month: a plate for each set, as high as its reps. Sets of ten are orange. bklit reads
 *  dataKey. */
function Stacks({}: { dataKey: "bestDay" }) {
  const { innerHeight: floor } = useChartStable();
  const { center, bandWidth } = useColumns();
  const { picked, mark } = usePicked();
  const rep = floor / MOST;
  return months.map(({ month, best: { sets } }, i) => (
    <g key={month} className={mark(i)}>
      <g className={cn(css.month, picked === i && css.open)} style={{ animationDelay: `${i * 55}ms` }}>
        {sets.map((set, n) => {
          const top = sets.slice(0, n + 1).reduce((sum, { reps }) => sum + reps, 0);
          return (
            <path
              key={n}
              className={css.set}
              style={{ "--plate": n } as CSSProperties}
              d={plate(center(month) - bandWidth / 2, floor - top * rep, bandWidth, set.reps * rep - GAP, 3)}
              fill={isTen(set) ? "var(--chart-1)" : "var(--chart-2)"}
            />
          );
        })}
      </g>
    </g>
  ));
}

/** "4×10" when all sets are the same, otherwise all of them: "10-10-9-7". */
function score({ sets }: Session) {
  const value = sets[sets.length - 1].reps;
  const same = sets.length > 1 && sets.every(({ reps }) => reps === value);
  return {
    value,
    // The sets are one long prefix, which would slide in over the old one.
    animated: false,
    prefix: same
      ? `${sets.length}×`
      : sets
          .slice(0, -1)
          .map(({ reps }) => `${reps}-`)
          .join(""),
  };
}

/** Twelve months towards four sets of ten. */
export const Sessions = memo(function Sessions({ month, onPick }: Picking) {
  const still = useReducedMotion();
  const { name, best } = months[month ?? LAST];
  const kg = best.kg ? `, with ${best.kg} kg` : "";
  return (
    <Tile
      className={cn(board.wide, css.sessions)}
      plotClassName={css.stacks}
      saying={{
        ...score(best),
        words: month === null ? `pull-ups in a session, on ${best.day}` : `best session of ${name}${kg}`,
      }}
      locate={across}
      onPick={onPick}
    >
      <BarChart
        data={months}
        xDataKey="month"
        margin={{ top: -28, right: 0, bottom: 30, left: 0 }}
        barGap={0.3}
        aspectRatio="auto"
        className="h-full"
        animationDuration={still ? 0 : 900}
      >
        <Stacks dataKey="bestDay" />
        <Months />
        <Follow month={month} />
      </BarChart>
    </Tile>
  );
});
