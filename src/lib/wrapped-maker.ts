/**
 * The skill's build.py and looks.py for the browser: what a chat wrote in, one HTML file out. For people whose AI can
 * talk but not run code (/wrapped-skill/make). Their numbers never leave the browser. The looks, typefaces and rules are
 * the skill's own (content/wrapped-rules.json, made by scripts/wrapped-maker.mjs), and so is the page code.
 *
 * Unlike build.py it draws what it can: a tile with a mistake is left out and named, and the others are there.
 */
import rules from "@/content/wrapped-rules.json";

// What people paste is checked here, so nothing is known about it before.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export type Look = {
  id?: string;
  from?: string;
  about?: string;
  paper?: string | Record<string, string>;
  accent?: string;
  accent_dark?: string;
  type?: string | Record<string, string | number>;
  theme?: string;
  hand?: string | null;
  hand_weight?: number;
};

export type Made = {
  html: string;
  name: string;
  /** What is wrong, in words their AI can act on. */
  errors: string[];
  /** How many tiles are drawn. */
  tiles: number;
  look: Look;
};

const ASSETS = "/wrapped-skill/make/";
const LOOKS = rules.looks as Record<string, Look>;
export const LOOK_NAMES = Object.keys(LOOKS);
export const accentOf = (name: string) => LOOKS[name].accent!;
export const paperOf = (name: string) => {
  const { paper, theme } = LOOKS[name];
  return (rules.papers as unknown as Record<string, string[][]>)[paper as string][theme === "dark" ? 1 : 0][0];
};

/* What came out of the chat. */

/** Finds the board in whatever was copied: with the ``` around it, with a sentence before it, with curly quotes. */
export function read(text: string): Any {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("There is no board in there. It starts with { and ends with }, usually in a grey box with a copy button.");
  const body = text.slice(start, end + 1);
  const tidy = body
    // Curly quotes that a phone or a chat put around names and values.
    .replace(/([{[,:]\s*)[“”„]/g, '$1"')
    .replace(/[“”](\s*[:,}\]])/g, '"$1')
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/,(\s*[}\]])/g, "$1");
  for (const attempt of [body, tidy]) {
    try {
      return JSON.parse(attempt);
    } catch {}
  }
  const opened = (body.match(/[{[]/g) ?? []).length;
  const closed = (body.match(/[}\]]/g) ?? []).length;
  throw new Error(
    opened > closed
      ? "The end of it is missing. Copy the whole box, or ask your AI to write it again, shorter."
      : "I can't read it. Ask your AI to write the board again as valid JSON, in one code block.",
  );
}

/* The checks of build.py. */

const isNumber = (value: Any): value is number => typeof value === "number" && Number.isFinite(value);
const isDay = (text: Any) =>
  typeof text === "string" && /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const sum = (values: Any[]) => values.reduce((total, value) => total + (value ?? 0), 0);
const empty = (value: Any) => value === undefined || value === null || value === "" || (typeof value === "object" && !Object.keys(value).length);
const kinds = rules.kinds as unknown as Record<string, [string[], string[]]>;

class Wrong extends Error {}
const wrong = (what: string): never => {
  throw new Wrong(what);
};

function months(values: Any, what = "months") {
  if (!Array.isArray(values) || values.length !== 12) wrong(`${what} needs 12 values from January to December, null for a month you know nothing about`);
  if (values.some((value: Any) => value !== null && (!isNumber(value) || value < 0))) wrong(`${what} has something that is not a number or null`);
  if (!values.some(Boolean)) wrong(`${what} is all zeros, so there is nothing to draw. Leave the tile out`);
}

/** The number of a tile, when it is only the sum of what is drawn. */
function total(t: Any, year: number, until?: string) {
  const last = t.until ?? until ?? `${year}-12-31`;
  if (t.months) return sum(t.months);
  if (t.days) return sum(Object.entries(t.days).flatMap(([day, value]) => (day >= `${year}-01-01` && day <= last ? [value] : [])));
  if (t.totals) return t.totals[Object.keys(t.totals).sort().at(-1)!];
  if (t.kinds) return sum(t.kinds.flatMap((kind: Any) => kind.months));
  return (t.dates ?? t.books ?? t.places)?.length ?? t.count ?? t.weight;
}

