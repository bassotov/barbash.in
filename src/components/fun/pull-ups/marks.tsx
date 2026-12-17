"use client";

import { useEffect } from "react";
import { useChartHover, useChartStable } from "@/components/charts/chart-context";
import { cn } from "@/lib/utils";
import { months, NOTE } from "./data";
import css from "./pull-ups.module.css";

/* Our own marks for bklit's <BarChart>. They read its scales, so every mark of a month shares one centre line. */

function useColumns() {
  const { barScale, bandWidth = 0, yScale, innerHeight, innerWidth } = useChartStable();
  return {
    center: (month: string) => (barScale?.(month) ?? 0) + bandWidth / 2,
    bandWidth,
    y: (value: number) => yScale(value),
    floor: innerHeight,
    narrow: innerWidth / months.length < 40,
  };
}

/** The month being looked at, and the class that lets the others fall back. */
function usePicked() {
  const picked = useChartHover().hoveredBarIndex ?? null;
  return { picked, mark: (i: number) => cn(css.mark, picked !== null && picked !== i && css.faded) };
}

/** Hands the month picked on the page to the chart, so bklit's own bars fade with everything else. */
export function Follow({ month }: { month: number | null }) {
  const { setTooltipData } = useChartHover();
  useEffect(() => {
    setTooltipData(month === null ? null : { point: months[month], index: month, x: 0, yPositions: {} });
  }, [month, setTooltipData]);
  return null;
}

/** One dot per rep of the month's best set. The ones the month before did not have are orange. */
export function Reps({ dataKey }: { dataKey: "bestSet" }) {
  const { mark } = usePicked();
  const { center, bandWidth, y, floor } = useColumns();
  const pitch = floor - y(1);
  const radius = Math.min(bandWidth, pitch - 3) / 2;

  return months.map((m, i) => {
    const before = i > 0 ? months[i - 1][dataKey] : 0;
    return (
      <g key={m.month} className={mark(i)}>
        {Array.from({ length: m[dataKey] }, (_, rep) => (
          <circle
            key={rep}
            className={css.rep}
            cx={center(m.month)}
            cy={y(rep) - pitch / 2}
            r={radius}
            fill={rep >= before ? "var(--chart-1)" : "var(--chart-2)"}
            style={{ animationDelay: `${i * 55 + rep * 35}ms` }}
          />
        ))}
      </g>
    );
  });
}

/** Where the year starts and ends, and Pasha's own note from 16 October. */
export function RepLabels() {
  const { mark } = usePicked();
  const { center, bandWidth, y } = useColumns();
  const noted = months.findIndex((m) => m.month === NOTE.month);

  return (
    <>
      {[0, months.length - 1].map((i) => (
        <text key={i} className={cn(css.value, mark(i))} x={center(months[i].month)} y={y(months[i].bestSet) - 8}>
          {months[i].bestSet}
        </text>
      ))}
      <text
        className={cn(css.note, mark(noted))}
        x={center(NOTE.month) + bandWidth / 2}
        y={y(months[noted].bestSet) - 12}
      >
        {NOTE.text}
      </text>
    </>
  );
}

/** The months, under the floor. First letters only when there is no room for three. */
export function Months() {
  const { picked } = usePicked();
  const { center, floor, narrow } = useColumns();
  return months.map((m, i) => (
    <text key={m.month} className={cn(css.month, picked === i && css.current)} x={center(m.month)} y={floor + 24}>
      {narrow ? m.month[0] : m.month}
    </text>
  ));
}

const TICK = 5;

/** One dash per session, hanging under the month. */
export function Sessions({ top, label }: { top: number; label: string[] }) {
  const { picked, mark } = usePicked();
  const { center, bandWidth, floor } = useColumns();
  return months.map((m, i) => (
    <g key={m.month} className={mark(i)}>
      {Array.from({ length: m.sessions }, (_, session) => (
        <rect
          key={session}
          x={center(m.month) - bandWidth / 2}
          y={floor + top + session * TICK}
          width={bandWidth}
          height={2}
          fill="var(--chart-3)"
        />
      ))}
      {(picked === null ? label.includes(m.month) : picked === i) && (
        <text className={css.value} x={center(m.month)} y={floor + top + m.sessions * TICK + 15}>
          {m.sessions}
        </text>
      )}
    </g>
  ));
}

/** The number on top of a bar: the ones worth comparing, or the month being looked at. */
export function Totals({ label }: { label: string[] }) {
  const { picked } = usePicked();
  const { center, y } = useColumns();
  return months.map(
    (m, i) =>
      (picked === null ? label.includes(m.month) : picked === i) && (
        <text key={m.month} className={css.value} x={center(m.month)} y={y(m.reps) - 8}>
          {m.reps}
        </text>
      ),
  );
}
