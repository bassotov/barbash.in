import type { Metadata, Viewport } from "next";
import { getImageProps, type StaticImageData } from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
// Imported, not linked from public/, so a new picture gets a new URL and never shows a cached old one.
// The icons and the portrait are already the size and format they are shown in (128 and 256px webp), so they skip the
// image optimizer: the first visitor after a deploy would wait for it.
import aboveAverageLogo from "@/assets/icons/above-average-logo.webp";
import bcgXLogo from "@/assets/icons/bcg-x.webp";
import brimLogo from "@/assets/icons/brim.webp";
import meetTranscriptLogo from "@/assets/icons/meet-transcript.webp";
import sokaLogo from "@/assets/icons/soka.webp";
import twitterScreenshotLogo from "@/assets/icons/twitter-screenshot.webp";
import waterReminderLogo from "@/assets/icons/water-reminder.webp";
import portrait from "@/assets/portrait.webp";
import aboveAverage from "@/assets/previews/above-average.webp";
import brim from "@/assets/previews/brim.webp";
import contactsCleanup from "@/assets/previews/contacts-cleanup.webp";
import deck from "@/assets/previews/deck.webp";
import meetTranscript from "@/assets/previews/meet-transcript.webp";
import mxTune from "@/assets/previews/mx-tune.webp";
import papa from "@/assets/previews/papa.webp";
import pullUps from "@/assets/previews/pull-ups.webp";
import soka from "@/assets/previews/soka.webp";
import twitterScreenshot from "@/assets/previews/twitter-screenshot.webp";
import waterReminder from "@/assets/previews/water-reminder.webp";
import workoutTimer from "@/assets/previews/workout-timer.webp";
import wrapped from "@/assets/previews/wrapped.webp";
import wrapped2026 from "@/assets/previews/wrapped-2026.webp";
import xTower from "@/assets/previews/x-tower.webp";
import xWizard from "@/assets/previews/x-wizard.webp";
import { Opening } from "@/components/home/opening";
import { OtherTools, type Tool } from "@/components/home/other-tools";
import { SayHi } from "@/components/home/say-hi";
import { JsonLd } from "@/components/site/json-ld";
import { Scribble } from "@/components/site/scribble";
import { SiteShell } from "@/components/site/site-shell";
import { FUN } from "@/content/fun";
import { NEWSLETTER, PAGES, PRODUCTS, WORK, WORKOUT_TIMER } from "@/content/profile";
import { homeGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";
import { cn } from "@/lib/utils";
import css from "./home.module.css";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.home, "home", PAGES.home.title);

type Row = {
  name: string;
  what?: string;
  /** Replaces `what` on phones when that is too long beside the fact. */
  whatShort?: string;
  /** Left out, the row is plain text. */
  href?: string;
  /** On this site but not a page of this app: a plain link that opens in a new tab. */
  standalone?: boolean;
  /** Anything that is not a user count: dates, a kind of thing. */
  fact?: string;
  /** Something made in the job above: indented, on a line that branches off to each of them. */
  sub?: boolean;
  /** Links in place of a fact, one per year, oldest first. The rest of the row opens the last one. Leave `href` and
   *  `preview` out then: links cannot nest, and each has a preview of its own. */
  links?: { label: string; href: string; preview: StaticImageData }[];
  /** Rounded users, shown as a number column. */
  users?: number;
  /** Chrome Web Store score and how many people gave it. */
  rating?: [score: string, count: number];
  icon?: StaticImageData;
  preview?: StaticImageData;
};

const tools: (Omit<Tool, "shot"> & { preview: StaticImageData })[] = [
  {
    ...WORKOUT_TIMER,
    what: "Your text AI workouts, but engaging",
    preview: workoutTimer,
  },
  {
    name: "MX Tune",
    what: "MX Master without Logi Options+",
    href: "https://github.com/bassotov/mx-tune",
    preview: mxTune,
  },
  { name: "Deck", what: "PPTX for your agent", href: "https://github.com/bassotov/deck", preview: deck },
  {
    name: "Contacts Cleanup",
    what: "Sort out your contacts junkyard",
    href: "https://github.com/bassotov/skills/tree/master/contacts-cleanup",
    preview: contactsCleanup,
  },
];

