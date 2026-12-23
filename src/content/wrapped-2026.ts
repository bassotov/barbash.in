import github from "./github-2026.json";
import { byDay, climbs, perMonth, quarters } from "./wrapped";

/**
 * 2026, up to 22 December. Exact, except for what LinkedIn's line and rounded user counts are: see there.
 * Names in the tiles come from here too, so a number and its words are never in two places.
 */

/** Daily GitHub contributions of both accounts, @bassotov and @PashaBCG, added up. Exact. */
export const githubDays = byDay(github.days as [string, number][]);
export const githubTotal = github.total;
export const githubMonths = perMonth(githubDays);
/** The last day in the data that has happened. */
export const githubUntil = new Date(2026, 11, 22);
export const githubSteps = quarters(githubDays);

export { pullUpSessions } from "./pull-ups-2026";

/** Best set of each lift with 80 kg on the bar, in the first two heavy sessions, 1 and 10 December. */
export const heavy = {
  kg: 80,
  lifts: [
    { name: "Deadlift", reps: 12 },
    { name: "Squat", reps: 8 },
    { name: "Bench", reps: 6 },
  ],
};

/** WHOOP Age, and what each habit adds to or takes off 30. Strength and cardio are a week's (easy is zones 1 to 3, hard 4
 *  and 5), steps a day's, sleep a night's. The steps add up to 23.5. Exact. */
export const whoopAge = {
  passport: 30,
  age: 23.5,
  younger: 6.5,
  steps: [
    { name: "VO2 max", fact: "50", years: -1.7 },
    { name: "Strength", fact: "1:37 h", years: -1.4 },
    { name: "Sleep rhythm", fact: "76%", years: -1.1 },
    { name: "Easy cardio", fact: "4 h", years: -1.1 },
    { name: "Resting pulse", fact: "54", years: -0.7 },
    { name: "Steps", fact: "10.5K", years: -0.5 },
    { name: "Sleep", fact: "7:27 h", years: -0.1 },
    { name: "Hard cardio", fact: "3 min", years: 0.1 },
  ],
};

/** Workouts WHOOP counted, by month, up to 8 December. Exact. WHOOP calls the strength workouts "Powerlifting". */
export const workoutsUntil = new Date(2026, 11, 8);
export const workouts = [
  { name: "Strength", months: [12, 12, 8, 9, 6, 7, 5, 7, 4, 3, 4, 1] },
  { name: "Runs", months: [9, 9, 4, 7, 5, 6, 6, 9, 7, 3, 11, 4] },
  { name: "Hikes", months: [0, 0, 2, 0, 1, 0, 0, 2, 9, 12, 0, 0] },
  { name: "Walks", months: [45, 20, 10, 17, 12, 19, 36, 28, 21, 28, 17, 5] },
  { name: "Other", months: [4, 1, 5, 3, 5, 18, 11, 5, 11, 7, 5, 1] },
];

/** X: followers in December 2025 and 2026, and the views of the three best posts on 22 December (the first is rounded by X). */
export const x = {
  followers: { from: 55, to: 270 },
  posts: [
    {
      what: "My first MRR ever",
      date: "2026-04-07",
      views: 36000,
      href: "https://x.com/pasha_barbashin/status/2041517120375181524",
    },
    {
      what: "My goals for 2026",
      date: "2026-01-18",
      views: 5346,
      href: "https://x.com/pasha_barbashin/status/2012986571104936315",
    },
    {
      what: "Grinding my first iOS app",
      date: "2026-06-02",
      views: 1578,
      href: "https://x.com/pasha_barbashin/status/2061810436991803723",
    },
  ],
};

/**
 * LinkedIn impressions, running total, one value a day from 22 December 2025 to 21 December 2026: LinkedIn's "past 365
 * days". Traced off the line and rounded to 100. Only the last value is exact. The ten days of 2025 are about 300 of it.
 */
