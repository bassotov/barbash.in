// What /wrapped-skill takes from the skill: the three example boards, built by it, and what /wrapped-skill/make needs to
// build one in the browser (its page code, its typeface, and its looks and rules as data). Run it when the skill changes:
//   node scripts/wrapped-boards.mjs ~/Documents/GitHub/skills/wrapped
import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const skill = resolve(process.argv[2] ?? "");
const out = fileURLToPath(new URL("../public/wrapped-skill/", import.meta.url));
const temp = await mkdtemp(join(tmpdir(), "boards-"));
await mkdir(out, { recursive: true });

for (const name of ["mira", "theo", "anya"]) {
  const folder = join(temp, name);
  await cp(join(skill, "examples", name), folder, { recursive: true });
  const file = join(folder, "wrapped.json");
  // Invented people stay out of search engines. Their other years and their addresses do not exist.
  const board = JSON.parse(await readFile(file, "utf8"));
  await writeFile(file, JSON.stringify({ ...board, years: undefined, url: undefined, noindex: true }));
  process.stdout.write(execFileSync("python3", [join(skill, "scripts/build.py"), folder], { encoding: "utf8" }));
  await cp(join(folder, "site/index.html"), join(out, `${name}.html`));
}
console.log(`Three boards in ${out}`);

// The maker. Only lib/wrapped-maker.ts is written for the browser; everything it knows comes from here.
const make = join(out, "make");
await mkdir(make, { recursive: true });
for (const file of ["board.css", "board.js", "pictures.js", "fonts/UncutSans-Regular.woff2", "fonts/UncutSans-Medium.woff2", "fonts/UncutSans-LICENSE.txt"])
  await cp(join(skill, "app", file), join(make, file.replace("fonts/", "")));
const rules = execFileSync(
  "python3",
  [
    "-c",
    `import json, sys
sys.path.insert(0, sys.argv[1])
import build, looks
plain = lambda value: sorted(value) if isinstance(value, set) else {k: plain(v) for k, v in value.items()} if isinstance(value, dict) else [plain(v) for v in value] if isinstance(value, tuple) else value
print(json.dumps(plain({"papers": looks.PAPERS, "types": looks.TYPES, "looks": looks.LOOKS, "fallback": looks.FALLBACK, "strings": build.STRINGS, "translated": build.TRANSLATED, "kinds": build.KINDS, "common": build.COMMON, "page": build.PAGE, "square": build.SQUARE, "alwaysWide": build.ALWAYS_WIDE, "canBeWide": build.CAN_BE_WIDE, "icons": build.ICON_NAMES, "credit": build.CREDIT}), ensure_ascii=False, indent=1))`,
    join(skill, "scripts"),
  ],
  { encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } },
);
await writeFile(new URL("../src/content/wrapped-rules.json", import.meta.url), rules);

/** Mira's year as a chat would write it: with the data in it. */
const example = JSON.parse(await readFile(join(skill, "examples/mira/wrapped.json"), "utf8"));
delete example.url;
for (const tile of example.sections.flatMap(({ tiles }) => tiles))
  for (const [key, value] of Object.entries(tile))
    if (typeof value === "string" && value.endsWith(".json")) tile[key] = JSON.parse(await readFile(join(skill, "examples/mira", value), "utf8"))[key];
await writeFile(join(make, "example.json"), JSON.stringify(example));
console.log(`The maker in ${make}`);
