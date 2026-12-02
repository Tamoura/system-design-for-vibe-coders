// Lesson video: Software Testing 2.3, "72 tests, 100% coverage. They caught nothing."
// Copy and numbers live in videos/lessons/testing-2.3.json.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 49.8, STILL = 43.3; // nothing moves after STILL
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4.3, 7.8], ["h3", 7.8, 13.8], ["h4", 13.8, 19.3], ["h5", 19.3, 23.3], ["h6", 23.3, 27.8],
  ["h7", 27.8, 34.8], ["h8", 34.8, 38.3], ["h9", 38.9, 42.8], ["h10", 42.8, null],
];
const TICK = "✓";
// The wall of 72 ticks: 12 columns by 6 rows (a layout only).
const COLS = 12, ROWS = 6, TILE = 66, GAP = 12, WALLX = 72, WALLY = 534, WALLW = 936;
const ZTILE = [6 + 5 * (TILE + GAP) + TILE / 2, 6 + 2 * (TILE + GAP) + TILE / 2]; // the tile the camera pushes into
const CODEY = 420;
// The numbers of the comparison (lesson 2.3, table of suites and bug matrix).
const TOTAL = 60, CAUGHT_A = 28, CAUGHT_B = 52, PCT_A = "47%", PCT_B = "87%";
const KNOWN_B = [true, false, false, true, true]; // bug matrix order: caught, passes, passes, caught, caught

