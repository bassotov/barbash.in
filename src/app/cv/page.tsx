import type { Metadata, Viewport } from "next";
import { Tinos } from "next/font/google";
import { cookies } from "next/headers";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { ArrowDownToLine, ChevronLeft } from "lucide-react";
import { LOADING, SEEN_COOKIE } from "@/components/cv/camera";
import { CvText } from "@/components/cv/cv-text";
import { Desk } from "@/components/cv/desk";
import { NAME } from "@/content/profile";
import { type Cv, CV_FILENAME, getCv } from "@/lib/cv";
import { sans } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import css from "./cv.module.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#dfb57e", viewportFit: "cover" };

export const metadata: Metadata = {
  title: "CV",
  alternates: { canonical: "https://barbash.in/cv" },
  robots: { index: false, follow: false },
  openGraph: {
    type: "profile",
    locale: "en_GB",
    siteName: NAME,
    url: "/cv",
    title: `CV | ${NAME}`,
    images: [{ url: "/og/cv.jpg", width: 1200, height: 630, alt: `The CV of ${NAME}, on a desk` }],
  },
  twitter: { card: "summary_large_image", title: `CV | ${NAME}`, images: ["/og/cv.jpg"] },
};

const serif = Tinos({ subsets: ["latin"], weight: ["400", "700"] });
// The same family. Apart, so italics load only when the Craft doc uses them.
const italics = Tinos({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: "italic",
  preload: false,
  variable: "--font-cv-italics",
});

// Safari colours its bars and the overscroll area from the root background. It is always day on this desk,
// so the scrollbar and text selection stay light too (next-themes sets color-scheme inline, hence !important).
// The scroll padding keeps focused links and found words clear of the floating bar and the pill.
const ROOT =
  "@media screen{:root,body{background-color:#dfb57e}}" +
  ":root{color-scheme:light!important;overscroll-behavior-y:none}" +
  ":root:not([data-cv=wide]){scroll-padding:calc(env(safe-area-inset-top) + 88px) 0 76px}" +
  "@page{size:A4;margin:0}";

/** A new one for every visit: the page is rendered per request (force-dynamic), and the browser takes it as sent. */
const pickLine = () => Math.floor(Math.random() * LOADING.lines.length);

async function LiveText({ cv, skin }: { cv: Promise<Cv>; skin: "a4" | "flow" }) {
  return <CvText cv={await cv} skin={skin} />;
}

/**
 * Craft takes over half a second to answer. A first visit gets the desk right away, so the photo and the fonts load
 * meanwhile and the opening can start sooner; the text follows in the same response. Once someone has been here, the
 * page waits for the text as a whole: there is no opening to hide the wait, and a refresh would blink. So does the page
 * without JavaScript (?text), because the browser needs a script to put late text in its place.
 */
export default async function CvPage({ searchParams }: PageProps<"/cv">) {
  const cv = getCv();
  const whole = (await cookies()).has(SEEN_COOKIE) || "text" in (await searchParams);
  const text = whole ? await cv : null;
  const print = (skin: "a4" | "flow"): ReactNode =>
    text ? (
      <CvText cv={text} skin={skin} />
    ) : (
      <Suspense>
        <LiveText cv={cv} skin={skin} />
      </Suspense>
    );

  return (
    <div className={cn(serif.className, italics.variable)}>
      {!whole && (
        <noscript>
          <meta httpEquiv="refresh" content="0;url=/cv?text" />
        </noscript>
      )}
      <style>{ROOT}</style>
      <Desk
        sansClass={sans.className}
        firstLine={pickLine()}
        bar={
          <>
            <nav aria-label="Main">
              <Link href="/" className={css.home}>
                <ChevronLeft aria-hidden />
                Main
              </Link>
            </nav>
            <a href="/cv.pdf" download={CV_FILENAME} className={css.download}>
              Download PDF
              <ArrowDownToLine aria-hidden />
            </a>
          </>
        }
        print={print("a4")}
        flow={print("flow")}
      />
    </div>
  );
}
