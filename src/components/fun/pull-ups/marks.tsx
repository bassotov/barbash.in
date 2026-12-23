"use client";

import { arc, area, line } from "d3-shape";
import { useEffect, useId, useState } from "react";
import { useChartHover, useChartStable } from "@/components/charts/chart-context";
import { useRadialChart } from "@/components/charts/radial-chart";
import { TooltipBox } from "@/components/charts/tooltip";
import board from "@/components/fun/board/board.module.css";
import { cn } from "@/lib/utils";
import { added, APR, LAST, months, NOTE, NOV } from "./data";
import { dot } from "./path";
import css from "./pull-ups.module.css";

/* Our own marks for bklit's charts. They read its scales, so every mark of a month shares one centre line. */

export function useColumns() {
  const { barScale, bandWidth = 0, yScale, innerHeight, innerWidth } = useChartStable();
  const pitch = innerWidth / months.length;
  return {
    center: (month: string) => (barScale?.(month) ?? 0) + bandWidth / 2,
    bandWidth,
    /** Where the first column starts, flush with the text. */
    start: barScale?.(months[0].month) ?? 0,
    y: (value: number) => yScale(value),
    floor: innerHeight,
    /** No room for a three-letter month. */
    narrow: pitch < 40,
    wide: pitch >= 46,
  };
}

/** The month being looked at, and the class that lets the others fall back. */
export function usePicked() {
  const picked = useChartHover().hoveredBarIndex ?? null;
  return { picked, mark: (i: number) => cn(board.mark, picked !== null && picked !== i && board.faded) };
}

/** Hands the month picked on the page to the chart, so bklit's own marks follow it too. */
export function Follow({ month }: { month: number | null }) {
  const { setTooltipData } = useChartHover();
  useEffect(() => {
    setTooltipData(month === null ? null : { point: months[month], index: month, x: 0, yPositions: {} });
  }, [month, setTooltipData]);
  return null;
}

/** One plate per rep of the month's best set, stacked like weights, and an empty one for January. The ones the month
 *  before did not have are orange. bklit reads dataKey too, to know how high the scale goes. */
export function Reps({ dataKey }: { dataKey: "bestSet" }) {
  const { mark } = usePicked();
  const { center, bandWidth, y, floor } = useColumns();
  const pitch = floor - y(1);
  const height = pitch - 2.5;
  const plate = (month: string, rep: number) => ({
    x: center(month) - bandWidth / 2,
    y: y(rep) - pitch + 1.25,
    width: bandWidth,
    height,
    rx: 2.5,
  });

  return months.map((m, i) => (
    <g key={m.month} className={mark(i)}>
      {m[dataKey] === 0 && <rect className={css.none} {...plate(m.month, 0)} />}
      {Array.from({ length: m[dataKey] }, (_, rep) => (
        <rect
          key={rep}
          className={css.rep}
          {...plate(m.month, rep)}
          fill={rep >= m[dataKey] - added[i] ? "var(--chart-1)" : "var(--chart-2)"}
          style={{ animationDelay: `${i * 55 + rep * 35}ms` }}
        />
      ))}
    </g>
  ));
}

/** What happened in the month being looked at, beside its column. */
export function Story({ month }: { month: number | null }) {
  const { containerRef, width, height, margin } = useChartStable();
  const { center, start, y, wide } = useColumns();
  // Keeps the last month while the tooltip fades out.
  const [shown, setShown] = useState(month ?? 0);
  if (month !== null && month !== shown) setShown(month);
  const m = months[shown];
  const noted = m.month === NOTE.month;
  const tall = 60 + (m.milestone ? 22 : 0) + (noted ? 22 : 0);
  return (
    <TooltipBox
      className={board.tip}
      containerRef={containerRef}
      containerWidth={width}
      containerHeight={height}
      visible={month !== null}
      x={margin.left + center(m.month)}
      y={0}
      // To the left, over shorter columns, but never out of the tile.
      left={Math.max(margin.left + start, margin.left + center(m.month) - (noted ? 262 : 206))}
      // As low as it can be without covering a rep. The tallest columns push it over the empty top of the tile.
      top={Math.max(wide ? -58 : -10, margin.top + y(m.bestSet) - tall)}
    >
      <div className={board.story}>
        <b>{m.name}</b>
        <span>
          {m.reps === 0
            ? `${m.sessions} sessions, not one pull-up`
            : `${m.bestSet} in a row, ${added[shown] || "nothing"} new`}
        </span>
        {m.milestone && (
          <span>
            {m.milestone.date}: {m.milestone.what.toLowerCase()}
          </span>
        )}
        {noted && <span>My note that day: “{NOTE.text}”</span>}
      </div>
    </TooltipBox>
  );
}

