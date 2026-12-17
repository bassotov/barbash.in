import type { Metadata, Viewport } from "next";
import { Tinos } from "next/font/google";
import Link from "next/link";
import { ArrowDownToLine, ChevronLeft } from "lucide-react";
import { CvText } from "@/components/cv/cv-text";
import { Desk } from "@/components/cv/desk";
import { CV_FILENAME, getCv } from "@/lib/cv";
import { sans } from "@/lib/fonts";
import css from "./cv.module.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#dfb57e", viewportFit: "cover" };

export const metadata: Metadata = {
  title: "CV",
  alternates: { canonical: "https://barbash.in/cv" },
  robots: { index: false, follow: false },
};

const serif = Tinos({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"] });

// Safari colours its bars and the overscroll area from the root background. It is always day on this desk,
// so the scrollbar and text selection stay light too (next-themes sets color-scheme inline, hence !important).
// The scroll padding keeps focused links and found words clear of the floating bar and the pill.
const ROOT =
  "@media screen{:root,body{background-color:#dfb57e}}" +
  ":root{color-scheme:light!important;overscroll-behavior-y:none}" +
  ":root:not([data-cv=wide]){scroll-padding:calc(env(safe-area-inset-top) + 88px) 0 76px}" +
  "@page{size:A4;margin:0}";

export default async function CvPage() {
  const cv = await getCv();

  return (
    <div className={serif.className}>
      <style>{ROOT}</style>
      <Desk
        sansClass={sans.className}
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
        print={<CvText cv={cv} skin="a4" />}
        flow={<CvText cv={cv} skin="flow" />}
      />
    </div>
  );
}
