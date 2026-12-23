"use client";

import { arc } from "d3-shape";
import { useReducedMotion } from "motion/react";
import { useCallback, useMemo, useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { useChartStable } from "@/components/charts/chart-context";
import { TooltipBox } from "@/components/charts/tooltip";
import board from "@/components/fun/board/board.module.css";
import { Tile, useLetGo } from "@/components/fun/board/tile";
import { Logo } from "./logo";
import css from "./age.module.css";

type Ages = {
  /** What WHOOP says. */
  age: number;
  /** By how much that is less than the passport says. */
  younger: number;
};

/** A dot. `lived` is how much of the year had passed by then, `young` how much of it WHOOP counts. */
type Year = { year: string; lived: number; young: number };

const layOut = (age: number, passport: number) =>
  Array.from(
    { length: Math.ceil(passport) },
    (_, i): Year => ({
      year: String(i + 1),
      lived: Math.min(1, passport - i),
      young: Math.max(0, Math.min(1, age - i)),
    }),
  );

/** Ten years to a row. */
const COLUMNS = 10;
const GAP = 6;

/** Sixteen dashes around a circle, or as many as fit the part of the year, and nothing after them. */
function dashes(part: number) {
  const count = Math.round(16 * part);
  return `${"2.9 3.35 ".repeat(count)}0 100`;
}

/** The years WHOOP counts are filled, the ones it takes off empty and orange. A part of a year is a part of the circle,
 *  from the top towards the years before it. */
function Years({ years }: { years: Year[] }) {
  const { innerWidth, innerHeight } = useChartStable();
  const pitch = (innerWidth + GAP) / COLUMNS;
  const radius = (pitch - GAP) / 2;
  // At the bottom, level with the end of the record.
  const top = innerHeight - Math.ceil(years.length / COLUMNS) * pitch + GAP;
  const slice = arc<number>()
    .innerRadius(0)
    .outerRadius(radius)
    .startAngle(0)
    .endAngle((part) => part * -2 * Math.PI);
  return years.map(({ year, lived, young }, i) => (
    <g
      key={year}
      transform={`translate(${radius + pitch * (i % COLUMNS)} ${top + radius + pitch * Math.floor(i / COLUMNS)})`}
    >
      <g className={css.year} style={{ animationDelay: `${i * 22}ms` }}>
        {young < 1 && (
          <circle
            className={css.off}
            r={radius - 0.75}
            pathLength={100}
            strokeDasharray={dashes(lived)}
            transform="scale(-1 1) rotate(-90)"
          />
        )}
        {young > 0 && <path d={slice(young) ?? ""} fill="var(--chart-2)" />}
      </g>
    </g>
  ));
}

function Passport({ visible, age, passport }: { visible: boolean; age: number; passport: number }) {
  const { containerRef, width, height } = useChartStable();
  return (
    <TooltipBox
      className={board.tip}
      containerRef={containerRef}
      containerWidth={width}
      containerHeight={height}
      visible={visible}
      x={width}
      y={0}
      left={width - 122}
      top={-84}
    >
      <div className={board.story}>
        {age}, not {passport.toFixed(1)}
      </div>
    </TooltipBox>
  );
}

/** His life in dots, and how many of them WHOOP takes off. */
export function Age({ age, younger }: Ages) {
  const passport = age + younger;
  const years = useMemo(() => layOut(age, passport), [age, passport]);
  const [pointed, setPointed] = useState(false);
  const still = useReducedMotion();
  useLetGo(
    useCallback(() => setPointed(false), []),
    `.${css.age}`,
  );
  return (
    <Tile
      className={css.age}
      chartClassName={css.dots}
      logo={<Logo of="whoop" />}
      saying={{ value: younger, words: "years younger, says WHOOP" }}
      locate={() => 0}
      onPick={(picked) => setPointed(picked !== null)}
    >
      <BarChart
        data={years}
        xDataKey="year"
        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
        aspectRatio="auto"
        className="h-full"
        animationDuration={still ? 0 : 900}
      >
        <Years years={years} />
        <Passport visible={pointed} age={age} passport={passport} />
      </BarChart>
    </Tile>
  );
}
