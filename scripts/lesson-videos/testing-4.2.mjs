// Lesson video: Software Testing 4.2, "Security scan: no findings. But Bob can read Alice's transfer."
// Copy and the 24 expected codes live in videos/lessons/testing-4.2.json.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 47.8, STILL = 41.2; // nothing moves after STILL except the progress rail
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h3", 8, 11.6], ["h4", 11.6, 17.4], ["h5", 17.4, 21.6], ["h6", 21.6, 25.8],
  ["h7", 25.8, 30.8], ["h8", 30.8, 35], ["h9", 35, 38.6], ["h10", 38.6, null],
];
const TICK = "✓", CROSS = "✗";
// The authorisation grid: its place on the frame and its geometry, in px. x is measured from
// the start side (left in English, right in Arabic), so the Arabic grid is the mirror image.
const GX = 72, GY = 500, GW = 936, LBL = 256, CG = 6, CW = 164, HH = 52, RG = 8, RH = 76;
const colX = (j) => LBL + CG + j * (CW + CG);
const rowY = (i) => HH + RG + i * (RH + RG);
const WEAK = [2, 2];                 // Alice's transfer x Alice: the weak test
const FAILS = [[2, 3], [3, 2]];      // Bob -> Alice's transfer, Alice -> Bob's transfer
// The final frame's small grid.
const MW = 440, MCW = 102, MP = 110, MHH = 40;
const allowed = (code) => code < 400;
const isFail = (i, j) => FAILS.some(([a, b]) => a === i && b === j);
// Numbers (with a leading plus sign) left to right, so "+1" and "4.2" read correctly in Arabic.
const num = (s) => esc(s).replace(/\+?\d[\d,.]*\d|\+?\d/g, (n) => `<bdi dir="ltr">${n}</bdi>`);
// Whole words, with some phrases in the accent colour.
function headWords(s, accents = []) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.split(/\s+/), on = new Set();
  for (const a of accents.map((x) => x.split(/\s+/))) {
    for (let i = 0; i + a.length <= t.length; i++) if (a.every((w, j) => strip(t[i + j]) === w)) { a.forEach((_, j) => on.add(i + j)); break; }
  }
  return t.map((w, i) => {
    const n = /\d/.test(w) && !on.has(i);
    return `<span class="w${n ? " num" : ""}${on.has(i) ? " acc" : ""}">${/\d/.test(w) ? isoNum(esc(w)) : esc(w)}</span>`;
  }).join(" ");
}
// The dashed outline round two diagonally adjacent boxes: r1 is the upper one, r2 the lower.
// Boxes are [x, y, w, h] measured from the start side; `width` mirrors x for Arabic.
function pairOutline(r1, r2, pad, width, rtl) {
  const a1 = r1[0] - pad, b1 = r1[0] + r1[2] + pad, t1 = r1[1] - pad, u1 = r1[1] + r1[3] + pad;
  const a2 = r2[0] - pad, b2 = Math.max(r2[0] + r2[2] + pad, a1), t2 = Math.min(r2[1] - pad, u1), u2 = r2[1] + r2[3] + pad;
  const pts = [[a1, t1], [b1, t1], [b1, u1], [b2, u1], [b2, u2], [a2, u2], [a2, t2], [a1, t2]];
  return pts.map(([x, y]) => `${rtl ? width - x : x},${y}`).join(" ");
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const accents = { h7: c.h7accent, h9: c.h9accent, h10: c.h10accent };
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${accents[k] ? headWords(c[k], accents[k]) : words(c[k], "w")}</h2>`).join("\n        ");
  const mark = (ok, cls = "tk") => `<i class="${cls}${ok ? "" : " x"}">${ok ? TICK : CROSS}</i>`;
  const result = `<bdi dir="ltr" class="mono"><b class="bad">${esc(v.failed)}</b>, <b class="good">${esc(v.passed)}</b></bdi>`;

  const gHeads = c.cols.map((t, j) => `<div class="gh" id="gh${j}" style="inset-inline-start:${colX(j)}px">${esc(t)}</div>`).join("");
  const gLabels = c.rows.map((t, i) => `<div class="gl" id="gl${i}" style="top:${rowY(i)}px"><span>${esc(t)}</span></div>`).join("");
  const gCells = v.codes.map((row, i) => row.map((code, j) =>
    `<div class="cell" id="c${i}_${j}" style="inset-inline-start:${colX(j)}px;top:${rowY(i)}px"><bdi dir="ltr" class="cd mono ${allowed(code) ? "al" : "rf"}">${code}</bdi>${mark(!isFail(i, j), "mk")}</div>`).join("")).join("");
  const cell = (i, j) => [colX(j), rowY(i), CW, RH];
  const outline = pairOutline(cell(...FAILS[0]), cell(...FAILS[1]), 5, GW, rtl);
  const MRH = rtl ? 36 : 32, MRP = MRH + 6, MH = MHH + 6 * MRP + 8 + 38 + 6 + 38; // the small grid's rows and height
  const mcell = (i, j) => [j * MP, MHH + i * MRP, MCW, MRH];
  const mOutline = pairOutline(mcell(...FAILS[0]), mcell(...FAILS[1]), 5, MW, rtl);
  const mHeads = c.miniCols.map((t, j) => `<div class="mh" style="inset-inline-start:${j * MP}px">${esc(t)}</div>`).join("");
  const mCells = v.codes.map((row, i) => row.map((_, j) => `<i class="mc${isFail(i, j) ? " x" : ""}" style="inset-inline-start:${j * MP}px;top:${MHH + i * MRP}px"></i>`).join("")).join("");

  // Selectors for the timeline.
  const id = ([i, j]) => `#c${i}_${j}`;
  const sweep = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if (!isFail(i, j) && !(i === WEAK[0] && j === WEAK[1])) sweep.push(id([i, j]));
  const greens = [id(WEAK), ...sweep];
  const sideCols = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) sideCols.push(id([i, j]));
  // Tooltips: the first column each one covers (Arabic copy is shorter), and the cell text under them.
  const tipFrom = rtl ? { ring: 1, call: 2 } : { ring: 0, call: 1 };
  const under = (row, from, to) => { const o = []; for (let j = from; j <= to; j++) o.push(`#c${row}_${j} .cd`, `#c${row}_${j} .mk`); return o; };
  const FT = rtl ? 296 : 350; // top of the final frame's content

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
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h7 .num, #h7 .acc { color: var(--bad); }
      #h9 { font-size: ${rtl ? 58 : 60}px; }
      #h10 { text-align: center; top: 186px; font-size: ${rtl ? 56 : 60}px; }
      .abs { position: absolute; opacity: 0; }
      .tk, .mk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .tk.x, .mk.x { color: var(--bad); }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .good { color: var(--good); font-weight: inherit; } .bad { color: var(--bad); font-weight: inherit; }
      /* scoreboard chip A, in the top end corner */
      #chips { position: absolute; ${E}: 72px; top: 50px; display: flex; }
      .sc { padding: 9px 18px; border-radius: 14px; font-size: 30px; line-height: 38px; font-weight: 800; opacity: 0; white-space: nowrap; border: 3px solid var(--good); color: var(--good); background: #16211e; }
      .sc .tk { color: inherit; }
      #still { ${E}: 76px; top: 116px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--good); white-space: nowrap; }
      /* 1 - the hook: the green result and the red line under it */
      #cap1 { position: absolute; ${S}: 76px; top: 392px; font-size: ${rtl ? 42 : 40}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #tile { position: absolute; left: 72px; right: 72px; top: 466px; min-height: 350px; padding: 50px 50px; border-radius: 44px; background: #1a2622; border: 4px solid var(--good); display: flex; align-items: center; justify-content: space-between; gap: 30px; }
      #tile span { font-size: ${rtl ? 88 : 88}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #tile .tk { font-size: 130px; line-height: 1; flex: none; }
      #hook { left: 72px; right: 72px; top: 900px; font-size: ${rtl ? 92 : 98}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      /* 2 - the question */
      #chat { position: absolute; left: 72px; right: 72px; top: 250px; display: flex; flex-direction: column; }
      .snd { font-size: ${rtl ? 40 : 38}px; line-height: 1.3; font-weight: 600; color: var(--muted); opacity: 0; }
      #s1, #bub { align-self: flex-start; } #s2, #rep { align-self: flex-end; }
      #bub { max-width: 870px; margin-top: 14px; padding: 44px 46px ${rtl ? 50 : 48}px; border-radius: 44px; border-end-start-radius: 8px; background: #1c2218; border: 4px solid var(--c); font-size: ${rtl ? 92 : 84}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; opacity: 0; }
      #s2 { margin-top: 64px; }
      #rep { margin-top: 14px; padding: 30px 66px ${rtl ? 40 : 34}px; border-radius: 44px; border-end-end-radius: 8px; background: var(--panel); border: 4px solid #5a606b; font-size: 124px; line-height: 1.2; font-weight: 800; opacity: 0; }
      /* 3 - what the scanner cannot know */
      #card { left: 100px; right: 100px; top: 424px; padding: 44px 46px 50px; border-radius: 32px; background: var(--panel); border: 3px solid #4a505b; display: flex; flex-direction: column; gap: 28px; }
      #cid { font-size: 132px; line-height: 1.25; text-align: center; display: block; color: var(--ink); }
      .crow { height: 138px; padding: 0 38px; border-radius: 22px; border: 4px solid #4a505b; background: #15171c; display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 60 : 62}px; font-weight: 800; }
      .crow span { color: var(--muted); font-weight: 600; }
      #teamVal { color: var(--good); opacity: 0; display: inline-block; }
      #unk { color: var(--warn); font-size: 96px; line-height: 1; display: inline-block; font-family: ${rtl ? `"Plex Arabic", sans-serif` : `"Inter", sans-serif`}; }
      /* 4-9 - the grid and what sits around it */
      #pill { ${S}: 72px; top: 366px; padding: 5px 22px; border-radius: 999px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.1); color: var(--c); font-size: 32px; line-height: 38px; font-weight: 600; white-space: nowrap; }
      #req { left: 72px; right: 72px; top: 428px; height: 56px; padding: 0 20px; border-radius: 12px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 10px solid var(--c); font-size: ${rtl ? 33 : 30}px; font-weight: 600; white-space: nowrap; display: flex; align-items: center; }
      #sw { ${E}: 72px; top: 428px; height: 56px; padding: 0 20px; border-radius: 999px; border: 3px solid var(--warn); background: rgba(242,184,75,0.08); color: var(--warn); font-size: ${rtl ? 33 : 32}px; font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 14px; }
      .tog { position: relative; width: 64px; height: 34px; border-radius: 17px; background: #3a3f49; display: block; flex: none; }
      .knob { position: absolute; top: 4px; inset-inline-start: 4px; width: 26px; height: 26px; border-radius: 50%; background: var(--ink); display: block; }
      #swOn { font-weight: 800; opacity: 0; font-family: ${font}; }
      #legend { ${S}: 72px; top: 428px; height: 56px; display: flex; align-items: center; gap: 14px; color: var(--bad); font-size: ${rtl ? 34 : 32}px; font-weight: 600; white-space: nowrap; }
      #legend i { width: 52px; height: 42px; border-radius: 10px; border: 3px solid var(--bad); background: rgba(255,107,94,0.18); display: flex; align-items: center; justify-content: center; font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 30px; }
      #grid { position: absolute; left: ${GX}px; top: ${GY}px; width: ${GW}px; height: ${rowY(5) + RH}px; }
      .gh { position: absolute; top: 0; width: ${CW}px; height: ${HH}px; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 33 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      .gl { position: absolute; inset-inline-start: 0; width: ${LBL}px; height: ${RH}px; display: flex; align-items: center; font-size: ${rtl ? 32 : 30}px; line-height: 1.15; font-weight: 600; opacity: 0; }
      .gl span { text-wrap: balance; }
      .cell { position: absolute; width: ${CW}px; height: ${RH}px; border-radius: 14px; background: var(--panel); border: 3px solid #3a3f49; display: flex; align-items: center; justify-content: center; opacity: 0; }
      .cd { font-size: 38px; line-height: 44px; opacity: 0; }
      .cd.rf { color: #8b919b; }
      .cd.al { color: #fff; border-bottom: 3px solid var(--c); }
      .cell .mk { position: absolute; inset-inline-end: 12px; top: 0; bottom: 0; display: flex; align-items: center; font-size: 30px; opacity: 0; }
      #ring { inset-inline-start: ${colX(WEAK[1]) - 7}px; top: ${rowY(WEAK[0]) - 7}px; width: ${CW + 14}px; height: ${RH + 14}px; border-radius: 20px; border: 5px solid var(--c); }
      /* Tooltips take the place of whole cells in the row above or below their target (those cells' text is faded out meanwhile). */
      .tip { height: ${RH}px; border-radius: 14px; background: #131519; border: 3px solid var(--bad); color: var(--bad); font-size: ${rtl ? 33 : 31}px; font-weight: 600; white-space: nowrap; display: flex; align-items: center; justify-content: center; }
      .tip::after { content: ""; position: absolute; width: 18px; height: 18px; background: #131519; border: 3px solid; border-color: transparent currentColor currentColor transparent; transform: rotate(45deg); bottom: -11px; inset-inline-start: var(--notch); }
      .tip.up::after { bottom: auto; top: -11px; border-color: currentColor transparent transparent currentColor; }
      #ringLbl { inset-inline-start: ${colX(tipFrom.ring)}px; width: ${colX(2) + CW + 24 - colX(tipFrom.ring)}px; top: ${rowY(1)}px; border-color: var(--c); color: var(--c); --notch: ${colX(2) + CW / 2 - colX(tipFrom.ring) - 12}px; }
      #call1 { inset-inline-start: ${colX(tipFrom.call)}px; width: ${colX(3) + CW - colX(tipFrom.call)}px; top: ${rowY(1)}px; --notch: ${colX(3) + CW / 2 - colX(tipFrom.call) - 12}px; }
      #call2 { inset-inline-start: ${colX(tipFrom.call)}px; width: ${colX(3) + CW - colX(tipFrom.call)}px; top: ${rowY(4)}px; --notch: ${colX(2) + CW / 2 - colX(tipFrom.call) - 12}px; }
      #bracket { inset-inline-start: ${colX(2)}px; width: ${2 * CW + CG}px; top: -13px; height: 12px; border: 4px solid var(--c); border-bottom: 0; border-radius: 8px 8px 0 0; }
      .pairSvg { position: absolute; left: 0; top: 0; overflow: visible; opacity: 0; }
      .pairSvg polygon { fill: none; stroke: var(--bad); stroke-width: 4; stroke-dasharray: 12 8; stroke-linejoin: round; }
      /* under the grid: the key, the 25th check, the counters, the result line */
      #key { left: 72px; right: 72px; top: 1070px; height: 58px; display: flex; align-items: center; justify-content: center; gap: 44px; font-size: ${rtl ? 32 : 30}px; font-weight: 600; white-space: nowrap; }
      #key .rf { color: #8b919b; } #key .al { color: #fff; }
      #extra { ${S}: 72px; top: 1070px; height: 58px; padding: 0 20px; border-radius: 14px; background: var(--panel); border: 3px solid #3a3f49; display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; white-space: nowrap; }
      #extra .mk { font-size: 32px; opacity: 0; }
      #cnt { position: absolute; ${E}: 72px; top: 1070px; display: flex; gap: 12px; }
      .ct { height: 58px; min-width: 96px; padding: 0 20px; border-radius: 14px; border: 3px solid var(--good); background: #16211e; color: var(--good); display: flex; align-items: center; justify-content: center; gap: 10px; font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; opacity: 0; white-space: nowrap; }
      .ct .tk { color: inherit; }
      #qwrap { display: grid; } #qwrap > * { grid-area: 1 / 1; }
      #qc { border-color: var(--warn); background: #2a2416; color: var(--warn); font-size: 40px; font-family: ${rtl ? `"Plex Arabic", sans-serif` : `"Inter", sans-serif`}; }
      #rc { border-color: var(--bad); background: #2a1a1a; color: var(--bad); }
      #result { left: 72px; right: 72px; top: 1138px; height: 54px; display: flex; align-items: center; justify-content: center; gap: 24px; opacity: 1; }
      #resMono { font-size: 40px; line-height: 54px; display: block; white-space: nowrap; }
      #resCap { font-size: 32px; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      #leads { left: 72px; right: 72px; top: 1202px; text-align: center; font-size: ${rtl ? 32 : 30}px; line-height: 44px; font-weight: 600; color: var(--ink); white-space: nowrap; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${FT}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 20 : 13}px; }
      #final > * { opacity: 0; }
      #final > .band { opacity: 1; align-self: stretch; display: flex; gap: 24px; }
      .mini { position: relative; width: ${MW}px; height: ${MH}px; flex: none; }
      .mh { position: absolute; top: 0; width: ${MCW}px; height: ${MHH - 4}px; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      .mc { position: absolute; width: ${MCW}px; height: ${MRH}px; border-radius: 8px; background: #4f9a7d; display: block; opacity: 0; }
      .mc.x { background: var(--bad); }
      #mplus { position: absolute; inset-inline-start: 0; top: ${MHH + 6 * MRP + 8}px; width: ${MCW}px; height: 38px; border-radius: 8px; background: #4f9a7d; color: #101311; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 30px; font-weight: 800; opacity: 0; }
      #mcap { position: absolute; inset-inline-start: 0; top: ${MHH + 6 * MRP + 52}px; font-size: 30px; line-height: 38px; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      .rows { flex: 1; display: flex; flex-direction: column; gap: 10px; }
      .rrow { flex: 1 1 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 18px; border-radius: 18px; background: #16211e; border: 3px solid var(--good); color: var(--good); font-size: ${rtl ? 32 : 30}px; line-height: 1.25; font-weight: 600; opacity: 0; }
      .rrow.no { border-color: var(--bad); background: #211819; color: var(--ink); flex-grow: 2; }
      .rrow .mk { font-size: 38px; flex: none; }
      .rrow > span { text-wrap: balance; }
      .rrow .mono { font-size: 30px; white-space: nowrap; }
      .rrow small { font-size: 30px; font-weight: 600; color: var(--muted); }
      .remedyP { align-self: stretch; padding: 10px 16px 14px; border-radius: 20px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .remedyP b { font-size: ${rtl ? 38 : 34}px; line-height: 1.25; font-weight: 800; }
      .rchips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 12px; }
      .rchips span { padding: 6px 18px; border-radius: 999px; border: 2px solid var(--c); background: #15171c; font-size: ${rtl ? 33 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; opacity: 0; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "12px 22px 18px" : "12px 22px 14px"}; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 46 : 38}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 10 : 8}px; }
      .chip { padding: 6px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 8px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: ${rtl ? 1.3 : 1.25}; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div id="chips"><span class="sc" id="chipA">${esc(c.chipA)} ${mark(true)}</span></div>
        <div class="abs" id="still">${esc(c.stillTrue)}</div>

        ${heads}

        <div id="cap1">${esc(c.caption)}</div>
        <div id="tile"><span>${esc(c.tile).replace(": ", ":<br>")}</span>${mark(true)}</div>
        <div class="abs" id="hook">${esc(c.hook)}</div>

        <div id="chat">
          <div class="snd" id="s1">${esc(c.sender)}</div>
          <div id="bub">${words(c.question, "w")}</div>
          <div class="snd" id="s2">${esc(c.replySender)}</div>
          <div id="rep">${esc(c.reply)}</div>
        </div>

        <div class="abs" id="card">
          <bdi dir="ltr" class="mono" id="cid">${esc(v.cardId)}</bdi>
          <div class="crow" id="crow1"><span>${esc(c.teamLabel)}</span><b id="teamVal">${esc(c.teamVal)}</b></div>
          <div class="crow"><span>${esc(c.scanLabel)}</span><b id="unk">${esc(c.unknown)}</b></div>
        </div>

        <div class="abs" id="pill">${esc(c.pill)}</div>
        <div class="abs" id="req">${esc(c.req)}</div>
        <div class="abs" id="sw"><span>${esc(c.switchLabel)}</span><i class="tog" id="tog"><i class="knob" id="knob"></i></i><b id="swOn">${esc(c.switchOn)}</b></div>
        <div class="abs" id="legend"><i>${CROSS}</i><span>${num(c.expected)}</span></div>

        <div id="grid">
          ${gHeads}
          ${gLabels}
          ${gCells}
          <div class="abs" id="ring"></div>
          <div class="abs" id="bracket"></div>
          <svg class="pairSvg" id="pair" width="${GW}" height="${rowY(5) + RH}" viewBox="0 0 ${GW} ${rowY(5) + RH}"><polygon points="${outline}" /></svg>
          <div class="abs tip" id="ringLbl">${esc(c.ringLabel)}</div>
          <div class="abs tip" id="call1">${esc(c.call1)}</div>
          <div class="abs tip up" id="call2">${esc(c.call2)}</div>
        </div>

        <div class="abs" id="key"><span class="al">${num(c.keyAllowed)}</span><span class="rf">${num(c.keyRefused)}</span></div>
        <div class="abs" id="extra"><span>${num(c.extra)}</span>${mark(true, "mk")}</div>
        <div id="cnt">
          <span class="ct" id="gc">${TICK} <bdi dir="ltr" id="gcn">1</bdi></span>
          <span id="qwrap"><span class="ct" id="qc">${esc(c.unknown)}</span><span class="ct" id="rc">${CROSS} <bdi dir="ltr">2</bdi></span></span>
        </div>
        <div class="abs" id="result"><div id="resMono">${result}</div>${c.resultCap ? `<span id="resCap">${num(c.resultCap)}</span>` : ""}</div>
        <div class="abs" id="leads">${esc(c.leads)}</div>

        <div id="final">
          <div class="band">
            <div class="mini">
              ${mHeads}
              ${mCells}
              <svg class="pairSvg" id="mpair" width="${MW}" height="${MH}" viewBox="0 0 ${MW} ${MH}"><polygon points="${mOutline}" /></svg>
              <div id="mplus"><bdi dir="ltr">+1</bdi></div>
              <div id="mcap">${num(c.miniCap)}</div>
            </div>
            <div class="rows">
              <div class="rrow" id="rr1"><span>${esc(c.res1)}</span>${mark(true, "mk")}</div>
              <div class="rrow" id="rr2"><span>${esc(c.res2)}</span>${mark(true, "mk")}</div>
              <div class="rrow no" id="rr3"><span>${esc(c.res3)}<br>${result}${c.resultCap ? `<br><small>${num(c.resultCap)}</small>` : ""}</span>${mark(false, "mk")}</div>
            </div>
          </div>
          <div class="remedyP" id="f2"><b>${esc(c.remedy)}</b><div class="rchips"><span id="rp1">${esc(c.r1)}</span><span id="rp2">${esc(c.r2)}</span><span id="rp3">${esc(c.r3)}</span></div></div>
          <div class="ask" id="f3">${esc(c.ask)}</div>
          <div class="meta" id="f4">
            <span class="chip">${num(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const U_RING = ${JSON.stringify(under(1, tipFrom.ring, 2).filter((s) => s.endsWith(".cd")))}, U1 = ${JSON.stringify(under(1, tipFrom.call, 3))}, U2 = ${JSON.stringify(under(4, tipFrom.call, 3))};
      const WEAK = "${id(WEAK)}", FAILS = ${JSON.stringify(FAILS.map(id))}, SWEEP = ${JSON.stringify(sweep)}, GREENS = ${JSON.stringify(greens)}, SIDE = ${JSON.stringify(sideCols)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pulse = (sel, t, s = 1.12, dur = 0.2) => tl.fromTo(sel, { scale: 1 }, { scale: s, duration: dur, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      const green = (sel, t) => {
        tl.to(sel, { borderColor: "#6cc4a0", backgroundColor: "#1d2f2a", duration: 0.15 }, t);
        tl.fromTo(sel + " .mk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, t);
      };
      const red = (sel, t) => {
        tl.to(sel, { borderColor: "#ff6b5e", backgroundColor: "#4a2424", scale: 1, duration: 0.12 }, t);
        tl.to(sel + " .cd", { color: "#fff", duration: 0.12 }, t);
        tl.fromTo(sel + " .mk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, t);
        tl.fromTo(sel, { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, t);
      };
      // The background comes to rest with the final frame; only the rail runs to the end.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the green result is there from the first frame; the red line lands under it.
      tl.fromTo("#tile", { scale: 0.97 }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, 0);
      tl.fromTo("#tile .tk", { scale: 0.6 }, { scale: 1, duration: 0.5, ease: "back.out(3)" }, 0.1);
      tl.fromTo("#hook", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn, transformOrigin: "${S} 50%" }, 1.2);
      tl.to("#tile", { borderColor: "#ff6b5e", duration: 0.09, yoyo: true, repeat: 1 }, 1.25);
      pulse("#hook", 3.0, 1.04);
      hide("#hook", 3.5);
      // the tile flies to the corner and becomes scoreboard chip A
      tl.to(["#tile", "#cap1"], { x: ${sgn * 220}, y: -400, scale: 0.3, opacity: 0, duration: 0.28, ease: out, transformOrigin: "${E} 0%" }, 3.5);
      // 2 - Bilal's one question, and Nada's answer
      show("#chipA", 3.85, { scale: 0.5 });
      show("#s1", 3.95, { y: 0 }, 0.3);
      tl.fromTo("#bub", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.6)", transformOrigin: "${S} 100%" }, 4.05);
      tl.fromTo("#bub .w", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.13 }, 4.3);
      show("#s2", 6.3, { y: 0 }, 0.3);
      tl.fromTo("#rep", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)", transformOrigin: "${E} 100%" }, 6.35);
      tl.to("#chat", { y: -50, opacity: 0, duration: 0.27, ease: out }, 7.7);
      // 3 - the scanner cannot know whose transfer it is
      show("#card", 8.6, { y: 40 }, 0.45);
      tl.to("#crow1", { borderColor: "#6cc4a0", duration: 0.25 }, 9.4);
      tl.fromTo("#teamVal", { opacity: 0, x: ${sgn * -24} }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 9.4);
      tl.fromTo("#unk", { opacity: 1 }, { opacity: 0.15, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 10.0);
      tl.to("#card", { scale: 0.25, y: -240, opacity: 0, duration: 0.28, ease: out, transformOrigin: "${S} 0%" }, 11.3);
      // 4 - the grid: who may do what, with the expected answer in every cell
      show("#pill", 11.85, { scale: 0.6 }, 0.35);
      show("#req", 12.4, { x: ${sgn * -40} });
      tl.fromTo(".gh", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.15 }, 12.8);
      tl.fromTo(".gl", { opacity: 0, x: ${sgn * -20} }, { opacity: 1, x: 0, duration: 0.3, ease: inn, stagger: 0.12 }, 13.0);
      tl.fromTo(".cell", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn, stagger: 0.025 }, 13.3);
      for (let j = 0; j < 4; j++) tl.fromTo([0, 1, 2, 3, 4, 5].map((i) => "#c" + i + "_" + j + " .cd"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.05 }, 14.0 + j * 0.55);
      show("#key", 14.2, { y: 12 });
      hide(["#req", "#key"], 17.1);
      // 5 - the guess: the seeded bug goes on; 24 cells and one route check
      show("#sw", 17.8, { scale: 0.7 }, 0.3);
      tl.to("#knob", { x: ${sgn * 30}, backgroundColor: "#131519", duration: 0.18, ease: "back.out(3)" }, 18.1);
      tl.to("#tog", { backgroundColor: "#f2b84b", duration: 0.18 }, 18.1);
      tl.to("#swOn", { opacity: 1, duration: 0.18 }, 18.1);
      pulse("#sw", 18.15, 1.07, 0.12);
      show("#extra", 18.4);
      tl.fromTo("#qc", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 19.0);
      pulse("#qc", 19.4, 1.2);
      pulse("#qc", 20.4, 1.2);
      // 6 - the weak test passes, and so does almost everything else
      tl.fromTo("#ring", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn }, 21.8);
      hide(U_RING, 21.9, 0.15);
      show("#ringLbl", 22.0, { y: 0 }, 0.3);
      green(WEAK, 22.6);
      show("#gc", 22.6, { scale: 0.5 }, 0.3);
      hide(["#ringLbl", "#ring"], 24.0, 0.18);
      tl.to(U_RING, { opacity: 1, duration: 0.15 }, 24.1);
      const gcn = document.getElementById("gcn"), cv = { v: 1 };
      SWEEP.forEach((s, k) => green(s, 24.2 + k * 0.035));
      tl.to(cv, { v: 22, duration: 0.035 * (SWEEP.length), ease: "none", onUpdate: () => { gcn.textContent = Math.min(22, Math.floor(cv.v + 1.0001)); } }, 24.2);
      tl.to(FAILS, { scale: 1.07, borderColor: "#f2b84b", duration: 0.35, yoyo: true, repeat: 1, ease: "sine.inOut" }, 25.0);
      tl.to("#extra", { borderColor: "#6cc4a0", backgroundColor: "#1d2f2a", duration: 0.15 }, 25.0);
      tl.fromTo("#extra .mk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, 25.0);
      tl.to(cv, { v: 23, duration: 0.05, ease: "none", onUpdate: () => { gcn.textContent = cv.v > 22.5 ? 23 : 22; } }, 25.0);
      pulse("#gc", 25.05, 1.15, 0.15);
      // 7 - the reveal: only the two cross-customer reads fail
      red(FAILS[0], 26.2);
      red(FAILS[1], 26.7);
      tl.to("#qc", { scaleX: 0, opacity: 0, duration: 0.12, ease: out }, 26.9);
      tl.fromTo("#rc", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.16, ease: inn }, 27.02);
      tl.to(GREENS, { opacity: 0.4, duration: 0.3 }, 27.2);
      hide(U1, 27.5, 0.12);
      show("#call1", 27.6, { y: 0 }, 0.3);
      hide(U2, 28.1, 0.12);
      show("#call2", 28.2, { y: 0 }, 0.3);
      show("#legend", 28.4, { y: 0 }, 0.3);
      tl.set("#result", { opacity: 1 }, 28.8);
      tl.fromTo("#resMono", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.6, ease: "none" }, 28.8);
      ${c.resultCap ? `tl.to("#resCap", { opacity: 1, duration: 0.3 }, 29.4);` : ""}
      hide(["#call1", "#call2", "#legend"], 30.5, 0.2);
      tl.to([...U1, ...U2], { opacity: 1, duration: 0.2 }, 30.7);
      // 8 - the sting: both green results were true
      tl.to(GREENS, { opacity: 1, duration: 0.3 }, 30.85);
      tl.fromTo("#ring", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn, immediateRender: false }, 31.1);
      pulse("#chipA", 31.6, 1.12);
      show("#still", 31.8, { y: -10 }, 0.3);
      pulse(FAILS, 32.3, 1.08);
      tl.to("#pair", { opacity: 1, duration: 0.4 }, 32.35);
      show("#leads", 32.7, { y: 0 });
      hide(["#leads", "#ring", "#still", "#pill"], 34.72);
      // 9 - the rule behind it: Alice and Bob, two users
      tl.to(["#gh2", "#gh3"], { color: "${v.color}", scale: 1.1, duration: 0.3, ease: "back.out(2)" }, 35.6);
      tl.fromTo("#bracket", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 35.6);
      tl.to([...SIDE, "#gh0", "#gh1"], { opacity: 0.5, duration: 0.3 }, 35.7);
      tl.to("#grid", { scale: 0.5, x: ${sgn * -150}, y: -80, opacity: 0, duration: 0.28, ease: out, transformOrigin: "${S} 0%" }, 38.3);
      hide(["#sw", "#extra", "#gc", "#rc", "#result"], 38.3);
      // 10 - the final frame: the whole lesson on one screen, then still
      tl.fromTo(".mh", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 38.85);
      tl.fromTo(".mc", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn, stagger: 0.012 }, 38.9);
      hide("#chipA", 39.0, 0.2);
      show("#rr1", 39.2, { y: -30 }, 0.3);
      tl.fromTo("#mplus", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 39.3);
      tl.to("#mpair", { opacity: 1, duration: 0.3 }, 39.4);
      tl.to("#mcap", { opacity: 1, duration: 0.3 }, 39.4);
      show("#rr2", 39.5, { y: -30 }, 0.3);
      show("#rr3", 39.8, { y: -30 }, 0.3);
      show("#f2", 39.9, { y: 24 }, 0.3);
      ["#rp1", "#rp2", "#rp3"].forEach((s, i) => show(s, 40.0 + i * 0.3, { scale: 0.7 }, 0.25));
      show("#f3", 40.6, { y: 24 }, 0.3);
      show("#f4", 40.9, { y: 0 }, 0.3);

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
  // Caption files have no <bdi>: in Arabic, isolate the English result line and "+1" left to right (U+2066 ... U+2069).
  const ltr = (s) => (lang === "ar" ? `\u2066${s}\u2069` : s);
  const result = `${ltr(`${v.failed}, ${v.passed}`)}${c.resultCap ? ` (${c.resultCap})` : ""}`;
  const extra = {
    h3: (t) => `${t}\n${v.cardId}\n${c.teamLabel} ${c.teamVal} · ${c.scanLabel} ${c.unknown}`,
    h4: (t) => `${t}\n${c.pill}\n${c.req}`,
    h5: (t) => `${t}\n${c.switchLabel}: ${c.switchOn} · ${c.extra.replace(/\+\d+/, ltr)}`,
    h6: (t) => `${t}\n${c.ringLabel} ${TICK}`,
    h7: (t) => `${t}\n${c.call1} ${CROSS} · ${c.call2} ${CROSS} (${c.expected})\n${result}`,
    h8: (t) => `${t}\n${c.chipA} ${TICK} · ${c.stillTrue}\n${c.leads}`,
    h9: (t) => t,
  };
  const cues = [
    [0.1, 3.7, `${c.caption}\n${c.tile} ${TICK}\n${c.hook}`],
    [4.0, 7.9, `${c.sender}: ${c.question}\n${c.replySender}: ${c.reply}`],
  ];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      cues.push([a + 0.05, 43.0, `${c[k]}\n${c.res1} ${TICK} · ${c.res2} ${TICK}\n${c.res3} ${result} ${CROSS}`]);
      cues.push([43.1, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the green "no findings" tile with the red hook line under it.
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.8, 8, 11.6, 17.4, 21.6, 25.8, 30.8, 35, 38.6, 41.2, 47.8];