// The rule, word by word, with "ran" in green and "checked" in the accent colour.
function ruleWords(s, ran, chk) {
  return s.split(/\s+/).map((w) => {
    const m = w.match(/^(.*?)([.,،؟?!:]*)$/);
    const cls = m[1] === ran ? "ran" : m[1] === chk ? "chk" : "";
    return `<span class="w">${cls ? `<span class="${cls}">${esc(m[1])}</span>${esc(m[2])}` : esc(w)}</span>`;
  }).join(" ");
}
// Headline words, revealed whole. An English gloss in parentheses stays one unit, so its words
// keep their order inside a right-to-left line.
const hw = (s) => esc(s).match(/\([A-Za-z][^)]*\)\S*|\S+/g).map((w) => {
  const num = /\d/.test(w);
  return `<span class="w${num ? " num" : ""}">${num ? isoNum(w) : w}</span>`;
}).join(" ");
// A gloss never breaks across lines.
const gl = (s) => esc(s).replace(/\([A-Za-z][^)]*\)/g, (m) => `<span style="white-space:nowrap">${m}</span>`);
// A coverage ring: a grey track and a green arc that can draw itself.
function ring(id, size, sw, full) {
  const r = (size - sw) / 2, c = size / 2, len = (2 * Math.PI * r).toFixed(2);
  return `<svg class="ringSvg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#2b2f37" stroke-width="${sw}"/><circle id="${id}" cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#6cc4a0" stroke-width="${sw}" stroke-linecap="round" transform="rotate(-90 ${c} ${c})" stroke-dasharray="${len}" stroke-dashoffset="${full ? 0 : len}"/></svg>`;
}
const ringLen = (size, sw) => Number((2 * Math.PI * ((size - sw) / 2)).toFixed(2));
// "72 tests" -> a big number over its word.
function suiteLabel(s, sub) {
  const [n, ...rest] = s.split(/\s+/);
  return `<bdi dir="ltr" class="ln">${esc(n)}</bdi><span class="lw">${esc(rest.join(" "))}</span>${sub ? `<span class="ls">${esc(sub)}</span>` : ""}`;
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const mxW = (x) => (rtl ? WALLW - x : x);
  const FT = rtl ? 312 : 348; // top of the final frame's content
  const heads = HEADS.map(([k]) => {
    if (k === "h5" || k === "h10") return `<h2 class="head rule" id="${k}">${ruleWords(c[k], c.ruleRan, c.ruleChecked)}</h2>`;
    if (k === "h9") return `<h2 class="head" id="h9">${hw(c.h9)}<span class="l2" id="h9l2">${iso(c.h9b)}</span></h2>`;
    return `<h2 class="head" id="${k}">${hw(c[k])}</h2>`;
  }).join("\n        ");
  const tiles = Array.from({ length: COLS * ROWS }, () => `<div class="tile"><i></i></div>`).join("");
  const switches = [1, 2, 3, 4, 5].map((n) => `<div class="swi"><div class="knob" id="kn${n}"><bdi dir="ltr">${n}</bdi><i class="rd" id="rd${n}"></i></div><i class="pt" id="pt${n}"></i></div>`).join("");
  const codeTok = (i, cls = "") => `<span class="ct${cls}" id="ct${i}">${esc(v.code[i])}</span>`;
  const res = c.res.map((t, i) => `<div class="abs res${i ? " bad" : ""}" id="res${i}"><span>${esc(t)}</span><i class="tk">${TICK}</i></div>`).join("\n        ");
  const dots60 = (p) => Array.from({ length: TOTAL }, (_, i) => `<i class="dt" id="${p}${i}"></i>`).join("");
  const dots5 = (p) => [0, 1, 2, 3, 4].map((i) => `<i class="kd" id="${p}${i}"></i>`).join("");
  const count = (p, pct) => `<bdi dir="ltr" class="mono pcount"><span id="n${p}">0</span>/${TOTAL}<span class="z" id="pct${p}"> · ${pct}</span></bdi>`;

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
      .num, .acc { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 226px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head.rule { text-align: center; top: 186px; font-size: ${rtl ? 58 : 60}px; }
      .ran { color: var(--good); } .chk { color: var(--warn); }
      ${rtl ? "#h6 { font-size: 52px; }" : ""}
      #h9 { top: ${rtl ? 730 : 770}px; }
      #h9 .l2 { display: block; margin-top: 12px; color: var(--bad); opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .z { opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; font-variant-ligatures: none; }
      .ringSvg { display: block; }
      /* the pinned coverage chip, top end corner */
      #pin { ${E}: 72px; top: 44px; display: flex; align-items: center; gap: 12px; padding: 6px 18px; border-radius: 14px; border: 2px solid var(--good); background: rgba(108,196,160,0.12); color: var(--good); font-size: 34px; line-height: 44px; font-weight: 600; }
      #pin i { width: 22px; height: 22px; border-radius: 50%; border: 5px solid var(--good); display: block; }
      /* 1 - the hook: the pull request, its badge and the red line */
      #pr { position: absolute; left: 72px; right: 72px; top: 236px; padding: 48px 40px; border-radius: 28px; background: var(--panel); border: 2px solid #3a3f49; display: flex; align-items: center; gap: 28px; }
      .prText { flex: 1; display: flex; flex-direction: column; gap: 22px; }
      #prCap { font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #prLine { font-size: ${rtl ? 50 : 50}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; }
      .gdot { display: inline-block; width: 24px; height: 24px; border-radius: 50%; background: var(--good); margin-inline-end: 16px; }
      .prBadge { width: 340px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 14px; }
      #prRing { position: relative; width: 320px; height: 320px; }
      #prNum { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 90px; font-weight: 800; letter-spacing: -0.04em; }
      #prLabel { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); text-align: center; text-wrap: balance; }
      #hook { left: 72px; right: 72px; top: ${rtl ? 880 : 830}px; text-align: center; font-size: ${rtl ? 124 : 120}px; line-height: ${rtl ? 1.3 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      /* 2-3 - the wall of 72 ticks, the switches, the counter and the stamp */
      #wallWrap { position: absolute; left: ${WALLX}px; top: ${WALLY}px; width: ${WALLW}px; height: ${ROWS * TILE + (ROWS - 1) * GAP + 12}px; padding: 6px; overflow: hidden; border-radius: 18px; opacity: 0; }
      #wall { display: grid; grid-template-columns: repeat(${COLS}, ${TILE}px); gap: ${GAP}px; justify-content: center; }
      .tile { width: ${TILE}px; height: ${TILE}px; border-radius: 12px; background: #171a1f; border: 2px solid var(--line); position: relative; }
      .tile i { position: absolute; left: 23px; top: 10px; width: 18px; height: 34px; border: solid var(--good); border-width: 0 7px 7px 0; transform: rotate(45deg); display: block; opacity: 0; }
      #sweep { position: absolute; left: 0; top: 0; bottom: 0; width: 220px; background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%); opacity: 0; }
      #bar { left: 72px; right: 72px; top: 1036px; height: 18px; border-radius: 9px; background: var(--line); overflow: hidden; }
      #barFill { position: absolute; inset: 0; background: var(--good); border-radius: 9px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #barLabel { left: 72px; right: 72px; top: 1078px; text-align: center; font-size: ${rtl ? 52 : 54}px; line-height: 1.3; font-weight: 800; }
      #barLabel bdi { color: var(--good); }
      #sw { position: absolute; left: 150px; right: 150px; top: 408px; display: flex; justify-content: space-between; opacity: 0; }
      .swi { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .knob { position: relative; width: 84px; height: 84px; border-radius: 50%; border: 4px solid #4a505b; background: #171a1f; color: var(--muted); display: flex; align-items: center; justify-content: center; font-family: "JetBrains Mono", monospace; font-size: 40px; font-weight: 500; }
      .rd { position: absolute; ${E}: -4px; top: -4px; width: 24px; height: 24px; border-radius: 50%; background: var(--bad); border: 3px solid #131519; display: block; opacity: 0; }
      .pt { width: 10px; height: 18px; border: solid var(--good); border-width: 0 4px 4px 0; transform: rotate(45deg); display: block; opacity: 0; }
      #cnt { left: 72px; right: 72px; top: 1098px; text-align: center; font-size: ${rtl ? 58 : 60}px; line-height: 1.3; font-weight: 800; color: var(--good); }
      #stampWrap { position: absolute; left: 0; right: 0; top: 946px; display: flex; justify-content: center; }
      #stamp { padding: 14px 34px 16px; border: 7px double var(--bad); border-radius: 18px; color: var(--bad); background: #24161a; font-size: ${rtl ? 46 : 46}px; line-height: 1.2; white-space: nowrap; font-weight: 800; transform: rotate(-4deg); opacity: 0; }
      /* 4 - one test, up close */
      .cstack { left: 88px; right: 88px; top: ${CODEY + 14}px; height: 262px; border-radius: 24px; background: #12151a; border: 2px solid var(--line); }
      #cs2 { left: 104px; right: 104px; top: ${CODEY + 28}px; background: #101216; }
      #code { left: 72px; right: 72px; top: ${CODEY}px; height: 262px; border-radius: 24px; background: #0e1014; border: 2px solid #3a3f49; padding: 66px 40px 0; font-size: 50px; line-height: 76px; color: #c9cdd4; text-align: left; white-space: nowrap; }
      #codeCap { position: absolute; ${E}: 28px; top: 14px; font-family: ${font}; font-size: ${rtl ? 31 : 30}px; line-height: 1.4; font-weight: 600; color: var(--muted); }
      .ct { display: inline-block; opacity: 0; }
      .ct.kw { color: #8ab4f8; }
      #isnn { position: relative; display: inline-block; color: var(--ink); }
      #ul { position: absolute; left: 0; right: 0; bottom: 4px; height: 6px; border-radius: 3px; background: var(--warn); transform-origin: 0 50%; display: block; }
      .res { left: 72px; right: 72px; height: 112px; padding: 0 40px; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 48 : 48}px; font-weight: 800; }
      .res.bad { border-color: var(--bad); }
      .res .tk { font-size: 60px; }
      #res0 { top: 752px; } #res1 { top: 894px; } #res2 { top: 1036px; }
      /* 5 - the badge flips: ran / checked */
      #flip { position: absolute; left: 230px; top: 404px; width: 620px; height: 770px; }
      .face { position: absolute; inset: 0; border-radius: 40px; background: var(--panel); border: 3px solid #3a3f49; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px; opacity: 0; }
      .fword { font-size: ${rtl ? 84 : 88}px; line-height: 1.2; font-weight: 800; }
      #faceA .fword { color: var(--good); } #faceB .fword { color: var(--warn); }
      .fring { position: relative; width: 400px; height: 400px; }
      .fring bdi, .fring b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-weight: 800; }
      .fring bdi { font-size: 108px; letter-spacing: -0.04em; color: var(--good); }
      .fring b { font-size: 230px; color: var(--warn); font-family: ${font}; }
      .dash { position: absolute; inset: 0; border-radius: 50%; border: 12px dashed #6b7280; }
      /* 6-8 - the comparison panel */
      #panel { position: absolute; left: 72px; right: 72px; top: 480px; height: 690px; padding: 14px 20px 18px; border-radius: 28px; background: #15171c; border: 2px solid #3a3f49; display: grid; grid-template-columns: 176px 170px 286px 218px; grid-template-rows: 84px 1fr 44px 1fr; column-gap: 14px; opacity: 0; }
      #hlB { grid-row: 4; grid-column: 1 / -1; margin: -4px -10px -8px; border-radius: 20px; background: rgba(var(--c-rgb), 0.08); border: 2px solid rgba(var(--c-rgb), 0.55); }
      .pdiv { grid-row: 3; grid-column: 1 / -1; align-self: center; height: 2px; background: var(--line); }
      .pcap { grid-row: 1; align-self: center; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 600; color: var(--muted); text-wrap: balance; }
      .plab { grid-column: 1; align-self: center; display: flex; flex-direction: column; gap: 2px; }
      .ln { font-family: "Inter", sans-serif; font-size: 92px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; text-align: ${S}; }
      .lw { font-size: ${rtl ? 38 : 38}px; line-height: 1.3; font-weight: 800; }
      .ls { font-size: ${rtl ? 31 : 30}px; line-height: 1.25; font-weight: 600; color: var(--c); margin-top: 6px; }
      .pcell { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
      .ptrk { width: 100%; height: 24px; border-radius: 12px; background: var(--line); overflow: hidden; position: relative; }
      .pfill { position: absolute; inset: 0; border-radius: 12px; background: var(--good); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .pv { font-size: 52px; line-height: 1.1; color: var(--good); }
      .psign { grid-row: 3; align-self: center; justify-self: center; padding: 0 16px; background: #15171c; font-family: "Inter", sans-serif; font-size: 44px; line-height: 44px; font-weight: 800; color: var(--muted); z-index: 1; }
      #ne1 { color: var(--warn); font-size: 52px; }
      .slot { grid-column: 3 / 5; margin: 14px 0; border-radius: 22px; border: 4px dashed rgba(242,184,75,0.7); display: flex; align-items: center; justify-content: center; }
      .slot b { font-size: 150px; line-height: 1; font-weight: 800; color: var(--warn); display: block; }
      .grid60 { display: grid; grid-template-columns: repeat(10, 22px); gap: 6px; }
      .dt { width: 22px; height: 22px; border-radius: 50%; border: 4px solid #4a505b; display: block; }
      .pcount { font-size: 36px; line-height: 1.2; white-space: nowrap; }
      .k5 { display: flex; gap: 10px; }
      .kd { width: 34px; height: 34px; border-radius: 50%; border: 5px solid #4a505b; display: block; }
      .kchip { padding: 6px 20px; border-radius: 14px; border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); font-size: ${rtl ? 38 : 38}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .kchip.ok { border-color: var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      #termRow { position: absolute; ${S}: 72px; top: 404px; display: flex; align-items: center; gap: 16px; }
      #term { padding: 6px 22px; border-radius: 999px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.1); color: var(--c); font-size: 32px; line-height: 1.3; font-weight: 600; white-space: nowrap; opacity: 0; }
      #mut { padding: 2px 22px; border-radius: 14px; border: 2px solid #4a505b; background: #0e1014; font-size: 38px; line-height: 50px; color: var(--ink); opacity: 0; display: block; }
      #mutEq { color: var(--warn); opacity: 0; }
      #closing { left: 72px; right: 72px; top: 1184px; text-align: center; font-size: ${rtl ? 38 : 40}px; line-height: 1.3; font-weight: 800; }
      /* 9 - the widening: a prompt, and the same badge */
      #prompt { ${S}: 72px; top: 184px; padding: 18px 28px; border-radius: 22px; background: var(--panel); border: 2px solid #4a505b; font-size: ${rtl ? 44 : 42}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .pw { display: inline-block; opacity: 0; }
      #agBadge { ${E}: 72px; top: 176px; display: flex; align-items: center; gap: 16px; }
      .mini { position: relative; width: 118px; height: 118px; border-radius: 50%; border: 8px solid #4a505b; display: flex; align-items: center; justify-content: center; font-size: 31px; color: var(--muted); flex: none; }
      #agQ { border-style: dashed; border-color: #6b7280; color: var(--warn); font-size: 60px; font-weight: 800; font-family: ${font}; opacity: 0; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${FT}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 24 : 20}px; }
      #final > * { opacity: 0; }
      #fp { align-self: stretch; padding: 10px 20px 16px; border-radius: 24px; background: #15171c; border: 2px solid #3a3f49; display: grid; grid-template-columns: 168px 172px 1fr 200px; grid-template-rows: auto 92px 36px 92px; column-gap: 14px; }
      #fp .pcap { padding: 4px 0 8px; }
      .flab { grid-column: 1; align-self: center; font-size: ${rtl ? 34 : 35}px; line-height: 1.25; font-weight: 800; }
      .fcell { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
      .ftrk { width: 100%; height: 18px; border-radius: 9px; border: 2px solid rgba(255,107,94,0.75); position: relative; overflow: hidden; }
      .ftrk.full { border-color: var(--good); }
      .ftrk i { position: absolute; ${S}: 0; top: 0; bottom: 0; display: block; }
      .fv { font-size: 34px; line-height: 1.15; }
      #fp .psign { font-size: 36px; line-height: 36px; }
      #fp #ne2 { color: var(--warn); font-size: 42px; }
      #fp .kchip { font-size: ${rtl ? 34 : 34}px; }
      .remedy { display: flex; align-items: center; gap: 24px; }
      .pring { width: 50px; height: 50px; border-radius: 50%; border: 8px solid var(--bad); flex: none; display: block; }
      .rlines { display: flex; flex-direction: column; font-size: ${rtl ? 36 : 37}px; line-height: 1.36; font-weight: 800; }
      .ask { align-self: stretch; padding: 18px 26px ${rtl ? 22 : 20}px; border-radius: 24px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); text-align: center; color: var(--c); font-size: ${rtl ? 43 : 47}px; line-height: ${rtl ? 1.4 : 1.18}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 8 : 10}px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div class="abs" id="pin"><i></i><bdi dir="ltr" class="mono">100%</bdi></div>

        ${heads}

        <div id="pr">
          <div class="prText"><div id="prCap">${esc(c.prCap)}</div><div id="prLine"><i class="gdot"></i>${iso(c.prLine).replace(" · ", "&nbsp;·<br>")}</div></div>
          <div class="prBadge"><div id="prRing">${ring("prArc", 320, 16, false)}<bdi dir="ltr" id="prNum">0%</bdi></div><div id="prLabel">${gl(c.badgeLabel)}</div></div>
        </div>
        <div class="abs" id="hook">${esc(c.hook)}</div>

        <div id="wallWrap"><div id="wall">${tiles}</div><div id="sweep"></div></div>
        <div class="abs" id="bar"><i id="barFill"></i></div>
        <div class="abs" id="barLabel">${iso(c.barLabel)}</div>
        <div id="sw">${switches}</div>
        <div class="abs" id="cnt"><bdi dir="ltr" class="mono">${esc(c.counterNum)}</bdi> ${esc(c.counterWord)}</div>
        <div id="stampWrap"><div id="stamp">${iso(c.stamp)}</div></div>

        <div class="abs cstack" id="cs2"></div>
        <div class="abs cstack" id="cs1"></div>
        <div class="abs mono" id="code" dir="ltr">
          <div id="codeCap" dir="${dir}">${esc(c.codeCap)}</div>
          <div>${codeTok(0, " kw")} ${codeTok(1)}</div>
          <div>&nbsp;&nbsp;&nbsp;&nbsp;<span id="isnn">${codeTok(2)} ${codeTok(3)} ${codeTok(4)}<i id="ul"></i></span></div>
        </div>
        ${res}

        <div id="flip">
          <div class="face" id="faceA"><div class="fword">${esc(c.front)}</div><div class="fring">${ring("flArc", 400, 26, true)}<bdi dir="ltr">100%</bdi></div></div>
          <div class="face" id="faceB"><div class="fword">${esc(c.back)}</div><div class="fring"><div class="dash"></div><b>${esc(c.q)}</b></div></div>
        </div>

        <div id="termRow"><span id="term">${esc(c.term)}</span><bdi dir="ltr" class="mono" id="mut">&gt;<span id="mutEq">=</span></bdi></div>
        <div id="panel">
          <div class="z" id="hlB"></div>
          <div class="pdiv"></div>
          <div class="pcap z" id="pc1" style="grid-column:2">${esc(c.cap1)}</div>
          <div class="pcap z" id="pc2" style="grid-column:3">${esc(c.cap2)}</div>
          <div class="pcap z" id="pc3" style="grid-column:4">${esc(c.cap3)}</div>
          <div class="plab z" id="plA" style="grid-row:2">${suiteLabel(c.rowA)}</div>
          <div class="plab z" id="plB" style="grid-row:4">${suiteLabel(c.rowB, c.rowBsub)}</div>
          <div class="pcell" style="grid-row:2;grid-column:2"><div class="ptrk"><i class="pfill"></i></div><bdi dir="ltr" class="mono pv z">100%</bdi></div>
          <div class="pcell" style="grid-row:4;grid-column:2"><div class="ptrk"><i class="pfill"></i></div><bdi dir="ltr" class="mono pv z">100%</bdi></div>
          <span class="psign z" id="eq1" style="grid-column:2">=</span>
          <div class="slot z" id="slA" style="grid-row:2"><b>${esc(c.q)}</b></div>
          <div class="slot z" id="slB" style="grid-row:4"><b>${esc(c.q)}</b></div>
          <div class="pcell z c2" style="grid-row:2;grid-column:3"><div class="grid60">${dots60("da")}</div>${count("A", PCT_A)}</div>
          <div class="pcell z c2" style="grid-row:4;grid-column:3"><div class="grid60">${dots60("db")}</div>${count("B", PCT_B)}</div>
          <span class="psign z" id="ne1" style="grid-column:3">≠</span>
          <div class="pcell z c3" style="grid-row:2;grid-column:4"><div class="k5">${dots5("ka")}</div><span class="kchip z" id="kcA">${iso(c.knownA)}</span></div>
          <div class="pcell z c3" style="grid-row:4;grid-column:4"><div class="k5">${dots5("kb")}</div><span class="kchip ok z" id="kcB">${iso(c.knownB)}</span></div>
        </div>
        <div class="abs" id="closing">${esc(c.closing)}</div>

        <div class="abs" id="prompt">${words(c.prompt, "pw")}</div>
        <div class="abs" id="agBadge"><div class="mini" id="agRing"><bdi dir="ltr" class="mono" id="agNum">0%</bdi></div><div class="mini" id="agQ">${esc(c.q)}</div></div>

        <div id="final">
          <div id="fp">
            <div class="pdiv"></div>
            <div class="pcap" style="grid-column:2">${esc(c.cap1)}</div>
            <div class="pcap" style="grid-column:3">${esc(c.cap2)}</div>
            <div class="pcap" style="grid-column:4">${esc(c.cap3)}</div>
            <div class="flab" style="grid-row:2">${iso(c.rowA)}</div>
            <div class="flab" style="grid-row:4">${iso(c.rowB)}</div>
            <div class="fcell" style="grid-row:2;grid-column:2"><div class="ftrk full"><i style="width:100%;background:#6cc4a0"></i></div><bdi dir="ltr" class="mono fv" style="color:#6cc4a0">100%</bdi></div>
            <div class="fcell" style="grid-row:4;grid-column:2"><div class="ftrk full"><i style="width:100%;background:#6cc4a0"></i></div><bdi dir="ltr" class="mono fv" style="color:#6cc4a0">100%</bdi></div>
            <span class="psign" style="grid-column:2">=</span>
            <div class="fcell" style="grid-row:2;grid-column:3"><div class="ftrk"><i style="width:${((CAUGHT_A / TOTAL) * 100).toFixed(1)}%;background:#ff6b5e"></i></div><bdi dir="ltr" class="mono fv" style="color:#ff6b5e">${CAUGHT_A}/${TOTAL}</bdi></div>
            <div class="fcell" style="grid-row:4;grid-column:3"><div class="ftrk"><i style="width:${((CAUGHT_B / TOTAL) * 100).toFixed(1)}%;background:#6cc4a0"></i></div><bdi dir="ltr" class="mono fv" style="color:#6cc4a0">${CAUGHT_B}/${TOTAL}</bdi></div>
            <span class="psign" id="ne2" style="grid-column:3">≠</span>
            <div class="fcell" style="grid-row:2;grid-column:4"><span class="kchip">${iso(c.knownA)}</span></div>
            <div class="fcell" style="grid-row:4;grid-column:4"><span class="kchip ok">${iso(c.knownB)}</span></div>
          </div>
          <div class="remedy" id="f2"><i class="pring"></i><div class="rlines"><span>${esc(c.r1)}</span><span>${esc(c.r2)}</span></div></div>
          <div class="ask" id="f3">${esc(c.ask)}</div>
          <div class="meta" id="f4">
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
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const GOOD = "#6cc4a0", BAD = "#ff6b5e";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // Background and rail come to rest with the final frame: nothing moves after STILL.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        if (k === "h10") continue; // the rule returns whole, with the final frame
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the pull request is on screen from the first frame; its badge counts to 100%.
      tl.fromTo("#pr", { y: 40 }, { y: 0, duration: 0.4, ease: inn }, 0);
      const prNum = document.getElementById("prNum"), pv = { v: 0 };
      tl.to(pv, { v: 100, duration: 1, ease: "power1.inOut", onUpdate: () => { prNum.textContent = Math.round(pv.v) + "%"; } }, 0.4);
      tl.to("#prArc", { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" }, 0.4);
      tl.to("#prNum", { color: GOOD, duration: 0.15 }, 1.4);
      tl.fromTo("#hook", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 1.8);
      tl.to("#prRing", { opacity: 0.6, duration: 0.3 }, 1.8);
      hide("#hook", 4.0);
      tl.to("#pr", { x: ${sgn * 300}, y: -190, scale: 0.2, opacity: 0, duration: 0.27, ease: out, transformOrigin: "${E} 0%" }, 4.0);
      // 2 - the surprise starts as good news: 72 ticks, every line run
      show("#pin", 4.4, { scale: 0.5 });
      show("#wallWrap", 4.5, { y: 30 });
      tl.to(".tile i", { opacity: 1, duration: 0.12, ease: "none", stagger: 0.018 }, 4.9);
      tl.to(".tile", { borderColor: "rgba(108,196,160,0.45)", duration: 0.12, ease: "none", stagger: 0.018 }, 4.9);
      show("#bar", 4.7, { y: 0 }, 0.2);
      tl.fromTo("#barFill", { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "none" }, 4.9);
      show("#barLabel", 5.0);
      hide(["#bar", "#barLabel"], 7.5);
      // 3 - five known bugs, one at a time; the wall never changes
      show("#sw", 7.95, { y: -20 });
      show("#cnt", 8.2);
      [8.4, 9.1, 9.8, 10.5, 11.2].forEach((t, i) => {
        const n = i + 1;
        tl.to("#kn" + n, { borderColor: BAD, color: "#ece9e3", backgroundColor: "rgba(255,107,94,0.18)", scale: 1.12, duration: 0.2, ease: "back.out(3)" }, t);
        tl.to("#rd" + n, { opacity: 1, duration: 0.15 }, t);
        if (i) {
          tl.to("#kn" + i, { borderColor: "#4a505b", color: "#9aa0aa", backgroundColor: "#171a1f", scale: 1, duration: 0.2 }, t);
          tl.to("#rd" + i, { opacity: 0, duration: 0.15 }, t);
          tl.to("#pt" + i, { opacity: 1, duration: 0.2 }, t);
        }
        tl.fromTo("#sweep", { x: ${rtl ? WALLW : -220}, opacity: 1 }, { x: ${rtl ? -220 : WALLW}, opacity: 1, duration: 0.5, ease: "power1.inOut", immediateRender: false }, t + 0.1);
        tl.fromTo("#cnt", { scale: 1 }, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, t + 0.5);
      });
      tl.set("#sweep", { opacity: 0 }, 11.85);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 11.9);
      hide(["#sw", "#cnt", "#stamp"], 13.5);
      // 4 - push into one tick: the whole test is one weak check
      tl.to("#wallWrap", { scale: 4.5, opacity: 0.1, filter: "blur(6px)", duration: 0.6, ease: "power2.inOut", transformOrigin: "${mxW(ZTILE[0])}px ${ZTILE[1]}px" }, 13.85);
      tl.fromTo("#code", { opacity: 0, scale: 0.15, transformOrigin: "${mxW(ZTILE[0])}px ${WALLY + ZTILE[1] - CODEY}px" }, { opacity: 1, scale: 1, duration: 0.45, ease: inn }, 14.0);
      show(["#cs1", "#cs2"], 14.3, { y: -14 }, 0.3);
      [0, 1, 2, 3, 4].forEach((i) => tl.fromTo("#ct" + i, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.2, ease: inn }, 14.5 + i * 0.24));
      tl.fromTo("#ul", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 15.9);
      [16.6, 17.1, 17.6].forEach((t, i) => {
        show("#res" + i, t, { x: ${sgn * -70} }, 0.35);
        tl.fromTo("#res" + i + " .tk", { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(3)" }, t + 0.15);
      });
      hide(["#code", "#cs1", "#cs2", ".res", "#wallWrap"], 19.0);
      // 5 - the rule: the badge flies to the centre and flips from "Ran" to "Checked ?"
      tl.to("#pin", { x: ${sgn * -360}, y: 520, scale: 3, opacity: 0, duration: 0.4, ease: "power2.in" }, 19.35);
      show("#faceA", 19.6, { scale: 0.4 }, 0.4);
      tl.to("#faceA", { scaleX: 0, duration: 0.3, ease: "power2.in" }, 20.9);
      tl.set("#faceA", { opacity: 0 }, 21.2);
      tl.fromTo("#faceB", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: "power2.out" }, 21.2);
      hide("#faceB", 23.0);
      // 6 - same 100%: two suites, one question
      show("#panel", 23.5, { y: 30 });
      show("#plA", 23.7, { x: ${sgn * -20} }, 0.3);
      show("#plB", 23.85, { x: ${sgn * -20} }, 0.3);
      show("#pc1", 23.9, { y: 0 }, 0.3);
      tl.fromTo(".pfill", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power1.inOut" }, 24.0);
      show(".pv", 25.0, { scale: 0.7 }, 0.25);
      show("#eq1", 25.3, { scale: 0.3 }, 0.3);
      show(".slot", 25.8, { scale: 0.9 }, 0.3);
      [["#slA b", 26.15], ["#slB b", 26.5], ["#slA b", 26.85], ["#slB b", 27.15]].forEach(([s, t]) => tl.fromTo(s, { scale: 1 }, { scale: 1.25, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t));
      hide(".slot", 27.5, 0.2);
      // 7 - plant 60 small bugs and count
      tl.to(".ptrk", { scaleY: 0.4, duration: 0.3, ease: "power2.inOut" }, 27.9);
      show("#term", 28.0, { y: -16 }, 0.3);
      show("#mut", 28.2, { y: -16 }, 0.3);
      tl.to("#mut", { borderColor: "#f2b84b", duration: 0.2 }, 28.6);
      tl.fromTo("#mutEq", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 28.8);
      show("#pc2", 28.9, { y: 0 }, 0.3);
      show(".c2", 28.95, { y: 16 }, 0.35);
      for (let i = 0; i < ${TOTAL}; i++) {
        const t = 29.6 + i * 0.03;
        if (i < ${CAUGHT_A}) tl.to("#da" + i, { backgroundColor: GOOD, borderColor: GOOD, duration: 0.08 }, t);
        else tl.to("#da" + i, { borderColor: BAD, duration: 0.1 }, 30.47 + (i - ${CAUGHT_A}) * 0.008);
        if (i < ${CAUGHT_B}) tl.to("#db" + i, { backgroundColor: GOOD, borderColor: GOOD, duration: 0.08 }, t);
        else tl.to("#db" + i, { borderColor: BAD, duration: 0.1 }, 31.2 + (i - ${CAUGHT_B}) * 0.03);
      }
      const nA = document.getElementById("nA"), nB = document.getElementById("nB"), ca = { v: 0 }, cb = { v: 0 };
      tl.to(ca, { v: ${CAUGHT_A}, duration: ${(CAUGHT_A * 0.03).toFixed(2)}, ease: "none", onUpdate: () => { nA.textContent = Math.round(ca.v); } }, 29.6);
      tl.to(cb, { v: ${CAUGHT_B}, duration: ${(CAUGHT_B * 0.03).toFixed(2)}, ease: "none", onUpdate: () => { nB.textContent = Math.round(cb.v); } }, 29.6);
      tl.to("#pctA", { opacity: 1, duration: 0.2 }, 31.5);
      tl.to("#pctB", { opacity: 1, duration: 0.2 }, 31.65);
      tl.fromTo("#ne1", { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 32.0);
      show("#closing", 32.4, { y: 14 }, 0.35);
      tl.to("#hlB", { opacity: 1, duration: 0.4 }, 32.4);
      hide(["#closing", "#term", "#mut"], 34.5);
      // 8 - and the five known bugs
      show("#pc3", 34.95, { y: 0 }, 0.3);
      show(".c3", 35.0, { y: 16 }, 0.3);
      for (let i = 0; i < 5; i++) {
        tl.to("#ka" + i, { borderColor: BAD, duration: 0.12 }, 35.3 + i * 0.13);
        tl.to("#kb" + i, ${JSON.stringify(KNOWN_B)}[i] ? { backgroundColor: GOOD, borderColor: GOOD, duration: 0.12 } : { borderColor: BAD, duration: 0.12 }, 36.0 + i * 0.13);
      }
      show("#kcA", 35.95, { scale: 0.6 }, 0.3);
      show("#kcB", 36.65, { scale: 0.6 }, 0.3);
      hide("#panel", 38.0);
      // 9 - the widening: one prompt gets the same badge
      tl.fromTo("#fp", { opacity: 0, scale: 1.25 }, { opacity: 0.35, scale: 1, duration: 0.4, ease: inn }, 38.35);
      tl.set("#prompt", { opacity: 1 }, 38.45);
      tl.fromTo("#prompt .pw", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2, ease: inn, stagger: 0.2 }, 38.5);
      show("#agBadge", 38.6, { scale: 0.7 }, 0.3);
      tl.to("#h9l2", { opacity: 1, duration: 0.3, ease: inn }, 40.2);
      tl.set("#agNum", { textContent: "100%", color: GOOD }, 40.2);
      tl.fromTo("#agRing", { borderColor: "#4a505b", scale: 1.25 }, { borderColor: GOOD, scale: 1, duration: 0.25, ease: "back.out(3)", immediateRender: false }, 40.2);
      tl.fromTo("#agQ", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 40.4);
      hide(["#prompt", "#agBadge"], 42.5);
      // 10 - the final frame: the whole lesson on one screen, then still
      tl.set("#h10 .w", { opacity: 1 }, 42.8);
      tl.fromTo("#h10", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: inn }, 42.85);
      tl.to("#fp", { opacity: 1, duration: 0.4, ease: inn }, 42.85);
      ["#f2", "#f3", "#f4"].forEach((s) => show(s, 42.85, { y: 16 }, 0.4));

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
  const rowB = `${c.rowB}${lang === "ar" ? "،" : ","} ${c.rowBsub}`;
  const extra = {
    h2: (t) => `${t}\n${c.barLabel}`,
    h3: (t) => `${t}\n${c.counterNum} ${c.counterWord}\n${c.stamp}`,
    h4: (t) => `${t}\n${v.code.join(" ")} (${c.codeCap})\n${c.res.map((x) => `${x} ${TICK}`).join(" · ")}`,
    h5: (t) => `${t}\n${c.front}: 100% · ${c.back}: ${c.q}`,
    h6: (t) => `${t}\n${c.cap1}: ${c.rowA} 100% = ${rowB} 100%`,
    h7: (t) => `${t}\n${c.term}: > → >=\n${c.cap2}: ${CAUGHT_A}/${TOTAL} · ${PCT_A} ≠ ${CAUGHT_B}/${TOTAL} · ${PCT_B}\n${c.closing}`,
    h8: (t) => `${t}\n${c.cap3}: ${c.knownA} · ${c.knownB}`,
    h9: (t) => `${c.prompt}\n${t} ${c.h9b}`,
  };
  const cues = [[0.1, 4.2, `${c.prCap}\n${c.prLine}\n${c.badgeLabel}: 100%\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      // The final frame is static: the two cues read it top to bottom (rule and table, then remedy and question).
      cues.push([42.9, 45.4, `${c[k]}\n${c.cap1}: 100% = 100%\n${c.cap2}: ${CAUGHT_A}/${TOTAL} ≠ ${CAUGHT_B}/${TOTAL}\n${c.cap3}: ${c.knownA} · ${c.knownB}`]);
      cues.push([45.5, D - 0.2, `${c.r1} ${c.r2}\n${c.ask}`]);
      continue;
    }
    if (k === "h9") { cues.push([38.5, b - 0.1, extra.h9(c[k])]); continue; }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the pull request with its 100% badge and the red hook under it.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.3, 7.8, 13.8, 19.3, 23.3, 27.8, 34.8, 38.3, 42.8, 49.8];
