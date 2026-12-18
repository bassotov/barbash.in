import type { CSSProperties } from "react";
import css from "@/app/home.module.css";
import { cn } from "@/lib/utils";

/*
 * A pen stroke under the list: a flat line that curls into five loops on its way across, like a signature's tail.
 * Worked out once, on the server: a point rolling along a line (x = at + b·sin t, y = −b(1 − cos t)) draws loops above
 * it wherever b is larger than a. b swells and fades across the middle, so the ends stay flat.
 */

const WIDTH = 640;
const HEIGHT = 40;
const BASE = 34;
const LOOPS = 7;
/** Where the loops start and end, as parts of the width. */
const FROM = 0.33;
const TO = 0.72;
/** How far the loops lean forward, like handwriting. */
const SLANT = 0.15;

const smooth = (x: number) => x * x * (3 - 2 * x);

function stroke() {
  const a = ((TO - FROM) * WIDTH) / (LOOPS * 2 * Math.PI);
  const b = a * 3.2;
  const points: [number, number][] = [];
  // The run-in sags a little, the run-out rises a little.
  for (let i = 0; i < 24; i++) {
    const u = i / 24;
    points.push([u * FROM * WIDTH, BASE + Math.sin(u * Math.PI) * 2]);
  }
  const steps = LOOPS * 40;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = u * LOOPS * 2 * Math.PI;
    // Grows over the first loop, shrinks over the last.
    const r = b * Math.min(smooth(Math.min(1, u * 3)), smooth(Math.min(1, (1 - u) * 3)));
    // Squashed upright, so a loop is about as wide as it is tall.
    const lift = r * 0.7 * (1 - Math.cos(t));
    points.push([FROM * WIDTH + a * t + r * Math.sin(t) + lift * SLANT, BASE - lift]);
  }
  for (let i = 1; i <= 24; i++) {
    const u = i / 24;
    points.push([(TO + u * (1 - TO)) * WIDTH, BASE - Math.sin(u * Math.PI * 0.5) * 3]);
  }
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
}

const D = stroke();

export function Scribble() {
  return (
    // Comes into focus after the last group, like the rest of the page.
    <svg className={cn(css.scribble, css.focus)} style={{ "--i": 6 } as CSSProperties} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" aria-hidden>
      <path d={D} pathLength={1} />
    </svg>
  );
}