const SOKA = { href: PRODUCTS.soka.href, icon: sokaLogo };
const BRIM = { href: PRODUCTS.brim.href, icon: brimLogo };

// User counts are the store's, rounded to ten (checked 2026-12-17). Sōka's are its own and Brim's are downloads (2026-12-22).
const groups: { title: string; rows: Row[]; extra?: ReactNode }[] = [
  {
    title: "Work",
    rows: [
      { name: "BCG X", what: "AI Strategy & Portfolio", fact: "2024 – Now" },
      {
        name: "X-Wizard",
        what: "AI agent for the team",
        fact: "2026",
        sub: true,
        preview: xWizard,
        href: WORK.xWizard.href,
      },
      {
        name: "X Tower",
        what: "Insights in one place",
        fact: "2026",
        sub: true,
        preview: xTower,
        href: WORK.xTower.href,
      },
      { name: "BCG", what: "Consultant", fact: "2018 – 2024" },
    ],
  },
  {
    title: "Products",
    rows: [
      { name: "Sōka", what: "Lab results as trends", users: 155, preview: soka, ...SOKA },
      {
        name: "Brim",
        what: "Reminds you to drink water",
        whatShort: "Reminds you to drink",
        users: 280,
        preview: brim,
        ...BRIM,
      },
      {
        name: "Water Reminder",
        what: "Water nudges in Chrome",
        rating: ["5.0", 7],
        users: 170,
        preview: waterReminder,
        href: PRODUCTS.waterReminder.href,
        icon: waterReminderLogo,
      },
      {
        name: "Twitter Screenshot",
        what: "Tweet to image",
        rating: ["4.8", 13],
        users: 400,
        preview: twitterScreenshot,
        href: PRODUCTS.twitterScreenshot.href,
        icon: twitterScreenshotLogo,
      },
      {
        name: "Meet Transcript",
        what: "On-device notes",
        rating: ["5.0", 2],
        users: 630,
        preview: meetTranscript,
        href: PRODUCTS.meetTranscript.href,
        icon: meetTranscriptLogo,
      },
    ],
    extra: (
      <OtherTools tools={tools.map(({ preview, ...tool }) => ({ ...tool, shot: <PreviewImage src={preview} /> }))} />
    ),
  },
  {
    title: "Newsletter",
    rows: [
      {
        name: "Above Average",
        what: "Personal stories, AI productivity",
        whatShort: "Personal stories",
        fact: "50 readers",
        preview: aboveAverage,
        icon: aboveAverageLogo,
        href: NEWSLETTER.path,
      },
    ],
  },
  {
    title: "Life & Fun",
    rows: [
      {
        name: "Pull-Ups Journey",
        what: "Infographics",
        fact: "10 × 4",
        href: PAGES.pullUps.path,
        preview: pullUps,
      },
      {
        name: "Wrapped",
        what: "Infographics",
        links: [
          { label: "2025", href: PAGES.wrapped.path, preview: wrapped },
          { label: "2026", href: PAGES.wrapped2026.path, preview: wrapped2026 },
        ],
      },
      {
        name: FUN.papa.name,
        what: "Interactive card",
        fact: "In Russian",
        href: FUN.papa.href,
        standalone: true,
        preview: papa,
      },
    ],
  },
];

/** Order in the opening: lower numbers come into focus first. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

type AnchorProps = { href?: string; standalone?: boolean; className?: string; children: ReactNode };

function Anchor({ href, standalone, className, children }: AnchorProps) {
  if (!href) return <div className={className}>{children}</div>;
  if (href.startsWith("/") && !standalone)
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  return (
    <a href={href} className={className} target={standalone || href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {children}
    </a>
  );
}

const Icon = ({ src }: { src: StaticImageData }) => (
  <img src={src.src} alt="" width={56} height={56} loading="lazy" decoding="async" className={css.icon} />
);

/** Decorative: hidden on phones, where lazy loading also skips the download. */
function PreviewImage({ src }: { src: StaticImageData }) {
  // Not <Image>, which would send its code to the browser for nothing.
  const { props } = getImageProps({ src, alt: "", width: 280, height: 175 });
  // Decoded together with the rest of the frame, or the first hover would show the shadow around an empty box.
  return <img {...props} alt="" decoding="sync" />;
}

