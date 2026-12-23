"use client";

import { memo, useCallback, useState } from "react";
import board from "@/components/fun/board/board.module.css";
import { Section } from "@/components/fun/board/section";
import { Keys, useLetGo } from "@/components/fun/board/tile";
import {
  duolingo,
  githubDays,
  githubMonths,
  githubSteps,
  githubTotal,
  githubUntil,
  heavy,
  linkedinDays,
  linkedinMonths,
  loathe,
  products,
  pullUpSessions,
  whoopAge,
  workouts,
  x,
} from "@/content/wrapped-2026";
import { Fans } from "../fans";
import { number } from "../format";
import { GitHub } from "../github";
import { LinkedIn } from "../linkedin";
import { Age } from "./age";
import { Barbell } from "./barbell";
import { Duolingo } from "./duolingo";
import { Products } from "./products";
import { PullUps } from "./pull-ups";
import { Together } from "./together";
import { Workouts } from "./workouts";
import { X } from "./x";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const list = new Intl.ListFormat("en-GB");
const inMonth =
  (month: number) =>
  ({ date }: { date: Date }) =>
    date.getMonth() === month;

/** The tiles with months as a table, for screen readers. */
const rows = Array.from({ length: 12 }, (_, m) => ({
  name: new Date(2026, m, 1).toLocaleString("en-GB", { month: "long" }),
  github: githubMonths[m],
  linkedin: number.format(linkedinMonths.find((month) => month.m === m)?.impressions ?? 0),
  pullUps: sum(pullUpSessions.filter(inMonth(m)).flatMap(({ sets }) => sets.map(({ reps }) => reps))),
  workouts: sum(workouts.map(({ months }) => months[m])),
}));

const spoken = (m: number) => {
  const { name, github, linkedin, pullUps, workouts } = rows[m];
  return `${name}: ${github} GitHub contributions, about ${linkedin} impressions on LinkedIn, ${pullUps} pull-ups, ${workouts} activities on WHOOP`;
};

/** The whole board in words. Apart from the tiles, so it is not drawn again for every month. */
const Spelled = memo(function Spelled({ together }: { together: number }) {
  return (
    <div className="sr-only">
      <table>
        <caption>2026 by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">GitHub contributions</th>
            <th scope="col">Impressions on LinkedIn, about</th>
            <th scope="col">Pull-ups</th>
            <th scope="col">Activities on WHOOP</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, github, linkedin, pullUps, workouts }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{github}</td>
              <td>{linkedin}</td>
              <td>{pullUps}</td>
              <td>{workouts}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul>
        <li>
          My apps:{" "}
          {list.format(
            products.map(({ name, users, dollars }) => `${name} with ${users} users earned $${dollars}`),
          )}
          .
        </li>
        <li>
          WHOOP puts my age at {whoopAge.age} instead of {whoopAge.passport}:{" "}
          {list.format(whoopAge.steps.map(({ name, fact, years }) => `${name} (${fact}) ${years} years`))}.
        </li>
        <li>
          Best sets with {heavy.kg} kg: {list.format(heavy.lifts.map(({ name, reps }) => `${name} ${reps}`))}.
        </li>
        <li>
          Followers on X: {x.followers.to}, up from {x.followers.from}.
        </li>
        <li>{together} days of 2026 with Lika.</li>
        <li>
          {duolingo.streak} days of {duolingo.language} in a row on Duolingo.
        </li>
      </ul>
    </div>
  );
});

/** 2026 in tiles. Pointing at a month in one of them makes every tile with months talk about it. */
export function Board({ together }: { together: number }) {
  const [month, setMonth] = useState<number | null>(null);
  useLetGo(useCallback(() => setMonth(null), []));
  const picking = { month, onPick: setMonth };

  return (
    <>
      <div className={board.board}>
        <Keys spoken={spoken} {...picking} />
        <Section name="Projects" first />
        <GitHub
          days={githubDays}
          total={githubTotal}
          months={githubMonths}
          words="contributions on two accounts"
          steps={githubSteps}
          until={githubUntil}
          {...picking}
        />
        <Products />
        <Section name="Health" />
        <Age />
        <Barbell />
        <PullUps />
        <Workouts {...picking} />
        <Section name="Socials" />
        <X />
        <LinkedIn days={linkedinDays} months={linkedinMonths} {...picking} />
        <Together passed={together} {...picking} />
        <Section name="Fun" />
        <Fans top={loathe.top} of="Loathe" columns={20} />
        <Duolingo />
      </div>

      <Spelled together={together} />
    </>
  );
}