/** Checks a tile and fills in what it leaves out. */
function check(t: Any, page: Any) {
  if (!t || typeof t !== "object") wrong("is not a tile");
  const { kind } = t;
  const { year } = page;
  if (!kinds[kind]) wrong(`has no picture called "${kind}". There are ${Object.keys(kinds).join(", ")}`);
  const [must, may] = kinds[kind];
  for (const name of ["days", "months", "totals", "dates", "kinds", "books", "places", "hours", "list", "bars"])
    if (typeof t[name] === "string") wrong(`${name} is the name of a file. Here the data itself has to be in the board`);
  for (const need of must) if (need.split("|").every((name) => empty(t[name]))) wrong(`needs ${need.replace("|", " or ")}`);
  const known = new Set([...rules.common, ...may, ...must.flatMap((need) => need.split("|"))]);
  // A word too many is no reason to leave a tile out.
  for (const name of Object.keys(t)) if (!known.has(name)) delete t[name];

  if (t.until !== undefined && !(isDay(t.until) && t.until.startsWith(String(year)))) wrong(`until is a day in ${year}, like ${year}-06-30`);
  for (const [name, need] of [["books", "title"], ["places", "name"], ["items", "name"], ["lifts", "name"], ["kinds", "name"], ["list", "name"]])
    if (t[name] !== undefined && !(Array.isArray(t[name]) && t[name].every((one: Any) => one?.[need]))) wrong(`everything in ${name} needs a ${need}`);
  if (t.months) months(t.months);
  if (t.days && kind !== "days") {
    if (Array.isArray(t.days) || Object.entries(t.days).some(([day, value]) => !isDay(day) || !isNumber(value))) wrong('days are written like {"2026-01-31": 4}');
    if (!Object.keys(t.days).some((day) => day.startsWith(String(year)))) wrong(`has no day in ${year}`);
  }
  if (t.totals && (Object.keys(t.totals).length < 2 || Object.entries(t.totals).some(([day, value]) => !isDay(day) || !isNumber(value))))
    wrong('totals needs two or more days like {"2026-01-31": 1200}, each with the total by then');
  if (kind === "blocks") {
    if (t.kinds.length > 6) wrong("has more than 6 kinds. Put the small ones in Other");
    for (const one of t.kinds) months(one.months, one.name);
  }
  if (kind === "days") {
    if (t.dates) {
      if (!Array.isArray(t.dates) || !t.dates.every(isDay)) wrong("dates are written like 2026-01-31");
      t.dates = [...new Set<string>(t.dates)].filter((day) => day.startsWith(String(year))).sort();
    } else t.number ??= Math.round((Date.parse(t.until ?? page.until ?? `${year}-12-31`) - Date.parse(`${year}-01-01`)) / 864e5) + 1;
  }
  if (kind === "clock" && (t.hours.length !== 24 || !t.hours.every(isNumber) || !t.hours.some(Boolean))) wrong("needs 24 values, from midnight");
  if (kind === "crowd") {
    if (!isNumber(t.top) || t.top <= 0 || t.top > 50) wrong("top is a per cent, more than 0 and at most 50");
    t.number ??= t.top;
    t.prefix ??= "Top ";
    t.suffix ??= "%";
  }
  if (kind === "years") {
    if (!isNumber(t.age) || !isNumber(t.passport)) wrong("age and passport are numbers");
    t.number ??= Math.round(Math.abs(t.passport - t.age) * 10) / 10;
  }
  if (kind === "record") {
    if ((t.label_top ?? "").length > 13) wrong(`label_top "${t.label_top}" is too long for a record. Up to 13 letters`);
    if ((t.label_bottom ?? "").length > 17) wrong(`label_bottom "${t.label_bottom}" is too long for a record. Up to 17 letters`);
  }
  if (kind === "barbell") {
    t.unit ??= (t.suffix ?? "").includes("lb") ? "lb" : "kg";
    t.suffix ??= ` ${t.unit}`;
    if (!["kg", "lb"].includes(t.unit)) wrong("unit is kg or lb");
    if (t.lifts && !t.lifts.every((lift: Any) => isNumber(lift.reps))) wrong("every lift needs its reps");
  }
  if (kind === "versus" && (t.items.length < 2 || t.items.length > 6)) wrong("takes 2 to 6 items");
  if (kind === "before_after") {
    const [before, after] = [t.before.piles, t.after.piles];
    if (!before?.length || !after?.length || before.length + after.length > 7) wrong('before and after are written like {"label": "January", "piles": [5]}, up to 7 piles together');
  }
  if (t.bars && !t.bars.every((bar: Any) => isNumber(bar.value) && bar.label)) wrong("every bar needs a label and a value");
  if (t.icon && !rules.icons.includes(t.icon)) wrong(`has no icon called "${t.icon}". There are ${rules.icons.join(", ")}`);

  if (t.number === undefined && t.text === undefined) t.number = total(t, year, page.until);
  if (t.number === undefined && t.text === undefined) wrong("needs a number, or a text");
  if (t.number !== undefined) {
    // "3,567" is what a chat writes when it means 3567.
    if (typeof t.number === "string" && /^[\d,. ]+$/.test(t.number)) t.number = Number(t.number.replace(/[, ]/g, ""));
    if (!isNumber(t.number)) wrong(`number is ${JSON.stringify(t.number)}. Signs go into prefix and suffix, words into text`);
    t.number = Math.round(t.number * 100) / 100;
  }
  if (["things", "streak"].includes(kind) && !((t.count ?? t.number ?? 0) >= 1)) wrong("needs a number of at least 1");
  if (kind === "things" && (t.from ?? 0) > (t.count ?? t.number)) wrong("from is more than there are now. Draw a loss with bars or climb");
  if (!t.words) wrong("needs words: what the number counts, in a few words");
  if (t.decimals !== undefined && !(Number.isInteger(t.decimals) && t.decimals >= 0 && t.decimals <= 6)) delete t.decimals;
  if (t.months || t.kinds || t.days || t.totals) t.unit ??= t.words;
  if (String(t.prefix ?? "").startsWith("~")) {
    t.exact = false;
    t.prefix = t.prefix.slice(1);
  }
}

