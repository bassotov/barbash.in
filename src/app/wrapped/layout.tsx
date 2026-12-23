import type { ReactNode } from "react";
import { Years } from "@/components/fun/board/years";
import { SayHi } from "@/components/home/say-hi";
import { SiteShell } from "@/components/site/site-shell";
import { PAGES } from "@/content/profile";

/** What the years share, so switching between them only changes the board. */
export default function WrappedLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell under={<SayHi />}>
      <main>
        <Years
          years={[
            { label: "2025", href: PAGES.wrapped.path },
            { label: "2026", href: PAGES.wrapped2026.path },
          ]}
        />
        {children}
      </main>
    </SiteShell>
  );
}
