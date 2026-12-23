import { createContext, type PointerEvent } from "react";

/** The month being looked at, from 0, shared by the tiles that have months. */
export type Picking = { month: number | null; onPick: (month: number | null) => void };

/** The month, for the marks inside a chart. They ask for it here so the chart around them can stay as it is: drawing
 *  that again for every month under the pointer is slow. */
export const Month = createContext<number | null>(null);

/** The month at `x`, where all twelve share the width of the box. */
export const monthAt = (x: number, box: DOMRect) =>
  Math.max(0, Math.min(11, Math.floor(((x - box.left) / box.width) * 12)));

/** The same, of the picture under the pointer. */
export const monthUnder = (event: PointerEvent) =>
  monthAt(event.clientX, event.currentTarget.getBoundingClientRect());
