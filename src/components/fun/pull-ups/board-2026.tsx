"use client";

import { useCallback, useState } from "react";
import board from "@/components/fun/board/board.module.css";
import { Keys, useLetGo } from "@/components/fun/board/tile";
import { months, running } from "./data-2026";
import { Ring } from "./ring";
import { Sessions } from "./sessions";
import { Table } from "./table";
import { Belt, Best, Reps, Tens } from "./tiles-2026";
import { Total } from "./total";

const table = months.map((m) => ({ ...m, story: m.milestone && `${m.milestone.what} on ${m.milestone.date}` }));

const spoken = (i: number) => {
  const { name, sessions, reps, best, bestSet, tens, kg, story } = table[i];
  return [
    `${name}: best set ${bestSet}, ${Math.floor(reps)} reps in ${sessions} session${sessions === 1 ? "" : "s"}`,
    `${best.sets.map((set) => set.reps).join("-")} in the best session`,
    `${tens} sets of ten`,
    kg ? `up to ${kg} kg on the belt` : "no weight",
    story,
  ]
    .filter(Boolean)
    .join(", ");
};

/** Pointing at a month in one tile makes all of them talk about it. */
export function Board2026() {
  const [month, setMonth] = useState<number | null>(null);
  useLetGo(useCallback(() => setMonth(null), []));
  const picking = { month, onPick: setMonth };
  return (
    <>
      <div className={board.board}>
        <Keys spoken={spoken} {...picking} />
        <Sessions {...picking} />
        <Total year={2026} running={running} {...picking} />
        <Ring months={months} {...picking} />
        <Tens {...picking} />
        <Best {...picking} />
        <Reps {...picking} />
        <Belt {...picking} />
      </div>
      <Table caption="Pull-ups by month, 2026" months={table} />
    </>
  );
}
