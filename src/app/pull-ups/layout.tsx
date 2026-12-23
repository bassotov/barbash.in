import type { ReactNode } from "react";
import { Years } from "@/components/fun/board/years";
import { SayHi } from "@/components/home/say-hi";
import { SiteShell } from "@/components/site/site-shell";
import { FUN } from "@/content/fun";

/** What the years share, so switching between them only changes the board. */
export default function PullUpsLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell under={<SayHi />}>
      <main>
        <Years years={[{ label: "All", href: FUN.pullUps.href }, ...FUN.pullUps.years]} />
        {children}
      </main>
    </SiteShell>
  );
}
