// Builds short LinkedIn lesson videos (4:5, 1080x1350, text-led, no narration) from
// videos/lessons/<id>.json, in English and Arabic.
//
//   node scripts/build-lesson-videos.mjs                     # generate projects into videos/lessons/build/<id>.<lang>/
//   node scripts/build-lesson-videos.mjs --check             # + `hyperframes check`
//   node scripts/build-lesson-videos.mjs --render            # + render videos/lessons/renders/<id>.<lang>.mp4, cover .jpg and .srt
//   node scripts/build-lesson-videos.mjs --only=aipm-1.2 --lang=ar --render
//
// The first video is the "base-rate" reveal (AI Product Management 1.2). Its scenes are
// written here; the copy, numbers and dot positions live in the lesson's JSON so they can be
// checked against the lesson. Arabic builds run right to left: text, the dot grid and the
// reveal order are mirrored; numbers stay left to right.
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

const W = 1080, H = 1350;
const D = 42.6;
// Script v2: the customer's phone first, the proud number second, the dots as the proof.
// Headline beats: [key in the lesson JSON, start, end] (seconds).
const HEADS = [
  ["h1", 0.3, 2.4], ["h2", 2.4, 4.6], ["h3a", 4.6, 6.4], ["h3b", 6.4, 8.4], ["h4", 8.4, 11.4], ["h5", 11.4, 14.2],
  ["h6a", 14.2, 15.6], ["h6b", 15.6, 17.6], ["h7", 17.6, 20.2], ["h8", 20.2, 22.8], ["h9", 22.8, 26.6],
  ["h10", 26.6, 29.2], ["h11", 29.2, 32.4], ["h12q", 32.4, 35.8],
];
const T = { stamp: 12.2, grid: 14.8, fraud: 17.6, caught: 20.2, rings: 22.8, sent: 26.6, stats: 29.2, never: 32.4, end: 35.8, ask: 38.2 };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`; };
// Only the number itself goes in a left-to-right isolate: punctuation after it ("0.1%.",
// "90%،") stays outside, so in Arabic it lands on the reading side, not after the digits.
const isoNum = (w) => w.replace(/[\d][\d,.]*%?/, (n) => {
  const m = n.match(/^(.*?)([.,]*)$/);
  return `<bdi dir="ltr">${m[1]}</bdi>${m[2]}`;
});
// Whole words only (never letters), so Arabic letters stay joined. Numbers take the accent colour.
const words = (s, cls) => esc(s).split(/\s+/).map((w) => {
  const num = /\d/.test(w);
  return `<span class="${cls}${num ? " num" : ""}">${num ? isoNum(w) : w}</span>`;
}).join(" ");
const iso = (s) => esc(s).split(/(\s+)/).map((w) => (/\d/.test(w) ? isoNum(w) : w)).join("");

// Dot grid: 40 x 25 = 1,000 dots, one per 1,000 transactions.
const COLS = 40, ROWS = 25, PITCH = 22, DOT = 14;
const GRID_W = COLS * PITCH - (PITCH - DOT), GRID_H = ROWS * PITCH - (PITCH - DOT);
function dotXY(i, rtl) {
  const col = i % COLS, row = Math.floor(i / COLS);
  return { x: (rtl ? COLS - 1 - col : col) * PITCH, y: row * PITCH };
}

function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const dots = Array.from({ length: COLS * ROWS }, (_, i) => {
    const { x, y } = dotXY(i, rtl);
    return `<i class="dot" id="d${i}" style="left:${x}px;top:${y}px"></i>`;
  }).join("");
  const ring = (i, id, cls) => {
    const { x, y } = dotXY(i, rtl);
    return `<i class="ring ${cls}" id="${id}" style="left:${x + DOT / 2}px;top:${y + DOT / 2}px"></i>`;
  };
  const falseRings = v.falseDots.map((i, k) => ring(i, `fr${k}`, "ring-false")).join("");
  const REAL = 11; // the twelfth alert is the real one
  const cards = Array.from({ length: 12 }, (_, i) => `
          <div class="card${i === 0 ? " grey" : ""}" id="c${i}">
            <span class="card-icon">!</span>
            <span class="card-t">
              <span class="ct ct-a">${esc(c.alert)}</span>
              <span class="ct ct-b">${esc(i === REAL ? c.realFraud : c.falseAlarm)}</span>
            </span>
          </div>`).join("");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const GT = 520; // grid top

  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <title>${esc(v.id)} (${lang})</title>
    <script src="assets/gsap.min.js"></script>
    <style>
      @font-face { font-family: "Inter"; font-weight: 400; src: url("assets/fonts/inter-latin-400-normal.woff2") format("woff2"); }
      @font-face { font-family: "Inter"; font-weight: 600; src: url("assets/fonts/inter-latin-600-normal.woff2") format("woff2"); }
      @font-face { font-family: "Inter"; font-weight: 800; src: url("assets/fonts/inter-latin-800-normal.woff2") format("woff2"); }
      @font-face { font-family: "Plex Arabic"; font-weight: 400; src: url("assets/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2") format("woff2"); }
      @font-face { font-family: "Plex Arabic"; font-weight: 600; src: url("assets/fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2") format("woff2"); }
      @font-face { font-family: "JetBrains Mono"; font-weight: 500; src: url("assets/fonts/jetbrains-mono-latin-500-normal.woff2") format("woff2"); }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #131519; }
      #root {
        --c: ${v.color}; --c-rgb: ${rgb(v.color)};
        --ink: #ece9e3; --muted: #9aa0aa; --line: #2b2f37; --panel: #1b1e24;
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b;
        width: 100%; height: 100%; position: relative; overflow: hidden;
        font-family: ${font}; color: var(--ink);
      }
      #stage { position: absolute; inset: 0; }
      .bg-grid { position: absolute; inset: -60px; background-image: radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px); background-size: 44px 44px; }
      .bg-glow { position: absolute; width: 1200px; height: 1200px; ${rtl ? "left: -520px" : "left: 420px"}; top: -560px; border-radius: 50%; background: radial-gradient(circle, rgba(var(--c-rgb), 0.18) 0%, rgba(var(--c-rgb), 0) 62%); }
      .brand { position: absolute; ${rtl ? "right" : "left"}: 72px; top: 56px; display: flex; align-items: center; gap: 14px; font-family: "JetBrains Mono", monospace; font-size: 24px; letter-spacing: 0.12em; color: var(--muted); direction: ltr; }
      .brand-dot { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; }
      .tag { position: absolute; ${rtl ? "right" : "left"}: 72px; top: 100px; padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 28 : 26}px; font-weight: 600; color: var(--muted); }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${rtl ? "right" : "left"}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 60 : 64}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1 { font-size: ${rtl ? 76 : 92}px; text-align: center; top: 230px; }
      #h2, #h3a { text-align: center; }
      #never { position: absolute; left: 72px; right: 72px; top: ${rtl ? 284 : 270}px; font-size: ${rtl ? 60 : 64}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #never span { display: block; opacity: 0; }
      #h12a { color: var(--good); } #h12b { color: var(--bad); }
      /* the phone alert that opens the film */
      .label { position: absolute; left: 72px; right: 72px; top: 480px; text-align: center; font-family: ${rtl ? font : `"JetBrains Mono", monospace`}; font-size: ${rtl ? 38 : 32}px; letter-spacing: ${rtl ? 0 : "0.18em"}; text-transform: uppercase; color: var(--muted); font-weight: 600; opacity: 0; }
      #big { position: absolute; left: 140px; right: 140px; top: 560px; height: 220px; border-radius: 34px; border: 5px solid var(--bad); background: rgba(255,107,94,0.12); display: flex; align-items: center; gap: 34px; padding: 0 48px; opacity: 0; box-shadow: 0 0 60px rgba(255,107,94,0.3); }
      #big .card-icon { width: 96px; height: 96px; font-size: 64px; }
      #big .card-t { height: 90px; }
      #big .ct { font-size: ${rtl ? 70 : 72}px; font-weight: 800; line-height: 90px; }
      /* the stamp */
      #stampWrap { position: absolute; left: 72px; right: 72px; top: 560px; display: flex; justify-content: center; }
      .stamp { padding: 26px 54px 30px; border: 8px solid var(--good); border-radius: 26px; color: var(--good); font-size: ${rtl ? 104 : 116}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; line-height: 1.05; transform: rotate(-4deg); background: #16251f; text-align: center; opacity: 0; }
      .stamp .gloss { display: block; font-family: "Inter", sans-serif; font-size: 34px; font-weight: 600; letter-spacing: 0; margin-top: 4px; }
      /* dots */
      #grid { position: absolute; left: ${(W - GRID_W) / 2}px; top: ${GT}px; width: ${GRID_W}px; height: ${GRID_H}px; opacity: 0; }
      .dot { position: absolute; width: ${DOT}px; height: ${DOT}px; border-radius: 50%; background: #4a505b; display: block; }
      .ring { position: absolute; width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%; border: 5px solid var(--bad); display: block; opacity: 0; }
      .ring-false { width: 40px; height: 40px; margin: -20px 0 0 -20px; border: 4px solid var(--warn); }
      #caughtRing { border-color: var(--good); width: 80px; height: 80px; margin: -40px 0 0 -40px; }
      .legend { position: absolute; left: 72px; right: 72px; top: ${GT + GRID_H + 26}px; text-align: center; font-size: ${rtl ? 38 : 36}px; color: var(--muted); font-weight: 600; opacity: 0; }
      /* alerts */
      #cards { position: absolute; left: 72px; top: 500px; width: 936px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
      .card { height: 124px; border-radius: 18px; border: 3px solid var(--bad); background: rgba(255,107,94,0.1); display: flex; align-items: center; gap: 16px; padding: 0 20px; opacity: 0; }
      .card-icon { width: 44px; height: 44px; flex: none; border-radius: 50%; background: var(--bad); color: #131519; font-family: "Inter", sans-serif; font-weight: 800; font-size: 30px; display: flex; align-items: center; justify-content: center; }
      .card-t { position: relative; flex: 1; height: 44px; }
      .ct { position: absolute; inset: 0; font-size: ${rtl ? 36 : 34}px; font-weight: 600; line-height: 44px; white-space: nowrap; }
      .ct-b { opacity: 0; }
      .card.grey { border-color: #3a3f48; background: rgba(255,255,255,0.03); }
      .card.grey .card-icon { background: #7d838e; }
      .card.grey .ct-a { opacity: 0; } .card.grey .ct-b { opacity: 1; }
      /* the two numbers */
      .stats { position: absolute; left: 72px; right: 72px; top: 560px; display: flex; gap: 28px; align-items: stretch; }
      .stat { flex: 1; padding: 36px 34px 34px; border-radius: 24px; background: #15171c; opacity: 0; }
      .stat-v { font-family: "Inter", sans-serif; font-size: 150px; font-weight: 800; line-height: 1; letter-spacing: -0.03em; }
      .stat-l { margin-top: 16px; font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; color: var(--ink); }
      .stat.a { border: 4px solid var(--good); } .stat.a .stat-v { color: var(--good); }
      .stat.b { border: 4px solid var(--bad); } .stat.b .stat-v { color: var(--bad); }
      /* end card */
      /* The last frame is the whole lesson: the rule, the two numbers, the question, then the course. */
      #s7 { position: absolute; left: 72px; right: 72px; top: 0; bottom: 0; text-align: center; opacity: 0; }
      #s7a { position: absolute; left: 0; right: 0; top: 200px; }
      #s7b { position: absolute; left: 0; right: 0; top: 880px; }
      .s7a { font-size: ${rtl ? 66 : 70}px; font-weight: 800; line-height: ${rtl ? 1.35 : 1.1}; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      .s7b { font-size: ${rtl ? 44 : 44}px; font-weight: 600; line-height: 1.3; color: var(--c); text-wrap: balance; opacity: 0; }
      .end-meta { position: absolute; left: 0; right: 0; top: 1040px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
      .chip { padding: 12px 26px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 34 : 32}px; font-weight: 600; opacity: 0; }
      .free { font-size: ${rtl ? 32 : 30}px; color: var(--ink); opacity: 0; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 26px; white-space: nowrap; padding: 14px 26px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; opacity: 0; }
      .draft { font-size: ${rtl ? 28 : 26}px; color: var(--muted); opacity: 0; }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        ${heads}
        <div id="never"><span id="h12a">${iso(c.h12a)}</span><span id="h12b">${esc(c.h12b)}</span></div>

        <div class="label" id="label">${esc(c.label)}</div>
        <div id="big">
          <span class="card-icon" id="bigIcon">!</span>
          <span class="card-t"><span class="ct ct-a" id="bigA">${esc(c.alert)}</span><span class="ct ct-b" id="bigB">${esc(c.falseAlarm)}</span></span>
        </div>
        <div id="cards">${cards}
        </div>
        <div id="stampWrap"><div class="stamp" id="stamp">${iso(c.stamp)}${c.stampGloss ? `<span class="gloss">${esc(c.stampGloss)}</span>` : ""}</div></div>

        <div id="grid">${dots}${ring(v.fraudDot, "fraudRing", "")}${ring(v.fraudDot, "caughtRing", "")}${falseRings}</div>
        <div class="legend" id="legend">${iso(c.legend)}</div>

        <div class="stats">
          <div class="stat a" id="st1"><div class="stat-v">${iso(c.stat1v)}</div><div class="stat-l">${esc(c.stat1l)}</div></div>
          <div class="stat b" id="st2"><div class="stat-v">${iso(c.stat2v)}</div><div class="stat-l">${esc(c.stat2l)}</div></div>
        </div>

        <section id="s7">
          <div class="s7a" id="s7a">${words(c.s7a, "w")}</div>
          <div class="s7b" id="s7b">${esc(c.s7b)}</div>
          <div class="end-meta">
            <span class="chip" id="s7chip">${iso(c.course)}</span>
            <span class="url" id="s7url">${esc(v.url)}</span>
            <span class="draft" id="s7draft">${esc(c.free)} · ${esc(c.draft)}</span>
          </div>
        </section>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const T = ${JSON.stringify(T)}, D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const FALSE = ${JSON.stringify(v.falseDots)}, FRAUD = ${v.fraudDot}, REAL = ${REAL};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0); // the fictional / illustrative label, first frame to last

      // Headlines: each in at its start, out just before the next
      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the phone buzzes: "Was this you?"
      tl.set("#label", { opacity: 1 }, 0);
      tl.fromTo("#big", { opacity: 0, y: -60, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0.05);
      tl.fromTo("#big", { x: 0 }, { x: 14, duration: 0.06, yoyo: true, repeat: 7, ease: "sine.inOut", immediateRender: false }, 0.4);
      // 2 - it was you: the alert turns grey
      tl.to("#bigA", { opacity: 0, duration: 0.15 }, 2.4);
      tl.to("#bigB", { opacity: 1, duration: 0.2 }, 2.5);
      tl.to("#big", { borderColor: "#3a3f48", backgroundColor: "rgba(255,255,255,0.04)", boxShadow: "0 0 0px rgba(255,107,94,0)", duration: 0.3 }, 2.4);
      tl.to("#bigIcon", { backgroundColor: "#7d838e", duration: 0.3 }, 2.4);
      // 3 - again, and again: it joins eleven more, and they flip faster and faster
      tl.to(["#big", "#label"], { opacity: 0, scale: 0.5, duration: 0.3, ease: out }, 4.5);
      tl.fromTo("#c0", { opacity: 0, scale: 1.4 }, { opacity: 0.85, scale: 1, duration: 0.3, ease: inn }, 4.7);
      for (let i = 1; i < 12; i++) {
        tl.fromTo("#c" + i, { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, 4.75 + 0.06 * i);
        if (i === REAL) continue;
        const at = 5.5 + 1.7 * (1 - Math.pow(1 - (i - 1) / 9, 1.7));
        tl.to("#c" + i + " .ct-a", { opacity: 0, duration: 0.12 }, at);
        tl.to("#c" + i + " .ct-b", { opacity: 1, duration: 0.15 }, at + 0.08);
        tl.to("#c" + i, { borderColor: "#3a3f48", backgroundColor: "rgba(255,255,255,0.03)", opacity: 0.85, duration: 0.2 }, at);
        tl.to("#c" + i + " .card-icon", { backgroundColor: "#7d838e", duration: 0.2 }, at);
      }
      // 4 - the twelfth is real, and nobody is looking any more
      tl.to("#c" + REAL + " .ct-a", { opacity: 0, duration: 0.15 }, 8.7);
      tl.to("#c" + REAL + " .ct-b", { opacity: 1, duration: 0.2 }, 8.8);
      tl.to("#c" + REAL, { scale: 1.08, boxShadow: "0 0 44px rgba(255,107,94,0.7)", duration: 0.35, ease: "back.out(2)" }, 8.7);
      tl.to("#c" + REAL, { scale: 1, boxShadow: "0 0 0px rgba(255,107,94,0)", backgroundColor: "rgba(255,107,94,0.04)", duration: 0.6 }, 10.1);
      // 5 - and the model sending them? the stamp is the answer
      tl.to("#cards", { opacity: 0.15, duration: 0.4 }, 11.4);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, T.stamp);
      // 6 - both are true: a million transactions
      tl.to("#stamp", { opacity: 0, duration: 0.4, ease: out }, 14.2);
      tl.to("#cards", { opacity: 0, duration: 0.3 }, 14.2);
      tl.set("#grid", { opacity: 1 }, T.grid);
      tl.fromTo(".dot", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)", stagger: 0.0012 }, T.grid);
      tl.fromTo("#legend", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 16.4);
      // 7 - one dot in a thousand is fraud
      tl.to(".dot", { backgroundColor: "#353a43", duration: 0.4 }, T.fraud);
      tl.to("#d" + FRAUD, { backgroundColor: "#ff6b5e", scale: 1.5, duration: 0.4, ease: "back.out(3)" }, T.fraud + 0.45);
      tl.fromTo("#fraudRing", { opacity: 0, scale: 3 }, { opacity: 1, scale: 1, duration: 0.5, ease: "expo.out" }, T.fraud + 0.5);
      tl.to("#fraudRing", { scale: 1.35, duration: 0.35, yoyo: true, repeat: 3, ease: "sine.inOut" }, T.fraud + 1.05);
      // 8 - caught
      tl.to("#fraudRing", { opacity: 0, duration: 0.25 }, T.caught);
      tl.fromTo("#caughtRing", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.5)" }, T.caught + 0.3);
      // 9 - and ten honest dots are flagged too
      FALSE.forEach((i, k) => {
        tl.to("#d" + i, { backgroundColor: "#f2b84b", scale: 1.3, duration: 0.25 }, T.rings + 0.4 + k * 0.24);
        tl.fromTo("#fr" + k, { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, T.rings + 0.4 + k * 0.24);
      });
      // 10 - all eleven alerts pulse together
      tl.to(".ring-false", { scale: 1.5, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, T.sent + 0.3);
      tl.to("#caughtRing", { scale: 1.3, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, T.sent + 0.3);
      // 11 - same model, two numbers
      tl.to(["#grid", "#legend"], { opacity: 0.12, duration: 0.4 }, T.stats);
      tl.fromTo("#st1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: inn }, T.stats + 0.3);
      tl.fromTo("#st2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: inn }, T.stats + 0.9);
      tl.to("#st2", { scale: 1.06, duration: 0.3, yoyo: true, repeat: 1 }, T.stats + 1.5);
      // 12 - the do-nothing model: no rings at all, the fraud still there
      tl.to(["#st1", "#st2"], { opacity: 0, duration: 0.3, ease: out }, T.never - 0.3);
      tl.to("#legend", { opacity: 0, duration: 0.2 }, T.never);
      tl.set([".ring-false", "#caughtRing"], { opacity: 0 }, T.never);
      FALSE.forEach((i) => tl.set("#d" + i, { backgroundColor: "#353a43", scale: 1 }, T.never));
      tl.to("#grid", { opacity: 1, duration: 0.4 }, T.never + 0.05);
      tl.fromTo("#h12a", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, T.never + 0.8);
      tl.fromTo("#h12b", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, T.never + 1.6);
      tl.to("#never", { opacity: 0, duration: 0.22, ease: out }, T.end - 0.24);
      tl.to("#grid", { opacity: 0, duration: 0.3, ease: out }, T.end - 0.3);
      // 13-14 - the rule, the question to ask, and where to learn it
      tl.set("#s7", { opacity: 1 }, T.end);
      tl.fromTo("#s7a .w", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.08 }, T.end + 0.15);
      // the two numbers come back and stay to the last frame
      tl.fromTo("#st1", { opacity: 0, y: -60 }, { opacity: 1, y: -95, duration: 0.4, ease: inn, immediateRender: false }, T.end + 1.1);
      tl.fromTo("#st2", { opacity: 0, y: -60 }, { opacity: 1, y: -95, duration: 0.4, ease: inn, immediateRender: false }, T.end + 1.3);
      tl.fromTo("#s7b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: inn }, T.ask);
      tl.fromTo("#s7chip", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, T.ask + 0.5);
      tl.fromTo("#s7url", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 }, T.ask + 0.95);
      tl.fromTo("#s7draft", { opacity: 0 }, { opacity: 1, duration: 0.35 }, T.ask + 1.15);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue, for LinkedIn's caption upload.
function srt(v, lang) {
  const c = v[lang], ar = lang === "ar";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const extra = {
    h1: (t) => `${c.label} · ${c.alert}\n${t}`,
    h5: (t) => `${t}\n${c.stampSrt}`,
    h6b: (t) => `${t}\n${c.legend}`,
    h11: (t) => `${t}\n` + (ar ? `${c.stat1l} ${c.stat1v} · ${c.stat2l} ${c.stat2v}` : `${c.stat1v} ${c.stat1l} · ${c.stat2v} ${c.stat2l}`),
    h12q: (t) => `${t}\n${c.h12a} ${c.h12b}`,
  };
  const cues = HEADS.map(([k, a, b]) => [a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  cues.push([T.end + 0.1, T.ask - 0.1, c.s7a], [T.ask, D - 0.2, c.s7b]);
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

const files = readdirSync(LESSONS).filter((f) => f.endsWith(".json"));
const videos = files.map((f) => JSON.parse(readFileSync(join(LESSONS, f), "utf8"))).filter((v) => !only.length || only.includes(v.id));
if (!videos.length) throw new Error(`No lesson videos match --only=${only.join(",")}`);
for (const v of videos) {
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
      // Cover: the hook, the alert and its question.
      execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "1.8", "-i", mp4, "-frames:v", "1", "-q:v", "3", join(RENDERS, `${name}.jpg`)], { stdio: "inherit" });
      writeFileSync(join(RENDERS, `${name}.srt`), srt(v, lang));
    }
  }
}
