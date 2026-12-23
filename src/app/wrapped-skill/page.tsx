import type { Metadata, Viewport } from "next";
import { BrowserBars } from "@/components/site/browser-bars";
import { JsonLd } from "@/components/site/json-ld";
import { Film } from "@/components/wrapped-skill/film";
import { Hero } from "@/components/wrapped-skill/hero";
import { Stage } from "@/components/wrapped-skill/stage";
import { PAGES } from "@/content/profile";
import film from "@/content/wrapped-film.json";
import { articleGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";

const { wrappedSkill } = PAGES;

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(wrappedSkill, "wrapped-skill", "I did so much this year");

/** One screen, on purpose without the site's header and footer: a title, a button and the film. The button leads to the
 *  questions, and they to a prompt. */
export default function WrappedSkillPage() {
  return (
    <>
      <BrowserBars />
      {/* As in SiteShell: Safari colours its bars and the overscroll area from these. */}
      <style>{`:root,body{background-color:var(--paper)}:root{overscroll-behavior-y:none}`}</style>
      <JsonLd data={articleGraph(wrappedSkill, "wrapped-skill")} />
      <Stage>
        <Hero title="You did more this year than you think">
          <Film label="A film: “I didn’t do much this year” turns into “I did so much this year”" sound={film.sound} wide={film.wide} />
        </Hero>
      </Stage>
    </>
  );
}
