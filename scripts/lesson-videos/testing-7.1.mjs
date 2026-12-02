// Lesson video: Software Testing 7.1, "The judge agrees 70% of the time. It passed every bad answer."
// Copy and numbers live in videos/lessons/testing-7.1.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.6, STILL = 42.6; // nothing moves after STILL except the progress rail
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 5.2, 9.8], ["h3", 9.8, 13.6], ["h4", 13.6, 17.6], ["h5", 17.6, 21.8], ["h6", 21.8, 27.4],
  ["h7", 27.4, 32.2], ["h8", 32.2, 37.2], ["h9", 37.2, 41], ["h10", 41, null],
];
const TICK = "✓", CROSS = "✗";
// The lesson's data: 20 answers, 14 good then 6 bad; the second judge's verdicts.
const N = 20, GOOD = 14;
const SECOND = [...Array(13).fill(true), false, true, true, false, false, false, false];
// Grid geometry (px): 5 x 4 tiles across the full content width.
const GY = 380, TW = 168, TH = 130, GAP = 24, GW = 936;
const S1 = 0.7, S2 = 0.9;            // the grid's size during the proof and for the second judge
const LANE1 = 876, LANE2 = 1030, LH = 76, BARW = GW * 0.7, SEG = BARW / GOOD;
const HSQ = 110, HSY = 1030;          // the six red squares of the hook
const PT = 366;                      // top of the result rows in the final frame
const P78 = 584, P9 = 260;           // how far down the rows sit in beats 7-8 and in beat 9
const TRK = 856;                     // length of the kappa track

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  // Whole words; a parenthesised English gloss stays together, left to right, on one line.
  const headWords = (t) => t.split(/(\([^)]*\))/).filter((x) => x.trim()).map((x) => (x.startsWith("(")
    ? `<span class="w gl"><bdi dir="ltr">${esc(x)}</bdi></span>` : words(x.trim(), "w"))).join(" ");
  const heads = HEADS.map(([k]) => k === "h9"
    ? `<h2 class="head" id="h9">${words(c.h9a, "w")}<br>${words(c.h9b, "w2")}</h2>`
    : `<h2 class="head" id="${k}">${headWords(c[k])}</h2>`).join("\n        ");
  // Centre of tile i on the frame when the grid is drawn at scale s (Arabic counts from the right).
  const tc = (i, s) => {
    let gx = (i % 5) * (TW + GAP) + TW / 2;
    if (rtl) gx = GW - gx;
    return [W / 2 + (gx - GW / 2) * s, GY + (Math.floor(i / 5) * (TH + GAP) + TH / 2) * s];
  };
  const tiles = Array.from({ length: N }, (_, i) => {
    const good = i < GOOD, pass2 = SECOND[i];
    return `<div class="tile ${good ? "g" : "b"}" id="t${i}"><div class="face"><i class="ln l1"></i><i class="ln l2"></i><i class="ln l3"></i><i class="ul"></i></div>`
      + (good ? `<div class="ring" id="ring${i}"><i>${TICK}</i></div>` : "")
      + (i >= 13 && i <= 15 ? `<div class="amb"></div>` : "")
      + `<div class="stw"><span class="st st1" id="sa${i}"><b>${esc(c.pass)}</b></span></div>`
      + `<div class="stw"><span class="st st2${pass2 ? "" : " fail"}" id="sb${i}"><b>${pass2 ? esc(c.pass) : `${CROSS} ${esc(c.fail)}`}</b></span></div></div>`;
  }).join("");
  // The six red squares of the hook: each one flies to its red tile.
  const hx = (k) => { const x = (W - (6 * HSQ + 5 * 20)) / 2 + HSQ / 2 + k * (HSQ + 20); return rtl ? W - x : x; };
  const hsq = Array.from({ length: 6 }, (_, k) => `<i class="hsq" id="hs${k}" style="left:${hx(k) - HSQ / 2}px"></i>`).join("");
  const fly = Array.from({ length: 6 }, (_, k) => { const [x, y] = tc(GOOD + k, 1); return [Math.round(x - hx(k)), Math.round(y - (HSY + HSQ / 2))]; });
  // The 14 dots: from each good tile (small grid) into its slot of the chance bar.
  const slotX = (k) => (rtl ? W - 72 - (k + 0.5) * SEG : 72 + (k + 0.5) * SEG);
  const dots = Array.from({ length: GOOD }, (_, k) => { const [x, y] = tc(k, S1); return `<i class="dot" id="d${k}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"></i>`; }).join("");
  const dotTo = Array.from({ length: GOOD }, (_, k) => { const [x, y] = tc(k, S1); return [+(slotX(k) - x).toFixed(1), +(LANE2 + LH / 2 - y).toFixed(1)]; });
  const segs = Array.from({ length: GOOD }, (_, k) => `<i class="seg" id="sg${k}"></i>`).join("");
  const tick = `<i class="ck">${TICK}</i>`;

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
        --hatch: repeating-linear-gradient(135deg, #ff6b5e 0 12px, #d4463a 12px 20px);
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
      .w, .w2 { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .gl { white-space: nowrap; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h10 { text-align: center; top: ${rtl ? 214 : 218}px; font-size: ${rtl ? 66 : 72}px; white-space: nowrap; }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .ck { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      /* the claim under test, docked opposite the tag */
      #chipJ { ${E}: 72px; top: 58px; padding: 10px 20px; border-radius: 14px; border: 3px solid var(--c); color: var(--c); background: rgba(var(--c-rgb), 0.1); font-size: ${rtl ? 31 : 30}px; font-weight: 800; white-space: nowrap; }
      /* 1 - the status report, the hook and the six red squares */
      #card { position: absolute; left: 72px; right: 72px; top: 200px; padding: 30px 40px 34px; border-radius: 28px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 12px solid var(--c); transform-origin: ${rtl ? "0" : "100%"} 0; }
      .ccap { font-size: ${rtl ? 31 : 32}px; font-weight: 600; color: var(--muted); }
      .cA { font-size: ${rtl ? 46 : 46}px; font-weight: 600; margin-top: ${rtl ? 14 : 20}px; }
      .cbig { display: flex; align-items: center; gap: 30px; }
      .cbig bdi { display: block; font-family: "Inter", sans-serif; font-size: ${rtl ? 184 : 170}px; line-height: 1.24; font-weight: 800; letter-spacing: -0.03em; color: var(--c); }
      #okTick { width: 88px; height: 88px; border-radius: 50%; border: 6px solid var(--good); background: rgba(108,196,160,0.12); color: var(--good); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-weight: 800; font-size: 54px; opacity: 0; }
      .cB { font-size: 46px; font-weight: 600; }
      .cbtn { display: flex; justify-content: flex-end; margin-top: ${rtl ? 26 : 14}px; }
      #btn { position: relative; padding: 14px 44px; border-radius: 16px; border: 3px solid var(--ink); font-size: ${rtl ? 40 : 38}px; font-weight: 800; opacity: 0; }
      #btnRing { position: absolute; inset: -11px; border-radius: 24px; border: 4px solid var(--c); opacity: 0; }
      #hook { left: 72px; right: 72px; top: ${rtl ? 800 : 776}px; text-align: center; font-size: ${rtl ? 86 : 92}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; color: var(--bad); text-wrap: balance; opacity: 1; }
      .hsq { position: absolute; top: ${HSY}px; width: ${HSQ}px; height: ${HSQ}px; border-radius: 18px; background: var(--hatch); display: block; opacity: 0; }
      /* 2-5 - the 20 labelled answers */
      #grid { position: absolute; left: 72px; top: ${GY}px; width: ${GW}px; display: grid; grid-template-columns: repeat(5, ${TW}px); gap: ${GAP}px; transform-origin: 50% 0; }
      .tile { position: relative; height: ${TH}px; opacity: 0; }
      .face { position: absolute; inset: 0; border-radius: 16px; }
      .tile.g .face { background: var(--good); }
      .tile.b .face { background: var(--hatch); }
      .ln { position: absolute; inset-inline-start: 18px; height: 7px; border-radius: 4px; background: rgba(19,21,25,0.26); display: block; }
      .l1 { top: 22px; width: 118px; } .l2 { top: 42px; width: 132px; } .l3 { top: 62px; width: 84px; }
      .ul { position: absolute; inset-inline-start: 18px; bottom: 18px; width: 46px; height: 6px; border-radius: 3px; background: rgba(19,21,25,0.62); display: block; }
      .ring { position: absolute; inset: -8px; border-radius: 23px; border: 5px solid #fff; opacity: 0; }
      .ring i { position: absolute; top: -17px; inset-inline-end: -17px; width: 42px; height: 42px; border-radius: 50%; background: #fff; color: #131519; display: flex; align-items: center; justify-content: center; font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 30px; }
      .amb { position: absolute; inset: -10px; border-radius: 25px; border: 6px dashed var(--warn); opacity: 0; }
      .stw { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
      .st b { font-weight: inherit; display: block; }
      .st { padding: ${rtl ? "6px 14px 9px" : "9px 16px 10px"}; border-radius: 10px; border: 4px solid #ece9e3; background: #131519; color: #ece9e3; font-size: 34px; line-height: 1.25; font-weight: 800; letter-spacing: ${rtl ? 0 : "0.05em"}; white-space: nowrap; opacity: 0; }
      .st.fail { border: 5px double #131519; background: #ece9e3; color: #131519; padding-inline: ${rtl ? 6 : 10}px; }
      #legend { ${S}: 72px; top: 996px; display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 40 : 38}px; font-weight: 600; white-space: nowrap; }
      .sw { width: 38px; height: 38px; border-radius: 9px; display: block; }
      .sw.g { background: var(--good); } .sw.b { background: var(--hatch); }
      #legend .sep { color: var(--muted); margin: 0 6px; }
      #tally { ${S}: 72px; top: 1082px; padding: 12px 26px; border-radius: 16px; border: 3px solid #ece9e3; background: rgba(19,21,25,0.86); font-size: ${rtl ? 40 : 40}px; font-weight: 800; white-space: nowrap; }
      #tally .sep { color: var(--muted); margin: 0 8px; }
      #tally .f { color: var(--muted); }
      #match { ${S}: 72px; top: 1078px; display: flex; align-items: baseline; gap: 18px; white-space: nowrap; }
      .cn { font-family: "JetBrains Mono", monospace; font-size: 84px; line-height: 1.15; font-weight: 500; }
      #match span.lb { font-size: ${rtl ? 44 : 44}px; font-weight: 600; color: var(--muted); }
      #big70 { ${E}: 72px; top: 986px; display: flex; flex-direction: column; align-items: center; transform-origin: 50% 50%; }
      #big70 bdi { font-family: "Inter", sans-serif; font-size: 150px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; color: var(--c); }
      #big70 span { font-size: ${rtl ? 36 : 36}px; font-weight: 600; color: var(--muted); margin-top: ${rtl ? 0 : 4}px; }
      #caught { ${S}: 72px; top: ${rtl ? 1062 : 1070}px; color: var(--bad); white-space: nowrap; }
      #caught span.lb { display: block; font-size: ${rtl ? 40 : 38}px; font-weight: 800; }
      #caught .cn { display: inline-block; }
      /* 6-7 - the proof: two bars of the same length, then the cut */
      .lane { left: 72px; right: 72px; height: ${LH}px; border-radius: 14px; background: #1f232a; border: 2px solid var(--line); }
      #lane1 { top: ${LANE1}px; } #lane2 { top: ${LANE2}px; }
      #bar1 { position: absolute; ${S}: 72px; top: ${LANE1}px; width: ${BARW}px; height: ${LH}px; border-radius: 14px; background: var(--c); transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; }
      #bar2 { position: absolute; ${S}: 72px; top: ${LANE2}px; width: ${BARW}px; height: ${LH}px; border-radius: 14px; overflow: hidden; display: flex; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .seg { flex: 1; display: block; opacity: 0; background: repeating-linear-gradient(45deg, #a3a8b1 0 9px, #5b6069 9px 18px); }
      .blab { ${S}: 72px; font-size: ${rtl ? 36 : 34}px; font-weight: 600; white-space: nowrap; }
      #lbl1 { top: ${LANE1 - (rtl ? 58 : 48)}px; } #lbl2 { top: ${LANE2 - (rtl ? 58 : 48)}px; color: #b9bdc4; }
      .bval { ${S}: ${72 + BARW + 22}px; font-family: "Inter", sans-serif; font-size: 62px; line-height: ${LH}px; font-weight: 800; }
      #val1 { top: ${LANE1}px; color: var(--c); } #val2 { top: ${LANE2}px; color: #b9bdc4; }
      #guide { ${S}: ${72 + BARW - 2}px; top: ${LANE1 - 16}px; height: ${LANE2 + LH + 16 - (LANE1 - 16)}px; width: 0; border-inline-start: 4px dashed var(--ink); transform-origin: 50% 0; }
      #barCap { ${S}: 72px; top: ${LANE2 + LH + 22}px; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .dot { position: absolute; width: 20px; height: 20px; margin: -10px; border-radius: 50%; background: var(--good); border: 3px solid #131519; display: block; opacity: 0; }
      #res { left: 72px; right: 72px; top: 968px; text-align: center; font-family: ${font}; font-size: ${rtl ? 116 : 124}px; line-height: 1.15; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; color: var(--bad); white-space: nowrap; }
      #sub { left: 72px; right: 72px; top: ${rtl ? 1132 : 1124}px; text-align: center; font-size: ${rtl ? 42 : 42}px; font-weight: 600; }
      /* 7-10 - the two result rows and the kappa track */
      #panel { position: absolute; left: 72px; right: 72px; top: ${PT}px; }
      .jrow { height: 96px; margin-bottom: 12px; padding: 0 22px; border-radius: 18px; background: #15171c; border: 3px solid #3a3f49; display: flex; align-items: center; gap: 22px; white-space: nowrap; opacity: 0; }
      #row1 { border-inline-start: 14px solid var(--bad); position: relative; z-index: 2; } #row2 { border-inline-start: 14px solid var(--good); }
      .jn { flex: 1; font-size: ${rtl ? 35 : 34}px; font-weight: 800; }
      .ja { position: relative; width: ${rtl ? 276 : 268}px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; }
      .jk { padding: 8px 20px; border-radius: 999px; font-size: ${rtl ? 33 : 32}px; font-weight: 800; color: #131519; }
      #k1 { background: var(--bad); } #k2 { background: var(--good); }
      #bracket { position: absolute; inset-inline-end: 0; top: 50%; width: 16px; height: 108px; border: 3px solid var(--ink); border-inline-start: 0; border-radius: ${rtl ? "8px 0 0 8px" : "0 8px 8px 0"}; transform-origin: 50% 0; opacity: 0; }
      #trk { position: relative; height: 150px; }
      #trk > * { position: absolute; opacity: 0; }
      #hedge { inset-inline-start: ${40 + 0.6 * TRK - 270}px; width: 540px; top: 0; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 44px; font-weight: 600; color: var(--warn); white-space: nowrap; }
      #tline { left: 40px; right: 40px; top: 75px; height: 6px; border-radius: 3px; background: #5b6069; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #ttick { inset-inline-start: ${40 + 0.6 * TRK - 2}px; top: 50px; height: 56px; width: 0; border-inline-start: 4px dashed var(--warn); }
      .tl { top: 106px; width: 100px; text-align: center; font-family: "JetBrains Mono", monospace; font-size: 32px; line-height: 40px; color: var(--muted); }
      #tl0 { inset-inline-start: ${40 - 50}px; } #tl1 { inset-inline-start: ${40 + TRK - 50}px; } #tl6 { inset-inline-start: ${40 + 0.6 * TRK - 50}px; color: var(--warn); }
      .kd { top: 64px; inset-inline-start: ${40 - 14}px; width: 28px; height: 28px; border-radius: 50%; border: 4px solid #131519; }
      #rdot { background: var(--bad); } #gdot { background: var(--good); }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${PT + 216 + 150 + (rtl ? 6 : 14)}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 11 : 16}px; }
      #final > * { opacity: 0; }
      .remedy { font-size: ${rtl ? 35 : 34}px; font-weight: 600; color: var(--muted); }
      .rchips { display: flex; justify-content: center; gap: 14px; opacity: 1 !important; }
      .rchips span { padding: 9px 22px; border-radius: 999px; border: 2px solid var(--good); color: var(--ink); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "10px 24px 14px" : "16px 24px 18px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 40 : 40}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 6 : 10}px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: 1.3; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div class="abs" id="chipJ">${iso(c.chip)}</div>

        ${heads}

        <div id="card">
          <div class="ccap">${esc(c.cardCap)}</div>
          <div class="cA">${esc(c.cardA)}</div>
          <div class="cbig"><bdi dir="ltr">70%</bdi><i id="okTick">${TICK}</i></div>
          ${c.cardB ? `<div class="cB">${esc(c.cardB)}</div>` : ""}
          <div class="cbtn"><div id="btn">${esc(c.button)}<i id="btnRing"></i></div></div>
        </div>
        <div class="abs" id="hook">${words(c.hook, "w")}</div>
        ${hsq}

        <div id="grid">${tiles}</div>
        <div class="abs" id="legend"><i class="sw g"></i><span><bdi dir="ltr" id="nG">14</bdi> ${esc(c.good)}</span><span class="sep">·</span><i class="sw b"></i><span><bdi dir="ltr" id="nB">6</bdi> ${esc(c.bad)}</span></div>
        <div class="abs" id="tally"><span>${esc(c.pass)} <bdi dir="ltr" id="nP">20</bdi></span><span class="sep">·</span><span class="f">${esc(c.fail)} <bdi dir="ltr">0</bdi></span></div>
        <div class="abs" id="match"><bdi dir="ltr" class="cn"><span id="nM">14</span> / 20</bdi><span class="lb">${esc(c.match)}</span></div>
        <div class="abs" id="big70"><bdi dir="ltr">70%</bdi><span>${esc(c.agreeLabel)}</span></div>
        <div class="abs" id="caught"><span class="lb">${esc(c.caught)}</span><bdi dir="ltr" class="cn" id="cnum">0 / <span id="nC">1</span></bdi></div>

        <div class="abs lane" id="lane1"></div>
        <div class="abs lane" id="lane2"></div>
        <div id="bar1"></div>
        <div id="bar2">${segs}</div>
        <div class="abs blab" id="lbl1">${esc(c.bar1)}</div>
        <div class="abs blab" id="lbl2">${esc(c.bar2)}</div>
        <div class="abs bval" id="val1"><bdi dir="ltr">70%</bdi></div>
        <div class="abs bval" id="val2"><bdi dir="ltr">70%</bdi></div>
        <div class="abs" id="guide"></div>
        <div class="abs" id="barCap">${iso(c.barCap)}</div>
        ${dots}
        <div class="abs" id="res">${esc(c.kappa)} <bdi dir="ltr">0.00</bdi></div>
        <div class="abs" id="sub">${esc(c.sub)}</div>

        <div id="panel">
          <div class="jrow" id="row1"><span class="jn">${esc(c.name1)}</span><span class="ja" id="ag1">${iso(c.agree1)}<i id="bracket"></i></span><span class="jk" id="k1">${esc(c.kappa)} <bdi dir="ltr">0.00</bdi></span></div>
          <div class="jrow" id="row2"><span class="jn">${esc(c.name2)}</span><span class="ja" id="ag2">${iso(c.agree2)}</span><span class="jk" id="k2">${esc(c.kappa)} <bdi dir="ltr">0.63</bdi></span></div>
          <div id="trk">
            <div id="hedge">${iso(c.hedge)}</div>
            <div id="tline"></div><div id="ttick"></div>
            <div class="tl" id="tl0">0</div><div class="tl" id="tl6">0.6</div><div class="tl" id="tl1">1</div>
            <div class="kd" id="rdot"></div><div class="kd" id="gdot"></div>
          </div>
        </div>

        <div id="final">
          <div class="remedy" id="f1">${esc(c.remedy)}</div>
          <div class="rchips"><span id="f2">${tick} ${iso(c.r1)}</span><span id="f3">${tick} ${esc(c.r2)}</span></div>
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
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const FLY = ${JSON.stringify(fly)}, DOT = ${JSON.stringify(dotTo)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const count = (id, to, t, dur) => { const o = { v: 0 }, el = document.getElementById(id); tl.to(o, { v: to, duration: dur, ease: "none", onUpdate: () => { el.textContent = Math.round(o.v); } }, t); };
      // The background comes to rest with the final frame; only the rail runs to the end.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      gsap.set(".st", { rotation: -8 });
      gsap.set("#panel", { y: ${P78} });

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the status report is there from the first frame; then the red hook and six red squares
      tl.fromTo("#card", { opacity: 1, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#okTick", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 0.5);
      tl.fromTo("#hook .w", { opacity: 0, y: -34 }, { opacity: 1, y: 0, duration: 0.28, ease: "back.out(2)", stagger: 0.08 }, 1.2);
      tl.fromTo("#card", { x: 0 }, { x: 10, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 1.25);
      tl.fromTo(".hsq", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)", stagger: 0.08 }, 2.3);
      show("#btn", 3.2, { y: 12 }, 0.35);
      tl.fromTo("#btnRing", { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.3, duration: 0.5, ease: "power1.out", repeat: 1, immediateRender: false }, 3.25);
      tl.set("#btnRing", { opacity: 0.55, scale: 1.08 }, 4.2);
      tl.to("#hook", { opacity: 0, duration: 0.25, ease: out }, 4.9);
      tl.to("#card", { x: ${sgn * 330}, y: -150, scale: 0.2, opacity: 0, duration: 0.28, ease: out }, 4.9);
      // 2 - the engineer labels 20 answers: 14 good, 6 bad
      show("#chipJ", 5.25, { scale: 0.5 }, 0.35);
      for (let i = 0; i < ${N}; i++) tl.fromTo("#t" + i, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 5.6 + i * 0.06);
      for (let k = 0; k < 6; k++) {
        tl.to("#hs" + k, { x: FLY[k][0], y: FLY[k][1], scaleX: ${(TW / HSQ).toFixed(3)}, scaleY: ${(TH / HSQ).toFixed(3)}, duration: 0.36, ease: "power2.inOut" }, 6.14 + k * 0.06);
        tl.to("#hs" + k, { opacity: 0, duration: 0.1 }, 6.5 + k * 0.06);
      }
      show("#legend", 7.6, { y: 16 }, 0.35);
      count("nG", ${GOOD}, 7.65, 0.7);
      count("nB", ${N - GOOD}, 8.0, 0.5);
      // 3 - the judge stamps PASS on all 20
      for (let i = 0; i < ${N}; i++) {
        tl.fromTo("#sa" + i, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.18, ease: "power2.in" }, 10.05 + i * 0.09);
        tl.fromTo("#t" + i + " .face", { y: 0 }, { y: 2, duration: 0.05, yoyo: true, repeat: 1, immediateRender: false }, 10.23 + i * 0.09);
      }
      tl.to("#grid", { scale: 1.015, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 11.9);
      show("#tally", 12.1, { y: 16 }, 0.35);
      count("nP", ${N}, 12.15, 0.4);
      // 4 - how often do they match? 14 of 20: the report's own 70%
      hide("#tally", 13.8);
      show("#match", 14.15, { y: 16 }, 0.3);
      for (let i = 0; i < ${GOOD}; i++) tl.fromTo("#ring" + i, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.2, ease: inn }, 14.2 + i * 0.12);
      { const o = { v: 1 }, el = document.getElementById("nM"); tl.fromTo(o, { v: 1 }, { v: ${GOOD}, duration: ${(GOOD - 1) * 0.12}, ease: "none", onUpdate: () => { el.textContent = Math.floor(o.v + 0.001); } }, 14.2); }
      show("#big70", 16.1, { scale: 0.5, y: 0 }, 0.4);
      tl.to("#chipJ", { scale: 1.2, backgroundColor: "rgba(${rgb(v.color)}, 0.5)", duration: 0.22, yoyo: true, repeat: 1 }, 16.3);
      // 5 - the surprise: the six bad answers, none caught, and the 70% has not moved
      hide("#match", 17.35);
      tl.to(".tile.g", { opacity: 0.3, duration: 0.4 }, 17.7);
      tl.to(".tile.b", { scale: 1.06, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 17.9);
      tl.to(".tile.b .face", { boxShadow: "0 0 28px rgba(255,107,94,0.85)", duration: 0.4 }, 17.9);
      tl.to(".tile.b .st1", { borderColor: "#ff6b5e", color: "#ff6b5e", borderWidth: 6, duration: 0.3 }, 18.0);
      show("#caught", 19.0, { y: 16 }, 0.3);
      for (let k = 0; k < 6; k++) {
        if (k) tl.set("#nC", { textContent: String(k + 1) }, 19.0 + k * 0.22);
        tl.fromTo("#t" + (${GOOD} + k), { scale: 1 }, { scale: 1.1, duration: 0.1, yoyo: true, repeat: 1, immediateRender: false }, 19.02 + k * 0.22);
      }
      tl.fromTo("#cnum", { x: 0 }, { x: 9, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 20.6);
      // 6 - the proof, part 1: chance alone gives a bar of the same length
      hide(["#legend", "#caught", ".ring"], 21.55);
      tl.to(".tile.b .face", { boxShadow: "0 0 0px rgba(255,107,94,0)", duration: 0.3 }, 21.8);
      tl.to(".tile.g", { opacity: 1, duration: 0.4 }, 21.85);
      tl.to("#grid", { scale: ${S1}, duration: 0.6, ease: "power3.inOut" }, 21.85);
      show(["#lane1", "#lane2"], 22.1, { y: 0 }, 0.3);
      tl.to("#big70", { x: ${sgn * -230}, y: ${LANE1 - 1050}, scale: 0.35, opacity: 0, duration: 0.45, ease: "power2.in" }, 22.05);
      tl.fromTo("#bar1", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.7, ease: "power2.out" }, 22.35);
      show("#lbl1", 22.4, { y: 10 }, 0.3);
      hide("#chipJ", 22.8);
      show("#val1", 23.0, { x: ${sgn * -16}, y: 0 }, 0.3);
      show("#lbl2", 23.3, { y: 10 }, 0.3);
      for (let k = 0; k < ${GOOD}; k++) {
        const t = 23.4 + k * 0.06;
        tl.fromTo("#d" + k, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.12, ease: inn }, t);
        tl.to("#d" + k, { x: DOT[k][0], duration: 0.55, ease: "none" }, t);
        tl.to("#d" + k, { y: DOT[k][1], duration: 0.55, ease: "back.in(1.3)" }, t);
        tl.to("#d" + k, { opacity: 0, duration: 0.08 }, t + 0.55);
        tl.to("#sg" + k, { opacity: 1, duration: 0.08 }, t + 0.53);
      }
      show("#val2", 24.8, { x: ${sgn * -16}, y: 0 }, 0.3);
      tl.fromTo("#guide", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn }, 25.2);
      show("#barCap", 25.6, { y: 12 }, 0.35);
      // 7 - the proof, part 2: kappa removes the chance bar, and nothing is left
      hide(["#lbl2", "#val2", "#guide", "#barCap", "#lane2"], 27.45);
      tl.to("#bar2", { y: ${LANE1 - LANE2}, duration: 0.5, ease: "power2.inOut" }, 27.75);
      hide(["#lbl1", "#val1"], 28.3, 0.15);
      tl.to(["#bar1", "#bar2"], { scaleX: 0, duration: 0.85, ease: "power1.inOut" }, 28.4);
      tl.fromTo("#res", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 29.3);
      show("#sub", 29.7, { y: 14 }, 0.3);
      hide(["#lane1", "#res", "#sub"], 31.55, 0.2);
      tl.to("#grid", { opacity: 0.6, duration: 0.3 }, 31.55);
      show("#row1", 31.75, { y: 24 }, 0.35);
      // 8 - the widening: a second judge, three disagreements
      tl.to("#grid", { opacity: 1, scale: ${S2}, duration: 0.45, ease: "power2.out" }, 32.25);
      tl.to(".st1", { opacity: 0, y: -22, duration: 0.3, ease: out }, 32.3);
      for (let i = 0; i < ${N}; i++) tl.fromTo("#sb" + i, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.18, ease: "power2.in" }, 32.9 + i * 0.07);
      tl.fromTo(".amb", { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 34.5);
      tl.to(".amb", { scale: 1.1, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 34.85);
      show("#row2", 35.2, { y: 24 }, 0.4);
      // 9 - the sting: the two percentages look close, the two kappas do not
      hide("#grid", 36.9);
      tl.to("#panel", { y: ${P9}, duration: 0.5, ease: "power3.inOut" }, 37.2);
      tl.to(["#ag1", "#ag2"], { color: "#ffffff", textShadow: "0 0 18px rgba(255,255,255,0.75)", duration: 0.3 }, 37.6);
      tl.fromTo("#bracket", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.4, ease: inn }, 37.8);
      tl.fromTo("#h9 .w2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 38.6);
      tl.to(["#ag1", "#ag2"], { opacity: 0.5, color: "#ece9e3", textShadow: "0 0 0px rgba(255,255,255,0)", duration: 0.3 }, 38.6);
      tl.to(["#k1", "#k2"], { scale: 1.15, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 38.6);
      tl.fromTo("#tline", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 38.6);
      show(["#tl0", "#tl1", "#ttick", "#tl6", "#rdot"], 38.85, { y: 0 }, 0.25);
      show("#gdot", 38.95, { y: 0 }, 0.1);
      tl.to("#gdot", { x: ${(sgn * 0.63 * TRK).toFixed(1)}, duration: 0.8, ease: "power2.inOut" }, 39.0);
      // 10 - the final frame: the whole lesson on one screen, then still
      tl.to("#panel", { y: 0, duration: 0.4, ease: "power3.inOut" }, 41.0);
      show("#hedge", 41.4, { y: 10 }, 0.3);
      show("#f1", 41.7, { y: 20 }, 0.35);
      show("#f2", 41.7, { y: 20 }, 0.35);
      show("#f3", 41.9, { y: 20 }, 0.35);
      show("#f4", 42.1, { y: 20 }, 0.35);
      show("#f5", 42.4, { y: 0 }, 0.2);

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
  const row1 = `${c.name1} · ${c.agree1} · ${c.kappa} 0.00`, row2 = `${c.name2} · ${c.agree2} · ${c.kappa} 0.63`;
  const extra = {
    h2: (t) => `${t}\n14 ${c.good} · 6 ${c.bad}`,
    h3: (t) => `${t}\n${c.pass} 20 · ${c.fail} 0`,
    h4: (t) => `${t}\n14 / 20 ${c.match}\n70% ${c.agreeLabel}`,
    h5: (t) => `${t}\n${c.caught} 0 / 6`,
    h6: (t) => `${t}\n${c.bar1} · 70%\n${c.bar2} · 70%: ${c.barCap}`,
    h7: (t) => `${t}\n${c.kappa} 0.00\n${c.sub}`,
    h8: (t) => `${t}\n${row2}`,
    h9: () => `${c.h9a}\n${c.h9b}`,
  };
  const card = [c.cardA, "70%", c.cardB].filter(Boolean).join(" ");
  const cues = [[0.1, 5.1, `${c.cardCap}\n${card}\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      cues.push([a + 0.05, 43.9, `${c.h10}\n${row1}\n${row2}\n${c.hedge}`]);
      cues.push([44.0, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the report card with its 70%, the red hook line, the six red squares and the Sign off button.
export const coverAt = 3.9;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5.2, 9.8, 13.6, 17.6, 21.8, 27.4, 32.2, 37.2, 41, 49.6];