/** No holes in the grid: a tile left alone in its row goes across. */
function layOut(tiles: Any[]) {
  for (const t of tiles) if (rules.alwaysWide.includes(t.kind)) t.wide = true;
  for (const t of tiles) if (t.kind === "barbell" && t.lifts) t.tall ??= tiles.filter(({ wide }) => !wide).length >= 3;
  const cells = sum(tiles.map(({ wide, tall }) => (wide ? 0 : tall ? 2 : 1)));
  const last = tiles.findLast((t) => !t.wide && t.wide === undefined && rules.canBeWide.includes(t.kind));
  if (cells % 2 && last) last.wide = true;
}

/* Colour, as in looks.py. */

const rgb = (colour: string) => {
  const hex = colour.replace("#", "").replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3");
  if (!/^[\da-f]{6}$/i.test(hex)) throw new Wrong(`"${colour}" is not a colour like #ff6900`);
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
};
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055);
const dot = (matrix: number[][], v: number[]) => matrix.map((row) => row.reduce((total, x, i) => total + x * v[i], 0));

const oklab = (colour: string) =>
  dot(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    dot(
      [
        [0.4122214708, 0.5363325363, 0.0514459929],
        [0.2119034982, 0.6806995451, 0.1073969566],
        [0.0883024619, 0.2817188376, 0.6299787005],
      ],
      rgb(colour).map(linear),
    ).map(Math.cbrt),
  );