/** The months, under the floor. First letters only when there is no room for three. */
export function Months() {
  const { picked } = usePicked();
  const { center, floor, narrow } = useColumns();
  return months.map((m, i) => (
    <text key={m.month} className={cn(board.month, picked === i && board.current)} x={center(m.month)} y={floor + 22}>
      {narrow ? m.month[0] : m.month}
    </text>
  ));
}

const LINE = 3;

/** One line per session, all as thick, stacked outwards from the middle of the year. As many as the slowest month had
 *  are grey in every month, so what is left is how much more than the least each month was. bklit's own radial bars keep
 *  the area of a segment equal instead, which makes the ninth session look smaller than the first. */
export function Sessions({ counts }: { counts: number[] }) {
  const { binStartAngle, binWidth, hoveredIndex, innerRadius, valueScale } = useRadialChart();
  const most = Math.max(...counts);
  const least = Math.min(...counts);
  const step = (valueScale(most) - innerRadius) / most;
  const session = arc<{ i: number; n: number }>()
    .innerRadius(({ n }) => innerRadius + n * step)
    .outerRadius(({ n }) => innerRadius + n * step + LINE)
    .startAngle(({ i }) => binStartAngle(i))
    .endAngle(({ i }) => binStartAngle(i) + binWidth)
    .padAngle(0.08)
    .padRadius(innerRadius)
    .cornerRadius(LINE / 2);

  return counts.map((count, i) => (
    <g key={i} className={cn(board.mark, hoveredIndex !== null && hoveredIndex !== i && board.faded)}>
      {Array.from({ length: count }, (_, n) => (
        <path
          key={n}
          className={css.session}
          d={session({ i, n }) ?? ""}
          fill={n >= least ? "var(--chart-2)" : hoveredIndex === i ? "var(--chart-3)" : "var(--chart-5)"}
          style={{ animationDelay: `${i * 55 + n * 35}ms` }}
        />
      ))}
    </g>
  ));
}

/** The months around it. */
export function Clock() {
  const { binAngle, hoveredIndex, radius } = useRadialChart();
  return months.map((m, i) => (
    <text
      key={m.month}
      className={cn(board.month, hoveredIndex === i && board.current)}
      x={Math.sin(binAngle(i)) * radius * 0.93}
      y={-Math.cos(binAngle(i)) * radius * 0.93}
      dy="0.35em"
    >
      {m.month[0]}
    </text>
  ));
}

/** Every rep of a year, in order, a path of dots for each month. `running` is the reps done by the end of each month. */
export function crowd(running: number[], rows: number) {
  const done = running.map(Math.floor);
  return {
    box: `0 0 ${Math.ceil(done[done.length - 1] / rows)} ${rows}`,
    paths: done.map((to, i) => {
      const from = i ? done[i - 1] : 0;
      return Array.from({ length: to - from }, (_, rep) =>
        dot(Math.floor((from + rep) / rows) + 0.5, ((from + rep) % rows) + 0.5),
      ).join("");
    }),
  };
}

type EveryRepProps = ReturnType<typeof crowd> & {
  month: number | null;
  /** The month that is orange while none is picked. */
  rest: number;
};

/** Orange is the month being looked at, ink came before it, grey after. At rest the year is full. bklit's heatmap
 *  animates each cell on its own, which is too much for a thousand of them. */
