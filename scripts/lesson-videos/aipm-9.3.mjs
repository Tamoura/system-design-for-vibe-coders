// Lesson video: AI Product Management 9.3, "Every decision needs exactly one accountable person."
// Copy lives in videos/lessons/aipm-9.3.json.
import { W, H, esc, rgb, isoNum } from "./kit.mjs";

const D = 50.0;
// Headline beats: [key, start, end]. h1 is on screen from frame 0; beats 3 to 5 have no headline (the
// speech cards carry the text); beat 8 (diagnosis) and beat 11 (sting) use their own larger blocks;
// h12 is the final frame's rule and stays to the end.
const HEADS = [
  ["h1", 0, 3.9], ["h2", 3.95, 7.5], ["h6", 18.6, 21.5], ["h7", 21.8, 26.0], ["h8", 26.05, 29.0],
  ["h9a", 29.2, 31.4], ["h9b", 31.45, 34.0], ["h10", 34.2, 38.5], ["h12", 42.0, null],
];
const TICK = "✓";
// The triangle (three people round an empty seat) lives in one wrapper; these are its top edges.
const TY = 450, TY9 = 360, TY10 = 455;
// Triangle-local geometry (English; Arabic mirrors x): chip centres, the seat, chip size.
const CW = 290, CH = 110, FW = { en: 340, ar: 400 }, LOW = 1152, SEAT = { x: 540, y: 262, r: 88 }, LAYLA_TOP = 440;
// Register card and its Accountable cell (screen coordinates), and the two compact rows.
const REG = { top: 644, h: 490 }, CELL = { left: 112, top: 916, w: 856, h: 184 };
const ROWS_TOP = 770, ROW_H = 170, R2_MID = ROWS_TOP + ROW_H + 20 + 16 + ROW_H / 2;
// Word indexes of "structure" and "talent" in the diagnosis headline.
const DIAG = { en: [1, 5], ar: [1, 4] };
const FINAL_TOP = { en: 352, ar: 312 };
const ROWS_UP = 40; // the rows rise this far in beat 11, under the sting

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => s.replace(/\[\[|\]\]/g, "");
// Headline words (whole words only). [[...]] and numbers take the accent colour.
const hw = (s) => s.split(/(\[\[.*?\]\])/).filter(Boolean).flatMap((part) => {
  const mark = part.startsWith("[[");
  return (mark ? part.slice(2, -2) : part).trim().split(/\s+/).filter(Boolean).map((w) => {
    const num = /\d/.test(w);
    return `<span class="w${mark || num ? " num" : ""}">${num ? isoNum(esc(w)) : esc(w)}</span>`;
  });
}).join(" ");
const quad = (p0, p1, p2, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
});

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const T = (s) => (rtl ? ltrIso(s) : esc(s));
  const mx = (x) => (rtl ? W - x : x);
  const dir = rtl ? -1 : 1;
  const heads = HEADS.map(([k]) => `<h2 class="head${k === "h6" || k === "h7" ? " low" : ""}${k === "h8" ? " big" : ""}" id="${k}">${hw(c[k])}</h2>`).join("\n        ");
  const question = esc(c.question).replace(/\[\[(.*?)\]\]/, `<span class="ul">$1</span>`);

  // The triangle: chip centres and the three arrows (local coordinates, mirrored in Arabic).
  const cx = { dana: mx(217), khalid: mx(863), layla: 540 };
  const chip = (id, who, x, top) => `<div class="pc" id="${id}" style="left:${x - CW / 2}px; top:${top}px"><span class="cn">${esc(who[0])}</span><span class="cr" id="${id}R">${esc(who[1])}</span></div>`;
  const A1 = [[372, 50], [540, 16], [708, 50]].map(([x, y]) => [mx(x), y]);
  const A2 = [[880, 122], [905, 410], [697, 495]].map(([x, y]) => [mx(x), y]);
  const A3 = [[540, LAYLA_TOP - 8], [540, SEAT.y + SEAT.r + 12]];
  const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI).toFixed(1);
  const head = (id, from, to) => `<polygon class="arh" id="${id}" points="-4,-13 20,0 -4,13" transform="translate(${to[0]} ${to[1]}) rotate(${ang(from, to)})" />`;
  // The travelling dot: Dana, Khalid, Layla, the empty seat.
  const route = [[cx.dana, 55], ...quad(A1[0], A1[1], A1[2], 8), [cx.khalid, 55], ...quad(A2[0], A2[1], A2[2], 10), [540, LAYLA_TOP + 55], A3[0], A3[1], [540, SEAT.y + SEAT.r]];
  const LAP = 1.05;
  const segLen = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
  const total = segLen.reduce((a, b) => a + b, 0);
  const KF = route.slice(1).map((p, i) => ({ x: +p[0].toFixed(1), y: +p[1].toFixed(1), duration: +(LAP * segLen[i] / total).toFixed(4), ease: "none" }));
  // Faisal's dotted line toward the seat: it reaches about halfway, then retracts.
  // It leaves his chip through the gap between week boxes 1 and 2, so no digit is covered.
  const FX = 337, FPTS = [[FX, 1140], [FX, 1108], [FX, 1076], [FX, 1044], [FX, 1012], [FX + 24, 979], [FX + 48, 946]];
  const fdots = FPTS.map(([x, y], i) => `<circle class="fd" id="fd${i}" cx="${mx(x)}" cy="${y}" r="8" />`).join("");
  const weeks = [1, 2, 3, 4, 5, 6].map((n) => `<div class="wb" id="wb${n}"><bdi dir="ltr">${n}</bdi><i class="mb" id="mb${n}"></i></div>`).join("");
  const prow = (w, last) => `<div class="prow"><i class="pbar" style="width:${w}%"></i>${last ? `<i class="pbox" id="pbox"></i>` : `<i class="ptick">${TICK}</i>`}</div>`;
  // Final frame, "before" picture: three unlabelled dots, two bent arrows, one into a dashed empty circle.
  const m4 = (x) => (rtl ? 400 - x : x);
  const mini = (() => {
    const a1 = [[94, 34], [200, 8], [300, 34]].map(([x, y]) => [m4(x), y]);
    const a2 = [[340, 64], [352, 160], [232, 184]].map(([x, y]) => [m4(x), y]);
    const hd = (from, to) => `<polygon points="-3,-9 14,0 -3,9" fill="#ff6b5e" transform="translate(${to[0]} ${to[1]}) rotate(${ang(from, to)})" />`;
    return `<svg class="mini" viewBox="0 0 400 216" aria-hidden="true">
              <g fill="none" stroke="#ff6b5e" stroke-width="5" stroke-linecap="round">
                <path d="M ${a1[0]} Q ${a1[1]} ${a1[2]}" /><path d="M ${a2[0]} Q ${a2[1]} ${a2[2]}" /><path d="M 200 162 L 200 142" />
                <circle cx="200" cy="96" r="32" stroke-dasharray="9 9" />
              </g>
              ${hd(a1[1], a1[2])}${hd(a2[1], a2[2])}${hd([200, 162], [200, 138])}
              <g fill="#c9ccd2"><circle cx="${m4(64)}" cy="40" r="20" /><circle cx="${m4(336)}" cy="40" r="20" /><circle cx="200" cy="190" r="20" /></g>
            </svg>`;
  })();
  // Two items on the first line, the third on its own line, so no line ends in a separator.
  const nb = (i) => `<span class="nb">${T(c.before[i])}</span>`;
  const beforeCap = `${nb(0)} <span class="sep">·</span> ${nb(1)}<br>${nb(2)}`;
  // English: the owner's title stays on one line under "Accountable:".
  const afterCell = rtl ? esc(c.afterCell) : esc(c.afterCell).replace(/: (.+)$/, ': <span class="nb">$1</span>');
  const acell = (id, val, cls) => `<div class="acell ${cls}" id="${id}"><span class="ah">${esc(c.accShort)}</span><span class="av">${esc(val)}</span></div>`;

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
      .head.low { top: 246px; }
      .head.big { top: 236px; text-align: center; font-size: ${rtl ? 70 : 74}px; }
      #h1, #h1 .w { opacity: 1; }
      #h1 .num { color: var(--warn); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      .mono { font-family: ${rtl ? font : `"JetBrains Mono", monospace`}; }

      /* 1 - the product card and the week tile, readable at frame 0 */
      #sub1 { left: 72px; right: 72px; top: ${rtl ? 296 : 350}px; font-size: ${rtl ? 46 : 48}px; line-height: 1.3; font-weight: 600; color: var(--ink); }
      #prod { position: absolute; ${S}: 72px; top: 520px; width: 548px; height: 600px; border-radius: 28px; background: var(--panel); border: 5px solid var(--c); padding: 36px 36px 30px; display: flex; flex-direction: column; gap: 26px; transform-origin: 50% 50%; }
      .pcapn { font-size: ${rtl ? 34 : 36}px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 600; color: var(--muted); text-wrap: balance; min-height: 100px; }
      .prow { display: flex; align-items: center; justify-content: space-between; gap: 20px; height: 62px; }
      .pbar { display: block; height: 20px; border-radius: 10px; background: #3a3f49; }
      .ptick { flex: none; width: 54px; height: 54px; border-radius: 12px; background: rgba(var(--c-rgb), 0.85); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-style: normal; font-size: 36px; line-height: 1; font-weight: 800; }
      .pbox { flex: none; display: block; width: 54px; height: 54px; border-radius: 12px; border: 5px dashed #8a909b; }
      #wk { position: absolute; ${E}: 72px; top: 520px; width: 360px; height: 600px; border-radius: 28px; background: #20242b; border: 5px solid var(--warn); overflow: hidden; display: flex; flex-direction: column; transform-origin: 50% 50%; }
      #wkTop { flex: none; height: 132px; background: var(--warn); color: #131519; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 60 : 64}px; font-weight: ${rtl ? 600 : 800}; ${rtl ? "padding-bottom: 12px;" : ""} }
      #wkNum { flex: 1; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 340px; line-height: 1; font-weight: 800; color: var(--warn); direction: ltr; }

      /* person chips */
      .pc { position: absolute; width: ${CW}px; height: ${CH}px; border-radius: 26px; background: var(--panel); border: 4px solid #6a707b; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; ${rtl ? "padding-bottom: 8px;" : ""} }
      .cn { font-size: ${rtl ? 40 : 42}px; line-height: ${rtl ? 1.3 : 1.15}; font-weight: 800; }
      .cr { font-size: 30px; line-height: ${rtl ? 1.4 : 1.3}; font-weight: 600; color: var(--muted); }
      #faisal1 { left: ${(W - FW[lang]) / 2}px; top: 296px; width: ${FW[lang]}px; }
      #faisal1 .cr, #faisal2 .cr { opacity: 1; }
      #faisal2 { ${S}: 72px; top: ${LOW}px; width: ${FW[lang]}px; border-style: dashed; }

      /* 2 - the one question */
      #qcard { left: 72px; right: 72px; top: ${rtl ? 470 : 446}px; padding: ${rtl ? "30px 48px 50px" : "44px 48px 52px"}; border-radius: 30px; background: var(--panel); border: 4px solid #4a505b; font-size: ${rtl ? 112 : 108}px; line-height: ${rtl ? 1.45 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .ul { text-decoration: underline; text-decoration-color: var(--c); text-decoration-thickness: 9px; text-underline-offset: ${rtl ? 22 : 14}px; }
      #slider { left: 132px; right: 132px; top: ${rtl ? 1040 : 1100}px; height: 12px; border-radius: 6px; background: #3a3f49; }
      #knob { position: absolute; left: 50%; top: -44px; margin-left: -50px; width: 100px; height: 100px; border-radius: 50%; background: #131519; border: 6px solid var(--c); color: var(--c); display: flex; align-items: center; justify-content: center; font-size: 60px; line-height: 1; font-weight: 800; ${rtl ? "padding-bottom: 10px;" : ""} }
      #strip { ${S}: 72px; top: 168px; padding: ${rtl ? "0 20px 8px" : "6px 20px"}; border-radius: 14px; border: 2px solid rgba(var(--c-rgb), 0.55); background: rgba(var(--c-rgb), 0.1); font-size: 32px; line-height: 1.35; font-weight: 600; white-space: nowrap; }

      /* 3 to 8 - three people round an empty seat */
      #tri { position: absolute; left: 0; top: 0; width: ${W}px; height: 560px; transform-origin: 50% 0; }
      #triSvg { position: absolute; left: 0; top: 0; width: ${W}px; height: 560px; overflow: visible; }
      .arw { fill: none; stroke: #9aa0aa; stroke-width: 6; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; }
      .arh { fill: #9aa0aa; opacity: 0; }
      #dot { fill: #ffffff; opacity: 0; filter: drop-shadow(0 0 10px rgba(255,255,255,0.9)); }
      #seat { position: absolute; left: ${SEAT.x - SEAT.r}px; top: ${SEAT.y - SEAT.r}px; width: ${SEAT.r * 2}px; height: ${SEAT.r * 2}px; border-radius: 50%; border: 5px dashed #9aa0aa; background: rgba(19,21,25,0.6); opacity: 0; }
      #seatQ, #seatL { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; ${rtl ? "padding-bottom: 10px;" : ""} }
      #seatQ { font-size: 92px; line-height: 1; font-weight: 800; color: var(--muted); }
      #seatL { font-size: ${rtl ? 31 : 30}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 600; color: var(--muted); opacity: 0; }
      .say { position: absolute; opacity: 0; background: #23272f; border: 3px solid #6a707b; border-radius: 24px; padding: ${rtl ? "12px 28px 22px" : "20px 28px 22px"}; font-size: ${rtl ? 42 : 44}px; line-height: ${rtl ? 1.5 : 1.28}; font-weight: 600; text-wrap: balance; }
      .say::after { content: ""; position: absolute; width: 26px; height: 26px; background: #23272f; transform: rotate(45deg); }
      #sayD { ${S}: 72px; width: max-content; max-width: 700px; min-width: 300px; bottom: ${H - (TY - 28)}px; transform-origin: ${rtl ? "calc(100% - 145px)" : "145px"} 100%; }
      #sayD::after { ${S}: 132px; bottom: -16px; border-right: 3px solid #6a707b; border-bottom: 3px solid #6a707b; }
      #sayK { ${E}: 72px; width: max-content; max-width: 600px; min-width: 300px; bottom: ${H - (TY - 28)}px; transform-origin: ${rtl ? "145px" : "calc(100% - 145px)"} 100%; }
      #sayK::after { ${E}: 132px; bottom: -16px; border-right: 3px solid #6a707b; border-bottom: 3px solid #6a707b; }
      #sayL { left: 72px; right: 72px; top: ${TY + LAYLA_TOP + CH + 28}px; transform-origin: 50% 0; font-size: ${rtl ? 42 : 42}px; }
      #sayL::after { left: calc(50% - 13px); top: -16px; border-left: 3px solid #6a707b; border-top: 3px solid #6a707b; }
      #sl2 { opacity: 0; color: var(--c); }
      /* 6 and 7 - six weeks, and the meetings */
      #weeks { left: 72px; right: 72px; top: 1024px; height: 104px; display: flex; align-items: stretch; gap: 12px; }
      #weekCap { flex: none; width: 124px; display: flex; align-items: center; padding-inline-end: 12px; font-size: ${rtl ? 36 : 36}px; font-weight: 600; color: var(--muted); ${rtl ? "padding-bottom: 8px;" : ""} }
      .wb { position: relative; flex: 1; border-radius: 16px; background: var(--panel); border: 3px solid #4a505b; display: flex; align-items: flex-start; justify-content: center; padding-top: 8px; font-family: "Inter", sans-serif; font-size: 48px; line-height: 1.2; font-weight: 800; color: var(--muted); }
      .mb { position: absolute; left: 18%; right: 18%; bottom: 14px; height: 14px; border-radius: 7px; background: #4a505b; opacity: 0; display: block; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #sub7 { ${S}: ${72 + FW[lang] + 28}px; ${E}: 72px; top: ${LOW}px; height: ${CH}px; display: flex; align-items: center; font-size: ${rtl ? 38 : 40}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; color: var(--muted); text-wrap: balance; }
      #ov { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; z-index: 5; pointer-events: none; }
      .fd { fill: #ece9e3; stroke: #131519; stroke-width: 4; opacity: 0; }
      /* 8 - the diagnosis */
      #diagCap { left: 72px; right: 72px; top: 176px; text-align: center; font-size: 34px; line-height: 1.35; font-weight: 600; color: var(--muted); }

      /* 9 - the register card and its one empty cell */
      #reg { left: 72px; right: 72px; top: ${REG.top}px; height: ${REG.h}px; border-radius: 28px; background: var(--panel); box-shadow: inset 0 0 0 3px #4a505b; transform-origin: 50% 100%; }
      #regCap { position: absolute; ${S}: 40px; top: ${rtl ? 22 : 30}px; font-size: 32px; line-height: 1.35; font-weight: 600; color: var(--muted); }
      #rdec { position: absolute; ${S}: 40px; top: ${rtl ? 70 : 90}px; font-size: ${rtl ? 64 : 70}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      #rhead { position: absolute; ${S}: 40px; top: ${rtl ? 196 : 208}px; font-size: 36px; line-height: 1.35; font-weight: 600; color: var(--c); }
      #rcell { position: absolute; left: 40px; right: 40px; top: ${CELL.top - REG.top}px; height: ${CELL.h}px; border-radius: 24px; border: 4px dashed #5a606b; background: #15171c; display: flex; align-items: center; justify-content: center; }
      #rval { font-size: ${rtl ? 62 : 76}px; line-height: ${rtl ? 1.4 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; color: var(--c); text-align: center; max-width: 820px; white-space: nowrap; opacity: 0; ${rtl ? "padding-bottom: 14px;" : ""} }
      #rbadge { position: absolute; ${E}: -26px; top: -34px; width: 84px; height: 84px; border-radius: 50%; background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 52px; line-height: 1; font-weight: 800; opacity: 0; box-shadow: 0 0 0 6px #1b1e24; }
      #fly { position: absolute; left: 0; top: 0; width: 88px; height: 88px; border-radius: 44px; border: 4px dashed var(--bad); opacity: 0; }

      /* 10 and 11 - two rows: governance sets limits, the product owner decides within them */
      #rows { position: absolute; left: 72px; right: 72px; top: ${ROWS_TOP}px; }
      .row { height: ${ROW_H}px; display: flex; align-items: center; gap: 22px; padding: 0 24px; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; opacity: 0; }
      .rname { font-size: ${rtl ? 38 : 40}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 600; text-wrap: balance; ${rtl ? "padding-bottom: 8px;" : ""} }
      #r1 .rname { flex: 1; }
      #r2 .rname { flex: none; font-weight: 800; }
      .acell { flex: none; width: ${rtl ? 340 : 300}px; min-height: 126px; border-radius: 18px; border: 3px solid #6a707b; background: #15171c; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: ${rtl ? "2px 12px 12px" : "8px 12px 10px"}; text-align: center; }
      .ah { font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .av { font-size: ${rtl ? 40 : 46}px; line-height: ${rtl ? 1.35 : 1.15}; font-weight: 800; }
      .acell.own { background: var(--c); border-color: var(--c); color: #131519; }
      .acell.own .ah { color: #2a2440; }
      ${rtl ? ".acell.own { width: 420px; }" : ""}
      .acell.own .av { ${rtl ? "font-size: 38px; line-height: 1.35; font-weight: 800;" : ""} text-wrap: balance; }
      #brk { position: relative; margin-top: 20px; padding: 16px; }
      .bl { position: absolute; background: var(--c); display: block; border-radius: 3px; }
      #bl1 { ${S}: 0; top: -20px; bottom: 0; width: 5px; transform-origin: 50% 0; }
      #bl2 { left: 0; right: 0; bottom: 0; height: 5px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #bl3 { ${E}: 0; top: -20px; bottom: 0; width: 5px; transform-origin: 50% 100%; }
      #r2a { position: relative; flex: 1; height: 8px; color: var(--bad); margin-inline-end: 22px; }
      #r2line { position: absolute; inset: 0; background: currentColor; border-radius: 4px; display: block; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #r2head { position: absolute; ${E}: -22px; top: -13px; width: 0; height: 0; border-top: 17px solid transparent; border-bottom: 17px solid transparent; border-${S}: 28px solid currentColor; display: block; opacity: 0; }
      #sting { position: absolute; left: 72px; right: 72px; top: 190px; }
      #st1 { font-size: ${rtl ? 88 : 86}px; line-height: ${rtl ? 1.6 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; opacity: 0; }
      #st2 { font-size: ${rtl ? 62 : 60}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; color: var(--c); margin-top: ${rtl ? 14 : 30}px; text-wrap: balance; opacity: 0; }

      /* 12 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${FINAL_TOP[lang]}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 24 : 20}px; }
      #h12 { ${rtl ? "font-size: 70px;" : ""} }
      #fp, #frem, #fq, #fm { opacity: 0; }
      #fp { display: flex; align-items: stretch; }
      .pan { flex: 1 1 0; min-width: 0; border-radius: 22px; border: 4px solid var(--bad); background: #15171c; padding: ${rtl ? "18px 14px 18px" : "18px 14px 16px"}; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 12px; }
      .pan.pa { border-color: var(--c); background: rgba(var(--c-rgb), 0.07); }
      .mini { display: block; width: 100%; height: ${rtl ? 290 : 222}px; }
      .pcap { font-size: ${rtl ? 34 : 31}px; line-height: 1.35; font-weight: 600; color: var(--ink); text-align: center; }
      .nb { white-space: nowrap; } .sep { color: var(--muted); }
      .pdec { font-size: ${rtl ? 46 : 42}px; line-height: 1.3; font-weight: 800; }
      .pcell { position: relative; align-self: stretch; margin: 0 6px; border-radius: 16px; background: var(--c); color: #131519; padding: ${rtl ? "6px 14px 14px" : "16px 14px"}; font-size: ${rtl ? 37 : 34}px; line-height: ${rtl ? 1.5 : 1.25}; font-weight: ${rtl ? 600 : 800}; text-align: center; text-wrap: balance; }
      .pbadge { position: absolute; ${E}: -16px; top: -24px; width: 52px; height: 52px; border-radius: 50%; background: #131519; border: 4px solid var(--c); color: var(--c); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 30px; line-height: 1; font-weight: 800; }
      #parr { flex: none; width: 60px; display: flex; align-items: center; justify-content: center; }
      #parr i { display: block; width: 26px; height: 6px; background: var(--c); border-radius: 3px; }
      #parr b { display: block; width: 0; height: 0; border-top: 13px solid transparent; border-bottom: 13px solid transparent; border-${S}: 20px solid var(--c); }
      .rem { border-radius: 16px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 10px solid var(--c); padding: ${rtl ? "14px 24px 24px" : "16px 22px 18px"}; font-size: ${rtl ? 42 : 38}px; line-height: ${rtl ? 1.45 : 1.25}; font-weight: 600; text-wrap: balance; }
      .ask { text-align: center; padding: ${rtl ? "14px 20px 24px" : "14px 20px 16px"}; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 46 : 40}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 10 : 8}px; padding-top: ${rtl ? 2 : 4}px; }
      .chip { padding: ${rtl ? "2px 24px 8px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.35; text-align: center; color: var(--muted); }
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
        <div class="abs" id="sub1">${esc(c.sub1)}</div>
        <div class="abs" id="diagCap">${esc(c.diagCap)}</div>

        <div id="prod">
          <div class="pcapn">${esc(c.prodCap)}</div>
          ${prow(82)}${prow(64)}${prow(74)}${prow(56)}${prow(68, true)}
        </div>
        <div id="wk"><div id="wkTop">${esc(c.weekWord)}</div><div id="wkNum">${esc(c.weekNum)}</div></div>

        <div class="pc" id="faisal1"><span class="cn">${esc(c.faisal[0])}</span><span class="cr">${esc(c.faisal[1])}</span></div>
        <div class="abs" id="qcard">${question}</div>
        <div class="abs" id="slider"><div id="knob">${esc(c.qmark)}</div></div>
        <div class="abs" id="strip">${esc(c.strip)}</div>

        <svg id="ov" viewBox="0 0 ${W} ${H}" aria-hidden="true">${fdots}</svg>
        <div id="tri">
          <svg id="triSvg" viewBox="0 0 ${W} 560" aria-hidden="true">
            <path class="arw" id="a1" pathLength="1" d="M ${A1[0]} Q ${A1[1]} ${A1[2]}" />
            <path class="arw" id="a2" pathLength="1" d="M ${A2[0]} Q ${A2[1]} ${A2[2]}" />
            <path class="arw" id="a3" pathLength="1" d="M ${A3[0]} L ${A3[1]}" />
            ${head("ah1", A1[1], A1[2])}
            ${head("ah2", A2[1], A2[2])}
            ${head("ah3", A3[0], A3[1])}
            <circle id="dot" cx="0" cy="0" r="14" />
          </svg>
          <div id="seat"><span id="seatQ">${esc(c.qmark)}</span><span id="seatL"><span>${esc(c.seatLabel[0])}</span><span>${esc(c.seatLabel[1])}</span></span></div>
          ${chip("dana", c.dana, cx.dana, 0)}
          ${chip("khalid", c.khalid, cx.khalid, 0)}
          ${chip("layla", c.layla, cx.layla, LAYLA_TOP)}
        </div>
        <div class="say" id="sayD">${esc(c.sayDana)}</div>
        <div class="say" id="sayK">${esc(c.sayKhalid)}</div>
        <div class="say" id="sayL"><div id="sl1">${esc(c.sayLayla1)}</div><div id="sl2">${esc(c.sayLayla2)}</div></div>

        <div class="abs" id="weeks"><div id="weekCap">${esc(c.weekCap)}</div>${weeks}</div>
        <div class="pc" id="faisal2"><span class="cn">${esc(c.faisal[0])}</span><span class="cr">${esc(c.faisal[1])}</span></div>
        <div class="abs" id="sub7">${esc(c.sub7)}</div>

        <div class="abs" id="reg">
          <div class="mono" id="regCap">${esc(c.regCap)}</div>
          <div id="rdec">${esc(c.decision)}</div>
          <div id="rhead">${T(c.accHead)}</div>
          <div id="rcell"><div id="rval">${esc(c.owner)}</div><span id="rbadge">1</span></div>
        </div>
        <div id="fly"></div>

        <div id="rows">
          <div class="row" id="r1"><span class="rname">${esc(c.riskRow)}</span>${acell("c1", c.riskOwner, "")}</div>
          <div id="brk">
            <i class="bl" id="bl1"></i><i class="bl" id="bl2"></i><i class="bl" id="bl3"></i>
            <div class="row" id="r2"><span class="rname" id="r2n">${esc(c.decision)}</span><span id="r2a"><i id="r2line"></i><i id="r2head"></i></span>${acell("c2", c.ownerShort, "own")}</div>
          </div>
        </div>
        <div id="sting"><div id="st1">${esc(c.st1)}</div><div id="st2">${esc(c.st2)}</div></div>

        <div id="final">
          <div id="fp">
            <div class="pan pb">${mini}
              <div class="pcap">${beforeCap}</div>
            </div>
            <div id="parr"><i></i><b></b></div>
            <div class="pan pa">
              <div class="pdec">${esc(c.decision)}</div>
              <div class="pcell">${afterCell}<span class="pbadge">1</span></div>
              <div class="pcap">${T(c.afterCap)}</div>
            </div>
          </div>
          <div class="rem" id="frem">${esc(c.remedy)}</div>
          <div class="ask" id="fq">${esc(c.ask)}</div>
          <div class="meta" id="fm">
            <span class="chip">${T(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, KF = ${JSON.stringify(KF)};
      const C = "${v.color}", BAD = "#ff6b5e", WARN = "#f2b84b", INK = "#ece9e3", GREY = "#9aa0aa";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in", io = "power2.inOut";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t) => tl.fromTo(sel, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)" }, t);
      const draw = (path, hd, t, dur = 0.4) => {
        tl.set(path, { opacity: 1 }, t);
        tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease: io }, t);
        tl.to(hd, { opacity: 1, duration: 0.12 }, t + dur - 0.08);
      };
      // The background drifts until the final frame is built (43.5 s), then only the rail moves.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: 43.5, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: 43.5, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      tl.set("#tri", { y: ${TY} }, 0);

      for (const [k, a, b] of HEADS) {
        if (k !== "h1") {
          tl.set("#" + k, { opacity: 1 }, a);
          tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: k === "h8" ? 0.22 : 0.06 }, a + 0.05);
        }
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook is readable at frame 0; the week tile shakes at 0.5 s and the card turns amber.
      tl.fromTo("#prod", { opacity: 1, scale: 1 }, { opacity: 1, scale: 1, duration: 0.01 }, 0);
      tl.fromTo("#wk", { opacity: 1, scale: 1, x: 0 }, { opacity: 1, scale: 1, x: 0, duration: 0.01 }, 0);
      tl.to("#wk", { x: 9, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.5);
      tl.to("#prod", { borderColor: WARN, duration: 0.35 }, 0.5);
      tl.to("#pbox", { borderColor: WARN, duration: 0.35 }, 0.5);
      show("#sub1", 1.6, { y: 24 }, 0.4);

      // 2 - Faisal and the one question; the marker never settles.
      tl.to(["#prod", "#wk"], { opacity: 0, scale: 0.7, duration: 0.3, ease: out }, 3.6);
      hide("#sub1", 3.6, 0.25);
      pop("#faisal1", 4.0);
      tl.fromTo("#qcard", { opacity: 0, scale: 0.8, x: 0, y: 0 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 4.3);
      show("#slider", 4.8, { y: 20 }, 0.3);
      tl.fromTo("#knob", { x: ${-300 * dir} }, { x: ${300 * dir}, duration: 0.62, ease: "sine.inOut", yoyo: true, repeat: 3 }, 4.8);

      // 3 - pull back: the empty seat; Dana passes the question on to Khalid.
      tl.to("#faisal1", { opacity: 0, y: 70, duration: 0.2, ease: out }, 7.18);
      hide("#slider", 7.18, 0.25);
      tl.to("#qcard", { opacity: 0, scale: 0.3, y: -270, duration: 0.32, ease: out }, 7.18);
      show("#strip", 7.4, { y: 14 }, 0.3);
      pop("#seat", 7.5);
      pop("#dana", 7.6);
      tl.set("#danaR", { opacity: 1 }, 7.6);
      tl.fromTo("#sayD", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.6)" }, 7.85);
      // The other two seats are there from the start as nameless ghosts, so the triangle reads at once.
      tl.set(["#khalid .cn", "#layla .cn"], { opacity: 0 }, 0);
      tl.fromTo(["#khalid", "#layla"], { opacity: 0 }, { opacity: 0.4, duration: 0.4, ease: inn }, 7.7);
      const arrive = (id, t) => {
        tl.to(id, { opacity: 1, duration: 0.3 }, t);
        tl.to(id + " .cn", { opacity: 1, duration: 0.2 }, t);
        tl.fromTo(id, { scale: 0.8 }, { scale: 1, duration: 0.35, ease: "back.out(2.2)", immediateRender: false }, t);
      };
      draw("#a1", "#ah1", 10.0);
      arrive("#khalid", 10.3);

      // 4 - Khalid passes it on to Layla.
      tl.to("#sayD", { opacity: 0, scale: 0.4, duration: 0.25, ease: out }, 10.7);
      tl.to(["#dana", "#a1", "#ah1"], { opacity: 0.6, duration: 0.3 }, 11.05);
      tl.fromTo("#khalidR", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 11.1);
      tl.to("#khalid", { borderColor: INK, duration: 0.25 }, 11.1);
      tl.fromTo("#sayK", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.6)" }, 11.3);
      draw("#a2", "#ah2", 12.9);
      arrive("#layla", 13.2);
      tl.to("#seat", { scale: 1.14, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut" }, 13.3);

      // 5 - Layla: governance reviews the bar; the product owner sets it. The seat stays empty.
      tl.to("#sayK", { opacity: 0, scale: 0.4, duration: 0.25, ease: out }, 13.7);
      tl.to(["#khalid", "#a2", "#ah2"], { opacity: 0.6, duration: 0.3 }, 14.05);
      tl.to("#khalid", { borderColor: "#6a707b", duration: 0.3 }, 14.05);
      tl.fromTo("#laylaR", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 14.1);
      tl.to("#layla", { borderColor: INK, duration: 0.25 }, 14.1);
      tl.fromTo("#sayL", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.6)" }, 14.3);
      tl.fromTo("#sl2", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 15.5);
      draw("#a3", "#ah3", 16.8, 0.3);
      tl.to("#seatQ", { opacity: 0, duration: 0.15 }, 17.15);
      tl.to("#seatL", { opacity: 1, duration: 0.25 }, 17.3);

      // 6 - the loop: the dot goes round twice and finds nobody; six weeks fill on their own clock.
      tl.to("#sayL", { opacity: 0, scale: 0.4, duration: 0.25, ease: out }, 18.2);
      tl.to(["#dana", "#khalid", "#a1", "#ah1", "#a2", "#ah2"], { opacity: 1, duration: 0.3 }, 18.55);
      tl.to("#layla", { borderColor: "#6a707b", duration: 0.3 }, 18.55);
      show("#weeks", 18.7, { y: 20 }, 0.3);
      [18.85, 20.0].forEach((t0) => {
        tl.set("#dot", { x: ${route[0][0]}, y: ${route[0][1]}, opacity: 1 }, t0);
        tl.to("#dot", { keyframes: KF, ease: "none" }, t0);
        tl.to("#dot", { opacity: 0, duration: 0.08 }, t0 + ${LAP});
        tl.to("#seat", { borderColor: BAD, scale: 1.12, duration: 0.13, yoyo: true, repeat: 1, ease: "sine.inOut" }, t0 + ${LAP});
      });
      for (let i = 1; i <= 6; i++) tl.to("#wb" + i, { backgroundColor: WARN, borderColor: WARN, color: "#131519", duration: 0.3, ease: "none" }, 19.0 + (i - 1) * 0.3);

      // 7 - the sting: Faisal booked meetings; nobody had told him he could decide.
      pop("#faisal2", 21.55);
      for (let i = 1; i <= 6; i++) tl.fromTo("#mb" + i, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: inn }, 22.3 + (i - 1) * 0.12);
      show("#sub7", 23.6, { y: 16 }, 0.35);
      for (let i = 0; i < 7; i++) {
        tl.to("#fd" + i, { opacity: 1, duration: 0.1 }, 23.75 + i * 0.08);
        tl.to("#fd" + i, { opacity: 0, duration: 0.1 }, 24.6 + (6 - i) * 0.08);
      }

      // 8 - the diagnosis: structure (arrows and seat turn coral), not talent (people glow white).
      hide(["#strip", "#weeks", "#sub7"], 25.7, 0.25);
      show("#diagCap", 26.05, { y: 12 }, 0.25);
      tl.to([".arw"], { stroke: BAD, strokeWidth: 11, duration: 0.3 }, ${(26.2 + DIAG[lang][0] * 0.22).toFixed(2)});
      tl.to([".arh"], { fill: BAD, duration: 0.3 }, ${(26.2 + DIAG[lang][0] * 0.22).toFixed(2)});
      tl.to("#seat", { borderColor: BAD, borderWidth: 9, duration: 0.3 }, ${(26.2 + DIAG[lang][0] * 0.22).toFixed(2)});
      tl.to("#seatL", { color: BAD, duration: 0.3 }, ${(26.2 + DIAG[lang][0] * 0.22).toFixed(2)});
      tl.to(["#dana", "#khalid", "#layla", "#faisal2"], { borderColor: INK, boxShadow: "0 0 34px rgba(236,233,227,0.5)", duration: 0.35 }, ${(26.2 + DIAG[lang][1] * 0.22).toFixed(2)});

      // 9 - the fix: the empty seat is the empty Accountable cell; one name goes in.
      hide("#diagCap", 28.7, 0.25);
      hide(["#tri .cn", "#tri .cr", "#seatL"], 28.7, 0.25);
      tl.to("#tri", { y: ${TY9}, scale: 0.5, duration: 0.5, ease: io }, 29.0);
      tl.fromTo("#reg", { opacity: 0, y: 70, scaleY: 1 }, { opacity: 1, y: 0, duration: 0.5, ease: inn }, 29.25);
      tl.set("#fly", { opacity: 1, x: 496, y: ${TY9 + SEAT.y / 2 - 44} }, 30.1);
      tl.set("#seat", { opacity: 0 }, 30.1);
      tl.to("#fly", { x: ${CELL.left}, y: ${CELL.top}, width: ${CELL.w}, height: ${CELL.h}, borderRadius: 24, duration: 0.7, ease: io }, 30.1);
      tl.fromTo("#rval", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.55, ease: "bounce.out" }, 32.0);
      tl.set("#fly", { borderStyle: "solid" }, 32.25);
      tl.to("#fly", { borderColor: C, duration: 0.25 }, 32.25);
      tl.fromTo("#rbadge", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 32.5);

      // 10 - two rows: the PM's decision sits inside governance's limits.
      tl.to(["#reg", "#fly", "#faisal2"], { opacity: 0, duration: 0.25, ease: out }, 33.7);
      tl.to("#tri", { y: ${TY10}, opacity: 0.35, duration: 0.4, ease: io }, 34.0);
      tl.to("#tri", { opacity: 1, duration: 0.1 }, 38.4);
      tl.fromTo(".bl", { scaleX: 1, scaleY: 1, opacity: 0 }, { opacity: 0, duration: 0.01 }, 34.0);
      show("#r2", 34.3, { y: -60 }, 0.4);
      show("#r1", 35.3, { y: -40 }, 0.4);
      tl.set(".bl", { opacity: 1 }, 36.2);
      tl.fromTo("#bl1", { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: "none" }, 36.2);
      tl.fromTo("#bl2", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "none" }, 36.55);
      tl.fromTo("#bl3", { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: "none" }, 36.95);

      // 11 - the loop straightens into one arrow that ends at the one owner.
      tl.to(["#r1", "#r2n"], { opacity: 0.5, duration: 0.3 }, 38.5);
      tl.to("#r2", { borderColor: "#2b2f37", duration: 0.3 }, 38.5);
      tl.to("#rows", { y: ${-ROWS_UP}, duration: 0.5, ease: io }, 38.5);
      tl.to("#tri", { y: ${R2_MID - ROWS_UP}, scaleY: 0.02, opacity: 0, duration: 0.55, ease: io }, 38.5);
      tl.to([".arw"], { stroke: C, duration: 0.5 }, 38.5);
      tl.fromTo("#r2line", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: io }, 38.95);
      tl.to("#r2head", { opacity: 1, duration: 0.12 }, 39.4);
      tl.to("#r2a", { color: C, duration: 0.6 }, 39.3);
      show("#st1", 38.5, { y: 30 }, 0.4);
      show("#st2", 39.5, { y: 30 }, 0.4);

      // 12 - the final frame: built by 43.45 s, then still
      hide(["#st1", "#st2", "#r1", "#r2", ".bl"], 41.7, 0.25);
      show("#fp", 42.3, { y: 20 }, 0.3);
      show("#frem", 42.6, { y: 16 }, 0.3);
      show("#fq", 42.9, { y: 16 }, 0.3);
      show("#fm", 43.2, { y: 12 }, 0.25);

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
  const who = (p) => `${p[0]} · ${p[1]}`;
  const cues = [
    [0.0, 1.5, `${plain(c.h1)}\n${c.prodCap} · ${c.weekWord} ${c.weekNum}`],
    [1.6, 3.8, `${plain(c.h1)}\n${c.sub1}`],
    [3.95, 7.4, `${who(c.faisal)}\n${c.h2} ${plain(c.question)}`],
    [7.6, 10.9, `${who(c.dana)}: ${c.sayDana}`],
    [11.1, 13.9, `${who(c.khalid)}: ${c.sayKhalid}`],
    [14.1, 18.4, `${who(c.layla)}: ${c.sayLayla1}\n${c.sayLayla2}`],
    [18.6, 21.4, c.h6],
    [21.8, 23.5, c.h7],
    [23.6, 25.9, `${c.h7}\n${c.sub7}`],
    [26.05, 28.9, `${c.diagCap}: ${c.h8}`],
    [29.2, 31.3, `${c.h9a}\n${c.regCap} · ${c.decision} · ${c.accHead}`],
    [31.45, 33.9, `${c.h9b}\n${c.decision} · ${c.accShort}: ${c.owner}`],
    [34.2, 38.4, `${c.h10}\n${c.riskRow} · ${c.accShort}: ${c.riskOwner}\n${c.decision} · ${c.accShort}: ${c.ownerShort}`],
    [38.5, 41.8, `${c.st1}\n${c.st2}`],
    [42.0, 43.4, `${plain(c.h12)}\n${c.before.join(" · ")}\n${c.decision} · ${c.afterCell} · ${c.afterCap}\n${c.remedy}`],
    [43.5, D - 0.2, `${plain(c.h12)}\n${c.remedy}\n${c.ask}`],
  ];
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run
  // sits in a left-to-right isolate (U+2066 ... U+2069), so digits and glosses read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the headline "Closest to launch. Then stuck for 6 weeks." with "Over one question." and the Week 6 tile.
export const coverAt = 2.8;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.9, 7.5, 11, 14, 18.5, 21.5, 26, 29, 31.4, 34, 38.5, 42.0, 45.5, 50.0];
