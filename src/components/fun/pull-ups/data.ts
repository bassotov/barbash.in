/** A year of pull-ups, 2025. */
export type Month = {
  month: string;
  name: string;
  sessions: number;
  reps: number;
  bestSet: number;
  bestDay: number;
  milestone?: { date: string; what: string };
};

export const months: Month[] = [
  { month: "Jan", name: "January", sessions: 6, reps: 0, bestSet: 0, bestDay: 0 },
  {
    month: "Feb",
    name: "February",
    sessions: 9,
    reps: 5,
    bestSet: 1,
    bestDay: 2,
    milestone: { date: "17 Feb", what: "First pull-up ever" },
  },
  { month: "Mar", name: "March", sessions: 7, reps: 15, bestSet: 1, bestDay: 3 },
  {
    month: "Apr",
    name: "April",
    sessions: 8,
    reps: 28,
    bestSet: 2,
    bestDay: 4,
    milestone: { date: "19 Apr", what: "First set of 2" },
  },
  { month: "May", name: "May", sessions: 6, reps: 29, bestSet: 2, bestDay: 6 },
  {
    month: "Jun",
    name: "June",
    sessions: 4,
    reps: 33,
    bestSet: 4,
    bestDay: 10,
    milestone: { date: "4 Jun", what: "First set of 3" },
  },
  {
    month: "Jul",
    name: "July",
    sessions: 6,
    reps: 70,
    bestSet: 5,
    bestDay: 14,
    milestone: { date: "28 Jul", what: "First set of 5" },
  },
  { month: "Aug", name: "August", sessions: 5, reps: 84, bestSet: 6, bestDay: 18 },
  { month: "Sep", name: "September", sessions: 8, reps: 151, bestSet: 7, bestDay: 22 },
  {
    month: "Oct",
    name: "October",
    sessions: 8,
    reps: 180,
    bestSet: 8,
    bestDay: 27,
    milestone: { date: "16 Oct", what: "A set of 8" },
  },
  { month: "Nov", name: "November", sessions: 9, reps: 196, bestSet: 9, bestDay: 28 },
  {
    month: "Dec",
    name: "December",
    sessions: 9,
    reps: 188,
    bestSet: 10,
    bestDay: 25,
    milestone: { date: "1 Dec", what: "First set of 10" },
  },
];

export const LAST = months.length - 1;

const sum = (list: Month[], field: "reps" | "sessions") => list.reduce((total, m) => total + m[field], 0);

export const totals = {
  reps: sum(months, "reps"),
  sessions: sum(months, "sessions"),
};

/** How many reps each month added to the best set. */
export const added = months.map((m, i) => m.bestSet - (i > 0 ? months[i - 1].bestSet : 0));

/** Reps done by the end of each month. */
export const running = months.map((_, i) => sum(months.slice(0, i + 1), "reps"));

/** The whole month was 28 reps, as many as one day in November. */
export const APR = months[3];

/** The most reps in a month and in a day. */
export const NOV = months[10];

/** What Pasha wrote down on 16 October. */
export const NOTE = { month: "Oct", text: "WTF HOW??" };
