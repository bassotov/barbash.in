"use client";

import { createContext, memo, type PointerEvent, type ReactNode, use, useCallback, useMemo, useState } from "react";
import {
  HeatmapChart,
  type HeatmapColumn,
  HeatmapProvider,
  HeatmapXAxis,
  useHeatmap,
} from "@/components/charts/heatmap";
import { TooltipBox } from "@/components/charts/tooltip";
import board from "@/components/fun/board/board.module.css";
import { Tile, useLetGo } from "@/components/fun/board/tile";
import type { Day as Counted } from "@/content/wrapped";
import { cn } from "@/lib/utils";
import { dayMonth, month as monthName } from "./format";
import { Logo } from "./logo";
import css from "./github.module.css";
import { Month, type Picking } from "./picking";

const GAP = 3;
const RADIUS = 2;
/** The month labels, above the squares. Also in the CSS. */
const LABELS = 26;
const MARGIN = { top: LABELS, right: 0, bottom: 0, left: 0 };
const COLORS = [
  "var(--none)",
  "var(--chart-scale-02)",
  "var(--chart-scale-03)",
  "var(--chart-scale-04)",
  "var(--chart-scale-05)",
] as const;

/** Each count its own orange, up to four. */
const EACH = [1, 2, 3, 4];

/** Leaves the other days out as holes, which bklit skips, so the days that stay keep their row. */
const only = (columns: HeatmapColumn[], keep: (date: Date) => boolean) =>
  columns.map(({ bin, bins }) => {
    const kept: typeof bins = Array(7);
    bins.forEach((day, row) => {
      if (keep(day.date)) kept[row] = day;
    });
    return { bin, bins: kept };
  });

/** The squares of a year. Weeks run Monday to Sunday, so the first one starts with holes. */
function layOut(days: Counted[], steps: number[], until: Date) {
  const before = (days[0].date.getDay() + 6) % 7;
  const place = (day: number) => ({ week: Math.floor((day + before) / 7), row: (day + before) % 7 });

  const weeks: HeatmapColumn[] = [];
  days.forEach(({ date, count }, day) => {
    const { week, row } = place(day);
    weeks[week] ??= { bin: week, bins: Array(7) };
    // bklit has a colour for 1, 2, 3, and one for 4 and more. So it gets the number of the colour, not the count.
    weeks[week].bins[row] = { bin: row, count: steps.findLastIndex((step) => count >= step) + 1, date };
  });

  // The week of 1 July starts the second half, with the last days of June in it.
  const july = place(days.findIndex(({ date }) => date.getMonth() === 6)).week;
  const halves = [weeks.slice(0, july), weeks.slice(july)].map((data) => {
    const shown = data.flatMap(({ bins }) => bins.filter(Boolean));
    return {
      start: data[0].bin,
      data,
      empty: shown.every(({ count }) => count === 0),
      months: [...new Set(shown.map(({ date }) => date.getMonth()))].map((m) => ({
        m,
        days: only(data, (date) => date.getMonth() === m && date <= until),
        ahead: until < days[days.length - 1].date && only(data, (date) => date.getMonth() === m && date > until),
        // Without holes, which the labels cannot take. They only need to know the week of the 1st.
        first: data.map(({ bin, bins }) => ({
          bin,
          bins: bins.filter(({ date }) => date.getMonth() === m && date.getDate() === 1),
        })),
      })),
    };
  });
  return { before, place, halves };
}

type Year = ReturnType<typeof layOut>;

/** The same chart with only some of its days, so each month can be a group of its own. */
function Only({ data, children }: { data: HeatmapColumn[]; children: ReactNode }) {
  const chart = useHeatmap();
  const value = useMemo(() => ({ ...chart, data }), [chart, data]);
  return <HeatmapProvider value={value}>{children}</HeatmapProvider>;
}

/** One path for all squares of a colour. bklit's own cells are three elements a day, more than a thousand a year. */
function Squares({ data }: { data: HeatmapColumn[] }) {
  const { binWidth, binHeight, xScale, yScale, fillScale } = useHeatmap();
  const paths = useMemo(() => {
    const across = binWidth - GAP - 2 * RADIUS;
    const down = binHeight - GAP - 2 * RADIUS;
    const corner = (x: number, y: number) => `a${RADIUS} ${RADIUS} 0 0 1 ${x * RADIUS} ${y * RADIUS}`;
    const square = `h${across}${corner(1, 1)}v${down}${corner(-1, 1)}h${-across}${corner(-1, -1)}v${-down}${corner(1, -1)}z`;
    const levels: Record<number, string> = {};
    data.forEach(({ bins }, column) =>
      bins.forEach(({ count }, row) => {
        levels[count] = `${levels[count] ?? ""}M${xScale(column) + RADIUS} ${yScale(row) + GAP}${square}`;
      }),
    );
    return Object.entries(levels);
  }, [data, binWidth, binHeight, xScale, yScale]);
  return paths.map(([count, d]) => <path key={count} d={d} fill={fillScale(Number(count))} />);
}

type OneMonth = Year["halves"][number]["months"][number];

type DaysProps = OneMonth & { faded: boolean; current: boolean };

/** A month can fade, so it is a group of its own. */
const Days = memo(function Days({ days, ahead, first, faded, current }: DaysProps) {
  return (
    <g className={cn(board.mark, faded && board.faded)}>
      <Squares data={days} />
      {ahead && (
        <g className={css.ahead}>
          <Squares data={ahead} />
        </g>
      )}
      <Only data={first}>
        <HeatmapXAxis className={cn(css.label, current && css.current)} />
      </Only>
    </g>
  );
});

