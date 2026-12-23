/**
 * Who Pasha is and what he made, in plain sentences. The homepage takes its links from here; search engines get it
 * as structured data and AI agents as /llms.txt. /cv is left out on purpose: it is shared by link only.
 */

export const SITE = "https://barbash.in";
export const NAME = "Pasha Barbashin";
export const EMAIL = "pasha@barbash.in";
/** Change it when the content changes. The sitemap and the structured data show it. */
export const UPDATED = "2026-12-23";

export const ABOUT =
  "Pasha Barbashin does AI strategy at BCG X in London and builds health and productivity apps, including Sōka and Brim.";

const store = (path: string) => `https://chromewebstore.google.com/detail/${path}`;
const post = (id: string) => `https://www.linkedin.com/feed/update/urn:li:activity:${id}/`;

export const PROFILES = {
  linkedin: "https://www.linkedin.com/in/bassotov/",
  x: "https://x.com/pasha_barbashin",
  github: "https://github.com/bassotov",
  youtube: "https://www.youtube.com/@pasha_barbashin",
  telegram: "https://t.me/bassotov_blog",
  instagram: "https://www.instagram.com/pasha_barbashin/",
  spotify: "https://open.spotify.com/artist/1mkiGsuSOF25ft6cRMEktM",
};

export const WORK = {
  xWizard: {
    name: "X-Wizard",
    href: post("7508099091944366080"),
    about: "An AI agent for BCG X teams that pulls data and drafts spreadsheets, decks and emails.",
  },
  xTower: {
    name: "X Tower",
    href: post("7527073601527767041"),
    about: "A platform that joins eight data sources at BCG X, so the team finds insights in one place.",
  },
};

type Product = { name: string; href: string; about: string; category: string; system: string };

export const PRODUCTS = {
  soka: {
    name: "Sōka",
    href: "https://soka.health",
    about: "Organises lab results from any lab and shows them as health trends.",
    category: "HealthApplication",
    system: "Web",
  },
  brim: {
    name: "Brim",
    href: "https://brimwater.app",
    about: "An iPhone app that reminds you to drink water.",
    category: "HealthApplication",
    system: "iOS",
  },
  waterReminder: {
    name: "Water Reminder",
    href: store("water-reminder-app/enkkifoeojgicbebdcegjolkfmlddkae"),
    about: "A Chrome extension that nudges you to drink water.",
    category: "HealthApplication",
    system: "Chrome",
  },
  twitterScreenshot: {
    name: "Twitter Screenshot",
    href: store("twitter-screenshot/ggddbhbgmlkapnmphojkeoeefdcglfna"),
    about: "A Chrome extension that turns a tweet into an image.",
    category: "MultimediaApplication",
    system: "Chrome",
  },
  meetTranscript: {
    name: "Google Meet Transcript",
    href: store("google-meet-transcript/bhhiklmmeaocmkdckggfljkcpajcpegl"),
    about: "A Chrome extension that transcribes Google Meet calls on your own device.",
    category: "BusinessApplication",
    system: "Chrome",
  },
} satisfies Record<string, Product>;

/** Linked from the homepage and from /pull-ups. */
export const WORKOUT_TIMER = { name: "Workout Timer", href: "https://workout-timer-wine.vercel.app/" };

export const NEWSLETTER = {
  name: "Above Average",
  path: "/newsletter",
  href: `${SITE}/newsletter`,
  /** Where it is written and sent. The issues are also there, but this site is their home. */
  beehiiv: "https://pasha.beehiiv.com/",
  about: "A newsletter with personal stories and AI productivity tips.",
};

export const PAGES = {
  home: { path: "/", title: "Pasha Barbashin: AI strategy at BCG X, maker of Sōka and Brim", about: ABOUT },
  pullUps: {
    path: "/pull-ups",
    title: "From Zero Pull-Ups to 10-10-10-10",
    about: "Two years of Pasha Barbashin’s pull-ups, charted: from zero in January 2025 to four sets of ten in December 2026. 2,739 reps in 168 sessions.",
  },
  pullUps2025: {
    path: "/pull-ups/2025",
    title: "My First 10 Pull-Ups: a year from zero, charted",
    about: "How Pasha Barbashin went from zero pull-ups in January 2025 to ten in a row on 1 December: 979 reps in 85 sessions, month by month.",
  },
  pullUps2026: {
    path: "/pull-ups/2026",
    title: "Pull-Ups 2026: from ten in a row to 10-10-10-10",
    about: "Pasha Barbashin’s 2026 in pull-ups: 1,760 reps in 83 sessions, up to 15 kg on the belt, and four sets of ten on 1 December.",
  },
  newsletter: {
    path: NEWSLETTER.path,
    title: "Above Average, a newsletter by Pasha Barbashin",
    about:
      "Above Average is Pasha Barbashin’s newsletter: building AI workflows at work, personal projects, failures, lessons and other people’s wins that inspired him. Every issue so far.",
  },
  wrapped: {
    path: "/wrapped",
    title: "2025 Wrapped",
    about: "Pasha Barbashin’s 2025 in numbers: 280 GitHub contributions after starting to code in July, WHOOP records, X and LinkedIn, and three Spotify listeners.",
  },
  wrapped2026: {
    path: "/wrapped/2026",
    title: "2026 Wrapped",
    about: "Pasha Barbashin’s 2026 in numbers: 3,567 GitHub contributions, $1,161 earned by his own apps, four sets of ten pull-ups and a WHOOP age of 23.5 at 30.",
  },
  wrappedSkill: {
    path: "/wrapped-skill",
    title: "Make your own Wrapped",
    about:
      "A free, open-source skill by Pasha Barbashin for Claude, ChatGPT, Codex, Cursor and other AI agents. It makes one page of your year, from your own numbers. Choose what goes on it, copy the prompt, and paste it into the AI you use.",
  },
  wrappedMake: {
    path: "/wrapped-skill/make",
    title: "Your year, drawn from a chat",
    about: "Paste what your AI wrote about your year and it turns into a page of infographics, right in your browser. Nothing is uploaded.",
  },
};
