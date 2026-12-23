"use client";

import { area, line } from "d3-shape";
import { useReducedMotion } from "motion/react";
import { createContext, memo, type PointerEvent, type ReactNode, useContext, useId, useMemo, useState } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { useChartStable } from "@/components/charts/chart-context";
import { TooltipBox } from "@/components/charts/tooltip";
import board from "@/components/fun/board/board.module.css";
import { Figure } from "@/components/fun/board/figure";
import { Tile } from "@/components/fun/board/tile";
import type { Picking } from "@/components/fun/wrapped/picking";
import { cn } from "@/lib/utils";
import css from "./all.module.css";
import { totals as totals2025 } from "./data";
import { all, allRunning, allSessions, record, totals as totals2026 } from "./data-2026";
import { Floor } from "./marks";
import { pullUps, share } from "./months";
import { dot, plate } from "./path";

const LAST = all.length - 1;
/** January 2026. */
const TURN = all.findIndex(({ year }) => year === 2026);
const YEARS = [
  { year: 2025, from: 0, ...totals2025 },
  { year: 2026, from: TURN, ...totals2026 },
];

/** On this page 2025 is ink and 2026 is orange. */
const colour = (i: number) => (i < TURN ? "var(--chart-2)" : "var(--chart-1)");

/** The month being looked at, for the marks. The charts around them never render again. */
const Month = createContext<number | null>(null);

/** Months in columns, the two years apart. */
function columns(width: number) {
  const roomy = width > 480;
  const apart = roomy ? 14 : 8;
  const gap = roomy ? 6 : 3;
  const thick = (width - apart - gap * (LAST - 1)) / all.length;
  return { gap, thick, at: (i: number) => i * (thick + gap) + (i < TURN ? 0 : apart - gap) };
}

function columnAt(event: PointerEvent) {
  const { width } = event.currentTarget.getBoundingClientRect();
  const { at, thick } = columns(width);
  const x = share(event) * width;
  const away = (i: number) => Math.abs(at(i) + thick / 2 - x);
  return all.reduce((nearest, _, i) => (away(i) < away(nearest) ? i : nearest), 0);
}

const useColumns = () => {
  const { innerWidth, innerHeight } = useChartStable();
  return { ...columns(innerWidth), floor: innerHeight };
};

/** A year under the first of its columns. */
function Years() {
  const { at, floor } = useColumns();
  const month = useContext(Month);
  return YEARS.map(({ year, from }) => (
    <text
      key={year}
      className={cn(css.year, month !== null && all[month].year !== year && css.away)}
      x={at(from)}
      y={floor + 22}
    >
      {year}
    </text>
  ));
}

/** A shape for each month. The others step back while one is looked at. */
function Bars({ shapes }: { shapes: ReactNode[] }) {
  const month = useContext(Month);
  return shapes.map((shape, i) => (
    <g key={i} className={cn(board.mark, month !== null && month !== i && board.faded)}>
      {shape}
    </g>
  ));
}

const MOST = Math.max(...all.map(({ bestDay }) => bestDay));

/** Between the circles and the bars. */
const OVER = 10;
const CIRCLE = 22;

/** The most in one day as a bar, and the most in a row as a number in a circle over it. bklit reads dataKey. */
function Bests({}: { dataKey: "bestDay" }) {
  const { innerWidth, innerHeight: floor } = useChartStable();
  const shapes = useMemo(() => {
    const { at, thick, gap } = columns(innerWidth);
    const pitch = thick + gap;
    // Phones have no room for all of them beside each other, so there every other one is higher.
    const zigzag = pitch < CIRCLE;
    const size = zigzag ? Math.min(CIRCLE, 2 * pitch - 3) : CIRCLE;
    return all.map(({ key, bestDay, bestSet }, i) => {
      const height = Math.max(3, (bestDay / MOST) * floor);
      const x = at(i) + thick / 2;
      const y = -OVER - size / 2 - (zigzag && i % 2 === 0 ? size + 1 : 0);
      const delay = { animationDelay: `${i * 30}ms` };
      return (
        <g key={key}>
          <path
            className={css.grow}
            style={delay}
            fill={bestDay ? colour(i) : "var(--chart-5)"}
            d={plate(at(i), floor - height, thick, height, 3)}
          />
          <g className={css.circle} style={delay}>
            <circle cx={x} cy={y} r={size / 2} fill={bestSet ? colour(i) : "var(--dot)"} />
            <text
              className={cn(css.reps, !bestSet && css.zero, i >= TURN && css.onOrange)}
              x={x}
              y={y}
              dy="0.35em"
              fontSize={size * 0.64}
            >
              {bestSet}
            </text>
          </g>
        </g>
      );
    });
  }, [innerWidth, floor]);
  return <Bars shapes={shapes} />;
}