const fromOklab = (lab: number[]) =>
  `#${dot(
    [
      [4.0767416621, -3.3077115913, 0.2309699292],
      [-1.2684380046, 2.6097574011, -0.3413193965],
      [-0.0041960863, -0.7034186147, 1.707614701],
    ],
    dot(
      [
        [1, 0.3963377774, 0.2158037573],
        [1, -0.1055613458, -0.0638541728],
        [1, -0.0894841775, -1.291485548],
      ],
      lab,
    ).map((x) => x ** 3),
  )
    .map((c) => Math.round(Math.max(0, Math.min(1, gamma(c))) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
const mix = (a: string, b: string, share: number) => {
  const other = oklab(b);
  return fromOklab(oklab(a).map((x, i) => x * share + other[i] * (1 - share)));
};
const light = (colour: string) => dot([[0.2126, 0.7152, 0.0722]], rgb(colour).map(linear))[0];
const contrast = (a: string, b: string) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
/** The same colour, as much darker or lighter as it takes to be seen on `ground`. */
function readable(colour: string, ground: string, least: number, darker: boolean) {
  const [start, a, b] = oklab(colour);
  let L = start;
  while (contrast(colour, ground) < least && L > 0.05 && L < 0.98) {
    L += darker ? -0.01 : 0.01;
    colour = fromOklab([L, a, b]);
  }
  return colour;
}

function papers(paper: Look["paper"]): string[][] {
  if (typeof paper === "string") {
    const known = (rules.papers as unknown as Record<string, string[][]>)[paper];
    return known ?? wrong(`there is no paper called "${paper}". There are ${Object.keys(rules.papers).join(", ")}`);
  }
  const { paper: ground, ink } = paper!;
  if (!ground || !ink) wrong('a paper of your own is written like {"paper": "#fffaf0", "ink": "#22201c"}');
  const night = oklab(ground)[0] < oklab(ink)[0];
  const pairs = night
    ? [[mix(ink, "#ffffff", 0.4), mix(ground, "#000000", 0.95)], [ground, ink]]
    : [[ground, ink], [paper!.dark_paper ?? mix(ink, "#000000", 0.9), paper!.dark_ink ?? mix(ground, "#ffffff", 0.6)]];
  return pairs.map(([g, i], n) => [g, i, readable(mix(i, g, 0.6), g, 4.6, !n), mix(i, g, 0.1), mix(i, g, 0.055)]);
}

/** The CSS variables of a look, by day and by night. */
const colours = (look: Look) =>
  papers(look.paper ?? "warm").map(([paper, ink, mid, line, wash], night) => {
    const wanted = (night && look.accent_dark) || look.accent || "#ff6900";
    const accent = readable(wanted, mix(wash, paper, 0.6), night ? 4 : 2.55, !night);
    const on = contrast("#1c1a17", accent) >= contrast("#ffffff", accent) ? "#1c1a17" : "#ffffff";
    const values = { paper, ink, mid, line, wash, accent, grain: night ? "0.18" : "0.5", "on-accent": on };
    return `${Object.entries(values)
      .map(([name, value]) => `--${name}:${value};`)
      .join("")}color-scheme:${night ? "dark" : "light"}`;
  });

/* Typefaces and logos. Into the file, so it loads nothing from anywhere later. */

const kept = new Map<string, Promise<Response>>();
/** Once per visit: changing the look should not ask again. */
async function get(url: string) {
  if (!kept.has(url)) kept.set(url, fetch(url));
  try {
    const answer = await kept.get(url)!;
    if (!answer.ok) throw new Error(`${url} answered ${answer.status}`);
    return answer.clone();
  } catch (problem) {
    kept.delete(url);
    throw problem;
  }
}
async function base64(url: string) {
  const blob = await (await get(url)).blob();
  return new Promise<string>((done, failed) => {
    const reader = new FileReader();
    reader.onload = () => done((reader.result as string).split(",")[1]);
    reader.onerror = failed;
    reader.readAsDataURL(blob);
  });
}
const face = (family: string, weight: string, data: string, extra = "") =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${data}) format('woff2');${extra}}`;

