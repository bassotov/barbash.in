import github from "./github-2025.json";
import { byDay, climbs, perMonth } from "./wrapped";

/**
 * 2025, read off the year-end screenshots of five services.
 * Exact: everything from GitHub, WHOOP and Spotify; X in October; the LinkedIn total on 25 December.
 * Everything else on X and LinkedIn is measured off the line in a picture, so it is rounded and the page shows it
 * with "~" or "about".
 */

/** Daily GitHub contributions. Exact. */
export const githubDays = byDay(github.days as [string, number][]);
export const githubTotal = github.total;

/** The same, by month, from January. Exact. */
export const githubMonths = perMonth(githubDays);

/** How old WHOOP says the body is, and how much younger than Pasha that is. Exact. */
export const whoopAge = { age: 26.1, younger: 2.8 };

/** Spotify for Artists: Pasha's own music in 2025. Exact. How the plays split between the listeners is not known. */
export const spotify = { listeners: 3, countries: 3, plays: 18, minutes: 42 };

/** Spotify Wrapped, as a listener: among the top per cent of the band's fans. Exact. */
export const sleepToken = { top: 1 };

/**
 * Impressions on X per month. Only October is printed on the picture (3,617). The same scale reads October as 3,617,
 * so the other months are good to about 100; December is cut by the edge of the plot and rounded to the thousand.
 */
export const xMonths = [
  { month: "July", impressions: 300 },
  { month: "August", impressions: 1100 },
  { month: "September", impressions: 3000 },
  { month: "October", impressions: 3617, exact: true },
  { month: "November", impressions: 5300 },
  { month: "December", impressions: 19000 },
];

/**
 * LinkedIn impressions, running total, one value a day from 27 September to 25 December.
 * Traced off the line and rounded to 100. Only the last value is exact. The line lies on zero up to 20 October.
 */
const linkedinTotals = [
  ...Array<number>(24).fill(0),
  ...[3100, 4500, 4900, 5100, 5300, 5700, 6100], // from Tuesday 21 October, one line a week
  ...[7300, 7900, 8200, 8400, 8500, 8700, 8900],
  ...[10700, 11300, 11700, 11900, 12100, 12300, 12600],
  ...[13200, 13400, 13600, 13700, 13800, 13900, 14100],
  ...[14700, 14900, 15100, 15200, 15300, 15300, 15400],
  ...[15900, 16100, 16100, 16200, 16300, 16400, 16500],
  ...[17000, 17200, 17400, 17700, 17900, 18000, 18100],
  ...[18500, 18800, 19100, 19400, 19500, 19600, 19700],
  ...[20200, 20400, 20500, 20500, 20500, 20500, 20500],
  ...[20600, 20600, 20644],
];

export const linkedinDays = linkedinTotals.map((total, i) => ({ date: new Date(2025, 8, 27 + i), total }));

/** The same by month. September is left out: four days of zero. */
export const linkedinMonths = climbs(linkedinDays);
