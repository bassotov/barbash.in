"use client";

import { useReducedMotion } from "motion/react";
import { memo, type PointerEvent, useEffect, useRef, useState } from "react";
import { Tile } from "@/components/fun/board/tile";
import { heavy } from "@/content/wrapped-2026";
import { cn } from "@/lib/utils";
import css from "./barbell.module.css";

/* The bar is drawn to scale, 2.2 m as wide as the tile. Only the plates are larger than life. */
const WIDTH = 274;
const PX = WIDTH / 2.2;
const MIDDLE = WIDTH / 2;
const HEIGHT = 162;
const FLOOR = HEIGHT - 1;

/** The bar without weights. */
const BAR_KG = 20;
/** Every plate there is, heaviest first, and how it looks from the side of the bar. */
const PLATES = [
  { kg: 20, size: 104, thick: 16, fill: "var(--orange)" },
  { kg: 10, size: 76, thick: 12, fill: "var(--ink)" },
];
const GAP = 2;

/** What goes on one end, from the collar out. */
function load(kg: number) {
  let left = (kg - BAR_KG) / 2;
  let x = 0;
  return PLATES.flatMap((plate) => {
    const count = Math.floor(left / plate.kg);
    left -= count * plate.kg;
    return Array.from({ length: count }, () => {
      const at = x;
      x += plate.thick + GAP;
      return { ...plate, x: at };
    });
  });
}
const plates = load(heavy.kg);
const loaded = plates.reduce((sum, { thick }) => sum + thick + GAP, 0);

/** The bar's middle line, when it lies on its largest plates. */
const REST = FLOOR - Math.max(...plates.map(({ size }) => size)) / 2;
/** From the middle of the bar to the collar the plates lean on. */
const COLLAR = 0.655 * PX;
const SLEEVE = MIDDLE - COLLAR;

const most = Math.max(...heavy.lifts.map(({ reps }) => reps));
const reps = heavy.lifts.reduce((sum, lift) => sum + lift.reps, 0);
/** How many reps were done before each lift. */
const before = heavy.lifts.map((_, i) => heavy.lifts.slice(0, i).reduce((sum, lift) => sum + lift.reps, 0));

/* Metres and seconds. After the barbell on jurre.me, with more bounce, because this one is small. */
const GRAVITY = 9.81;
const TOP = 0.36;
/** The bottom of a rep that is not the last one. */
const LOW = 0.07;
const REP = 1.5;
/** From the first pull until the first rep counts. */
const PULL = 0.45;
const SPRING = 150;
const DAMPING = 2 * Math.sqrt(SPRING) * 0.55;
const RESTITUTION = 0.4;
const BEND = 2 * Math.PI * 5.5;
/** How far the ends hang while it is held. */
const SAG = 0.022;
const WOBBLE = 2 * Math.PI * 9;
const STEP = 1 / 240;

/** How much of the bend there is where the plates are. The ends have all of it, the middle none. */
const AT_PLATES = (COLLAR / MIDDLE) ** 2;

const START = {
  phase: "rest" as "rest" | "lift" | "fall",
  /** For how long it has been lifted. */
  held: 0,
  /** The middle of the bar, over where it rests. */
  y: 0,
  vy: 0,
  /** The ends, over the middle. */
  bend: 0,
  bendV: 0,
  /** The plates, on the bar. */
  tilt: 0,
  tiltV: 0,
};

/** One step of the physics. */
function step(s: typeof START, dt: number) {
  const vy = s.vy;
  if (s.phase === "lift") {
    s.held += dt;
    const turn = Math.max(0, s.held - PULL) / REP;
    const target = turn < reps - 1 ? LOW + (TOP - LOW) * (0.5 + 0.5 * Math.cos(turn * 2 * Math.PI)) : TOP;
    s.vy += (SPRING * (target - s.y) - DAMPING * s.vy) * dt;
    s.y += s.vy * dt;
    s.bendV -= 0.45 * (s.vy - vy);
  }
  if (s.phase === "fall") {
    s.vy -= GRAVITY * dt;
    s.y += s.vy * dt;
    if (s.y + s.bend * AT_PLATES <= 0 && s.vy < 0) {
      const hit = -s.vy;
      s.bendV += 0.5 * hit;
      s.tiltV += 1.6 * hit;
      s.vy = RESTITUTION * hit;
      s.y = -s.bend * AT_PLATES;
      if (s.vy < 0.12) {
        s.vy = 0;
        s.phase = "rest";
      }
    }
  }
  const hang = s.phase === "lift" ? -SAG : 0;
  s.bendV += (BEND * BEND * (hang - s.bend) - 0.18 * BEND * s.bendV) * dt;
  s.bend += s.bendV * dt;
  if (s.phase === "rest") s.y = -s.bend * AT_PLATES;
  // The floor holds the plates, however much the bar bends.
  if (s.y + s.bend * AT_PLATES < 0) {
    s.bend = -s.y / AT_PLATES;
    s.bendV = Math.max(0, s.bendV);
  }
  s.tiltV += (-WOBBLE * WOBBLE * s.tilt - 0.44 * WOBBLE * s.tiltV) * dt;
  s.tilt += s.tiltV * dt;
}

/** Nothing left to see: what still moves is less than a quarter of a pixel. */
const asleep = (s: typeof START) =>
  s.phase === "rest" && Math.abs(s.bend) < 1e-3 && Math.abs(s.bendV) < 0.03 && Math.abs(s.tilt) < 4e-3;

