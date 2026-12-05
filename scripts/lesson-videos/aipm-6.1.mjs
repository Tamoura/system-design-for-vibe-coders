// Lesson video: AI Product Management 6.1, "99.9% accurate. It caught 0 of 100 frauds."
// Copy lives in videos/lessons/aipm-6.1.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.6;
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h3", 9.6, 14], ["h4", 14, 17.2], ["h5", 17.2, 21.8], ["h6", 21.8, 26], ["h7", 26, 34.8], ["h9", 34.8, 40.2], ["h10", 40.2, null],
];
// The field: 40 x 25 = 1,000 cells, 1 cell = 100 transactions (100,000 in all). The fraud equals one cell.
const COLS = 40, ROWS = 25, PITCH = 23.4, CELL = 19.4, GY = 420, GH = ROWS * PITCH - (PITCH - CELL); // 581
const RED_R = 8, RED_C = 26; // row 9, column 27 from the start side
// The 400 alerts as a bar: 80 real (one fifth), 320 false.
const BAR = 936, SOLID = (BAR * 80) / 400; // 187.2

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  const gloss = (s) => iso(s).replace(/\([A-Za-z][^)]*\)/g, (m) => `<span class="nb">${m}</span>`);
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => {
    const r = Math.floor(i / COLS), col = i % COLS;
    return r === RED_R && col === RED_C ? `<i class="gc" id="redCell" data-c="${col}" data-r="${r}"><b></b><b></b></i>` : `<i class="gc gn" data-c="${col}" data-r="${r}"></i>`;
  }).join("");
  const dots = Array.from({ length: 100 }, (_, i) => `<i class="d${i < 80 ? " f" : ""}" data-r="${Math.floor(i / 10)}" data-c="${i % 10}"></i>`).join("");
  // "80 of 100 caught": the fraction is the big part, the word beside it is smaller.
  const big = (s) => esc(s).replace(/(\d+)(\s+\S+\s+)(\d+)/, (_, a, m, b) => `<b><bdi dir="ltr">${a}</bdi>${m}<bdi dir="ltr">${b}</bdi></b>`);
  const leadX = 72 + RED_C * PITCH + CELL / 2 - 1.5;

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
      .nb { white-space: nowrap; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.34 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h10 { text-align: center; font-size: ${rtl ? 50 : 56}px; line-height: ${rtl ? 1.38 : 1.14}; top: ${rtl ? 180 : 188}px; } #h10 .num { color: var(--bad); }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .mf { font-family: "JetBrains Mono", ${font}; }
      /* the pinned problem, opposite the brand row */
      #pin { ${E}: 72px; top: 50px; padding: 10px 20px; border-radius: 14px; border: 3px solid var(--bad); color: var(--bad); background: #24161a; font-size: ${rtl ? 30 : 30}px; font-weight: 800; white-space: nowrap; }
      /* 1 - the business owner's screen */
      #who1 { left: 72px; right: 72px; top: 226px; text-align: center; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #tile { left: 130px; right: 130px; top: 290px; height: 450px; border-radius: 36px; background: var(--panel); border: 4px solid var(--good); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rtl ? 2 : 6}px; }
      #tile small { font-size: ${rtl ? 40 : 42}px; font-weight: 600; color: var(--muted); }
      #tile .tn { font-family: "JetBrains Mono", monospace; direction: ltr; font-size: 200px; line-height: 1.05; font-weight: 500; letter-spacing: -0.04em; }
      #tile .tw { font-size: ${rtl ? 46 : 60}px; font-weight: 800; ${rtl ? "order: 1;" : "order: 3;"} }
      #tile .tn { order: 2; } #tile small { order: 0; }
      #strip { left: 72px; right: 72px; top: 775px; height: 130px; border-radius: 22px; border: 4px solid var(--bad); background: #24161a; color: var(--bad); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 50 : 58}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      #btn { left: 180px; right: 180px; top: 955px; height: 124px; border-radius: 26px; border: 4px solid var(--ink); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 54 : 54}px; font-weight: 800; }
      #cursor { ${E}: 118px; top: 1002px; width: 32px; height: 32px; background: var(--ink); border: 4px solid #131519; outline: 3px solid var(--ink); }
      /* 2 - the one question */
      #mini { ${S}: 72px; top: 200px; width: 610px; padding: 18px 28px 22px; border-radius: 22px; background: var(--panel); border: 4px solid var(--good); }
      #mini small { display: block; font-size: ${rtl ? 32 : 32}px; font-weight: 600; color: var(--muted); }
      #mini span { font-size: ${rtl ? 48 : 56}px; font-weight: 800; }
      #btn2 { ${E}: 72px; top: 226px; width: 290px; height: 110px; border-radius: 22px; border: 4px solid var(--ink); display: flex; align-items: center; justify-content: center; font-size: 42px; font-weight: 800; }
      #qa { position: absolute; left: 72px; right: 72px; top: 420px; display: flex; flex-direction: column; align-items: flex-start; gap: 24px; }
      #qa > * { opacity: 0; }
      #who2 { font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); align-self: flex-end; }
      #bubble { align-self: stretch; padding: ${rtl ? "34px 46px 40px" : "44px 46px 48px"}; border-radius: 44px; border-start-end-radius: 8px; background: var(--panel); border: 4px solid var(--c); font-size: ${rtl ? 78 : 84}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      .bw { display: inline-block; opacity: 0; }
      #pill { padding: 12px 30px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.14); color: var(--c); font-size: ${rtl ? 46 : 48}px; font-weight: 800; }
      #ans { align-self: stretch; text-align: center; color: var(--bad); font-size: ${rtl ? 140 : 150}px; line-height: 1.15; font-weight: ${rtl ? 600 : 500}; }
      /* 3-6 - the field */
      #grid { position: absolute; left: 72px; right: 72px; top: ${GY}px; display: grid; grid-template-columns: repeat(${COLS}, ${CELL}px); gap: ${PITCH - CELL}px; }
      .gc { display: block; width: ${CELL}px; height: ${CELL}px; border-radius: 4px; background: #4a505b; opacity: 0; position: relative; }
      #redCell { z-index: 2; }
      #redCell b { position: absolute; left: -9px; right: -9px; top: 7px; height: 5.4px; border-radius: 3px; background: var(--bad); box-shadow: 0 0 0 2.5px #131519; opacity: 0; display: block; }
      #redCell b:first-child { transform: rotate(45deg); } #redCell b:last-child { transform: rotate(-45deg); }
      #scan { ${S}: 70px; top: ${GY - 8}px; width: 5px; height: ${GH + 16}px; background: var(--ink); border-radius: 3px; box-shadow: 0 0 22px 6px rgba(236,233,227,0.35); }
      #lead { ${S}: ${leadX}px; top: ${GY + RED_R * PITCH + CELL}px; width: 3px; height: ${GH - RED_R * PITCH - CELL + 12}px; background: var(--bad); transform-origin: 50% 0; }
      #redlab { ${E}: 72px; top: ${GY + GH + 10}px; min-width: ${936 + 72 - leadX}px; border-top: 3px solid var(--bad); padding-top: 2px; display: grid; color: var(--bad); font-size: 34px; line-height: 44px; font-weight: 800; white-space: nowrap; }
      #redlab span { grid-area: 1 / 1; justify-self: end; }
      #redB { opacity: 0; }
      #gridCap { ${S}: 72px; top: ${GY + GH + 54}px; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); }
      #counter { ${S}: 72px; top: 357px; height: 54px; padding: 0 20px; border-radius: 12px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 32 : 32}px; font-weight: 600; }
      #cnum { font-family: "JetBrains Mono", monospace; font-size: 38px; color: var(--muted); }
      #eq { left: 72px; right: 72px; top: ${GY + GH + 104}px; display: flex; justify-content: center; gap: 22px; font-size: 62px; line-height: 1.15; opacity: 1; }
      #eq > span { opacity: 0; position: relative; }
      #eq .res { color: var(--good); }
      #eq small { position: absolute; left: -60px; right: -60px; top: 72px; text-align: center; font-family: ${font}; font-size: ${rtl ? 32 : 32}px; font-weight: 600; color: var(--good); letter-spacing: 0; }
      /* 7-8 - a model that alerts */
      #p1 { left: 72px; right: 72px; top: 372px; height: 384px; padding: 24px 28px; border-radius: 24px; background: var(--panel); border: 2px solid var(--line); display: flex; gap: 44px; }
      #dots { display: grid; grid-template-columns: repeat(10, 26px); gap: 8px; align-content: start; flex: none; }
      .d { display: block; width: 26px; height: 26px; border-radius: 50%; border: 3px solid var(--bad); }
      #p1 .tx { flex: 1; display: flex; flex-direction: column; align-items: flex-start; }
      .term { font-size: ${rtl ? 44 : 46}px; font-weight: 800; line-height: 1.2; }
      .pct { font-family: "JetBrains Mono", monospace; direction: ltr; font-size: 100px; line-height: 1.08; font-weight: 500; letter-spacing: -0.03em; }
      #recT .pct, #recT .term { color: var(--c); display: block; }
      #recCount { font-size: ${rtl ? 36 : 38}px; font-weight: 600; opacity: 0; }
      #missed { margin-top: auto; height: 60px; display: flex; align-items: center; gap: 14px; color: var(--bad); font-size: ${rtl ? 38 : 38}px; font-weight: 800; opacity: 0; }
      #missed i { display: block; width: 26px; height: 26px; border-radius: 50%; border: 3px solid var(--bad); }
      #p2 { position: absolute; left: 72px; right: 72px; top: 776px; }
      #precT { display: flex; align-items: baseline; gap: 26px; color: var(--warn); opacity: 0; }
      #bar { margin-top: 6px; height: 100px; display: flex; border-radius: 14px; overflow: hidden; }
      #bar .so { flex: 0 0 ${SOLID}px; background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; }
      #bar .ha { flex: 1; background: repeating-linear-gradient(45deg, rgba(242,184,75,0.75) 0 10px, rgba(242,184,75,0.16) 10px 22px); display: flex; align-items: center; justify-content: center; }
      #bar span { font-family: "JetBrains Mono", monospace; font-size: 56px; font-weight: 500; direction: ltr; }
      #bar .ha span { color: var(--warn); background: #131519; padding: 0 20px; border-radius: 12px; line-height: 72px; }
      #falseA { margin-top: 10px; margin-inline-start: ${SOLID}px; height: 62px; border-top: 4px solid var(--warn); border-inline: 4px solid var(--warn); border-bottom: 0; border-radius: 0; display: flex; align-items: flex-end; justify-content: center; color: var(--warn); font-size: ${rtl ? 38 : 38}px; font-weight: 800; line-height: 1.2; opacity: 0; clip-path: ${rtl ? "inset(0 0 -24px 0)" : "inset(0 0 0 0)"}; }
      #falseA span { background: #131519; padding: 0 16px; transform: translateY(${rtl ? 0 : 6}px); }
      #precCount { margin-top: ${rtl ? 28 : 20}px; font-size: ${rtl ? 38 : 40}px; font-weight: 600; opacity: 0; }
      /* 9 - the ranking */
      #score { position: absolute; left: 72px; right: 72px; top: 510px; display: flex; flex-direction: column; gap: 26px; }
      .srow, .shead { display: grid; grid-template-columns: 56px 1fr 340px 170px; column-gap: 18px; align-items: center; padding: 0 24px; }
      .shead { font-size: ${rtl ? 32 : 32}px; font-weight: 600; color: var(--muted); text-align: center; margin-bottom: -8px; }
      .shead span { opacity: 0; }
      .srow { height: 200px; border-radius: 24px; background: var(--panel); border: 4px solid var(--line); opacity: 0; }
      #sr1 { border-color: var(--good); }
      .rank { font-family: "JetBrains Mono", monospace; font-size: 68px; color: var(--muted); position: relative; text-align: center; direction: ltr; }
      .rank i { position: absolute; left: -4px; right: 0; top: 50%; height: 7px; margin-top: -3px; background: var(--bad); border-radius: 4px; display: block; transform: scaleX(0); }
      .sname { font-size: ${rtl ? 38 : 40}px; font-weight: 800; line-height: 1.2; }
      .sacc { font-family: "JetBrains Mono", monospace; direction: ltr; font-size: 88px; letter-spacing: -0.04em; text-align: center; }
      .scc { font-family: "JetBrains Mono", monospace; direction: ltr; font-size: 100px; letter-spacing: -0.04em; text-align: center; opacity: 0; }
      #cc1 { color: var(--bad); } #cc2 { color: var(--c); }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 346 : 330}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 28 : 14}px; }
      #final > * { opacity: 0; }
      #f0 { display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .fstrip { position: relative; width: 898px; height: 88px; background-image: linear-gradient(to bottom, transparent 7px, #131519 7px), linear-gradient(to right, rgba(108,196,160,0.55) 7px, #131519 7px); background-size: 9px 9px, 9px 9px; ${rtl ? "transform: scaleX(-1);" : ""} }
      .fstrip i { position: absolute; left: ${66 * 9}px; top: ${3 * 9}px; width: 7px; height: 7px; background: var(--bad); box-shadow: 0 0 0 4px #131519, 0 0 0 7px var(--bad); display: block; }
      .fcap { font-size: ${rtl ? 30 : 30}px; font-weight: 600; color: var(--muted); line-height: 1.3; }
      .fboxes { display: flex; gap: 24px; align-self: stretch; }
      .fbox { flex: 1; padding: ${rtl ? "12px 24px 18px" : "16px 24px 18px"}; border-radius: 22px; background: #15171c; display: flex; flex-direction: column; align-items: flex-start; }
      .fbox.b { border: 4px solid var(--bad); } .fbox.m { border: 4px solid var(--c); }
      .fbox h3 { font-size: ${rtl ? 32 : 34}px; font-weight: 800; line-height: 1.25; white-space: nowrap; }
      .fbox .fa { font-size: ${rtl ? 30 : 31}px; font-weight: 600; color: var(--muted); line-height: 1.3; }
      .fbox .fb { font-size: ${rtl ? 34 : 36}px; font-weight: 800; line-height: 1.2; white-space: nowrap; }
      .fbox .fb b { font-family: ${rtl ? font : `"Inter", sans-serif`}; font-size: ${rtl ? 52 : 56}px; font-weight: ${rtl ? 600 : 800}; }
      .fbox.b .fb { color: var(--bad); } .fbox.m .fb { color: var(--c); }
      .fchips { align-self: stretch; display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
      .fchips span { padding: 4px ${rtl ? 11 : 16}px; border-radius: 999px; font-size: 30px; font-weight: 600; white-space: nowrap; line-height: 1.3; }
      .fchips .p { border: 2px solid var(--warn); color: var(--warn); } .fchips .r { border: 2px solid var(--c); color: var(--c); }
      .fbox .fs { margin-top: 6px; font-size: ${rtl ? 28 : 27}px; font-weight: 600; color: var(--muted); white-space: nowrap; line-height: 1.3; }
      .remedy { font-size: ${rtl ? 37 : 36}px; font-weight: 600; color: var(--c); white-space: nowrap; line-height: 1.25; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "12px 24px 16px" : "14px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.08); border: 3px solid var(--c); color: var(--ink); font-size: ${rtl ? 38 : 38}px; line-height: ${rtl ? 1.35 : 1.22}; font-weight: 600; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 10 : 8}px; }
      .chip { padding: ${rtl ? "4px 24px 6px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 9px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div class="abs" id="pin">${esc(c.pin)} <bdi dir="ltr">0 / 100</bdi></div>

        ${heads}

        <div class="abs" id="who1">${esc(c.who1)}</div>
        <div class="abs" id="tile"><small>${esc(c.tileCap)}</small><span class="tn">99.9%</span><span class="tw">${gloss(c.tileWord)}</span></div>
        <div class="abs" id="strip"><span>${iso(c.strip)}</span></div>
        <div class="abs" id="btn">${esc(c.btn)}</div>
        <div class="abs" id="cursor"></div>

        <div class="abs" id="mini"><small>${esc(c.miniCap)}</small><span>${iso(c.miniLine)}</span></div>
        <div class="abs" id="btn2">${esc(c.btn)}</div>
        <div id="qa">
          <div id="who2">${esc(c.who2)}</div>
          <div id="bubble">${words(c.q, "bw")}</div>
          <div id="pill">${gloss(c.pill)}</div>
          <div id="ans" class="mf">${iso(c.ans)}</div>
        </div>

        <div id="grid">${cells}</div>
        <div class="abs" id="scan"></div>
        <div class="abs" id="lead"></div>
        <div class="abs" id="redlab"><span id="redA">${iso(c.redA)}</span><span id="redB">${iso(c.redB)}</span></div>
        <div class="abs" id="gridCap">${iso(c.gridCap)}</div>
        <div class="abs" id="counter"><span>${esc(c.counter)}</span><bdi dir="ltr" id="cnum">0</bdi></div>
        <div class="abs mono" id="eq" dir="ltr"><span id="eqA">0</span><span class="eqt">÷</span><span class="eqt">100,000</span><span class="eqt">=</span><span class="eqt res">99.9%<small dir="${rtl ? "rtl" : "ltr"}">${esc(c.eqLabel)}</small></span></div>

        <div class="abs" id="p1">
          <div id="dots">${dots}</div>
          <div class="tx">
            <div id="recT"><span class="term">${gloss(c.recall)}</span><span class="pct">80%</span></div>
            <div id="recCount">${iso(c.recallCount)}</div>
            <div id="missed"><i></i><span>${iso(c.missed)}</span></div>
          </div>
        </div>
        <div id="p2">
          <div id="precT"><span class="term">${gloss(c.precision)}</span><span class="pct">20%</span></div>
          <div id="bar" style="opacity:0"><div class="so"><span>80</span></div><div class="ha"><span>320</span></div></div>
          <div id="falseA"><span>${iso(c.falseAlerts)}</span></div>
          <div id="precCount">${iso(c.precCount)}</div>
        </div>

        <div id="score">
          <div class="shead"><i></i><i></i><span id="shA">${esc(c.colAcc)}</span><span id="shC">${esc(c.colCaught)}</span></div>
          <div class="srow" id="sr1"><div class="rank">1<i id="strike"></i></div><div class="sname">${esc(c.row1)}</div><div class="sacc">99.9%</div><div class="scc" id="cc1">0</div></div>
          <div class="srow" id="sr2"><div class="rank">2</div><div class="sname">${esc(c.row2)}</div><div class="sacc">99.66%</div><div class="scc" id="cc2">80</div></div>
        </div>

        <div id="final">
          <div id="f0"><div class="fstrip"><i></i></div><div class="fcap">${iso(c.stripCap)}</div></div>
          <div class="fboxes" id="f1">
            <div class="fbox b"><h3>${iso(c.c1Title)}</h3><div class="fa">${iso(c.c1Acc)}</div><div class="fb">${big(c.c1Big)}</div></div>
            <div class="fbox m"><h3>${iso(c.c2Title)}</h3><div class="fa">${iso(c.c2Acc)}</div><div class="fb">${big(c.c2Big)}</div><div class="fchips"><span class="p">${iso(c.chipP)}</span><span class="r">${iso(c.chipR)}</span></div><div class="fs">${iso(c.c2Small)}</div></div>
          </div>
          <div class="remedy" id="f2">${esc(c.remedy)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", COL = "${v.color}", DIR = ${dir};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the business owner's screen: one tile, already there on the first frame
      tl.set(["#who1", "#tile"], { opacity: 1 }, 0);
      tl.fromTo("#tile", { scale: 0.96 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#strip", { opacity: 0, y: 90 }, { opacity: 1, y: 0, duration: 0.2, ease: "back.out(2.5)" }, 1.3);
      tl.fromTo("#strip", { x: 0 }, { x: 12, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 1.5);
      tl.to("#tile", { borderColor: BAD, duration: 0.15 }, 1.3);
      show("#btn", 3.0, { y: 20 }, 0.35);
      tl.fromTo("#btn", { scale: 1 }, { scale: 1.04, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 3.5);
      tl.fromTo("#cursor", { opacity: 0, x: 220 * DIR, y: 60 }, { opacity: 1, x: 0, y: 0, duration: 0.9, ease: "power2.out" }, 3.4);
      // 2 - the one question: the problem is pinned, the tile shrinks, the data scientist asks
      tl.to("#strip", { opacity: 0, scale: 0.3, y: -700, x: 300 * DIR, duration: 0.4, ease: "power2.in" }, 4.8);
      hide(["#who1", "#btn", "#cursor"], 4.8);
      tl.to("#tile", { opacity: 0, scale: 0.5, y: -230, duration: 0.3, ease: "power2.in" }, 4.8);
      show("#pin", 5.1, { scale: 0.5 }, 0.3);
      show("#mini", 5.05, { scale: 0.9, y: 0 }, 0.3);
      tl.fromTo("#btn2", { opacity: 0 }, { opacity: 0.4, duration: 0.3 }, 5.05);
      show("#who2", 5.2, { y: 0 }, 0.3);
      show("#bubble", 5.2, { x: 90 * DIR, y: 0 }, 0.4);
      tl.fromTo(".bw", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: ${(1.4 / (c.q.split(/\s+/).length - 1)).toFixed(3)} }, 5.4);
      show("#pill", 7.3, { scale: 0.6, y: 0 }, 0.25);
      tl.fromTo("#pin", { scale: 1 }, { scale: 1.15, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, 7.7);
      tl.fromTo("#ans", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 7.7);
      // 3 - the field: 1,000 cells, one of them is all the fraud
      hide(["#mini", "#btn2"], 9.3);
      hide(["#who2", "#bubble", "#pill", "#ans"], 9.5, 0.3);
      tl.fromTo(".gc", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none", stagger: (i, t) => ((+t.dataset.c + +t.dataset.r) / ${COLS + ROWS - 2}) * 1.2 }, 9.8);
      tl.to("#redCell", { backgroundColor: BAD, duration: 0.15 }, 11.8);
      tl.fromTo("#redCell", { scale: 1 }, { scale: 2.2, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 11.8);
      tl.fromTo("#lead", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: "power2.out" }, 12.0);
      show("#redlab", 12.3, { y: 0 }, 0.3);
      show("#gridCap", 12.4, { y: 0 }, 0.4);
      // 4 - the model does nothing: zero alerts, the scan changes no cell
      show("#counter", 14.3, { y: 0 }, 0.25);
      tl.set("#cnum", { opacity: 0 }, 14.3);
      tl.set("#cnum", { opacity: 1 }, 14.6);
      tl.set("#cnum", { opacity: 0 }, 14.72);
      tl.set("#cnum", { opacity: 1 }, 14.84);
      tl.set("#cnum", { opacity: 0 }, 14.96);
      tl.set("#cnum", { opacity: 1 }, 15.08);
      tl.fromTo("#scan", { opacity: 0, x: 0 }, { opacity: 1, duration: 0.15 }, 14.8);
      tl.fromTo("#scan", { x: 0 }, { x: 936 * DIR, duration: 1.8, ease: "none", immediateRender: false }, 14.8);
      hide("#scan", 16.5, 0.15);
      // 5 - why the score is high: 999 quiet cells are "right"
      tl.to(".gn", { backgroundColor: GOOD, duration: 0.2, ease: "none", stagger: (i, t) => (+t.dataset.c / ${COLS - 1}) * 1.2 }, 17.8);
      const cnt = { v: 0 }, eqA = document.getElementById("eqA");
      tl.set("#eqA", { opacity: 1 }, 17.8);
      tl.to(cnt, { v: 99900, duration: 1.4, ease: "none", onUpdate: () => { eqA.textContent = (Math.round(cnt.v / 100) * 100).toLocaleString("en-US"); } }, 17.8);
      tl.to("#redCell b", { opacity: 1, duration: 0.2, stagger: 0.12 }, 18.6);
      tl.fromTo("#pin", { scale: 1 }, { scale: 1.15, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, 18.6);
      tl.fromTo("#eq .eqt", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.2 }, 19.8);
      // 6 - the mechanism: fraud is rare, so the green majority sets the score
      tl.to(".gn", { opacity: 0.4, duration: 0.4 }, 22.6);
      tl.to("#redCell", { scale: 2, duration: 0.3, ease: "back.out(3)" }, 22.6);
      tl.to("#redCell", { scale: 2.5, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 23.0);
      tl.to("#redA", { opacity: 0, duration: 0.25 }, 22.6);
      tl.to("#redB", { opacity: 1, duration: 0.3 }, 22.85);
      // 7 - a model that alerts, part 1: recall
      tl.to(["#grid", "#lead", "#redlab", "#gridCap", "#counter", "#eq"], { opacity: 0, scale: 0.94, duration: 0.5, ease: out }, 26.0);
      // the pinned "Caught 0 / 100" belongs to the never-alert model: off while Model A is on screen, back for the ranking
      tl.to("#pin", { opacity: 0, duration: 0.3, ease: out }, 26.0);
      tl.to("#pin", { opacity: 1, duration: 0.3, ease: inn }, 34.9);
      show("#p1", 27.0, { y: 30 }, 0.4);
      tl.to(".d.f", { backgroundColor: COL, borderColor: COL, duration: 0.15, stagger: (i, t) => +t.dataset.r * 0.125 + +t.dataset.c * 0.01 }, 27.4);
      tl.fromTo("#recCount", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 28.5);
      tl.fromTo("#missed", { opacity: 0, x: 20 * DIR }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 29.2);
      // 8 - part 2: precision. 80 of the 400 alerts were fraud; 320 were not
      tl.fromTo("#precT", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 30.4);
      tl.set("#bar", { opacity: 1 }, 30.5);
      tl.fromTo("#bar", { clipPath: "${rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)"}" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.0, ease: "power1.inOut" }, 30.5);
      tl.fromTo("#precCount", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 31.7);
      tl.fromTo("#falseA", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 32.4);
      // 9 - the sting: ranked by accuracy, the silent model is first
      tl.to(["#p1", "#precT", "#bar", "#falseA", "#precCount"], { opacity: 0, y: -40, duration: 0.3, ease: out }, 34.5);
      tl.to("#shA", { opacity: 1, duration: 0.3 }, 35.4);
      show("#sr1", 35.4, { y: 30 });
      show("#sr2", 35.9, { y: 30 });
      tl.to("#shC", { opacity: 1, duration: 0.3 }, 37.6);
      tl.fromTo("#cc2", { opacity: 0, x: 60 * DIR }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 37.6);
      tl.to("#pin", { y: 570, scale: 0.6, opacity: 0, duration: 0.4, ease: "power2.in" }, 37.6);
      tl.fromTo("#cc1", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 37.95);
      tl.to("#sr1", { borderColor: BAD, duration: 0.2 }, 37.6);
      tl.to("#strike", { scaleX: 1, duration: 0.3, ease: "power2.out" }, 37.6);
      // 10 - the final frame: the whole lesson, then still from 42.6
      hide(["#sr1", "#sr2", "#shA", "#shC"], 39.9);
      show("#f1", 40.5, { y: 24 }, 0.5);
      show("#f0", 41.2, { y: 0 }, 0.35);
      show("#f2", 41.6, { y: 16 }, 0.35);
      show("#f3", 42.0, { y: 16 }, 0.3);
      show("#f4", 42.3, { y: 16 }, 0.3);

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
  const tile = lang === "ar" ? `${c.tileCap} · ${c.tileWord} 99.9%` : `${c.tileCap} · 99.9% ${c.tileWord}`;
  const cues = [
    [0.1, 1.3, `${c.who1}\n${tile}`],
    [1.3, 4.7, `${tile}\n${c.strip}`],
    [5.2, 7.2, `${c.who2}: ${c.q}`],
    [7.3, 9.5, `${c.q}\n${c.pill} · ${c.ans}`],
    [9.65, 13.9, `${c.h3}\n${c.gridCap}`],
    [14.05, 17.1, `${c.h4}\n${c.counter} 0`],
    [17.25, 21.7, `${c.h5}\n99,900 ÷ 100,000 = 99.9%`],
    [21.85, 25.9, `${c.h6}\n${c.redB}`],
    [26.05, 30.3, `${c.h7}\n${c.recall} 80% · ${c.recallCount} · ${c.missed}`],
    [30.4, 34.7, `${c.precision} 20% · ${c.precCount}\n${c.falseAlerts}`],
    [34.85, 40.1, `${c.h9}\n${c.row1}: 99.9% · 0 | ${c.row2}: 99.66% · 80`],
    [40.25, 43.3, `${c.h10}\n${c.c1Title}: ${c.c1Big} · ${c.c2Title}: ${c.c2Big}`],
    [43.4, D - 0.2, `${c.remedy}\n${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the tile, the red line under it and the Launch? button.
export const coverAt = 4.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.8, 7.3, 9.6, 14, 17.2, 21.8, 26, 30.4, 34.8, 40.2, 43.4, 49.6];
