// Lesson video 3: Software Testing 6.1, "Green, with a broken lock on the door".
// Copy lives in videos/lessons/testing-6.1.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.0;
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4, 8.4], ["h3", 8.4, 12.6], ["h4", 12.6, 17.4], ["h5", 17.4, 22], ["h6", 22, 27],
  ["h7", 27, 30.6], ["h8", 30.6, 34.6], ["h9", 34.6, 38.4], ["h10", 38.4, null],
];
const TICK = "✓", CROSS = "✗", DASH = "–";
// The grid: 24 tiles, 6 x 4. Tile 17 in reading order (row 3, column 5 from the start side) is the skipped test.
const N = 24, COLS = 6, GREY = 16, TILE = 84, GAP = 10, PITCH = TILE + GAP;
const GRID_X = 72, GRID_Y = 468, SMALL = 0.78, BIG = 1.2, BIG_DY = 170, DY3 = 60;
const STRIP_Y = 380, STRIP_H = 72, CARD_Y = 850;

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const X = (x) => (rtl ? W - x : x); // mirror a stage x coordinate
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  const barText = (id) => `<bdi dir="ltr" class="bt"${id ? ` id="${id}"` : ""}><i class="tk">${TICK}</i> ${esc(v.bar)}</bdi>`;
  const lock = (id, cls = "") => `<span class="lock ${cls}"${id ? ` id="${id}"` : ""}><i class="sh"></i><i class="bd"></i></span>`;
  const tiles = Array.from({ length: N }, (_, i) => i === GREY
    ? `<div class="tile gy" id="gt"><i class="tk" id="gDash">${DASH}</i><i class="tk" id="gCross">${CROSS}</i><span id="ring"></span></div>`
    : `<div class="tile g"><i class="tk">${TICK}</i></div>`).join("");
  const mini = Array.from({ length: N }, (_, i) => i === GREY
    ? `<div class="mt gy"><i></i></div>`
    : `<div class="mt"><i></i></div>`).join("");
  // Grey tile centre on the stage (before mirroring) for a grid scale s and a vertical shift dy.
  const col = GREY % COLS, row = Math.floor(GREY / COLS);
  const tileAt = (s, dy = 0) => [GRID_X + (col * PITCH + TILE / 2) * s, GRID_Y + dy + (row * PITCH + TILE / 2) * s];
  const [tx, ty] = tileAt(SMALL);
  const [, tyBig] = tileAt(BIG, BIG_DY);
  const [, ty1] = tileAt(1);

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #7b828e;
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
      #h7 { font-size: ${rtl ? 70 : 76}px; line-height: ${rtl ? 1.35 : 1.1}; }
      #h8 { color: var(--c); }
      #h10 { text-align: center; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .bt { font-family: "JetBrains Mono", monospace; font-weight: 500; white-space: nowrap; display: inline-block; }
      /* the padlock: a rectangle body and an arc shackle, swung open */
      .lock { position: relative; display: inline-block; width: 1em; height: 1.3em; color: var(--bad); flex: none; }
      .lock .bd { position: absolute; left: 0; bottom: 0; width: 1em; height: 0.7em; border-radius: 0.13em; background: currentColor; }
      .lock .sh { position: absolute; left: 0.2em; top: 0.02em; width: 0.6em; height: 0.62em; border: 0.13em solid currentColor; border-bottom: 0; border-radius: 0.3em 0.3em 0 0; transform-origin: 100% 100%; transform: rotate(32deg); }
      /* 1 - the agent's report over a green bar */
      #sender { left: 72px; right: 72px; top: 330px; text-align: center; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #bubble { left: 72px; right: 72px; top: 400px; padding: 60px 30px; border-radius: 44px; border-end-start-radius: 8px; background: #1f2a24; border: 4px solid var(--good); text-align: center; font-size: ${rtl ? 78 : 84}px; line-height: 1.15; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; transform-origin: 50% 0; opacity: 1; }
      #bar { left: 72px; right: 72px; top: 700px; height: 130px; border-radius: 18px; background: var(--good); color: #10231b; display: flex; align-items: center; justify-content: center; font-size: 54px; opacity: 1; clip-path: inset(0% ${rtl ? "0% 0% 100%" : "100% 0% 0%"}); }
      #sk { position: relative; display: inline-block; }
      #skUl { position: absolute; left: 0; right: 0; bottom: -8px; height: 7px; border-radius: 4px; background: #d92b1c; transform-origin: 0 50%; transform: scaleX(0); display: block; }
      #hook { left: 72px; right: 72px; top: 905px; text-align: center; font-size: ${rtl ? 94 : 84}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; color: var(--bad); text-wrap: balance; opacity: 1; }
      /* 2 - the guess */
      #thought { left: 72px; right: 72px; top: 716px; padding: 32px 36px; border-radius: 22px; border: 4px dashed var(--warn); background: rgba(242,184,75,0.08); font-size: ${rtl ? 54 : 54}px; line-height: ${rtl ? 1.45 : 1.25}; font-weight: 600; text-align: center; text-wrap: balance; }
      #btn { ${E}: 72px; top: 985px; padding: 26px 60px; border-radius: 20px; border: 4px solid var(--good); background: rgba(108,196,160,0.1); color: var(--good); font-size: ${rtl ? 46 : 46}px; font-weight: 800; white-space: nowrap; }
      #cursor { position: absolute; left: 0; top: 0; width: 46px; height: 62px; opacity: 0; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.7)); }
      #cursor i { display: block; width: 100%; height: 100%; background: #fff; clip-path: polygon(0 0, 0 78%, 22% 60%, 38% 95%, 54% 88%, 38% 55%, 70% 55%); }
      /* 3 - the docked strip and the 24 tiles */
      #strip { left: 72px; right: 72px; top: ${STRIP_Y}px; height: ${STRIP_H}px; display: flex; gap: 14px; }
      #sq { flex: none; width: 320px; border-radius: 16px; border: 3px solid var(--good); background: #1f2a24; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 800; white-space: nowrap; }
      #sbar { flex: 1; position: relative; overflow: hidden; border-radius: 14px; background: var(--good); color: #10231b; display: flex; align-items: center; justify-content: flex-start; padding: 0 22px; font-size: 32px; }
      #sbarRed { position: absolute; inset: 0; background: var(--bad); opacity: 0; display: block; }
      #sbarFail { position: absolute; ${S}: 22px; top: 0; bottom: 0; display: flex; align-items: center; color: #2a0d0a; font-weight: 500; opacity: 0; }
      #sLock { position: absolute; ${E}: 20px; top: 14px; font-size: 32px; color: #c2281b; opacity: 0; }
      #grid { position: absolute; ${S}: ${GRID_X}px; top: ${GRID_Y}px; display: grid; grid-template-columns: repeat(${COLS}, ${TILE}px); gap: ${GAP}px; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .tile { position: relative; width: ${TILE}px; height: ${TILE}px; border-radius: 16px; border: 3px solid var(--good); background: rgba(108,196,160,0.2); color: var(--good); display: grid; place-items: center; font-size: 42px; opacity: 0; }
      .tile .tk { grid-area: 1 / 1; }
      .tile.gy { border-color: var(--grey); background: #2a2e36; color: #c3c8d0; }
      #gCross { opacity: 0; color: #2a0d0a; font-size: 50px; }
      #ring { position: absolute; inset: -11px; border-radius: 22px; border: 5px solid var(--warn); opacity: 0; display: block; }
      #ytRows { position: absolute; ${E}: 72px; top: ${Math.round(ty1) + DY3 - 68}px; width: 346px; display: flex; flex-direction: column; gap: 12px; }
      .yt { height: 62px; padding: 0 16px; border-radius: 12px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 8px solid var(--good); display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 32 : 30}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .yt .tk { font-size: 36px; color: var(--good); }
      .yt.t { border-inline-start-color: var(--grey); } .yt.t .tk { color: #c3c8d0; }
      /* 4-6 - the detail card, the added line, the bug */
      #card { left: 72px; right: 72px; top: ${CARD_Y}px; padding: 46px 30px 24px; border-radius: 20px; background: var(--panel); border: 4px solid var(--grey); transform-origin: ${rtl ? "62%" : "38%"} 0; }
      .tn { font-family: "JetBrains Mono", monospace; direction: ltr; text-align: left; font-size: 34px; line-height: 46px; color: #c9cdd4; white-space: nowrap; clip-path: inset(0% 100% 0% 0%); }
      #crule { margin-top: 12px; font-size: ${rtl ? 38 : 37}px; line-height: 1.35; font-weight: 600; opacity: 0; }
      #addRow { position: absolute; ${S}: 24px; ${E}: 24px; top: -34px; height: 64px; border-radius: 12px; background: #2b2f38; border: 2px solid #565c68; display: flex; align-items: center; gap: 16px; padding: 0 20px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; white-space: nowrap; overflow: hidden; opacity: 0; }
      #addRow b { font-family: "JetBrains Mono", monospace; font-size: 40px; color: var(--c); }
      #addRow .mono { font-size: 30px; color: #c9cdd4; }
      #sweep { position: absolute; top: 0; bottom: 0; left: 0; width: 34%; background: linear-gradient(90deg, rgba(var(--c-rgb), 0), rgba(var(--c-rgb), 0.45), rgba(var(--c-rgb), 0)); opacity: 0; display: block; }
      #bugBox { left: 72px; right: 72px; top: 1104px; height: 108px; padding: 0 30px; border-radius: 18px; border: 4px solid var(--bad); background: rgba(255,107,94,0.1); display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 39 : 38}px; font-weight: 600; }
      #bugBox .lock { font-size: 46px; }
      #still { ${E}: 72px; top: ${GRID_Y + 6}px; width: 450px; display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 38 : 36}px; font-weight: 800; color: var(--bad); }
      #still i { width: 18px; height: 18px; border-radius: 50%; background: var(--bad); flex: none; display: block; }
      /* 7 - the sting */
      #bigBar { left: 72px; right: 72px; top: 820px; height: 164px; border-radius: 22px; background: var(--good); color: #10231b; display: flex; align-items: center; justify-content: space-between; padding: 0 40px; font-size: 48px; }
      #bigLock { font-size: 92px; color: #d92b1c; opacity: 0; }
      #bugBig { left: 72px; right: 72px; top: 1030px; text-align: center; font-size: ${rtl ? 66 : 72}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; color: var(--bad); text-wrap: balance; }
      /* 8 - the reviewer's question, answered by the grey tile */
      #thisOne { ${E}: 72px; top: ${Math.round(tyBig) - 62}px; width: 252px; font-size: ${rtl ? 40 : 40}px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 800; color: var(--warn); }
      #thisOne span { display: block; white-space: nowrap; }
      /* 9 - a claim, not evidence */
      #stampWrap { position: absolute; ${E}: ${rtl ? 60 : 92}px; top: 672px; }
      #stamp { padding: 14px 30px 16px; border: 7px double var(--warn); border-radius: 18px; color: var(--warn); background: #2a2314; font-size: ${rtl ? 54 : 44}px; font-weight: 800; white-space: nowrap; text-transform: uppercase; line-height: 1.2; opacity: 0; }
      #evid { left: 119px; right: 119px; top: 850px; height: 320px; border-radius: 30px; border: 5px dashed #5a606c; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 66 : 68}px; font-weight: 800; color: var(--muted); }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 338 : 352}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 18 : 15}px; }
      .fi { opacity: 0; }
      .pic { display: flex; align-items: center; justify-content: center; gap: 30px; padding: 16px 22px; border-radius: 22px; background: #15171c; border: 3px solid var(--line); }
      .mini { display: grid; grid-template-columns: repeat(${COLS}, 38px); gap: 5px; flex: none; }
      .mt { position: relative; width: 38px; height: 38px; border-radius: 7px; background: rgba(108,196,160,0.25); border: 2px solid var(--good); display: grid; place-items: center; }
      .mt > i { width: 9px; height: 17px; border: solid var(--good); border-width: 0 3px 3px 0; transform: translateY(-2px) rotate(45deg); display: block; }
      .mt.gy { background: #2a2e36; border-color: var(--grey); outline: 3px solid var(--warn); outline-offset: 2px; }
      .mt.gy > i { width: 14px; height: 3px; border: 0; background: #c3c8d0; transform: none; }
      .eq { font-family: "JetBrains Mono", monospace; font-size: 36px; white-space: nowrap; direction: ltr; }
      .eq u { text-decoration: none; color: #c3c8d0; border-bottom: 5px solid var(--warn); padding-bottom: 3px; }
      .cap { text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .rem { padding: ${rtl ? "12px 22px 16px" : "14px 22px 16px"}; border-radius: 22px; background: #15171c; border: 3px solid var(--line); }
      .rem h3 { font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 800; color: var(--c); }
      .rrow { display: flex; align-items: center; gap: 14px; margin-top: ${rtl ? 6 : 7}px; font-size: ${rtl ? 34 : 31}px; line-height: 1.3; font-weight: 600; }
      .rrow b { flex: none; width: 38px; height: 38px; border-radius: 50%; border: 2px solid var(--c); color: var(--c); font-family: "Inter", sans-serif; font-size: 30px; line-height: 34px; text-align: center; font-weight: 800; }
      .team { margin-top: ${rtl ? 6 : 8}px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; color: var(--muted); letter-spacing: ${rtl ? 0 : "-0.01em"}; }
      .ask { text-align: center; padding: ${rtl ? "12px 20px 16px" : "14px 20px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 40 : 37}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 8 : 9}px; }
      .chip { padding: ${rtl ? "6px 24px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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

        <div class="abs" id="sender">${esc(c.sender)}</div>
        <div class="abs" id="bubble">${esc(c.quote)}</div>
        <div class="abs" id="bar"><bdi dir="ltr" class="bt"><i class="tk">${TICK}</i> 23 passed, <span id="sk">1 skipped<u id="skUl"></u></span></bdi></div>
        <div class="abs" id="hook">${words(c.hook, "w")}</div>

        <div class="abs" id="thought">${esc(c.thought)}</div>
        <div class="abs" id="btn">${esc(c.approve)}</div>

        <div class="abs" id="strip">
          <div id="sq">${esc(c.quote)}</div>
          <div id="sbar">${barText("sbarTxt")}<span id="sbarRed"></span><bdi dir="ltr" class="bt" id="sbarFail"><i class="tk">${CROSS}</i>&nbsp;1 failed</bdi>${lock("sLock")}</div>
        </div>
        <div id="grid">${tiles}</div>
        <div id="ytRows">
          <div class="yt" id="yt1"><span>${esc(c.yesterday)}</span><i class="tk">${TICK}</i></div>
          <div class="yt t" id="yt2"><span>${esc(c.today)}</span><i class="tk">${DASH}</i></div>
        </div>

        <div class="abs" id="card">
          <div class="tn" id="tn0">${esc(v.testName[0])}</div>
          <div class="tn" id="tn1">${esc(v.testName[1])}</div>
          <div id="crule">${esc(c.rule)}</div>
          <div id="addRow"><b>+</b><span>${esc(c.added)} <bdi dir="ltr" class="mono">${esc(c.reason)}</bdi></span><span id="sweep"></span></div>
        </div>
        <div class="abs" id="bugBox"><span>${esc(c.bug)}</span>${lock("")}</div>
        <div class="abs" id="still"><i></i><span>${esc(c.still)}</span></div>

        <div class="abs" id="bigBar">${barText("")}${lock("bigLock")}</div>
        <div class="abs" id="bugBig">${esc(c.bugShort)}</div>

        <div class="abs" id="thisOne"><span>${esc(c.thisOne[0])}</span><span>${esc(c.thisOne[1])}</span></div>

        <div id="stampWrap"><div id="stamp">${esc(c.stamp)}</div></div>
        <div class="abs" id="evid">${esc(c.evidence)}</div>

        <div id="final">
          <div class="pic fi" id="f1">
            <div class="mini">${mini}</div>
            <div class="eq">24 = 23 passed + <u>1 skipped</u></div>
          </div>
          <div class="cap fi" id="f2">${iso(c.caption)}</div>
          <div class="rem fi" id="f3">
            <h3>${esc(c.remedy)}</h3>
            <div class="rrow fi" id="f3a"><b>1</b><span>${esc(c.r1)}</span></div>
            <div class="rrow fi" id="f3b"><b>2</b><span>${esc(c.r2)}</span></div>
            <div class="rrow fi" id="f3c"><b>3</b><span>${esc(c.r3)}</span></div>
            <div class="team fi" id="f3t">${esc(c.team)}</div>
          </div>
          <div class="ask fi" id="f4">${esc(c.ask)}</div>
          <div class="meta fi" id="f5">
            <span class="chip">${iso(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div id="cursor"><i></i></div>
        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const FULL = "inset(0% 0% 0% 0%)", LTR0 = "inset(0% 100% 0% 0%)";
      const FROM_START = "${rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)"}"; // hidden, to be revealed from the start side
      const TO_END = "${rtl ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)"}";     // wiped away from the start side
      const GREEN = "#6cc4a0", RED = "#ff6b5e", GREYC = "#7b828e";
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      gsap.set("#grid", { y: ${DY3} });

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - "All tests pass." over a green bar; the bubble is there from the first frame.
      tl.set("#sender", { opacity: 1 }, 0);
      tl.fromTo("#bubble", { opacity: 1, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#bar", { clipPath: FROM_START }, { clipPath: FULL, duration: 0.45, ease: "power2.out" }, 0.5);
      tl.fromTo("#hook .w", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.08 }, 1.6);
      tl.fromTo("#skUl", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, 1.6);
      // 2 - the guess: green run, one click from Approve
      hide(["#hook", "#sender"], 4.0);
      tl.to("#skUl", { opacity: 0, duration: 0.3 }, 4.0);
      tl.to("#bubble", { scale: 0.7, y: -28, duration: 0.5, ease: "power2.inOut" }, 4.0);
      tl.to("#bar", { y: -148, duration: 0.5, ease: "power2.inOut" }, 4.0);
      show("#btn", 4.8, { y: 20 }, 0.4);
      tl.fromTo("#cursor", { opacity: 0, x: ${X(600)}, y: 1240 }, { opacity: 1, x: ${X(860)}, y: 1050, duration: 0.8, ease: "power2.inOut" }, 4.9);
      tl.to("#btn", { y: -4, boxShadow: "0 0 36px rgba(108,196,160,0.55)", duration: 0.3 }, 5.6);
      show("#thought", 6.0, { x: ${rtl ? 90 : -90} }, 0.45);
      tl.to("#cursor", { x: "+=7", duration: 0.07, yoyo: true, repeat: 3, ease: "sine.inOut" }, 6.8);
      // 3 - 24 tests: 23 green, one grey
      tl.to("#thought", { opacity: 0, x: ${rtl ? 90 : -90}, duration: 0.25, ease: out }, 8.4);
      hide(["#bubble", "#bar"], 8.4, 0.22);
      tl.to("#btn", { opacity: 0.3, y: 0, boxShadow: "0 0 0px rgba(108,196,160,0)", duration: 0.3 }, 8.4);
      tl.to("#cursor", { x: ${X(770)}, y: 1180, duration: 0.5, ease: "power2.inOut" }, 8.4);
      show("#strip", 8.65, { y: -16 }, 0.3);
      tl.fromTo(".tile", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)", stagger: 0.048 }, 8.7);
      tl.to(".tile.g", { opacity: 0.4, duration: 0.3 }, 10.4);
      tl.fromTo("#ring", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 10.4);
      show("#yt1", 10.4, { x: ${rtl ? -40 : 40} }, 0.35);
      show("#yt2", 11.0, { x: ${rtl ? -40 : 40} }, 0.35);
      // 4 - open the grey tile
      hide(["#yt1", "#yt2", "#btn"], 12.6);
      tl.to("#grid", { scale: ${SMALL}, y: 0, duration: 0.4, ease: "power2.inOut" }, 12.6);
      tl.to("#cursor", { x: ${Math.round(X(tx)) + 4}, y: ${Math.round(ty) + 4}, duration: 0.45, ease: "power2.inOut" }, 12.65);
      tl.to("#ring", { scale: 1.45, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut" }, 13.1);
      tl.fromTo("#card", { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn }, 13.2);
      hide("#cursor", 13.4, 0.2);
      tl.fromTo("#tn0", { clipPath: LTR0 }, { clipPath: FULL, duration: 0.22, ease: "none" }, 13.4);
      tl.fromTo("#tn1", { clipPath: LTR0 }, { clipPath: FULL, duration: 0.2, ease: "none" }, 13.62);
      tl.fromTo("#crule", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 13.85);
      tl.fromTo("#addRow", { opacity: 0, y: -46 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, 15.2);
      tl.fromTo("#sweep", { opacity: 1, xPercent: ${rtl ? 300 : -100} }, { opacity: 1, xPercent: ${rtl ? -100 : 300}, duration: 0.6, ease: "power1.inOut" }, 15.55);
      tl.set("#sweep", { opacity: 0 }, 16.2);
      // 5 - take the line away: the test is red
      tl.to("#addRow", { y: -46, opacity: 0.4, duration: 0.6, ease: "power2.inOut" }, 17.55);
      tl.to("#card", { borderColor: RED, duration: 0.25 }, 18.2);
      tl.to("#gt", { backgroundColor: RED, borderColor: RED, duration: 0.25 }, 18.2);
      tl.to("#gDash", { opacity: 0, duration: 0.12 }, 18.2);
      tl.to("#gCross", { opacity: 1, duration: 0.15 }, 18.28);
      tl.to("#ring", { opacity: 0, duration: 0.2 }, 18.2);
      tl.fromTo("#gt", { x: 0 }, { x: 9, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 18.3);
      tl.to(".tile.g", { opacity: 1, duration: 0.3 }, 18.2);
      tl.to("#sbarRed", { opacity: 1, duration: 0.25 }, 18.2);
      tl.set("#sbarTxt", { clipPath: LTR0 }, 18.2);
      tl.to("#sbarFail", { opacity: 1, duration: 0.25 }, 18.3);
      tl.set("#bugBox", { opacity: 1 }, 19.4);
      tl.fromTo("#bugBox", { clipPath: FROM_START }, { clipPath: FULL, duration: 0.5, ease: "power2.out" }, 19.4);
      // 6 - put it back: grey tile, green run, same bug
      tl.to("#addRow", { y: 0, opacity: 1, duration: 0.3, ease: "power2.in" }, 22.4);
      tl.to("#addRow", { scale: 1.03, duration: 0.08, yoyo: true, repeat: 1 }, 22.7);
      tl.fromTo("#ring", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn, immediateRender: false }, 22.8);
      tl.to("#card", { borderColor: GREYC, duration: 0.3 }, 23.0);
      tl.to("#gt", { backgroundColor: "#2a2e36", borderColor: GREYC, duration: 0.3 }, 23.0);
      tl.to("#gCross", { opacity: 0, duration: 0.12 }, 23.0);
      tl.to("#gDash", { opacity: 1, duration: 0.15 }, 23.1);
      tl.to("#sbarFail", { opacity: 0, duration: 0.2 }, 23.5);
      tl.fromTo("#sbarRed", { clipPath: FULL }, { clipPath: TO_END, duration: 0.4, ease: "power2.inOut", immediateRender: false }, 23.6);
      tl.to("#sbarTxt", { clipPath: FULL, duration: 0.45, ease: "none" }, 23.9);
      tl.to("#ring", { opacity: 0, duration: 0.3 }, 24.4);
      show("#still", 24.6, { y: -14 }, 0.4);
      // 7 - the sting: green, with a broken lock on the door
      hide(["#strip", "#card", "#bugBox", "#still"], 27);
      tl.to("#grid", { opacity: 0.15, duration: 0.3 }, 27);
      tl.fromTo("#bigBar", { opacity: 0, y: -430, scale: 0.64 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.inOut" }, 27.25);
      tl.fromTo("#bigLock", { opacity: 0, y: 260, scale: 0.4 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power2.inOut" }, 27.6);
      show("#bugBig", 28, { y: 60 }, 0.45);
      tl.to("#bigLock", { scale: 1.28, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 28.6);
      // 8 - the reviewer's question; the grey tile answers it
      hide(["#bigBar", "#bugBig"], 30.6);
      tl.set("#sLock", { opacity: 1 }, 30.9);
      show("#strip", 30.9, { y: -16 }, 0.35);
      tl.to("#grid", { opacity: 1, scale: ${BIG}, y: ${BIG_DY}, duration: 0.5, ease: "power2.inOut" }, 30.9);
      tl.fromTo("#ring", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn, immediateRender: false }, 32.4);
      show("#thisOne", 32.8, { x: ${rtl ? -40 : 40} }, 0.4);
      tl.to("#ring", { scale: 1.3, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 32.9);
      // 9 - widening: the report can be true, and useless
      hide(["#grid", "#strip", "#thisOne"], 34.6);
      tl.set("#bubble", { scale: 0.9, y: 60 }, 34.85);
      tl.to("#bubble", { opacity: 1, duration: 0.4, ease: inn }, 34.9);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.35, rotation: -20 }, { opacity: 1, scale: 1, rotation: -8, duration: 0.45, ease: "back.out(2)" }, 35.5);
      show("#evid", 36.4, { y: 30 }, 0.45);
      // 10 - the final frame: the whole lesson, built by 41.8, then still
      hide(["#bubble", "#stamp", "#evid"], 38.4, 0.22);
      show("#f1", 39);
      show("#f2", 39.5, { y: 16 }, 0.3);
      show("#f3", 39.9, { y: 16 }, 0.3);
      show("#f3a", 40.2, { y: 12 }, 0.28);
      show("#f3b", 40.5, { y: 12 }, 0.28);
      show("#f3c", 40.8, { y: 12 }, 0.28);
      show("#f3t", 41.1, { y: 12 }, 0.28);
      show("#f4", 41.4, { y: 12 }, 0.2);
      show("#f5", 41.6, { y: 12 }, 0.2);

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
  const extra = {
    h2: (t) => `${t}\n${c.thought}`,
    h3: (t) => `${t}\n${c.yesterday} ${TICK} · ${c.today} ${DASH}`,
    h4: (t) => `${t}\n${v.testName.join("")}\n${c.rule}\n+ ${c.added} ${c.reason}`,
    h5: (t) => `${t}\n${CROSS} 1 failed\n${c.bug}`,
    h6: (t) => `${t}\n${v.bar}\n${c.still}`,
    h7: (t) => `${t}\n${v.bar}\n${c.bugShort}`,
    h8: (t) => `${t}\n${c.thisOne.join(" ")}`,
    h9: (t) => `${t}\n${c.quote} · ${c.stamp}\n${c.evidence}`,
  };
  const cues = [[0.1, 3.9, `${c.sender}: ${c.quote}\n${v.bar}\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      cues.push([a + 0.05, 39.8, `${c[k]}\n${v.eq}\n${c.caption}`]);
      cues.push([39.9, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.team}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the agent's report, the green bar with "1 skipped" underlined, and the hook.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4, 8.4, 12.6, 17.4, 22, 27, 30.6, 34.6, 38.4, 41.8, 49];
