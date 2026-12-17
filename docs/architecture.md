# Architecture — page (barbash.in)

Personal portfolio / link hub. Next.js App Router, React 19, Tailwind 4, shadcn/ui.
Deployed on Vercel at https://barbash.in. Repo: github.com/bassotov/page.

## Routes (`src/app/`)

- `page.tsx` + `home.module.css` — home: intro sentence, links, then one ledger (Work, Products, Writing, Playground) driven by the `groups` array. Row previews are screenshots in `src/assets/previews/` (840×525 webp, imported). Full client tour lives in the file; read it, don't mirror it here.
- `cv/` + `cv.pdf/` — the CV as a page and as a PDF. Content is the Craft doc "CV" (PashaOS folder), read on every request by `src/lib/cv.ts`; through its public share link, so no key. If Craft fails: last good copy, then `src/content/cv-snapshot.json`. Both routes are noindex.
- `hampstead/` — `page.tsx` + dedicated `layout.tsx`; renders the maplibre map. Place data in `src/lib/hampstead-places.ts`.
  - The scene: `components/cv/desk.tsx` (layout) + `camera.ts` (opening, step back). Text sits on a real blank A4 sheet in the photo; `app/cv/scene.ts` holds its exact position and is generated together with `assets/cv-desk-*.avif`. To change the photo, rerun the scripts in `~/Documents/Claude/barbash-in-redesign/desk-pipeline/` (rect → felt → export); never edit `scene.ts` by hand.
- `pull-ups/` — the first-ten-pull-ups note; components and data in `components/fun/pull-ups/`.
- `wrapped/` — 2025 in one column; components in `components/fun/wrapped/`, data in `content/wrapped-2025.ts` (says which values are exact) and `content/github-2025.json`.
- `robots.ts`, `sitemap.ts` — SEO metadata routes.
- `layout.tsx` — root layout; mounts `<Analytics/>` from `@vercel/analytics/next`.
- `globals.css` — the colour tokens. Edit `--paper`, `--ink`… in `:root` / `.dark`; shadcn and chart colours derive from them. Theme follows the system (next-themes), with a switch in the footer. `/cv` ignores the theme on purpose.

## Components (`src/components/`)

- `site/` — `SiteShell`: paper background, signature, nav. Shared by `/` and `/cv`.
- `home/` — the once-per-session opening and the London clock.
- `charts/` — vendored from the bklit registry (`npx shadcn@latest add @bklit/<name>`). Not linted, do not hand-edit.
- `ui/` — shadcn base (`card.tsx`) plus `map.tsx` (the maplibre-gl wrapper, the heaviest component in the repo).
- `embeds/` — social embeds (github, spotify, twitter, youtube, generic). Barrel `index.ts`.
- `bento/` — bento grid layout (`bento-grid.tsx`, `bento-card.tsx`). Barrel `index.ts`.
- `pull-up-infographic.tsx` — recharts chart for `/pull-ups`.
- `newsletter-subscribe.tsx` — email capture form.
- `theme-provider.tsx` / `theme-switcher.tsx` — next-themes wiring.

## lib (`src/lib/`)

- `utils.ts` — `cn()` (clsx + tailwind-merge).
- `hampstead-places.ts` — map marker data for `/hampstead`.

## Heavy / non-obvious dependencies

- **maplibre-gl** — drives `ui/map.tsx` and the whole `/hampstead` route.
- **recharts** — drives `pull-up-infographic.tsx` and `/pull-ups`.
- **@vercel/analytics** — mounted once in root layout.
- **next-themes** — system-aware light/dark via OKLCH CSS variables.

## Conventions

- Import alias `@/*` → `./src/*` (tsconfig).
- shadcn config: `new-york` style, `neutral` base, lucide icons, CSS variables. Add components with `npx shadcn@latest add <component>`.
- Most components are client (`"use client"`) and use the `forwardRef` pattern — match existing files when adding new ones.
