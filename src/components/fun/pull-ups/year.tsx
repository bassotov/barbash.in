"use client";

import { useReducedMotion } from "motion/react";
import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useState } from "react";
import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { cn } from "@/lib/utils";
import { type Month, months, NOTE, totals } from "./data";
import { Follow, Months, RepLabels, Reps, Sessions, Totals } from "./marks";
import css from "./pull-ups.module.css";

/** Nine sessions each: the whole point of the second chart. */
const COMPARED = ["Feb", "Nov"];

const volume = months.map((m) => ({
  ...m,
  fill: COMPARED.includes(m.month) ? "var(--chart-1)" : "var(--chart-2)",
}));

const LAST = months.length - 1;
const clamp = (i: number) => Math.max(0, Math.min(LAST, i));

function bestSetLine(i: number) {
  const now = months[i].bestSet;
  if (i === 0) return `best set ${now}`;
  const before = months[i - 1].bestSet;
  return now === before ? `best set still ${now}` : `best set ${now}, up from ${before}`;
}

const repsLine = (m: Month) =>
  `${m.reps} reps in ${m.sessions} sessions${m.reps ? `, ${m.bestDay} on the best day` : ""}`;

const note = (m: Month) => (m.month === NOTE.month ? `, “${NOTE.text}”` : "");

const milestone = (m: Month) => (m.milestone ? `${m.milestone.date}: ${m.milestone.what}${note(m)}` : "");

const spoken = (i: number) =>
  [`${months[i].name}: ${bestSetLine(i)}, ${repsLine(months[i])}`, milestone(months[i])].filter(Boolean).join(". ");

type FigureProps = {
  month: number | null;
  onPick: (month: number | null) => void;
  label: string;
  /** Says what the marks are while no month is picked. */
  caption: string;
  reading: (i: number) => string;
  className: string;
  children: ReactNode;
};

/**
 * A chart you read by month. Pointing, dragging a finger or the arrow keys pick one, and the line above
 * the chart says what happened in it, so nothing ever covers the data.
 */
function Figure({ month, onPick, label, caption, reading, className, children }: FigureProps) {
  const pick = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    onPick(clamp(Math.floor(((event.clientX - box.left) / box.width) * months.length)));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") onPick(null);
    const now = month ?? 0;
    const next: Record<string, number> = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      Home: 0,
      End: LAST,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    onPick(clamp(next[event.key]));
  };

  return (
    <figure className={css.figure}>
      <figcaption className={css.caption}>
        {month === null ? (
          caption
        ) : (
          <>
            <b>{months[month].name}</b>, {reading(month)}
          </>
        )}
      </figcaption>
      <div
        className={cn(css.chart, className)}
        data-months
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={months.length}
        aria-valuenow={(month ?? 0) + 1}
        aria-valuetext={spoken(month ?? 0)}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={(event) => event.pointerType === "mouse" && onPick(null)}
        onKeyDown={onKeyDown}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && onPick(month ?? 0)}
        onBlur={() => onPick(null)}
      >
        <div className={css.plot} aria-hidden>
          {children}
        </div>
      </div>
    </figure>
  );
}

export function Year() {
  const [month, setMonth] = useState<number | null>(null);
  const still = useReducedMotion();
  const chart = {
    xDataKey: "month",
    barGap: 0.5,
    aspectRatio: "auto",
    className: "h-full",
    animationDuration: still ? 0 : 900,
  };

  // A finger leaves the month it picked on the page. Touching anything else lets go of it.
  useEffect(() => {
    const release = (event: globalThis.PointerEvent) => {
      if (!(event.target as Element).closest("[data-months]")) setMonth(null);
    };
    document.addEventListener("pointerdown", release);
    return () => document.removeEventListener("pointerdown", release);
  }, []);

  return (
    <>
      <Figure
        month={month}
        onPick={setMonth}
        label="Best set by month"
        caption="My best set each month. A dot is a rep, and the orange ones are new."
        reading={bestSetLine}
        className={css.sets}
      >
        <BarChart data={months} margin={{ top: 28, right: 0, bottom: 34, left: 0 }} {...chart}>
          <Reps dataKey="bestSet" />
          <RepLabels />
          <Months />
          <Follow month={month} />
        </BarChart>
      </Figure>

      <ul className={css.dates}>
        {months.map(
          (m, i) =>
            m.milestone && (
              <li
                key={m.month}
                data-months
                className={cn(month !== null && months[month].milestone && month !== i && css.behind)}
                onPointerEnter={() => setMonth(i)}
                onPointerLeave={(event) => event.pointerType === "mouse" && setMonth(null)}
              >
                <span>{m.milestone.date}</span>
                {m.milestone.what}
              </li>
            ),
        )}
      </ul>

      <p className={css.text}>
        I did not train more. It was four to nine sessions a month all year, and nine sessions meant 5&nbsp;reps in
        February and 196 in November. On one day in November I did 28, the same as in all of&nbsp;April.
      </p>

      <Figure
        month={month}
        onPick={setMonth}
        label="Reps and sessions by month"
        caption={`${totals.reps} reps above the months, ${totals.sessions} sessions below.`}
        reading={(i) => repsLine(months[i])}
        className={css.volume}
      >
        <BarChart data={volume} margin={{ top: 28, right: 0, bottom: 106, left: 0 }} {...chart}>
          <Bar dataKey="reps" colorKey="fill" fill="var(--chart-2)" lineCap={3} fadedOpacity={0.25} />
          <Totals label={COMPARED} />
          <Months />
          <Sessions top={40} label={COMPARED} />
          <Follow month={month} />
        </BarChart>
      </Figure>

      <div className="sr-only">
        <table>
          <caption>Pull-ups by month, 2024</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Sessions</th>
              <th scope="col">Reps</th>
              <th scope="col">Best set</th>
              <th scope="col">Best day</th>
              <th scope="col">Milestone</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month}>
                <th scope="row">{m.name}</th>
                <td>{m.sessions}</td>
                <td>{m.reps}</td>
                <td>{m.bestSet}</td>
                <td>{m.bestDay}</td>
                <td>{milestone(m)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
