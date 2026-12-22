import "server-only";
import { after } from "next/server";
import snapshot from "@/content/cv-snapshot.json";

/**
 * The CV lives in a Craft doc ("CV" in the PashaOS folder), published at
 * https://phones-greet-eml.craft.me/cV2fMxtnP54n9I. /cv and /cv.pdf read it on every request,
 * so an edit in Craft is live on the next refresh, no deploy and no key.
 *
 * Doc pattern: contact line → section heading → role heading "| City" → date line → bullets.
 * Callout and quote blocks never render here, but anyone with the Craft link can read them.
 */

export const CV_NAME = "Pasha Barbashin";
export const CV_FILENAME = "Pasha_Barbashin_CV.pdf";

/** What Craft's own share page loads. Not a documented API, hence the fallbacks in getCv. */
const SHARE_URL = "https://www.craft.do/api/share/cV2fMxtnP54n9I";
const TIMEOUT_MS = 4000;

type CraftBlock = {
  id: string;
  type: string;
  content?: string;
  /** JSON in a string: CraftStyle. */
  style?: string;
  /** Children, in reading order. */
  blocks?: string[];
};
type CraftShare = { rootBlockId: string; blocks: CraftBlock[] };
type CraftRun = { range: [start: number, length: number]; isBold?: boolean; isItalic?: boolean; linkURL?: string };
type CraftStyle = {
  textStyle?: string;
  listStyle?: string;
  indentationLevel?: number;
  decorations?: Record<string, unknown>;
  _runAttributes?: CraftRun[];
};

export type Span = { text: string; bold?: boolean; italic?: boolean; href?: string };

export type CvLine =
  | { kind: "text"; spans: Span[] }
  | { kind: "bullet"; level: number; spans: Span[] }
  | { kind: "pair"; label: Span[]; value: Span[] };

export type CvEntry = { title?: Span[]; place?: string; date?: string; lines: CvLine[] };
export type CvSection = { title: string; entries: CvEntry[] };
export type Cv = { contact: Span[][]; sections: CvSection[] };

/** Craft keeps plain text and formatting apart. This cuts the text wherever the formatting changes. */
function toSpans(text: string, runs: CraftRun[] = []): Span[] {
  const cuts = new Set([0, text.length]);
  for (const { range } of runs) cuts.add(range[0]).add(range[0] + range[1]);
  const points = [...cuts].filter((at) => at >= 0 && at <= text.length).sort((a, b) => a - b);

  return points.slice(1).map((end, i) => {
    const start = points[i];
    const active = runs.filter(({ range }) => range[0] <= start && range[0] + range[1] >= end);
    const href = active.find((run) => run.linkURL)?.linkURL;
    return {
      text: text.slice(start, end),
      ...(active.some((run) => run.isBold) && { bold: true }),
      ...(active.some((run) => run.isItalic) && { italic: true }),
      ...(href && /^(https?:|mailto:|tel:)/i.test(href) && { href }),
    };
  });
}

const plain = (spans: Span[]) => spans.map((span) => span.text).join("");

/** Splits "Role | City" at the pipes and keeps the formatting of each part. */
function splitPipes(spans: Span[]): Span[][] {
  const parts: Span[][] = [[]];
  for (const span of spans) {
    span.text.split(/\s*\|\s*/).forEach((text, i) => {
      if (i > 0) parts.push([]);
      if (text) parts.at(-1)!.push({ ...span, text });
    });
  }
  return parts;
}

export function parseCv({ rootBlockId, blocks }: CraftShare): Cv {
  const byId = new Map(blocks.map((block) => [block.id, block]));
  const cv: Cv = { contact: [], sections: [] };
  let section: CvSection | undefined;
  let entry: CvEntry | undefined;

  for (const id of byId.get(rootBlockId)?.blocks ?? []) {
    const block = byId.get(id);
    const content = block?.content?.trimEnd();
    if (block?.type !== "text" || !content?.trim()) continue;
    const style: CraftStyle = JSON.parse(block.style ?? "{}");
    if (style.decorations && Object.keys(style.decorations).length) continue;
    const spans = toSpans(content, style._runAttributes);

    switch (style.textStyle) {
      case "title":
      case "subtitle":
        section = { title: plain(spans).trim(), entries: [] };
        entry = undefined;
        cv.sections.push(section);
        continue;
      case "heading":
      case "strong": {
        if (!section) continue;
        const parts = splitPipes(spans);
        const place = parts.length > 1 ? plain(parts.pop()!) : undefined;
        entry = { title: parts.flat().map((span) => ({ ...span, bold: true })), place, lines: [] };
        section.entries.push(entry);
        continue;
      }
      case "page":
      case "card":
        continue;
    }
    if (!section) {
      cv.contact.push(...splitPipes(spans));
      continue;
    }
    if (!entry) {
      entry = { lines: [] };
      section.entries.push(entry);
    }

    if (style.listStyle && style.listStyle !== "none") {
      entry.lines.push({ kind: "bullet", level: style.indentationLevel ?? 0, spans });
      continue;
    }
    // The line right under a role is its date, whether or not it kept the caption style.
    const isDate = style.textStyle === "caption" || (content.length < 40 && /\b(19|20)\d{2}\b/.test(content));
    if (entry.title && !entry.date && entry.lines.length === 0 && isDate) {
      entry.date = content.trim();
      continue;
    }
    const parts = splitPipes(spans);
    entry.lines.push(
      parts.length === 2 ? { kind: "pair", label: parts[0], value: parts[1] } : { kind: "text", spans },
    );
  }

  // A half-deleted doc must not replace a good CV.
  if (cv.sections.length === 0) throw new Error("Craft CV doc has no sections");
  return cv;
}

/** The newest role: the first entry with a title and a date. The badges sit in the empty column under that date. */
export const currentRole = (cv: Cv): CvEntry | undefined =>
  cv.sections.flatMap((section) => section.entries).find((entry) => entry.title && entry.date);

async function fetchCraft(cache: RequestInit): Promise<Cv> {
  const res = await fetch(SHARE_URL, {
    ...cache,
    headers: { Accept: "application/json" },
    // A signal also opts out of React's per-render fetch dedupe, which would merge the two calls.
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Craft responded ${res.status}`);
  return parseCv((await res.json()) as CraftShare);
}

const LAST_GOOD = { next: { revalidate: 60 } } satisfies RequestInit;

/** Live from Craft → last good copy (refreshed each minute) → the snapshot in the repo. */
export async function getCv(): Promise<Cv> {
  try {
    const cv = await fetchCraft({ cache: "no-store" });
    after(() => fetchCraft(LAST_GOOD).catch(() => {}));
    return cv;
  } catch (error) {
    console.error("[cv] live read failed, using last good copy:", error);
  }
  try {
    return await fetchCraft(LAST_GOOD);
  } catch {
    console.error("[cv] no cached copy, using the repo snapshot");
    return parseCv(snapshot);
  }
}
