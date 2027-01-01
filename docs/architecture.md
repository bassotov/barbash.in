# Architecture — page (barbash.in)

Personal portfolio / link hub. Next.js App Router, React 19, Tailwind 4, shadcn/ui.
Deployed on Vercel at https://barbash.in. Repo: github.com/bassotov/page.

## Routes (`src/app/`)

- `page.tsx` + `home.module.css` — home: intro sentence, then one ledger (Work, Products, Newsletter, Life & Fun) driven by the `groups` array. Row previews are screenshots in `src/assets/previews/` (840×525 webp, imported). Full client tour lives in the file; read it, don't mirror it here.
- `cv/` + `cv.pdf/` — the CV as a page and as a PDF. Content is the Craft doc "CV" (PashaOS folder), read on every request by `src/lib/cv.ts`; through its public share link, so no key. If Craft fails: last good copy, then `src/content/cv-snapshot.json`. Both routes are noindex.
  - Certificate badges under the current role's date: `content/badges.ts` (link, expiry) + one-colour SVGs in `assets/badges/`. Not in Craft. An expired badge drops off by itself.
  - The scene: `components/cv/desk.tsx` (layout) + `camera.ts` (opening, step back). Text sits on a real blank A4 sheet in the photo; `app/cv/scene.ts` holds its exact position and is generated together with `assets/cv-desk-*.avif`. To change the photo, rerun the scripts in `~/Documents/Claude/barbash-in-redesign/desk-pipeline/` (rect → felt → export); never edit `scene.ts` by hand.
- `newsletter/` — Above Average, read from beehiiv: the library (`page.tsx`) and one page per issue (`[slug]/`). `src/lib/newsletter.ts` asks the beehiiv API once for every issue (key `BEEHIIV_API_KEY`, server only) and the pages refresh hourly. If beehiiv fails, the live site keeps the last good page and a build falls back to `src/content/newsletter-snapshot.json` (refresh it with `scripts/newsletter-snapshot.mjs`, instructions inside). Issue text is rebuilt from an allowlist of tags in `components/newsletter/post-body.tsx`; links to pasha.beehiiv.com become `/newsletter/…` (renamed slugs: `RENAMED`); images resize on beehiiv's own CDN. Subscribing is the beehiiv form in the footer, and `#subscribe` scrolls to it.
- `pull-ups/` and `wrapped/` — boards of infographic tiles. Shared parts (the tile, its styles, picking a month by keyboard, the two project cards) are in `components/fun/board/`. One picked month drives every tile that has months. Speed: big crowds and piles are single paths, tiles are memoised, and marks read the picked month from a context, so pointing at a month does not redraw the charts. If a board changes, retake `assets/previews/<page>.webp` and `public/og/<page>.jpg` (light theme).
  - `/pull-ups` is both years, `/pull-ups/2025` and `/pull-ups/2026` one each: `components/fun/pull-ups/board-all.tsx`, `board-2025.tsx`, `board-2026.tsx`. The first graph of `/pull-ups` (`tiles-all.tsx`) is two in one: bars for the most in a day, a number in a circle over each for the most in a row. `total.tsx` (the running total) and `ring.tsx` (the sessions) are on the pages of both years. `sessions.tsx` shows the best session of each month of 2026. `marks.tsx` is our own marks inside bklit's charts, `data.ts` the numbers of 2025, `content/pull-ups-2026.ts` the log of 2026, `videos.ts` the video of each year, `video-link.tsx` a link to one that plays a clip cut from it on hover (`public/video/`): it is the title of a year (`title.tsx`), and `/pull-ups` has both under its text.
  - `components/fun/wrapped/`: `board.tsx` and one file per tile. Data in `content/wrapped-2025.ts` (says which values are exact) and `content/github-2025.json`. 2026 is at `/wrapped/2026`: its board and its own tiles are in `wrapped/y2026/`, its data in `content/wrapped-2026.ts` and `github-2026.json`. `github.tsx`, `linkedin.tsx`, `fans.tsx` and `age.tsx` serve both years. The pull-ups of 2025 (`best.tsx`) read `pull-ups/data.ts` and lead to `/pull-ups/2025`. Its tiles are in sections (`components/fun/board/section.tsx`). `app/wrapped/layout.tsx` holds the frame and the year switch (`components/fun/board/years.tsx`).