/** From one month to the next only those two are drawn again. */
function MonthOfDays(props: OneMonth) {
  const month = use(Month);
  return <Days {...props} faded={month !== null && month !== props.m} current={month === props.m} />;
}

type ToldDay = Counted & ReturnType<Year["place"]>;

/** The day under the pointer, and where it is in the year. */
const Told = createContext<ToldDay | null>(null);

type DayProps = {
  /** The first week of this half. */
  start: number;
};

/** The day under the pointer: a ring around its square, and what happened on it. */
function Day({ start }: DayProps) {
  const told = use(Told);
  const { data } = useHeatmap();
  const here = told !== null && told.week >= start && told.week < start + data.length;
  return <Tip told={here ? told : null} start={start} />;
}

const Tip = memo(function Tip({ told, start }: DayProps & { told: ToldDay | null }) {
  const { containerRef, width, height, binWidth, binHeight, xScale, yScale } = useHeatmap();
  const x = xScale(told ? told.week - start : 0);
  const y = yScale(told?.row ?? 0) + GAP;
  const middle = x + (binWidth - GAP) / 2;
  return (
    <>
      {told && <rect className={css.day} x={x} y={y} width={binWidth - GAP} height={binHeight - GAP} rx={RADIUS} />}
      <TooltipBox
        className={board.tip}
        containerRef={containerRef}
        containerWidth={width}
        containerHeight={height}
        visible={told !== null}
        x={middle}
        y={0}
        // Over the labels, so it never covers a square. It starts flush left and ends flush right, and never leaves the tile.
        left={middle}
        top={LABELS - 2}
        panelStyle={{ translate: `${(-100 * middle) / width}% -100%` }}
        replayOnFlip={false}
      >
        {told && (
          <div className={css.told}>
            {dayMonth.format(told.date)}: {told.count || "nothing"}
          </div>
        )}
      </TooltipBox>
    </>
  );
});

const clamp = (value: number, last: number) => Math.max(0, Math.min(last, value));

/** The month under the pointer, and the day if it is on one. The halves are beside each other, or stacked on phones. */
function under({ currentTarget, clientX, clientY }: PointerEvent, { before, halves }: Year, days: Counted[]) {
  const boxes = Array.from(currentTarget.getElementsByClassName(css.half), (half) => half.getBoundingClientRect());
  const i = Math.max(
    0,
    boxes.findLastIndex(({ left, top }) => clientX >= left && clientY >= top),
  );
  const { start, data } = halves[i];
  const size = boxes[i].width / data.length;
  const column = clamp(Math.floor((clientX - boxes[i].left) / size), data.length - 1);
  const row = Math.floor((clientY - boxes[i].top - LABELS) / size);
  // A label stands over the week of the 1st, and the Sunday of that week is always in the new month.
  const day = (start + column) * 7 + (row < 0 ? 6 : Math.min(row, 6)) - before;
  return {
    month: days[clamp(day, days.length - 1)].date.getMonth(),
    day: row >= 0 && row < 7 && day in days ? day : null,
  };
}

const says = (m: number, count: number) => ({
  value: count,
  words: `contribution${count === 1 ? "" : "s"} in ${monthName.format(new Date(2025, m, 1))}`,
});

type GitHubProps = Picking & {
  /** Every day of one year, from 1 January. */
  days: Counted[];
  total: number;
  /** From January. */
  months: number[];
  words?: string;
  /** From how many contributions on each of the four oranges starts, the lightest first. */
  steps?: number[];
  /** The last day that has happened. The ones after it are fainter and tell nothing. */
  until?: Date;
};

/** A year on GitHub, one square a day. Two charts, not one: beside each other they
 *  read as one year, and on phones they stack instead of shrinking. */
export const GitHub = memo(function GitHub({
  days,
  total,
  months,
  words = "contributions on GitHub",
  steps = EACH,
  until = days[days.length - 1].date,
  month,
  onPick,
}: GitHubProps) {
  const year = useMemo(() => layOut(days, steps, until), [days, steps, until]);
  const [day, setDay] = useState<number | null>(null);
  // The keyboard can move on to another month while the pointer rests on a day.
  const here = day !== null && days[day].date.getMonth() === month ? day : null;
  const told = useMemo(() => (here === null ? null : { ...days[here], ...year.place(here) }), [days, year, here]);

  // Also when the finger goes on to another tile.
  useLetGo(
    useCallback(() => setDay(null), []),
    `.${css.github}`,
  );

  const charts = useMemo(
    () =>
      year.halves.map(({ start, data, empty, months }) => (
        // Nothing to reveal in the first half of 2025.
        <div key={start} className={cn(css.half, !empty && css.revealed)}>
          <HeatmapChart data={data} gap={GAP} margin={MARGIN} levelColors={COLORS} animate={false}>
            {months.map((month) => (
              <MonthOfDays key={month.m} {...month} />
            ))}
            <Day start={start} />
          </HeatmapChart>
        </div>
      )),
    [year],
  );

  return (
    <Tile
      className={cn(board.wide, css.github)}
      chartClassName={css.chart}
      plotClassName={css.year}
      logo={<Logo of="github" />}
      saying={month === null ? { value: total, words } : says(month, months[month])}
      locate={(event) => {
        const pointed = under(event, year, days);
        setDay(pointed.day !== null && days[pointed.day].date <= until ? pointed.day : null);
        return pointed.month;
      }}
      onPick={(next) => {
        if (next === null) setDay(null);
        onPick(next);
      }}
    >
      <Month value={month}>
        <Told value={told}>{charts}</Told>
      </Month>
    </Tile>
  );
});