const linkedinTotals = [
  100, 100, 100, 100, 200, 200, 200, 200, 200, 200, 200, 200, 1100, 2500, 3900, 4800, 5600, 5800, 6100, 6300, 6600,
  6700, 7000, 7100, 7200, 7200, 7800, 8700, 9600, 10100, 10200, 10300, 10400, 10600, 11100, 11300, 11400, 11600, 11700,
  11700, 11800, 12000, 12500, 12700, 12800, 12900, 12900, 13200, 13500, 14400, 14900, 15300, 15700, 15800, 16300, 16800,
  17800, 18400, 18900, 19300, 19500, 19900, 20400, 20700, 21000, 21200, 21500, 21700, 22000, 22600, 23000, 23400, 23800,
  24000, 24100, 24200, 24500, 24700, 24800, 24800, 25000, 25000, 27100, 29300, 32900, 35200, 36600, 37300, 37800, 39300,
  40600, 42400, 43400, 43800, 44100, 44300, 44600, 45100, 45600, 46300, 46800, 47100, 47300, 47700, 48200, 48600, 49200,
  49600, 49700, 49800, 49800, 49900, 50100, 50100, 50100, 50200, 50300, 50300, 50400, 50600, 50600, 50600, 50700, 50800,
  50900, 50900, 51100, 51100, 51100, 51200, 51300, 51500, 52200, 52300, 52700, 52800, 53000, 53000, 53200, 53500, 53800,
  54000, 54200, 54300, 54400, 54500, 54900, 55000, 55000, 55600, 55800, 56000, 56100, 56300, 56500, 57100, 57900, 58300,
  58400, 58500, 58800, 59000, 59100, 59100, 59200, 59200, 59400, 59600, 60200, 61000, 61200, 61400, 61400, 61500, 61600,
  61700, 62200, 62500, 62500, 62700, 62700, 63200, 63800, 64300, 64700, 65000, 65300, 65500, 65500, 66000, 66700, 67200,
  67400, 67700, 67700, 67800, 67900, 68100, 68200, 68200, 68300, 68300, 68300, 68700, 68700, 68900, 68900, 69100, 69100,
  69100, 69100, 69200, 69200, 69200, 69200, 69300, 69300, 69400, 69400, 69600, 69600, 69600, 69600, 69600, 69600, 69700,
  69700, 69700, 69700, 69700, 69700, 69700, 69800, 69800, 69800, 69800, 69800, 69800, 69800, 69900, 69900, 70100, 70100,
  70100, 70100, 70100, 70100, 70100, 70100, 70100, 70100, 70100, 70100, 70100, 70100, 70200, 70200, 70200, 70200, 70200,
  70200, 70200, 70200, 70200, 70200, 70300, 70300, 70300, 70300, 70300, 70300, 70300, 70600, 71200, 71400, 71700, 71800,
  71900, 72000, 72200, 72200, 72200, 72200, 72300, 72300, 72300, 72300, 72300, 72300, 72300, 72300, 72300, 72300, 72300,
  72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400, 72400,
  72400, 72400, 72500, 72500, 72500, 72500, 72500, 72500, 72500, 72500, 72500, 72500, 72500, 72700, 72700, 72900, 73000,
  73000, 73200, 73200, 73200, 73200, 73200, 73200, 73200, 73200, 73300, 73300, 73400, 73700, 74300, 75100, 76400, 76600,
  76900, 77500, 77800, 77900, 78100, 78300, 78300, 78400, 78400, 78400, 78500, 78500, 78500, 78500, 78600, 78600, 78600,
  78600, 78600, 78751,
];

export const linkedinDays = linkedinTotals.map((total, i) => ({ date: new Date(2025, 11, 22 + i), total }));
export const linkedinMonths = climbs(linkedinDays);

/** My apps: their users, rounded (Brim is on the iPhone, 280 downloads, and Water Reminder is the same idea in Chrome,
 *  170), and the dollars they earned in 2026. */
export const products = [
  { name: "Sōka", logo: "soka", users: 155, dollars: 750 },
  { name: "Brim + Water Reminder", logo: "brim", users: 450, dollars: 313 },
  { name: "Workout Timer", logo: "workoutTimer", users: 6, dollars: 62 },
  { name: "Twitter Screenshot", logo: "twitterScreenshot", users: 400, dollars: 36 },
  { name: "Meet Transcript", logo: "meetTranscript", users: 630, dollars: 0 },
] as const;

/** Every day of the year with my wife: how many of them there have been, today in London included. Stops at 365. */
export function daysTogether(now: Date) {
  const [year, month, day] = now.toLocaleDateString("en-CA", { timeZone: "Europe/London" }).split("-").map(Number);
  return Math.min(365, (Date.UTC(year, month - 1, day) - Date.UTC(2025, 11, 31)) / 86_400_000);
}

/** Spotify Wrapped: Loathe was the second most played artist. Half a per cent is one fan in two hundred. Exact. */
export const loathe = { top: 0.5 };

/** Duolingo's year in review. German score 10 means the first steps of A1. Exact. */
export const duolingo = { language: "German", minutes: 150, streak: 34, score: 10, xp: 2647, top: 25 };
