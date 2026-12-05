// Lesson video: AI Product Management 7.1, "The evals passed. We launch Thursday."
// Copy lives in videos/lessons/aipm-7.1.json.
import { W, H, esc, rgb, isoNum, iso } from "./kit.mjs";

const D = 49.4;
const STILL = 42.6; // the final frame is fully built here; after it only the progress rail moves
// Headline beats: [key, start, end]. h2 covers both question beats; h11 is the final frame's rule.
const HEADS = [
  ["h2", 4.4, 15], ["h4", 15, 17.8], ["h5", 17.8, 21.4], ["h6", 21.4, 25.2], ["h7", 25.2, 28.2],
  ["h8", 28.2, 31.2], ["h9", 31.2, 36.6], ["h10", 36.6, 39.8], ["h11", 40.1, null],
];
// The checklist board. Positions are measured from the start side (left in English, right in Arabic).
const BOARD = { x: 72, y: 430, w: 936, h: 660 };
const TX = 300, T = 108, PITCH = 120, ROWP = 136;        // tiles start after the label column
const ROWS = [
  { y: 0, codes: ["Q1", "Q2"] },
  { y: ROWP, codes: ["G1", "G2", "G3", "G4"] },
  { y: 2 * ROWP, codes: ["V1", "V2", "V3", "V4"] },
  { y: 3 * ROWP, codes: ["O1", "O2", "O3", "S1", "S2"] }, // operations 3 + a small gap + support 2
  { y: 552, codes: ["R1"] },                              // the rollout plan, under a dashed divider
];
const TILES = ROWS.flatMap((r, ri) => r.codes.map((code, j) => ({
  code, ri, x: j * PITCH + (ri === 3 && j >= 3 ? 20 : 0), y: r.y,
  land: +(18.0 + 0.3 * ri + 0.04 * j + 0.2).toFixed(2),    // beat 5: when the tile has landed
})));
const ROWW = ROWS.map((r, ri) => Math.max(...TILES.filter((t) => t.ri === ri).map((t) => t.x)) + T);
// Beat 8: the dark tiles turn green in reading order (G1 turns amber instead).
const DARK = TILES.filter((t) => t.ri > 0 && t.code !== "G1").map((t, i) => ({ code: t.code, at: +(28.4 + i * 0.05).toFixed(2) }));
// Board placements: [x from the start side, y, scale], relative to its own place.
const THUMB = [BOARD.w - (TX + 608) * 0.2, 46 - BOARD.y, 0.2];   // beat 9: top end corner
const MID = [(BOARD.w - 608) / 2 - TX, -30, 1];                  // beat 10: centred, no labels, raised to clear the stamp
const MINI = [28 - TX * 0.5, 360 - BOARD.y, 0.5];                // final frame: start half
// Timeline (beat 4), from the start side.
const TLN = { x0: 170, x1: 910, y: 908 };

