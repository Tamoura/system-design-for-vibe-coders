// Lesson video: AI Product Management 2.1, "It solved the wrong hour."
// Copy and numbers live in videos/lessons/aipm-2.1.json. One 5-hour bar carries the proof; the
// 2-vs-30-minute test sits in its own panel so minutes and hours never share an axis.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 48, STILL = 41.6; // nothing but the progress rail moves after STILL
// Headline beats: [key, start, end]. Beat 1 (the hook) is on screen from frame 0; h10 is the rule and stays.
const HEADS = [
  ["h2", 3.8, 7], ["h3", 7, 10.4], ["h4", 10.4, 14], ["h5", 14, 21], ["h6", 21, 25.2],
  ["h7", 25.2, 30.6], ["h8", 30.6, 36.6], ["h9", 36.6, 40], ["h10", 40, null],
];
const TICK = "✓";
// The bar: 936 px, four segments with 6 px gaps (918 px of fill: 20% / 30% / 20% / 30%).
const BAR_W = 936, GAP = 6;
const GREY = "#56627a", DIM = "#2a2f39", WARN = "#f2b84b", DARK = "#131519", INK = "#ece9e3";
const sk = (ws) => ws.map((w) => `<i class="sk" style="width:${w}%"></i>`).join("");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const O = rtl ? "100%" : "0";                                   // transform origin on the start side
  const sum = v.hours.reduce((a, b) => a + b, 0);
  const fill = BAR_W - GAP * (v.hours.length - 1);
  const segW = v.hours.map((h) => (fill * h) / sum);
  const segX = segW.map((_, i) => segW.slice(0, i).reduce((a, b) => a + b, 0) + GAP * i);
  const mid = (i) => segX[i] + segW[i] / 2;                       // segment centre, from the start edge
  const px = (n) => `${Math.round(n * 10) / 10}px`;
  const hrs = (x) => (rtl ? `<bdi dir="ltr">~${x}</bdi> ${esc(c.hUnit)}` : `<bdi dir="ltr">~${x} ${esc(c.hUnit)}</bdi>`);
  const tot = (x) => (rtl ? `<bdi dir="ltr">~${x}</bdi>` : `<bdi dir="ltr">~${x} ${esc(c.hUnit)}</bdi>`);
  const TOT = ["", ...v.running.map(tot), iso(c.total)];
  const mins = (n, id) => `<bdi dir="ltr"${id ? ` id="${id}"` : ""}>${n}</bdi>${c.minUnit ? " " + esc(c.minUnit) : ""}`;
  const minsT = (n) => `${n}${c.minUnit ? " " + c.minUnit : ""}`;
  // Layout (px from the top).
  const BAR = 432;                                                // the bar's top in the final frame
  const Y4 = 960 - BAR, Y5 = 430 - BAR, YS = 172 - BAR, Y9 = 715 - BAR;
  const C3 = rtl ? W - 72 - mid(2) : 72 + mid(2);                 // screen x of segment 3's centre
  // The three pages after the flow: natural centre, the corner they park in, and segment 3.
  const PGL = rtl ? 72 : W - 72 - 520, PGT = 640, PGC = [PGL + 260, PGT + 170];
  const park = [rtl ? 150 : W - 150, 106];
  const pages = (id, cls = "", extra = "") => `<div class="pgs ${cls}" id="${id}">${[0, 1, 2].map((i) => `<i class="pg p${i}">${sk([100, 86, 94, 70, 90, 56])}</i>`).join("")}${extra}</div>`;
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(k === "h10" ? c.rule : c[k], "w")}</h2>`).join("\n        ");
  const segs = v.hours.map((h, i) => `<div class="seg" id="sg${i + 1}" style="inset-inline-start:${px(segX[i])};width:${px(segW[i])}"><b class="bd"><bdi dir="ltr">${i + 1}</bdi></b><span class="hr">${hrs(h)}</span>${c.short[i] ? `<span class="sn">${esc(c.short[i])}</span>` : ""}</div>`).join("");
  const legend = c.steps.map((s, i) => `<div class="lg" id="lg${i + 1}"><b class="lb"><bdi dir="ltr">${i + 1}</bdi></b><span>${esc(s)}</span></div>`).join("");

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
        --ink: ${INK}; --muted: #9aa0aa; --line: #2b2f37; --panel: #1b1e24;
        --good: #6cc4a0; --bad: #ff6b5e; --warn: ${WARN};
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
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 186px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h8, #h9 { top: 222px; }
      #h10 { top: 180px; text-align: center; font-size: ${rtl ? 56 : 62}px; line-height: ${rtl ? 1.36 : 1.1}; }
      .abs { position: absolute; opacity: 0; }
      .wrapC { position: absolute; left: 72px; right: 72px; display: flex; justify-content: center; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .sk { display: block; height: 12px; border-radius: 6px; background: #a3a8b1; flex: none; }
      /* three pages: plain rectangles with grey lines */
      .pgs { position: relative; width: 520px; height: 340px; flex: none; }
      .pg { position: absolute; left: 160px; top: 40px; width: 200px; height: 260px; border-radius: 12px; background: #e7e4de; box-shadow: 0 6px 22px rgba(0,0,0,0.45); padding: 28px 22px; display: flex; flex-direction: column; gap: 17px; }
      .pgs.acc .pg { box-shadow: 0 0 0 6px var(--c), 0 6px 22px rgba(0,0,0,0.45); }
      /* 1 - the hook: the chat reply, then the stamp */
      #card { left: 72px; right: 72px; top: 186px; height: 800px; border-radius: 44px; border-end-start-radius: 10px; border: 4px solid var(--c); background: var(--panel); display: flex; flex-direction: column; align-items: center; padding-top: 24px; gap: 6px; }
      #quote { font-size: ${rtl ? 96 : 100}px; line-height: ${rtl ? 1.3 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      #booked { top: 1104px; gap: 20px; align-items: center; opacity: 0; color: var(--c); font-size: ${rtl ? 50 : 50}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .cal { width: 52px; height: 52px; border-radius: 10px; border: 4px solid var(--c); border-top-width: 16px; display: block; flex: none; }
      #stampW { top: 728px; opacity: 0; }
      #stamp { padding: ${rtl ? "4px 44px 14px" : "16px 44px 20px"}; border-radius: 20px; border: 12px double var(--bad); background: rgba(19,21,25,0.88); color: var(--bad); text-align: center; font-size: ${rtl ? 92 : 88}px; line-height: ${rtl ? 1.26 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; }
      #stamp span { display: block; }
      /* 2 - what the demo was: a file in, three pages out */
      #file { ${S}: 72px; top: 660px; width: 280px; height: 300px; border-radius: 0 18px 18px 18px; border-start-start-radius: 0; border: 4px solid #7d838e; background: var(--panel); padding: 40px 30px; display: flex; flex-direction: column; gap: 22px; }
      #file::before { content: ""; position: absolute; ${S}: -4px; top: -34px; width: 130px; height: 34px; border-radius: 14px 14px 0 0; background: #7d838e; }
      #file .sk { height: 14px; background: #6a707b; }
      #arr { ${S}: 374px; top: 804px; width: 86px; height: 8px; border-radius: 4px; background: var(--muted); transform-origin: ${O} 50%; }
      #arr::after { content: ""; position: absolute; ${E}: -8px; top: -16px; border: 20px solid transparent; border-${E}: 0; border-${S}: 26px solid var(--muted); }
      #pg { position: absolute; left: ${PGL}px; top: ${PGT}px; opacity: 0; }
      #qm { position: absolute; ${E}: 0; top: -40px; width: 150px; height: 150px; border-radius: 50%; background: var(--warn); color: ${DARK}; font-family: "Inter", sans-serif; font-size: 112px; line-height: 150px; font-weight: 800; text-align: center; opacity: 0; }
      /* 3 - Rania's question */
      #bub { left: 72px; right: 72px; top: ${rtl ? 520 : 500}px; padding: ${rtl ? "44px 48px 56px" : "56px 48px 62px"}; border-radius: 48px; border-end-start-radius: 10px; border: 4px solid var(--c); background: var(--panel); font-size: ${rtl ? 104 : 100}px; line-height: ${rtl ? 1.36 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      /* 4 - two days, two desks */
      #days { top: 452px; gap: 100px; } #desks { top: 690px; gap: 100px; }
      .day { width: 200px; height: 196px; border-radius: 24px; border: 4px solid #6a707b; border-top: 44px solid var(--c); background: var(--panel); text-align: center; font-family: "Inter", sans-serif; font-size: 112px; line-height: 148px; font-weight: 800; opacity: 0; }
      .desk { width: 200px; display: flex; flex-direction: column; align-items: center; gap: 10px; opacity: 0; }
      .desk i { display: block; width: 66px; height: 66px; border-radius: 50%; background: #7d838e; }
      .desk b { display: block; width: 180px; height: 76px; border-radius: 22px 22px 8px 8px; background: #4a505b; }
      #dot { left: 524px; top: 872px; width: 32px; height: 32px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 8px rgba(var(--c-rgb), 0.25); }
      /* 5-10 - the 5-hour bar (one element from beat 4 to the last frame) */
      #bar { position: absolute; left: 72px; width: ${BAR_W}px; top: ${BAR}px; height: 150px; }
      #outline { position: absolute; inset: 0; border-radius: 16px; border: 4px dashed #6a707b; opacity: 0; }
      .seg { position: absolute; top: 0; bottom: 0; border-radius: 12px; background: ${GREY}; color: var(--ink); padding-top: 40px; display: flex; flex-direction: column; align-items: center; justify-content: center; transform-origin: ${O} 50%; opacity: 0; white-space: nowrap; }
      .bd { position: absolute; ${S}: 10px; top: 10px; width: 40px; height: 40px; border-radius: 50%; background: ${DARK}; color: ${INK}; font-family: "Inter", sans-serif; font-size: 30px; line-height: 40px; font-weight: 800; text-align: center; }
      .hr { font-size: ${rtl ? 44 : 46}px; line-height: 52px; font-weight: 800; }
      .sn { font-size: ${rtl ? 30 : 31}px; line-height: ${rtl ? 46 : 38}px; height: 0; font-weight: 600; opacity: 0; overflow: hidden; }
      #ub { position: absolute; left: 0; right: 0; top: calc(100% + 10px); height: 20px; border: 3px solid #7d838e; border-top: 0; border-radius: 0 0 12px 12px; opacity: 0; }
      .anc { position: absolute; width: 0; height: 0; display: flex; justify-content: center; opacity: 0; }
      .anc > span { flex: none; white-space: nowrap; }
      #tot { inset-inline-start: ${BAR_W / 2}px; top: calc(100% + 36px); opacity: 1; }
      #tot span { font-size: ${rtl ? 46 : 46}px; line-height: 60px; font-weight: 800; }
      .yb { position: absolute; top: -40px; height: 36px; border: 4px solid var(--warn); border-bottom: 0; border-radius: 12px 12px 0 0; transform-origin: 50% 100%; opacity: 0; }
      #ybL { inset-inline-start: ${px((mid(1) + mid(3)) / 2)}; top: ${rtl ? -90 : -88}px; }
      #ybL span { color: var(--warn); font-size: ${rtl ? 31 : 32}px; line-height: 42px; font-weight: 800; }
      #al { position: absolute; inset-inline-start: ${px(mid(2) - 2)}; top: calc(100% + 4px); width: 4px; height: 24px; background: var(--c); transform-origin: 50% 0; opacity: 0; }
      #alL { inset-inline-start: ${px(mid(2))}; top: calc(100% + 32px); }
      #alL span { color: var(--c); font-size: ${rtl ? 31 : 32}px; line-height: 42px; font-weight: 800; }
      #legend { position: absolute; left: 72px; right: 72px; top: 704px; display: flex; flex-direction: column; gap: 22px; }
      .lg { display: flex; align-items: center; gap: 22px; height: 62px; font-size: ${rtl ? 42 : 42}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .lb { width: 52px; height: 52px; flex: none; border-radius: 50%; border: 3px solid currentColor; font-family: "Inter", sans-serif; font-size: 32px; line-height: 46px; font-weight: 800; text-align: center; }
      .big { left: 40px; right: 40px; top: ${rtl ? 1044 : 1056}px; text-align: center; font-size: ${rtl ? 90 : 92}px; line-height: 1.2; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      #c6 { color: var(--c); } #c7 { color: var(--warn); }
      #s7 { left: 72px; right: 72px; top: ${rtl ? 1180 : 1178}px; text-align: center; font-size: ${rtl ? 40 : 40}px; font-weight: 600; color: var(--muted); }
      /* 8 - the test: one balance sheet, minutes on their own scale (30 min = 900 px) */
      #tp { left: 72px; right: 72px; top: ${rtl ? 470 : 440}px; padding: 30px 18px 40px; border-radius: 28px; border: 3px solid #4a505b; background: var(--panel); }
      #tpT { padding: 0 12px; font-size: ${rtl ? 42 : 44}px; line-height: 58px; font-weight: 800; color: var(--muted); opacity: 0; }
      .tl { display: block; padding: 0 12px; margin-top: 36px; font-size: ${rtl ? 42 : 42}px; line-height: 56px; font-weight: 600; opacity: 0; }
      .tbw { position: relative; height: 156px; margin-top: 8px; display: flex; align-items: center; gap: 24px; }
      .tb { display: block; height: 156px; border-radius: 12px; flex: none; transform-origin: ${O} 50%; opacity: 0; }
      #tbA { width: 60px; background: var(--good); }
      #tbB { position: absolute; inset-inline-start: 0; top: 0; width: 900px; background: var(--bad); }
      /* the same number in dark ink, painted on the red bar and revealed with it */
      #tbB::after { content: attr(data-v); position: absolute; inset-inline-end: 28px; top: 0; font-style: normal; font-size: 108px; line-height: 156px; font-weight: 800; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; white-space: nowrap; color: ${DARK}; }
      .tv { font-family: ${font}; font-size: 108px; line-height: 156px; font-weight: 800; letter-spacing: -0.03em; white-space: nowrap; opacity: 0; }
      #tvA { color: var(--good); }
      #tvB { position: absolute; inset-inline-end: 28px; top: 0; color: var(--ink); font-variant-numeric: tabular-nums; }
      #tkA { font-size: 92px; line-height: 156px; opacity: 0; }
      /* 9 - Thursday's slide */
      #slide { left: 72px; top: 548px; width: 936px; height: 334px; border-radius: 20px; border: 4px solid #6a707b; background: rgba(27,30,36,0.7); }
      #mini { position: absolute; ${S}: 92px; top: 580px; width: 156px; height: 102px; opacity: 0; }
      #mini .pgs { position: absolute; left: -182px; top: -119px; }
      #strike { position: absolute; left: -6px; right: -6px; top: 47px; height: 8px; border-radius: 4px; background: var(--bad); transform: rotate(-24deg); }
      /* 10 - the final frame: remedy, question, course */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 652 : 656}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 26 : 26}px; }
      #final > * { opacity: 0; }
      #f1 { align-self: stretch; padding: ${rtl ? "14px 26px 18px" : "18px 26px 20px"}; border-radius: 18px; border: 2px solid #4a505b; border-inline-start: 12px solid var(--good); background: var(--panel); display: flex; flex-direction: column; align-items: flex-start; gap: ${rtl ? 8 : 12}px; }
      .remedy { font-size: ${rtl ? 33 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .pills { display: flex; align-items: center; gap: 16px; }
      .pill { padding: 4px 26px; border-radius: 999px; border: 3px solid var(--good); background: rgba(108,196,160,0.12); color: var(--good); font-size: ${rtl ? 38 : 40}px; line-height: 1.4; font-weight: 800; white-space: nowrap; }
      .pill.r { border-color: var(--bad); background: rgba(255,107,94,0.12); color: var(--bad); }
      .pcap { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "12px 24px 16px" : "18px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 44 : 44}px; line-height: 1.3; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 9 : 10}px; }
      .chip { padding: 6px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; line-height: 1.3; white-space: nowrap; padding: 8px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: ${rtl ? 1.34 : 1.28}; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        ${heads}

        <div class="abs" id="card">${pages("hp")}<div id="quote">${iso(c.quote)}</div></div>
        <div class="wrapC" id="stampW"><div id="stamp">${c.stamp.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>
        <div class="wrapC" id="booked"><i class="cal"></i><span>${esc(c.booked)}</span></div>

        <div class="abs" id="file">${sk([100, 82, 94, 60])}</div>
        <div class="abs" id="arr"></div>
        ${pages("pg", "acc", `<b id="qm">?</b>`)}

        <div class="abs" id="bub">${words(c.q, "w")}</div>

        <div class="wrapC" id="days"><div class="day" id="day1"><bdi dir="ltr">1</bdi></div><div class="day" id="day2"><bdi dir="ltr">2</bdi></div></div>
        <div class="wrapC" id="desks"><div class="desk" id="desk1"><i></i><b></b></div><div class="desk" id="desk2"><i></i><b></b></div></div>
        <div class="abs" id="dot"></div>

        <div class="abs" id="slide"></div>
        <div id="mini">${pages("mp", "acc")}<i id="strike"></i></div>

        <div id="bar">
          <div id="outline"></div>
          ${segs}
          <div id="ub"></div>
          <div class="anc" id="tot"><span id="totT"></span></div>
          ${[1, 3].map((i) => `<div class="yb" style="inset-inline-start:${px(segX[i])};width:${px(segW[i])}"></div>`).join("")}
          <div class="anc" id="ybL"><span>${iso(c.yCall)}</span></div>
          <div id="al"></div>
          <div class="anc" id="alL"><span>${iso(c.aCall)}</span></div>
        </div>
        <div id="legend">${legend}</div>
        <div class="abs big" id="c6">${iso(c.c6)}</div>
        <div class="abs big" id="c7">${iso(c.c7)}</div>
        <div class="abs" id="s7">${esc(c.s7)}</div>

        <div class="abs" id="tp">
          <div id="tpT">${esc(c.panelTitle)}</div>
          <span class="tl" id="tlA">${esc(c.rowA)}</span>
          <div class="tbw"><i class="tb" id="tbA"></i><b class="tv" id="tvA">${mins(v.check)}</b><i class="tk" id="tkA">${TICK}</i></div>
          <span class="tl" id="tlB">${esc(c.rowB)}</span>
          <div class="tbw"><b class="tv" id="tvB">${mins(0, "nB")}</b><i class="tb" id="tbB" data-v="${minsT(0)}"></i></div>
        </div>

        <div id="final">
          <div id="f1">
            <span class="remedy">${esc(c.remedy)}</span>
            <div class="pills"><span class="pill">${iso(c.pillA)}</span><span class="pill r">${iso(c.pillB)}</span></div>
            <span class="pcap">${esc(c.pillCap)}</span>
          </div>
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
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // Background comes to rest with the final frame; only the rail runs to the end.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }
      const fan = (g, t, dur = 0.5) => {
        tl.fromTo(g + " .p0", { x: 0, y: 0, rotation: 0 }, { x: -150, y: 14, rotation: -9, duration: dur, ease: inn }, t);
        tl.fromTo(g + " .p2", { x: 0, y: 0, rotation: 0 }, { x: 150, y: 14, rotation: 9, duration: dur, ease: inn }, t);
      };

      // 1 - the hook: the reply card and its quote are there from the first frame; then the stamp.
      gsap.set("#bar", { y: ${Y4} });
      gsap.set(".seg", { scaleX: 0 });
      gsap.set("#mini .pgs", { scale: 0.3, transformOrigin: "50% 50%" });
      gsap.set(["#mp .p0"], { x: -150, y: 14, rotation: -9 });
      gsap.set(["#mp .p2"], { x: 150, y: 14, rotation: 9 });
      tl.set("#card", { opacity: 1 }, 0);
      tl.fromTo("#card", { scale: 0.95 }, { scale: 1, duration: 0.3, ease: "back.out(2)", transformOrigin: "${O} 100%" }, 0);
      fan("#hp", 0.2);
      tl.fromTo("#booked", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 0.6);
      tl.fromTo("#stamp", { rotation: ${-8 * sgn}, scale: 1.6 }, { rotation: ${-8 * sgn}, scale: 1, duration: 0.2, ease: "power3.in" }, 1.2);
      tl.fromTo("#stampW", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 1.2);
      tl.fromTo("#stampW", { x: 0 }, { x: 9, duration: 0.04, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 1.4);
      tl.to("#card", { opacity: 0.6, duration: 0.25 }, 1.35);
      hide(["#card", "#stampW", "#booked"], 3.55);
      // 2 - what the demo was: a file in, three pages out; the pages park in the corner as the demo marker
      show("#file", 4.0, { x: ${-sgn * 200} }, 0.4);
      tl.fromTo("#arr", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 4.5);
      tl.fromTo("#pg", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 4.8);
      fan("#pg", 4.8);
      hide(["#file", "#arr"], 6.6, 0.2);
      tl.to("#pg", { x: ${park[0] - PGC[0]}, y: ${park[1] - PGC[1]}, scale: 0.3, duration: 0.38, ease: "power2.inOut" }, 6.6);
      // 3 - Rania's question
      show("#bub", 7.5, { y: 300 }, 0.45);
      tl.fromTo("#bub .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.1 }, 7.75);
      tl.fromTo("#qm", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 9.0);
      hide("#bub", 10.15);
      // 4 - two days beside two relationship managers; the empty bar waits for what he finds
      tl.fromTo("#day1", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 10.7);
      tl.fromTo("#day2", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 11.0);
      tl.fromTo("#desk1", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 11.3);
      tl.fromTo("#desk2", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 11.5);
      tl.fromTo("#dot", { opacity: 0, x: ${-150 * sgn} }, { opacity: 1, x: ${-150 * sgn}, duration: 0.2 }, 11.65);
      tl.to("#dot", { x: ${150 * sgn}, duration: 0.6, ease: "power2.inOut" }, 11.9);
      tl.fromTo("#outline", { opacity: 1, clipPath: "${rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)"}" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power1.inOut" }, 13.0);
      hide([".day", ".desk", "#dot"], 13.75, 0.22);
      // 5 - the proof: the 5-hour bar fills step by step, with a running total
      tl.to("#bar", { y: ${Y5}, duration: 0.45, ease: "power2.inOut" }, 14.0);
      tl.to("#outline", { borderColor: "#4a505b", duration: 0.3 }, 14.1);
      tl.fromTo("#ub", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 14.5);
      const TOT = ${JSON.stringify(TOT)}, totT = document.getElementById("totT"), tv = { i: 0 };
      const setTot = () => { const h = TOT[Math.round(tv.i)]; if (totT.innerHTML !== h) totT.innerHTML = h; };
      [14.5, 15.9, 17.3, 18.7].forEach((t, i) => {
        const s = "#sg" + (i + 1);
        tl.fromTo(s, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.45, ease: "power2.out" }, t);
        tl.fromTo(s, { filter: "brightness(1)" }, { filter: "brightness(1.5)", duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t + 0.45);
        tl.fromTo("#lg" + (i + 1), { opacity: 0, x: ${-24 * sgn} }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, t);
        tl.fromTo(tv, { i: i }, { i: i + 1, duration: 0.02, ease: "none", onUpdate: setTot, immediateRender: false }, i < 3 ? t + 0.35 : 19.6);
        tl.fromTo("#totT", { scale: 1.2 }, { scale: 1, duration: 0.25, ease: inn, immediateRender: false }, i < 3 ? t + 0.37 : 19.62);
      });
      hide("#outline", 19.0, 0.3);
      // 6 - the surprise: the demo's glow lands on one ~1 h segment
      tl.to("#pg", { x: ${Math.round(C3 - PGC[0])}, y: ${430 + 75 - PGC[1]}, scale: 0.12, duration: 0.45, ease: "power2.in" }, 21.2);
      tl.to("#pg", { opacity: 0, duration: 0.15 }, 21.5);
      hide(["#ub", "#tot"], 21.6, 0.25);
      tl.to("#sg3", { backgroundColor: "${v.color}", color: "${DARK}", y: -10, boxShadow: "0 0 40px 8px rgba(${rgb(v.color)}, 0.6)", duration: 0.35, ease: inn }, 21.6);
      tl.to(["#sg1", "#sg2", "#sg4"], { backgroundColor: "${DIM}", color: "#7d838e", duration: 0.35 }, 21.6);
      tl.to("#sg1", { boxShadow: "inset 0 0 0 3px #b9bdc5", duration: 0.35 }, 21.6);
      tl.to("#lg3", { color: "${v.color}", duration: 0.3 }, 21.6);
      tl.to(["#lg1", "#lg2", "#lg4"], { opacity: 0.4, duration: 0.3 }, 21.6);
      show("#c6", 22.2, { y: 24 }, 0.4);
      hide("#c6", 24.95, 0.22);
      // 7 - the real target: the two ~1.5 h steps the demo never touched
      tl.to("#sg3", { y: 0, boxShadow: "0 0 0px 0px rgba(${rgb(v.color)}, 0)", duration: 0.3, ease: "power2.inOut" }, 25.2);
      tl.to("#sg1", { boxShadow: "inset 0 0 0 0px #b9bdc5", duration: 0.3 }, 25.2);
      [[2, 25.6], [4, 26.0]].forEach(([n, t]) => {
        tl.to("#sg" + n, { backgroundColor: "${WARN}", color: "${DARK}", duration: 0.25 }, t);
        tl.fromTo("#sg" + n, { filter: "brightness(1)" }, { filter: "brightness(1.35)", duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t + 0.1);
        tl.to("#lg" + n, { opacity: 1, color: "${WARN}", duration: 0.25 }, t);
      });
      tl.fromTo(".yb", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 26.5);
      show("#c7", 26.9, { y: 24 }, 0.4);
      show("#s7", 27.8, { y: 14 }, 0.35);
      hide([".lg", ".yb", "#c7", "#s7", ".bd", ".hr"], 30.35, 0.2);
      tl.to("#bar", { y: ${YS}, height: 28, duration: 0.25, ease: "power2.inOut" }, 30.35);
      tl.to(".seg", { paddingTop: 0, borderRadius: 8, duration: 0.25 }, 30.35);
      // 8 - the test that picks the step: one balance sheet, minutes on their own scale
      show("#tp", 30.8, { y: 30 }, 0.35);
      tl.to("#tpT", { opacity: 1, duration: 0.3 }, 31.0);
      tl.to("#tlA", { opacity: 1, duration: 0.25 }, 31.4);
      tl.fromTo("#tbA", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 31.6);
      tl.fromTo("#tvA", { opacity: 0, x: ${-16 * sgn} }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 31.8);
      tl.to("#tlB", { opacity: 1, duration: 0.25 }, 32.4);
      tl.to("#tvB", { opacity: 1, duration: 0.2 }, 32.6);
      tl.fromTo("#tbB", { opacity: 1, clipPath: "${rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)"}" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "none" }, 32.6);
      const nB = document.getElementById("nB"), tbB = document.getElementById("tbB"), nv = { v: 0 }, UNIT = ${JSON.stringify(c.minUnit ? " " + c.minUnit : "")};
      tl.to(nv, { v: ${v.retype}, duration: 1.4, ease: "none", onUpdate: () => { const n = String(Math.round(nv.v)); nB.textContent = n; tbB.dataset.v = n + UNIT; } }, 32.6);
            tl.fromTo("#tkA", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 34.4);
      hide("#tp", 36.35, 0.22);
      // 9 - the flip: on Thursday's slide the demo is struck out and the bar takes its place
      show("#slide", 36.8, { y: 20 }, 0.3);
      tl.fromTo("#mini", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 37.1);
      tl.fromTo("#strike", { scaleX: 0 }, { scaleX: 1, duration: 0.22, ease: "power2.out" }, 37.3);
      tl.to(["#sg1"], { backgroundColor: "${GREY}", color: "${INK}", duration: 0.3 }, 37.5);
      tl.to("#bar", { y: ${Y9}, height: 150, scale: 0.8, duration: 0.5, ease: "power2.inOut" }, 37.5);
      tl.to(".seg", { borderRadius: 12, duration: 0.5 }, 37.5);
      tl.to(".hr", { opacity: 1, duration: 0.3 }, 37.9);
      tl.to(".sn", { height: ${rtl ? 46 : 38}, opacity: 1, duration: 0.3, ease: inn }, 37.9);
      hide(["#slide", "#mini"], 39.75, 0.22);
      tl.to("#bar", { y: 0, height: 120, scale: 1, duration: 0.5, ease: "power2.inOut" }, 39.75);
      // 10 - the final frame: the whole lesson on one screen, then still
      tl.fromTo(".yb", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn, immediateRender: false }, 40.6);
      tl.fromTo("#ybL", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 40.65);
      tl.fromTo("#al", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 40.8);
      tl.fromTo("#alL", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 40.85);
      show("#f1", 41.0, { y: 20 }, 0.3);
      show("#f2", 41.2, { y: 20 }, 0.3);
      show("#f3", 41.3, { y: 12 }, 0.3);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], ar = lang === "ar";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const hrs = (x) => `~${x} ${c.hUnit}`;
  const mins = (n) => (c.minUnit ? `${n} ${c.minUnit}` : String(n));
  const steps = c.steps.map((s, i) => `${i + 1} ${s}: ${hrs(v.hours[i])}`).join(" · ");
  const short = v.hours.map((h, i) => `${c.short[i] ? c.short[i] + " " : ""}${hrs(h)}`).join(" | ");
  const extra = {
    h2: (t) => t,
    h3: (t) => `${t}\n${ar ? `«${c.q}»` : `“${c.q}”`}`,
    h4: (t) => t,
    h5: (t) => `${t}\n${steps}\n${c.total}`,
    h6: (t) => `${t}\n${c.c6}`,
    h7: (t) => `${t}\n${c.c7}\n${c.s7}`,
    h8: (t) => `${t}\n${c.panelTitle}\n${c.rowA}: ${mins(v.check)} · ${c.rowB}: ${mins(v.retype)}`,
    h9: (t) => `${t}\n${short}`,
  };
  const cues = [[0.1, 3.7, `${c.quote} ${c.booked}\n${c.stamp.join(" ")}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      cues.push([a + 0.05, 43.9, `${c.rule}\n${c.yCall} · ${c.aCall}`]);
      cues.push([44.0, D - 0.2, `${c.remedy} ${c.pillA} · ${c.pillB} (${c.pillCap})\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the reply card with "3 fluent pages.", the Thursday demo, and the stamp "It solved the wrong hour."
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.8, 7, 10.4, 14, 21, 25.2, 30.6, 36.6, 40, 48];
