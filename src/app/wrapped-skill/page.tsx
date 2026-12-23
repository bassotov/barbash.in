import { Plus } from "lucide-react";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import board from "@/components/fun/board/board.module.css";
import { SayHi } from "@/components/home/say-hi";
import { JsonLd } from "@/components/site/json-ld";
import { SiteShell } from "@/components/site/site-shell";
import { Boards } from "@/components/wrapped-skill/boards";
import { CopyPrompt, SendToComputer } from "@/components/wrapped-skill/copy-prompt";
import { Film } from "@/components/wrapped-skill/film";
import { PAGES } from "@/content/profile";
import film from "@/content/wrapped-film.json";
import { BOARDS, LINK, PROMPT, SKILL_HREF, TOOLS } from "@/content/wrapped-skill";
import { articleGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";
import css from "./page.module.css";

const { wrappedSkill, wrapped2026 } = PAGES;

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(wrappedSkill, "wrapped-skill", "I did so much this year");

/** Watch, copy, paste. Everything under the button is for whoever wants to know more first. */
export default function WrappedSkillPage() {
  return (
    <SiteShell under={<SayHi />}>
      <JsonLd data={articleGraph(wrappedSkill, "wrapped-skill")} />
      <main className={css.page}>
        <h1 className={board.heading}>You did more this year than you think</h1>
        <Film label="A film: “I didn’t do much this year” turns into “I did so much this year”" sound={film.sound} wide={film.wide} />
        <div className={css.first}>
          <CopyPrompt prompt={PROMPT}>
            <p>Everybody says they didn’t do much. This has your AI ask about your year, count it, and make one page of it you’d be happy to post. It’s free.</p>
          </CopyPrompt>
          <SendToComputer link={LINK} title={wrappedSkill.title} />
        </div>

        <section className={css.block}>
          <h2>Same start, three different years</h2>
          <p>
            I made these people up. The real one is <Link href={wrapped2026.path}>mine</Link>. The boards are live, so point at something.
          </p>
          <Boards boards={BOARDS} />
        </section>

        <section className={css.block}>
          <h2>How it goes</h2>
          <ol className={css.steps}>
            <li>
              <b>It remembers</b> Your AI says what it already knows about your year. You strike what’s wrong.
            </li>
            <li>
              <b>You tap</b> A few quick questions, then a line on what mattered. Screenshots, usernames and “about forty, I think” all count.
            </li>
            <li>
              <b>You decide</b> It shows you a plan before it builds: which numbers, how they’re drawn, what’s left out. Then you pick the look by eye.
            </li>
            <li>
              <b>You keep</b> The page, as one file. And pictures to post: a poster, a card for every number, a carousel.
            </li>
          </ol>
        </section>

        <section className={css.block}>
          <h2 id="where">Where to paste it</h2>
          <div className={css.tools}>
            {TOOLS.map(({ name, how, open, keep, link }) => (
              <details key={name} name="where">
                <summary>
                  {name}
                  <Plus aria-hidden />
                </summary>
                <div>
                  <p>{how}</p>
                  {open && (
                    <p className={css.desktop}>
                      <a href={open.href}>{open.label}</a>
                    </p>
                  )}
                  {link && (
                    <p>
                      <a href={link.href}>{link.label}</a>
                    </p>
                  )}
                  {keep && (
                    <p>
                      {keep.how} {keep.code && <code>{keep.code}</code>}
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className={css.block}>
          <h2>The prompt, before you trust it</h2>
          <p>
            It sends your AI to <a href={SKILL_HREF}>a public folder on GitHub</a> and has it follow what is written there. So read both first, if you like.
          </p>
          <pre className={css.prompt}>
            {PROMPT}
          </pre>
          <CopyPrompt prompt={PROMPT} />
        </section>

        <section className={`${css.block} ${css.last}`}>
          <h2>What stays with you</h2>
          <p>
            I get nothing: no sign-up, no copy of your page, no numbers. What you tell your AI goes to the company that runs it, as always. Nothing is
            published until you say so, and the finished page loads nothing from anywhere.
          </p>
        </section>
      </main>
    </SiteShell>
  );
}
