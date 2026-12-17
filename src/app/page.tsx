import type { Viewport } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
// Imported, not linked from public/, so a new screenshot gets a new URL and never shows a cached old one.
import aboveAverage from "@/assets/previews/above-average.webp";
import brim from "@/assets/previews/brim.webp";
import meetTranscript from "@/assets/previews/meet-transcript.webp";
import pullUps from "@/assets/previews/pull-ups.webp";
import soka from "@/assets/previews/soka.webp";
import twitterScreenshot from "@/assets/previews/twitter-screenshot.webp";
import waterReminder from "@/assets/previews/water-reminder.webp";
import wrapped from "@/assets/previews/wrapped.webp";
import { Opening } from "@/components/home/opening";
import { OtherTools } from "@/components/home/other-tools";
import { SayHi } from "@/components/home/say-hi";
import { SiteShell } from "@/components/site/site-shell";
import { THEME_COLOR } from "@/lib/theme";
import { cn } from "@/lib/utils";
import css from "./home.module.css";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

type Row = {
  name: string;
  what: string;
  /** Left out, the row is plain text. */
  href?: string;
  /** Anything that is not a user count: dates, a kind of thing. */
  fact?: string;
  /** Rounded users, shown as a number column. */
  users?: number;
  /** Chrome Web Store score and how many people gave it. */
  rating?: [score: string, count: number];
  icon?: string;
  preview?: StaticImageData;
};

const SOKA = { href: "https://soka.health", icon: "/icons/soka.png" };
const BRIM = { href: "https://brimwater.app", icon: "/icons/brim.png" };

const links = [
  { label: "Email", href: "mailto:pasha@barbash.in" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/bassotov/" },
  { label: "X", href: "https://x.com/pasha_barbashin" },
  { label: "GitHub", href: "https://github.com/bassotov" },
];

const store = (path: string) => `https://chromewebstore.google.com/detail/${path}`;

// User counts are the store's, rounded to ten (checked 2026-12-17).
const groups: { title: string; rows: Row[]; extra?: ReactNode }[] = [
  {
    title: "Work",
    rows: [
      { name: "BCG X", what: "AI Strategy & Portfolio", fact: "2024 – Now" },
      { name: "BCG", what: "Consultant", fact: "2018 – 2024" },
    ],
  },
  {
    title: "Products",
    rows: [
      { name: "Sōka", what: "Lab results as trends", users: 105, preview: soka, ...SOKA },
      { name: "Brim", what: "Reminds you to drink water", users: 100, preview: brim, ...BRIM },
      {
        name: "Water Reminder",
        what: "Water nudges in Chrome",
        rating: ["5.0", 7],
        users: 170,
        preview: waterReminder,
        href: store("water-reminder-app/enkkifoeojgicbebdcegjolkfmlddkae"),
        icon: "/icons/water-reminder.png",
      },
      {
        name: "Twitter Screenshot",
        what: "Tweet to image",
        rating: ["4.8", 13],
        users: 400,
        preview: twitterScreenshot,
        href: store("twitter-screenshot/ggddbhbgmlkapnmphojkeoeefdcglfna"),
        icon: "/icons/twitter-screenshot.png",
      },
      {
        name: "Meet Transcript",
        what: "On-device notes",
        rating: ["5.0", 2],
        users: 630,
        preview: meetTranscript,
        href: store("google-meet-transcript/bhhiklmmeaocmkdckggfljkcpajcpegl"),
        icon: "/icons/meet-transcript.png",
      },
    ],
    extra: <OtherTools />,
  },
  {
    title: "Newsletter",
    rows: [
      {
        name: "Above Average",
        what: "Personal stories, AI productivity",
        fact: "50 readers",
        preview: aboveAverage,
        href: "https://pasha.beehiiv.com/",
      },
    ],
  },
  {
    title: "Fun",
    rows: [
      { name: "My First 10 Pull-Ups", what: "Progress, charted", href: "/pull-ups", preview: pullUps },
      { name: "2025 Wrapped", what: "The year in stats", href: "/wrapped", preview: wrapped },
    ],
  },
];

/** Order in the opening: lower numbers come into focus first. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

function Anchor({ href, className, children }: { href?: string; className?: string; children: ReactNode }) {
  if (!href) return <div className={className}>{children}</div>;
  if (href.startsWith("/"))
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  return (
    <a href={href} className={className} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {children}
    </a>
  );
}

const Icon = ({ src }: { src: string }) => <Image src={src} alt="" width={56} height={56} className={css.icon} />;

function Mark({ href, icon, children }: { href: string; icon: string; children: ReactNode }) {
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
      <Opening />
      <SiteShell opening under={<SayHi />}>
        <main>
          <Image
            src="/pic.jpg"
            alt="Pasha Barbashin"
            width={128}
            height={128}
            priority
            className={cn(css.pic, css.focus)}
            style={at(0)}
          />
          <h1 className={cn(css.intro, css.focus)} style={at(1)}>
            <span>
              Hey, I’m <b>Pasha</b>. I do AI strategy at{" "}
              <Mark href="https://www.bcg.com/x" icon="/icons/bcg-x.png">
                BCG X
              </Mark>{" "}
              in London.
            </span>{" "}
            <span>
              In magic time, I build health/productivity apps like <Mark {...SOKA}>Sōka</Mark> and{" "}
              <Mark {...BRIM}>Brim</Mark>.
            </span>
          </h1>
          <p className={cn(css.links, css.focus)} style={at(2)}>
            {links.map((link) => (
              <Anchor key={link.label} href={link.href}>
                {link.label}
              </Anchor>
            ))}
          </p>

          <div className={css.ledger}>
            {groups.map((group, i) => (
              <section key={group.title} className={cn(css.group, css.focus)} style={at(i + 3)}>
                <h2>{group.title}</h2>
                <ul>
                  {group.rows.map((row) => (
                    <li key={row.name} className={css.item}>
                      <Anchor href={row.href} className={css.row}>
                        {row.icon && <Icon src={row.icon} />}
                        <span className={css.text}>
                          <span className={css.name}>{row.name}</span>
                          <span className={css.what}>{row.what}</span>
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
                        </span>
                      </Anchor>
                      {row.preview && (
                        // Decorative: hidden on phones, where lazy loading also skips the download.
                        <span className={css.preview} aria-hidden>
                          <Image src={row.preview} alt="" width={280} height={175} />
                        </span>
                      )}
                    </li>
                  ))}
                  {group.extra}
                </ul>
              </section>
            ))}
          </div>
        </main>
      </SiteShell>
    </>
  );
}
