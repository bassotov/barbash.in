import type { Metadata, Viewport } from "next";
import Link from "next/link";
import board from "@/components/fun/board/board.module.css";
import { SayHi } from "@/components/home/say-hi";
import { SiteShell } from "@/components/site/site-shell";
import { Maker } from "@/components/wrapped-skill/maker";
import { PAGES } from "@/content/profile";
import { pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";
import css from "../page.module.css";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.wrappedMake, "wrapped-skill", "I did so much this year");

/** For people whose AI can talk but not build: it writes the board, and this page draws it. */
export default function MakePage() {
  return (
    <SiteShell under={<SayHi />}>
      <main className={`${css.page} ${css.last}`}>
        <h1 className={board.heading}>Paste it here, and there’s your year</h1>
        <p className={board.lede}>
          Your AI wrote your year as a block of text. This turns it into your page, in your browser. I never see it. No block yet?{" "}
          <Link href={PAGES.wrappedSkill.path}>Start here</Link>.
        </p>
        <Maker />
      </main>
    </SiteShell>
  );
}
