"use client";

import { memo, useState } from "react";
import { Tile } from "@/components/fun/board/tile";
import { duolingo } from "@/content/wrapped-2026";
import { cn } from "@/lib/utils";
import { Logo } from "../logo";
import css from "./duolingo.module.css";

/** A row is a week. */
const WEEK = 7;
const ROWS = Math.ceil(duolingo.streak / WEEK);

const WIDTH = 274;
const RADIUS = 10;
const PITCH = (WIDTH - 2 * RADIUS) / (WEEK - 1);
/** From one week to the next. */
const STEP = 26.5;
const HEIGHT = (ROWS - 1) * STEP + 2 * RADIUS;

/** Every second week runs back, so the string never breaks. */
const days = Array.from({ length: duolingo.streak }, (_, i) => {
  const week = Math.floor(i / WEEK);
  const along = (i % WEEK) * PITCH;
  return { x: week % 2 ? WIDTH - RADIUS - along : RADIUS + along, y: RADIUS + week * STEP };
});
const today = days[days.length - 1];
/** The string stops at the flame, or it would show through the hole in it. */
const knots = [...days.slice(0, -1), { x: today.x - (ROWS % 2 ? 0.8 : -0.8) * RADIUS, y: today.y }];

const wait = (day: number) => ({ animationDelay: `${day * 28}ms` });

/** Never changes, so a spark costs one class and no renders of these. */
const string = (
  <>
    <path className={css.string} d={`M${knots.map(({ x, y }) => `${x} ${y}`).join("L")}`} />
    {days.slice(0, -1).map(({ x, y }, i) => (
      <circle key={i} className={css.day} style={wait(i)} cx={x} cy={y} r={RADIUS} />
    ))}
    <g transform={`translate(${today.x} ${today.y})`}>
      <path
        className={css.flame}
        style={wait(days.length - 1)}
        d="M0.5 -14C1.5 -9.5 10 -5.5 10 1A10 9 0 0 1 -10 1C-10 -2.5 -8 -5.2 -5.8 -6.8C-5.4 -4.8 -4.4 -3.7 -3.1 -3.5C-3.8 -7.5 -2.2 -11.5 0.5 -14ZM0.3 -2C-0.8 0.4 -3.9 1.2 -3.9 3.7A3.9 3.6 0 0 0 3.9 3.7C3.9 1 0.9 0 0.3 -2Z"
      />
    </g>
  </>
);

export const Duolingo = memo(function Duolingo() {
  // Not :hover, so a spark that has started always gets to the flame.
  const [lit, setLit] = useState(false);
  const light = () => setLit(true);
  return (
    <Tile
      chartClassName={css.picture}
      logo={<Logo of="duolingo" />}
      saying={{ value: duolingo.streak, words: `days of ${duolingo.language} in a row` }}
    >
      <svg
        className={cn(css.streak, lit && css.lit)}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onPointerEnter={light}
        onPointerDown={light}
        onAnimationEnd={(event) => (event.target as Element).matches(`.${css.flame}`) && setLit(false)}
      >
        {string}
      </svg>
    </Tile>
  );
});