/** The rest about the month being looked at, beside its column and under the circles. */
function Story() {
  const { containerRef, width, height, margin } = useChartStable();
  const { at, thick } = useColumns();
  const month = useContext(Month);
  // Keeps the last month while the tooltip fades out.
  const [shown, setShown] = useState(month ?? 0);
  if (month !== null && month !== shown) setShown(month);
  const { name, reps, sessions, milestone } = all[shown];
  const lines = [
    reps ? `${Math.floor(reps)} pull-up${reps === 1 ? "" : "s"}` : "Not one pull-up",
    `${sessions} session${sessions === 1 ? "" : "s"}`,
  ];
  if (milestone) {
    const { date, what } = milestone;
    // Phones have no room for the day.
    lines.push(width > 480 ? `${date}: ${what[0].toLowerCase()}${what.slice(1)}` : what);
  }
  // Letters of the name are wider: it is not as light, and half of it is digits.
  const wide = 26 + Math.max(name.length * 8.8, ...lines.map(({ length }) => length * 6.9));
  // To the left, over shorter columns, as long as there is room.
  const left = at(shown) - wide - 6;
  return (
    <TooltipBox
      className={board.tip}
      containerRef={containerRef}
      containerWidth={width}
      containerHeight={height}
      visible={month !== null}
      x={at(shown)}
      y={0}
      left={left >= 0 ? left : Math.min(width - wide, at(shown) + thick + 6)}
      top={margin.top}
    >
      <div className={board.story}>
        <b>{name}</b>
        {lines.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
    </TooltipBox>
  );
}

const CHART = { aspectRatio: "auto", className: "h-full" };

/** The graph of the page. In a row grew through 2025 and stayed about there, while the days went on growing. */
export const Days = memo(function Days({ month, onPick }: Picking) {
  const still = useReducedMotion();
  const picture = useMemo(
    () => (
      <BarChart
        data={all}
        xDataKey="key"
        margin={{ top: CIRCLE + OVER, right: 0, bottom: 30, left: 0 }}
        animationDuration={still ? 0 : 900}
        {...CHART}
      >
        <Bests dataKey="bestDay" />
        <Years />
        <Story />
      </BarChart>
    ),
    [still],
  );
  const { bestDay, bestSet } = month === null ? { bestDay: MOST, bestSet: record.reps } : all[month];
  return (
    <Tile
      className={cn(board.wide, css.days)}
      plotClassName={css.columns}
      saying={pullUps(bestDay, "in one day")}
      logo={
        <div className={css.row}>
          <Figure value={bestSet} />
          <span>
            <i style={{ background: colour(month ?? LAST) }} /> in a row
          </span>
        </div>
      }
      locate={columnAt}
      onPick={onPick}
    >
      <Month value={month}>{picture}</Month>
    </Tile>
  );
});

/** The running total, from zero on 1 January 2025. */
const climb = [0, ...allRunning].map((total, i) => ({ date: new Date(2025, i, 1), total }));

/** Up to the month being looked at. The rest of the way is grey. */
function Climb({}: { dataKey: "total" }) {
  const { xScale, yScale, innerHeight } = useChartStable();
  const month = useContext(Month);
  const fade = useId();
  const points = climb.map(({ date, total }): [number, number] => [xScale(date), yScale(total)]);
  const reached = (month ?? LAST) + 2;
  const parts = [points.slice(0, Math.min(reached, TURN + 1)), points.slice(TURN, reached)];
  return (
    <g className={css.climb}>
      {parts.map((_, i) => (
        <linearGradient key={i} id={`${fade}${i}`} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={colour(YEARS[i].from)} stopOpacity={i ? 0.5 : 0.25} />
          <stop offset="1" stopColor={colour(YEARS[i].from)} stopOpacity={0.05} />
        </linearGradient>
      ))}
      {month !== null && <path stroke="var(--chart-5)" d={line()(points) ?? ""} />}
      {parts.map(
        (part, i) =>
          part.length > 1 && (
            <g key={i}>
              <path fill={`url(#${fade}${i})`} d={area().y0(innerHeight)(part) ?? ""} />
              <path stroke={colour(YEARS[i].from)} d={line()(part) ?? ""} />
            </g>
          ),
      )}
    </g>
  );
}

/** Where the total stands, and what each year did for it. */
function Standing() {
  const { xScale, yScale, innerHeight } = useChartStable();
  const month = useContext(Month);
  const { date, total } = climb[(month ?? LAST) + 1];
  const turn = xScale(climb[TURN].date);
  return (
    <g>
      <line className={board.floor} x1={turn} x2={turn} y1={yScale(climb[TURN].total)} y2={innerHeight + 22} />
      {YEARS.map(({ year, from, reps }) => (
        <text
          key={year}
          className={cn(css.year, month !== null && all[month].year !== year && css.away)}
          x={from ? turn + 8 : 0}
          y={innerHeight + 22}
        >
          {Math.floor(reps).toLocaleString("en-GB")} in {year}
        </text>
      ))}
      <circle className={css.standing} cx={xScale(date)} cy={yScale(total)} r={5} fill={colour(month ?? LAST)} />
    </g>
  );
}
/** Tells bklit to draw this above the line and outside its clip. */
Standing.__isPostOverlay = true;

export const Total = memo(function Total({ month, onPick }: Picking) {
  const still = useReducedMotion();
  const picture = useMemo(
    () => (
      <AreaChart
        data={climb}
        margin={{ top: -30, right: 6, bottom: 30, left: 0 }}
        yDomainTween={false}
        animationDuration={still ? 0 : 900}
        {...CHART}
      >
        <Floor />
        <Climb dataKey="total" />
        <Standing />
      </AreaChart>
    ),
    [still],
  );
  return (
    <Tile
      className={cn(board.wide, css.total)}
      saying={pullUps(
        allRunning[month ?? LAST],
        month === null ? "in two years" : `by the end of ${all[month].key}`,
      )}
      locate={(event) => Math.min(LAST, Math.floor(share(event) * all.length))}
      onPick={onPick}
    >
      <Month value={month}>{picture}</Month>
    </Tile>
  );
});

const ROWS = 5;
/** Between the years, in dots. */
const APART = 0.8;
const wide = (count: number) => Math.ceil(count / ROWS);
const COLUMNS = wide(totals2025.sessions) + APART + wide(totals2026.sessions);

/** Sessions, a dot for each, in order. Every year starts at the top of a column. */
const dots = all.map(({ sessions }, i) => {
  const { from } = i < TURN ? YEARS[0] : YEARS[1];
  const before = all.slice(from, i).reduce((sum, month) => sum + month.sessions, 0);
  const left = from ? wide(totals2025.sessions) + APART : 0;
  return Array.from({ length: sessions }, (_, session) => {
    const n = before + session;
    return dot(left + Math.floor(n / ROWS) + 0.5, (n % ROWS) + 0.5);
  }).join("");
});

export const Sessions = memo(function Sessions({ month, onPick }: Picking) {
  const count = month === null ? allSessions : all[month].sessions;
  return (
    <Tile
      className={board.wide}
      chartClassName={css.dots}
      saying={{
        value: count,
        words: month === null ? "sessions in two years" : `session${count === 1 ? "" : "s"} in ${all[month].key}`,
      }}
      onPick={onPick}
    >
      <svg viewBox={`0 0 ${COLUMNS} ${ROWS}`}>
        {dots.map((d, i) => (
          <path
            key={i}
            className={cn(board.mark, month !== null && month !== i && board.faded)}
            d={d}
            stroke={colour(i)}
          />
        ))}
      </svg>
      <div className={css.under}>
        {YEARS.map(({ year, sessions, from }) => (
          <span
            key={year}
            className={cn(month !== null && all[month].year !== year && css.away)}
            style={{ left: from ? `${((wide(totals2025.sessions) + APART) / COLUMNS) * 100}%` : 0 }}
          >
            {sessions} in {year}
          </span>
        ))}
      </div>
    </Tile>
  );
});
