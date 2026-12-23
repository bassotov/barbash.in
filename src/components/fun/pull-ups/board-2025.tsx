"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import board from "@/components/fun/board/board.module.css";
import { Keys, type Saying, Tile, useLetGo } from "@/components/fun/board/tile";
import { cn } from "@/lib/utils";
import { added, LAST, type Month, months, NOTE, NOV, running } from "./data";
import { crowd, EveryRep, Follow, Months, Reps, Story, Versus } from "./marks";
import { across, pullUps } from "./months";
import css from "./pull-ups.module.css";
import { Ring } from "./ring";
import { Table } from "./table";
import { Total } from "./total";

const milestone = (m: Month) =>
  m.milestone ? `${m.milestone.what} on ${m.milestone.date}${m.month === NOTE.month ? `: “${NOTE.text}”` : "."}` : "";

function change(i: number) {
  if (i === 0) return "";
  const before = months[i - 1].bestSet;
  return added[i] ? `, up from ${before}` : `, the same as in ${months[i - 1].name}`;
}

const spoken = (i: number) => {
  const m = months[i];
  return [
    `${m.name}: best set ${m.bestSet}${change(i)}, ${m.reps} reps in ${m.sessions} sessions, ${m.bestDay} on the best day`,
    milestone(m),
  ]
    .filter(Boolean)
    .join(". ");
};

const table = months.map((m) => ({ ...m, story: milestone(m) }));

/** The whole year, while no month is picked. */
const YEAR = {
  best: { value: months[LAST].bestSet, words: "pull-ups in a row" },
  pace: { value: months[LAST].reps, words: `pull-ups in ${months[LAST].name}` },
  day: { value: NOV.bestDay, words: "pull-ups in one day" },
} satisfies Record<string, Saying>;

function during(i: number): Record<keyof typeof YEAR, Saying> {
  const m = months[i];
  return {
    best: pullUps(m.bestSet, `in a row in ${m.name}`),
    pace: pullUps(m.reps, `in ${m.name}`),
    day: pullUps(m.bestDay, `in one day in ${m.name}`),
  };
}

/** Every rep of the year. */
const reps = crowd(running, 18);

/** Pointing at a month in one tile makes all of them talk about it. */
export function Board2025() {
  const [month, setMonth] = useState<number | null>(null);
  // The first tile's tooltip stays away while another tile is pointed at.
  const [told, setTold] = useState(false);
  const still = useReducedMotion();
  const says = month === null ? YEAR : during(month);
  const chart = { aspectRatio: "auto", className: "h-full", animationDuration: still ? 0 : 900 };
  const columns = { ...chart, xDataKey: "month" };

  const pick = useCallback((next: number | null) => {
    setTold(false);
    setMonth(next);
  }, []);

  useLetGo(useCallback(() => setMonth(null), []));

  return (
    <>
      <div className={board.board}>
        <Keys
          month={month}
          spoken={spoken}
          onPick={(next) => {
            setTold(next !== null);
            setMonth(next);
          }}
        />

        <Tile
          className={cn(board.wide, css.best)}
          plotClassName={css.plates}
          saying={says.best}
          locate={across}
          onPick={(next) => {
            setTold(true);
            setMonth(next);
          }}
        >
          <BarChart data={months} margin={{ top: 8, right: 0, bottom: 30, left: 0 }} barGap={0.3} {...columns}>
            <Reps dataKey="bestSet" />
            <Months />
            <Follow month={month} />
            <Story month={told ? month : null} />
          </BarChart>
        </Tile>

        <Total year={2025} running={running} month={month} onPick={pick} />

        <Ring months={months} month={month} onPick={pick} />

        <Tile className={css.pace} chartClassName={css.dots} saying={says.pace} onPick={pick}>
          <EveryRep {...reps} month={month} rest={LAST} />
        </Tile>

        <Tile saying={says.day} onPick={pick}>
          <BarChart data={months} margin={{ top: 8, right: 0, bottom: 30, left: 0 }} {...columns}>
            <Versus dataKey="bestDay" month={month} />
          </BarChart>
        </Tile>
      </div>

      <Table caption="Pull-ups by month, 2025" months={table} />
    </>
  );
}
