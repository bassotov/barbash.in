"use client";

import { curveLinear } from "d3-shape";
import { useChartStable } from "@/components/charts/chart-context";
import { Line, LineChart } from "@/components/charts/line-chart";
import { ChartTooltip } from "@/components/charts/tooltip";
import { linkedinDays, linkedinSteps } from "@/content/wrapped-2025";
import { dayMonth, number } from "./format";
import css from "./charts.module.css";

const first = linkedinDays[0];
const end = linkedinDays[linkedinDays.length - 1];
const start = linkedinSteps[0];
const lastZero = linkedinDays[linkedinDays.indexOf(start) - 1];

const about = (total: number) => (total === 0 || total === end.total ? "" : "~") + number.format(total);

/** The baseline where the line leaves it, a dot on every Tuesday, and the only labels the line needs. */
function Notes() {
  const { xScale, yScale, innerWidth, innerHeight } = useChartStable();
  const below = innerHeight + 24;
  return (
    <g className={css.notes}>
      <line x1={xScale(lastZero.date)} x2={innerWidth} y1={innerHeight} y2={innerHeight} />
      {linkedinSteps.map(({ date, total }) => (
        <circle key={total} cx={xScale(date)} cy={yScale(total)} r={4} />
      ))}
      <text className={css.total} x={innerWidth} y={yScale(end.total) - 14} textAnchor="end">
        {number.format(end.total)}
      </text>
      <text x={0} y={below}>
        27 Sep
      </text>
      <text x={xScale(start.date)} y={below}>
        21 Oct
      </text>
      <text x={innerWidth} y={below} textAnchor="end">
        25 Dec
      </text>
    </g>
  );
}
/** Tells bklit to draw this above the line and outside its clip. */
Notes.__isPostOverlay = true;

export function TuesdayLine() {
  return (
    <figure className="relative">
      <div className={css.line} aria-hidden>
        <LineChart
          data={linkedinDays}
          aspectRatio="auto"
          className="h-full"
          margin={{ top: 16, right: 0, bottom: 32, left: 0 }}
          animationDuration={0}
          yDomainTween={false}
          // bklit turns off touch scrolling over the chart; a thumb on it must still scroll the page.
          style={{ touchAction: "pan-y" }}
        >
          <Line
            dataKey="total"
            curve={curveLinear}
            stroke="var(--ink)"
            strokeWidth={1.75}
            fadeEdges={false}
            showHighlight={false}
            animate={false}
          />
          <Notes />
          <ChartTooltip
            showDatePill={false}
            dotSize={3.5}
            dotHaloScale={0}
            indicatorColor="var(--mid)"
            // Gone before it reaches the height of the total.
            indicatorFadeEdges="top"
            indicatorFadeLength={45}
            // Just above the baseline: under the line, clear of the total.
            topOffset={130}
            className={css.tip}
            content={({ point }) => `${dayMonth.format(point.date as Date)}: ${about(point.total as number)}`}
          />
        </LineChart>
      </div>
      <div className="sr-only">
        <table>
          <caption>
            LinkedIn impressions, running total, on each Tuesday the line steps up. Zero from{" "}
            {dayMonth.format(first.date)} to {dayMonth.format(lastZero.date)}. All but the last are approximate.
          </caption>
          <tbody>
            {[...linkedinSteps, end].map(({ date, total }) => (
              <tr key={total}>
                <th scope="row">{dayMonth.format(date)}</th>
                <td>{total === end.total ? number.format(total) : `about ${number.format(total)}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
