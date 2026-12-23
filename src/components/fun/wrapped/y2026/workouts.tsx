"use client";

import { useReducedMotion } from "motion/react";
import { createContext, memo, use, useCallback, useMemo, useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { useChartStable } from "@/components/charts/chart-context";
import { TooltipBox } from "@/components/charts/tooltip";
import board from "@/components/fun/board/board.module.css";
import { Tile, useLetGo } from "@/components/fun/board/tile";
import { workouts, workoutsUntil } from "@/content/wrapped-2026";
import { cn } from "@/lib/utils";
import { dayMonth } from "../format";
import { Logo } from "../logo";
import { Month, monthUnder, type Picking } from "../picking";
import css from "./workouts.module.css";

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);

/** From the floor up, each in its own shade. The names are those in the data. */
const LAYERS = [
  { name: "Strength", fill: "var(--orange)" },
  { name: "Runs", fill: "var(--ink)" },
  { name: "Hikes", fill: "color-mix(in oklab, var(--ink) 64%, var(--wash))" },
  { name: "Other", fill: "color-mix(in oklab, var(--ink) 42%, var(--wash))" },
  { name: "Walks", fill: "color-mix(in oklab, var(--ink) 25%, var(--wash))" },
].map((layer) => ({ ...layer, months: workouts.find(({ name }) => name === layer.name)!.months }));
const [STRENGTH] = LAYERS;

const months = STRENGTH.months.map((strength, i) => ({
  name: new Date(2026, i).toLocaleDateString("en-GB", { month: "long" }),
  strength,
  total: sum(workouts.map((kind) => kind.months[i])),
  layers: LAYERS.flatMap((layer, n) => Array<number>(layer.months[i]).fill(n)),
}));

const YEAR = { strength: sum(STRENGTH.months), total: sum(months.map(({ total }) => total)) };

const MOST = Math.max(...months.map(({ total }) => total));
/** Workouts beside each other in a month's column: on a wide tile, and on a phone. */
const across = (width: number) => (width > 450 ? 6 : 4);

type Blocks = {
  /** Blocks to a row. */
  columns: number;
  innerHeight: number;
  /** From one block to the next. */
  pitch: number;
  high: number;
};
const GAP = 1;

/** A block for every workout of one colour, as one path: one element each made more than five hundred. */
function stack(layers: number[], wanted: number, { innerHeight, columns, pitch, high }: Blocks) {
  const width = pitch - GAP - 2;
  const height = high - GAP - 2;
  return layers
    .map((layer, n) => {
      if (layer !== wanted) return "";
      const x = (n % columns) * pitch + 1;
      const y = innerHeight - (Math.floor(n / columns) + 1) * high + GAP;
      return `M${x} ${y}h${width}a1 1 0 0 1 1 1v${height}a1 1 0 0 1 -1 1h${-width}a1 1 0 0 1 -1 -1v${-height}a1 1 0 0 1 1 -1z`;
    })
    .join("");
}

type PileProps = Blocks & { i: number; x: number; wide: number; picked: boolean; faded: boolean };

const Pile = memo(function Pile({ i, x, wide, picked, faded, innerHeight, columns, pitch, high }: PileProps) {
  const { name, layers } = months[i];
  const paths = useMemo(
    () => LAYERS.map((_, layer) => stack(layers, layer, { innerHeight, columns, pitch, high })),
    [layers, innerHeight, columns, pitch, high],
  );
  return (
    <g transform={`translate(${x} 0)`}>
      <g className={cn(board.mark, faded && board.faded)}>
        <g className={css.pile} style={{ animationDelay: `${i * 45}ms` }}>
          {paths.map(
            (d, layer) =>
              d && (
                <path
                  key={layer}
                  className={cn(css.block, picked && layer > 0 && css.lifted)}
                  d={d}
                  fill={LAYERS[layer].fill}
                />
              ),
          )}
        </g>
      </g>
      <text className={cn(board.month, picked && board.current)} x={wide / 2} y={innerHeight + 22}>
        {columns > 4 ? name.slice(0, 3) : name[0]}
      </text>
    </g>
  );
});

/** The workouts, piled up by month. bklit reads dataKey. */
function Piles({}: { dataKey: "total" }) {
  const month = use(Month);
  const { innerWidth, innerHeight } = useChartStable();
  // The first column starts at the left edge and the last one ends at the right.
  const wide = (innerWidth * 0.76) / months.length;
  const columns = across(innerWidth);
  const step = (innerWidth - wide) / (months.length - 1);
  return months.map(({ name }, i) => (
    <Pile
      key={name}
      i={i}
      x={i * step}
      wide={wide}
      picked={month === i}
      faded={month !== null && month !== i}
      innerHeight={innerHeight}
      columns={columns}
      pitch={(wide + GAP) / columns}
      high={innerHeight / Math.ceil(MOST / columns)}
    />
  ));
}

/** Whether the tooltip is wanted. */
const Told = createContext(false);

/** As they lie in the pile, the top one first. */
const TOLD = [...LAYERS].reverse();

/** What a month was made of, beside its number, with the colours of the pile. */
function Legend() {
  const picked = use(Month);
  const month = use(Told) ? picked : null;
  const { containerRef, width, height } = useChartStable();
  // Keeps the last month while the tooltip fades out.
  const [shown, setShown] = useState(month ?? 0);
  if (month !== null && month !== shown) setShown(month);
  return (
    <TooltipBox
      className={cn(board.tip, css.legend)}
      containerRef={containerRef}
      containerWidth={width}
      containerHeight={height}
      visible={month !== null}
      x={width}
      y={0}
      offset={0}
      // On a phone the sentence is as wide as the tile, so it stays above that.
      top={width > 450 ? -108 : -176}
    >
      <ul>
        {TOLD.map(({ name, fill, months }) => (
          <li key={name}>
            <i style={{ background: fill }} /> {name} <b>{months[shown]}</b>
          </li>
        ))}
      </ul>
    </TooltipBox>
  );
}

export const Workouts = memo(function Workouts({ month, onPick }: Picking) {
  const still = useReducedMotion();
  // The tooltip stays away while another tile is pointed at.
  const [told, setTold] = useState(false);
  useLetGo(
    useCallback(() => setTold(false), []),
    `.${css.workouts}`,
  );
  const { total, strength } = month === null ? YEAR : months[month];
  const chart = useMemo(
    () => (
      <BarChart
        data={months}
        xDataKey="name"
        margin={{ top: 0, right: 0, bottom: 30, left: 0 }}
        aspectRatio="auto"
        className="h-full"
        animationDuration={still ? 0 : 900}
      >
        <Piles dataKey="total" />
        <Legend />
      </BarChart>
    ),
    [still],
  );
  return (
    <Tile
      className={cn(board.wide, css.workouts)}
      chartClassName={css.chart}
      logo={<Logo of="whoop" />}
      saying={{
        value: total,
        words:
          month === null
            ? `activities, ${strength} strength workouts`
            : `activities ${month === workoutsUntil.getMonth() ? `by ${dayMonth.format(workoutsUntil)}` : `in ${months[month].name}`}, ${strength} strength`,
      }}
      locate={monthUnder}
      onPick={(next) => {
        setTold(next !== null);
        onPick(next);
      }}
    >
      <Month value={month}>
        <Told value={told}>{chart}</Told>
      </Month>
    </Tile>
  );
});
