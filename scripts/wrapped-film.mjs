// The film on /wrapped-skill, from the finished masters: light enough for a phone, with posters. Needs ffmpeg.
//   node scripts/wrapped-film.mjs vertical.mp4 wide.mp4 [seconds into the film for the posters, 1 by default]
// Writes public/video/wrapped-skill*.mp4 and *.jpg, and src/content/wrapped-film.json, which tells the page whether there
// is a sound to turn on. A vertical one alone is enough: wide screens then show that. Add --stand-in for a placeholder.
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const LIGHT = 4_000_000;
const flags = process.argv.slice(2);
const standIn = flags.includes("--stand-in");
const at = flags.find((flag) => /^[\d.]+$/.test(flag)) ?? "1";
const [vertical, wide] = flags.filter((flag) => flag !== "--stand-in" && flag !== at);
if (!vertical) throw new Error("Which film? node scripts/wrapped-film.mjs vertical.mp4 wide.mp4");

const path = (name) => fileURLToPath(new URL(`../public/video/${name}`, import.meta.url));
const run = (command, args) => execFileSync(command, args, { encoding: "utf8" });
const ffmpeg = (...args) => run("ffmpeg", ["-v", "error", "-y", ...args]);

/** Fills the frame. A master of another shape loses its edges, never its proportions. */
const fill = (width, height) => `scale=${width}:${height}:force_original_aspect_ratio=increase:flags=lanczos:out_range=tv:out_color_matrix=bt709,crop=${width}:${height},setsar=1`;

function film(master, name, width, height) {
  const { streams, format } = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", master]));
  const { width: w, height: h } = streams.find((stream) => stream.codec_type === "video");
  const sound = streams.some((stream) => stream.codec_type === "audio");
  if (Math.abs(w / h / (width / height) - 1) > 0.02) console.warn(`${master} is ${w}×${h}, so its edges are cut to make it ${width}×${height}`);
  const file = path(`${name}.mp4`);
  // The best picture that is still light.
  for (let crf = 22; ; crf += 2) {
    ffmpeg(
      "-i", master, "-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1",
      "-vf", `${fill(width, height)},fps=30`, "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", `${crf}`,
      // Said out loud, or some browsers guess and the paper turns white.
      "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-c:a", "aac", "-b:a", "96k", "-ac", "2", "-movflags", "+faststart", file,
    );
    const { size } = statSync(file);
    if (size <= LIGHT || crf >= 34) {
      console.log(`${file}: ${(size / 1e6).toFixed(1)} MB, crf ${crf}, ${sound ? "with" : "no"} sound`);
      if (size > LIGHT) console.warn("Still over 4 MB. A shorter or calmer cut would help");
      break;
    }
  }
  ffmpeg("-ss", at, "-i", master, "-frames:v", "1", "-vf", fill(width, height).replace("range=tv:out_color_matrix=bt709", "range=pc:out_color_matrix=bt601"), "-q:v", "4", path(`${name}.jpg`));
  return { sound, seconds: Math.round(Number(format.duration)) };
}

const { sound, seconds } = film(vertical, "wrapped-skill", 1080, 1350);
if (wide) film(wide, "wrapped-skill-wide", 1600, 900);
const facts = { standIn, seconds, sound, wide: Boolean(wide) };
await writeFile(new URL("../src/content/wrapped-film.json", import.meta.url), JSON.stringify(facts, null, 2) + "\n");
console.log(facts);
