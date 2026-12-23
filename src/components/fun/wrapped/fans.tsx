"use client";

import { useReducedMotion } from "motion/react";
import { memo, type Ref, useMemo, useRef } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { useChartStable } from "@/components/charts/chart-context";
import { Tile } from "@/components/fun/board/tile";
import { Logo } from "./logo";
import css from "./fans.module.css";
import { ease, useWave } from "./wave";

/** Every second row stands half a place to the side, so heads show between heads. */
const across = (columns: number) => columns + 0.5;
/** From one row to the next, in places. */
const STEP = 0.95;

/** The front row and the raised arms or heads above it, in places. */
const FRONT = 1.3;
/** How long a wave takes from the left to the right, and one hop in it, in ms. */
const WAVE = 900;
const HOP = 500;
/** How much later the row in front is. */
const LAG = 20;

const BODY = "v-0.3a0.36 0.36 0 0 1 0.36 -0.36h0.28a0.36 0.36 0 0 1 0.36 0.36v0.3z";
const HEAD = "a0.31 0.31 0 1 1 0.62 0a0.31 0.31 0 1 1 -0.62 0z";

/** How high somebody is, in places, `ms` after the wave started. */
function hop(column: number, row: number, columns: number, ms: number) {
  const t = (ms - (column * WAVE) / columns - row * LAG) / HOP;
  return 0.45 * ease(1 - Math.abs(2 * t - 1));
}

type CrowdSize = { rows: number; columns: number };
type CrowdProps = CrowdSize & { ref: Ref<SVGGElement> };

/** In the front row, right of the middle. */
const mine = (columns: number) => Math.round(columns * 0.6);

/** A row without me: all bodies, and all heads over them. */
function drawRow(row: number, { rows, columns }: CrowdSize, ms: number) {
  let bodies = "";
  let heads = "";
  for (let column = 0; column < columns; column++) {
    if (row === rows - 1 && column === mine(columns)) continue;
    const x = column + (row % 2 ? 0.5 : 1);
    const y = (row - rows + 1) * STEP - hop(column, row, columns, ms);
    bodies += `M${(x - 0.5).toFixed(2)} ${y.toFixed(3)}${BODY}`;
    heads += `M${(x - 0.31).toFixed(2)} ${(y - 0.95).toFixed(3)}${HEAD}`;
  }
  return [bodies, heads];
}

/** The fans from behind, the back row first so the ones in front stand over it. A place is one unit wide, and zero is
 *  the floor under the feet of the front row. Two paths a row, and me. */
function Crowd({ rows, columns, ref }: CrowdProps) {
  const { innerWidth, innerHeight } = useChartStable();
  const place = innerWidth / across(columns);
  const still = useMemo(
    () => Array.from({ length: rows }, (_, row) => drawRow(row, { rows, columns }, 0)).flat(),
    [rows, columns],
  );
  const x = mine(columns) + (rows % 2 ? 1 : 0.5);
  return (
    <g ref={ref} className={css.fans} transform={`translate(0 ${innerHeight}) scale(${place})`}>
      {still.map((d, i) => (
        <path key={i} d={d} />
      ))}
      <g className={css.me} transform={`translate(${x} 0)`}>
        <path className={css.arms} d="M-0.36 -0.5L-0.5 -1.45M0.36 -0.5L0.5 -1.45" />
        <path d={`M-0.5 0${BODY}`} />
        <path d={`M-0.31 -0.95${HEAD}`} />
      </g>
    </g>
  );
}

type FansProps = {
  /** Among the top how many per cent. The crowd is as large as it takes for that to be one of them. */
  top: number;
  /** The band. */
  of: string;
  /** How many stand in a row. The crowd has to fill its rows. */
  columns: number;
};

export const Fans = memo(function Fans({ top, of, columns }: FansProps) {
  const fans = useMemo(() => Array.from({ length: 100 / top }, (_, i) => ({ fan: String(i + 1) })), [top]);
  const still = useReducedMotion();
  const rows = fans.length / columns;
  const crowd = useRef<SVGGElement>(null);
  const wave = useWave(
    (ms) => {
      if (!crowd.current) return;
      const marks = crowd.current.children;
      for (let row = 0; row < rows; row++)
        drawRow(row, { rows, columns }, ms).forEach((d, i) => marks[row * 2 + i].setAttribute("d", d));
      const x = mine(columns) + (rows % 2 ? 1 : 0.5);
      marks[rows * 2].setAttribute("transform", `translate(${x} ${-hop(mine(columns), rows - 1, columns, ms)})`);
    },
    WAVE + rows * LAG + HOP,
  );
  return (
    <Tile
      chartClassName={css.crowd}
      plotClassName={css.fit}
      logo={<Logo of="spotify" />}
      saying={{ value: top, prefix: "Top ", suffix: "%", words: `of ${of} fans` }}
    >
      <div className={css.stage} onPointerEnter={wave}>
        <BarChart
          data={fans}
          xDataKey="fan"
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          aspectRatio={`${across(columns)} / ${(rows - 1) * STEP + FRONT}`}
          animationDuration={still ? 0 : 900}
        >
          <Crowd ref={crowd} rows={rows} columns={columns} />
        </BarChart>
      </div>
    </Tile>
  );
});
