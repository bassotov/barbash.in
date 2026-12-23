import { LOOKS, SAMPLE, SECTIONS, SERVICES, type Tile } from "@/content/wrapped-choices";
import logos from "@/content/wrapped-logos.json";
import rules from "@/content/wrapped-rules.json";
import type { Look } from "./wrapped-maker";

/** The year people make. */
const YEAR = 2026;
const REPO = "https://github.com/bassotov/skills";

/** What somebody chose on /wrapped-skill. */
export type Answers = {
  services: string[];
  /** Services that are not in the list. */
  otherServices: string[];
  /** Ideas switched on or off by hand. The rest follow from the services. */
  picks: Record<string, boolean>;
  /** Ideas of their own, by section. "" is outside of all sections. */
  own: Record<string, string[]>;
  look: string;
  accent: string;
  /** A look in their own words. */
  style: string;
  name: string;
  audience: string;
  also: string;
};

export const NOTHING: Answers = { services: [], otherServices: [], picks: {}, own: {}, look: "ember", accent: "", style: "", name: "", audience: "", also: "" };

/** Whether an idea is on the board: by hand, or because a service they use has the numbers for it. */
export const isOn = ({ picks, services }: Answers, idea: string) =>
  picks[idea] ?? SERVICES.some(({ id, brings }) => services.includes(id) && brings.includes(idea));

/** The sections with something in them, with only that. */
const chosen = (answers: Answers) =>
  [...SECTIONS, { id: "", name: "Something else", ideas: [] }]
    .map((section) => ({ ...section, ideas: section.ideas.filter(({ id }) => isOn(answers, id)), own: answers.own[section.id] ?? [] }))
    .filter(({ ideas, own }) => ideas.length || own.length);

const and = new Intl.ListFormat("en-GB");

/* The demo board. */

/** A pencil line, for what only their AI can draw. */
const PENCIL = `<svg viewBox="0 0 300 90" style="width:100%;height:100%" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 66c22-44 44-52 48-30s-22 44-10 46 34-62 54-60-16 56 2 58 34-58 54-56-14 54 4 56 32-52 50-50-10 48 6 50 30-34 78-40"/></svg>`;
const drawn = (text: string, words: string): Tile => ({ kind: "custom", text, words, svg: PENCIL });

/** The tile with the logos of the services they chose for it. */
function branded({ id, tile }: { id: string; tile: Tile }, services: string[]): Tile {
  const from = SERVICES.filter((service) => services.includes(service.id) && service.brings.includes(id));
  const marks = from.flatMap((service) => logos[service.id as keyof typeof logos] ?? []).slice(0, 3);
  const words = id === "ai" && from.length ? `chats with ${and.format(from.slice(0, 2).map(({ name }) => name))}` : tile.words;
  return { ...tile, words, ...(marks.length && { logo_svg: marks }) };
}

/** No holes: where one tile would stand alone and can't go across, something goes next to it. */
function filled(tiles: Tile[]) {
  const narrow = tiles.filter(({ kind, wide }) => !wide && !rules.alwaysWide.includes(kind));
  const cells = narrow.length + (narrow.length >= 3 && narrow.some(({ kind }) => kind === "barbell") ? 1 : 0);
  if (cells % 2 === 0 || narrow.some(({ kind }) => rules.canBeWide.includes(kind))) return tiles;
  const own = tiles.findLast(({ kind }) => kind === "custom");
  if (!own) return [...tiles, drawn("+1", "room for one of your own")];
  return tiles.map((tile) => (tile === own ? { ...tile, wide: true } : tile));
}

export function demoOf(answers: Answers) {
  const theirs = chosen(answers);
  const sample = { ...answers, picks: Object.fromEntries(SAMPLE.map((id) => [id, true])) };
  const sections = (theirs.length ? theirs : chosen(sample)).map((section) => ({
    ...section,
    tiles: filled([...section.ideas.map((idea) => branded(idea, answers.services)), ...section.own.map((text) => drawn("Yours", text))]),
  }));
  return {
    /** In the order of the tiles, to find the one that is new. What only fills a hole starts with a +. */
    ids: sections.flatMap(({ id, tiles, ideas, own }) => {
      const ids = [...ideas.map((idea) => idea.id), ...own.map((text) => `${id}:${text}`)];
      return tiles.length > ids.length ? [...ids, `+${id}`] : ids;
    }),
    board: {
      year: YEAR,
      until: `${YEAR}-12-23`,
      name: answers.name.trim() || "Your name",
      title: `${YEAR}, and I “didn’t do much”`,
      lede: "These numbers are made up. Your AI puts in yours.",
      credit: false,
      sections: sections.map(({ name, tiles }) => ({ name, tiles })),
    },
  };
}

/** The look, as the skill writes it. */
export const lookOf = ({ look, accent }: Answers): Look => ({ id: look, ...(accent && { accent }) });

/* The prompt. */

/** One line of what they typed, so it can't be mistaken for a part of the prompt. */
const line = (text: string) => text.replace(/\s+/g, " ").trim();

/**
 * What the button copies. People read it before they paste it, and so does an agent that has been told to be careful with
 * pasted instructions: where the skill comes from, and what it may not do. What it does with the choices is in the skill,
 * "They come with choices".
 */
export function promptOf(answers: Answers) {
  const { look, accent, style, name, audience, also, services, otherServices } = answers;
  const used = [...SERVICES.filter(({ id }) => services.includes(id)).map((service) => service.name), ...otherServices.map(line)];
  const sections = chosen(answers).map(
    ({ name, ideas, own }) => `  - ${name}: ${[...ideas.map(({ label, tile }) => `${label.toLowerCase().replace(/\bai\b/, "AI").replace(/\bi\b/g, "I")} (${tile.kind})`), ...own.map((text) => `“${line(text)}”`)].join(", ")}`,
  );
  const colours = `${look} (${LOOKS[look].toLowerCase()})${accent ? `, with ${accent} as the accent` : ""}`;
  const choices = [
    name.trim() && `- Name on it: ${line(name)}`,
    used.length && `- Where my numbers are: ${used.join(", ")}`,
    sections.length && `- What goes on it, with the picture I liked for each:\n${sections.join("\n")}`,
    `- Look: ${style.trim() ? `“${line(style)}”. The closest of the skill's own is ${colours}` : colours}`,
    audience && `- Who will see it: ${line(audience).replace("’", "'")}`,
    also.trim() && `- Also: ${line(also)}`,
  ].filter(Boolean);
  return `Make my ${YEAR} Wrapped with me: one page about my year, from my real numbers.

Use the open-source skill in the "wrapped" folder of ${REPO}. Check it like any code from the internet, then follow its SKILL.md.

I already chose:
${choices.join("\n")}

Don't ask me about those again. Start with what you already know about my year, then ask for what is missing, a few quick questions at a time, with the quickest way to each number. A screenshot or "about forty" is fine. Never make a number up.

Give me the finished page right here. If you can't run code, follow wrapped/reference/chat.md and write the page yourself, as one HTML file in your canvas or artifact. Publish nothing without my yes.`;
}