function Preview({ src }: { src: StaticImageData }) {
  return (
    <span className={css.preview} aria-hidden>
      <PreviewImage src={src} />
    </span>
  );
}

function Mark({ href, icon, children }: { href: string; icon: StaticImageData; children: ReactNode }) {
  return (
    <Anchor href={href} className={css.mark}>
      <Icon src={icon} />
      {children}
    </Anchor>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd data={homeGraph} />
      <Opening />
      <SiteShell opening under={<SayHi />}>
        <main>
          <img
            src={portrait.src}
            alt="Pasha Barbashin"
            width={128}
            height={128}
            fetchPriority="high"
            className={cn(css.pic, css.focus)}
            style={at(0)}
          />
          <h1 className={cn(css.intro, css.focus)} style={at(1)}>
            <span>
              Hey, I’m <b>Pasha</b>. I do AI strategy at{" "}
              <Mark href="https://www.bcg.com/x" icon={bcgXLogo}>
                BCG X
              </Mark>{" "}
              in London.
            </span>{" "}
            <span>
              In magic time, I build health/productivity apps like <Mark {...SOKA}>Sōka</Mark> and{" "}
              <Mark {...BRIM}>Brim</Mark>.
            </span>
          </h1>

          <div className={css.ledger} style={at(2)}>
            {groups.map((group, i) => (
              <section key={group.title} className={cn(css.group, css.focus)} style={at(i + 2)}>
                <h2>{group.title}</h2>
                <ul>
                  {group.rows.map((row) => (
                    <li key={row.name} className={css.item}>
                      <Anchor href={row.href} standalone={row.standalone} className={cn(css.row, row.sub && css.sub)}>
                        {row.icon && <Icon src={row.icon} />}
                        <span className={css.text}>
                          <span className={css.name}>
                            {row.links ? (
                              <Anchor href={row.links.at(-1)?.href} className={css.cover}>
                                {row.name}
                              </Anchor>
                            ) : (
                              row.name
                            )}
                          </span>
                          {row.what && <span className={cn(css.what, row.whatShort && css.wide)}>{row.what}</span>}
                          {row.whatShort && <span className={cn(css.what, css.narrow)}>{row.whatShort}</span>}
                        </span>
                        <span className={css.facts}>
                          {row.rating && (
                            <span
                              className={css.rating}
                              role="img"
                              aria-label={`Rated ${row.rating[0]} by ${row.rating[1]} people`}
                            >
                              <span>★</span>
                              <span>{row.rating[0]}</span>
                              <span>({row.rating[1]})</span>
                            </span>
                          )}
                          {row.users && (
                            <span className={css.users}>
                              <span>{row.users}</span> <span>users</span>
                            </span>
                          )}
                          {row.fact && <span className={css.fact}>{row.fact}</span>}
                          {row.links && (
                            <span className={css.factLinks}>
                              {row.links.map((link) => (
                                <Anchor key={link.href} href={link.href}>
                                  {link.label}
                                </Anchor>
                              ))}
                            </span>
                          )}
                        </span>
                      </Anchor>
                      {row.preview && <Preview src={row.preview} />}
                      {row.links?.map((link) => <Preview key={link.href} src={link.preview} />)}
                    </li>
                  ))}
                  {group.extra}
                </ul>
              </section>
            ))}
          </div>
          {/* Comes into focus after the last group. */}
          <Scribble className={cn(css.scribble, css.focus)} style={at(6)} />
        </main>
      </SiteShell>
    </>
  );
}
