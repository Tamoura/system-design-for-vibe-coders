// Lesson video 3: AI Product Management 2.3, "Accurate, maybe. Used by nobody."
// Copy lives in videos/lessons/aipm-2.3.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 50;
// Headline beats: [key, start, end]. h9 is the final frame's rule and stays to the end.
const HEADS = [
  ["h1", 4, 9], ["h2", 9, 13], ["h3", 13, 18], ["h4", 18, 21], ["h5", 21, 25.5], ["h6", 25.5, 30],
  ["h7", 30.9, 34], ["h8", 34, 41.0], ["h9", 41.3, null],
];
// Panel geometry (px). The pilot panel is full height in beats 2, 3, 6 and 7 and folds up to
// make room for the question, the answer and the returning message card.
const P = { top: 440, full: 660, folded: 436, bracket: 516 };
const SWEEP = 21.9, STEP = 0.45, OFF_AT = 27.5;

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  // A no-break space in the copy keeps two words in one unbreakable span (words() splits on any space).
  const nb = (h) => h.replace(/\u0001/g, "&nbsp;");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${nb(words(c[k].replace(/\u00a0/g, "\u0001"), "w"))}</h2>`).join("\n        ");
  const six = [1, 2, 3, 4, 5, 6];
  const months = six.map((n) => `<div class="mc" id="mc${n}">${n}</div>`).join("");
  const slots = six.map((n) => `<div class="slot" id="sl${n}"><b id="z${n}">0</b></div>`).join("");
  const miniCells = six.map((n) => `<div class="mmc">${n}</div>`).join("");
  const msg = (id) => `<div class="abs msg" id="${id}">
          <div class="sender"><i class="avatar"></i><span>${esc(c.sender)}</span></div>
          <div class="quote">${esc(c.quote)}</div>
        </div>`;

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
      #h5 .num:last-child { color: var(--bad); }
      #h9 { text-align: center; }
      .abs { position: absolute; opacity: 0; }
      .lat { font-family: "Inter", sans-serif; }
      /* 1 - the sponsor's message and the counter */
      .msg { left: 72px; right: 72px; border-radius: 40px; border-end-${rtl ? "end" : "start"}-radius: 8px; background: var(--panel); border: 4px solid #4a505b; }
      .sender { display: flex; align-items: center; gap: 18px; font-weight: 600; color: var(--muted); }
      .avatar { display: block; border-radius: 50%; background: var(--c); flex: none; }
      .quote { font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #card { top: 250px; padding: 44px 50px 54px; }
      #card .sender { font-size: ${rtl ? 40 : 38}px; margin-bottom: 26px; }
      #card .avatar { width: 56px; height: 56px; }
      #card .quote { font-size: ${rtl ? 92 : 100}px; line-height: ${rtl ? 1.3 : 1.1}; }
      #ctile { left: 72px; right: 72px; top: 790px; height: 330px; padding: 0 54px; border-radius: 30px; border: 5px solid var(--bad); background: rgba(255,107,94,0.1); display: flex; align-items: center; justify-content: space-between; }
      #ctile span { font-size: ${rtl ? 60 : 58}px; font-weight: 800; line-height: 1.2; max-width: 520px; }
      #ctile b { font-family: "Inter", sans-serif; font-size: 280px; line-height: 1; font-weight: 800; color: var(--bad); display: block; }
      /* the quote, parked at the top end corner */
      #qchip { ${E}: 72px; top: 96px; padding: 8px 20px; border-radius: 999px; border: 2px solid #4a505b; background: var(--panel); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; }
      /* 2-7 - the pilot panel */
      #pbg { left: 72px; right: 72px; top: ${P.top}px; height: ${P.full}px; border-radius: 26px; background: var(--panel); border: 2px solid var(--line); }
      #pcapBig { left: 96px; right: 96px; top: 572px; text-align: center; font-size: ${rtl ? 76 : 88}px; font-weight: 800; line-height: 1.2; }
      #pcap { ${S}: 100px; top: ${rtl ? 458 : 462}px; font-size: ${rtl ? 36 : 36}px; font-weight: 600; color: var(--muted); }
      #toggle { ${E}: 100px; top: 456px; display: flex; align-items: center; gap: 18px; }
      .tlab { display: grid; font-size: ${rtl ? 38 : 38}px; font-weight: 800; white-space: nowrap; }
      .tlab span { grid-area: 1 / 1; text-align: end; }
      #tOn { color: var(--good); } #tOff { color: var(--muted); opacity: 0; }
      #pill { position: relative; width: 116px; height: 60px; border-radius: 30px; background: var(--good); display: block; flex: none; }
      #knob { position: absolute; top: 6px; ${S}: 6px; width: 48px; height: 48px; border-radius: 50%; background: #131519; display: block; }
      #tiles { position: absolute; left: 96px; right: 96px; top: 532px; height: 200px; display: flex; gap: 16px; }
      .tile { border-radius: 20px; background: #15171c; opacity: 0; display: flex; }
      #score { flex: 1.22; border: 4px solid var(--good); flex-direction: column; justify-content: center; padding: 0 28px; }
      #score small { font-size: ${rtl ? 32 : 34}px; font-weight: 600; color: var(--muted); }
      #scoreV { font-size: ${rtl ? 84 : 66}px; line-height: 1.2; font-weight: 800; color: var(--good); white-space: nowrap; }
      #people { flex: 1; border: 3px solid #4a505b; align-items: center; gap: 20px; padding: 0 22px; }
      #people b { font-family: "Inter", sans-serif; font-size: 120px; line-height: 1; font-weight: 800; color: var(--c); }
      .plab { font-size: ${rtl ? 32 : 30}px; font-weight: 600; line-height: 1.3; white-space: nowrap; }
      .pst { display: flex; align-items: center; gap: 12px; margin-top: 12px; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--good); }
      .pd { width: 26px; height: 26px; border-radius: 50%; background: var(--good); display: block; }
      .trow { position: absolute; left: 96px; right: 96px; display: flex; gap: 12px; }
      #months { top: 754px; height: 100px; }
      .mc { flex: 1; border-radius: 16px; border: 3px solid #3a3f48; background: #23262d; color: var(--muted); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 54px; font-weight: 800; opacity: 0; }
      .endcol { flex: none; width: 0; overflow: hidden; display: flex; justify-content: flex-end; }
      #axis { ${S}: 100px; top: ${rtl ? 858 : 862}px; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); }
      #rowL { ${S}: 100px; top: ${rtl ? 904 : 910}px; font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; }
      #slots { top: 958px; height: 120px; }
      .slot { flex: 1; border-radius: 16px; border: 3px dashed #4a505b; display: flex; align-items: center; justify-content: center; opacity: 0; }
      .slot b { font-family: "Inter", sans-serif; font-size: 100px; line-height: 1; font-weight: 800; color: var(--bad); opacity: 0; display: block; }
      #counter { width: 148px; height: 120px; flex: none; border-radius: 16px; border: 5px solid var(--bad); background: rgba(255,107,94,0.16); box-shadow: 0 0 30px rgba(255,107,94,0.25); display: flex; align-items: center; justify-content: center; opacity: 0; }
      #counter b { font-family: "Inter", sans-serif; font-size: 104px; line-height: 1; font-weight: 800; color: var(--bad); display: block; }
      #uline { ${S}: 96px; top: 1084px; width: 700px; height: 6px; border-radius: 3px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      /* under the panel: the question and its answer, then "nothing else changes" */
      #qa { left: 72px; right: 72px; top: ${rtl ? 1108 : 1114}px; text-align: center; }
      #qa small { display: block; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #qa b { display: block; font-size: ${rtl ? 50 : 50}px; line-height: 1.25; font-weight: 800; color: var(--bad); }
      #noth { left: 72px; right: 72px; top: 1132px; text-align: center; font-size: ${rtl ? 50 : 52}px; font-weight: 800; }
      /* 4 - the question */
      #qcard { left: 72px; right: 72px; top: 900px; height: 340px; padding: 0 44px; padding-inline-end: 190px; border-radius: 30px; border: 7px solid var(--c); background: rgba(var(--c-rgb), 0.1); display: flex; align-items: center; }
      #qtext { font-size: ${rtl ? 62 : 56}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .qw { display: inline-block; opacity: 0; }
      #qmark { position: absolute; ${E}: 40px; bottom: 16px; font-family: ${font}; font-size: 240px; line-height: 1; font-weight: 800; color: var(--c); }
      /* 5 - the answer */
      #qchip2 { left: 72px; right: 72px; top: 894px; display: flex; justify-content: center; }
      #qchip2 span { padding: 8px 22px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.1); font-size: ${rtl ? 32 : 30}px; font-weight: 600; white-space: nowrap; }
      #acard { left: 150px; right: 150px; top: 976px; height: 262px; border-radius: 40px; border-end-${rtl ? "start" : "end"}-radius: 8px; border: 4px solid #4a505b; background: var(--panel); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 130 : 150}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); white-space: nowrap; }
      /* 8 - the message returns; the six months get a bracket */
      #card2 { top: ${rtl ? 980 : 1000}px; padding: 28px 40px 36px; }
      #card2 .sender { font-size: ${rtl ? 36 : 34}px; margin-bottom: 14px; }
      #card2 .avatar { width: 44px; height: 44px; }
      #card2 .quote { font-size: ${rtl ? 70 : 58}px; line-height: ${rtl ? 1.35 : 1.2}; white-space: nowrap; }
      #bracket { left: 96px; right: 108px; top: 864px; height: 24px; border: 5px solid var(--muted); border-top: none; border-radius: 0 0 14px 14px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #spent { left: 96px; right: 108px; top: ${rtl ? 890 : 894}px; text-align: center; font-size: ${rtl ? 38 : 38}px; font-weight: 800; color: var(--muted); }
      /* 9 - the two people move */
      .half { top: ${P.top}px; width: 456px; height: 740px; border-radius: 26px; padding: 24px; }
      #mini { ${S}: 72px; background: var(--panel); border: 2px solid var(--line); }
      .mcap { font-size: ${rtl ? 32 : 34}px; font-weight: 600; color: var(--muted); line-height: 48px; white-space: nowrap; }
      .mrow { display: flex; gap: 8px; margin-top: 14px; height: 66px; }
      .mmc { flex: 1; border-radius: 10px; border: 2px solid #3a3f48; background: #23262d; color: var(--muted); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 32px; font-weight: 800; }
      #mpeople { margin-top: 28px; height: 190px; border-radius: 20px; border: 3px solid #4a505b; background: #15171c; }
      #mpIn { height: 100%; display: flex; align-items: center; gap: 18px; padding: 0 20px; }
      #mpIn b { font-family: "Inter", sans-serif; font-size: 110px; line-height: 1; font-weight: 800; color: var(--muted); }
      #mpIn .pd { background: #7d838e; }
      #mpIn .pst { margin-top: 12px; }
      #stampWrap { position: absolute; ${S}: 72px; width: 456px; top: ${rtl ? 832 : 846}px; display: flex; justify-content: center; }
      #stamp { padding: ${rtl ? "6px 40px 10px" : "12px 40px 18px"}; border: 8px double var(--good); border-radius: 20px; color: var(--good); background: #16251f; text-align: center; transform: rotate(-5deg); opacity: 0; }
      #stamp small { display: block; font-size: ${rtl ? 36 : 34}px; font-weight: 600; line-height: 1.3; }
      #stamp b { display: block; font-size: ${rtl ? 84 : 96}px; line-height: ${rtl ? 1.7 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      #note { ${S}: 96px; width: 408px; top: ${rtl ? 1098 : 1062}px; text-align: center; font-size: ${rtl ? 32 : 30}px; line-height: 1.35; font-weight: 600; color: var(--muted); text-wrap: balance; }
      #ncard { ${E}: 72px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.08); }
      .bars { display: flex; flex-direction: column; gap: 12px; height: 128px; }
      .bar { flex: 1; border-radius: 10px; background: rgba(255,255,255,0.05); border: 2px solid #3a3f48; display: flex; align-items: center; gap: 14px; padding: 0 14px; }
      .bar i { width: 16px; height: 16px; border-radius: 50%; background: var(--warn); display: block; flex: none; }
      .bar u { height: 8px; border-radius: 4px; background: #4a505b; display: block; }
      .landing { margin-top: 28px; height: 190px; display: flex; flex-direction: column; gap: 18px; }
      .land { flex: 1; border-radius: 18px; border: 3px dashed rgba(var(--c-rgb), 0.5); }
      #ntext { margin-top: 34px; font-size: ${rtl ? 62 : 64}px; line-height: ${rtl ? 1.35 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      .rc { ${E}: 96px; width: 408px; height: 86px; border-radius: 18px; border: 3px solid var(--good); background: #16251f; display: flex; align-items: center; gap: 16px; padding: 0 22px; font-size: ${rtl ? 38 : 38}px; font-weight: 800; white-space: nowrap; }
      .rc i { width: 26px; height: 26px; border-radius: 50%; background: #7d838e; display: block; flex: none; }
      #rc0 { top: 632px; } #rc1 { top: 736px; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 372 : 366}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 24 : 28}px; }
      #final > * { opacity: 0; }
      .fboxes { display: flex; gap: 14px; align-self: stretch; }
      .fbox { flex: 1 1 0; min-width: 0; padding: 20px 4px 24px; border-radius: 22px; background: #15171c; border: 4px solid rgba(var(--c-rgb), 0.55); text-align: center; }
      .fbox b { display: block; font-family: "Inter", sans-serif; font-size: 130px; line-height: 1.05; font-weight: 800; color: var(--c); }
      .fbox span { font-size: ${rtl ? 31 : 30}px; font-weight: 600; line-height: 1.3; display: block; margin-top: 4px; white-space: nowrap; }
      .fbox.b { border-color: var(--bad); flex-grow: 1.3; } .fbox.b b { color: var(--bad); }
      .rpanel { align-self: stretch; padding: 22px 26px 26px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 10px solid var(--good); }
      .remedy { font-size: ${rtl ? 36 : 38}px; font-weight: 800; }
      .rchips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
      .rchips span { padding: 8px 20px; border-radius: 999px; border: 2px solid var(--good); color: var(--ink); font-size: ${rtl ? 32 : 31}px; font-weight: 600; white-space: nowrap; }
      .rchips span.fill { background: var(--good); color: #131519; font-weight: 800; }
      .ask { align-self: stretch; text-align: center; padding: 24px 24px; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 42 : 42}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 10px; }
      .chip { padding: 10px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 12px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div class="abs" id="qchip">${esc(c.quote)}</div>

        ${heads}

        ${msg("card")}
        <div class="abs" id="ctile"><span>${esc(c.counterL)}</span><b id="ctileN">0</b></div>

        <div class="abs" id="pbg"></div>
        <div class="abs" id="pcapBig">${iso(c.pcap)}</div>
        <div class="abs" id="pcap">${iso(c.pcap)}</div>
        <div class="abs" id="toggle"><span class="tlab"><span id="tOn">${esc(c.on)}</span><span id="tOff">${esc(c.off)}</span></span><i id="pill"><i id="knob"></i></i></div>
        <div id="tiles">
          <div class="tile" id="score"><small>${esc(c.scoreL)}</small><div id="scoreV">${esc(c.scoreV)}</div></div>
          <div class="tile" id="people"><b>2</b><div><div class="plab">${esc(c.peopleL)}</div><div class="pst"><i class="pd pdot"></i><i class="pd pdot"></i><span id="busy">${esc(c.busy)}</span></div></div></div>
        </div>
        <div class="trow" id="months">${months}<div class="endcol ec"></div></div>
        <div class="abs" id="axis">${esc(c.axis)}</div>
        <div class="abs" id="rowL">${esc(c.rowL)}</div>
        <div class="trow" id="slots">${slots}<div class="endcol ec"><div id="counter"><b id="cnum">0</b></div></div></div>
        <div class="abs" id="uline"></div>
        <div class="abs" id="qa"><small>${esc(c.question)}</small><b>${esc(c.answer)}</b></div>
        <div class="abs" id="noth">${esc(c.nothing)}</div>

        <div class="abs" id="qcard"><div id="qtext">${words(c.question, "qw")}</div><span id="qmark">${rtl ? "؟" : "?"}</span></div>
        <div class="abs" id="qchip2"><span>${esc(c.question)}</span></div>
        <div class="abs" id="acard">${esc(c.answer)}</div>

        ${msg("card2")}
        <div class="abs" id="bracket"></div>
        <div class="abs" id="spent">${esc(c.spent)}</div>

        <div class="abs half" id="mini">
          <div class="mcap">${iso(c.pcap)}</div>
          <div class="mrow">${miniCells}</div>
          <div id="mpeople"><div id="mpIn"><b>2</b><div><div class="plab">${esc(c.peopleL)}</div><div class="pst"><i class="pd"></i><i class="pd"></i></div></div></div></div>
        </div>
        <div id="stampWrap"><div id="stamp"><small>${esc(c.stampL)}</small><b>${esc(c.stampV)}</b></div></div>
        <div class="abs" id="note">${esc(c.note)}</div>
        <div class="abs half" id="ncard">
          <div class="bars"><div class="bar"><i></i><u style="width:62%"></u></div><div class="bar"><i></i><u style="width:44%"></u></div><div class="bar"><i></i><u style="width:70%"></u></div></div>
          <div class="landing"><div class="land"></div><div class="land"></div></div>
          <div id="ntext">${esc(c.ncard)}</div>
        </div>
        <div class="abs rc" id="rc0"><i id="rd0"></i><span>${esc(c.role)}</span></div>
        <div class="abs rc" id="rc1"><i id="rd1"></i><span>${esc(c.role)}</span></div>

        <div id="final">
          <div class="fboxes" id="f1">
            <div class="fbox"><b>6</b><span>${esc(c.t1)}</span></div>
            <div class="fbox"><b>2</b><span>${esc(c.t2)}</span></div>
            <div class="fbox b"><b>0</b><span>${esc(c.t3)}</span></div>
          </div>
          <div class="rpanel" id="f2">
            <div class="remedy">${esc(c.remedy)}</div>
            <div class="rchips"><span>${esc(c.r1)}</span><span>${esc(c.r2)}</span><span>${esc(c.r3)}</span><span class="fill">${esc(c.r4)}</span></div>
          </div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // A slow glow that breathes from one time to another and always ends back at rest.
      const breathe = (sel, from, until, rgbv, size) => {
        const d = 0.9; let plays = Math.floor((until - from) / d); if (plays % 2) plays -= 1;
        if (plays < 2) return;
        tl.fromTo(sel, { boxShadow: "0 0 0px rgba(" + rgbv + ",0)" }, { boxShadow: "0 0 " + size + "px rgba(" + rgbv + ",0.7)", duration: d, ease: "sine.inOut", yoyo: true, repeat: plays - 1, immediateRender: false }, from);
      };
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      tl.set("#knob", { x: DIR * 56 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the sponsor's message, there from the first frame, over a hard zero
      tl.fromTo("#card", { opacity: 1, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#ctile", { opacity: 1, y: 26 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 0);
      tl.fromTo("#ctileN", { scale: 1.15 }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, 0.3);
      hide(["#card", "#ctile"], 3.72);
      // 2 - the pilot: six months, one cell at a time
      show("#qchip", 4.1, { scale: 0.5, y: 60 }, 0.4);
      show("#pbg", 4.3, { y: 30 });
      show("#pcapBig", 4.7, { scale: 0.9 });
      tl.fromTo(".mc", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.04 }, 5.2);
      show("#axis", 5.4);
      for (let n = 1; n <= 6; n++) {
        const at = 5.6 + (n - 1) * 0.25;
        tl.to("#mc" + n, { backgroundColor: "rgba(${rgb(v.color)}, 0.28)", borderColor: "${v.color}", color: "#ece9e3", duration: 0.2 }, at);
        breathe("#mc" + n, at + 0.3, ${OFF_AT}, "${rgb(v.color)}", 26);
      }
      tl.fromTo(".slot", { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.05 }, 7.3);
      // 3 - healthy on paper: "promising", and two busy people
      hide("#pcapBig", 8.72);
      show("#pcap", 9.1);
      show("#score", 9.3, { scale: 0.85 }, 0.45);
      breathe("#score", 9.8, ${OFF_AT}, "108,196,160", 40);
      show("#people", 10.4, { x: DIR * 60 }, 0.45);
      tl.fromTo(".pdot", { opacity: 1 }, { opacity: 0.25, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 31, immediateRender: false }, ${OFF_AT - 16}); // 16 s of blinking, to the switch
      // 4 - the question
      hide(["#axis", ".slot"], 12.7);
      tl.to("#pbg", { height: ${P.folded}, duration: 0.4, ease: "power2.inOut" }, 13.0);
      show("#qcard", 13.8, { y: 70 }, 0.45);
      tl.fromTo(".qw", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.16 }, 14.0);
      // 5 - "Nothing."
      hide("#qcard", 17.72);
      show("#qchip2", 18.1, { y: 40 }, 0.3);
      tl.fromTo("#acard", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 18.5);
      tl.fromTo("#acard", { x: 0 }, { x: 14, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 18.8);
      // 6 - the proof: month after month, a zero
      hide(["#qchip2", "#acard"], 20.72);
      tl.to("#pbg", { height: ${P.full}, duration: 0.4, ease: "power2.inOut" }, 21.0);
      tl.to(".ec", { width: 176, duration: 0.4, ease: "power2.inOut" }, 21.0);
      tl.set(".slot", { borderStyle: "solid", borderColor: "#3a3f48", backgroundColor: "#15171c" }, 21.2);
      tl.fromTo(".slot", { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.04, immediateRender: false }, 21.2);
      show("#axis", 21.2);
      show("#rowL", 21.3);
      tl.set(".ec", { overflow: "visible" }, 21.45); // the wrapper only clips while it opens and closes
      show("#counter", 21.45, { scale: 0.7 }, 0.35);
      show("#qa", 21.5);
      for (let n = 1; n <= 6; n++) {
        const at = ${SWEEP} + (n - 1) * ${STEP};
        tl.to("#mc" + n, { scale: 1.1, backgroundColor: "rgba(${rgb(v.color)}, 0.6)", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, at);
        tl.fromTo("#z" + n, { opacity: 0, y: -22 }, { opacity: 1, y: 0, duration: 0.25, ease: "back.out(2.5)" }, at + 0.08);
        tl.to("#cnum", { y: -7, duration: 0.09, yoyo: true, repeat: 1, ease: "sine.inOut" }, at + 0.22);
      }
      tl.fromTo("#uline", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, ${SWEEP + 6 * STEP});
      tl.to("#counter", { boxShadow: "0 0 60px rgba(255,107,94,0.7)", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, ${SWEEP + 6 * STEP + 0.3});
      // 7 - switch it off: the glow stops and nothing else changes
      hide("#qa", 25.22);
      show("#toggle", 25.9, { scale: 0.8 }, 0.4);
      tl.to("#knob", { x: 0, duration: 0.3, ease: "power2.inOut" }, ${OFF_AT});
      tl.to("#pill", { backgroundColor: "#4a505b", duration: 0.3 }, ${OFF_AT});
      tl.to("#tOn", { opacity: 0, duration: 0.12 }, ${OFF_AT});
      tl.to("#tOff", { opacity: 1, duration: 0.15 }, ${OFF_AT + 0.14});
      tl.to("#score", { borderColor: "#4a505b", boxShadow: "0 0 0px rgba(108,196,160,0)", duration: 0.3 }, ${OFF_AT});
      tl.to("#scoreV", { color: "#9aa0aa", duration: 0.3 }, ${OFF_AT});
      tl.to(".mc", { boxShadow: "0 0 0px rgba(${rgb(v.color)},0)", duration: 0.3 }, ${OFF_AT});
      tl.to(".pdot", { opacity: 1, backgroundColor: "#7d838e", duration: 0.3 }, ${OFF_AT});
      tl.to("#busy", { color: "#9aa0aa", duration: 0.3 }, ${OFF_AT});
      show("#noth", 28.0, { y: 16 }, 0.2);
      // 8 - "We've spent six months on it." The months are already spent.
      hide(["#axis", "#rowL", ".slot", "#counter", "#uline", "#noth", "#qchip"], 29.7);
      tl.set(".ec", { overflow: "hidden" }, 29.95);
      tl.to(".ec", { width: 0, duration: 0.35, ease: "power2.inOut" }, 30.0);
      tl.to("#pbg", { height: ${P.bracket}, duration: 0.35, ease: "power2.inOut" }, 30.0);
      tl.fromTo("#card2", { x: DIR * 260, y: -640, scale: 0.35 }, { x: 0, y: 0, scale: 1, duration: 0.55, ease: inn }, 30.2);
      tl.fromTo("#card2", { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: false }, 30.5);
      tl.to(".mc", { backgroundColor: "#23262d", borderColor: "#3a3f48", color: "#9aa0aa", duration: 0.4 }, 30.5);
      tl.fromTo("#bracket", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.45, ease: inn }, 31.2);
      show("#spent", 31.5, { y: 12 }, 0.3);
      // 9 - the same two people move to the work customers complain about
      hide(["#card2", "#pbg", "#pcap", "#toggle", "#score", "#people", ".mc", "#bracket", "#spent"], 33.72);
      show("#mini", 34.25, { x: DIR * 220, scale: 1.1 }, 0.45);
      show("#ncard", 34.8, { y: 30 });
      hide("#mpIn", 35.8, 0.12);
      tl.fromTo([".rc"], { opacity: 0, x: -DIR * 480 }, { opacity: 1, x: -DIR * 480, duration: 0.12, ease: "none" }, 35.88);
      tl.set("#mpeople", { borderStyle: "dashed" }, 36.0);
      tl.to("#rc0", { x: 0, duration: 0.6, ease: "power2.inOut" }, 36.0);
      tl.to("#rc1", { x: 0, duration: 0.6, ease: "power2.inOut" }, 36.3);
      tl.to("#rd0", { backgroundColor: "#6cc4a0", duration: 0.2 }, 36.6);
      tl.to("#rd1", { backgroundColor: "#6cc4a0", duration: 0.2 }, 36.9);
      tl.fromTo(["#rd0", "#rd1"], { opacity: 1 }, { opacity: 0.25, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 5, immediateRender: false }, 37.0);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 37.8);
      show("#note", 38.2, { y: 12 }, 0.35);
      // 10 - the final frame: the whole lesson, then still
      hide(["#mini", "#ncard", ".rc", "#stamp", "#note"], 40.7);
      show("#f1", 41.6, { y: 24 }, 0.35);
      show("#f2", 41.9, { y: 24 }, 0.35);
      show("#f3", 42.1, { y: 24 }, 0.35);
      show("#f4", 42.25, { y: 16 }, 0.3);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = Object.fromEntries(Object.entries(v[lang]).map(([k, t]) => [k, t.replace(/\u00a0/g, " ")]));
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const extra = {
    h1: (t) => `${t}\n${c.pcap}`,
    h2: (t) => `${t}\n${c.scoreL}: ${c.scoreV} · 2 ${c.peopleL} · ${c.busy}`,
    h3: (t) => `${t}\n${c.question}`,
    h4: (t) => `${t} ${c.answer}`,
    h5: (t) => `${t}\n${c.rowL}: 0 · 0 · 0 · 0 · 0 · 0`,
    h6: (t) => `${t}\n${c.off}. ${c.nothing}`,
    h8: (t) => `${t}\n${c.ncard}\n${c.stampL} ${c.stampV}. ${c.note}`,
  };
  const cues = [[0.1, 3.9, `${c.sender}: ${c.quote}\n${c.counterL} 0`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h7") { cues.push([30.1, b - 0.1, `${c.sender}: ${c.quote}\n${c.spent}: ${c.h7}`]); continue; }
    if (k === "h9") {
      cues.push([a + 0.05, 42.9, `${c[k]}\n6 ${c.t1} · 2 ${c.t2} · 0 ${c.t3}`]);
      cues.push([43.0, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3} · ${c.r4}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the sponsor's quote over the red zero.
export const coverAt = 2.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4, 9, 13, 18, 21, 25.5, 30, 34, 41.0, 44.0, 50];
