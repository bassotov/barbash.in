"use client";

import { useCallback, useState } from "react";
import board from "@/components/fun/board/board.module.css";
import { Keys, useLetGo } from "@/components/fun/board/tile";
import { all } from "./data-2026";
import { Table } from "./table";
import { Days, Sessions, Total } from "./tiles-all";

const table = all.map((m) => ({ ...m, story: m.milestone && `${m.milestone.what} on ${m.milestone.date}` }));

const spoken = (i: number) => {
  const { name, sessions, reps, bestSet, bestDay, story } = table[i];
  return `${name}: best set ${bestSet}, ${Math.floor(reps)} reps in ${sessions} session${sessions === 1 ? "" : "s"}, ${Math.floor(bestDay)} on the best day${story ? `, ${story}` : ""}`;
};

/** Pointing at a month in one tile makes all of them talk about it. Here a month is one of 24. */
export function BoardAll() {
  const [month, setMonth] = useState<number | null>(null);
  useLetGo(useCallback(() => setMonth(null), []));
  const picking = { month, onPick: setMonth };
  return (
    <>
      <div className={board.board}>
        {/* Keys goes through twelve months, so there is one for each year. */}
        {[0, 12].map((from) => (
          <Keys
            key={from}
            month={month !== null && month >= from && month < from + 12 ? month - from : null}
            onPick={(next) => setMonth(next === null ? null : from + next)}
            spoken={(i) => spoken(from + i)}
          />
        ))}
        <Days {...picking} />
        <Total {...picking} />
        <Sessions {...picking} />
      </div>
      <Table caption="Pull-ups by month, 2025 and 2026" months={table} />
    </>
  );
}
