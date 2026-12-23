"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { memo, type PointerEvent, useId, useRef } from "react";
import { RadialChart, useRadialChart } from "@/components/charts/radial-chart";
import { Tile } from "@/components/fun/board/tile";
import { spotify } from "@/content/wrapped-2025";
import { Logo } from "./logo";
import css from "./plays.module.css";

const plays = Array.from({ length: spotify.plays }, (_, i) => ({ play: i + 1 }));

/** One groove per play, all the same: who played what is not known. */
function Grooves() {
  const { binCount, ringBand } = useRadialChart();
  return Array.from({ length: binCount }, (_, i) => (
    <circle key={i} className={css.groove} r={ringBand(i).center} style={{ animationDelay: `${i * 35}ms` }} />
  ));
}

/** Where the words on the label run, from its middle: over the hole left to right, and under it. */
const OVER = 30;
const UNDER = 41;

function Label() {
  const { innerRadius } = useRadialChart();
  const id = useId();
  return (
    <g>
      <circle className={css.label} r={innerRadius - 5} />
      <circle className={css.hole} r={4.5} />
      <path id={`${id}over`} d={`M${-OVER} 0A${OVER} ${OVER} 0 0 1 ${OVER} 0`} fill="none" />
      <path id={`${id}under`} d={`M${-UNDER} 0A${UNDER} ${UNDER} 0 0 0 ${UNDER} 0`} fill="none" />
      <text className={css.over}>
        <textPath href={`#${id}over`} startOffset="50%">
          {spotify.minutes} minutes
        </textPath>
      </text>
      <text className={css.under}>
        <textPath href={`#${id}under`} startOffset="50%">
          {spotify.countries} countries
        </textPath>
      </text>
    </g>
  );
}

/** Degrees a second. */
const SPEED = 75;
const FLICK = 540;

/** The angle starts over at 360, which can read as a huge speed, or a negative one. */
const within = (speed: number, least: number, most: number) => Math.max(least, Math.min(most, speed));

/** Turns while a mouse is on it. A tap flicks it. Either way it comes to rest with its label upright. */
function useTurning() {
  const angle = useMotionValue(0);
  const still = useReducedMotion();
  const pointed = useRef(false);

  /** From one speed to another over a distance, without a jolt at either end. */
  const glide = (from: number, to: number, distance: number, duration: number, onComplete?: () => void) =>
    animate(angle, angle.get() + distance, {
      duration,
      ease: (t) =>
        (distance * t * t * (3 - 2 * t) + duration * (from * t * (1 - t) ** 2 + to * t * t * (t - 1))) / distance,
      onComplete,
    });

  const turn = () => {
    const from = within(angle.getVelocity(), 0, FLICK);
    const ramp = 0.7;
    glide(from, SPEED, ((from + SPEED) / 2) * ramp, ramp, () =>
      animate(angle, angle.get() + 360, { duration: 360 / SPEED, ease: "linear", repeat: Infinity }),
    );
  };

  const rest = (from: number, turns = 0) => {
    const distance = 360 * (turns + 1) - (((angle.get() % 360) + 360) % 360);
    glide(from, 0, distance, Math.min((2 * distance) / from, 5));
  };

  return {
    angle,
    onPointerEnter: (event: PointerEvent) => {
      if (still || event.pointerType !== "mouse") return;
      pointed.current = true;
      turn();
    },
    onPointerLeave: () => {
      if (!pointed.current) return;
      pointed.current = false;
      rest(within(angle.getVelocity(), SPEED / 2, SPEED));
    },
    onClick: () => {
      if (!still && !pointed.current) rest(FLICK, 2);
    },
  };
}

export const Plays = memo(function Plays() {
  const { angle, ...turning } = useTurning();
  return (
    <Tile
      className={css.plays}
      chartClassName={css.square}
      logo={<Logo of="spotify" />}
      saying={{ value: spotify.plays, words: `plays of my music, by ${spotify.listeners} listeners` }}
    >
      <div className={css.record} {...turning}>
        <motion.div className={css.disc} style={{ rotate: angle }}>
          <RadialChart
            data={plays}
            series={[{ dataKey: "play" }]}
            xDataKey="play"
            angleType="band"
            orientation="angular"
            layout={{ bandInner: 0.42, bandOuter: 1 }}
            hoveredIndex={null}
          >
            <Grooves />
            <Label />
          </RadialChart>
        </motion.div>
      </div>
    </Tile>
  );
});
