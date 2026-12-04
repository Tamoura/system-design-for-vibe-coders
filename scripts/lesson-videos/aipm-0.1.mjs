// Lesson video: AI Product Management 0.1, "12 pages. 4 questions. 0 answers."
// Copy lives in videos/lessons/aipm-0.1.json. One document card and one grid of ten tiles carry the story.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.2;
// Headline beats: [key, start, end]. Beat 1 has the hook instead of a headline; the questions beat
// (14.0-23.6) keeps #h4; the rule sits in #final.
const HEADS = [
  ["h2", 3.8, 8], ["h3", 8, 11.8], ["h4", 11.8, 23.6], ["h6", 23.6, 26.4],
  ["h7", 26.4, 31], ["h8", 31, 36.2], ["h9", 36.2, 40],
];
const QT = [14, 16.4, 18.8, 21.2]; // the four questions land
const TICK = "✓";
const DW = 720, DL = 180; // the document card: base width and left edge
// "[[...]]" marks words in the course colour, "{{...}}" words in amber.
const strip = (s) => s.replace(/\[\[|\]\]|\{\{|\}\}/g, "");
const hl = (s, cls = "w") => s.split(/(\[\[.*?\]\]|\{\{.*?\}\})/).map((p) => p.trim()).filter(Boolean)
  .map((p) => (p.startsWith("[[") ? `<span class="grp">${words(p.slice(2, -2), `${cls} acc`)}</span>`
    : p.startsWith("{{") ? `<span class="grp">${words(p.slice(2, -2), `${cls} amb`)}</span>` : words(p, cls))).join(" ");
