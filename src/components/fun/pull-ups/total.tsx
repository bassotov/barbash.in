"use client";

import { curveLinear } from "d3-shape";
import { useReducedMotion } from "motion/react";
import { memo } from "react";
import { Area, AreaChart } from "@/components/charts/area-chart";
import { PatternArea } from "@/components/charts/pattern-area";
import board from "@/components/fun/board/board.module.css";
import { Tile } from "@/components/fun/board/tile";
import type { Picking } from "@/components/fun/wrapped/picking";
import { cn } from "@/lib/utils";
import { months } from "./data";
import { Floor, Ramp, RAMP, Standing } from "./marks";
import { across, pullUps } from "./months";
import css from "./pull-ups.module.css";

/** `running` is the reps done by the end of each month. Must not change between renders. */
type TotalProps = Picking & { year: number; running: number[] };

/** The running total of one year, from zero on 1 January. */
export const Total = memo(function Total({ year, running, month, onPick }: TotalProps) {
  const still = useReducedMotion();
  const climb = [0, ...running].map((total, i) => ({ date: new Date(year, i, 1), total }));
  return (
    <Tile
      className={cn(board.wide, css.total)}
      saying={pullUps(
        running[month ?? running.length - 1],
        month === null ? `in ${year}` : `by the end of ${months[month].name}`,
      )}
      locate={across}
      onPick={onPick}
    >
      <AreaChart
        data={climb}
        margin={{ top: 8, right: 6, bottom: 2, left: 0 }}
        yDomainTween={false}
        aspectRatio="auto"
        className="h-full"
        animationDuration={still ? 0 : 900}
      >
        <Floor />
        <Ramp />
        {month === null && <PatternArea dataKey="total" fill={RAMP.fill} curve={curveLinear} fadeBottom={100} />}
        {/* Grey while a month is picked: Standing draws the part climbed so far over it. */}
        <Area
          dataKey="total"
          fill="var(--chart-5)"
          fillOpacity={month === null ? 0 : 0.16}
          stroke={month === null ? RAMP.line : "var(--chart-5)"}
          curve={curveLinear}
          showHighlight={false}
        />
        <Standing month={month} />
      </AreaChart>
    </Tile>
  );
});
