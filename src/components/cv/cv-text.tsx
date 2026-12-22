import type { CSSProperties } from "react";
import bcgAiFluency from "@/assets/badges/bcg-ai-fluency.svg";
import claudeCertifiedArchitect from "@/assets/badges/claude-certified-architect.svg";
import { type Badge, validBadges } from "@/content/badges";
import { CV_NAME, type Cv, type CvEntry, type CvLine, currentRole, type Span } from "@/lib/cv";
import { sans } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import css from "./cv-text.module.css";

function Spans({ spans, plain }: { spans: Span[]; plain?: boolean }) {
  return spans.map((span, i) => {
    const className = cn(span.bold && css.bold, span.italic && css.italic) || undefined;
    return span.href ? (
      <a
        key={i}
        href={span.href}
        target={span.href.startsWith("http") ? "_blank" : undefined}
        rel="noreferrer"
        className={cn(className, plain ? css.quiet : css.link)}
      >
        {span.text}
      </a>
    ) : (
      <span key={i} className={className}>
        {span.text}
      </span>
    );
  });
}

type Bullet = Extract<CvLine, { kind: "bullet" }>;
type Group = { kind: "bullets"; items: Bullet[] } | Exclude<CvLine, Bullet>;

function Lines({ lines }: { lines: CvLine[] }) {
  // Consecutive bullets share one list, so screen readers announce it as a list.
  const groups = lines.reduce<Group[]>((acc, line) => {
    const prev = acc.at(-1);
    if (line.kind !== "bullet") acc.push(line);
    else if (prev?.kind === "bullets") prev.items.push(line);
    else acc.push({ kind: "bullets", items: [line] });
    return acc;
  }, []);

  return groups.map((group, i) => {
    if (group.kind === "bullets")
      return (
        // Safari stops calling an unstyled list a list without the role.
        <ul key={i} role="list" className={css.bullets}>
          {group.items.map((item, j) => (
            <li key={j} style={{ "--level": item.level } as CSSProperties}>
              <Spans spans={item.spans} />
            </li>
          ))}
        </ul>
      );
    if (group.kind === "pair")
      return (
        <p key={i} className={css.pair}>
          <span>
            <Spans spans={group.label} />
          </span>{" "}
          <span>
            <Spans spans={group.value} />
          </span>
        </p>
      );
    return (
      <p key={i}>
        <Spans spans={group.spans} />
      </p>
    );
  });
}

const ART: Record<Badge["file"], { src: string }> = {
  "claude-certified-architect.svg": claudeCertifiedArchitect,
  "bcg-ai-fluency.svg": bcgAiFluency,
};

function Badges() {
  return (
    <ul role="list" aria-label="Certificates" className={css.badges}>
      {validBadges().map(({ name, issuer, href, file }) => (
        <li key={file}>
          <a href={href} target="_blank" rel="noreferrer" aria-label={`${name}, ${issuer}`} className={css.badge}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG, nothing to optimise */}
            <img src={ART[file].src} alt="" />
            <span className={cn(css.tip, sans.className)} aria-hidden>
              {name}
              <span>{issuer} · View on Credly</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Entry({ entry, badges }: { entry: CvEntry; badges?: boolean }) {
  return (
    <div className={css.entry}>
      <p className={css.date}>{entry.date}</p>
      <div>
        <div className={css.head}>
          <h3>
            <Spans spans={entry.title ?? []} />
          </h3>
          {entry.place && <p className={css.place}>{entry.place}</p>}
        </div>
        <Lines lines={entry.lines} />
      </div>
      {badges && <Badges />}
    </div>
  );
}

/**
 * The CV as text. `a4` is the printed sheet, with the proportions of cv-pdf.tsx in units of the
 * sheet's width. `flow` is the phone version, with type you can read.
 */
export function CvText({ cv, skin }: { cv: Cv; skin: "a4" | "flow" }) {
  const current = currentRole(cv);
  return (
    <article className={css[skin]}>
      <header>
        <h1>{CV_NAME}</h1>
        <p className={css.contact}>
          {cv.contact.map((part, i) => (
            <span key={i}>
              {i > 0 && <span className={css.pipe}> | </span>}
              <Spans spans={part} plain />
            </span>
          ))}
        </p>
      </header>

      {cv.sections.map((section, i) => {
        const titled = section.entries.some((e) => e.title);
        return (
          <section key={i} className={titled ? undefined : css.untitled}>
            <h2>{section.title}</h2>
            {section.entries.map((entry, j) =>
              titled ? (
                <Entry key={j} entry={entry} badges={entry === current} />
              ) : (
                <div key={j} className={css.lines}>
                  <Lines lines={entry.lines} />
                </div>
              ),
            )}
          </section>
        );
      })}
    </article>
  );
}
