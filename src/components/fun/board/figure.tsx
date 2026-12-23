"use client";

import { memo, useLayoutEffect, useMemo, useRef } from "react";
import css from "./board.module.css";

type FigureProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  format?: Intl.NumberFormatOptions;
  animated?: boolean;
};

/** A digit, or a sign that stays in one piece. The key is its place in the number, so a digit rolls to the next one there. */
type Char = { key: string; text: string; digit: boolean };

function split({ value, prefix, suffix, format }: FigureProps): Char[] {
  const parts = new Intl.NumberFormat("en-GB", format).formatToParts(value);
  const chars = parts.flatMap(({ type, value }) =>
    (type === "integer" || type === "fraction" ? [...value] : [value]).map((text) => ({ type: type as string, text })),
  );
  if (prefix) chars.unshift({ type: "prefix", text: prefix });
  if (suffix) chars.push({ type: "suffix", text: suffix });

  let place = chars.filter(({ type }) => type === "integer").length;
  const seen: Record<string, number> = {};
  return chars.map(({ type, text }) => {
    if (type === "integer") place--;
    // Whole numbers count from the right: the ones stay the ones when a thousand comes in front of them.
    const n = type === "integer" || type === "group" ? place : (seen[type] = (seen[type] ?? 0) + 1);
    return { key: type + n, text, digit: type === "integer" || type === "fraction" };
  });
}

const TIMING = { duration: 900, easing: "cubic-bezier(0.3, 0.55, 0.05, 1)" };
const FADE = { duration: 450, easing: "ease-out" };
/** From one digit to the next one on a strip, in px. Also in the CSS. */
const LINE = 56;
/** Changes that follow each other faster than this, in ms, are somebody moving across the months. */
const HURRY = 150;

const widths = new Map<string, number>();
/** How wide a character is. Measured off the page, because asking the page would make it lay itself out for every tile. */
function widthOf(text: string, figure: HTMLElement) {
  let width = widths.get(text);
  if (width === undefined) {
    const { fontWeight, fontSize, fontFamily, letterSpacing } = getComputedStyle(figure);
    const pen = document.createElement("canvas").getContext("2d");
    if (!pen) return 0;
    pen.font = `${fontWeight} ${fontSize} ${fontFamily}`;
    width = pen.measureText(text).width + text.length * (parseFloat(letterSpacing) || 0);
    widths.set(text, width);
  }
  return width;
}

/** The middle of every character. */
function middles(chars: Char[], figure: HTMLElement) {
  let x = 0;
  return new Map(
    chars.map(({ key, text }) => {
      const width = widthOf(text, figure);
      x += width;
      return [key, x - width / 2];
    }),
  );
}

/** Something on its way, and how far it had to go. */
type Move = { by: number; animation: Animation; end: () => void };
type Moves = Map<string, Move>;

/** How far it still is. */
const left = (move?: Move) =>
  move ? move.by * (1 - (move.animation.effect?.getComputedTiming().progress ?? 1)) : 0;

function start(moves: Moves, key: string, by: number, animation: Animation, clean?: () => void) {
  const end = () => {
    animation.cancel();
    clean?.();
    if (moves.get(key)?.animation === animation) moves.delete(key);
  };
  animation.onfinish = end;
  moves.set(key, { by, animation, end });
}

/** Rolls to a digit from `by` digits before it. Only transforms, so it runs off the main thread. */
function spin(moves: Moves, key: string, char: Element, to: number, by: number) {
  moves.get(key)?.end();
  const from = to - by;
  const first = Math.floor(Math.min(from, to));
  const strip = document.createElement("span");
  strip.className = css.strip;
  strip.textContent = Array.from(
    { length: Math.ceil(Math.max(from, to)) - first + 1 },
    (_, i) => (((first + i) % 10) + 10) % 10,
  ).join("\n");
  char.append(strip);
  char.classList.add(css.rolling);
  const at = (digit: number) => `translateY(${(first - digit) * LINE}px)`;
  start(moves, key, by, strip.animate({ transform: [at(from), at(to)] }, TIMING), () => {
    strip.remove();
    char.classList.remove(css.rolling);
  });
}

function slide(moves: Moves, key: string, char: Element, by: number) {
  moves.get(key)?.end();
  if (Math.abs(by) < 0.1) return;
  start(moves, key, by, char.animate({ transform: [`translateX(${by}px)`, "none"] }, TIMING));
}

/** From one number to another, the way `trend` points. */
function roll(moves: Moves, figure: HTMLElement, before: Char[], after: Char[], trend: number) {
  const were = middles(before, figure);
  const are = middles(after, figure);
  const digits = new Map(before.map(({ key, text }) => [key, Number(text)]));
  const turn = (from: number, to: number) => {
    const by = to - from;
    return by * trend < 0 ? by + 10 * trend : by;
  };

  // From the right, so what is new comes in with its neighbour there, and what is gone leaves with it.
  let along = 0;
  for (let i = after.length - 1; i >= 0; i--) {
    const { key, text, digit } = after[i];
    const char = figure.children[i];
    const was = were.get(key);
    if (was !== undefined) along = was - are.get(key)! + left(moves.get(`${key} x`));
    slide(moves, `${key} x`, char, along);
    if (was === undefined) char.animate({ opacity: [0, 1] }, FADE);
    if (!digit) continue;
    const by = turn(digits.get(key) ?? 0, Number(text));
    if (by) spin(moves, key, char, Number(text), by + left(moves.get(key)));
  }

  along = 0;
  const gone = figure.lastElementChild!;
  for (const { key, text, digit } of before.toReversed()) {
    const was = were.get(key)!;
    if (are.has(key)) {
      along = are.get(key)! - was;
      continue;
    }
    const char = document.createElement("span");
    char.className = css.char;
    char.textContent = text;
    char.style.left = `${was - widthOf(text, figure) / 2}px`;
    gone.append(char);
    char.animate({ transform: ["none", `translateX(${along}px)`] }, TIMING);
    start(moves, `${key} gone`, 0, char.animate({ opacity: [1, 0] }, { ...FADE, fill: "forwards" }), () => char.remove());
    if (digit && Number(text)) spin(moves, `${key} zero`, char, 0, turn(Number(text), 0));
  }
}

/** A number whose digits roll to the next one. Not while the months fly by under the pointer: then it only changes. */
export const Figure = memo(function Figure({ value, prefix, suffix, format, animated = true }: FigureProps) {
  const figure = useRef<HTMLSpanElement>(null);
  const chars = useMemo(() => split({ value, prefix, suffix, format }), [value, prefix, suffix, format]);
  const said = chars.map(({ text }) => text).join("");
  const last = useRef({ chars, said, value, at: -Infinity });
  const moves = useRef<Moves>(new Map());

  useLayoutEffect(() => {
    const was = last.current;
    if (was.said === said) return;
    const at = performance.now();
    last.current = { chars, said, value, at };
    if (
      animated &&
      at - was.at > HURRY &&
      figure.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      roll(moves.current, figure.current, was.chars, chars, Math.sign(value - was.value));
    else for (const { end } of [...moves.current.values()]) end();
  }, [animated, chars, said, value]);

  return (
    <span ref={figure} className={css.figure} role="img" aria-label={said}>
      {chars.map(({ key, text }) => (
        <span key={key} className={css.char}>
          {text}
        </span>
      ))}
      {/* What is no longer in the number fades out in here. */}
      <span className={css.gone} />
    </span>
  );
});
