import Link from "next/link";
import type { ReactNode } from "react";
import { Years } from "@/components/fun/board/years";
import { SayHi } from "@/components/home/say-hi";
import { SiteShell } from "@/components/site/site-shell";
import { FUN } from "@/content/fun";
import { PAGES } from "@/content/profile";
import css from "./layout.module.css";

/** What the years share, so switching between them only changes the board. */
export default function WrappedLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell under={<SayHi />}>
      <main>
        <div className={css.top}>
          <Years years={FUN.wrapped.years} />
          <Link href={PAGES.wrappedSkill.path}>Make yours</Link>
        </div>
        {children}
      </main>
    </SiteShell>
  );
}
