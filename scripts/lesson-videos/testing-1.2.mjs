// Lesson video 3: Software Testing 1.2, "100,000 random tests, bugs found: 0".
// Copy and numbers live in videos/lessons/testing-1.2.json.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 50, STILL = 42.4; // nothing moves after STILL
// Headline beats: [key, start, end]. h9 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 3.6, 7.8], ["h3", 7.8, 12.6], ["h4", 12.6, 16.8], ["h5", 16.8, 22.6],
  ["h6", 22.6, 28], ["h7", 28, 33.2], ["h8", 33.2, 37.2], ["h9", 37.2, null],
];
const TICK = "✓", CROSS = "✗";
// The input square: its place on the frame and its side, in px.
const SQX = 210, SQY = 440, SQ = 660, THUMB = 300;
// Schematic geometry inside the square (English layout; Arabic mirrors x).
const RING = [550, 440];    // two thirds of the way down the line
const CLUSTER = [270, 330]; // the 24 starter tests, mid-range
const ZX = 72, ZY = 462;    // the zoomed view's top corner on the frame

// Deterministic pseudo-random numbers, so every build draws the same dots.
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Distance from a point to the line from the middle of the top edge to the bottom end corner.
const toLine = (x, y) => Math.abs(2 * (x - SQ / 2) - y) / Math.sqrt(5);
function greyDots() {
  const r = rng(12), out = [];
  while (out.length < 600) {
    const x = 12 + r() * (SQ - 24), y = 12 + r() * (SQ - 24);
    if (toLine(x, y) >= 14) out.push([x, y]); // no random dot ever touches the line
  }
  return out;
}
function clusterDots() {
  const r = rng(24), out = [];
  while (out.length < 24) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 44;
    const p = [CLUSTER[0] + Math.cos(a) * d, CLUSTER[1] + Math.sin(a) * d];
    if (out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= 14)) out.push(p);
  }
  return out;
}
// Numbers in mono, left to right.
const mnum = (s) => esc(s).replace(/\d[\d,.]*\d|\d/g, (n) => `<bdi dir="ltr" class="mono">${n}</bdi>`);
// Whole words, with one phrase in the accent colour.
function headWords(s, accent) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.split(/\s+/), a = (accent || "").split(/\s+/).filter(Boolean);
  let at = -1;
  for (let i = 0; a.length && i + a.length <= t.length; i++) if (a.every((w, j) => strip(t[i + j]) === w)) { at = i; break; }
  return t.map((w, i) => {
    const num = /\d/.test(w), acc = at >= 0 && i >= at && i < at + a.length;
    return `<span class="w${num ? " num" : ""}${acc ? " acc" : ""}">${num ? isoNum(esc(w)) : esc(w)}</span>`;
  }).join(" ");
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const mx = (x) => (rtl ? SQ - x : x);                 // mirror a point inside the square
  const sEdge = (x) => `${S}: ${x}px`;                   // a box whose start edge sits at x
  const eEdge = (x) => `${E}: ${SQ - x}px`;              // a box whose end edge sits at x
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${k === "h9" ? headWords(c[k], c.h9accent) : words(c[k], "w")}</h2>`).join("\n        ");
  const dots = greyDots().map(([x, y], i) => `<i class="d ${i < 60 ? "d0" : "d1 b" + Math.floor((i - 60) / 60)}" style="left:${mx(x).toFixed(1)}px;top:${y.toFixed(1)}px"></i>`).join("");
  const gdots = clusterDots().map(([x, y]) => `<i class="g" style="left:${mx(x).toFixed(1)}px;top:${y.toFixed(1)}px"></i>`).join("");
  const sparks = Array.from({ length: 8 }, (_, i) => `<b class="spk" style="transform:rotate(${i * 45}deg)"><i></i></b>`).join("");
  const mark = (ok) => `<i class="tk${ok ? "" : " x"}">${ok ? TICK : CROSS}</i>`;
  const polyA = rtl ? `${SQ}px 0, ${SQ / 2}px 0, 0 ${SQ}px, ${SQ}px ${SQ}px` : `0 0, ${SQ / 2}px 0, ${SQ}px ${SQ}px, 0 ${SQ}px`;
  const polyR = rtl ? `${SQ / 2}px 0, 0 0, 0 ${SQ}px` : `${SQ / 2}px 0, ${SQ}px 0, ${SQ}px ${SQ}px`;
  const FT = rtl ? 352 : 340;                             // top of the final frame's content
  const clipAt = `${SQX + mx(RING[0]) - ZX}px ${SQY + RING[1] - ZY}px`; // the lens grows from the ring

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
      #h9 { text-align: center; top: 186px; font-size: ${rtl ? 56 : 60}px; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .tk.x { color: var(--bad); }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* scoreboard chips, stacked in the top end corner */
      #chips { position: absolute; ${E}: 72px; top: 40px; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
      .sc { padding: 6px 16px; border-radius: 12px; font-size: 30px; line-height: 38px; font-weight: 600; opacity: 0; white-space: nowrap; border: 2px solid #4a505b; color: var(--muted); background: rgba(19,21,25,0.85); }
      .sc.win { border-color: var(--c); background: var(--c); color: #131519; font-weight: 800; }
      /* 1 - the hook: the counter, zero bugs, and the square of random tests */
      #counter { ${S}: 72px; top: 170px; display: flex; align-items: baseline; gap: 24px; }
      #cnum { font-size: 124px; line-height: 1.1; font-weight: 500; width: 7ch; text-align: ${E}; display: block; }
      #clabel { font-size: ${rtl ? 46 : 44}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #bugs { ${S}: 72px; top: ${rtl ? 312 : 318}px; font-size: ${rtl ? 62 : 66}px; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #zero { display: inline-block; font-family: "Inter", sans-serif; }
      #hookLine { ${S}: 72px; top: ${rtl ? 1112 : 1118}px; font-size: ${rtl ? 76 : 80}px; line-height: 1.2; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #sqWrap { position: absolute; left: ${SQX}px; top: ${SQY}px; width: ${SQ}px; height: ${SQ}px; border-radius: 28px; overflow: hidden; background: #171a1f; transform-origin: 0 0; }
      #sq { position: absolute; inset: 0; transform-origin: 0 0; }
      #sqFrame { position: absolute; inset: 0; border-radius: 28px; border: 3px solid #4a505b; }
      .reg { position: absolute; inset: 0; opacity: 0; }
      #regA { background: rgba(108,196,160,0.14); clip-path: polygon(${polyA}); }
      #regR { background: rgba(214,120,112,0.16); clip-path: polygon(${polyR}); }
      .d { position: absolute; width: 7px; height: 7px; margin: -3.5px; border-radius: 50%; background: #8b919b; display: block; }
      .d1 { opacity: 0; }
      #line { position: absolute; left: ${mx(SQ / 2)}px; top: 0; width: 2px; height: ${Math.ceil(Math.hypot(SQ / 2, SQ))}px; background: #d8d5cf; }
      #glow { position: absolute; left: 0; top: 0; width: 44px; height: 44px; margin: -22px; border-radius: 50%; background: radial-gradient(circle, rgba(255,107,94,0.95) 0%, rgba(255,107,94,0) 70%); opacity: 0; }
      #ring { position: absolute; left: ${mx(RING[0]) - 22}px; top: ${RING[1] - 22}px; width: 44px; height: 44px; border-radius: 50%; border: 4px dashed var(--c); background: rgba(19,21,25,0.7); opacity: 0; }
      #leader { ${sEdge(RING[0] - 62)}; top: ${RING[1] - 2}px; width: 40px; height: 3px; background: var(--c); }
      .note { padding: 6px 16px; border-radius: 12px; background: #131519; border: 2px solid var(--line); font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #callout { ${eEdge(RING[0] - 62)}; top: ${RING[1] - 27}px; border-color: var(--c); color: var(--c); }
      #lblA { ${sEdge(26)}; top: 26px; color: var(--good); border-color: rgba(108,196,160,0.5); }
      #lblR { ${eEdge(SQ - 22)}; top: 26px; color: #e58a80; border-color: rgba(229,138,128,0.5); }
      #formula { ${sEdge(22)}; top: 524px; white-space: normal; text-align: ${S}; font-size: ${rtl ? 32 : 30}px; line-height: 1.4; }
      .pl { ${eEdge(486)}; top: 226px; padding: 8px 20px; border-radius: 999px; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #pillA { background: #d8d5cf; color: #131519; }
      #pillB { background: var(--bad); color: #131519; }
      #clDisc { position: absolute; left: ${mx(CLUSTER[0]) - 66}px; top: ${CLUSTER[1] - 66}px; width: 132px; height: 132px; border-radius: 50%; background: #171a1f; border: 3px dashed var(--c); opacity: 0; }
      .g { position: absolute; width: 11px; height: 11px; margin: -5.5px; border-radius: 50%; background: var(--c); display: block; opacity: 0; }
      #arrow { position: absolute; ${sEdge(CLUSTER[0] + 70)}; top: ${CLUSTER[1] - 1.5}px; width: ${SQ / 2 + CLUSTER[1] / 2 - CLUSTER[0] - 74}px; height: 3px; background: var(--ink); opacity: 0; }
      #arrow::before, #arrow::after { content: ""; position: absolute; top: -7.5px; border: 9px solid transparent; }
      #arrow::before { left: -4px; border-left: 0; border-right: 12px solid var(--ink); }
      #arrow::after { right: -4px; border-right: 0; border-left: 12px solid var(--ink); }
      #clLabel { ${sEdge(22)}; top: 418px; white-space: normal; text-align: ${S}; border-color: rgba(var(--c-rgb), 0.6); }
      .pin { position: absolute; width: 46px; height: 46px; border-radius: 50%; background: #fff; border: 9px solid #20242b; box-shadow: 0 0 0 3px var(--ink); opacity: 0; }
      .pin::after { content: ""; position: absolute; left: 50%; top: 100%; width: 4px; height: 30px; margin: 12px 0 0 -2px; background: var(--ink); border-radius: 2px; }
      #sqPin { left: ${mx(RING[0]) - 17}px; top: ${RING[1] - 17}px; width: 34px; height: 34px; border-width: 7px; }
      #sqPin::after { height: 0; }
      #axX { left: ${SQX}px; width: ${SQ}px; top: ${SQY + SQ + 8}px; text-align: center; font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); }
      #axY { left: ${rtl ? SQX + SQ + 44 : SQX - 44}px; top: ${SQY + SQ / 2}px; width: 0; height: 0; }
      #axY span { position: absolute; left: 0; top: 0; white-space: nowrap; transform: translate(-50%, -50%) rotate(${rtl ? 90 : -90}deg); font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); }
      #capElse { left: 72px; right: 72px; top: ${SQY + SQ + 56}px; text-align: center; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--ink); }
      #foot { left: 60px; right: 60px; top: 1226px; text-align: center; font-size: 30px; line-height: 1.25; font-weight: 400; color: #8b919b; white-space: nowrap; }
      /* 5-7 - the zoomed view: three stripes, one step wide each */
      #zoom { position: absolute; left: ${ZX}px; top: ${ZY}px; width: 936px; height: 760px; opacity: 0; }
      #zpanel { position: absolute; left: 0; top: 0; width: 936px; height: 340px; border-radius: 24px; overflow: hidden; display: flex; border: 3px solid #4a505b; background: #171a1f; }
      .st { flex: 1; position: relative; }
      .st.lo { background: rgba(108,196,160,0.16); }
      .st.mid { background: #e2574b; }
      .st.hi { background: rgba(214,120,112,0.18); }
      .zd { position: absolute; width: 40px; height: 40px; border-radius: 50%; background: #8b919b; display: block; }
      #zstep { left: 0; right: 0; top: 14px; display: flex; justify-content: center; }
      #zstep span { padding: 4px 16px; border-radius: 999px; background: #131519; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #zring { position: absolute; left: 50%; top: 196px; width: 100px; height: 100px; margin: -50px 0 0 -50px; border-radius: 50%; border: 6px dashed var(--c); background: rgba(19,21,25,0.72); }
      .st .pin { left: 50%; top: 196px; margin: -23px 0 0 -23px; }
      .spk { position: absolute; left: 50%; top: 196px; width: 0; height: 0; display: block; }
      .spk i { position: absolute; left: -3px; top: -11px; width: 6px; height: 22px; border-radius: 3px; background: #fff; display: block; opacity: 0; }
      #flash { position: absolute; inset: 0; background: var(--bad); opacity: 0; }
      #zlabels { position: absolute; left: 0; right: 0; top: 350px; display: flex; }
      #zlabels > span { opacity: 0; }
      #zlabels span { flex: 1; text-align: center; font-size: 37px; line-height: 44px; font-weight: 500; }
      .zcap { ${S}: 4px; font-size: ${rtl ? 32 : 30}px; line-height: 36px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #ruleCap { top: 404px; } #bugCap { top: 512px; }
      .zrow { position: absolute; left: 0; right: 0; display: flex; gap: 12px; }
      #ruleRow { top: 442px; } #bugRow { top: 550px; }
      .zc { flex: 1; height: 60px; border-radius: 12px; background: var(--panel); border: 2px solid #3a3f49; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: ${rtl ? 38 : 36}px; font-weight: 600; opacity: 0; }
      .zc.ok { border-color: var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      .zc.no { border-color: var(--bad); color: var(--bad); background: rgba(255,107,94,0.12); }
      #stat { left: 40px; right: 40px; top: 436px; padding: 22px 28px; border-radius: 20px; border: 3px solid var(--warn); background: rgba(242,184,75,0.08); color: var(--warn); text-align: center; font-size: ${rtl ? 42 : 42}px; line-height: 1.3; font-weight: 800; text-wrap: balance; }
      #stampWrap { position: absolute; left: 0; right: 0; top: 638px; display: flex; justify-content: center; }
      #stamp { padding: 14px 34px 16px; border: 7px double var(--bad); border-radius: 18px; color: var(--bad); background: #24161a; font-size: ${rtl ? 44 : 44}px; line-height: 1.2; white-space: nowrap; font-weight: 800; transform: rotate(-5deg); opacity: 0; }
      #term { ${S}: 72px; top: ${rtl ? 396 : 382}px; padding: 6px 22px; border-radius: 999px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.1); color: var(--c); font-size: ${rtl ? 32 : 32}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${FT}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 14 : 16}px; }
      #final > * { opacity: 0; }
      #final > .band { opacity: 1; align-self: stretch; display: flex; gap: 24px; }
      .rows { flex: 1; display: flex; flex-direction: column; gap: 10px; }
      .rrow { flex: 1; display: flex; align-items: center; gap: 14px; padding: 0 20px; border-radius: 18px; background: #15171c; border: 3px solid #3a3f49; color: var(--muted); font-size: ${rtl ? 33 : 32}px; line-height: 1.25; font-weight: 600; opacity: 0; }
      .rrow.win { border-color: var(--c); color: var(--c); background: rgba(var(--c-rgb), 0.1); }
      .rrow .mk { font-family: "Inter", sans-serif; font-style: normal; font-weight: 800; font-size: 40px; width: 34px; text-align: center; flex: none; display: inline-block; }
      .rrow span { flex: 1; text-wrap: balance; }
      .thumbCol { width: ${THUMB}px; flex: none; display: flex; flex-direction: column; gap: 8px; }
      .thumbBox { height: ${THUMB}px; }
      #thumbCap { font-size: 30px; line-height: 1.22; font-weight: 600; color: var(--muted); text-align: center; opacity: 0; white-space: nowrap; }
      .remedyP { align-self: stretch; padding: 14px 18px 18px; border-radius: 20px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; flex-direction: column; align-items: center; gap: 10px; }
      .remedyP b { font-size: ${rtl ? 35 : 34}px; line-height: 1.25; font-weight: 800; }
      .rchips { display: flex; justify-content: center; gap: 12px; }
      .rchips span { padding: 7px 18px; border-radius: 999px; border: 2px solid var(--c); background: #15171c; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 12px; }
      .mkr { position: relative; width: 44px; height: 26px; flex: none; display: block; }
      .mkr::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 3px; margin-left: -1.5px; background: var(--bad); border-radius: 2px; }
      .mkr i { position: absolute; top: 7px; width: 12px; height: 12px; border-radius: 50%; background: #fff; display: block; }
      .mkr.m1 i { inset-inline-start: 0; } .mkr.m2 i { inset-inline-start: 16px; } .mkr.m3 i { inset-inline-start: 32px; }
      .ask { align-self: stretch; text-align: center; color: var(--c); font-size: ${rtl ? 42 : 46}px; line-height: ${rtl ? 1.38 : 1.18}; font-weight: 800; text-wrap: balance; }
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
        <div id="chips"><span class="sc" id="chipA">${iso(c.chipA)}</span><span class="sc win" id="chipB">${esc(c.chipB)}</span></div>

        ${heads}

        <div class="abs" id="counter"><bdi dir="ltr" class="mono" id="cnum">7,300</bdi><span id="clabel">${esc(c.counterLabel)}</span></div>
        <div class="abs" id="bugs">${esc(c.bugs)} <bdi dir="ltr" id="zero">0</bdi></div>
        <div class="abs" id="hookLine">${esc(c.hook)}</div>

        <div id="sqWrap" dir="ltr">
          <div id="sq">
            <div class="reg" id="regA"></div><div class="reg" id="regR"></div>
            ${dots}
            <div id="clDisc"></div>${gdots}
            <div id="arrow"></div>
            <div id="line"></div><div id="glow"></div>
            <div class="abs note" id="lblA" dir="${dir}">${esc(c.lblA)}</div>
            <div class="abs note" id="lblR" dir="${dir}">${esc(c.lblR)}</div>
            <div class="abs note${rtl ? "" : " mono"}" id="formula" dir="${dir}">${c.formula.map((l) => iso(l)).join("<br>")}</div>
            <div id="ring"></div>
            <div class="abs" id="leader"></div>
            <div class="abs note" id="callout" dir="${dir}">${esc(c.callout)}</div>
            <div class="abs pl" id="pillA" dir="${dir}">${esc(c.pillA)}</div>
            <div class="abs pl" id="pillB" dir="${dir}">${esc(c.pillB)}</div>
            <div class="abs note" id="clLabel" dir="${dir}">${c.clLabel.map((l) => esc(l)).join("<br>")}</div>
            <div class="pin" id="sqPin"></div>
          </div>
          <div id="sqFrame"></div>
        </div>
        <div class="abs" id="axX">${esc(c.axX)}</div>
        <div class="abs" id="axY"><span>${esc(c.axY)}</span></div>
        <div class="abs" id="capElse">${esc(c.capElse)}</div>
        <div class="abs" id="foot">${esc(c.foot)}</div>

        <div class="abs" id="term">${esc(c.term)}</div>
        <div id="zoom">
          <div id="zpanel">
            <div class="st lo"><i class="zd" id="ghost" style="inset-inline-start:24px;top:112px"></i><div class="pin" id="pin1"></div></div>
            <div class="st mid"><div class="abs" id="zstep"><span>${iso(c.step)}</span></div><div id="zring"></div><div class="pin" id="pin2"></div>${sparks}</div>
            <div class="st hi"><div class="pin" id="pin3"></div></div>
            <div id="flash"></div>
          </div>
          <div id="zlabels">${v.totals.map((t, i) => `<span class="mono ${i === 1 ? "zmid" : "zside"}"><bdi dir="ltr">${esc(t)}</bdi></span>`).join("")}</div>
          <div class="abs zcap" id="ruleCap">${esc(c.ruleCap)}</div>
          <div class="zrow" id="ruleRow">${c.ruleVals.map((t, i) => `<span class="zc" id="rc${i}">${esc(t)}</span>`).join("")}</div>
          <div class="abs zcap" id="bugCap">${esc(c.bugCap)}</div>
          <div class="zrow" id="bugRow">${c.bugVals.map((t, i) => `<span class="zc ${i === 1 ? "no" : "ok"}" id="bc${i}">${esc(t)} ${mark(i !== 1)}</span>`).join("")}</div>
          <div class="abs" id="stat">${rtl ? iso(c.stat).replace(": ", ":<br>") : iso(c.stat)}</div>
          <div id="stampWrap"><div id="stamp">${iso(c.stamp)}</div></div>
        </div>

        <div id="final">
          <div class="band">
            <div class="rows">
              <div class="rrow" id="rr1"><i class="mk">–</i><span>${mnum(c.row1)}</span></div>
              <div class="rrow" id="rr2"><i class="mk">–</i><span>${rtl ? mnum(c.row2).replace(": ", ":<br>") : mnum(c.row2)}</span></div>
              <div class="rrow win" id="rr3"><i class="mk" id="rrTick">${TICK}</i><span>${mnum(c.row3)}</span></div>
            </div>
            <div class="thumbCol"><div class="thumbBox"></div><div id="thumbCap">${c.thumbCap.map((l) => mnum(l)).join("<br>")}</div></div>
          </div>
          <div class="remedyP" id="f2"><b>${esc(c.remedy)}</b><div class="rchips"><span><i class="mkr m1"><i></i></i>${esc(c.r1)}</span><span><i class="mkr m2"><i></i></i>${esc(c.r2)}</span><span><i class="mkr m3"><i></i></i>${esc(c.r3)}</span></div></div>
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
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // Background and rail come to rest with the final frame: nothing moves after STILL.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the counter is already running and the square already holds dots.
      gsap.set("#line", { xPercent: -50, rotation: ${rtl ? 26.565 : -26.565}, transformOrigin: "50% 0%" });
      tl.set(["#counter"], { opacity: 1 }, 0);
      const cnum = document.getElementById("cnum"), cv = { v: 7300 };
      tl.to(cv, { v: 100000, duration: 1.4, ease: "power2.out", onUpdate: () => { cnum.textContent = (Math.round(cv.v / 10) * 10).toLocaleString("en-US"); } }, 0);
      for (let i = 0; i < 9; i++) tl.fromTo(".b" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.16, ease: inn, stagger: { amount: 0.1 } }, 0.08 + i * 0.145);
      tl.fromTo("#cnum", { scale: 1 }, { scale: 1.05, duration: 0.1, yoyo: true, repeat: 1, transformOrigin: "${E} 60%" }, 1.42);
      show("#bugs", 1.5, { y: 0, scale: 1.12 }, 0.3);
      tl.fromTo("#zero", { scale: 1.4 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, 1.5);
      tl.fromTo("#hookLine", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn, transformOrigin: "${S} 50%" }, 2.3);
      // the counter block flies to the corner and becomes scoreboard chip A
      tl.to(["#counter", "#bugs"], { x: ${sgn * 300}, y: -150, scale: 0.3, opacity: 0, duration: 0.27, ease: out, transformOrigin: "${E} 0%" }, 3.3);
      // 2 - the surprise: a line nobody hit, and an empty ring on it
      hide("#hookLine", 3.62);
      show("#chipA", 3.9, { scale: 0.5 });
      tl.fromTo("#line", { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, 4.4);
      show("#ring", 5.2, { scale: 0.3 }, 0.3);
      tl.to("#ring", { scale: 1.5, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, 5.5);
      show("#leader", 5.6, { scaleX: 0 }, 0.2);
      tl.set("#leader", { scaleX: 1 }, 5.8);
      show("#callout", 5.7, { x: ${sgn * 24} }, 0.35);
      show(["#axX", "#axY"], 6.0, { y: 0 }, 0.5);
      show("#foot", 6.4, { y: 0 }, 0.5);
      // 3 - what the line is: the daily limit
      tl.to("#regA", { opacity: 1, duration: 0.5 }, 8.3);
      show("#lblA", 8.6);
      tl.to("#regR", { opacity: 1, duration: 0.5 }, 8.8);
      show("#lblR", 9.1);
      show("#formula", 9.8, { x: ${sgn * 60} }, 0.5);
      show("#pillA", 10.8, { scale: 0.6 }, 0.35);
      // 4 - the bug: only the line changes
      tl.to("#line", { backgroundColor: "#ff6b5e", scaleX: 2, duration: 0.8, ease: "power1.inOut" }, 13.2);
      tl.fromTo("#glow", { x: ${mx(SQ / 2)}, y: 0, opacity: 1 }, { x: ${mx(SQ)}, y: ${SQ}, opacity: 1, duration: 0.8, ease: "power1.inOut", immediateRender: false }, 13.2);
      tl.to("#glow", { opacity: 0, duration: 0.15 }, 14.0);
      tl.to("#pillA", { scaleY: 0, opacity: 0, duration: 0.12, ease: out }, 14.1);
      tl.fromTo("#pillB", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.14, ease: inn }, 14.22);
      show("#capElse", 14.8);
      tl.to("#ring", { scale: 1.5, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, 15.5);
      hide(["#capElse", "#pillB"], 16.5);
      // 5 - the proof: zoom into the ring until the line is one stripe, one step wide
      hide(["#callout", "#leader", "#lblA", "#lblR", "#formula", "#axX", "#axY"], 16.8);
      tl.to("#sq", { scale: 4, x: ${mx(RING[0]) * -3}, y: ${RING[1] * -3}, duration: 1, ease: "power2.inOut" }, 16.85);
      tl.to("#sqWrap", { opacity: 0, duration: 0.6, ease: "power1.in" }, 17.1);
      tl.set("#zoom", { opacity: 1 }, 16.85);
      tl.fromTo("#zoom", { clipPath: "circle(0px at ${clipAt})" }, { clipPath: "circle(1150px at ${clipAt})", duration: 0.7, ease: "power2.in" }, 17.0);
      // Only the limit's own total is labelled here; the neighbours' totals arrive with the pins.
      tl.to("#zlabels .zmid", { opacity: 1, duration: 0.25, ease: inn }, 17.85);
      tl.fromTo("#ghost", { x: 0, y: 0, opacity: 0.55 }, { x: ${sgn * 236}, duration: 1.3, ease: "power1.inOut" }, 17.9);
      tl.to("#ghost", { y: 190, opacity: 0, duration: 1.1, ease: "power1.in" }, 19.2);
      show("#stat", 19.0, { scale: 0.85 }, 0.4);
      tl.to("#chipA", { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1 }, 20.6);
      hide(["#stat", ".zd"], 22.3);
      // 6 - the remedy: three aimed tests, in value order
      show("#zstep", 22.9, { y: -16 });
      tl.to("#zlabels .zside", { opacity: 1, duration: 0.3, ease: inn }, 22.9);
      show("#term", 23.2, { y: -20 });
      show("#ruleCap", 23.6, { y: 0 });
      [23.8, 24.6, 25.4].forEach((t, i) => {
        tl.fromTo("#pin" + (i + 1), { opacity: 0, y: -220 }, { opacity: 1, y: 0, duration: 0.5, ease: "bounce.out" }, t);
        show("#rc" + i, t + 0.3, { y: 16 }, 0.3);
      });
      tl.to("#zring", { borderStyle: "solid", scale: 1.12, duration: 0.2, ease: "back.out(3)" }, 24.95);
      // 7 - the run on the buggy code: one fails
      show("#bugCap", 28.5, { y: 0 });
      [28.8, 29.3, 29.8].forEach((t, i) => show("#bc" + i, t, { y: 16 }, 0.3));
      tl.fromTo("#flash", { opacity: 0.55 }, { opacity: 0, duration: 0.45, ease: "power1.out", immediateRender: false }, 29.3);
      tl.to("#pin2", { boxShadow: "0 0 0 5px #131519", borderColor: "#131519", duration: 0.15 }, 29.3);
      tl.fromTo("#pin2", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 29.3);
      tl.fromTo(".spk i", { opacity: 1, y: -44 }, { opacity: 0, y: -84, duration: 0.5, ease: "power2.out", immediateRender: false }, 29.3);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 30.6);
      show("#chipB", 31.4, { scale: 0.5 });
      hide(["#zlabels", "#ruleCap", ".zc", "#bugCap", "#stamp", "#term", "#zstep"], 32.9);
      // 8 - the sting: zoom back out; the 24 starter tests sat mid-range
      tl.set("#ring", { opacity: 0 }, 33.2);
      tl.set("#sqPin", { opacity: 1 }, 33.2);
      tl.to("#sqWrap", { opacity: 1, duration: 0.4, ease: "power1.out" }, 33.2);
      tl.to("#sq", { scale: 1, x: 0, y: 0, duration: 0.7, ease: "power2.inOut" }, 33.2);
      tl.to("#zoom", { clipPath: "circle(0px at ${clipAt})", duration: 0.55, ease: "power2.out" }, 33.2);
      tl.set("#zoom", { opacity: 0 }, 33.8);
      show(["#axX", "#axY"], 33.6, { y: 0 }, 0.4);
      show("#clDisc", 33.9, { scale: 0.4 }, 0.3);
      tl.fromTo(".g", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)", stagger: 0.03 }, 34.0);
      tl.fromTo("#arrow", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn, transformOrigin: "${S} 50%" }, 34.4);
      show("#clLabel", 34.2);
      hide(["#clLabel", "#arrow", "#axX", "#axY", "#foot", "#chipA", "#chipB"], 36.9);
      // 9 - the final frame: the whole lesson on one screen, then still
      tl.to("#sqWrap", { x: ${(rtl ? 72 : W - 72 - THUMB) - SQX}, y: ${FT - SQY}, scale: ${(THUMB / SQ).toFixed(5)}, duration: 0.6, ease: "power3.inOut" }, 38.0);
      tl.to("#sqPin", { scale: 1.7, duration: 0.6 }, 38.0);
      tl.to("#clDisc", { borderColor: "rgba(0,0,0,0)", duration: 0.4 }, 38.0);
      show("#thumbCap", 38.5, { y: 12 });
      show("#rr1", 38.8, { y: -30 });
      show("#rr2", 39.3, { y: -30 });
      show("#rr3", 39.8, { y: -30 });
      tl.fromTo("#rrTick", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 40.0);
      show("#f2", 40.4);
      show("#f3", 41.2);
      show("#f4", 41.8);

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
  const totals = v.totals.join(" · ");
  const extra = {
    h2: (t) => `${t}\n${c.callout}`,
    h3: (t) => `${t}\n${c.lblA} · ${c.lblR}\n${c.formula.join(" ")}`,
    h4: (t) => `${t}\n${c.pillB}. ${c.capElse}`,
    h5: (t) => `${t}\n${v.totals[1]}\n${c.stat}`,
    h6: (t) => `${t}\n${c.term} · ${c.step}\n${totals}\n${c.ruleCap}: ${c.ruleVals.join(" · ")}`,
    h7: (t) => `${t}\n${c.bugCap}: ${c.bugVals.map((x, i) => `${x} ${i === 1 ? CROSS : TICK}`).join(" · ")}\n${c.stamp}`,
    h8: (t) => `${t}\n${c.clLabel.join(" ")}`,
  };
  const cues = [[0.1, 3.5, `100,000 ${c.counterLabel}\n${c.bugs} 0\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h9") {
      cues.push([a + 0.05, 40.3, `${c[k]}\n${c.row1} · ${c.row2} · ${c.row3} ${TICK}\n${c.thumbCap.join(" ")}`]);
      cues.push([40.4, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the counter at 100,000, "Bugs found: 0" and the red hook line under the square of dots.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.6, 7.8, 12.6, 16.8, 22.6, 28, 33.2, 37.2, 42.4, 50];
