"use client";

import { memo, type PointerEvent, useRef } from "react";
import { Tile } from "@/components/fun/board/tile";
import { x } from "@/content/wrapped-2026";
import { Logo } from "../logo";
import { ease, useWave } from "../wave";
import css from "./x.module.css";

const ROWS = 9;
const COLUMNS = Math.ceil(x.followers.to / ROWS);
/** From one row to the next. A follower is one unit wide, with the gap. */
const STEP = 1.12;

type Place = { column: number; row: number };

/** One follower, from the left end of the shoulders. */
const FOLLOWER =
  "v-0.06a0.41 0.36 0 0 1 0.82 0v0.06zm0.635 -0.685a0.225 0.225 0 1 1 -0.45 0a0.225 0.225 0 1 1 0.45 0z";
/** One hop, and how much later the next place does it, in ms. */
const HOP = 420;
const LAG = 32;

/** Up in 0.4 of the time, down in the rest. */
const hop = (t: number) => 0.5 * ease(t < 0.4 ? t / 0.4 : (1 - t) / 0.6);

/** Column by column, so the ones who came first are on the left. Everybody hops, the nearest to `from` first. */
function draw(first: number, end: number, from: Place = { column: 0, row: 0 }, ms = 0) {
  let d = "";
  for (let i = first; i < end; i++) {
    const column = Math.floor(i / ROWS);
    const row = i % ROWS;
    const wait = Math.hypot(column - from.column, row - from.row) * LAG;
    d += `M${(column + 0.09).toFixed(2)} ${((row + 1) * STEP - 0.06 - hop((ms - wait) / HOP)).toFixed(3)}${FOLLOWER}`;
  }
  return d;
}

const { from: OLD, to: ALL } = x.followers;
const still = { old: draw(0, OLD), new: draw(OLD, ALL) };

const views = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const most = Math.max(...x.posts.map((post) => post.views));

/** The best posts, each over a bar as long as its views. */
function Posts() {
  return (
    <ul className={css.posts}>
      {x.posts.map((post) => (
        <li key={post.href}>
          <a href={post.href} target="_blank" rel="noreferrer">
            <span className={css.bar} style={{ width: `${(post.views / most) * 100}%` }} />
            <span className={css.what}>{post.what}</span> <span className={css.views}>{views.format(post.views)} views</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export const X = memo(function X() {
  const old = useRef<SVGPathElement>(null);
  const fresh = useRef<SVGPathElement>(null);
  const from = useRef<Place>({ column: 0, row: 0 });
  const wave = useWave(
    (ms) => {
      old.current?.setAttribute("d", draw(0, OLD, from.current, ms));
      fresh.current?.setAttribute("d", draw(OLD, ALL, from.current, ms));
    },
    Math.hypot(COLUMNS, ROWS) * LAG + HOP,
  );
  /** The news goes round. */
  const spread = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    from.current = {
      column: ((event.clientX - box.left) / box.width) * COLUMNS,
      row: ((event.clientY - box.top) / box.height) * ROWS,
    };
    wave();
  };
  return (
    // The posts lie over the bottom of the tile, not in its picture: that is hidden from screen readers.
    <div className={css.x}>
      <Tile
        className={css.tile}
        chartClassName={css.crowd}
        logo={<Logo of="x" />}
        saying={{ value: x.followers.to, words: `followers on X, up from ${x.followers.from}` }}
      >
        <div className={css.stage} onPointerEnter={spread}>
          <svg className={css.followers} viewBox={`0 0 ${COLUMNS} ${ROWS * STEP}`}>
            <path ref={old} className={css.follower} d={still.old} />
            <path ref={fresh} className={css.new} d={still.new} />
          </svg>
        </div>
      </Tile>
      <Posts />
    </div>
  );
});