/** All reps done, and it just hangs there. */
const hanging = (s: typeof START) =>
  s.phase === "lift" &&
  s.held > PULL + reps * REP &&
  Math.abs(s.vy) < 2e-3 &&
  Math.abs(s.bendV) < 0.03 &&
  Math.abs(s.tilt) < 4e-3;

/** Lifts while a mouse is on it, a rep after another. A tap lifts it once. */
function useLifting() {
  const still = useReducedMotion();
  const bar = useRef<SVGPathElement>(null);
  const ends = useRef<(SVGGElement | null)[]>([]);
  const state = useRef({ ...START });
  const frame = useRef(0);
  const [done, setDone] = useState(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const counted = useRef(0);
  /** Only a new rep is worth a render. */
  const count = (reps: number) => {
    if (reps !== counted.current) setDone(reps);
    counted.current = reps;
  };

  const draw = () => {
    const { y, bend, tilt } = state.current;
    const middle = REST - y * PX;
    const drop = bend * PX;
    // The control point of a curve that is `bend` higher at the collars, and level in the middle.
    const collar = middle - drop * AT_PLATES;
    bar.current?.setAttribute(
      "d",
      `M${MIDDLE - COLLAR} ${collar}Q${MIDDLE} ${2 * middle - collar} ${MIDDLE + COLLAR} ${collar}`,
    );
    const slope = (Math.atan((2 * drop * COLLAR) / MIDDLE ** 2) * 180) / Math.PI;
    ends.current.forEach((end, i) => {
      // The left end is the right one mirrored, so both lean the same way: out.
      const side = i ? 1 : -1;
      end?.setAttribute(
        "transform",
        `translate(${MIDDLE + side * COLLAR} ${collar}) scale(${side} 1) rotate(${-slope})`,
      );
      end?.style.setProperty("--tilt", `${tilt}rad`);
    });
  };

  const run = (once: boolean) => {
    cancelAnimationFrame(frame.current);
    let last: number | null = null;
    const tick = (now: number) => {
      const s = state.current;
      const time = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      const steps = Math.max(1, Math.ceil(time / STEP));
      for (let i = 0; i < steps; i++) step(s, time / steps);
      if (s.phase === "lift") count(Math.min(reps, Math.floor((s.held - PULL) / REP + 1)));
      if (once && s.phase === "lift" && s.held > PULL + 0.25) drop();
      draw();
      if (asleep(s)) {
        state.current = { ...START };
        count(0);
        draw();
        frame.current = 0;
      } else frame.current = hanging(s) ? 0 : requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const lift = (once: boolean) => {
    state.current.phase = "lift";
    state.current.held = 0;
    run(once);
  };

  const drop = () => {
    if (state.current.phase !== "lift") return;
    state.current.phase = "fall";
    // The loop sleeps while the bar hangs still.
    if (!frame.current) run(false);
  };

  return {
    bar,
    ends,
    done,
    pointing: {
      onPointerEnter: (event: PointerEvent) => {
        if (!still && event.pointerType === "mouse") lift(false);
      },
      onPointerLeave: (event: PointerEvent) => {
        if (event.pointerType === "mouse") drop();
      },
      onClick: () => {
        if (!still && state.current.phase !== "lift") lift(true);
      },
    },
  };
}

export const Barbell = memo(function Barbell() {
  const { bar, ends, done, pointing } = useLifting();
  return (
    <Tile
      className={css.barbell}
      chartClassName={css.chart}
      saying={{ value: heavy.kg, suffix: " kg", words: "my first heavy lifts, best sets" }}
    >
      <div className={css.gym} {...pointing}>
        <svg className={css.scene} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <line className={css.floor} x2={WIDTH} y1={FLOOR} y2={FLOOR} />
          <path
            ref={bar}
            className={css.bar}
            d={`M${MIDDLE - COLLAR} ${REST}Q${MIDDLE} ${REST} ${MIDDLE + COLLAR} ${REST}`}
          />
          {[-1, 1].map((side, i) => (
            <g
              key={side}
              ref={(end) => {
                ends.current[i] = end;
              }}
              transform={`translate(${MIDDLE + side * COLLAR} ${REST}) scale(${side} 1)`}
            >
              <rect className={css.steel} x={-4} y={-3} width={SLEEVE + 4} height={6} rx={1.5} />
              <rect className={css.steel} x={-6} y={-6} width={4} height={12} rx={1.5} />
              {plates.map(({ x, size, thick, fill }, n) => (
                <rect
                  key={n}
                  className={css.plate}
                  x={x}
                  y={-size / 2}
                  width={thick}
                  height={size}
                  rx={3}
                  fill={fill}
                />
              ))}
              <rect className={css.steel} x={loaded} y={-5.5} width={6} height={11} rx={1.5} />
            </g>
          ))}
        </svg>
        <div className={css.lifts}>
          {heavy.lifts.map(({ name, reps }, i) => (
            <div key={name}>
              <div className={css.lift}>
                {name} <b>{reps}</b>
              </div>
              <div className={css.reps} style={{ gridTemplateColumns: `repeat(${most}, 1fr)` }}>
                {Array.from({ length: reps }, (_, rep) => (
                  <i key={rep} className={cn(css.rep, before[i] + rep < done && css.done)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Tile>
  );
});
