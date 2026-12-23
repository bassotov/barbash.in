import { useEffect, useRef } from "react";

/** Slow at both ends. */
export const ease = (t: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t)))) / 2;

/** A wave through a crowd. For as long as it takes, `draw` gets the ms since it started, every frame. Not CSS: then every
 *  person has to be an element, and hundreds of those slow the whole page down. A wave that has started always gets to the end. */
export function useWave(draw: (ms: number) => void, length: number) {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return () => {
    if (frame.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let from: number | null = null;
    const tick = (now: number) => {
      from ??= now;
      draw(now - from);
      frame.current = now - from < length ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  };
}