const bars = (ws) => ws.map((w) => `<i class="bar" style="width:${w}%"></i>`).join("");
const ltr = (s) => `<bdi dir="ltr">${s}</bdi>`;

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const O = rtl ? "100%" : "0", OE = rtl ? "0" : "100%"; // transform origin on the start / end side
  const sx = rtl ? -1 : 1;
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${hl(c[k])}</h2>`).join("\n        ");
  const sheets = Array.from({ length: 12 }, (_, i) => 12 - i)
    .map((k) => `<i class="sheet" id="s${k}" style="transform: translate(${k * 4 * sx}px, ${k * 5}px)"></i>`).join("");
  const chipRow = (from) => `<div class="crow">${c.chips.slice(from, from + 3).map((t, i) => `<span class="fchip" id="ch${from + i}">${esc(t)}</span>`).join("")}</div>`;
  const slots = c.q.map((q, i) => {
    const [a, b] = q.split("|");
    return `<div class="slot" id="sl${i}" style="top:${690 + i * 130}px"><span class="sn">${i + 1}</span><div class="qcard" id="qc${i}"><span class="qa">${words(a, "w")}</span><span class="qb">${words(b, "w")}</span><i class="qd" id="qd${i}"></i></div></div>`;
  }).join("\n        ");
  const tiles = Array.from({ length: 10 }, (_, i) => `<div class="gt${i < 8 ? " lit" : " unk"}" id="g${i}">${i < 8 ? `<i class="tk">${TICK}</i>` : `<b class="qm">${esc(c.qm)}</b>`}</div>`).join("");
  const ftiles = Array.from({ length: 10 }, (_, i) => `<span class="ft ${i < 8 ? "lit" : "unk"}">${i < 8 ? TICK : esc(c.qm)}</span>`).join("");
  const pips = Array.from({ length: 4 }, (_, i) => `<i id="pip${i}"></i>`).join("");
  const pdash = Array.from({ length: 4 }, (_, i) => `<i id="pd${i}"></i>`).join("");
  const uchips = c.u.map((t, i) => `<div class="abs uchip" id="u${i}" style="inset-inline-start:${72 + i * 320}px">${esc(t)}</div>`).join("");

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #7d838e;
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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${O} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num, .acc { color: var(--c); }
      .amb { color: var(--warn); }
      .grp { white-space: nowrap; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h6 { color: var(--bad); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .bar { display: block; height: 20px; border-radius: 7px; background: #4a505b; }
      .ln { position: absolute; display: block; opacity: 0; }

      /* the document card: one element, moved and scaled from beat to beat */
      #doc { position: absolute; left: ${DL}px; top: 0; width: ${DW}px; height: 380px; transform-origin: 0 0; }
      #docIn { position: absolute; inset: 0; }
      .sheet { position: absolute; inset: 0; border-radius: 22px; background: #171a1f; border: 2px solid #3a3f48; display: block; opacity: 0; }
      #s1, #s2 { opacity: 1; }
      .dcard { position: absolute; inset: 0; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; border-inline-start: 12px solid var(--c); padding: 22px 30px 26px; display: flex; flex-direction: column; }
      .dcap { height: 76px; padding-bottom: 12px; align-items: center; border-bottom: 2px solid #3a3f48; font-size: ${rtl ? 38 : 38}px; line-height: 46px; font-weight: 800; white-space: nowrap; display: flex; gap: 12px; }
      #capT { position: relative; display: inline-block; transform-origin: ${O} 50%; }
      #capBy { font-weight: 600; color: var(--muted); }
      #strike { position: absolute; left: -8px; right: -8px; top: 52%; height: 6px; border-radius: 3px; background: var(--bad); transform-origin: ${O} 50%; opacity: 0; display: block; }
      .dbars { margin-top: 24px; display: flex; flex-direction: column; gap: 16px; }
      .dlow { position: relative; margin-top: 22px; height: 112px; }
      #lowbars { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 16px; padding-top: 0; }
      #chips { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; }
      .crow { display: flex; gap: 8px; }
      .fchip { padding: 0 12px; height: 51px; line-height: 47px; border-radius: 12px; border: 2px solid #4a505b; background: #15171c; font-size: 26px; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      #badge { position: absolute; top: -30px; inset-inline-end: -28px; padding: 8px 20px; border-radius: 16px; border: 3px solid var(--good); background: #16241f; color: var(--good); font-size: 36px; line-height: 44px; font-weight: 800; white-space: nowrap; display: flex; gap: 10px; align-items: center; transform-origin: ${OE} 0; }
      #badge bdi { font-family: "Inter", sans-serif; }
      #btick { opacity: 0; }

      /* 1 - the hook, in red, under the document */
      #hook { position: absolute; left: 72px; right: 72px; top: 900px; color: var(--bad); font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #hook div { white-space: nowrap; }
      #hook span { display: inline-block; transform-origin: ${O} 100%; }
      #hook #hk3 { transform-origin: ${O} 0; }
      .hl1 { font-size: ${rtl ? 64 : 66}px; line-height: ${rtl ? 1.35 : 1.2}; }
      .hl2 { font-size: ${rtl ? 100 : 124}px; line-height: ${rtl ? 1.3 : 1.1}; }
      #hook bdi { font-family: "Inter", sans-serif; }

      /* 2 - Monday: the request, and an empty page */
      #req { left: 72px; right: 72px; top: ${rtl ? 440 : 420}px; padding: ${rtl ? "36px 44px 44px" : "46px 44px 52px"}; border-radius: 26px; background: var(--panel); border: 3px solid var(--c); border-inline-start: 14px solid var(--c); font-size: ${rtl ? 68 : 84}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; transform-origin: 50% 0; }
      #req .acc { display: inline-block; }
      #page { left: 72px; right: 72px; top: ${rtl ? 800 : 790}px; height: 330px; border-radius: 22px; border: 4px dashed #4a505b; padding: 40px 44px; }
      #cursor { display: block; width: 7px; height: 62px; border-radius: 3px; background: var(--c); }

      /* 4 and 5 - four slots, four questions, a counter that never moves */
      .slot { position: absolute; left: 72px; right: 72px; height: 118px; border-radius: 20px; border: 3px dashed #4a505b; opacity: 0; }
      .sn { position: absolute; z-index: 2; inset-inline-start: 22px; top: 50%; margin-top: -31px; width: 62px; height: 62px; border-radius: 50%; border: 3px solid #4a505b; background: #131519; font-family: "Inter", sans-serif; font-size: 34px; font-weight: 800; color: var(--muted); display: flex; align-items: center; justify-content: center; }
      .qcard { position: absolute; inset: -3px; border-radius: 20px; background: var(--panel); border: 3px solid #4a505b; padding-inline-start: 108px; padding-inline-end: 96px; display: flex; flex-direction: column; justify-content: center; opacity: 0; font-size: ${rtl ? 35 : 37}px; line-height: ${rtl ? 1.4 : 1.24}; white-space: nowrap; }
      .qa { display: block; font-weight: ${rtl ? 600 : 800}; }
      .qb { display: block; font-weight: 600; color: #c4c0b8; }
      .qd { position: absolute; inset-inline-end: 28px; top: 50%; margin-top: -6px; width: 46px; height: 12px; border-radius: 6px; background: var(--bad); opacity: 0; display: block; }
      #cntBox { inset-inline-end: 72px; top: 396px; width: 404px; height: 236px; border-radius: 22px; border: 3px solid #4a505b; background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
      #cntBox small { font-size: ${rtl ? 38 : 38}px; line-height: 1.2; font-weight: 600; color: var(--muted); }
      #cnum { font-family: "Inter", sans-serif; font-size: 100px; line-height: 1.05; font-weight: 800; letter-spacing: -0.03em; white-space: nowrap; color: var(--ink); }
      #pips { display: flex; gap: 12px; margin-top: 6px; }
      #pips i { width: 40px; height: 10px; border-radius: 5px; background: #4a505b; display: block; }
      #scan { inset-inline-start: 72px; top: 396px; width: 446px; height: 5px; border-radius: 3px; background: var(--c); box-shadow: 0 0 22px 4px rgba(var(--c-rgb), 0.7); }

      /* 6 - the verdict: 12 pages against 0 / 4 */
      #pair { left: 72px; right: 72px; top: 700px; height: 400px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; display: flex; }
      .pc { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; }
      .pc.b { flex: 1.25; }
      .pc.a { color: var(--good); } .pc.b { color: var(--bad); }
      .big { font-family: "Inter", sans-serif; font-size: 150px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; white-space: nowrap; }
      .pc.a .big { font-size: 130px; }
      .plab { font-size: ${rtl ? 52 : 54}px; line-height: 1.3; font-weight: 800; display: flex; gap: 12px; align-items: center; white-space: nowrap; }
      #pdashes { display: flex; gap: 14px; margin-bottom: 14px; }
      #pdashes i { width: 46px; height: 12px; border-radius: 6px; background: var(--bad); display: block; opacity: 0; }
      #pdiv { position: absolute; inset-inline-start: 44.4%; top: 40px; bottom: 40px; width: 3px; background: #4a505b; transform-origin: 50% 0; display: block; }

      /* 7 and 8 - the proof: ten tiles, 8 lit, 2 unknown */
      #docIcon { inset-inline-start: 72px; top: 384px; width: 86px; height: 100px; border-radius: 14px; background: var(--panel); border: 3px solid #4a505b; border-inline-start: 8px solid var(--c); padding: 26px 12px 0; display: flex; flex-direction: column; gap: 12px; }
      #docIcon .bar { height: 10px; border-radius: 4px; }
      #docIcon b { position: absolute; top: -16px; inset-inline-end: -34px; padding: 0 12px; border-radius: 12px; border: 3px solid #4a505b; background: #131519; font-family: "Inter", sans-serif; font-size: 32px; line-height: 44px; font-weight: 800; color: var(--muted); }
      .cchip { padding: 9px 24px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 31}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      #capWrap { left: 72px; right: 72px; top: 412px; display: flex; justify-content: center; }
      #capChip2 { inset-inline-end: 72px; top: 826px; }
      #grid { position: absolute; left: 100px; top: 500px; width: 880px; display: grid; grid-template-columns: repeat(5, 160px); gap: 20px; opacity: 0; transform-origin: ${OE} 0; }
      .gt { position: relative; height: 160px; border-radius: 24px; background: var(--panel); border: 4px solid #4a505b; display: flex; align-items: center; justify-content: center; }
      .gt.unk { background: #15171c; }
      .gt .tk { font-size: 100px; line-height: 1; opacity: 0; }
      .qm { font-size: 104px; line-height: 1; font-weight: 800; color: var(--bad); opacity: 0; display: block; }
      #gcnt { left: 72px; right: 72px; top: 860px; text-align: center; font-family: "Inter", sans-serif; font-size: 150px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; color: var(--good); transform-origin: 50% 0; direction: ltr; }
      .uchip { top: 1034px; width: 296px; height: 132px; padding: 0 12px; border-radius: 18px; border: 3px solid var(--bad); background: #221a1b; display: flex; align-items: center; justify-content: center; text-align: center; font-size: ${rtl ? 36 : 35}px; line-height: 1.22; font-weight: 800; text-wrap: balance; }
      #bv, #bh, #bd0, #bd1 { background: var(--bad); }
      #bv { inset-inline-end: 240px; top: 860px; width: 4px; height: 174px; transform-origin: 50% 0; }
      #bh { inset-inline-start: 218px; inset-inline-end: 240px; top: 1008px; height: 4px; transform-origin: ${OE} 50%; }
      #bd0 { inset-inline-start: 218px; top: 1008px; width: 4px; height: 26px; transform-origin: 50% 0; }
      #bd1 { inset-inline-start: 538px; top: 1008px; width: 4px; height: 26px; transform-origin: 50% 0; }

      /* 9 - the sting: the document and the grid, joined */
      #jv, #jh { background: var(--c); }
      #jv { inset-inline-start: 300px; top: 790px; width: 4px; height: 222px; transform-origin: 50% 0; }
      #jh { inset-inline-start: 300px; top: 1008px; width: 136px; height: 4px; transform-origin: ${O} 50%; }

      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 164 : 172}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 26 : 24}px; }
      .fx { opacity: 0; }
      .fcap { text-align: center; font-size: ${rtl ? 36 : 34}px; line-height: 1.25; font-weight: 800; color: var(--c); }
      .rule { margin-top: ${rtl ? -16 : -10}px; text-align: center; font-size: ${rtl ? 60 : 60}px; line-height: ${rtl ? 1.32 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      .frow { display: flex; justify-content: center; gap: 12px; }
      .ft { width: 72px; height: 72px; border-radius: 14px; font-family: ${rtl ? font : `"Inter", sans-serif`}; font-size: 44px; line-height: 1; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      .ft.lit { background: rgba(108,196,160,0.16); border: 3px solid var(--good); color: var(--good); font-family: "Inter", sans-serif; }
      .ft.unk { background: #15171c; border: 3px dashed var(--bad); color: var(--bad); }
      .facts { display: flex; gap: 20px; }
      .fact { flex: 1; min-width: 0; padding: ${rtl ? "12px 22px 16px" : "12px 22px 14px"}; border-radius: 20px; background: #15171c; border: 3px solid; white-space: nowrap; }
      .fact.a { border-color: var(--good); } .fact.b { border-color: var(--bad); }
      .fact span { display: block; font-size: ${rtl ? 33 : 31}px; line-height: 1.3; font-weight: 600; }
      .fact b { display: flex; align-items: baseline; gap: 14px; font-size: ${rtl ? 38 : 38}px; line-height: ${rtl ? 1.25 : 1.15}; font-weight: 800; }
      .fact b bdi { font-family: "Inter", sans-serif; font-size: 54px; letter-spacing: -0.02em; }
      .fact.a bdi { color: var(--good); } .fact.b b bdi { color: var(--bad); }
      .rem { padding: ${rtl ? "18px 30px 24px" : "18px 30px 22px"}; border-radius: 20px; background: var(--panel); border: 3px solid #4a505b; border-inline-start: 12px solid var(--c); }
      .rem small { display: block; font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .rem b { display: block; margin-top: 4px; font-size: ${rtl ? 64 : 52}px; line-height: ${rtl ? 1.35 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      .ask { padding: ${rtl ? "16px 24px" : "14px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--ink); font-size: ${rtl ? 39 : 36}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; text-wrap: balance; }
      .ask b { font-weight: 800; color: var(--c); }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 8}px; }
      .chip { padding: 7px 22px; border-radius: 999px; background: var(--c); color: #131519; font-size: ${rtl ? 30 : 30}px; font-weight: 600; white-space: nowrap; }
      .free { font-size: ${rtl ? 30 : 30}px; font-weight: 600; color: var(--ink); }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 8px 18px; border-radius: 12px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.3; color: var(--muted); }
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

        <div id="doc"><div id="docIn">
          ${sheets}
          <div class="dcard" id="dcard">
            <div class="dcap"><span id="capT">${esc(c.cap)}<i id="strike"></i></span><span id="capBy">${esc(c.by)}</span></div>
            <div class="dbars">${bars([100, 82, 94])}</div>
            <div class="dlow"><div id="lowbars">${bars([70, 96, 54])}</div><div id="chips">${chipRow(0)}${chipRow(3)}</div></div>
          </div>
          <div id="badge"><bdi dir="ltr" id="bn">12</bdi><span id="bw">${esc(c.pageMany)}</span><i class="tk" id="btick">${TICK}</i></div>
        </div></div>

        <div id="hook"><div class="hl1"><span id="hk1">${iso(c.hook1)}</span> <span id="hk2">${iso(c.hook2)}</span></div><div class="hl2"><span id="hk3">${iso(c.hook3)}</span></div></div>

        <div class="abs" id="req">${hl(c.req, "x")}</div>
        <div class="abs" id="page"><i id="cursor"></i></div>

        ${slots}
        <div class="abs" id="cntBox"><small>${esc(c.answers)}</small><bdi dir="ltr" id="cnum">0 / 4</bdi><div id="pips">${pips}</div></div>
        <i class="ln" id="scan"></i>

        <div class="abs" id="pair">
          <div class="pc a"><bdi dir="ltr" class="big">12</bdi><span class="plab"><span>${esc(c.pageMany)}</span><i class="tk">${TICK}</i></span></div>
          <div class="pc b"><div id="pdashes">${pdash}</div><span class="plab">${esc(c.answers)}</span><bdi dir="ltr" class="big">0 / 4</bdi></div>
          <i id="pdiv"></i>
        </div>

        <div class="abs" id="docIcon">${bars([100, 70, 88])}<b>12</b></div>
        <div class="abs" id="capWrap"><span class="cchip">${esc(c.anyDemo)}</span></div>
        <div class="abs cchip" id="capChip2">${esc(c.anyDemo)}</div>
        <div id="grid">${tiles}</div>
        <div class="abs" id="gcnt">1 / 10</div>
        <i class="ln" id="bv"></i><i class="ln" id="bh"></i><i class="ln" id="bd0"></i><i class="ln" id="bd1"></i>
        ${uchips}
        <i class="ln" id="jv"></i><i class="ln" id="jh"></i>

        <div id="final">
          <div class="fcap fx" id="f0">${esc(c.trap)}</div>
          <div class="rule" id="f1">${hl(c.rule)}</div>
          <div class="frow fx" id="f2">${ftiles}</div>
          <div class="facts">
            <div class="fact a fx" id="f3"><span>${esc(c.fa1)}</span><b>${ltr("8 / 10")}</b></div>
            <div class="fact b fx" id="f4"><span>${iso(c.fb1)}</span><b>${esc(c.fb2)} ${ltr("0 / 4")}</b></div>
          </div>
          <div class="rem fx" id="f5"><small>${esc(c.remL)}</small><b>${esc(c.rem)}</b></div>
          <div class="ask fx" id="f6"><b>${esc(c.askB)}</b> ${esc(c.ask)}</div>
          <div class="meta fx" id="f7">
            <span class="chip">${iso(c.course)}</span>
            <span class="free">${esc(c.free)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, QT = ${JSON.stringify(QT)};
      const RTL = ${rtl}, dx = ${sx}; // +x points to the end side
      const PAGES = ${JSON.stringify([c.pageOne, c.pageFew, c.pageMany])};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", INK = "#ece9e3", MUTED = "#9aa0aa", EDGE = "#4a505b";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in", pop = "back.out(2)";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const fade = (sel, t, to = 1, dur = 0.3) => tl.fromTo(sel, { opacity: to ? 0 : 1 }, { opacity: to, duration: dur, ease: "none", immediateRender: false }, t);
      const draw = (sel, t, axis, dur = 0.2) => tl.fromTo(sel, { opacity: 1, [axis]: 0 }, { opacity: 1, [axis]: 1, duration: dur, ease: "none" }, t);
      // The document card: its start-side edge X, its top Y and its scale, mirrored in Arabic.
      const dpos = (X, Y, s) => ({ x: (RTL ? ${W} - X - ${DW} * s : X) - ${DL}, y: Y, scale: s });
      let dprev = dpos(90, 340, 1.25);
      gsap.set("#doc", dprev);
      const dmove = (t, X, Y, s, dur = 0.5) => { const n = dpos(X, Y, s); tl.fromTo("#doc", { ...dprev }, { ...n, duration: dur, ease: "power2.inOut", immediateRender: false }, t); dprev = n; };
      const pagesWord = (n) => PAGES[n === 1 ? 0 : n <= 10 && n >= 3 ? 1 : 2];

      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: a finished-looking document, and under it "12 pages. 4 questions. 0 answers."
      tl.fromTo("#docIn", { scale: 0.96 }, { scale: 1, duration: 0.4, ease: pop }, 0);
      tl.fromTo("#btick", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 0.6);
      ["#hk1", "#hk2", "#hk3"].forEach((s, i) => tl.fromTo(s, { scale: 1 }, { scale: i === 2 ? 1.1 : 1.07, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 1.2 + i * 0.4));
      hide(["#hook", "#doc"], 3.5);

      // 2 - Monday: the request (the lesson's paraphrase, so no quotation marks), then an empty page
      show("#req", 4.8, { scale: 0.8 }, 0.45);
      tl.fromTo("#req .acc", { scale: 1 }, { scale: 1.14, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 6.4);
      show("#page", 7.2, { y: 50 }, 0.35);
      [7.45, 7.6, 7.75, 7.9].forEach((t, i) => tl.set("#cursor", { opacity: i % 2 ? 1 : 0 }, t));

      // 3 - Wednesday: twelve pages, six features, a green tick
      tl.to("#req", { scaleY: 0.12, opacity: 0, duration: 0.28, ease: out }, 8.0);
      hide("#page", 8.0, 0.2);
      dmove(8.02, 100, 520, 1.16, 0.01);
      tl.set(["#capBy", "#lowbars", "#btick", ".sheet"], { opacity: 0 }, 8.02);
      tl.set("#bn", { textContent: "1" }, 8.02);
      tl.set("#bw", { textContent: pagesWord(1) }, 8.02);
      fade("#doc", 8.3);
      for (let k = 1; k <= 12; k++) {
        const t = 8.6 + (k - 1) * 0.09;
        tl.fromTo("#s" + k, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", immediateRender: false }, t);
        tl.set("#bn", { textContent: String(k) }, t);
        tl.set("#bw", { textContent: pagesWord(k) }, t);
      }
      for (let i = 0; i < 6; i++) tl.fromTo("#ch" + i, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: pop }, 8.8 + i * 0.12);
      tl.fromTo("#btick", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, 10.8);
      tl.to("#dcard", { boxShadow: "0 0 0 5px rgba(108,196,160,0.9), 0 0 60px rgba(108,196,160,0.55)", duration: 0.3 }, 10.8);
      tl.to("#dcard", { boxShadow: "0 0 0 0px rgba(108,196,160,0), 0 0 0px rgba(108,196,160,0)", duration: 0.5 }, 11.15);

      // 4 - four empty slots and a counter beside the shrunken document
      dmove(11.8, 72, 396, 0.62, 0.5);
      tl.to("#capT", { scale: 1.3, duration: 0.5, ease: "power2.inOut" }, 11.8);
      tl.to("#badge", { scale: 1.4, y: -30, duration: 0.5, ease: "power2.inOut" }, 11.8);
      tl.to("#chips", { opacity: 0.35, duration: 0.4 }, 11.8);
      for (let i = 0; i < 4; i++) show("#sl" + i, 12.2 + i * 0.1, { y: 20 }, 0.3);
      show("#cntBox", 12.4, { scale: 0.8 }, 0.35);

      // 5 - the four questions: each lands, the document is scanned, nothing is found
      QT.forEach((t, i) => {
        tl.fromTo("#qc" + i, { opacity: 0, x: -70 * dx }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, t);
        tl.fromTo("#qc" + i + " .w", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.07 }, t + 0.15);
        tl.fromTo("#scan", { opacity: 1, y: 0 }, { opacity: 1, y: 236, duration: 0.5, ease: "none", immediateRender: false }, t + 1.2);
        tl.set("#scan", { opacity: 0 }, t + 1.72);
        tl.fromTo("#qd" + i, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.15, ease: "back.out(3)" }, t + 1.75);
        tl.to("#qc" + i, { borderColor: BAD, duration: 0.15 }, t + 1.75);
        tl.to("#pip" + i, { backgroundColor: BAD, duration: 0.15 }, t + 1.75);
        tl.fromTo("#sl" + i, { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, t + 1.78);
        tl.to("#cnum", { color: BAD, duration: 0.12 }, t + 1.75);
        if (i < 3) tl.to("#cnum", { color: INK, duration: 0.3 }, t + 2.05);
      });

      // 6 - the verdict: 12 pages, 0 of 4 answered
      tl.to(".slot", { opacity: 0, scaleY: 0.1, duration: 0.28, ease: out }, 23.6);
      hide("#cntBox", 23.6);
      dmove(23.65, 317, 396, 0.62, 0.45);
      tl.to("#doc", { opacity: 0.6, duration: 0.4 }, 23.65);
      show("#pair", 23.9, { scale: 0.9 }, 0.4);
      for (let i = 0; i < 4; i++) tl.fromTo("#pd" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, 24.0 + i * 0.08);
      tl.fromTo("#pdiv", { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "none" }, 24.2);
      hide(["#pair", "#doc"], 26.12, 0.22);

      // 7 - the proof picture: any demo, ten tiles, eight light up
      show("#docIcon", 26.5, { scale: 0.5 }, 0.35);
      show("#capWrap", 26.6, { y: -14 }, 0.35);
      tl.fromTo("#grid", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.45, ease: inn }, 26.7);
      show("#gcnt", 27.3, { y: 16 }, 0.25);
      for (let i = 0; i < 8; i++) {
        const t = 27.4 + i * 0.2;
        tl.to("#g" + i, { backgroundColor: "rgba(108,196,160,0.16)", borderColor: GOOD, duration: 0.15 }, t);
        tl.fromTo("#g" + i + " .tk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t);
        tl.fromTo("#g" + i, { scale: 1 }, { scale: 1.08, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
        tl.set("#gcnt", { textContent: (i + 1) + " / 10" }, t);
      }

      // 8 - from the 8 to the 2: two unknown tiles and the three things to know
      tl.to(".gt.lit", { opacity: 0.3, duration: 0.4 }, 31.0);
      tl.to("#gcnt", { opacity: 0.3, scale: 0.6, duration: 0.4 }, 31.0);
      tl.set(".gt.unk", { borderStyle: "dashed" }, 31.6);
      tl.to(".gt.unk", { scale: 1.07, borderColor: BAD, duration: 0.3, ease: pop }, 31.6);
      tl.fromTo(".qm", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)", stagger: 0.12 }, 31.6);
      tl.to(".gt.unk", { scale: 1.12, duration: 0.5, yoyo: true, repeat: 5, ease: "sine.inOut" }, 32.1);
      draw("#bv", 31.9, "scaleY", 0.18);
      draw("#bh", 32.05, "scaleX", 0.15);
      [32.2, 33.1, 34.0].forEach((t, i) => {
        if (i < 2) draw("#bd" + i, t, "scaleY", 0.1);
        show("#u" + i, t, { x: 70 * dx, y: 0 }, 0.4);
      });
      hide(["#u0", "#u1", "#u2", "#bv", "#bh", "#bd0", "#bd1", "#gcnt", "#docIcon", "#capWrap"], 35.92);

      // 9 - the sting: the document and the grid side by side, "Requirements" struck through
      tl.to(".gt.lit", { opacity: 1, duration: 0.4 }, 36.2);
      tl.to(".gt.unk", { scale: 1, duration: 0.4 }, 36.2);
      tl.to("#grid", { x: 28 * dx, y: 400, scale: 0.65, duration: 0.5, ease: "power2.inOut" }, 36.2);
      dmove(36.22, 72, 430, 0.8, 0.01);
      tl.set("#capT", { scale: 1.25 }, 36.22);
      tl.set("#badge", { scale: 1.1, y: 0, borderColor: EDGE, color: MUTED, backgroundColor: "#1b1e24" }, 36.22);
      tl.set("#btick", { display: "none" }, 36.22);
      fade("#doc", 36.4, 1, 0.35);
      show("#capChip2", 36.55, { y: -14 }, 0.3);
      draw("#jv", 36.8, "scaleY", 0.2);
      draw("#jh", 37.0, "scaleX", 0.12);
      tl.fromTo("#strike", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "none" }, 37.0);
      hide(["#doc", "#grid", "#capChip2", "#jv", "#jh"], 39.72, 0.22);

      // 10 - the final frame: trap, rule, tiles, both number pairs, remedy, question; still from 42.0
      show("#f0", 40.05, { y: 16 }, 0.3);
      tl.fromTo("#f1 .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.07 }, 40.3);
      show("#f2", 40.65, { scale: 0.9, y: 0 }, 0.35);
      show("#f3", 40.95, { y: 24 }, 0.3);
      show("#f4", 41.05, { y: 24 }, 0.3);
      show("#f5", 41.25, { y: 24 }, 0.3);
      show("#f6", 41.45, { scale: 0.96, y: 0 }, 0.3);
      show("#f7", 41.65, { y: 12 }, 0.3);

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
  const q = (i) => c.q[i].replace("|", " ");
  const h = (k) => strip(c[k]);
  const cues = [
    [0.1, 3.7, `${c.hook1} ${c.hook2} ${c.hook3}\n${c.cap} ${c.by}: 12 ${c.pageMany} ${TICK}`],
    [3.85, 7.9, `${h("h2")}\n${strip(c.req)}`],
    [8.05, 11.7, `${h("h3")}\n${c.chips.join(" · ")}`],
    [11.85, 13.9, `${h("h4")}\n${c.answers} 0 / 4`],
    ...QT.map((t, i) => [t + 0.05, t + 2.3, `${i + 1}. ${q(i)}\n${c.answers} 0 / 4`]),
    [23.65, 26.3, `${h("h6")}\n12 ${c.pageMany} ${TICK} · ${c.answers} 0 / 4`],
    [26.45, 30.9, `${h("h7")}\n${c.anyDemo}: 8 / 10`],
    [31.05, 36.1, `${h("h8")}\n${c.u.join(" · ")}`],
    [36.25, 39.9, `${h("h9")}\n${c.anyDemo}`],
    [40.05, 41.9, `${c.trap}: ${strip(c.rule)}\n${c.fa1} 8 / 10 · ${c.fb1} · ${c.fb2} 0 / 4`],
    [42.0, D - 0.2, `${c.remL} ${c.rem}\n${c.askB} ${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the finished-looking document with its green "12 pages" tick, over the red hook.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.8, 8, 11.8, 14, 16.4, 18.8, 21.2, 23.6, 26.4, 31, 36.2, 40, 42, D];