export function EveryRep({ box, paths, month, rest }: EveryRepProps) {
  const colour = (i: number) => {
    if (i === (month ?? rest)) return "var(--chart-1)";
    return month === null || i < month ? "var(--chart-2)" : "var(--dot)";
  };
  return (
    <svg className={css.every} viewBox={box}>
      {paths.map((d, i) => (
        <path key={i} d={d} stroke={colour(i)} />
      ))}
    </svg>
  );
}

const BLOCK = { rows: 4, columns: 7 };

/** One day against one month, dot for dot. */
export function Versus({ month }: { month: number | null; dataKey: "bestDay" }) {
  const { innerHeight, innerWidth } = useChartStable();
  const pitch = innerHeight / BLOCK.rows;
  const day = month === null ? NOV : months[month];
  return [
    { x: 0, lit: day.bestDay, fill: "var(--chart-1)", label: `Best day, ${day.month}` },
    { x: innerWidth / 2 + 4, lit: APR.reps, fill: "var(--chart-2)", label: "All of April" },
  ].map(({ x, lit, fill, label }) => (
    <g key={x}>
      {Array.from({ length: BLOCK.rows * BLOCK.columns }, (_, n) => (
        <circle
          key={n}
          className={board.swap}
          cx={x + pitch * (Math.floor(n / BLOCK.rows) + 0.5)}
          cy={pitch * ((n % BLOCK.rows) + 0.5)}
          r={pitch / 2 - 1.5}
          fill={n < lit ? fill : "var(--dot)"}
        />
      ))}
      <text className={board.value} x={x} y={innerHeight + 22}>
        {label}
      </text>
    </g>
  ));
}

/** Zero, for the running total. Goes before the line, so the line starts on top of it. */
export function Floor() {
  const { innerHeight, innerWidth } = useChartStable();
  return <line className={board.floor} x1={0} x2={innerWidth} y1={innerHeight} y2={innerHeight} />;
}

export const RAMP = { line: "url(#climb-line)", fill: "url(#climb-fill)" };

/** The running total warms up from ink to orange as the reps pile up. */
export function Ramp() {
  const { innerWidth } = useChartStable();
  const across = { gradientUnits: "userSpaceOnUse", x1: 0, x2: innerWidth, y1: 0, y2: 0 } as const;
  return (
    <defs>
      <linearGradient id="climb-line" {...across}>
        <stop offset="0.35" stopColor="var(--chart-2)" />
        <stop offset="0.9" stopColor="var(--chart-1)" />
      </linearGradient>
      <linearGradient id="climb-fill" {...across}>
        <stop offset="0.35" stopColor="var(--chart-2)" stopOpacity={0.12} />
        <stop offset="0.9" stopColor="var(--chart-1)" stopOpacity={0.6} />
      </linearGradient>
    </defs>
  );
}

/** Where the running total stands: at the end of the year, or of the month being looked at. The climb up to that month is
 *  orange, so the orange is the number the tile says. */
export function Standing({ month }: { month: number | null }) {
  const { data, xScale, xAccessor, yScale, innerHeight } = useChartStable();
  // The data has one point more than there are months: zero, on 1 January.
  const end = (i: number) => data[i + 1];
  const x = xScale(xAccessor(end(month ?? LAST)));
  const y = yScale(end(month ?? LAST).total as number);
  const fade = useId();
  const climbed = data
    .slice(0, (month ?? LAST) + 2)
    .map((d): [number, number] => [xScale(xAccessor(d)), yScale(d.total as number)]);
  return (
    <g>
      {month !== null && (
        <>
          <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={y} y2={innerHeight}>
            <stop offset="0" stopColor="var(--chart-1)" stopOpacity={0.5} />
            <stop offset="1" stopColor="var(--chart-1)" stopOpacity={0.05} />
          </linearGradient>
          <path d={area().y0(innerHeight)(climbed) ?? ""} fill={`url(#${fade})`} />
          <path className={css.climbed} d={line()(climbed) ?? ""} />
        </>
      )}
      {month !== null && <line className={css.drop} x1={x} x2={x} y1={y} y2={innerHeight} />}
      <circle className={css.standing} cx={x} cy={y} r={5} />
    </g>
  );
}
/** Tells bklit to draw this above the line and outside its clip. */
Standing.__isPostOverlay = true;
