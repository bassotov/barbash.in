"use client";

import { useReducedMotion } from "motion/react";
import { memo, type PointerEvent, use, useMemo } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { useChartStable } from "@/components/charts/chart-context";
import board from "@/components/fun/board/board.module.css";
import { Tile } from "@/components/fun/board/tile";
import { cn } from "@/lib/utils";
import { xMonths } from "@/content/wrapped-2025";
import { Month, type Picking } from "./picking";
import { Logo } from "./logo";
import css from "./x.module.css";

const JULY = 6;
const LAST = xMonths.length - 1;

/** The six months in columns, left to right. */
function locate(event: PointerEvent) {
  const box = event.currentTarget.getBoundingClientRect();
  const i = Math.floor(((event.clientX - box.left) / box.width) * xMonths.length);
  return JULY + Math.max(0, Math.min(LAST, i));
}

const columnOf = (month: number | null) => (month !== null && month >= JULY ? month - JULY : null);

/** One column a month. Orange is the month the number is about. bklit reads dataKey too, to know how high the scale
 *  goes. */
function Columns({}: { dataKey: "impressions" }) {
  const picked = columnOf(use(Month));
  const { barScale, bandWidth = 0, yScale, innerHeight } = useChartStable();
  return xMonths.map(({ month, impressions }, i) => {
    const x = barScale?.(month) ?? 0;
    // July is 300 of 19,000: a pixel, but it has to be seen.
    const height = Math.max(2, innerHeight - yScale(impressions));
    return (
      <g key={month}>
        <g className={cn(board.mark, picked !== null && picked !== i && board.faded)}>
          <rect
            className={css.column}
            x={x}
            y={innerHeight - height}
            width={bandWidth}
            height={height}
            rx={Math.min(3, height / 2)}
            fill={i === (picked ?? LAST) ? "var(--chart-1)" : "var(--chart-2)"}
            style={{ animationDelay: `${i * 55}ms` }}
          />
        </g>
        <text className={cn(board.month, picked === i && board.current)} x={x + bandWidth / 2} y={innerHeight + 22}>
          {month.slice(0, 3)}
        </text>
      </g>
    );
  });
}

/** December beat the five months before it put together. */
export const X = memo(function X({ month, onPick }: Picking) {
  const still = useReducedMotion();
  const picked = columnOf(month);
  const { month: name, impressions, exact } = xMonths[picked ?? LAST];
  const chart = useMemo(
    () => (
      <BarChart
        data={xMonths}
        xDataKey="month"
        margin={{ top: -6, right: 0, bottom: 30, left: 0 }}
        barGap={0.3}
        aspectRatio="auto"
        className="h-full"
        animationDuration={still ? 0 : 900}
      >
        <Columns dataKey="impressions" />
      </BarChart>
    ),
    [still],
  );
  return (
    <Tile
      className={css.x}
      plotClassName={css.columns}
      logo={<Logo of="x" />}
      saying={{ value: impressions, prefix: exact ? "" : "~", words: `impressions on X in ${name}` }}
      locate={locate}
      onPick={onPick}
      quiet={month !== null && picked === null}
    >
      <Month value={month}>{chart}</Month>
    </Tile>
  );
});
