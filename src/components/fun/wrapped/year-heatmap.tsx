"use client";

import { useState } from "react";
import {
  HeatmapCells,
  HeatmapChart,
  type HeatmapColumn,
  HeatmapXAxis,
  useHeatmap,
  useHeatmapInteraction,
} from "@/components/charts/heatmap";
import { TooltipBox } from "@/components/charts/tooltip";
import { useDelayedTooltipData } from "@/components/charts/tooltip/use-delayed-tooltip-data";
import { githubDays, githubTotal } from "@/content/wrapped-2025";
import { dayMonth, month } from "./format";
import css from "./charts.module.css";

const GAP = 3;
const COLORS = [
  "var(--line)",
  "var(--chart-scale-02)",
  "var(--chart-scale-03)",
  "var(--chart-scale-04)",
  "var(--chart-scale-05)",
] as const;

/** Weeks run Monday to Sunday. The year starts on a Wednesday, so two empty days come first (hidden in CSS). */
const weeks: HeatmapColumn[] = [];
[
  { date: new Date(2024, 11, 30), count: 0 },
  { date: new Date(2024, 11, 31), count: 0 },
  ...githubDays,
].forEach(({ date, count }, i) => {
  const week = Math.floor(i / 7);
  weeks[week] ??= { bin: week, bins: [] };
  weeks[week].bins.push({ bin: i % 7, count, date });
});

/** Monday 30 June starts week 27, so the halves are January to June and July to December. */
const halves = [
  { data: weeks.slice(0, 26), className: css.before },
  { data: weeks.slice(26), className: css.after },
];

function DayTooltip() {
  const { containerRef, width, height } = useHeatmap();
  const { tooltipData } = useHeatmapInteraction();
  // A tap has no hover, so the day stays long enough to read. Charts only render in the browser: no server mismatch.
  const [linger] = useState(() => (window.matchMedia("(hover: none)").matches ? 1800 : 120));
  const day = useDelayedTooltipData(tooltipData, 0, linger);
  return (
    <TooltipBox
      className={css.tip}
      containerHeight={height}
      containerRef={containerRef}
      containerWidth={width}
      visible={day !== null}
      x={day?.x ?? 0}
      y={day?.y ?? 0}
    >
      {day && `${dayMonth.format(day.date)}: ${day.count || "nothing"}`}
    </TooltipBox>
  );
}

const months = Array.from({ length: 12 }, (_, m) => ({
  name: month.format(new Date(2025, m, 1)),
  count: githubDays.reduce((sum, d) => (d.date.getMonth() === m ? sum + d.count : sum), 0),
}));

/** Two charts, not one: side by side they read as one year, and on phones they stack instead of shrinking. */
export function YearHeatmap() {
  return (
    <figure className="relative">
      <div className={css.year} aria-hidden>
        {halves.map(({ data, className }, i) => (
          <div key={className} className={className}>
            <HeatmapChart
              data={data}
              gap={GAP}
              margin={{ top: 26, right: 0, bottom: 0, left: 0 }}
              levelColors={COLORS}
              // The first half has nothing to reveal. July lights up once the page is in focus.
              animate={i === 1}
              animationDuration={1500}
            >
              <HeatmapCells cornerRadius={2} inactiveOpacity={1} activeScale={1.3} />
              <HeatmapXAxis className="text-[15px] leading-5" />
              <DayTooltip />
            </HeatmapChart>
          </div>
        ))}
      </div>
      <div className="sr-only">
        <table>
          <caption>GitHub contributions in 2025 by month, {githubTotal} in total</caption>
          <tbody>
            {months.map(({ name, count }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