const strip = (s) => s.replace(/\{[gac]:([^}]+)\}/g, "$1");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const KL = { g: "gd", a: "am", c: "num" };
  // Whole words only; an English gloss in parentheses stays one left-to-right unit.
  // {g:..} {a:..} {c:..} mark a word green, amber or course-coloured.
  const hw = (s) => s.match(/\{[gac]:[^}]+\}|\([A-Za-z][^)]*\)|\S+/g).map((w) => {
    const m = w.match(/^\{([gac]):([^}]+)\}$/);
    if (m) return `<span class="w ${KL[m[1]]}">${/\d/.test(m[2]) ? isoNum(esc(m[2])) : esc(m[2])}</span>`;
    if (w[0] === "(" && /[A-Za-z]/.test(w)) return `<span class="w"><bdi dir="ltr" class="lat">${esc(w)}</bdi></span>`;
    const num = /\d/.test(w);
    return `<span class="w${num ? " num" : ""}">${num ? isoNum(esc(w)) : esc(w)}</span>`;
  }).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${k === "h6" ? c[k].split(/(?<=\.)\s+/).map(hw).join("<br>") : hw(c[k])}</h2>`).join("\n        ");
  const lat = (h) => h.replace(/\([A-Za-z][^)]*\)/g, (m) => `<bdi dir="ltr" class="lat">${m}</bdi>`);
  // Running text with marked words.
  const rich = (s) => s.split(/(\{[gac]:[^}]+\})/).map((p) => {
    const m = p.match(/^\{([gac]):([^}]+)\}$/);
    return m ? `<span class="mk-${m[1]}">${iso(m[2])}</span>` : iso(p);
  }).join("");
  const big = (s) => iso(s).replace(/<bdi dir="ltr">/g, `<bdi dir="ltr" class="big">`);
  const plus = esc(c.plus).replace("+3", `<bdi dir="ltr">+3</bdi>`);

  const qrow = (i) => `<div class="qrow" id="qr${i}" style="top: ${392 + i * 210}px">
          <div class="slot"><i class="sb"></i><span class="dots"><i></i><i></i><i></i></span><span class="ds">${esc(c.dash)}</span></div>
          <div class="qq">${rich(c["q" + (i + 1)])}</div>
        </div>`;
  const ticks = [0, 1, 2, 3].map((i) => `<i class="abs tk" style="${S}: ${(TLN.x0 + (i * (TLN.x1 - TLN.x0)) / 3 - 3).toFixed(1)}px"></i>`).join("");
  const labels = ROWS.map((r, i) => `<div class="rl" style="top: ${r.y}px"><span>${esc(c.rows[i])}${i === 1 && c.gloss ? `<small id="gloss"><bdi dir="ltr" class="lat">${esc(c.gloss)}</bdi></small>` : ""}</span></div>`).join("");
  const tiles = TILES.map((t) => `<div class="tile" id="t${t.code}" style="${S}: ${TX + t.x}px; top: ${t.y}px"><b${t.code === "G1" ? " data-layout-allow-overlap" : ""}><bdi dir="ltr">${t.code}</bdi></b><i class="ck"></i></div>`).join("");
  const outlines = [1, 2, 3, 4].map((ri) => `<i class="ro" id="ro${ri}" style="top: ${ROWS[ri].y - 10}px; width: ${TX + ROWW[ri] + 24}px"></i>`).join("");
  const tileOf = (code) => TILES.find((t) => t.code === code);
  const badge = (id, code, dx = 0) => { const t = tileOf(code); return `<span class="qbd" id="${id}" data-layout-allow-overlap style="${S}: ${TX + t.x + T - 30 + dx}px; top: ${t.y - 20}px">${esc(c.qm)}</span>`; };
  const g1 = tileOf("G1");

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
      .gd { color: var(--good); } .am { color: var(--warn); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h11 { text-align: center; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.36 : 1.12}; top: ${rtl ? 208 : 186}px; }
      .abs { position: absolute; opacity: 0; }
      .lat { font-family: "Inter", sans-serif; }
      .mk-c { color: var(--c); }
      .mk-a { display: inline-block; padding: 0 8px; margin: 0 12px; border-radius: 14px; box-shadow: 0 0 0 5px rgba(242,184,75,0); }
      /* a tick drawn in CSS: a filled circle with a rotated corner */
      .ck { --s: 56px; --k: #131519; display: block; position: relative; flex: none; width: var(--s); height: var(--s); border-radius: 50%; background: var(--good); border: 4px solid var(--good); }
      .ck::after { content: ""; position: absolute; left: 50%; top: 44%; width: calc(var(--s) * 0.22); height: calc(var(--s) * 0.42); border: solid var(--k); border-width: 0 calc(var(--s) * 0.11) calc(var(--s) * 0.11) 0; transform: translate(-50%, -50%) rotate(45deg); }
      /* 1 - the hook: Faisal's message, there from the first frame */
      #snd { position: absolute; left: 72px; right: 72px; top: 214px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
      #sndN { display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 48 : 46}px; line-height: 1.25; font-weight: 800; }
      #sndN i { width: 48px; height: 48px; border-radius: 50%; background: rgba(var(--c-rgb), 0.55); display: block; }
      #sndC { font-size: ${rtl ? 33 : 32}px; line-height: 1.35; font-weight: 600; color: var(--muted); }
      #fb { position: absolute; left: 90px; right: 90px; top: 356px; padding: ${rtl ? "34px 46px 44px" : "42px 46px"}; border-radius: 44px; border-end-start-radius: 10px; border: 5px solid var(--good); background: #1c2622; font-size: ${rtl ? 62 : 70}px; line-height: ${rtl ? 1.42 : 1.18}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; transform-origin: ${rtl ? "0" : "100%"} 0; }
      #fbCk { --s: 76px; position: absolute; top: -30px; ${E}: -26px; }
      #hk { position: absolute; left: 72px; right: 72px; top: 680px; text-align: center; color: var(--bad); font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; font-size: ${rtl ? 112 : 108}px; line-height: 200px; opacity: 0; white-space: nowrap; }
      #hk .big { font-family: "Inter", sans-serif; font-size: 196px; letter-spacing: -0.04em; }
      /* 2-3 - four questions, four empty answers */
      #cc { ${E}: 72px; top: 84px; padding: ${rtl ? "5px 18px 9px" : "8px 18px"}; border-radius: 999px; border: 2px solid var(--good); background: #1c2622; display: flex; align-items: center; gap: 12px; font-size: ${rtl ? 31 : 30}px; line-height: 38px; font-weight: 600; white-space: nowrap; z-index: 3; }
      #cc .ck { --s: 32px; border-width: 3px; }
      #ac { ${E}: 72px; top: 292px; padding: ${rtl ? "4px 26px 10px" : "8px 26px"}; border-radius: 999px; border: 4px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0); font-size: ${rtl ? 38 : 36}px; line-height: 48px; font-weight: 800; white-space: nowrap; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      .qrow { position: absolute; left: 72px; right: 72px; height: 196px; display: flex; align-items: center; justify-content: space-between; }
      .slot { position: relative; width: 262px; height: 128px; flex: none; }
      .sb { position: absolute; inset: 0; border: 5px dashed #7d838e; border-radius: 34px; border-end-start-radius: 8px; opacity: 0; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .dots { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 14px; opacity: 0; }
      .dots i { width: 20px; height: 20px; border-radius: 50%; background: var(--muted); display: block; }
      .ds { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 64px; font-weight: 800; color: #7d838e; opacity: 0; }
      .qq { width: 640px; flex: none; padding: ${rtl ? "18px 30px 26px" : "24px 30px"}; border-radius: 34px; border-end-end-radius: 8px; border: 3px solid rgba(var(--c-rgb), 0.7); background: var(--panel); font-size: ${rtl ? 40 : 39}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; text-wrap: balance; opacity: 0; }
      /* 4 - Thursday slides three weeks */
      #tln { ${S}: ${TLN.x0}px; top: ${TLN.y}px; width: ${TLN.x1 - TLN.x0}px; height: 8px; border-radius: 4px; background: #5b616c; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #seg { ${S}: ${TLN.x0}px; top: ${TLN.y}px; width: ${TLN.x1 - TLN.x0}px; height: 8px; border-radius: 4px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .tk { top: ${TLN.y - 22}px; width: 6px; height: 52px; border-radius: 3px; background: #7d838e; display: block; }
      .pin { ${S}: ${TLN.x0 - 42}px; top: ${TLN.y - 126}px; width: 84px; height: 84px; border-radius: 50%; }
      .pin::after { content: ""; position: absolute; left: 50%; top: 100%; width: 6px; height: 26px; margin-left: -3px; background: inherit; }
      #pin { background: var(--good); z-index: 2; }
      #ghost { border: 5px dashed #7d838e; }
      #ghost::after { display: none; }
      #thu { ${S}: ${TLN.x0 - 160}px; top: ${TLN.y + 46}px; width: 320px; text-align: center; font-size: ${rtl ? 50 : 48}px; line-height: 1.3; font-weight: 800; }
      #brkt { ${S}: ${TLN.x0}px; top: ${TLN.y - 196}px; width: ${TLN.x1 - TLN.x0}px; height: 40px; border: 6px solid var(--bad); border-bottom: none; border-radius: 14px 14px 0 0; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #plus { left: 72px; right: 72px; top: ${TLN.y - 370}px; text-align: center; font-size: ${rtl ? 116 : 124}px; line-height: 150px; font-weight: 800; color: var(--bad); letter-spacing: ${rtl ? 0 : "-0.03em"}; }
      #plus bdi { font-family: "Inter", sans-serif; }
      /* 5-8 - the checklist board */
      #board { position: absolute; ${S}: ${BOARD.x}px; top: ${BOARD.y}px; width: ${BOARD.w}px; height: ${BOARD.h}px; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .rl { position: absolute; ${S}: 0; width: ${TX - 20}px; height: ${T}px; display: flex; align-items: center; font-size: ${rtl ? 38 : 36}px; line-height: ${rtl ? 1.3 : 1.2}; font-weight: 600; opacity: 0; }
      .rl small { display: block; font-size: 30px; line-height: 1.2; font-weight: 600; color: var(--muted); }
      .tile { position: absolute; width: ${T}px; height: ${T}px; border-radius: 20px; border: 4px solid #5b616c; background: var(--panel); opacity: 0; }
      .tile b { position: absolute; ${S}: 12px; top: 6px; font-family: "JetBrains Mono", monospace; font-size: 30px; line-height: 38px; font-weight: 500; color: #7d838e; }
      .tile .ck { --s: 44px; position: absolute; ${E}: 10px; bottom: 10px; border-width: 3px; opacity: 0; }
      #dvd { position: absolute; ${S}: 0; top: 532px; width: ${TX + 608}px; height: 0; border-top: 3px dashed #5b616c; opacity: 0; display: block; }
      #dvd2 { position: absolute; ${S}: ${TX - 8}px; top: 532px; width: 624px; height: 0; border-top: 3px dashed #5b616c; opacity: 0; display: block; }
      .ro { position: absolute; ${S}: -12px; height: ${T + 20}px; border: 4px dashed var(--c); border-radius: 26px; opacity: 0; display: block; }
      .qbd { position: absolute; width: 52px; height: 52px; border-radius: 50%; background: var(--bad); color: #131519; font-family: "Inter", "Plex Arabic", sans-serif; font-size: 36px; line-height: 52px; font-weight: 800; text-align: center; opacity: 0; z-index: 2; }
      #ring { position: absolute; ${S}: ${TX + g1.x}px; top: ${g1.y}px; width: ${T}px; height: ${T}px; border-radius: 24px; border: 6px solid var(--warn); opacity: 0; display: block; }
      #sweep { position: absolute; left: 0; top: -14px; height: ${BOARD.h + 28}px; width: 320px; background: linear-gradient(90deg, rgba(108,196,160,0), rgba(108,196,160,0.3), rgba(108,196,160,0)); opacity: 0; display: block; }
      #cnt { ${E}: 72px; top: 1000px; font-family: "JetBrains Mono", monospace; font-size: 110px; line-height: 1; font-weight: 500; white-space: nowrap; }
      #cF { color: var(--muted); }
      #amc { ${E}: 72px; top: 1128px; padding: 4px 20px; border-radius: 16px; border: 3px solid var(--warn); background: rgba(242,184,75,0.14); display: flex; align-items: center; gap: 14px; font-family: "Inter", sans-serif; font-size: 42px; line-height: 50px; font-weight: 800; color: var(--warn); }
      #amc i { width: 30px; height: 30px; border-radius: 8px; background: var(--warn); display: block; }
      #qm { left: 72px; right: 72px; top: 560px; text-align: center; font-family: "Inter", "Plex Arabic", sans-serif; font-size: 340px; line-height: 1; font-weight: 800; color: var(--c); text-shadow: 0 0 60px #131519; z-index: 3; }
      #ans { left: 72px; right: 72px; top: ${rtl ? 356 : 348}px; font-size: ${rtl ? 40 : 40}px; line-height: ${rtl ? 1.4 : 1.3}; font-weight: 800; color: var(--good); }
      /* 9 - the amber item */
      #g1big { ${S}: 72px; top: 630px; width: 140px; height: 140px; border-radius: 26px; border: 5px solid var(--warn); background: #3a2f18; display: flex; align-items: center; justify-content: center; font-family: "JetBrains Mono", monospace; font-size: 52px; font-weight: 500; color: var(--warn); transform-origin: ${rtl ? "100%" : "0"} 0; z-index: 2; }
      #tpl { ${S}: 252px; top: 522px; font-size: ${rtl ? 38 : 36}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #tb { ${S}: 252px; ${E}: 72px; top: 584px; padding: ${rtl ? "30px 40px 40px" : "38px 40px"}; border-radius: 40px; border-end-start-radius: 10px; border: 4px solid #5b616c; background: #2a2e36; font-size: ${rtl ? 60 : 60}px; line-height: ${rtl ? 1.45 : 1.24}; font-weight: 800; text-wrap: balance; }
      #bar { left: 72px; right: 72px; top: 1002px; height: 68px; border-radius: 14px; border: 4px solid var(--warn); background: repeating-linear-gradient(135deg, #f2b84b 0 34px, #2a2519 34px 68px); }
      #fbw { left: 0; right: 0; top: 966px; display: flex; justify-content: center; }
      #fbc { padding: ${rtl ? "14px 52px 26px" : "22px 52px"}; border-radius: 26px; border: 5px solid var(--warn); background: #2a2519; color: var(--warn); font-size: ${rtl ? 68 : 66}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      /* 10 - the stamp */
      #stw { left: 0; right: 0; top: 1066px; display: flex; justify-content: center; z-index: 4; }
      #stamp { padding: ${rtl ? "6px 44px 22px" : "14px 44px 18px"}; border-radius: 22px; border: 9px solid var(--bad); background: rgba(19,21,25,0.92); color: var(--bad); font-size: ${rtl ? 82 : 90}px; line-height: 1.25; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; }
      /* 11 - the final frame: the whole lesson */
      #lg { ${S}: 90px; top: 350px; width: 134px; height: 74px; border: 3px solid var(--good); border-radius: 14px; }
      #lgl { ${S}: 224px; top: 385.5px; width: 216px; height: 3px; background: var(--good); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #fg { ${S}: 440px; top: 353px; height: 68px; padding: ${rtl ? "0 24px 6px" : "0 24px"}; border-radius: 18px; border: 3px solid var(--good); background: #1c2622; display: flex; align-items: center; font-size: ${rtl ? 35 : 32}px; font-weight: 800; white-space: nowrap; }
      #la1 { ${S}: 125.5px; top: 482px; width: 3px; height: 8px; background: var(--warn); }
      #la2 { ${S}: 125.5px; top: 487.5px; width: 314.5px; height: 3px; background: var(--warn); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #fa { ${S}: 440px; ${E}: 72px; top: 432px; min-height: 114px; padding: ${rtl ? "4px 24px 10px" : "8px 24px"}; border-radius: 18px; border: 3px solid var(--warn); background: #2a2519; display: flex; align-items: center; font-size: ${rtl ? 32 : 32}px; line-height: ${rtl ? 1.4 : 1.28}; font-weight: 800; text-wrap: balance; }
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 706 : 716}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 16 : 22}px; }
      #final > * { opacity: 0; }
      #f3 { align-self: stretch; padding: ${rtl ? "10px 18px 14px" : "14px 18px"}; border-radius: 20px; border: 2px solid var(--line); background: var(--panel); display: flex; align-items: center; flex-wrap: wrap; gap: ${rtl ? "8px 12px" : "12px 12px"}; opacity: 1 !important; }
      #f3 > * { opacity: 0; }
      .r0 { font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 800; color: var(--c); margin-${E}: 6px; white-space: nowrap; }
      .fc { flex: none; display: flex; align-items: center; gap: 12px; padding: ${rtl ? "0 20px 5px" : "4px 20px"}; border-radius: 999px; border: 2px solid var(--ink); font-size: ${rtl ? 31 : 31}px; line-height: ${rtl ? "44px" : "42px"}; font-weight: 600; white-space: nowrap; }
      .pw { position: relative; width: 28px; height: 28px; border-radius: 50%; border: 4px solid var(--ink); border-top-color: transparent; display: block; flex: none; }
      .pw::after { content: ""; position: absolute; left: 50%; top: -8px; width: 4px; height: 16px; margin-left: -2px; border-radius: 2px; background: var(--ink); }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "8px 24px 16px" : "16px 24px"}; border-radius: 20px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.14); font-size: ${rtl ? 44 : 46}px; line-height: ${rtl ? 1.36 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: ${rtl ? "4px 24px 8px" : "6px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 8px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.3; text-align: center; color: var(--muted); }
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

        <div id="snd"><div id="sndN"><i></i><span>${esc(c.sender)}</span></div><div id="sndC">${esc(c.ctx)}</div></div>
        <div id="fb">${lat(esc(c.quote))}<i class="ck" id="fbCk"></i></div>
        <div id="hk"><div>${big(c.hk1)}</div><div>${big(c.hk2)}</div></div>

        <div class="abs" id="cc"><span>${esc(c.chip)}</span><i class="ck" id="ccCk"></i></div>
        <div class="abs" id="ac">${esc(c.answers)} <bdi dir="ltr">0 / 4</bdi></div>
        ${[0, 1, 2, 3].map(qrow).join("\n        ")}

        <div class="abs" id="tln"></div>
        <div class="abs" id="seg"></div>
        ${ticks}
        <div class="abs pin" id="ghost"></div>
        <div class="abs pin" id="pin"></div>
        <div class="abs" id="thu">${esc(c.thu)}</div>
        <div class="abs" id="brkt"></div>
        <div class="abs" id="plus">${plus}</div>

        <div id="board">
          ${labels}
          <i id="dvd"></i><i id="dvd2"></i>
          ${outlines}
          ${tiles}
          <i id="ring"></i>
          ${badge("bd1", "G1")}${badge("bd2", "O2")}${badge("bd3", "O1")}${badge("bd4", "S1", 16)}
          <i id="sweep"></i>
        </div>
        <div class="abs" id="cnt"><bdi dir="ltr"><span id="cA">0</span><span id="cF"> / 16</span></bdi></div>
        <div class="abs" id="amc"><i></i><span>1</span></div>
        <div class="abs" id="qm" data-layout-allow-overlap>${esc(c.qm)}</div>
        <div class="abs" id="ans">${iso(c.ans)}</div>

        <div class="abs" id="g1big" data-layout-allow-overlap><bdi dir="ltr">G1</bdi></div>
        <div class="abs" id="tpl">${lat(esc(c.tpl))}</div>
        <div class="abs" id="tb">${rich(c.tp)}</div>
        <div class="abs" id="bar"></div>
        <div class="abs" id="fbw"><div id="fbc" data-layout-allow-overlap>${esc(c.fb)}</div></div>

        <div class="abs" id="stw"><div id="stamp" data-layout-allow-overlap>${esc(c.stamp)}</div></div>

        <div class="abs" id="lg"></div><div class="abs" id="lgl"></div>
        <div class="abs" id="fg"><span>${iso(c.fGreen)}</span></div>
        <div class="abs" id="la1"></div><div class="abs" id="la2"></div>
        <div class="abs" id="fa"><span>${iso(c.fAmber).replace(". ", ".<br>")}</span></div>
        <div id="final">
          <div id="f3">
            <span class="r0">${esc(c.r0)}</span>
            <span class="fc">${esc(c.r1)}</span>
            <span class="fc"><i class="pw"></i><span>${lat(esc(c.r2))}</span></span>
            <span class="fc">${esc(c.r3)}</span>
          </div>
          <div class="ask" id="f4">${iso(c.ask).replace(/([?؟]) /, "$1<br>")}</div>
          <div class="meta" id="f5">
            <span class="chip">${iso(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir};
      const TILES = ${JSON.stringify(TILES.map(({ code, ri, land }) => ({ code, ri, land })))}, DARK = ${JSON.stringify(DARK)};
      const THUMB = ${JSON.stringify(THUMB)}, MID = ${JSON.stringify(MID)}, MINI = ${JSON.stringify(MINI)};
      const GOOD = "#6cc4a0", WARN = "#f2b84b", BAD = "#ff6b5e", GREY = "#7d838e", ACC = "${v.color}", INK = "#ece9e3";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const place = ([x, y, s], more = {}) => ({ x: DIR * x, y, scale: s, ...more });
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      // The rail fills across the whole video; it is the only thing that moves after 42.6 s.
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - Faisal's message is there from the first frame; the tick lands at 0.5 s, the red hook at 0.9 s
      tl.fromTo("#fb", { scale: 0.96 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#fbCk", { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, 0.5);
      tl.to("#fb", { borderColor: GREY, backgroundColor: "#1b1e24", duration: 0.3 }, 0.9);
      tl.fromTo("#hk", { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.out" }, 0.9);
      tl.fromTo("#hk", { x: -9 }, { x: 9, duration: 0.034, repeat: 3, yoyo: true, ease: "none", immediateRender: false }, 1.1);
      tl.set("#hk", { x: 0 }, 1.25);
      hide(["#hk", "#snd"], 4.12, 0.22);
      // 2 - the message parks as a chip in the top end corner; Rania's first two questions get no answer
      tl.to("#fb", { scale: 0.2, x: DIR * 60, y: -280, opacity: 0, duration: 0.45, ease: "power2.inOut" }, 4.4);
      show("#cc", 4.75, { scale: 0.6 }, 0.3);
      show("#ac", 4.9, { y: 12 }, 0.3);
      const qa = (i, tq, ts) => {
        const r = "#qr" + i;
        tl.fromTo(r + " .qq", { opacity: 0, x: DIR * 70 }, { opacity: 1, x: 0, duration: 0.4, ease: inn }, tq);
        tl.fromTo(r + " .sb", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: inn }, ts);
        tl.fromTo(r + " .dots", { opacity: 0 }, { opacity: 1, duration: 0.08 }, ts + 0.18);
        tl.fromTo(r + " .dots", { opacity: 1 }, { opacity: 0.15, duration: 0.09, repeat: 3, yoyo: true, ease: "sine.inOut", immediateRender: false }, ts + 0.26);
        tl.to(r + " .dots", { opacity: 0, duration: 0.06 }, ts + 0.62);
        tl.fromTo(r + " .ds", { opacity: 0 }, { opacity: 1, duration: 0.1 }, ts + 0.66);
        tl.to("#ac", { scale: 1.08, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, ts + 0.72);
      };
      qa(0, 5.0, 6.0);
      qa(1, 7.6, 8.6);
      // 3 - questions 3 and 4; then all four empty slots flash and the counter fills red
      qa(2, 9.8, 10.8);
      qa(3, 12.0, 12.8);
      tl.to(".sb", { borderColor: BAD, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 14.15);
      tl.to(".ds", { color: BAD, duration: 0.2 }, 14.15);
      tl.to("#ac", { scale: 1.25, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 14.15);
      tl.to("#ac", { backgroundColor: BAD, color: "#131519", duration: 0.2 }, 14.15);
      tl.to("#ccCk", { backgroundColor: GREY, borderColor: GREY, duration: 0.3 }, 14.15);
      tl.to("#cc", { borderColor: "#5b616c", backgroundColor: "#1b1e24", duration: 0.3 }, 14.15);
      // 4 - the launch pin slides from Thursday to three weeks later
      tl.to([".qrow", "#ac"], { opacity: 0, y: -50, duration: 0.26, ease: out }, 14.72);
      tl.fromTo("#tln", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 15.05);
      tl.fromTo(".tk", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: inn, stagger: 0.07 }, 15.2);
      show("#pin", 15.2, { y: -30 }, 0.25);
      show("#thu", 15.25, { y: 12 }, 0.25);
      tl.to("#pin", { y: -26, duration: 0.15, ease: "power2.out" }, 15.5);
      tl.to("#pin", { x: DIR * ${TLN.x1 - TLN.x0}, backgroundColor: WARN, duration: 0.8, ease: "power3.out" }, 15.55);
      tl.to("#pin", { y: 0, duration: 0.2, ease: "bounce.out" }, 16.2);
      tl.fromTo("#ghost", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 15.6);
      tl.fromTo("#seg", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.75, ease: "power3.out" }, 15.55);
      tl.set("#thu", { textDecoration: "line-through", textDecorationColor: BAD }, 15.8);
      tl.to("#thu", { color: "#9aa0aa", duration: 0.2 }, 15.8);
      tl.fromTo("#brkt", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: inn }, 16.1);
      tl.fromTo("#plus", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 16.25);
      // 5 - the checklist board: 16 dark tiles in five rows
      hide(["#tln", "#seg", ".tk", "#pin", "#ghost", "#thu", "#brkt", "#plus"], 17.55, 0.22);
      [0, 1, 2, 3, 4].forEach((ri) => tl.fromTo(".rl:nth-child(" + (ri + 1) + ")", { opacity: 0, x: -DIR * 20 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 18.0 + 0.3 * ri));
      tl.fromTo("#dvd", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 19.1);
      TILES.forEach((t) => tl.fromTo("#t" + t.code, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.2)" }, t.land - 0.2));
      show("#cnt", 18.1, { y: 16 }, 0.3);
      ${c.gloss ? `hide("#gloss", 21.15, 0.2);` : ""}
      // The counter is painted from the clock, so it is right at any seek time.
      const cA = document.getElementById("cA"), cF = document.getElementById("cF");
      const paint = () => {
        const t = tl.time();
        let a, col = INK, frac = false;
        if (t < 23.4) a = TILES.filter((x) => x.land <= t).length;
        else if (t < 25.4) { a = 2; col = GOOD; frac = true; }
        else if (t < 28.2) { a = t < 25.75 ? 4 : t < 26.1 ? 8 : t < 26.45 ? 13 : 14; col = ACC; }
        else { a = 2 + DARK.filter((x) => x.at + 0.1 <= t).length; col = GOOD; frac = true; }
        cA.textContent = String(a); cA.style.color = col; cF.style.display = frac ? "inline" : "none";
      };
      tl.to({}, { duration: D, onUpdate: paint }, 0);
      // 6 - the guess, then the eval pass lights only the two quality tiles
      tl.fromTo("#qm", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 21.5);
      tl.to("#qm", { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 21.85);
      hide("#qm", 22.5, 0.2);
      tl.to("#cc", { y: 372, duration: 0.4, ease: "power2.in" }, 22.8);
      tl.to("#cc", { opacity: 0.15, duration: 0.15, yoyo: true, repeat: 1 }, 22.85);
      tl.to("#ccCk", { backgroundColor: GOOD, borderColor: GOOD, duration: 0.2 }, 22.8);
      tl.to("#cc", { borderColor: GOOD, backgroundColor: "#1c2622", duration: 0.2 }, 22.8);
      tl.set("#sweep", { opacity: 1 }, 22.8);
      tl.fromTo("#sweep", { x: ${rtl ? 1010 : -400} }, { x: ${rtl ? -400 : 1010}, duration: 0.6, ease: "sine.inOut" }, 22.8);
      tl.set("#sweep", { opacity: 0 }, 23.42);
      const green = (code, t) => {
        tl.to("#t" + code, { borderColor: GOOD, backgroundColor: "#1f3a31", duration: 0.2 }, t);
        tl.fromTo("#t" + code + " .ck", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t);
      };
      green("Q1", 23.05); green("Q2", 23.13);
      show("#ans", 23.4, { y: 12 }, 0.3);
      // 7 - the other 14: four rows outlined one by one, 4, 8, 13, 14
      hide("#ans", 24.95, 0.2);
      tl.to(["#tQ1", "#tQ2"], { opacity: 0.6, duration: 0.3 }, 25.25);
      [25.4, 25.75, 26.1, 26.45].forEach((t, i) => tl.fromTo("#ro" + (i + 1), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn }, t));
      // the four question badges land together once the count is done, and stay until the outlines leave
      ["#bd1", "#bd2", "#bd3", "#bd4"].forEach((s, i) => tl.fromTo(s, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, 26.7 + i * 0.08));
      hide([".ro", ".qbd"], 27.95, 0.2);
      // 8 - the go/no-go review: 15 green, G1 amber
      tl.to(["#tQ1", "#tQ2"], { opacity: 1, duration: 0.3 }, 28.25);
      tl.to("#tG1", { borderColor: WARN, backgroundColor: "#3a2f18", duration: 0.25 }, 28.4);
      tl.to("#tG1 b", { color: WARN, duration: 0.25 }, 28.4);
      DARK.forEach((d) => green(d.code, d.at));
      tl.to("#tG1", { scale: 1.1, duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut" }, 28.8);
      tl.fromTo("#amc", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 29.3);
      // 9 - the amber item: a filter that blocks a fair fee question
      hide([".rl", "#cnt", "#amc", "#cc"], 30.95, 0.22);
      hide("#dvd", 30.95, 0.2);
      tl.fromTo("#dvd2", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 31.0);
      tl.to("#board", place(THUMB, { duration: 0.42, ease: "power2.inOut" }), 31.0);
      tl.fromTo("#g1big", { opacity: 1, x: DIR * ${(BOARD.x + THUMB[0] + TX * 0.2 - 72).toFixed(1)}, y: ${(46 + ROWP * 0.2 - 630).toFixed(1)}, scale: ${(T * 0.2 / 140).toFixed(4)} }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.5, ease: "power2.inOut", immediateRender: false }, 31.65);
      show("#tpl", 32.2, { y: 12 }, 0.3);
      tl.fromTo("#tb", { opacity: 0, scale: 0.9, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(1.6)" }, 32.25);
      tl.to("#tb .mk-a", { boxShadow: "0 0 0 5px rgba(242,184,75,1)", color: WARN, duration: 0.25 }, 33.3);
      tl.fromTo("#bar", { opacity: 1, x: -DIR * 1100 }, { opacity: 1, x: 0, duration: 0.3, ease: "power3.in", immediateRender: false }, 33.9);
      tl.fromTo(["#bar", "#tb"], { y: 0 }, { y: 7, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 34.2);
      tl.to("#tb", { backgroundColor: "#1f2228", borderColor: "#3a3f49", color: "#9aa0aa", duration: 0.3 }, 34.25);
      tl.fromTo("#fbw", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.out" }, 34.35);
      tl.to("#tb .mk-a", { boxShadow: "0 0 0 9px rgba(242,184,75,0.55)", duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut" }, 34.7);
      // 10 - back to the board: 15 of 16 green, and the stamp
      hide(["#tpl", "#tb", "#bar", "#fbw"], 36.35, 0.22);
      tl.to("#board", place(MID, { duration: 0.5, ease: "power2.inOut" }), 36.6);
      tl.to("#g1big", { x: DIR * ${BOARD.x + MID[0] + TX - 72}, y: ${BOARD.y + MID[1] + ROWP - 630}, scale: ${(T / 140).toFixed(4)}, duration: 0.5, ease: "power2.inOut" }, 36.6);
      tl.set("#g1big", { opacity: 0 }, 37.1);
      tl.to("#tG1", { scale: 1, duration: 0.1 }, 36.6);
      tl.to(TILES.filter((t) => t.code !== "G1").map((t) => "#t" + t.code), { opacity: 0.45, duration: 0.4 }, 36.7);
      tl.fromTo("#ring", { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2, duration: 0.7, ease: "power2.out", immediateRender: false }, 37.1);
      tl.fromTo("#stw", { opacity: 0, scale: 1.2, rotation: ${-6 * dir} }, { opacity: 1, scale: 1, rotation: ${-6 * dir}, duration: 0.18, ease: "power4.in" }, 37.4);
      tl.fromTo("#board", { y: MID[1] }, { y: MID[1] + 6, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 37.58);
      // 11 - the final frame: built by 42.6 s, then still
      hide("#stw", 39.55, 0.22);
      tl.to("#board", place(MINI, { duration: 0.5, ease: "power2.inOut" }), 39.8);
      tl.to(".tile", { opacity: 1, duration: 0.4 }, 39.8);
      tl.to(".tile b", { opacity: 0, duration: 0.3 }, 39.8);
      show(["#lg", "#lgl", "#fg"], 40.9, { x: DIR * 16 }, 0.3);
      show(["#la1", "#la2", "#fa"], 41.15, { x: DIR * 16 }, 0.3);
      ["#f3 > :nth-child(1)", "#f3 > :nth-child(2)", "#f3 > :nth-child(3)", "#f3 > :nth-child(4)"].forEach((s, i) => tl.fromTo(s, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, ease: inn }, 41.5 + Math.max(0, i - 1) * 0.2));
      tl.fromTo("#f3", { borderColor: "rgba(43,47,55,0)", backgroundColor: "rgba(27,30,36,0)" }, { borderColor: "#2b2f37", backgroundColor: "#1b1e24", duration: 0.25 }, 41.5);
      show("#f4", 42.0, { y: 14 }, 0.25);
      show("#f5", 42.3, { y: 10 }, 0.25);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], p = strip;
  // In a right-to-left caption line a bare "+3" or "0 / 4" is reordered; isolate those runs for Arabic.
  const L = (s) => (lang === "ar" ? `\u2066${s}\u2069` : s);
  const plus = c.plus.replace("+3", L("+3"));
  const ts = (s) => { const ms = Math.round(s * 1000); const pad = (n, w = 2) => String(n).padStart(w, "0"); return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`; };
  const cues = [
    [0.1, 4.3, `${c.sender}: ${c.quote}\n${c.hk1} ${c.hk2}`],
    [4.5, 7.5, `${c.h2}\n${c.q1}`],
    [7.6, 9.7, `${p(c.q2)}\n${c.answers} ${L("0 / 4")}`],
    [9.8, 11.9, c.q3],
    [12.0, 14.9, `${c.q4}\n${c.answers} ${L("0 / 4")}`],
    [15.05, 17.7, `${c.h4}\n${c.thu} · ${plus}`],
    [17.85, 21.3, `${c.h5}\n${c.rows.join(" · ")}`],
    [21.45, 23.3, c.h6],
    [23.4, 25.1, `${c.h6}\n${c.ans}`],
    [25.25, 28.1, c.h7],
    [28.25, 31.1, `${p(c.h8)}\n${L("15 / 16")}`],
    [31.25, 36.5, `${c.h9}\n${c.tpl}: ${p(c.tp)}\n${c.fb}`],
    [36.65, 39.7, `${c.h10}\n${c.stamp}`],
    [40.15, 44.0, `${p(c.h11)}\n${c.fGreen}\n${c.fAmber}`],
    [44.1, D - 0.2, `${c.r0} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: Faisal's "The evals passed. We launch Thursday." with the red "4 questions. 0 answers." under it.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
// One per beat; the final frame takes two lines (the rule, then the remedy and the question).
export const SEGMENTS = [0, 4.4, 9.8, 15, 17.8, 21.4, 25.2, 28.2, 31.2, 36.6, 39.8, 43.2, 49.4];
