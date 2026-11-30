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
// Scene starts (seconds). Hook lands inside the first 3 seconds.
const T = { s1: 0, s2: 4.6, s3: 9.4, s4: 14.0, s5: 17.6, s6: 24.6, s7: 32.1 };
const D = 38.6;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`; };
// Whole words only (never letters), so Arabic letters stay joined. Numbers get the accent
// colour and are isolated left to right inside Arabic lines.
// Only the number itself goes in the left-to-right isolate: punctuation after it ("0.1%.",
// "90%،") stays outside, so in Arabic it lands on the reading side, not after the digits.
const isoNum = (w) => w.replace(/[\d][\d,.]*%?/, (n) => {
  const m = n.match(/^(.*?)([.,]*)$/); // a trailing full stop or comma is punctuation, not part of the number
  return `<bdi dir="ltr">${m[1]}</bdi>${m[2]}`;
});
const words = (s, cls) => esc(s).split(/\s+/).map((w) => {
  const num = /\d/.test(w);
  return `<span class="${cls}${num ? " num" : ""}">${num ? isoNum(w) : w}</span>`;
}).join(" ");
// The same isolation for a line that is not revealed word by word.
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
  const REAL = 4; // the one real alert among twelve cards
  const cards = Array.from({ length: 12 }, (_, i) => `
          <div class="card${i === REAL ? " real" : ""}" id="c${i}">
            <span class="card-icon">!</span>
            <span class="card-t">
              <span class="ct ct-a">${esc(c.alert)}</span>
              <span class="ct ct-b">${esc(i === REAL ? c.realFraud : c.falseAlarm)}</span>
            </span>
          </div>`).join("");
  const heads = ["s2", "s3", "s4", "s5", "s6"].map((k) => `<h2 class="head" id="h${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;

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
      .scene { position: absolute; left: 72px; right: 72px; opacity: 0; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      /* 1 - hook */
      #s1 { top: 360px; display: flex; flex-direction: column; align-items: center; text-align: center; }
      .s1-label { font-family: ${rtl ? font : `"JetBrains Mono", monospace`}; font-size: ${rtl ? 40 : 34}px; letter-spacing: ${rtl ? 0 : "0.18em"}; text-transform: uppercase; color: var(--muted); font-weight: 600; opacity: 0; }
      .stamp { margin-top: 34px; padding: 26px 54px 30px; border: 8px solid var(--good); border-radius: 26px; color: var(--good); font-size: ${rtl ? 104 : 116}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; line-height: 1.05; transform: rotate(-4deg); background: rgba(108,196,160,0.08); opacity: 0; }
      .stamp .gloss { display: block; font-family: "Inter", sans-serif; font-size: 34px; font-weight: 600; letter-spacing: 0; margin-top: 4px; }
      .s1-line { margin-top: 70px; font-size: ${rtl ? 64 : 66}px; font-weight: 800; line-height: 1.18; color: var(--bad); letter-spacing: ${rtl ? 0 : "-0.02em"}; max-width: 920px; text-wrap: balance; }
      .s1-line .num { color: var(--bad); }
      /* 2-6 - headline above the grid or the alert cards */
      .head { position: absolute; left: 72px; right: 72px; top: 180px; font-size: ${rtl ? 60 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #grid { position: absolute; left: ${(W - GRID_W) / 2}px; top: 520px; width: ${GRID_W}px; height: ${GRID_H}px; opacity: 0; }
      .dot { position: absolute; width: ${DOT}px; height: ${DOT}px; border-radius: 50%; background: #4a505b; display: block; }
      .ring { position: absolute; width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%; border: 5px solid var(--bad); display: block; opacity: 0; }
      .ring-false { width: 40px; height: 40px; margin: -20px 0 0 -20px; border: 4px solid var(--warn); }
      #caughtRing { border-color: var(--good); width: 80px; height: 80px; margin: -40px 0 0 -40px; }
      .legend { position: absolute; left: 72px; right: 72px; top: ${520 + GRID_H + 26}px; text-align: center; font-size: ${rtl ? 38 : 36}px; color: var(--muted); font-weight: 600; opacity: 0; }
      /* 6 - alerts */
      #cards { position: absolute; left: 72px; top: 480px; width: 936px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
      .card { height: 112px; border-radius: 18px; border: 3px solid var(--bad); background: rgba(255,107,94,0.1); display: flex; align-items: center; gap: 16px; padding: 0 20px; opacity: 0; }
      .card-icon { width: 44px; height: 44px; flex: none; border-radius: 50%; background: var(--bad); color: #131519; font-family: "Inter", sans-serif; font-weight: 800; font-size: 30px; display: flex; align-items: center; justify-content: center; }
      .card-t { position: relative; flex: 1; height: 40px; }
      .ct { position: absolute; inset: 0; font-size: ${rtl ? 34 : 32}px; font-weight: 600; line-height: 40px; white-space: nowrap; }
      .ct-b { opacity: 0; }
      .stats { position: absolute; left: 72px; right: 72px; top: 1040px; display: flex; gap: 24px; }
      .stat { flex: 1; padding: 18px 26px; border-radius: 18px; opacity: 0; }
      .stat-v { font-family: "Inter", sans-serif; font-size: 84px; font-weight: 800; line-height: 1; letter-spacing: -0.03em; }
      .stat-l { margin-top: 8px; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); }
      .stat.a { border: 3px solid var(--good); color: var(--good); }
      .stat.b { border: 3px solid var(--bad); color: var(--bad); }
      /* 7 - end card */
      #s7 { top: 330px; text-align: center; }
      .s7a { font-size: ${rtl ? 66 : 70}px; font-weight: 800; line-height: ${rtl ? 1.35 : 1.1}; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      .s7b { margin-top: 40px; font-size: ${rtl ? 44 : 42}px; font-weight: 600; line-height: 1.3; color: var(--c); text-wrap: balance; }
      .end-meta { margin-top: 110px; display: flex; flex-direction: column; align-items: center; gap: 18px; }
      .chip { padding: 12px 26px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 34 : 32}px; font-weight: 600; opacity: 0; }
      .free { font-size: ${rtl ? 32 : 30}px; color: var(--ink); opacity: 0; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 26px; white-space: nowrap; padding: 14px 26px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; opacity: 0; }
      .draft { margin-top: 10px; font-size: ${rtl ? 30 : 28}px; color: var(--muted); opacity: 0; }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        <section class="scene" id="s1">
          <div class="s1-label" id="s1label">${esc(c.s1label)}</div>
          <div class="stamp" id="s1stamp">${iso(c.s1stamp)}${c.s1gloss ? `<span class="gloss">${esc(c.s1gloss)}</span>` : ""}</div>
          <div class="s1-line" id="s1line">${words(c.s1line, "w")}</div>
        </section>

        ${heads}
        <div id="grid">${dots}${ring(v.fraudDot, "fraudRing", "")}${ring(v.fraudDot, "caughtRing", "")}${falseRings}</div>
        <div class="legend" id="legend">${esc(c.legend)}</div>

        <section class="scene" id="s6" style="top:0;bottom:0;left:0;right:0">
          <div id="cards">${cards}
          </div>
          <div class="stats">
            <div class="stat a" id="st1"><div class="stat-v">${iso(c.stat1v)}</div><div class="stat-l">${esc(c.stat1l)}</div></div>
            <div class="stat b" id="st2"><div class="stat-v">${iso(c.stat2v)}</div><div class="stat-l">${esc(c.stat2l)}</div></div>
          </div>
        </section>

        <section class="scene" id="s7">
          <div class="s7a" id="s7a">${words(c.s7a, "w")}</div>
          <div class="s7b" id="s7b">${esc(c.s7b)}</div>
          <div class="end-meta">
            <span class="chip" id="s7chip">${iso(c.course)}</span>
            <span class="free" id="s7free">${esc(c.free)}</span>
            <span class="url" id="s7url">${esc(v.url)}</span>
            <span class="draft" id="s7draft">${esc(c.draft)}</span>
          </div>
        </section>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const T = ${JSON.stringify(T)}, D = ${D};
      const FALSE = ${JSON.stringify(v.falseDots)}, FRAUD = ${v.fraudDot}, REAL = ${REAL};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      // Shown from frame 0 and kept: the fictional / illustrative label.
      tl.set("#tag", { opacity: 1 }, 0);

      // 1 - hook: stamp slams in, then the red line, word by word, all by 2.6 s
      tl.set("#s1", { opacity: 1 }, 0);
      tl.fromTo("#s1label", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 0.05);
      tl.fromTo("#s1stamp", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, 0.15);
      tl.fromTo("#s1line .w", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.12 }, 1.2);
      tl.to("#s1stamp", { opacity: 0.35, duration: 0.5 }, 3.4);
      tl.to("#s1", { opacity: 0, y: -30, duration: 0.4, ease: out }, T.s2 - 0.45);

      // Headlines 2-6: each in at its scene start, out just before the next
      const heads = [["#hs2", T.s2, T.s3], ["#hs3", T.s3, T.s4], ["#hs4", T.s4, T.s5], ["#hs5", T.s5, T.s6], ["#hs6", T.s6, T.s7]];
      for (const [id, a, b] of heads) {
        tl.set(id, { opacity: 1 }, a);
        tl.fromTo(id + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.07 }, a + 0.1);
        tl.to(id, { opacity: 0, duration: 0.35, ease: out }, b - 0.4);
      }

      // 2 - a million transactions: the grid fills in reading order
      tl.set("#grid", { opacity: 1 }, T.s2);
      tl.fromTo(".dot", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.0026 }, T.s2 + 0.3);
      tl.fromTo("#legend", { opacity: 0 }, { opacity: 1, duration: 0.5 }, T.s2 + 2.4);

      // 3 - one dot in a thousand is fraud
      tl.to(".dot", { backgroundColor: "#353a43", duration: 0.5 }, T.s3);
      tl.to("#d" + FRAUD, { backgroundColor: "#ff6b5e", scale: 1.5, duration: 0.4, ease: "back.out(3)" }, T.s3 + 0.4);
      tl.fromTo("#fraudRing", { opacity: 0, scale: 3 }, { opacity: 1, scale: 1, duration: 0.6, ease: "expo.out" }, T.s3 + 0.5);
      tl.to("#fraudRing", { scale: 1.35, opacity: 0.4, duration: 0.6, yoyo: true, repeat: 3, ease: "sine.inOut" }, T.s3 + 1.2);

      // 4 - caught: a green ring snaps on
      tl.to("#fraudRing", { opacity: 0, duration: 0.3 }, T.s4);
      tl.fromTo("#caughtRing", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.5)" }, T.s4 + 0.4);

      // 5 - and ten honest dots get flagged too
      FALSE.forEach((i, k) => {
        tl.to("#d" + i, { backgroundColor: "#f2b84b", scale: 1.3, duration: 0.3 }, T.s5 + 1.0 + k * 0.28);
        tl.fromTo("#fr" + k, { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, T.s5 + 1.0 + k * 0.28);
      });
      tl.to(["#grid", "#legend"], { opacity: 0, duration: 0.4, ease: out }, T.s6 - 0.45);

      // 6 - the alerts: twelve go out, eleven are false
      tl.set("#s6", { opacity: 1 }, T.s6);
      tl.fromTo(".card", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.8)", stagger: 0.08 }, T.s6 + 0.5);
      for (let i = 0; i < 12; i++) {
        const at = T.s6 + 2.4 + (i === REAL ? 0 : 0.1 * i);
        tl.to("#c" + i + " .ct-a", { opacity: 0, duration: 0.2 }, at);
        tl.to("#c" + i + " .ct-b", { opacity: 1, duration: 0.25 }, at + 0.15);
        if (i !== REAL) {
          tl.to("#c" + i, { borderColor: "#3a3f48", backgroundColor: "rgba(255,255,255,0.03)", opacity: 0.8, duration: 0.3 }, at);
          tl.to("#c" + i + " .card-icon", { backgroundColor: "#7d838e", duration: 0.3 }, at);
        } else {
          tl.to("#c" + i, { scale: 1.06, boxShadow: "0 0 36px rgba(255,107,94,0.55)", duration: 0.35, ease: "back.out(2)" }, at);
        }
      }
      tl.fromTo("#st1", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: inn }, T.s6 + 4.2);
      tl.fromTo("#st2", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: inn }, T.s6 + 4.9);
      tl.to("#st2", { scale: 1.06, duration: 0.3, yoyo: true, repeat: 1 }, T.s6 + 5.5);
      tl.to("#s6", { opacity: 0, duration: 0.4, ease: out }, T.s7 - 0.45);

      // 7 - the rule, and where to learn it
      tl.set("#s7", { opacity: 1 }, T.s7);
      tl.fromTo("#s7a .w", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: inn, stagger: 0.09 }, T.s7 + 0.15);
      tl.fromTo("#s7b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: inn }, T.s7 + 1.6);
      tl.fromTo("#s7chip", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, T.s7 + 2.6);
      tl.fromTo("#s7free", { opacity: 0 }, { opacity: 1, duration: 0.4 }, T.s7 + 2.9);
      tl.fromTo("#s7url", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, T.s7 + 3.1);
      tl.fromTo("#s7draft", { opacity: 0 }, { opacity: 1, duration: 0.4 }, T.s7 + 3.3);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue, for LinkedIn's caption upload.
function srt(v, lang) {
  const c = v[lang];
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const cues = [
    [0.2, T.s2 - 0.3, `${c.s1label}: ${c.s1stampSrt || c.s1stamp}\n${c.s1line}`],
    [T.s2 + 0.1, T.s3 - 0.3, `${c.s2}\n${c.legend}`],
    [T.s3 + 0.1, T.s4 - 0.3, c.s3],
    [T.s4 + 0.1, T.s5 - 0.3, c.s4],
    [T.s5 + 0.1, T.s6 - 0.3, c.s5],
    [T.s6 + 0.1, T.s6 + 4.0, c.s6],
    [T.s6 + 4.2, T.s7 - 0.3, lang === "ar" ? `${c.stat1l} ${c.stat1v} · ${c.stat2l} ${c.stat2v}` : `${c.stat1v} ${c.stat1l} · ${c.stat2v} ${c.stat2l}`],
    [T.s7 + 0.1, D - 0.2, `${c.s7a}\n${c.s7b}`],
  ];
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
      // Cover: the hook, once the red line has landed.
      execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "3.0", "-i", mp4, "-frames:v", "1", "-q:v", "3", join(RENDERS, `${name}.jpg`)], { stdio: "inherit" });
      writeFileSync(join(RENDERS, `${name}.srt`), srt(v, lang));
    }
  }
}
