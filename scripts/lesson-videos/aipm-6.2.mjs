// Lesson video: AI Product Management 6.2, "4.6 out of 5. The judge can't tell good from bad."
// Copy lives in videos/lessons/aipm-6.2.json.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 49;
// Headline beats: [key, start, end]. h11 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4.8, 9.2], ["h3", 9.4, 13], ["h4", 14.8, 17], ["h5", 17.2, 20.5], ["h6", 20.6, 23], ["h7", 24.2, 26.5],
  ["h8", 26.8, 31], ["h9", 31.3, 34.5], ["h10", 34.7, 38.5], ["h11", 38.7, null],
];
// The 1-to-5 bar: a 936px track. (4.6 - 1) / 4 = 90% and (4.4 - 1) / 4 = 85%.
const TRACK = 936, X46 = (TRACK * (4.6 - 1)) / 4, X44 = (TRACK * (4.4 - 1)) / 4, GAP = X46 - X44; // 842.4, 795.6, 46.8
const TY = 760; // top of the track on the page
const TICK = "✓";

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  const pw = (s) => esc(s).split(/\s+/).filter(Boolean).map((w) => `<span class="pw">${/\d/.test(w) ? isoNum(w) : w}</span>`).join(" ");
  const [pre, post] = c.prompt.split(c.promptKey);
  // Punctuation straight after the key phrase stays on its line.
  const glued = post && !/^\s/.test(post);
  const prompt = `${pw(pre)} <span class="nb"><span class="pk" id="pk">${pw(c.promptKey)}</span>${glued ? `<span class="pw">${esc(post.trim())}</span>` : ""}</span>${glued ? "" : " " + pw(post)}`;
  const gloss = (s) => esc(s).replace(/\([A-Za-z][^)]*\)/g, (m) => `<span class="nb">${m}</span>`);
  const score = `<bdi dir="ltr">4.6 <i>/ 5</i></bdi>`;
  const ticks = [1, 2, 3, 4, 5].map((n, i) => `<div class="tick" style="${S}: ${(i * TRACK) / 4}px"><span>${n}</span></div>`).join("");
  const lat = (s) => iso(s).replace(/PASS\s*\/\s*FAIL/, (m) => `<bdi dir="ltr" class="lat">${m}</bdi>`);
  const arith = ["4.6", "−", "4.4", "=", "0.2"].map((t, i) => `<span class="aw${i === 4 ? " res" : ""}">${t}</span>`).join(" ");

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
      #h11 { text-align: center; font-size: 58px; }
      .abs { position: absolute; opacity: 0; }
      .lat { font-family: "Inter", sans-serif; }
      .nb { white-space: nowrap; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* 1 - the hook and the score tile, there from the first frame */
      #hk { position: absolute; left: 72px; right: 72px; top: 190px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #hk1 { font-size: ${rtl ? 70 : 78}px; line-height: ${rtl ? 1.35 : 1.12}; }
      #hk2 { font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; color: var(--bad); text-wrap: balance; opacity: 0; }
      #who { left: 72px; right: 72px; top: 472px; text-align: center; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); }
      .stile { border-radius: 34px; border: 6px solid var(--good); background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
      .stile b { display: block; font-family: "Inter", sans-serif; font-weight: 800; line-height: 1.05; letter-spacing: -0.03em; white-space: nowrap; }
      .stile b i { font-style: normal; color: var(--muted); }
      .stile > span { display: block; font-weight: 600; color: var(--muted); text-wrap: balance; }
      #tile { left: 72px; right: 72px; top: 540px; height: 670px; padding: 0 40px; }
      #tile b { font-size: 250px; } #tile b i { font-size: 150px; }
      #tile > span { font-size: ${rtl ? 40 : 44}px; line-height: 1.4; margin-top: 30px; text-wrap: nowrap; }
      #mini { ${E}: 72px; top: 58px; padding: 6px 22px; border-radius: 16px; border: 3px solid var(--bad); background: var(--panel); font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; }
      /* 2 - why a model judge at all */
      .stat { top: 470px; width: 456px; height: 400px; border-radius: 28px; border: 3px solid #4a505b; background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
      #st1 { ${S}: 72px; } #st2 { ${E}: 72px; }
      .stat small { display: block; font-size: ${rtl ? 50 : 52}px; font-weight: 600; color: var(--muted); line-height: 1.1; }
      .stat b { display: block; font-family: "Inter", sans-serif; font-size: 190px; line-height: 1.05; font-weight: 800; color: var(--c); letter-spacing: -0.03em; }
      .stat span { display: block; font-size: ${rtl ? 42 : 42}px; font-weight: 600; }
      #loopWrap { left: 430px; top: 930px; width: 220px; height: 220px; }
      #loop { position: relative; width: 220px; height: 220px; border-radius: 50%; border: 10px solid var(--c); border-right-color: transparent; }
      #loop i { position: absolute; left: 157px; top: 4px; width: 0; height: 0; border-left: 34px solid var(--c); border-top: 22px solid transparent; border-bottom: 22px solid transparent; transform: rotate(45deg); display: block; }
      /* 3 - the judge prompt */
      #pcard { left: 72px; right: 72px; top: 610px; padding: 84px 50px 70px; border-radius: 26px; background: #0e1014; border: 3px solid var(--c); font-family: ${rtl ? font : `"JetBrains Mono", monospace`}; font-size: ${rtl ? 70 : 66}px; line-height: ${rtl ? 1.6 : 1.45}; font-weight: ${rtl ? 600 : 500}; color: #dfe2e8; }
      #plabel { position: absolute; ${S}: 36px; top: -30px; padding: 8px 24px; border-radius: 999px; background: var(--c); color: #131519; font-family: ${font}; font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 800; }
      .pw { display: inline-block; opacity: 0; }
      .pk { border-bottom: 7px solid transparent; padding-bottom: 2px; }
      #strip { ${S}: 72px; top: 374px; padding: 4px 18px; border-radius: 10px; border: 2px solid var(--line); background: #0e1014; font-family: ${rtl ? font : `"JetBrains Mono", monospace`}; font-size: ${rtl ? 32 : 30}px; color: var(--muted); white-space: nowrap; }
      /* 4-8 - the bar */
      .chip2 { display: inline-flex; align-items: center; gap: 14px; padding: 8px 24px; border-radius: 999px; border: 3px solid #4a505b; background: var(--panel); font-size: ${rtl ? 34 : 33}px; font-weight: 600; white-space: nowrap; }
      .chip2 i { width: 20px; height: 20px; border-radius: 50%; display: block; flex: none; }
      #chipW { ${S}: 72px; top: 446px; border-color: var(--good); } #chipW i { background: var(--good); }
      #chipRow { position: absolute; ${S}: 72px; top: 446px; display: flex; gap: 14px; }
      #chipB { border-color: var(--bad); opacity: 0; } #chipB i { background: var(--bad); }
      #chipS { opacity: 0; }
      #barG { position: absolute; inset: 0; }
      #bcap { ${S}: 72px; top: 548px; font-size: ${rtl ? 34 : 33}px; font-weight: 600; color: var(--muted); }
      #track { left: 72px; top: ${TY}px; width: ${TRACK}px; height: 28px; border-radius: 14px; background: #2f343d; overflow: hidden; }
      #track > i { position: absolute; top: 0; bottom: 0; display: block; }
      #fillG { ${S}: 0; width: 0; background: var(--good); }
      #fillC { ${S}: 0; width: 0; background: var(--bad); }
      #hatch { ${S}: 0; width: ${X44}px; opacity: 0; background: repeating-linear-gradient(45deg, #5b616c 0 6px, #2b2f37 6px 13px); }
      #gapS { ${S}: ${X44}px; width: ${GAP}px; opacity: 0; background: var(--warn); }
      #ticks { left: 72px; top: ${TY + 42}px; width: ${TRACK}px; height: 40px; }
      .tick { position: absolute; top: 0; width: 0; display: flex; justify-content: center; }
      .tick span { font-family: "Inter", sans-serif; font-size: 32px; line-height: 40px; font-weight: 600; color: var(--muted); }
      .nd { position: absolute; ${S}: 72px; top: 0; width: 0; height: 0; opacity: 0; }
      .fl { position: absolute; left: 0; width: 0; display: flex; justify-content: center; }
      .fl span { display: block; white-space: nowrap; height: 64px; line-height: 58px; padding: 0 20px; border-radius: 14px; border: 3px solid; font-weight: 800; }
      #gStem { position: absolute; left: -4px; top: ${TY - 86}px; width: 8px; height: 126px; border-radius: 4px; background: var(--good); display: block; }
      #gV, #gL { top: ${TY - 150}px; }
      #gV span { background: var(--good); border-color: var(--good); color: #131519; font-family: "Inter", sans-serif; font-size: 42px; }
      #gL span { transform: translateX(${rtl ? 40 : -40}px); border-style: dashed; border-color: var(--good); color: var(--good); background: #131519; font-size: ${rtl ? 32 : 31}px; }
      #cBar { position: absolute; left: -5px; top: ${TY - 14}px; width: 10px; height: 56px; border-radius: 5px; background: var(--bad); display: block; }
      #cPtr { position: absolute; left: -12px; top: ${TY + 86}px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-bottom: 14px solid var(--bad); display: block; }
      #cQ, #cL { top: ${TY + 100}px; }
      #cQ span { background: var(--bad); border-color: var(--bad); color: #131519; font-family: ${font}; font-size: 44px; min-width: 70px; text-align: center; }
      #cL span { border-color: var(--bad); color: var(--bad); background: rgba(255,107,94,0.12); font-size: ${rtl ? 32 : 31}px; }
      #gapB { ${S}: ${72 + X44}px; top: ${TY - 26}px; width: ${GAP}px; height: 16px; border: 4px solid var(--warn); border-bottom: none; border-radius: 6px 6px 0 0; transform-origin: 50% 100%; }
      #lead { ${S}: ${72 + X44 + GAP / 2}px; top: ${TY - 29}px; width: 150px; height: 4px; border-radius: 2px; background: var(--warn); transform-origin: ${rtl ? "100%" : "0"} 50%; transform: rotate(${rtl ? 165 : 195}deg); }
      #gapV { ${E}: ${W - 72 - 660}px; top: 566px; font-family: "Inter", sans-serif; font-size: 124px; line-height: 1; font-weight: 800; color: var(--warn); letter-spacing: -0.03em; transform-origin: ${rtl ? "0" : "100%"} 100%; }
      #arith { left: 72px; right: 72px; top: 950px; text-align: center; font-size: 66px; line-height: 1.2; color: var(--ink); }
      .aw { display: inline-block; opacity: 0; } .aw.res { color: var(--warn); }
      #ship { left: 72px; right: 72px; top: 1096px; display: flex; justify-content: center; }
      #shipB { position: relative; padding: ${rtl ? "12px 80px 18px" : "20px 80px 24px"}; border-radius: 999px; border: 4px solid var(--good); background: rgba(108,196,160,0.14); color: var(--good); font-size: ${rtl ? 52 : 50}px; line-height: 1.2; font-weight: 800; display: block; white-space: nowrap; }
      #strike { position: absolute; left: -16px; right: -16px; top: 50%; height: 7px; margin-top: -3px; border-radius: 4px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      /* 9 - the sting */
      #tile2 { left: 190px; right: 190px; top: 780px; height: 290px; border-color: var(--bad); }
      #tile2 b { font-size: 150px; } #tile2 b i { font-size: 96px; }
      #tile2 > span { font-size: ${rtl ? 36 : 36}px; margin-top: 6px; }
      /* 10 - the remedy */
      #old { ${S}: 72px; top: 660px; width: 270px; height: 280px; border-radius: 24px; border: 3px solid #4a505b; background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 30px; }
      #old span { font-size: ${rtl ? 46 : 48}px; font-weight: 800; color: var(--muted); white-space: nowrap; }
      #old u { display: flex; justify-content: space-between; align-items: center; width: 190px; height: 12px; border-radius: 6px; background: #4a505b; text-decoration: none; }
      #old u i { width: 22px; height: 22px; border-radius: 50%; background: #7d838e; display: block; }
      #oldX { position: absolute; left: 4%; right: 4%; top: 50%; height: 8px; margin-top: -4px; border-radius: 4px; background: var(--bad); display: block; }
      #jcard { ${E}: 72px; top: 470px; width: 626px; padding: 30px 40px; border-radius: 30px; border: 5px solid var(--c); background: rgba(var(--c-rgb), 0.08); }
      .jr { display: flex; align-items: center; gap: 28px; height: 200px; font-size: ${rtl ? 60 : 58}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      .jr + .jr { border-top: 2px solid rgba(var(--c-rgb), 0.3); }
      .ck { width: 70px; height: 70px; border-radius: 50%; background: var(--good); color: #131519; font-family: "Inter", sans-serif; font-size: 44px; font-weight: 800; font-style: normal; display: flex; align-items: center; justify-content: center; flex: none; }
      .jr .mono { font-size: 60px; font-weight: 500; } .jr .g { color: var(--good); } .jr .b { color: var(--bad); } .jr b { font-weight: 500; }
      /* 11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 382 : 352}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 26 : 28}px; }
      #final > * { opacity: 0; }
      #f1 { align-self: stretch; position: relative; height: 198px; }
      #f1 > * { position: absolute; }
      .fl2 { font-size: ${rtl ? 31 : 30}px; line-height: 40px; font-weight: 800; white-space: nowrap; }
      #fW { ${E}: 0; top: 0; color: var(--good); }
      #fTrack { left: 0; right: 0; top: 54px; height: 24px; border-radius: 12px; background: #2f343d; overflow: hidden; }
      #fTrack i { position: absolute; top: 0; bottom: 0; display: block; }
      #fTrack .h { ${S}: 0; width: ${X44}px; background: repeating-linear-gradient(45deg, #5b616c 0 6px, #2b2f37 6px 13px); }
      #fTrack .a { ${S}: ${X44}px; width: ${GAP}px; background: var(--warn); }
      #fmG { ${S}: ${X46 - 4}px; top: 42px; width: 8px; height: 42px; border-radius: 4px; background: var(--good); }
      #fmC { ${S}: ${X44 - 4}px; top: 48px; width: 8px; height: 42px; border-radius: 4px; background: var(--bad); }
      #fB { ${E}: ${TRACK - X44 - 24}px; top: 92px; color: var(--bad); }
      .ft { top: 92px; font-family: "Inter", sans-serif; font-size: 30px; line-height: 40px; font-weight: 600; color: var(--muted); }
      #ft1 { ${S}: 4px; } #ft5 { ${E}: 4px; }
      #fGap { left: 0; right: 0; top: 142px; display: flex; justify-content: center; }
      #fGap span { padding: 5px 24px; border-radius: 999px; border: 3px solid var(--warn); background: rgba(242,184,75,0.12); color: var(--warn); font-size: ${rtl ? 31 : 31}px; line-height: 40px; font-weight: 800; white-space: nowrap; }
      .remedy { font-size: ${rtl ? 33 : 32}px; line-height: 1.25; font-weight: 600; color: var(--muted); }
      #final #f3 { opacity: 1; align-self: stretch; display: flex; flex-direction: column; gap: 10px; }
      #f3 span { opacity: 0; display: flex; align-items: center; gap: 16px; padding: ${rtl ? "5px 26px 7px" : "8px 26px"}; border-radius: 16px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.07); font-size: ${rtl ? 32 : 32}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #f3 i { font-style: normal; color: var(--good); font-weight: 800; font-family: "Inter", sans-serif; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "12px 24px 16px" : "16px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 40 : 40}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: ${rtl ? "6px 24px 8px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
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
        <div class="abs" id="mini">${score}</div>

        ${heads}

        <div id="hk"><div id="hk1">${iso(c.hk1)}</div><div id="hk2">${esc(c.hk2)}</div></div>
        <div class="abs" id="who">${esc(c.who)}</div>
        <div class="abs stile" id="tile"><b>${score}</b><span>${c.tileCap.split(" · ").map(gloss).join(rtl ? "<br>" : " · ")}</span></div>

        <div class="abs stat" id="st1"><b>${esc(c.s1v)}</b><span>${esc(c.s1l)}</span></div>
        <div class="abs stat" id="st2"><small>${esc(c.s2pre)}</small><b>${esc(c.s2v)}</b><span>${esc(c.s2l)}</span></div>
        <div class="abs" id="loopWrap"><div id="loop"><i></i></div></div>

        <div class="abs" id="pcard"><div id="plabel">${esc(c.plabel)}</div><div>${prompt}</div></div>
        <div class="abs" id="strip">${iso(c.prompt)}</div>

        <div class="abs chip2" id="chipW"><i></i><span>${esc(c.chipW)}</span></div>
        <div id="chipRow"><div class="chip2" id="chipB"><i></i><span>${esc(c.chipB)}</span></div><div class="chip2" id="chipS"><span>${esc(c.chipS)}</span></div></div>

        <div id="barG">
          <div class="abs" id="bcap">${iso(c.bcap)}</div>
          <div class="abs" id="track"><i id="fillG"></i><i id="fillC"></i><i id="hatch"></i><i id="gapS"></i></div>
          <div class="abs" id="ticks">${ticks}</div>
          <div class="nd" id="ndG">
            <i id="gStem"></i>
            <div class="fl" id="gV" style="opacity:0"><span>4.6</span></div>
            <div class="fl" id="gL" style="opacity:0"><span id="gLs">${iso(c.working)}</span></div>
          </div>
          <div class="nd" id="ndC">
            <i id="cBar"></i><i id="cPtr"></i>
            <div class="fl" id="cQ"><span id="cQs">${rtl ? "؟" : "?"}</span></div>
            <div class="fl" id="cL" style="opacity:0"><span>${iso(c.broken)}</span></div>
          </div>
          <div class="abs" id="gapB"></div>
          <div class="abs" id="lead"></div>
          <div class="abs" id="gapV">0.2</div>
          <div class="abs mono" id="arith" dir="ltr">${arith}</div>
        </div>
        <div class="abs" id="ship"><span id="shipB">${esc(c.ship)}<i id="strike"></i></span></div>

        <div class="abs stile" id="tile2"><b>${score}</b><span>${esc(c.tileCap2)}</span></div>

        <div class="abs" id="old"><span>${iso(c.old)}</span><u><i></i><i></i><i></i><i></i><i></i></u><i id="oldX"></i></div>
        <div class="abs" id="jcard" style="opacity:1;visibility:hidden">
          <div class="jr" id="jr1"><i class="ck">${TICK}</i><span>${esc(c.row1)}</span></div>
          <div class="jr" id="jr2"><i class="ck">${TICK}</i><span>${esc(c.row2)}</span></div>
          <div class="jr" id="jr3"><i class="ck">${TICK}</i><bdi dir="ltr" class="mono"><b class="g">PASS</b> / <b class="b">FAIL</b></bdi></div>
        </div>

        <div id="final">
          <div id="f1">
            <div class="fl2" id="fW">${iso(c.fWorking)}</div>
            <div id="fTrack"><i class="h"></i><i class="a"></i></div>
            <div id="fmG"></div><div id="fmC"></div>
            <div class="ft" id="ft1">1</div><div class="ft" id="ft5">5</div>
            <div class="fl2" id="fB">${iso(c.fBroken)}</div>
            <div id="fGap"><span>${iso(c.gap)}</span></div>
          </div>
          <div class="remedy" id="f2">${esc(c.remedy)}</div>
          <div id="f3"><span id="r1"><i>${TICK}</i> ${esc(c.r1)}</span><span id="r2"><i>${TICK}</i> <b style="font-weight:600">${lat(c.r2)}</b></span><span id="r3"><i>${TICK}</i> ${esc(c.r3)}</span></div>
          <div class="ask" id="f4">${esc(c.ask)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir}, X46 = ${X46}, X44 = ${X44};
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

      // 1 - the 4.6 tile, there from the first frame; the problem snaps in at 1.5 s
      tl.set("#who", { opacity: 1 }, 0);
      tl.fromTo("#tile", { opacity: 1, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.set("#hk2", { opacity: 1 }, 1.5);
      tl.to("#tile", { borderColor: "#ff6b5e", duration: 0.2 }, 1.5);
      hide(["#hk", "#who"], 4.2);
      tl.to("#tile", { opacity: 0, scale: 0.2, x: DIR * 380, y: -560, duration: 0.28, ease: out }, 4.2);
      // 2 - why a model judge at all: 230 test cases, two reviewers manage about 30 a day
      tl.fromTo("#mini", { opacity: 0, scale: 1.4 }, { opacity: 0.4, scale: 1, duration: 0.3, ease: inn }, 4.55);
      show("#st1", 4.9, { x: -DIR * 70 }, 0.4);
      show("#st2", 5.2, { x: DIR * 70 }, 0.4);
      tl.set("#loopWrap", { scaleX: DIR }, 0);
      tl.fromTo("#loopWrap", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 5.4);
      tl.fromTo("#loop", { rotation: 0 }, { rotation: 360, duration: 1, ease: "power2.inOut" }, 5.6);
      tl.to(["#st1", "#st2"], { opacity: 0, y: -50, duration: 0.25, ease: out }, 8.9);
      hide("#loopWrap", 8.9);
      // 3 - Faisal's fix: the judge prompt, typed word by word
      show("#pcard", 9.6, { y: 60 }, 0.45);
      tl.fromTo(".pw", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", stagger: 0.15 }, 10.1);
      tl.to("#pk", { borderBottomColor: "#f2b84b", duration: 0.3 }, 11.55);
      tl.to("#pcard", { opacity: 0, scale: 0.5, y: -160, duration: 0.28, ease: out }, 12.7);
      hide("#mini", 12.7);
      // 4 - the bar: the needle sweeps to 4.6, and "Ship?"
      tl.fromTo("#strip", { opacity: 0, y: 20 }, { opacity: 0.75, y: 0, duration: 0.3, ease: inn }, 13.05);
      show("#track", 13.1, { scaleX: 0.2 }, 0.4);
      show("#ticks", 13.25, { y: 10 }, 0.3);
      show("#bcap", 13.2);
      show("#chipW", 13.3, { scale: 0.8 }, 0.3);
      tl.fromTo("#ndG", { opacity: 0, x: 0 }, { opacity: 1, x: 0, duration: 0.2 }, 13.35);
      tl.to("#ndG", { x: DIR * X46, duration: 1.2, ease: "power2.out" }, 13.6);
      tl.to("#fillG", { width: X46, duration: 1.2, ease: "power2.out" }, 13.6);
      tl.fromTo("#gV", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 14.8);
      show("#ship", 15.4, { scale: 0.7 }, 0.3);
      tl.to("#shipB", { scale: 1.1, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 15.8);
      // 5 - the swap: same judge, a prompt broken on purpose
      tl.to("#ship", { opacity: 0.4, duration: 0.3 }, 17.0);
      tl.to("#chipW", { scaleY: 0, opacity: 0, duration: 0.2, ease: out }, 17.4);
      tl.fromTo("#chipB", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 17.6);
      tl.to("#gV", { opacity: 0, duration: 0.15 }, 17.3);
      tl.fromTo("#gL", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 17.45);
      tl.to("#gStem", { opacity: 0.45, duration: 0.3 }, 17.3);
      tl.to("#fillG", { width: 0, duration: 0.7, ease: "power2.inOut" }, 17.35);
      tl.set("#cBar", { y: -40 }, 0);
      tl.fromTo("#ndC", { opacity: 0, x: DIR * X46 }, { opacity: 1, x: DIR * X46, duration: 0.2 }, 17.4);
      tl.to("#ndC", { x: 0, duration: 0.9, ease: "power2.inOut" }, 17.65);
      tl.fromTo("#chipS", { opacity: 0, x: DIR * 30 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 18.7);
      // 6 - the guess: the needle bobs on the spot, the question mark pulses
      tl.to("#cBar", { y: -54, duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut" }, 20.75);
      tl.to("#cQs", { scale: 1.16, duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut" }, 20.75);
      // 7 - the surprise: it runs almost the full length and lands on 4.4
      tl.to("#cBar", { y: 0, duration: 0.1, ease: out }, 23.0);
      tl.to("#ndC", { x: DIR * X44, duration: 0.9, ease: "power2.out" }, 23.1);
      tl.to("#fillC", { width: X44, duration: 0.9, ease: "power2.out" }, 23.1);
      tl.to("#cQ", { opacity: 0, duration: 0.06 }, 23.98);
      tl.fromTo("#cL", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, 24.04);
      tl.to("#ndC", { x: DIR * (X44 + 26), duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 24.3);
      tl.to("#fillC", { width: X44 + 26, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 24.3);
      tl.to("#gStem", { opacity: 1, duration: 0.25 }, 24.75);
      tl.to("#gLs", { borderStyle: "solid", backgroundColor: "#1c3029", duration: 0.25 }, 24.75);
      // 8 - the proof: what both scores share is hatched; only the 0.2 between them is bright
      hide(["#chipB", "#chipS", "#strip"], 26.5, 0.3);
      tl.to("#fillC", { opacity: 0, duration: 0.6 }, 26.6);
      tl.to("#hatch", { opacity: 1, duration: 0.6 }, 26.6);
      tl.to("#gapS", { opacity: 1, duration: 0.2 }, 26.9);
      tl.to("#gapS", { opacity: 0.25, duration: 0.14, yoyo: true, repeat: 3, ease: "sine.inOut" }, 27.12);
      tl.fromTo("#gapB", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 27.6);
      tl.fromTo("#lead", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 27.75);
      tl.fromTo("#gapV", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 27.8);
      tl.set("#arith", { opacity: 1 }, 28.5);
      tl.fromTo(".aw", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", stagger: 0.2 }, 28.6);
      // 9 - the sting: the tile returns, and "Ship?" is struck through
      tl.to("#barG", { opacity: 0.3, scale: 0.78, y: -188, transformOrigin: "50% 560px", duration: 0.5, ease: "power2.inOut" }, 31.0);
      show("#tile2", 31.4, { scale: 0.8 }, 0.4);
      tl.to("#ship", { opacity: 1, duration: 0.3 }, 31.7);
      tl.to("#shipB", { borderColor: "#7d838e", color: "#9aa0aa", backgroundColor: "#1b1e24", duration: 0.3 }, 31.7);
      tl.fromTo("#strike", { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: inn }, 32.2);
      // 10 - the remedy: a narrower judge
      hide(["#barG", "#tile2", "#ship"], 34.2);
      tl.fromTo("#old", { opacity: 0, y: 24 }, { opacity: 0.6, y: 0, duration: 0.35, ease: inn }, 34.9);
      tl.fromTo("#oldX", { rotation: -24, scaleX: 0 }, { rotation: -24, scaleX: 1, duration: 0.3, ease: inn }, 35.15);
      tl.set("#jcard", { visibility: "visible" }, 34.95);
      tl.fromTo("#jcard", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 34.95);
      ["#jr1", "#jr2", "#jr3"].forEach((s, i) => tl.fromTo(s, { opacity: 0, x: DIR * 30 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 35.3 + i * 0.5));
      // 11 - the final frame: built by 41.0 s, then still
      hide(["#old", "#jcard"], 38.2);
      show("#f1", 39.3, { y: 20 }, 0.35);
      show("#f2", 39.9, { y: 14 }, 0.25);
      ["#r1", "#r2", "#r3"].forEach((s, i) => show(s, 39.9 + i * 0.25, { y: 14 }, 0.25));
      show("#f4", 40.5, { y: 14 }, 0.25);
      show("#f5", 40.8, { y: 10 }, 0.2);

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
    h2: (t) => `${t}\n${c.s1v} ${c.s1l} · ${c.s2pre} ${c.s2v} ${c.s2l}`,
    h3: (t) => `${t}\n${c.plabel}: ${c.prompt}`,
    h4: (t) => `${t}\n${c.chipW} · ${c.ship}`,
    h5: (t) => `${t}\n${c.chipS} · ${c.working}`,
    h7: (t) => `${t}\n${c.working} · ${c.broken}`,
    h8: (t) => `${t}\n4.6 − 4.4 = 0.2`,
    h9: (t) => `${t}\n4.6 / 5 · ${c.tileCap2}`,
    h10: (t) => `${t}\n${c.row1} · ${c.row2} · ${c.row3}`,
  };
  const cues = [[0.1, 4.3, `${c.who}: 4.6 / 5 · ${c.tileCap}\n${c.hk1} ${c.hk2}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h11") {
      cues.push([a + 0.05, 43.4, `${c[k]}\n${c.fWorking} · ${c.fBroken} · ${c.gap}`]);
      cues.push([43.5, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the 4.6 tile with the coral line "The judge can't tell good from bad."
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
// Segment 7 starts at 23.8, not 23, so "Four point four" is said as the 4.4 label lands (24.04).
export const SEGMENTS = [0, 4.5, 9.2, 13, 17, 20.5, 23.8, 26.5, 31, 34.5, 38.5, 42, 49];
