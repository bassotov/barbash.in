"use client";

import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { xMonths } from "@/content/wrapped-2025";
import { number } from "./format";
import css from "./charts.module.css";

const last = xMonths.length - 1;
const data = xMonths.map((m, i) => ({ ...m, color: i === last ? "var(--orange)" : "var(--mid)" }));

/** A list of months with the bars drawn behind the middle column. Every bar has its number, so there is no hover. */
export function MonthBars() {
  return (
    <div className={css.months}>
      <dl>
        {data.map(({ month, impressions, exact }) => (
          <div key={month}>
            <dt>{month}</dt>
            <dd>
              {!exact && <span aria-hidden>~</span>}
              {!exact && <span className="sr-only">about </span>}
              {number.format(impressions)}
            </dd>
          </div>
        ))}
      </dl>
      <div className={css.bars} aria-hidden>
        <BarChart
          data={data}
          xDataKey="month"
          orientation="horizontal"
          aspectRatio="auto"
          className="h-full"
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          barGap={0}
          barWidth={9}
          animationDuration={0}
        >
          <Bar dataKey="impressions" colorKey="color" lineCap={2} animate={false} />
        </BarChart>
      </div>
    </div>
  );
}
