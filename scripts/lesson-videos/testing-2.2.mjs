// Lesson video: Software Testing 2.2, "300 green tests. The total is wrong."
// Copy and numbers live in videos/lessons/testing-2.2.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.5, STILL = 41; // after STILL nothing moves
// Headline beats: [key, start, end]. The final frame's rule is its own block (#rule1, #rule2).
const HEADS = [
  ["h2", 4.9, 11.5], ["h3", 11.5, 16.5], ["h4", 16.5, 21.5], ["h5", 21.5, 26], ["h6", 26, 30.5], ["h7", 30.5, 35.5],
];
const TICK = "✓", CROSS = "✗";
// Layout, in the English (left-to-right) frame; Arabic mirrors every x.
const WX = 90, WY = 262, SQ = 24, GAP = 6;        // the wall of 300 squares, 900 x 294
const WS = 0.55, WY2 = 540;                        // the wall in beat 2: scale and top
const LA = 672, LB = 924, LH = 220;                // the two lanes
const GY = 450, GF = 362, GS = 0.85;               // the grid: top in beat 7, top and scale in the final frame

// A gloss never breaks across lines.
const gl = (s) => iso(s).replace(/\([A-Za-z][^)]*\)/g, (m) => `<span style="white-space:nowrap">${m}</span>`);

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const L = (x, w) => (rtl ? W - x - w : x);                    // left edge of a box drawn at x in the English frame
  const P = (x, y, w, h) => `left:${L(x, w)}px;top:${y}px;width:${w}px;${h ? `height:${h}px;` : ""}`;
  // A column's type never parts from the word before it (Arabic "عمود INTEGER").
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w").replace(/ (<span class="w">(?:INTEGER|REAL)<\/span>)/g, rtl ? "&nbsp;$1" : " $1")}</h2>`).join("\n        ");
  // The number, character for character: "0.30" in white, the zeros that follow in grey, the last 4 in red.
  const bad = v.bad;
  const digits = (cls = "") => `<bdi dir="ltr" class="mono numx ${cls}">${[...bad].map((ch, i) => `<span class="d ${i < 4 ? "dw" : i < bad.length - 1 ? "dz" : "d4"}">${ch}</span>`).join("")}</bdi>`;
  const squares = Array.from({ length: v.count }, () => `<i class="sq"></i>`).join("");
  const badge = (id, ok) => `<span class="bdg ${ok ? "ok" : "no"}" id="${id}"><i class="mk">${ok ? TICK : CROSS}</i><span>${esc(ok ? c.pass : c.fail)}</span></span>`;
  const stamp = (id) => `<div class="stamp" id="${id}">${esc(c.stamp.slice(0, -1))}<span class="qm">${esc(c.stamp.slice(-1))}</span></div>`;
  const code = v.code.map((l, i) => `<div class="cl" id="cl${i}">${esc(l).replace(/^ +/, (m) => "&nbsp;".repeat(m.length)).replace(/Decimal\(&quot;0\.30&quot;\)/, (m) => `<span id="dec">${m}</span>`)}</div>`).join("");
  // The fan of wires from the wall to the dict box, and the one that never reaches the database.
  const fan = Array.from({ length: 12 }, (_, i) => {
    const x1 = 579, y1 = 548 + i * 13.4, x2 = 738, y2 = 532 + i * 11.4;
    const len = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return { x: rtl ? W - x1 : x1, y: y1, len: +len.toFixed(1), a: +(rtl ? 180 - a : a).toFixed(2) };
  });
  const dashA = Math.atan2(200, 208) * 180 / Math.PI;
  const cell = (id, ok, sub) => `<div class="gc ${ok ? "ok" : "no"}" id="${id}"><i class="ring"></i><span class="gin"><i class="mk">${ok ? TICK : CROSS}</i><span>${esc(ok ? c.pass : c.fail)}</span></span>${sub || ""}</div>`;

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
      .bg-glow { position: absolute; width: 1200px; height: 1200px; ${rtl ? "left: -520px" : "left: 420px"}; top: -560px; border-radius: 50%; background: radial-gradient(circle, rgba(var(--c-rgb), 0.16) 0%, rgba(var(--c-rgb), 0) 62%); }
      .brand { position: absolute; ${S}: 72px; top: 56px; display: flex; align-items: center; gap: 14px; font-family: "JetBrains Mono", monospace; font-size: 24px; letter-spacing: 0.12em; color: var(--muted); direction: ltr; }
      .brand-dot { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; }
      .tag { position: absolute; ${S}: 72px; top: 98px; padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .mk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: block; line-height: 1; }
      /* the number: 0.3, fifteen zeros, 4 */
      .numx { white-space: nowrap; display: inline-block; }
      .d { display: inline-block; }
      .dw { color: var(--ink); } .dz { color: #7d838e; } .d4 { color: var(--bad); }
      /* 1 - the green wall and the wrong total */
      #cap1 { font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #wall { position: absolute; left: ${WX}px; top: ${WY}px; width: ${30 * SQ + 29 * GAP}px; display: grid; grid-template-columns: repeat(30, ${SQ}px); gap: ${GAP}px; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .sq { width: ${SQ}px; height: ${SQ}px; border-radius: 5px; border: 2px solid #4a505b; background: rgba(0,0,0,0); display: block; }
      #cnt1 { text-align: center; font-size: ${rtl ? 44 : 44}px; line-height: 1.3; font-weight: 800; color: var(--good); white-space: nowrap; }
      #cnt1 bdi { font-family: "Inter", sans-serif; }
      .hk { text-align: center; font-size: ${rtl ? 72 : 78}px; line-height: 1.25; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; white-space: nowrap; }
      #hk1 { color: var(--c); } #hk2 { color: var(--bad); }
      #tile { border-radius: 24px; background: var(--panel); border: 3px solid #3a3f49; padding: 18px 18px 22px; transform-origin: ${rtl ? "0%" : "100%"} 0%; }
      #tileLab { font-size: ${rtl ? 36 : 34}px; line-height: 46px; font-weight: 600; color: var(--muted); padding: 0 10px; }
      #sum { display: block; text-align: center; font-size: 40px; line-height: 56px; color: var(--ink); }
      #resW { display: block; text-align: center; direction: ltr; line-height: 104px; }
      #res { font-size: 76px; line-height: 104px; }
      #res .d { opacity: 0; }
      /* the number, parked opposite the tag */
      #numChip { ${E}: 72px; top: 50px; padding: 6px 16px; border-radius: 12px; border: 3px solid var(--bad); background: #24161a; font-size: 30px; line-height: 40px; direction: ltr; transform-origin: ${rtl ? "0%" : "100%"} 0%; }
      /* 2 - 300 unit tests, one stand-in, a database nobody asked */
      #cap2 { font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .stampW { display: flex; opacity: 1; }
      .stamp { padding: 2px 22px 6px; border: 5px double #c9cdd4; border-radius: 14px; color: #c9cdd4; background: #1b1e24; font-size: ${rtl ? 38 : 40}px; line-height: 1.35; font-weight: 800; white-space: nowrap; opacity: 0; }
      .qm { display: inline-block; }
      #dict { border-radius: 24px; background: var(--panel); border: 4px solid var(--ink); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
      #dict b { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 64px; line-height: 1.2; direction: ltr; }
      #dict span { font-size: ${rtl ? 34 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .fan { position: absolute; height: 3px; background: var(--good); transform-origin: 0 50%; opacity: 0; }
      .fan::after { content: ""; position: absolute; right: -3px; top: -5.5px; border: 7px solid transparent; border-left: 11px solid var(--good); border-right: 0; }
      #dash { position: absolute; height: 0; border-top: 4px dashed #6b727e; transform-origin: 0 50%; opacity: 0; }
      .cy { position: absolute; left: 0; right: 0; border: 4px dashed #6b727e; }
      #cyB { top: 27px; bottom: 27px; border-top: 0; border-bottom: 0; background: var(--panel); }
      #cyT { top: 0; height: 54px; border-radius: 50%; background: #262a32; }
      #cyBt { bottom: 0; height: 54px; border-radius: 50%; background: var(--panel); }
      #cyLab { position: absolute; left: 14px; right: 14px; top: 60px; bottom: 26px; display: flex; align-items: center; justify-content: center; text-align: center; font-size: ${rtl ? 31 : 32}px; line-height: 1.25; font-weight: 800; color: var(--muted); text-wrap: balance; }
      #zeroW { font-family: "Inter", sans-serif; font-size: 124px; line-height: 1.1; font-weight: 800; color: var(--muted); white-space: nowrap; }
      #zeroN { display: inline-block; color: var(--ink); font-weight: 800; }
      #zeroL { font-size: ${rtl ? 40 : 42}px; line-height: 1.3; font-weight: 600; text-wrap: balance; }
      /* 3 - what the real database stored and added */
      #colW { display: flex; justify-content: center; }
      #colChip { display: flex; align-items: center; gap: 14px; padding: 8px 12px; padding-inline-start: 24px; border-radius: 16px; background: var(--panel); border: 2px solid #3a3f49; font-size: ${rtl ? 34 : 34}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .ty { display: inline-block; padding: 2px 14px; border-radius: 10px; font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 32px; line-height: 44px; direction: ltr; }
      .ty.r { border: 3px solid var(--warn); color: var(--warn); background: rgba(242,184,75,0.08); }
      .ty.i { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.08); }
      .cellv { border-radius: 14px; background: #15171c; border: 2px solid #3a3f49; display: flex; align-items: center; justify-content: center; font-size: 42px; }
      #sumRule { background: var(--ink); border-radius: 2px; }
      #totRow { display: flex; align-items: center; justify-content: space-between; }
      #totLab { font-size: ${rtl ? 36 : 36}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #totVal { font-size: 60px; line-height: 90px; opacity: 0; transform-origin: ${rtl ? "0%" : "100%"} 50%; }
      #expW { display: flex; align-items: center; justify-content: flex-end; gap: 18px; opacity: 1; }
      #neq { font-style: normal; font-family: "Inter", sans-serif; font-size: 52px; line-height: 1; font-weight: 800; color: var(--bad); opacity: 0; }
      #exp { padding: 8px 22px; border-radius: 14px; border: 2px solid #6b727e; background: var(--panel); color: #c9cdd4; font-size: ${rtl ? 34 : 34}px; line-height: 1.3; font-weight: 600; white-space: nowrap; opacity: 0; }
      /* 4-6 - one test, two lanes */
      #code { border-radius: 18px; background: #0e1014; border: 2px solid var(--line); padding: 14px 22px 16px; font-size: 30px; line-height: 50px; color: #9aa0aa; text-align: left; }
      .cl { white-space: nowrap; }
      #dec { border-radius: 8px; padding: 2px 4px; margin: 0 -4px; }
      #asW { display: flex; justify-content: center; }
      #assume { padding: 6px 20px; border-radius: 999px; border: 3px dashed var(--muted); background: #131519; font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      #assume bdi { color: var(--good); font-family: "JetBrains Mono", monospace; }
      #asArrow { width: 0; border-left: 5px dotted var(--muted); transform-origin: 50% 0; }
      #asArrow::after { content: ""; position: absolute; left: -11.5px; bottom: -6px; border: 9px solid transparent; border-top: 13px solid var(--muted); border-bottom: 0; }
      #laneAg { position: absolute; inset: 0; transform-origin: 50% ${LA + LH / 2}px; }
      .lane { border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; }
      #laneB { background: rgba(27,30,36,0); border: 3px dashed #3a3f49; }
      .llab { font-size: ${rtl ? 32 : 32}px; line-height: 56px; font-weight: 800; white-space: nowrap; }
      .swap { display: inline-grid; } .swap > span { grid-area: 1 / 1; opacity: 0; white-space: nowrap; }
      .bw { display: flex; justify-content: flex-end; align-items: center; opacity: 1; }
      .bdg { display: flex; align-items: center; gap: 10px; padding: 0 20px; height: 56px; border-radius: 14px; font-size: ${rtl ? 36 : 34}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      .bdg .mk { font-size: 38px; }
      .bdg.ok { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.12); }
      .bdg.no { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.12); }
      .track { height: 4px; border-radius: 2px; background: #3a3f49; }
      .run { position: absolute; left: 0; top: 0; width: 18px; height: 18px; border-radius: 50%; background: var(--ink); opacity: 0; z-index: 2; } /* above the lane cards, which come later in the page */
      #bubA { display: flex; align-items: center; justify-content: center; border-radius: 36px; border: 3px solid var(--good); background: #15211d; color: var(--good); font-size: 46px; }
      .tyW { display: flex; align-items: center; justify-content: center; }
      #numB { font-size: 56px; line-height: 90px; text-align: left; }
      #numB .d { color: var(--bad); opacity: 0; }
      .dc { border-radius: 12px; background: #15171c; border: 2px solid #6b727e; font-size: 30px; line-height: 52px; text-align: center; }
      #sumB { display: flex; align-items: center; gap: 16px; font-size: 38px; line-height: 90px; opacity: 1; }
      #sumB > * { opacity: 0; white-space: nowrap; }
      #sumB .tok { display: inline-block; margin: 0 5px; opacity: 0; }
      #sumArrow { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 56px; line-height: 90px; color: var(--good); }
      #sumRes { color: var(--good); }
      /* 7-8 - the grid, then the whole lesson */
      #grid { position: absolute; left: 72px; top: ${GY}px; width: 936px; display: flex; flex-direction: column; gap: 12px; transform-origin: 50% 0; opacity: 1; }
      #grid > * { opacity: 0; }
      .grow { display: flex; gap: 24px; }
      #gh { padding: 0 13px; height: 52px; }
      .gth { flex: 1; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 36 : 36}px; font-weight: 800; white-space: nowrap; color: #c9cdd4; }
      .gth bdi { font-family: "JetBrains Mono", monospace; font-weight: 500; margin: 0 10px; }
      #gh .gth:first-child bdi { color: var(--warn); } #gh .gth:last-child bdi { color: var(--good); }
      .gblock { padding: 0 10px 10px; border: 3px solid rgba(0,0,0,0); border-radius: 24px; }
      .glab { font-size: ${rtl ? 36 : 36}px; line-height: 56px; font-weight: 800; white-space: nowrap; padding: 0 6px; }
      .gc { flex: 1; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border-radius: 18px; border: 3px solid #3a3f49; background: #15171c; }
      .g1c { height: 200px; } .g2c { height: 290px; }
      .gc.ok { border-color: var(--good); background: rgba(108,196,160,0.1); color: var(--good); }
      .gc.no { border-color: var(--bad); background: rgba(255,107,94,0.1); color: var(--bad); }
      .gin { display: flex; align-items: center; gap: 12px; font-size: ${rtl ? 46 : 44}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .gin .mk { font-size: 50px; }
      .gsub { font-size: 36px; line-height: 1.4; }
      .gsub.g { color: var(--good); font-family: "JetBrains Mono", monospace; direction: ltr; }
      .ring { position: absolute; inset: -9px; border-radius: 24px; border: 6px solid var(--warn); opacity: 0; display: block; }
      #g1b .gin { opacity: 0; }
      .rule { text-align: center; font-size: ${rtl ? 46 : 47}px; line-height: 60px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; white-space: nowrap; }
      #rule2 { color: var(--c); }
      #keyL { display: flex; align-items: center; justify-content: center; gap: 16px; font-size: ${rtl ? 30 : 32}px; line-height: 44px; font-weight: 600; white-space: nowrap; }
      #mini { width: 120px; height: 40px; flex: none; display: block; background-color: var(--good); background-image: linear-gradient(to right, #131519 1px, transparent 1px), linear-gradient(to bottom, #131519 1px, transparent 1px); background-size: 4px 4px; }
      #keyL .g { color: var(--good); font-weight: 800; } #keyL .wn { color: var(--warn); font-weight: 800; }
      #low { position: absolute; left: 72px; right: 72px; top: 838px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 12 : 14}px; }
      #low > * { opacity: 0; }
      .remedy { align-self: stretch; padding: 10px 22px 12px; border-radius: 16px; border: 3px solid var(--c); border-inline-start-width: 12px; background: rgba(var(--c-rgb), 0.08); font-size: ${rtl ? 30 : 31}px; line-height: 1.34; font-weight: 600; text-wrap: balance; }
      .remedy b { color: var(--c); font-weight: 800; }
      .ask { align-self: stretch; text-align: center; padding: 12px 20px; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 42 : 42}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 6 : 8}px; }
      .chip { padding: 6px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 8px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: 1.28; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div class="abs mono" id="numChip">${digits()}</div>

        ${heads}

        <div class="abs" id="cap1" style="${P(WX, 196, 900)}">${esc(c.cap1)}</div>
        <div id="wall">${squares}</div>
        <div class="abs" id="cnt1" style="left:72px;top:578px;width:936px"><bdi dir="ltr"><span id="cntN">0</span> / ${v.count}</bdi> <span id="cntW" style="opacity:0">${esc(c.cntWord)}</span></div>
        <div class="abs hk" id="hk1" style="left:72px;top:656px;width:936px">${iso(c.hook1)}</div>
        <div class="abs hk" id="hk2" style="left:72px;top:756px;width:936px">${esc(c.hook2)}</div>
        <div class="abs" id="tile" style="left:72px;top:920px;width:936px">
          <div id="tileLab">${esc(c.tileLabel)}</div>
          <bdi dir="ltr" class="mono" id="sum">${esc(v.sum)}</bdi>
          <span id="resW">${digits().replace('class="mono numx "', 'class="mono numx" id="res"')}</span>
        </div>

        <div class="abs" id="cap2" style="${P(72, 478, 600)}">${gl(c.cap2)}</div>
        <div class="abs stampW" style="${P(252, 664, 360)};justify-content:center">${stamp("stamp")}</div>
        <div class="abs" id="dict" style="${P(748, 500, 260, 190)}"><b>dict</b><span>${esc(c.dictCap)}</span></div>
        ${fan.map((f, i) => `<i class="fan" id="fan${i}" style="left:${f.x}px;top:${(f.y - 1.5).toFixed(1)}px;width:${f.len}px"></i>`).join("")}
        <i id="dash" style="left:${rtl ? W - 500 : 500}px;top:714px;width:290px"></i>
        <div class="abs" id="cyl" style="${P(708, 890, 300, 190)}"><i class="cy" id="cyBt"></i><i class="cy" id="cyB"></i><i class="cy" id="cyT"></i><span id="cyLab">${esc(c.dbReal)}</span></div>
        <div class="abs" id="zeroW" style="${P(72, 886, 600)}"><bdi dir="ltr"><span id="zeroN">${v.count}</span> / ${v.count}</bdi></div>
        <div class="abs" id="zeroL" style="${P(72, 1030, 600)}">${esc(c.zeroLabel)}</div>

        <div class="abs" id="colW" style="left:72px;top:664px;width:936px"><div id="colChip"><span>${esc(c.colChip)}</span><span class="ty r" id="tyReal">REAL</span></div></div>
        ${[0, 1, 2].map((i) => `<div class="abs cellv mono" id="cell${i}" style="left:280px;top:${740 + i * 82}px;width:520px;height:72px"><bdi dir="ltr">${esc(v.amount)}</bdi></div>`).join("")}
        <div class="abs" id="sumRule" style="left:72px;top:990px;width:936px;height:4px"></div>
        <div class="abs" id="totRow" style="left:72px;top:1004px;width:936px;height:90px;opacity:1"><span id="totLab">${esc(c.tileLabel)}</span>${digits().replace('class="mono numx "', 'class="mono numx" id="totVal"')}</div>
        <div class="abs" id="expW" style="left:72px;top:1108px;width:936px"><i id="neq">≠</i><span id="exp">${iso(c.expected)}</span></div>

        <div class="abs mono" id="code" dir="ltr" style="left:72px;top:452px;width:936px">${code}</div>
        <i class="run" id="runA"></i><i class="run" id="runB"></i>
        <div id="laneAg">
          <div class="abs lane" id="laneA" style="left:72px;top:${LA}px;width:936px;height:${LH}px"></div>
          <div class="abs llab" id="laLab" style="${P(98, LA + 16, 660)}">${esc(c.laneA)}</div>
          <div class="abs bw" style="${P(764, LA + 16, 220, 56)}">${badge("laPass", true)}</div>
          <div class="abs track" id="laTrack" style="left:98px;top:${LA + 82}px;width:884px"></div>
          <div class="abs mono" id="bubA" style="${P(640, LA + 108, 160, 76)}"><bdi dir="ltr">${esc(v.good)}</bdi></div>
        </div>
        <div class="abs" id="asW" style="${P(520, 598, 400)}"><span id="assume">${iso(c.assume)}</span></div>
        <div class="abs" id="asArrow" style="left:${(rtl ? W - 720 : 720) - 2.5}px;top:656px;height:${LA + 108 - 656 - 14}px"></div>

        <div class="abs lane" id="laneB" style="left:72px;top:${LB}px;width:936px;height:${LH}px"></div>
        <div class="abs llab" id="lbLab" style="${P(98, LB + 16, 660)}">${esc(c.laneB)} · <span class="swap"><span id="lbR">${esc(c.colReal)}</span><span id="lbI">${esc(c.colInt)}</span></span></div>
        <div class="abs bw" style="${P(764, LB + 16, 220, 56)}"><span class="swap" style="direction:${dir}">${badge("lbFail", false)}${badge("lbPass", true)}</span></div>
        <div class="abs track" id="lbTrack" style="left:98px;top:${LB + 82}px;width:884px"></div>
        <div class="abs tyW" id="colR" style="${P(98, LB + 112, 170, 64)}"><span class="ty r">REAL</span></div>
        <div class="abs tyW" id="colI" style="${P(98, LB + 112, 170, 64)}"><span class="ty i">INTEGER</span></div>
        ${[0, 1, 2].map((i) => `<div class="abs dc mono" id="dc${i}" style="${P(300 + i * 150, LB + 116, 120, 56)}"><bdi dir="ltr">${esc(v.amountShort)}</bdi></div>`).join("")}
        <div class="abs" id="numBW" style="${P(290, LB + 99, 690, 90)};opacity:1;direction:ltr;text-align:${rtl ? "right" : "left"}">${digits().replace('class="mono numx "', 'class="mono numx" id="numB"')}</div>
        <div class="abs mono" id="sumB" style="${P(290, LB + 99, 690, 90)};direction:${dir}"><bdi dir="ltr" id="sumToks">${v.minor.map((t) => `<span class="tok">${esc(t)}</span>`).join("")}</bdi><span id="sumArrow">${rtl ? "←" : "→"}</span><bdi dir="ltr" id="sumRes">${esc(v.result)}</bdi></div>
        <div class="abs stampW" style="${P(648, 1166, 360)};justify-content:flex-end">${stamp("stamp2")}</div>

        <div id="grid">
          <div class="grow" id="gh"><div class="gth">${iso(c.colReal).replace("REAL", '<bdi dir="ltr">REAL</bdi>')}</div><div class="gth">${iso(c.colInt).replace("INTEGER", '<bdi dir="ltr">INTEGER</bdi>')}</div></div>
          <div class="gblock" id="g1"><div class="glab">${esc(c.rowMock)}</div><div class="grow">${cell("g1a", true).replace('class="gc', 'class="g1c gc')}${cell("g1b", true).replace('class="gc', 'class="g1c gc')}</div></div>
          <div class="gblock" id="g2"><div class="glab">${esc(c.rowReal)}</div><div class="grow">${cell("g2a", false, `<span class="gsub">${digits()}</span>`).replace('class="gc', 'class="g2c gc')}${cell("g2b", true, `<bdi dir="ltr" class="gsub g">${esc(v.good)}</bdi>`).replace('class="gc', 'class="g2c gc')}</div></div>
        </div>

        <div class="abs rule" id="rule1" style="left:40px;top:172px;width:1000px">${esc(c.rule1)}</div>
        <div class="abs rule" id="rule2" style="left:40px;top:232px;width:1000px">${esc(c.rule2)}</div>
        <div class="abs" id="keyL" style="left:40px;top:304px;width:1000px"><i id="mini"></i><span><span class="g">${iso(c.keyA)}</span> · <span class="wn">${esc(c.keyWarn)}</span> ${esc(c.keyRest)}</span></div>
        <div id="low">
          <div class="remedy" id="f1"><b>${esc(c.remedyLabel)}</b> ${gl(c.remedy)}</div>
          <div class="ask" id="f2">${esc(c.ask)}</div>
          <div class="meta" id="f3">
            <span class="chip">${iso(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const RTL = ${rtl}, SGN = ${sgn}, N = ${v.count};
      const FAN = ${JSON.stringify(fan)};
      const X = (x) => (RTL ? ${W} - x : x); // a point of the English frame, mirrored for Arabic
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b", INK = "#ece9e3";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, from = 0.5) => tl.fromTo(sel, { opacity: 0, scale: from }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, t);
      // The background and the rail come to rest with the final frame.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }
      gsap.set(".stamp", { rotation: -6 });
      FAN.forEach((f, i) => gsap.set("#fan" + i, { rotation: f.a, scaleX: 0 }));
      gsap.set("#dash", { rotation: ${(rtl ? 180 - dashA : dashA).toFixed(2)}, scaleX: 0 });

      // 1 - the hook is on screen from the first frame; the wall turns green and the total types in beside it.
      tl.set(["#cap1", "#cnt1", "#hk1", "#hk2", "#tile"], { opacity: 1 }, 0);
      tl.to(".sq", { backgroundColor: GOOD, borderColor: GOOD, duration: 0.08, ease: "none", stagger: 0.8 / N }, 0.02);
      for (let k = 1; k <= 10; k++) tl.set("#cntN", { textContent: String(k * N / 10) }, k * 0.082);
      tl.to("#cntW", { opacity: 1, duration: 0.15 }, 0.85);
      tl.to("#res .d", { opacity: 1, duration: 0.02, ease: "none", stagger: 0.028 }, 0.95);
      tl.fromTo("#res .d4", { scale: 1 }, { scale: 1.5, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 1.5);
      tl.to("#res .d4", { boxShadow: "0 5px 0 " + BAD, duration: 0.15 }, 1.6);
      tl.to("#tile", { borderColor: BAD, duration: 0.2 }, 1.5);
      tl.fromTo("#hk1", { scale: 1 }, { scale: 1.05, duration: 0.14, yoyo: true, repeat: 1, immediateRender: false }, 1.7);
      tl.fromTo("#hk2", { scale: 1 }, { scale: 1.07, duration: 0.14, yoyo: true, repeat: 1, immediateRender: false }, 2.0);
      // 2 - every one of the 300 went to a stand-in; none asked the database
      hide(["#hk1", "#hk2", "#cap1", "#cnt1"], 4.5, 0.2);
      tl.to("#tile", { scale: 0.36, x: 0, y: -866, duration: 0.4, ease: "power2.in" }, 4.5);
      tl.to("#tile", { opacity: 0, duration: 0.18, ease: "none" }, 4.5);
      pop("#numChip", 4.8, 0.6);
      tl.to("#wall", { x: SGN * -18, y: ${WY2 - WY}, scale: ${WS}, duration: 0.42, ease: "power3.inOut" }, 4.5);
      show("#cap2", 5.0);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 5.6);
      show("#dict", 6.4, { scale: 0.8 }, 0.35);
      show("#cyl", 6.7, { scale: 0.8 }, 0.35);
      FAN.forEach((f, i) => {
        tl.set("#fan" + i, { opacity: 1 }, 7.2 + i * 0.05);
        tl.to("#fan" + i, { scaleX: 1, duration: 0.3, ease: "power1.out" }, 7.2 + i * 0.05);
      });
      tl.set("#dash", { opacity: 1 }, 7.6);
      tl.to("#dash", { scaleX: 0.55, duration: 0.45, ease: "power1.out" }, 7.6);
      tl.to("#dash", { opacity: 0, duration: 0.35 }, 8.15);
      show("#zeroW", 8.6, { y: 20 }, 0.25);
      for (let k = 1; k <= 10; k++) tl.set("#zeroN", { textContent: String(N - k * N / 10) }, 8.75 + k * 0.055);
      tl.set("#zeroN", { color: WARN }, 9.3);
      tl.fromTo("#zeroN", { scale: 1.5 }, { scale: 1, duration: 0.3, ease: "back.out(2)", transformOrigin: "50% 70%", immediateRender: false }, 9.3);
      show("#zeroL", 9.45, { y: 14 }, 0.3);
      hide(["#cap2", "#wall", "#stamp", "#dict", ".fan", "#zeroW", "#zeroL"], 11.2);
      // 3 - in QA the real database stored three amounts in a REAL column and added them
      tl.to("#cyl", { x: SGN * -318, y: -435, duration: 0.5, ease: "power3.inOut" }, 11.5);
      tl.set(".cy", { borderStyle: "solid" }, 11.75);
      tl.set(["#cyB"], { borderTopStyle: "none", borderBottomStyle: "none" }, 11.75);
      tl.to(".cy", { borderColor: INK, duration: 0.3 }, 11.75);
      tl.to("#cyLab", { color: INK, duration: 0.3 }, 11.75);
      show("#colW", 12.4, { y: -20 }, 0.3);
      [12.8, 13.25, 13.7].forEach((t, i) => show("#cell" + i, t, { y: -36 }, 0.3));
      tl.fromTo("#sumRule", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 13.9);
      tl.to("#totLab", { opacity: 1, duration: 0.25 }, 13.95);
      tl.to("#numChip", { y: 940, x: SGN * -20, scale: 1.7, duration: 0.42, ease: "power2.in" }, 13.9);
      tl.to("#numChip", { opacity: 0, duration: 0.16, ease: "none" }, 13.9);
      tl.fromTo("#totVal", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 14.25);
      tl.to("#totVal .d4", { boxShadow: "0 4px 0 " + BAD, duration: 0.15 }, 14.5);
      tl.to("#neq", { opacity: 1, duration: 0.2 }, 14.6);
      tl.fromTo("#exp", { opacity: 0, x: SGN * 30 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 14.6);
      tl.fromTo("#tyReal", { scale: 1 }, { scale: 1.25, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 15.0);
      tl.fromTo("#totVal .d4", { scale: 1 }, { scale: 1.6, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 15.0);
      hide(["#cyl", "#colW", ".cellv", "#sumRule", "#totLab", "#totVal", "#neq", "#exp"], 16.2);
      // 4 - the lesson's sum test against a mock: the answer is the assumption, played back
      show("#code", 17.0, { y: -30 }, 0.35);
      show("#laneA", 17.3, { y: 30 }, 0.35);
      show("#laLab", 17.45, { y: 10 }, 0.3);
      tl.to("#laTrack", { opacity: 1, duration: 0.3 }, 17.45);
      show("#laneB", 17.6, { y: 30 }, 0.35);
      const dotY = (y) => y - 9, dotX = (x) => X(x) - 9;
      const run = (id, yTrack, t0, xStop, tStop) => {
        // x and y are in both halves: a value given only in the "from" half is not applied.
        tl.fromTo(id, { x: dotX(96), y: dotY(yTrack), opacity: 0, scale: 0.4 }, { x: dotX(96), y: dotY(yTrack), opacity: 1, scale: 1, duration: 0.2, ease: "power1.out", immediateRender: false }, t0);
        tl.to(id, { x: dotX(xStop), duration: tStop - t0 - 0.2, ease: "power1.out" }, t0 + 0.2);
      };
      run("#runA", ${LA + 84}, 18.0, 720, 18.6);
      pop("#bubA", 18.6, 0.5);
      pop("#asW", 19.2, 0.7);
      tl.fromTo("#asArrow", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: "power1.inOut" }, 19.4);
      tl.fromTo("#bubA", { scale: 1 }, { scale: 1.12, duration: 0.14, yoyo: true, repeat: 1, immediateRender: false }, 19.7);
      tl.to("#runA", { x: dotX(974), duration: 0.35, ease: "power1.inOut" }, 19.55);
      tl.to("#runA", { opacity: 0, duration: 0.1 }, 19.9);
      tl.fromTo("#laPass", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 19.9);
      hide(["#asW", "#asArrow"], 21.2);
      // 5 - the same test against the real database: it disagrees
      tl.set("#laneB", { borderStyle: "solid" }, 22.0);
      tl.to("#laneB", { borderColor: "#4a505b", backgroundColor: "rgba(27,30,36,1)", duration: 0.3 }, 22.0);
      show("#lbLab", 22.0, { y: 10 }, 0.3);
      tl.to("#lbR", { opacity: 1, duration: 0.3 }, 22.0);
      tl.to("#lbTrack", { opacity: 1, duration: 0.3 }, 22.0);
      pop("#colR", 22.15, 0.6);
      run("#runB", ${LB + 84}, 22.4, 974, 23.6);
      tl.to("#runB", { opacity: 0, duration: 0.1 }, 23.6);
      [0, 1, 2].forEach((i) => {
        tl.fromTo("#dc" + i, { opacity: 0, x: 0, y: -16, scale: 1 }, { opacity: 1, y: 0, duration: 0.14, ease: inn }, 22.45 + i * 0.12);
        tl.to("#dc" + i, { x: SGN * -(202 + i * 150), scale: 0.5, opacity: 0, duration: 0.26, ease: "power2.in" }, 22.66 + i * 0.12);
      });
      tl.fromTo("#colR", { scale: 1 }, { scale: 1.12, duration: 0.1, yoyo: true, repeat: 1, immediateRender: false }, 22.92);
      tl.to("#numB .d", { opacity: 1, duration: 0.02, ease: "none", stagger: 0.03 }, 23.05);
      tl.fromTo("#lbFail", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 23.8);
      tl.to("#laneB", { borderColor: BAD, duration: 0.2 }, 23.8);
      tl.fromTo("#laneB", { x: 0 }, { x: 7, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 23.85);
      tl.to("#numB .d4", { boxShadow: "0 4px 0 " + BAD, duration: 0.15 }, 23.85);
      tl.to("#dec", { backgroundColor: "rgba(242,184,75,0.22)", color: WARN, duration: 0.25 }, 23.8);
      tl.fromTo("#stamp2", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 24.6);
      tl.to("#stamp2 .qm", { color: WARN, duration: 0.15 }, 24.95);
      tl.fromTo("#stamp2 .qm", { scale: 1 }, { scale: 1.35, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 24.95);
      hide("#stamp2", 25.7);
      // 6 - whole minor units in an INTEGER column: the same test passes
      tl.to("#laneAg", { scale: 0.97, opacity: 0.6, duration: 0.35, ease: "power2.inOut" }, 26.1);
      tl.to("#colR", { scaleY: 0, opacity: 0, duration: 0.16, ease: "power1.in" }, 26.6);
      tl.fromTo("#colI", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: "back.out(2)" }, 26.78);
      tl.to("#lbR", { opacity: 0, duration: 0.15 }, 26.6);
      tl.to("#lbI", { opacity: 1, duration: 0.2 }, 26.78);
      tl.to("#laneB", { borderColor: "#4a505b", duration: 0.25 }, 26.6);
      hide(["#numB", "#lbFail"], 26.6, 0.25);
      tl.to("#sumToks .tok", { opacity: 1, duration: 0.14, stagger: 0.13 }, 26.95);
      tl.set("#sumToks", { opacity: 1 }, 26.95);
      tl.fromTo("#sumArrow", { opacity: 0, x: SGN * -20 }, { opacity: 1, x: 0, duration: 0.25, ease: inn }, 27.8);
      tl.fromTo("#sumRes", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 27.95);
      tl.fromTo("#lbPass", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 28.3);
      tl.to("#laneB", { borderColor: GOOD, duration: 0.2 }, 28.3);
      tl.to("#dec", { backgroundColor: "rgba(108,196,160,0.2)", color: GOOD, duration: 0.25 }, 28.3);
      hide(["#code", "#laneAg", "#laneB", "#lbLab", "#lbTrack", "#colI", "#sumB", "#lbPass"], 30.2);
      // 7 - the grid: the mocked test passed with the bug and without it
      tl.to("#gh", { opacity: 1, duration: 0.3 }, 31.0);
      tl.fromTo("#g2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 31.05);
      tl.fromTo("#g1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 31.2);
      tl.set("#g1b", { borderColor: "#3a3f49", backgroundColor: "#15171c" }, 0);
      tl.to("#g1b", { borderColor: GOOD, backgroundColor: "rgba(108,196,160,0.1)", duration: 0.15 }, 31.8);
      tl.fromTo("#g1b .gin", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 31.8);
      [["#g1a", 32.4], ["#g1b", 32.8], ["#g1a", 33.2], ["#g1b", 33.6]].forEach(([s, t]) => {
        tl.set(s + " .ring", { opacity: 1 }, t);
        tl.set(s + " .ring", { opacity: 0 }, t + 0.4);
      });
      tl.to("#gh .gth:first-child", { color: WARN, duration: 0.1 }, 32.4);
      tl.to("#g1", { borderColor: "#6b727e", opacity: 0.55, duration: 0.4 }, 34.2);
      tl.to("#g2", { borderColor: "#c9cdd4", duration: 0.4 }, 34.2);
      tl.to("#gh .gth:first-child", { color: "#c9cdd4", duration: 0.3 }, 34.2);
      // 8 - the final frame: the whole lesson on one screen, then still
      tl.to(".g1c", { height: 124, duration: 0.5, ease: "power2.inOut" }, 35.5);
      tl.to(".g2c", { height: 184, duration: 0.5, ease: "power2.inOut" }, 35.5);
      tl.to("#grid", { y: ${GF - GY}, scale: ${GS}, duration: 0.5, ease: "power2.inOut" }, 35.5);
      show("#rule1", 35.8, { y: 16 }, 0.4);
      show("#rule2", 37.0, { y: 16 }, 0.4);
      show("#keyL", 38.2, { y: 16 }, 0.4);
      show("#f1", 39.0, { y: 16 }, 0.4);
      show("#f2", 39.8, { y: 16 }, 0.4);
      show("#f3", 40.4, { y: 16 }, 0.4);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang];
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const grid = `${c.rowMock}: ${c.colReal} ${TICK} ${c.pass} / ${c.colInt} ${TICK} ${c.pass}\n${c.rowReal}: ${c.colReal} ${CROSS} ${c.fail} ${v.bad} / ${c.colInt} ${TICK} ${c.pass} ${v.good}`;
  // Arabic lines: a sum or an amount sits in a left-to-right isolate, so a player cannot reorder it.
  const ltr = (s) => (lang === "ar" ? `\u2066${s}\u2069` : s), rlm = lang === "ar" ? "\u200F" : "";
  const extra = {
    h2: (t) => `${t}\n${c.cap2} · dict: ${c.dictCap}\n${lang === "ar" ? `0 من ${v.count}` : `0 / ${v.count}`}: ${c.zeroLabel}`,
    h3: (t) => `${t}\n${c.colChip} · REAL\n${c.tileLabel}: ${v.bad} ≠ ${c.expected}`,
    h4: (t) => `${t}\n${c.laneA}: ${c.assume} ${TICK} ${c.pass}`,
    h5: (t) => `${t}\n${c.laneB} · ${c.colReal}: ${v.bad} ${CROSS} ${c.fail}`,
    h6: (t) => `${t}\n${rlm}${ltr(v.minor.join(" "))} ${lang === "ar" ? "←" : "→"} ${ltr(v.result)} ${TICK} ${c.pass}`,
    h7: (t) => `${t}\n${grid}`,
  };
  const cues = [[0.1, 4.4, `${c.cap1}: ${v.count} / ${v.count} ${c.cntWord}\n${c.hook1} ${c.hook2}\n${c.tileLabel}: ${ltr(`${v.sum} ${v.bad}`)}`]];
  for (const [k, a, b] of HEADS) cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  cues.push([35.8, 36.9, c.rule1]);
  cues.push([37.0, 38.9, `${c.rule1}\n${c.rule2}`]);
  cues.push([39.0, D - 0.2, `${c.keyA} · ${c.keyWarn} ${c.keyRest}\n${c.remedyLabel} ${c.remedy}\n${c.ask}`]);
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the green wall, "300 green tests. The total is wrong." and the red-edged total.
export const coverAt = 3;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
// The last two start where the remedy (39.0) and the question (39.8) show, so each arrives with its line.
export const SEGMENTS = [0, 4.5, 11.5, 16.5, 21.5, 26, 30.5, 35.5, 39, 39.8, 49.5];
