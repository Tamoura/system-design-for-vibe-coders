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

const doVoice = args.includes("--voice");

// ---- Voice-over (--voice) -------------------------------------------------------------------
// The narration in <id>.json ("vo": { voice, en: [one line per segment] }) is spoken by a local
// model (Kokoro, through `hyperframes tts`; needs `pip install kokoro-onnx soundfile` on PATH).
// The voice sets the timing: each segment of the silent cut is held until its line has been
// said, then the picture moves on. Outputs <id>.<lang>.vo.mp4 and a caption file of the narration.
const TAIL = 0.35;   // the last moment of a segment (its exit) plays after the hold
const LEAD = 0.2;    // the voice starts this long after its segment
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
function voiceTrack(v, lang, SEGMENTS, dir) {
  const lines = v.vo[lang];
  if (lines.length !== SEGMENTS.length - 1) throw new Error(`${v.id}: ${lines.length} narration lines for ${SEGMENTS.length - 1} segments`);
  const clips = lines.map((text, i) => {
    const wav = join(dir, `vo-${String(i).padStart(2, "0")}.wav`);
    execFileSync("npx", ["--yes", HYPERFRAMES, "tts", text, "-v", v.vo.voice, "-s", String(v.vo.speed || 1), "-o", wav], { cwd: dir, stdio: "ignore", env: { ...process.env, HYPERFRAMES_SKIP_SKILLS: "1" } });
    return { text, wav, len: dur(wav) };
  });
  const frame = (t) => Math.round(t * 30) / 30;
  const bounds = [0];
  clips.forEach((c, i) => bounds.push(frame(bounds[i] + Math.max(SEGMENTS[i + 1] - SEGMENTS[i], LEAD + c.len + 0.3))));
  bounds[bounds.length - 1] = frame(bounds[bounds.length - 1] + 1.2); // let the final frame rest after the last word
  clips.forEach((c, i) => { c.at = bounds[i] + LEAD; });
  return { clips, bounds };
}
// Re-time the silent composition: a master timeline plays the scene timeline segment by segment.
function retime(html, SEGMENTS, bounds) {
  const D = bounds[bounds.length - 1], oldD = SEGMENTS[SEGMENTS.length - 1];
  const master = `
      const SEG = ${JSON.stringify(SEGMENTS)}, NB = ${JSON.stringify(bounds)};
      const master = gsap.timeline({ paused: true });
      for (let i = 0; i < SEG.length - 1; i++) {
        const a = SEG[i], b = SEG[i + 1], tail = i < SEG.length - 2 ? ${TAIL} : 0;
        master.fromTo(tl, { time: a }, { time: b - tail, duration: b - tail - a, ease: "none", immediateRender: false }, NB[i]);
        if (tail) master.fromTo(tl, { time: b - tail }, { time: b, duration: tail, ease: "none", immediateRender: false }, NB[i + 1] - tail);
      }
      master.to({}, { duration: 0.01 }, ${D} - 0.01);
      window.__timelines["main"] = master;
      master.seek(0);`;
  const marker = `window.__timelines["main"] = tl;\n      tl.seek(0);`;
  if (!html.includes(marker)) throw new Error("retime: timeline marker not found");
  return html.replace(marker, master).replaceAll(`data-duration="${oldD}"`, `data-duration="${D}"`);
}
const srtTime = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };

const files = readdirSync(LESSONS).filter((f) => f.endsWith(".json"));
const videos = files.map((f) => JSON.parse(readFileSync(join(LESSONS, f), "utf8"))).filter((v) => !only.length || only.includes(v.id));
if (!videos.length) throw new Error(`No lesson videos match --only=${only.join(",")}`);
for (const v of videos) {
  const { composition, srt, coverAt, SEGMENTS } = await import(`./lesson-videos/${v.id}.mjs`);
  for (const lang of langs) {
    if (doVoice && !(v.vo && v.vo[lang])) { console.log(`skipped    ${v.id}.${lang}: no narration for this language`); continue; }
    const name = `${v.id}.${lang}${doVoice ? ".vo" : ""}`;
    const dir = join(BUILD, name);
    if (existsSync(dir)) rmSync(dir, { recursive: true });
    mkdirSync(dir, { recursive: true });
    cpSync(ASSETS, join(dir, "assets"), { recursive: true });
    const voice = doVoice ? voiceTrack(v, lang, SEGMENTS, dir) : null;
    writeFileSync(join(dir, "index.html"), voice ? retime(composition(v, lang), SEGMENTS, voice.bounds) : composition(v, lang));
    writeFileSync(join(dir, "meta.json"), JSON.stringify({ id: name, name: `${v.id} lesson video (${lang})` }, null, 2) + "\n");
    writeFileSync(join(dir, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { assets: "assets" } }, null, 2) + "\n");
    console.log(`generated  videos/lessons/build/${name}/index.html`);
    const run = (...a) => execFileSync("npx", ["--yes", HYPERFRAMES, ...a], { cwd: dir, stdio: "inherit", env: { ...process.env, HYPERFRAMES_SKIP_SKILLS: "1" } });
    if (doCheck) run("check", ".");
    if (doRender) {
      mkdirSync(RENDERS, { recursive: true });
      const mp4 = join(RENDERS, `${name}.mp4`);
      if (voice) {
        // Picture first, then the narration mixed in at each clip's start and levelled for phones.
        const silent = join(dir, "silent.mp4");
        run("render", ".", "-q", quality, "-o", silent);
        const D = voice.bounds[voice.bounds.length - 1];
        const ins = voice.clips.flatMap((c) => ["-i", c.wav]);
        const chain = voice.clips.map((c, i) => `[${i + 1}:a]adelay=${Math.round(c.at * 1000)}:all=1[a${i}]`).join(";");
        const mix = `${chain};${voice.clips.map((_, i) => `[a${i}]`).join("")}amix=inputs=${voice.clips.length}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_dur=${D}[a]`;
        execFileSync("ffmpeg", ["-v", "error", "-y", "-i", silent, ...ins, "-filter_complex", mix, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", String(D), "-movflags", "+faststart", mp4], { stdio: "inherit" });
        execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(coverAt), "-i", mp4, "-frames:v", "1", "-q:v", "3", join(RENDERS, `${name}.jpg`)], { stdio: "inherit" });
        writeFileSync(join(RENDERS, `${name}.srt`), voice.clips.map((c, i) => `${i + 1}\n${srtTime(c.at)} --> ${srtTime(c.at + c.len)}\n${c.text}\n`).join("\n"));
        writeFileSync(join(dir, "cues.json"), JSON.stringify({ bounds: voice.bounds, clips: voice.clips.map(({ text, at, len }) => ({ text, at, len })) }, null, 2));
        continue;
      }
      run("render", ".", "-q", quality, "-o", mp4);
      // Cover: the hook frame, at the time the video's module names.
      execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(coverAt), "-i", mp4, "-frames:v", "1", "-q:v", "3", join(RENDERS, `${name}.jpg`)], { stdio: "inherit" });
      writeFileSync(join(RENDERS, `${name}.srt`), srt(v, lang));
    }
  }
}

// ---- Web copies for the course pages (--web) --------------------------------------------------
// Small copies of the silent cuts, with a poster and WebVTT captions, in videos/lessons/web/,
// listed per course in <course>.json; scripts/lesson-video.mjs puts them at the top of the lesson.
if (args.includes("--web")) {
  const WEB = join(LESSONS, "web");
  mkdirSync(WEB, { recursive: true });
  for (const v of videos) {
    const { srt, coverAt } = await import(`./lesson-videos/${v.id}.mjs`);
    const listFile = join(WEB, `${v.course}.json`);
    const list = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : { lessons: {} };
    const have = [];
    for (const lang of langs) {
      const src = join(RENDERS, `${v.id}.${lang}.mp4`);
      if (!existsSync(src)) { console.log(`skipped    ${v.id}.${lang}: not rendered yet`); continue; }
      const out = join(WEB, `${v.id}.${lang}`);
      execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart", `${out}.mp4`], { stdio: "inherit" });
      execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(coverAt), "-i", src, "-frames:v", "1", "-vf", "scale=720:-2", "-q:v", "5", `${out}.jpg`], { stdio: "inherit" });
      writeFileSync(`${out}.vtt`, "WEBVTT\n\n" + srt(v, lang).replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, "$1.$2"));
      have.push(lang);
      console.log(`web copy   videos/lessons/web/${v.id}.${lang}.mp4`);
    }
    if (have.length) list.lessons[v.lesson] = have;
    writeFileSync(listFile, JSON.stringify(list, null, 2) + "\n");
  }
}
