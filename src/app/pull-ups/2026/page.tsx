import type { Metadata, Viewport } from "next";
import fourByTen from "@/assets/previews/four-by-ten.webp";
import workoutTimer from "@/assets/previews/workout-timer.webp";
import wrapped from "@/assets/previews/wrapped-2026.webp";
import css from "@/components/fun/board/board.module.css";
import { Others } from "@/components/fun/board/others";
import { Board2026 } from "@/components/fun/pull-ups/board-2026";
import { Title } from "@/components/fun/pull-ups/title";
import { JsonLd } from "@/components/site/json-ld";
import { Scribble } from "@/components/site/scribble";
import { PAGES, WORKOUT_TIMER } from "@/content/profile";
import { articleGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.pullUps2026, "pull-ups-2026", "Pull-ups in 2026 by Pasha Barbashin");

export default function PullUps2026Page() {
  return (
    <>
      <JsonLd data={articleGraph(PAGES.pullUps2026, "pull-ups-2026")} />
      <Title
        video="https://www.youtube.com/watch?v=cBPtueBNMIY"
        label="From ten in a row to 10-10-10-10, the video on YouTube"
        clip="/video/four-by-ten.mp4"
        poster={fourByTen}
        start="From ten in a row"
      >
        to <span className="whitespace-nowrap">10-10-10-10</span>
      </Title>
      <p className={css.lede}>
        My first ten in a row was on 1 December 2025. Exactly a year later I did it four times in one session.
      </p>
      <Board2026 />
      <Scribble />
      <Others
        projects={[
          { name: PAGES.wrapped2026.title, href: PAGES.wrapped2026.path, preview: wrapped },
          { ...WORKOUT_TIMER, preview: workoutTimer },
        ]}
      />
    </>
  );
}