const covers = (range: string, letters: Set<number>) =>
  range.split(",").some((part) => {
    const [from, to = from] = part.trim().replace(/^U\+/i, "").split("-");
    const [least, most] = [parseInt(from.replace(/\?/g, "0"), 16), parseInt(to.replace(/\?/g, "F"), 16)];
    return [...letters].some((letter) => letter >= least && letter <= most);
  });

async function google(family: string, weights: number[], letters: Set<number>) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, "+")}:wght@${[...weights].sort((a, b) => a - b).join(";")}`;
  const css = await (await get(url)).text();
  const faces = new Map<string, { src: string; range: string; weights: number[] }>();
  for (const [, block] of css.matchAll(/@font-face\s*{([\s\S]*?)}/g)) {
    const value = (name: string) => block.match(new RegExp(`${name}:\\s*([^;]+)`))?.[1].trim() ?? "";
    const range = value("unicode-range");
    if (range && !covers(range, letters)) continue;
    const src = block.match(/url\(([^)]+)\)/)![1];
    const known = faces.get(src + range) ?? { src, range, weights: [] };
    known.weights.push(Number(value("font-weight")));
    faces.set(src + range, known);
  }
  const rulesOf = await Promise.all(
    [...faces.values()].map(async ({ src, range, weights }) =>
      face(family, weights.length > 1 ? `${Math.min(...weights)} ${Math.max(...weights)}` : `${weights[0]}`, await base64(src), range && `unicode-range:${range};`),
    ),
  );
  return rulesOf.join("");
}

type Pair = { title: [string, number, number, string, string]; text: [string, number, number, number] };

async function typography(look: Look, letters: Set<number>, name: string) {
  const spec = look.type ?? "uncut";
  const types = rules.types as unknown as Record<string, Pair>;
  let pair: Pair;
  if (typeof spec === "string") pair = types[spec] ?? wrong(`there are no typefaces called "${spec}". There are ${Object.keys(types).join(", ")}`);
  else {
    const text = String(spec.text ?? spec.title);
    const weight = Number(spec.text_weight ?? 400);
    pair = {
      title: [String(spec.title ?? text), Number(spec.title_weight ?? 500), Number(spec.title_size ?? 1), "-0.025em", "-0.035em"],
      text: [text, weight, Number(spec.text_medium ?? Math.min(weight + 100, 900)), Number(spec.text_size ?? 1)],
    };
  }
  const [title, weight, size, tracking, figures] = pair.title;
  const [body, regular, medium, scale] = pair.text;
  const hand = look.hand === undefined ? "Caveat" : look.hand;
  const wanted = new Map<string, Set<number>>([[title, new Set([weight])]]);
  wanted.set(body, new Set([...(wanted.get(body) ?? []), regular, medium]));
  if (hand) wanted.set(hand, new Set([...(wanted.get(hand) ?? []), look.hand_weight ?? 500]));
  const faces = await Promise.all(
    [...wanted].map(async ([family, weights]) => {
      try {
        if (family === "Uncut Sans")
          return (await Promise.all([["400", "Regular"], ["500", "Medium"]].map(async ([w, file]) => face(family, w, await base64(`${ASSETS}UncutSans-${file}.woff2`))))).join("");
        return await google(family, [...weights], family === hand && family !== title && family !== body ? new Set([...name].map((c) => c.codePointAt(0)!)) : letters);
      } catch {
        // The system's typeface then. The page is still a page.
        return "";
      }
    }),
  );
  const serif = pair === types.editorial ? "Georgia,serif" : rules.fallback;
  return {
    faces: faces.join(""),
    variables:
      `--title-font:'${title}',${serif};--title-weight:${weight};--title-scale:${size};--title-track:${tracking};--figure-track:${figures};` +
      `--text-font:'${body}',${rules.fallback};--text-scale:${scale};--hand-font:'${hand ?? body}',cursive;--hand-weight:${look.hand_weight ?? 500}`,
  };
}

async function logos(t: Any) {
  const marks = [t.logo_svg ?? []].flat().filter((mark: Any) => mark?.d);
  for (const name of [t.logo ?? []].flat()) {
    const slug = String(name).toLowerCase().replace(/[^a-z\d]/g, "");
    for (const version of ["13", "latest"]) {
      try {
        const svg = await (await get(`https://cdn.jsdelivr.net/npm/simple-icons@${version}/icons/${slug}.svg`)).text();
        marks.push({ box: svg.match(/viewBox="([^"]+)"/)![1], d: svg.match(/\bd="([^"]+)"/)![1] });
        break;
      } catch {
        // Not every service has one. The tile goes without.
      }
    }
  }
  if (marks.length) t.marks = marks;
}

