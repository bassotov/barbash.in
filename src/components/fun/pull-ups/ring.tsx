"use client";

import { memo, type PointerEvent } from "react";
import { RadialChart } from "@/components/charts/radial-chart";
import { Tile } from "@/components/fun/board/tile";
import type { Picking } from "@/components/fun/wrapped/picking";
import type { Month } from "./data";
import { Clock, Sessions } from "./marks";
import css from "./pull-ups.module.css";

/** Months around a circle, clockwise from the top. */
function around(event: PointerEvent) {
  const box = event.currentTarget.getBoundingClientRect();
  const angle = Math.atan2(event.clientX - box.left - box.width / 2, box.top + box.height / 2 - event.clientY);
  return Math.min(11, Math.floor(((angle / (2 * Math.PI) + 1) % 1) * 12));
}

type RingProps = Picking & { months: Month[] };

/** The sessions of one year, around a clock of months. */
export const Ring = memo(function Ring({ months, month, onPick }: RingProps) {
  const counts = months.map(({ sessions }) => sessions);
  const least = Math.min(...counts);
  const picked = month === null ? null : months[month];
  return (
    <Tile
      className={css.sessions}
      chartClassName={css.ring}
      saying={
        picked
          ? { value: picked.sessions, words: `session${picked.sessions === 1 ? "" : "s"} in ${picked.name}` }
          : { value: counts.reduce((sum, count) => sum + count, 0), words: `sessions, at least ${least} a month` }
      }
      locate={around}
      onPick={onPick}
    >
      <RadialChart
        data={months}
        series={[{ dataKey: "sessions" }]}
        xDataKey="month"
        angleType="band"
        maxValue={Math.max(...counts)}
        layout={{ bandInner: 0.4, bandOuter: 0.84 }}
        hoveredIndex={month}
      >
        <Sessions counts={counts} />
        <Clock />
      </RadialChart>
    </Tile>
  );
});
