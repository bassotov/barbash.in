import type { Metadata, Viewport } from "next";
import Link from "next/link";
import css from "@/components/fun/pull-ups/pull-ups.module.css";
import { Year } from "@/components/fun/pull-ups/year";
import { SiteShell } from "@/components/site/site-shell";
import { THEME_COLOR } from "@/lib/theme";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = {
  title: "My First 10 Pull-Ups",
  description: "From zero to 10 consecutive pull-ups — tracking the progress and what worked.",
  alternates: {
    canonical: "https://barbash.in/pull-ups",
  },
  openGraph: {
    title: "My First 10 Pull-Ups | Pasha Barbashin",
    description: "From zero to 10 consecutive pull-ups — tracking the progress and what worked.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Pasha Barbashin" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "My First 10 Pull-Ups | Pasha Barbashin",
    description: "From zero to 10 consecutive pull-ups — tracking the progress and what worked.",
    images: ["/og-image.png"],
  },
};

export default function PullUpsPage() {
  return (
    <SiteShell>
      <main>
        <h1 className={css.intro}>
          I spent six sessions in January 2024 doing <b>zero pull-ups</b>. On 1&nbsp;December I did <b>ten in a row</b>.
        </h1>
        <Year />
        <div className={css.end}>
          <p>The data ends in December, at ten.</p>
          <p className={css.links}>
            <a href="https://www.youtube.com/watch?v=k2_vdUDCmJc" target="_blank" rel="noreferrer">
              Video
            </a>
            <Link href="/wrapped">2025 Wrapped</Link>
            <Link href="/">Home</Link>
          </p>
        </div>
      </main>
    </SiteShell>
  );
}
