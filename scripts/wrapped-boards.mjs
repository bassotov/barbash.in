// The three example boards on /wrapped-skill, built by the skill itself. Run it when the skill or an example changes:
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
