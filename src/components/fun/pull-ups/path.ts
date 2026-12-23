/* Many shapes of one colour as one path, so a tile with hundreds of them is a handful of elements. */

const short = (value: number) => Math.round(value * 100) / 100;

/** A plate: a rectangle with round corners. */
export function plate(x: number, y: number, width: number, height: number, corner: number) {
  const r = Math.min(corner, width / 2, height / 2);
  const arc = (dx: number, dy: number) => `a${short(r)} ${short(r)} 0 0 1 ${short(dx)} ${short(dy)}`;
  const across = short(width - 2 * r);
  const down = short(height - 2 * r);
  return `M${short(x + r)} ${short(y)}h${across}${arc(r, r)}v${down}${arc(-r, r)}h${-across}${arc(-r, -r)}v${-down}${arc(r, -r)}z`;
}

/** A dot, for a line with round caps. Its width is the dot's. */
export const dot = (x: number, y: number) => `M${short(x)} ${short(y)}h0`;
