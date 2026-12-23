"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { memo } from "react";
import { Tile } from "@/components/fun/board/tile";
import { plate } from "@/components/fun/pull-ups/path";
import { pullUpSessions } from "@/content/wrapped-2026";
import css from "./pull-ups.module.css";

/** The goal of the year: four sets of ten in one session. */
const goal = pullUpSessions.find(({ sets }) => sets.length === 4 && sets.every(({ reps }) => reps === 10))!;
const sets = goal.sets.map(({ reps }) => reps);

const WIDTH = 274;
const HEIGHT = 74;
const THICK = 40;
/** Between the sets of one session. */
const GAP = 8;
const LEFT = WIDTH - sets.length * THICK - (sets.length - 1) * GAP;

const pitch = HEIGHT / Math.max(...sets);
const pile = (x: number, reps: number) =>
  Array.from({ length: reps }, (_, n) => plate(x, HEIGHT - (n + 1) * pitch + 0.9, THICK, pitch - 1.8, 2)).join("");

/** The first ten in a row, a year to the day before the goal, and all four of that session. */
const piles = [
  { d: pile(0, 10), fill: "var(--ink)" },
  ...sets.map((reps, i) => ({ d: pile(LEFT + i * (THICK + GAP), reps), fill: "var(--orange)" })),
];

/** From ten to four times ten. All the sessions between them are on their own page, and the whole tile leads there. */
export const PullUps = memo(function PullUps() {
  return (
    <Tile
      className={css.pullUps}
      chartClassName={css.chart}
      saying={{
        value: sets[0],
        suffix: `×${sets.length}`,
        words: "pull-ups, a year after my first 10",
      }}
      logo={
        <Link className={css.link} href="/pull-ups/2026" aria-label="Every pull-up session of 2026">
          <ArrowRight aria-hidden />
        </Link>
      }
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {piles.map(({ d, fill }, i) => (
          <g key={i} className={css.pile} style={{ transitionDelay: `${i * 45}ms` }}>
            <path className={css.plates} style={{ animationDelay: `${i * 90}ms` }} d={d} fill={fill} />
          </g>
        ))}
      </svg>
      <div className={css.dates}>
        <span>Dec 2025</span>
        <span style={{ left: `${(LEFT / WIDTH) * 100}%` }}>Dec 2026</span>
      </div>
    </Tile>
  );
});
