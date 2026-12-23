"use client";

import { useCallback, useState } from "react";
import board from "@/components/fun/board/board.module.css";
import { Section } from "@/components/fun/board/section";
import { Keys, useLetGo } from "@/components/fun/board/tile";
import { months as pullUps } from "@/components/fun/pull-ups/data";
import {
  githubDays,
  githubMonths,
  githubTotal,
  linkedinDays,
  linkedinMonths,
  sleepToken,
  spotify,
  whoopAge,
  xMonths,
} from "@/content/wrapped-2025";
import { Age } from "./age";
import { Best } from "./best";
import { Fans } from "./fans";
import { number } from "./format";
import { GitHub } from "./github";
import { LinkedIn } from "./linkedin";
import { Plays } from "./plays";
import { X } from "./x";

const names = Array.from({ length: 12 }, (_, m) => new Date(2025, m, 1).toLocaleString("en-GB", { month: "long" }));

/** The tiles with months as a table, for screen readers. */
const rows = names.map((name, m) => {
  const x = xMonths.find(({ month }) => month === name);
  const linkedin = linkedinMonths.find(({ month }) => month === name);
  return {
    name,
    github: githubMonths[m],
    pullUps: pullUps[m].bestSet,
    x: x && `${x.exact ? "" : "about "}${number.format(x.impressions)}`,
    linkedin: linkedin && `about ${number.format(linkedin.impressions)}`,
  };
});

const spoken = (m: number) => {
  const { name, github, pullUps, x, linkedin } = rows[m];
  return [
    `${name}: ${github} GitHub contributions`,
    `${pullUps} pull-ups in a row`,
    x && `${x} impressions on X`,
    linkedin && `${linkedin} on LinkedIn`,
  ]
    .filter(Boolean)
    .join(", ");
};

/** 2025 in tiles. Pointing at a month in one of them makes every tile with months talk about it. */
export function Board() {
  const [month, setMonth] = useState<number | null>(null);
  useLetGo(useCallback(() => setMonth(null), []));
  const picking = { month, onPick: setMonth };

  return (
    <>
      <div className={board.board}>
        <Keys spoken={spoken} {...picking} />
        <Section name="Projects" first />
        <GitHub days={githubDays} total={githubTotal} months={githubMonths} {...picking} />
        <Section name="Health" />
        <Age {...whoopAge} />
        <Best {...picking} />
        <Section name="Socials" />
        <X {...picking} />
        <LinkedIn days={linkedinDays} months={linkedinMonths} {...picking} />
        <Section name="Fun" />
        <Plays />
        <Fans top={sleepToken.top} of="Sleep Token" columns={10} />
      </div>

      <div className="sr-only">
        <table>
          <caption>2025 by month</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">GitHub contributions</th>
              <th scope="col">Most pull-ups in a row</th>
              <th scope="col">Impressions on X</th>
              <th scope="col">Impressions on LinkedIn</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, github, pullUps, x, linkedin }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{github}</td>
                <td>{pullUps}</td>
                <td>{x}</td>
                <td>{linkedin}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          {number.format(linkedinDays[linkedinDays.length - 1].total)} impressions on LinkedIn in all. My music played
          for {spotify.minutes} minutes in {spotify.countries} countries. I was in the top {sleepToken.top}% of Sleep
          Token fans. WHOOP puts my age at {whoopAge.age}.
        </p>
      </div>
    </>
  );
}
