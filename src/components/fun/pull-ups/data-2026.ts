import { type PullUpSet, pullUpSessions } from "@/content/pull-ups-2026";
import { type Month, months as months2025, totals as totals2025 } from "./data";

/** What the year was for: four sets of this many. */
export const GOAL = 10;
export const isTen = ({ reps, kg }: PullUpSet) => reps >= GOAL && kg === 0;

const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });
const dayShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const monthName = new Intl.DateTimeFormat("en-GB", { month: "long" });

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export const sessions = pullUpSessions.map(({ date, sets }) => ({
  key: date.toISOString(),
  day: dayMonth.format(date),
  short: dayShort.format(date),
  month: date.getMonth(),
  sets,
  reps: sum(sets.map(({ reps }) => reps)),
  tens: sets.filter(isTen).length,
  kg: Math.max(...sets.map(({ kg }) => kg)),
}));
export type Session = (typeof sessions)[number];

/** Without weight. */
const bestOf = ({ sets }: Session) => Math.max(0, ...sets.map(({ reps, kg }) => (kg === 0 ? reps : 0)));

/** The first session that got somewhere new. */
const first = (what: string, got: (session: Session) => boolean) => ({ what, session: sessions.find(got) });

const RECORD = Math.max(...sessions.map(bestOf));

/** Every weight that was the heaviest so far, and when it first hung on the belt. */
export const weights = sessions.flatMap(({ kg, month }, i) =>
  kg > Math.max(0, ...sessions.slice(0, i).map((session) => session.kg)) ? [{ kg, month }] : [],
);

/** One a month, so the earlier ones in this list win. */
const milestones = [
  ...weights.map(({ kg }) => first(`First set with ${kg} kg`, (session) => session.kg === kg)),
  first(`First set of ${RECORD}`, (session) => bestOf(session) === RECORD),
  first("10-10-10-10", ({ tens }) => tens === 4),
  first("First 10-10-10", ({ tens }) => tens === 3),
];

export type Month2026 = Month & {
  /** Sets of ten. */
  tens: number;
  /** The most weight on the belt. */
  kg: number;
  /** The session with the most reps. Of equal ones, the one with more tens, then the later one. */
  best: Session;
};

/** The same figures as for 2025, but added up from the log. One set was nine and a half, so reps are only whole once
 *  they are rounded down on the page. */
export const months: Month2026[] = Array.from({ length: 12 }, (_, month) => {
  const own = sessions.filter((session) => session.month === month);
  const name = monthName.format(new Date(2026, month));
  const milestone = milestones.find(({ session }) => session?.month === month);
  const best = own.reduce((most, session) =>
    (session.reps - most.reps || session.tens - most.tens) >= 0 ? session : most,
  );
  return {
    month: name.slice(0, 3),
    name,
    sessions: own.length,
    reps: sum(own.map(({ reps }) => reps)),
    bestSet: Math.max(...own.map(bestOf)),
    bestDay: best.reps,
    best,
    tens: sum(own.map(({ tens }) => tens)),
    kg: Math.max(...own.map(({ kg }) => kg)),
    milestone: milestone?.session && { date: milestone.session.short, what: milestone.what },
  };
});

export const totals = {
  reps: sum(months.map(({ reps }) => reps)),
  sessions: sessions.length,
  tens: sum(months.map(({ tens }) => tens)),
};

/** The most reps in one set, and the session it was in. */
export const record = { reps: RECORD, session: sessions.find((session) => bestOf(session) === RECORD)! };

/** Reps done by the end of each month. */
export const running = months.map((_, i) => sum(months.slice(0, i + 1).map(({ reps }) => reps)));

/** Both years in one row, for the page with all of it. */
export const all = [
  ...months2025.map((month) => ({ ...month, year: 2025 })),
  ...months.map((month) => ({ ...month, year: 2026 })),
].map((month) => ({ ...month, key: `${month.month} ${month.year}`, name: `${month.name} ${month.year}` }));

export const allRunning = all.map((_, i) => sum(all.slice(0, i + 1).map(({ reps }) => reps)));
export const allSessions = totals2025.sessions + totals.sessions;
