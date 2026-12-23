import type { Metadata, Viewport } from "next";
import pullUps from "@/assets/previews/pull-ups-2025.webp";
import workoutTimer from "@/assets/previews/workout-timer.webp";
import css from "@/components/fun/board/board.module.css";
import { Others } from "@/components/fun/board/others";
import { Board } from "@/components/fun/wrapped/board";
import { JsonLd } from "@/components/site/json-ld";
import { Scribble } from "@/components/site/scribble";
import { PAGES, WORKOUT_TIMER } from "@/content/profile";
import { articleGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.wrapped, "wrapped", "2025 Wrapped by Pasha Barbashin");

export default function Wrapped2025Page() {
  return (
    <>
      <JsonLd data={articleGraph(PAGES.wrapped, "wrapped")} />
      <h1 className={css.heading}>2025, the year I started coding</h1>
      <p className={css.lede}>I also launched three projects and had my music played in three countries.</p>
      <Board />
      <Scribble />
      <Others
        projects={[
          { name: "My First 10 Pull-Ups", href: PAGES.pullUps2025.path, preview: pullUps },
          { ...WORKOUT_TIMER, preview: workoutTimer },
        ]}
      />
    </>
  );
}