/* The page. */

const escape = (text: Any) => String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const asset = async (name: string) => (await get(ASSETS + name)).text();

/** A look by name, or a mix of them, with what is changed on this page on top. */
function lookOf(given: Any, change: Look): Look {
  const known = (name: string) => LOOKS[name] ?? wrong(`there is no look called "${name}". There are ${LOOK_NAMES.join(", ")}`);
  const look: Look = typeof given === "string" ? { ...known(given), id: given } : { ...(given?.from ? known(given.from) : LOOKS.ember), ...given };
  return change.id ? { ...known(change.id), hand: look.hand, ...change } : { ...look, ...change };
}

/** `card` makes one of the pictures for sharing instead: "poster". */
export async function make(given: Any, change: Look = {}, card = ""): Promise<Made> {
  const page = structuredClone(given);
  const errors: string[] = [];
  page.year = Number(page.year);
  if (!Number.isInteger(page.year)) throw new Error('The board needs a year, like "year": 2026.');
  for (const name of ["name", "title"]) if (!page[name]) throw new Error(`The board needs a ${name}.`);
  if (!Array.isArray(page.sections)) page.sections = Array.isArray(page.tiles) ? [{ tiles: page.tiles }] : [];
  if (!isDay(page.until) || !page.until.startsWith(String(page.year))) delete page.until;
  try {
    new Intl.NumberFormat(page.lang);
    page.lang ??= "en-GB";
  } catch {
    page.lang = "en-GB";
  }
  const language = page.lang.split("-")[0];
  page.strings = { ...rules.strings, ...(rules.translated as Record<string, object>)[language], ...page.strings };
  page.credit = page.credit === false ? "" : rules.credit;

  let n = 0;
  for (const section of page.sections) {
    section.tiles = (section.tiles ?? []).filter((t: Any) => {
      n++;
      try {
        check(t, page);
        return true;
      } catch (problem) {
        errors.push(`Tile ${n}${t?.kind ? ` (${t.kind}${t.words ? `, "${t.words}"` : ""})` : ""}: ${problem instanceof Wrong ? problem.message : "its data does not have the shape this picture needs"}.`);
        return false;
      }
    });
    layOut(section.tiles);
  }
  page.sections = page.sections.filter(({ tiles }: Any) => tiles.length);
  const tiles = page.sections.flatMap((section: Any) => section.tiles);
  if (!tiles.length) throw new Error(errors.length ? `None of the tiles can be drawn yet. ${errors.join(" ")}` : "The board has no tiles.");

  let look: Look;
  let day: string;
  let night: string;
  try {
    look = lookOf(page.look, change);
    [day, night] = colours(look);
  } catch (problem) {
    errors.push(`The look: ${(problem as Error).message}.`);
    look = lookOf("ember", change);
    [day, night] = colours(look);
  }
  const letters = new Set([...JSON.stringify(page), ..."0123456789.,~–−ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"].map((c) => c.codePointAt(0)!));
  if (["ru", "uk", "bg", "sr", "be"].includes(language)) for (let c = 0x410; c < 0x450; c++) letters.add(c);
  const [type, css, board, pictures] = await Promise.all([
    typography(look, letters, page.name),
    asset("board.css"),
    asset("board.js"),
    asset("pictures.js"),
    ...tiles.map(logos),
  ]);
  page.hand = look.hand !== null;
  const theme = look.theme ?? "auto";
  const style = `${type.faces}:root{${type.variables};${theme === "dark" ? night : day}}${theme === "auto" && !card ? `@media (prefers-color-scheme:dark){:root{${night}}}` : ""}`;

  const shown = Object.fromEntries(Object.entries(page).filter(([key]) => key !== "look" && key !== "noindex"));
  shown.sections = page.sections.map((section: Any) => ({
    ...section,
    // Where a number is from is between them and their AI. It does not go on the page.
    tiles: section.tiles.map((t: Any) => Object.fromEntries(Object.entries(t).filter(([key]) => !["source", "logo", "logo_svg"].includes(key)))),
  }));
  const number = new Intl.NumberFormat(page.lang);
  const words = tiles.map((t: Any) => `<li>${escape(`${t.text ?? `${t.exact === false ? "~" : ""}${t.prefix ?? ""}${number.format(t.number)}${t.suffix ?? ""}`} ${t.words}`)}</li>`).join("");
  // "</script" in the data would end the script.
  const body = JSON.stringify(shown).replace(/</g, "\\u003c");
  // A page inside this one has no address to read the kind of picture from.
  const code = card ? board.replace("location.search", JSON.stringify(`?card=${card}`)) : board;
  const accent = (look.accent ?? "#ff6900").replace("#", "%23");
  const html = `<!doctype html>
<html lang="${escape(page.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(`${page.title} | ${page.name}`)}</title>
<meta name="description" content="${escape(page.description ?? page.lede ?? `${page.name}, ${page.year}`)}">
<meta name="author" content="${escape(page.name)}">
${page.noindex ? '<meta name="robots" content="noindex">' : ""}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='13' fill='${escape(accent)}'/%3E%3C/svg%3E">
<style>
${style.replace(/<\//g, "")}
${css}</style>
</head>
<body>
<div class="page"><noscript><main class="column"><h1>${escape(page.title)}</h1><p class="lede">${escape(page.lede)}</p><ul>${words}</ul></main></noscript></div>
<script type="application/json" id="wrapped">${body}</script>
<script type="module">
${code}
${pictures}
begin();
</script>
</body>
</html>
`;
  return { html, name: page.name, errors, tiles: tiles.length, look };
}

