// Builds short LinkedIn lesson videos (4:5, 1080x1350, text-led, no narration) from
// videos/lessons/<id>.json, in English and Arabic.
//
//   node scripts/build-lesson-videos.mjs                     # generate projects into videos/lessons/build/<id>.<lang>/
//   node scripts/build-lesson-videos.mjs --check             # + `hyperframes check`
//   node scripts/build-lesson-videos.mjs --render            # + render videos/lessons/renders/<id>.<lang>.mp4, cover .jpg and .srt
//   node scripts/build-lesson-videos.mjs --only=aipm-1.2 --lang=ar --render
//
// Each video's scenes live in scripts/lesson-videos/<id>.mjs (exports composition, srt, coverAt);
// its copy and numbers live in videos/lessons/<id>.json so they can be checked against the
// lesson. Arabic builds run right to left; numbers and code stay left to right.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LESSONS = join(ROOT, "videos", "lessons");
const BUILD = join(LESSONS, "build");
const RENDERS = join(LESSONS, "renders");
const ASSETS = join(ROOT, "videos", "assets");
const HYPERFRAMES = "hyperframes@0.8.124";

const args = process.argv.slice(2);
const opt = (k) => (args.find((a) => a.startsWith(`--${k}=`)) || "").slice(k.length + 3);
const only = opt("only").split(",").filter(Boolean);
const langs = (opt("lang") || "en,ar").split(",");
const doCheck = args.includes("--check");
const doRender = args.includes("--render");
const quality = opt("quality") || "standard";

const files = readdirSync(LESSONS).filter((f) => f.endsWith(".json"));
const videos = files.map((f) => JSON.parse(readFileSync(join(LESSONS, f), "utf8"))).filter((v) => !only.length || only.includes(v.id));
if (!videos.length) throw new Error(`No lesson videos match --only=${only.join(",")}`);
for (const v of videos) {
  const { composition, srt, coverAt } = await import(`./lesson-videos/${v.id}.mjs`);
  for (const lang of langs) {
    const name = `${v.id}.${lang}`;
    const dir = join(BUILD, name);
    if (existsSync(dir)) rmSync(dir, { recursive: true });
    mkdirSync(dir, { recursive: true });
    cpSync(ASSETS, join(dir, "assets"), { recursive: true });
    writeFileSync(join(dir, "index.html"), composition(v, lang));
    writeFileSync(join(dir, "meta.json"), JSON.stringify({ id: name, name: `${v.id} lesson video (${lang})` }, null, 2) + "\n");
    writeFileSync(join(dir, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { assets: "assets" } }, null, 2) + "\n");
    console.log(`generated  videos/lessons/build/${name}/index.html`);
    const run = (...a) => execFileSync("npx", ["--yes", HYPERFRAMES, ...a], { cwd: dir, stdio: "inherit", env: { ...process.env, HYPERFRAMES_SKIP_SKILLS: "1" } });
    if (doCheck) run("check", ".");
    if (doRender) {
      mkdirSync(RENDERS, { recursive: true });
      const mp4 = join(RENDERS, `${name}.mp4`);
      run("render", ".", "-q", quality, "-o", mp4);
      // Cover: the hook frame, at the time the video's module names.
      execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(coverAt), "-i", mp4, "-frames:v", "1", "-q:v", "3", join(RENDERS, `${name}.jpg`)], { stdio: "inherit" });
      writeFileSync(join(RENDERS, `${name}.srt`), srt(v, lang));
    }
  }
}
