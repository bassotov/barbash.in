"use client";

import { type AnimationEvent, type CSSProperties, memo, type PointerEvent, useCallback, useState } from "react";
import board from "@/components/fun/board/board.module.css";
import { Tile, useLetGo } from "@/components/fun/board/tile";
import { products } from "@/content/wrapped-2026";
import { cn } from "@/lib/utils";
import { number } from "../format";
import { Logos, Mark } from "../logo";
import css from "./products.module.css";

/** Users to a person in the picture, and dollars to a coin. */
const TEN = 10;
/** People, or coins, to a row: on a wide tile, and on a phone. */
const WIDE = 9;
const NARROW = 6;
/** From one row to the next. A person and a coin are one unit wide, with the gap. */
const STEP = 1.08;

const users = products.reduce((sum, product) => sum + product.users, 0);
const dollars = products.reduce((sum, product) => sum + product.dollars, 0);

/** From the left end of the shoulders, and from the left of the coin. */
const PERSON = "v-0.06a0.41 0.36 0 0 1 0.82 0v0.06zm0.635 -0.685a0.225 0.225 0 1 1 -0.45 0a0.225 0.225 0 1 1 0.45 0z";
const COIN = "a0.41 0.41 0 1 1 0.82 0a0.41 0.41 0 1 1 -0.82 0z";

/** One path a row, the row nearest to the logo first. What is left over stands in the middle of the last one. */
function rows(count: number, across: number, mark: string) {
  return Array.from({ length: Math.ceil(count / across) }, (_, row) => {
    const here = Math.min(across, count - row * across);
    const left = (across - here) / 2 + 0.09;
    return Array.from({ length: here }, (_, i) => `M${(left + i).toFixed(2)} 0${mark}`).join("");
  });
}

const drawn = products.map((product) => {
  // Even six people are somebody.
  const people = Math.ceil(product.users / TEN);
  const coins = Math.round(product.dollars / TEN);
  return {
    ...product,
    sizes: [WIDE, NARROW].map((across) => ({
      across,
      people: rows(people, across, PERSON),
      coins: rows(coins, across, COIN),
    })),
  };
});

const styles: Record<number, string> = { [WIDE]: css.wide, [NARROW]: css.narrow };
const nth = (i: number) => ({ "--i": i }) as CSSProperties;

type PileProps = { rows: string[]; across: number; up?: boolean };

/** Away from the logo: people up, coins down. */
function Pile({ rows, across, up }: PileProps) {
  if (!rows.length) return null;
  const height = rows.length * STEP;
  return (
    <svg
      className={cn(up ? css.people : css.coins, styles[across])}
      viewBox={`0 0 ${across} ${height.toFixed(2)}`}
      style={{ "--across": across, "--rows": rows.length * STEP } as CSSProperties}
    >
      {rows.map((d, row) => (
        <g key={row} transform={`translate(0 ${(up ? height - row * STEP - 0.05 : (row + 0.5) * STEP).toFixed(2)})`}>
          <g className={css.row} style={nth(row)}>
            <path d={d} />
          </g>
        </g>
      ))}
    </svg>
  );
}

type ProductProps = { product: (typeof drawn)[number]; pointed: boolean; onPoint: (name: string | null) => void };

/** A logo with the people who use it above, and what they paid below. */
function Product({ product, pointed, onPoint }: ProductProps) {
  const { name, logo, users, dollars, sizes } = product;
  // Not :hover, so whoever has jumped always lands.
  const [jumping, setJumping] = useState(false);
  const point = () => {
    setJumping(true);
    onPoint(name);
  };
  const land = (event: AnimationEvent) => {
    if (!event.currentTarget.getAnimations({ subtree: true }).length) setJumping(false);
  };
  return (
    <div
      className={cn(css.product, jumping && css.jumping, pointed && css.pointed)}
      onPointerEnter={point}
      onPointerDown={point}
      onPointerLeave={(event: PointerEvent) => event.pointerType === "mouse" && onPoint(null)}
      onAnimationEnd={land}
    >
      <div className={css.users}>
        <div className={css.name}>{name}</div>
        <div className={css.count}>{users}</div>
        {sizes.map(({ across, people }) => (
          <Pile key={across} rows={people} across={across} up />
        ))}
      </div>
      <Mark of={logo} className={css.logo} />
      <div className={css.dollars}>
        {sizes.map(({ across, coins }) => (
          <Pile key={across} rows={coins} across={across} />
        ))}
        <div className={css.count}>${number.format(dollars)}</div>
      </div>
    </div>
  );
}

export const Products = memo(function Products() {
  const [pointed, setPointed] = useState<string | null>(null);
  useLetGo(
    useCallback(() => setPointed(null), []),
    `.${css.product}`,
  );
  return (
    <Tile
      className={cn(board.wide, css.products)}
      chartClassName={css.chart}
      plotClassName={css.plot}
      logo={<Logos of={["revenuecat", "polar", "paddle"]} />}
      // The stores round the counts, so their sum is rounded too.
      saying={{
        value: dollars,
        prefix: "$",
        words: `from about ${number.format(Math.round(users / 100) * 100)} users of my apps`,
      }}
    >
      <div className={css.shelf}>
        {drawn.map((product) => (
          <Product key={product.name} product={product} pointed={pointed === product.name} onPoint={setPointed} />
        ))}
      </div>
    </Tile>
  );
});
