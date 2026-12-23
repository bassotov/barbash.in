/** What both years of Wrapped do with their numbers. */

export type Day = { date: Date; count: number };

/** Days written as "2026-01-31", as dates in the reader's own time zone. */
export const byDay = (days: [iso: string, count: number][]): Day[] =>
  days.map(([iso, count]) => ({ date: new Date(`${iso}T00:00`), count }));

/** Added up by month, from January. */
export const perMonth = (days: Day[]) =>
  Array.from({ length: 12 }, (_, m) =>
    days.reduce((sum, { date, count }) => (date.getMonth() === m ? sum + count : sum), 0),
  );

/**
 * From how many contributions on each of the four oranges starts, so that each gets about a quarter of the days that
 * have any. For a year in which some days have a hundred times more than others.
 */
export const quarters = (days: Day[]) => {
  const active = days.flatMap(({ count }) => (count > 0 ? [count] : [])).sort((a, b) => a - b);
  return [1, ...[0.25, 0.5, 0.75].map((share) => active[Math.floor(active.length * share)] + 1)];
};

/** A running total on a day. */
export type Total = { date: Date; total: number };

/** What a month added to a running total, rounded to 100: from the end of day `from` to the end of day `to`. */
export type Climb = { m: number; month: string; impressions: number; from: number; to: number };

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long" });

/** A running total by month. The month it starts in is left out: the days before the first one are not known. */
export const climbs = (days: Total[]): Climb[] => {
  const ends = days.flatMap(({ date }, i) => (days[i + 1]?.date.getMonth() === date.getMonth() ? [] : [i]));
  return ends.slice(1).map((to, i) => {
    const from = ends[i];
    const { date, total } = days[to];
    const impressions = Math.round((total - days[from].total) / 100) * 100;
    return { m: date.getMonth(), month: monthName.format(date), impressions, from, to };
  });
};
