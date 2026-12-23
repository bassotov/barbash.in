import type { PointerEvent } from "react";

/** What part of its picture a tile is pointed at in, from 0 to 1. */
export function share(event: PointerEvent) {
  const box = event.currentTarget.getBoundingClientRect();
  return Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
}

/** The column of twelve under the pointer. */
export const across = (event: PointerEvent) => Math.min(11, Math.floor(share(event) * 12));

/** "1 pull-up in May", "2 pull-ups in May". Half a rep does not count. */
export const pullUps = (count: number, words: string) => {
  const value = Math.floor(count);
  return { value, words: `pull-up${value === 1 ? "" : "s"} ${words}` };
};
