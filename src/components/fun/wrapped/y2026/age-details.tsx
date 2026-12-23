import type { CSSProperties } from "react";
import { whoopAge } from "@/content/wrapped-2026";
import css from "./age-details.module.css";

const { passport, age, steps } = whoopAge;

/** Where each habit takes the age from, and to. */
const ages = steps.reduce((all, { years }) => [...all, all[all.length - 1] + years], [passport]);
const youngest = Math.min(...ages);
/** From the youngest he gets on the way, 0, to his passport, 1. */
const place = (years: number) => (years - youngest) / (passport - youngest);

const signed = (years: number) => `${years < 0 ? "−" : "+"}${Math.abs(years)}`;

/** Stairs from one age down to the other, a habit at a time. */
export function Details() {
  return (
    <ol className={css.stairs}>
      <li className={css.end} style={{ "--to": 1 } as CSSProperties}>
        <b>{passport}</b> <span>Passport</span>
      </li>
      {steps.map(({ name, fact, years }, i) => {
        const [from, to] = [place(ages[i]), place(ages[i + 1])];
        return (
          <li
            key={name}
            className={years < 0 ? css.younger : css.older}
            style={{ "--from": Math.min(from, to), "--to": Math.max(from, to), "--i": i } as CSSProperties}
          >
            <i />
            <span>
              {name} <small>{fact}</small>
            </span>{" "}
            <b>{signed(years)}</b>
          </li>
        );
      })}
      <li className={css.end} style={{ "--to": 0 } as CSSProperties}>
        <b>{age}</b> <span>Body</span>
      </li>
    </ol>
  );
}
