"use client";

import { area, curveLinear, line } from "d3-shape";
import { useReducedMotion } from "motion/react";
import { memo, type PointerEvent, use, useId, useMemo } from "react";
import { Area, AreaChart } from "@/components/charts/area-chart";
import { useChartStable } from "@/components/charts/chart-context";
import { PatternArea } from "@/components/charts/pattern-area";
import board from "@/components/fun/board/board.module.css";
import { Tile } from "@/components/fun/board/tile";
import { cn } from "@/lib/utils";
import type { Climb, Total } from "@/content/wrapped";
import { Logo } from "./logo";
import css from "./linkedin.module.css";
import { Month, type Picking } from "./picking";

const usePicked = (months: Climb[]) => {
  const month = use(Month);
  return months.find(({ m }) => m === month);
};

/** Room on the right for half of the dot at the end of the line. */
const RIGHT = 6;

/** The month under the pointer. None over the days before the first whole month. */
function monthAt(event: PointerEvent, last: number, months: Climb[]) {
  const box = event.currentTarget.getBoundingClientRect();
  const i = Math.round(((event.clientX - box.left) / (box.width - RIGHT)) * last);
  const day = Math.max(0, Math.min(last, i));
  return months.find(({ from, to }) => day > from && day <= to)?.m ?? null;
}

/** Zero. Goes before the line, so the flat start lies on top of it. */
function Floor() {
  const { innerHeight, innerWidth } = useChartStable();
  return <line className={board.floor} x1={0} x2={innerWidth} y1={innerHeight} y2={innerHeight} />;
}

function Months({ days, months }: { days: Total[]; months: Climb[] }) {
  const month = use(Month);
  const { xScale, innerHeight } = useChartStable();
  // A whole year only has room for initials.
  const letters = months.length > 6 ? 1 : 3;
  return months.map(({ m, month: name, from, to }) => (
    <text
      key={m}
      className={cn(board.month, month === m && board.current)}
      x={(xScale(days[from + 1].date) + xScale(days[to].date)) / 2}
      y={innerHeight + 22}
    >
      {name.slice(0, letters)}
    </text>
  ));
}
/** Tells bklit to draw this outside its clip, which ends at the floor. */
Months.__isPostOverlay = true;

/** Where the line leaves the floor, as a share of its width, rounded up to a tenth. */
const takesOff = (days: Total[]) => {
  const last = days.length - 1;
  return Math.ceil((days.findIndex(({ total }) => total > days[last].total / 100) / last) * 10) / 10;
};

/** From ink on the flat start to orange at the end. */
function Warm({ line, fill, start }: { line: string; fill: string; start: number }) {
  const { innerWidth } = useChartStable();
  const across = { gradientUnits: "userSpaceOnUse", x1: 0, x2: innerWidth, y1: 0, y2: 0 } as const;
  return (
    <defs>
      <linearGradient id={line} {...across}>
        <stop offset={start} stopColor="var(--chart-2)" />
        <stop offset="0.85" stopColor="var(--chart-1)" />
      </linearGradient>
      <linearGradient id={fill} {...across}>
        <stop offset={start} stopColor="var(--chart-2)" stopOpacity={0.12} />
        <stop offset="0.85" stopColor="var(--chart-1)" stopOpacity={0.6} />
      </linearGradient>
    </defs>
  );
}

type ClimbingProps = { line: string; fill: string; dataKey: "total" };

/** The line and what is under it. Grey while a month is picked: Standing draws that month's climb over it. */
const Whole = memo(function Whole({ line, fill, dataKey, grey }: ClimbingProps & { grey: boolean }) {
  return (
    <>
      {/* Hidden, not taken out: drawing it again takes longer. */}
      <g display={grey ? "none" : undefined}>
        <PatternArea dataKey={dataKey} fill={`url(#${fill})`} curve={curveLinear} fadeBottom={100} />
      </g>
      <Area
        dataKey={dataKey}
        fill="var(--chart-5)"
        fillOpacity={grey ? 0.16 : 0}
        stroke={grey ? "var(--chart-5)" : `url(#${line})`}
        curve={curveLinear}
        showHighlight={false}
      />
    </>
  );
});

/** Whole is drawn again when a month is picked, not for the next one. bklit reads dataKey too, to know how high the
 *  scale goes. */
function Climbing({ months, ...props }: ClimbingProps & { months: Climb[] }) {
  return <Whole {...props} grey={usePicked(months) !== undefined} />;
}

/** Where the total stands at the end of the year, or of the month being looked at, with that month's climb in orange. */
function Standing({ days, months }: { days: Total[]; months: Climb[] }) {
  const picked = usePicked(months);
  const { xScale, yScale, innerHeight } = useChartStable();
  const fade = useId();
  const at = ({ date, total }: Total): [number, number] => [xScale(date), yScale(total)];
  const [x, y] = at(days[picked?.to ?? days.length - 1]);
  const climbed = picked ? days.slice(picked.from, picked.to + 1).map(at) : [];
  return (
    <g>
      {picked && (
        <>
          <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={y} y2={innerHeight}>
            <stop offset="0" stopColor="var(--chart-1)" stopOpacity={0.5} />
            <stop offset="1" stopColor="var(--chart-1)" stopOpacity={0.05} />
          </linearGradient>
          <path d={area().y0(innerHeight)(climbed) ?? ""} fill={`url(#${fade})`} />
          <path className={css.climbed} d={line()(climbed) ?? ""} />
        </>
      )}
      <circle className={css.standing} cx={x} cy={y} r={5} />
    </g>
  );
}
Standing.__isPostOverlay = true;

/** `months` are the climbs of `days`. No two of them may be the same month of different years. */
type LinkedInProps = Picking & { days: Total[]; months: Climb[] };

/** The running total of impressions. */
export const LinkedIn = memo(function LinkedIn({ days, months, month, onPick }: LinkedInProps) {
  const still = useReducedMotion();
  const id = useId();
  const last = days.length - 1;
  const picked = months.find(({ m }) => m === month);
  const chart = useMemo(
    () => (
      <AreaChart
        data={days}
        margin={{ top: -6, right: RIGHT, bottom: 30, left: 0 }}
        yDomainTween={false}
        aspectRatio="auto"
        className="h-full"
        animationDuration={still ? 0 : 900}
      >
        <Floor />
        <Warm line={`${id}line`} fill={`${id}fill`} start={takesOff(days)} />
        <Climbing line={`${id}line`} fill={`${id}fill`} months={months} dataKey="total" />
        <Months days={days} months={months} />
        <Standing days={days} months={months} />
      </AreaChart>
    ),
    [days, months, id, still],
  );
  return (
    <Tile
      className={css.linkedin}
      chartClassName={css.chart}
      logo={<Logo of="linkedin" />}
      saying={
        picked
          ? { value: picked.impressions, prefix: "~", words: `on LinkedIn in ${picked.month}` }
          : { value: days[last].total, words: "impressions on LinkedIn" }
      }
      locate={(event) => monthAt(event, last, months)}
      onPick={onPick}
      quiet={month !== null && !picked}
    >
      <Month value={month}>{chart}</Month>
    </Tile>
  );
});