- `/wrapped-skill` — where people get the free `/wrapped` skill (github.com/bassotov/skills, folder `wrapped`): one screen with a title, a button and the film (`hero.tsx`), on purpose without the site's header and footer. The button leads to `#make` (`stage.tsx`): four questions with a demo board beside them (`builder.tsx`, `demo.tsx`), and at the end one prompt with every choice in it. Once it is copied, `#paste` says where it goes (`pasted.tsx`). The page is made wherever they paste it. All in `components/wrapped-skill/`.
  - `content/wrapped-choices.ts` holds the services, the sections and the invented tiles, `lib/wrapped-prompt.ts` turns the answers into the demo board and into the prompt. The board is drawn by `lib/wrapped-maker.ts`, so it looks as the skill's own. The skill's side of the prompt is "They come with choices" in its `SKILL.md`: change both together.
  - `/wrapped-skill/make` draws a page in the browser from a board as JSON. The prompt no longer sends people there. `lib/wrapped-maker.ts` is the skill's `build.py` ported; its looks and rules (`content/wrapped-rules.json`) and the page code (`public/wrapped-skill/make/`) are copied from the skill by `scripts/wrapped-maker.mjs`. What is pasted runs in a sandboxed iframe and is never sent anywhere.
  - The film: `node scripts/wrapped-film.mjs vertical.mp4 wide.mp4` makes `public/video/wrapped-skill*` and `content/wrapped-film.json` (is there sound, is there a wide cut, is it still the stand-in). Without the file the page shows the poster.
  - `app/wrapped/layout.tsx` links to it ("Make yours"), and so does the footer of every page people make.
- `/papa` — the birthday card for Pasha's dad: one standalone page in Russian, not a route. `public/papa/` is generated (`next.config.ts` rewrites `/papa` to its `index.html`), so never edit it by hand: change the source in `~/Documents/Claude/papa-birthday/` and run `python3 build.py --public <this repo>/public/papa` there. That build puts dummy licence keys in and stops if a real one is left. It is noindex and not in `PAGES`, so the sitemap and `llms.txt` skip it.
- `robots.ts`, `sitemap.ts`, `llms.txt/` — for search engines and AI agents. Their facts, and the titles, descriptions and links of every page, come from `content/profile.ts`; `lib/seo.ts` turns them into metadata and JSON-LD. Change `UPDATED` there when the content changes. Share images: `public/og/`. `/cv` is noindex and appears in none of these on purpose.
- `layout.tsx` — root layout; mounts `<Analytics/>` from `@vercel/analytics/next`.
- `globals.css` — the colour tokens. Edit `--paper`, `--ink`… in `:root` / `.dark`; shadcn and chart colours derive from them. Theme follows the system (next-themes), with a switch in the footer. `/cv` ignores the theme on purpose.

## Components (`src/components/`)

- `site/scribble.tsx` — the looped pen-stroke divider, on the homepage and `/pull-ups`.
- `site/` — `SiteShell`: paper background, header, and the page falling out of focus as the footer opens. Shared by every page except `/cv`. `header.tsx`: the signature and the nav (home, newsletter, contact: `#contact` scrolls to the footer, or to the homepage's on pages without one). It is a row that hides on the way down and returns on the way up. The fun projects fold out of it from their word in the nav; up to 560px the whole nav does, from a burger button.
- `content/fun.ts` — the fun projects and their years, for the year switch, the menu in the header and the card's row on the homepage. A new year goes here.
- `home/` — the once-per-session opening, the list of other tools and the footer (`say-hi.tsx`).
- `charts/` — vendored from the bklit registry (`npx shadcn@latest add @bklit/<name>`). Not linted, do not hand-edit.
- `newsletter-subscribe.tsx` — the beehiiv form, loaded after the page. Its colours are set in beehiiv.
- `theme-provider.tsx` / `theme-switcher.tsx` — next-themes wiring.

## lib (`src/lib/`)

- `utils.ts` — `cn()` (clsx + tailwind-merge).
- `fonts.ts`, `hand.ts` — Uncut Sans and the signature. The `*.latin.woff2` and `*-signature.woff2` files are subsets: a letter outside them falls back to the system font.

## Heavy / non-obvious dependencies

- **d3-\***, **motion**, **@number-flow/react** — the bklit charts on `/pull-ups` and `/wrapped`.
- **@react-pdf/renderer** — `/cv.pdf`, server only.
- **@vercel/analytics** — mounted once in root layout.
- **next-themes** — system-aware light/dark via OKLCH CSS variables.

## Conventions

- Import alias `@/*` → `./src/*` (tsconfig).
- shadcn config: `new-york` style, `neutral` base, lucide icons, CSS variables. Add components with `npx shadcn@latest add <component>`.
- Most components are client (`"use client"`) and use the `forwardRef` pattern — match existing files when adding new ones.
