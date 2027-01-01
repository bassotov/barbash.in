import type { Metadata, Viewport } from "next";
import workoutTimer from "@/assets/previews/workout-timer.webp";
import wrapped from "@/assets/previews/wrapped-2026.webp";
import css from "@/components/fun/board/board.module.css";
import { Others } from "@/components/fun/board/others";
import { BoardAll } from "@/components/fun/pull-ups/board-all";
import all from "@/components/fun/pull-ups/all.module.css";
import { VideoLink } from "@/components/fun/pull-ups/video-link";
import { VIDEO_2025, VIDEO_2026 } from "@/components/fun/pull-ups/videos";
import { JsonLd } from "@/components/site/json-ld";
import { Scribble } from "@/components/site/scribble";
import { PAGES, WORKOUT_TIMER } from "@/content/profile";
import { articleGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.pullUps, "pull-ups", "Pull-ups by Pasha Barbashin");

export default function PullUpsPage() {
  return (
    <>
      <JsonLd data={articleGraph(PAGES.pullUps, "pull-ups")} />
      <h1 className={css.heading}>
        From zero pull-ups to <span className="whitespace-nowrap">10-10-10-10</span>
      </h1>
      <p className={css.lede}>
        In January 2025 I couldn’t do a single pull-up. In December 2026 I did four sets of ten.
      </p>
      <ul className={all.videos}>
        <li>
          <VideoLink video={VIDEO_2025} start="2025, ten in a row" />
        </li>
        <li>
          <VideoLink video={VIDEO_2026} start="2026, four sets of ten" />
        </li>
      </ul>
      <BoardAll />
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
