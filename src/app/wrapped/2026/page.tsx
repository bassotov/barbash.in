import type { Metadata, Viewport } from "next";
import pullUps from "@/assets/previews/pull-ups-2026.webp";
import workoutTimer from "@/assets/previews/workout-timer.webp";
import css from "@/components/fun/board/board.module.css";
import { Others } from "@/components/fun/board/others";
import { Board } from "@/components/fun/wrapped/y2026/board";
import { JsonLd } from "@/components/site/json-ld";
import { Scribble } from "@/components/site/scribble";
import { PAGES, WORKOUT_TIMER } from "@/content/profile";
import { daysTogether } from "@/content/wrapped-2026";
import { articleGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";

/** A new day fills a new heart. */
export const revalidate = 3600;

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.wrapped2026, "wrapped-2026", "2026 Wrapped by Pasha Barbashin");

export default function Wrapped2026Page() {
  return (
    <>
      <JsonLd data={articleGraph(PAGES.wrapped2026, "wrapped-2026")} />
      <h1 className={css.heading}>2026, from zero to something</h1>
      <p className={css.lede}>My first dollars from my own apps, my first iPhone app and 6.5 years off my age, says WHOOP.</p>
      <Board together={daysTogether(new Date())} />
      <Scribble />
      <Others
        projects={[
          { name: "10×4 Pull-Ups", href: PAGES.pullUps2026.path, preview: pullUps },
          { ...WORKOUT_TIMER, preview: workoutTimer },
        ]}
      />
    </>
  );
}
