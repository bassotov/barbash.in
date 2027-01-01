import type { Metadata, Viewport } from "next";
import tenInARow from "@/assets/previews/ten-in-a-row.webp";
import workoutTimer from "@/assets/previews/workout-timer.webp";
import wrapped from "@/assets/previews/wrapped.webp";
import css from "@/components/fun/board/board.module.css";
import { Others } from "@/components/fun/board/others";
import { Board2025 } from "@/components/fun/pull-ups/board-2025";
import { Title } from "@/components/fun/pull-ups/title";
import { JsonLd } from "@/components/site/json-ld";
import { Scribble } from "@/components/site/scribble";
import { PAGES, WORKOUT_TIMER } from "@/content/profile";
import { articleGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.pullUps2025, "pull-ups-2025", "My First 10 Pull-Ups by Pasha Barbashin");

export default function PullUps2025Page() {
  return (
    <>
      <JsonLd data={articleGraph(PAGES.pullUps2025, "pull-ups-2025")} />
      <Title
        video="https://www.youtube.com/watch?v=k2_vdUDCmJc"
        label="From zero pull-ups to ten in a row, the video on YouTube"
        clip="/video/ten-in-a-row.mp4"
        poster={tenInARow}
        start="From zero pull-ups"
      >
        to ten in a row
      </Title>
      <p className={css.lede}>
        In 2025 I defeated my nemesis. I learned how to do a straight pull-up. By December I did 10 in a row. Here’s the
        visual journey.
      </p>
      <Board2025 />
      <Scribble />
      <Others
        projects={[
          { name: PAGES.wrapped.title, href: PAGES.wrapped.path, preview: wrapped },
          { ...WORKOUT_TIMER, preview: workoutTimer },
        ]}
      />
    </>
  );
}