/** For the page shown inside this one: says how high it is, so it never scrolls inside. */
export const PREVIEW = `<script type="module">
const column = () => document.querySelector(".column");
const say = () => column() && parent.postMessage({ wrapped: "height", height: Math.ceil(column().getBoundingClientRect().height) }, "*");
new ResizeObserver(say).observe(document.body);
const wait = setInterval(() => "ready" in document.documentElement.dataset && (clearInterval(wait), new ResizeObserver(say).observe(column()), say()), 50);
</script>`;

/** For a card that is about to be a picture: draws itself on a canvas and sends that. */
export const CAMERA = (width: number, height: number, scale: number) => `<style>
/* Safari cuts an inner shadow in two when it draws into a picture. */
.tile { box-shadow: none; outline: 1px solid var(--edge); outline-offset: -1px; }
</style>
<script type="module">
const until = (done) => new Promise((go) => { const wait = setInterval(() => done() && (clearInterval(wait), go()), 50); });
try {
  await until(() => "ready" in document.documentElement.dataset);
  document.querySelectorAll("script, noscript").forEach((node) => node.remove());
  const page = new XMLSerializer().serializeToString(document.documentElement);
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">\${page}</foreignObject></svg>\`;
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  const canvas = Object.assign(document.createElement("canvas"), { width: ${width * scale}, height: ${height * scale} });
  const pen = canvas.getContext("2d");
  pen.scale(${scale}, ${scale});
  // Safari has the typefaces only the second time.
  for (let i = 0; i < 3; i++) { pen.drawImage(image, 0, 0); await new Promise((go) => setTimeout(go, 120)); }
  parent.postMessage({ wrapped: "picture", picture: canvas.toDataURL("image/png") }, "*");
} catch (problem) {
  parent.postMessage({ wrapped: "picture", problem: String(problem) }, "*");
}
</script>`;
