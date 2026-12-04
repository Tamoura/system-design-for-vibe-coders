// Lesson video: AI Product Management 8.2, "The cheapest model turns out to be the most expensive."
// Copy and numbers live in videos/lessons/aipm-8.2.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 50.0;
// Headline beats: [key, start, end]. h1 is on screen from frame 0 (built by hand); h9 is the final frame's rule.
const HEADS = [
  ["h2", 5.3, 9.8], ["h3", 9.9, 14.6], ["h4", 14.7, 21], ["h5", 21.1, 26.6], ["h6", 26.7, 31.2],
  ["h7", 31.3, 37.2], ["h8", 37.3, 42.0], ["h9", 42.1, null],
];
const TICK = "✓", CROSS = "✗";
// Handoff chart (beats 5-6): 300px per $1, baseline at y = 1100.
const B1 = 1100, M_L = 20, M_S = 3, H_L = 300, H_S = 480; // 0.066, 0.0055 (drawn minimum), 1.00, 1.60
// Division chart (beats 7-8): 150px per $1, baseline at y = 1080.
const B2 = 1080, T_L = 160, T_S = 241, R_L = 246, R_S = 482; // 1.066, 1.6055, 1.64, 3.21
// Final frame: 90px per $1 in English, 100px per $1 in Arabic (its copy is shorter, so the band can be taller).

// Arabic: every Latin or numeric run (with its $ or %) is one left-to-right isolate; punctuation stays outside.
const LTR = /[$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => String(s).replace(/\[\[|\]\]/g, "");

export function composition(v, lang) {
  const c = v[lang], n = v.numbers, rtl = lang === "ar";
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const FS = rtl ? 100 : 90, F_L = Math.round(1.64 * FS), F_S = Math.round(3.21 * FS);
  // Whole words only (never letters). [[...]] marks the muted run of a headline.
  const wds = (s, cls = "w") => s.split(" ").filter(Boolean).map((t) => `<span class="${cls}">${L(t)}</span>`).join(" ");
  const mark = (s) => s.split(/(\[\[.+?\]\])/).map((seg) => {
    const em = seg.startsWith("[["), t = (em ? seg.slice(2, -2) : seg).trim();
    return t ? wds(t, em ? "w em" : "w") : "";
  }).filter(Boolean).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${mark(c[k])}</h2>`).join("\n        ");
  const two = (s) => s.split(" · ").map((t) => `<span>${L(t)}</span>`).join("");
  const amt = (s, id = "") => `<bdi dir="ltr"${id ? ` id="${id}"` : ""}>${esc(s)}</bdi>`;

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #8a909b;
        width: 100%; height: 100%; position: relative; overflow: hidden;
        font-family: ${font}; color: var(--ink);
      }
      #stage { position: absolute; inset: 0; }
      .bg-grid { position: absolute; inset: -60px; background-image: radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px); background-size: 44px 44px; }
      .bg-glow { position: absolute; width: 1200px; height: 1200px; ${rtl ? "left: -520px" : "left: 420px"}; top: -560px; border-radius: 50%; background: radial-gradient(circle, rgba(var(--c-rgb), 0.16) 0%, rgba(var(--c-rgb), 0) 62%); }
      .brand { position: absolute; ${S}: 72px; top: 56px; display: flex; align-items: center; gap: 14px; font-family: "JetBrains Mono", monospace; font-size: 24px; letter-spacing: 0.12em; color: var(--muted); direction: ltr; }
      .brand-dot { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; }
      .tag { position: absolute; ${S}: 72px; top: 98px; padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1 { opacity: 1; }
      #h6 { font-size: 58px; }
      #h8 { color: var(--bad); font-size: ${rtl ? 76 : 76}px; line-height: ${rtl ? 1.35 : 1.12}; }
      #h9 { font-size: 58px; } #h9 .em { color: var(--muted); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      .nb { white-space: nowrap; }
      .money { font-family: "Inter", sans-serif; font-weight: 800; letter-spacing: -0.03em; white-space: nowrap; }
      /* the scoreboard chip, opposite the tag */
      #sb { ${E}: 72px; top: 40px; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
      #sb span { display: block; padding: 5px 14px; border-radius: 14px; border: 3px solid var(--good); color: var(--good); background: #17231f; font-size: 30px; line-height: 1.25; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      /* 1-2 - the two bills */
      #cards { position: absolute; left: 72px; right: 72px; top: 420px; height: 380px; display: flex; gap: 20px; transform-origin: ${rtl ? "0" : "100%"} 0; }
      .mc { position: relative; flex: 1; padding: 34px 24px 0; border-radius: 30px; background: var(--panel); border: 4px solid var(--c); }
      #cL { z-index: 2; } #cS { border: 4px dashed #7d838e; }
      .mc .cc { font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .mc .cn { font-size: ${rtl ? 46 : 46}px; line-height: 1.3; font-weight: 800; }
      .mc .ca { display: block; margin-top: 40px; font-size: 94px; line-height: 1.15; text-align: ${S}; direction: ltr; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #chipCase { position: absolute; ${S}: 0; top: -66px; padding: 6px 18px; border-radius: 999px; border: 3px solid var(--warn); background: #2a2416; color: var(--warn); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; opacity: 0; }
      #cTick { position: absolute; ${E}: -14px; top: -30px; width: 76px; height: 76px; border-radius: 50%; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 48px; font-weight: 800; opacity: 0; }
      #shared { position: absolute; left: 0; right: 0; top: 400px; text-align: center; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #chipCut { position: absolute; ${E}: 0; top: 402px; padding: 10px 26px; border-radius: 999px; border: 3px solid var(--good); background: #17231f; color: var(--good); font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 800; white-space: nowrap; opacity: 0; }
      #warn { left: 72px; right: 72px; top: 890px; font-size: ${rtl ? 62 : 64}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; color: var(--bad); text-wrap: balance; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      /* 3 - the question */
      #bub { left: 72px; right: 72px; top: 440px; padding: ${rtl ? "70px 40px 90px" : "84px 36px"}; border-radius: 44px; border-end-start-radius: 0; background: var(--panel); border: 4px solid var(--c); text-align: center; font-size: ${rtl ? 92 : 84}px; line-height: ${rtl ? 1.5 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; transform-origin: ${rtl ? "100%" : "0"} 100%; }
      #qk { position: relative; display: inline-block; color: var(--c); }
      #ul { position: absolute; left: 0; right: 0; bottom: ${rtl ? 4 : -6}px; height: 8px; border-radius: 4px; background: var(--c); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #spk { position: absolute; ${S}: -4px; top: calc(100% + 26px); width: 84px; height: 84px; border-radius: 50%; border: 4px solid var(--c); background: var(--panel); display: block; }
      #spk2 { position: absolute; ${S}: 104px; top: calc(100% + 60px); width: 34px; height: 34px; border-radius: 50%; border: 4px solid var(--c); background: var(--panel); display: block; }
      /* 4 - the sheet */
      #sheet { left: 72px; right: 72px; top: 400px; padding: 6px 28px 10px; border-radius: 22px; background: var(--panel); border: 2px solid var(--line); }
      .sr { display: grid; grid-template-columns: 318px 1fr 1fr; align-items: center; }
      .sr + .sr { border-top: 2px solid var(--line); }
      .sr > * { text-align: center; }
      .sr > :first-child { text-align: start; }
      .sr.hd { height: 78px; font-size: ${rtl ? 34 : 33}px; font-weight: 800; }
      .sr.r0 { height: 100px; color: var(--muted); font-size: ${rtl ? 36 : 36}px; font-weight: 600; }
      .sr.r0 .money { font-size: 46px; }
      .sr.rr { height: 190px; opacity: 0; }
      .rl { font-size: ${rtl ? 40 : 40}px; line-height: 1.25; font-weight: 800; }
      .rl small { display: block; font-family: "Inter", sans-serif; font-size: 30px; font-weight: 600; color: var(--muted); }
      .pc { display: block; font-family: "Inter", sans-serif; font-size: 92px; line-height: 1.1; font-weight: 800; letter-spacing: -0.03em; direction: ltr; }
      .mt { display: block; width: 200px; height: 12px; margin: 6px auto 0; border-radius: 6px; background: #2f343d; overflow: hidden; }
      .mt i { display: block; width: 0; height: 100%; border-radius: 6px; background: var(--grey); }
      .mt i.wn { background: var(--warn); } .mt i.bd { background: var(--bad); }
      #chipHand { left: 72px; right: 72px; top: 1004px; display: flex; justify-content: center; }
      #chipHand span { padding: 14px 34px; border-radius: 999px; border: 3px solid var(--bad); background: rgba(255,107,94,0.1); font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      /* 5-6 - one pair of bars: the model call and the handoff */
      #ch { position: absolute; inset: 0; }
      #chCap { ${S}: 72px; top: 420px; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #capM { color: var(--ink); }
      .base { left: 130px; right: 130px; height: 3px; background: #4a505b; }
      #base1 { top: ${B1}px; }
      .bc { position: absolute; bottom: ${H - B1}px; width: 240px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; opacity: 0; }
      #bcM { ${S}: 250px; } #bcH { ${S}: 590px; }
      .bv { font-family: "Inter", sans-serif; font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; white-space: nowrap; direction: ltr; margin-bottom: 8px; }
      #bvM { font-size: 72px; color: var(--c); } #bvH { font-size: 90px; color: var(--warn); }
      .bb { width: 240px; border-radius: 8px 8px 0 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
      #bbM { height: ${M_L}px; background: var(--c); border-radius: 4px 4px 0 0; } #bbH { height: ${H_L}px; background: var(--warn); }
      #wk { font-family: "Inter", sans-serif; font-size: 42px; font-weight: 800; color: #131519; white-space: nowrap; direction: ltr; opacity: 0; }
      .bn { top: ${B1 + 16}px; width: 360px; text-align: center; font-size: ${rtl ? 38 : 36}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #bnM { ${S}: 190px; } #bnH { ${S}: 530px; }
      #brk { ${S}: 498px; top: ${B1 - H_L}px; width: 84px; height: ${H_L - M_L}px; }
      #brk i { position: absolute; background: var(--warn); display: block; border-radius: 2px; }
      #brk .v { left: 40px; top: 0; bottom: 0; width: 4px; } #brk .t { ${E}: 0; top: 0; width: 42px; height: 4px; } #brk .b { ${S}: 0; bottom: 0; width: 42px; height: 4px; }
      #badge { ${S}: 60px; top: 880px; width: 464px; display: flex; justify-content: flex-end; }
      #badge span { padding: 10px 22px; border-radius: 999px; border: 3px solid var(--warn); background: #2a2416; color: var(--warn); font-size: ${rtl ? 35 : 35}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      /* 7-8 - divide by what got solved */
      #dv { position: absolute; inset: 0; transform-origin: 50% 40%; }
      #base2 { top: ${B2}px; left: 100px; right: 100px; }
      .dc { position: absolute; bottom: ${H - B2}px; width: 280px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; opacity: 0; }
      #dcL { ${S}: 150px; } #dcS { ${S}: 650px; }
      .dval { font-family: "Inter", sans-serif; font-size: 90px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; white-space: nowrap; direction: ltr; margin-bottom: 6px; color: var(--ink); }
      .dbar { position: relative; width: 280px; display: flex; flex-direction: column; border-radius: 8px 8px 0 0; overflow: hidden; }
      .dbar i { display: block; width: 100%; }
      #dLh { background: var(--warn); } #dSh { background: var(--bad); } #dLm, #dSm { background: var(--c); }
      .dtw { position: absolute; left: 0; right: 0; bottom: 14px; display: flex; justify-content: center; opacity: 0; }
      .dtw span { padding: 5px 11px; border-radius: 12px; background: #131519; color: var(--ink); font-size: ${rtl ? 30 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .dm { width: 320px; height: 0; border-top: 4px dashed var(--ink); }
      #dmL { ${S}: 130px; top: ${B2 - T_L - 2}px; } #dmS { ${S}: 630px; top: ${B2 - T_S - 2}px; }
      .dn { top: ${B2 + 12}px; width: 440px; text-align: center; font-size: ${rtl ? 38 : 38}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      #dnL { ${S}: 70px; } #dnS { ${S}: 570px; }
      #axis { left: 72px; right: 72px; top: ${B2 + 116}px; height: 48px; opacity: 1; }
      #axis span { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-size: ${rtl ? 36 : 35}px; line-height: 48px; font-weight: 600; color: var(--muted); opacity: 0; }
      #fly { ${S}: 922px; top: ${B2 - R_S - 22}px; width: 64px; height: 64px; border-radius: 50%; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 40px; font-weight: 800; }
      #stamp { ${S}: 130px; top: 520px; width: ${rtl ? 440 : 480}px; padding: ${rtl ? "8px 20px 16px" : "14px 20px"}; border: 7px double var(--bad); border-radius: 18px; background: #1d1516; color: var(--bad); text-align: center; font-size: ${rtl ? 66 : 48}px; line-height: 1.15; font-weight: 800; letter-spacing: ${rtl ? 0 : "0.02em"}; text-transform: uppercase; text-wrap: balance; }
      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 380 : 362}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 12 : 14}px; }
      #final > * { opacity: 0; }
      #f1 { display: flex; gap: 20px; height: ${F_S + 8}px; border-bottom: 3px solid #4a505b; }
      .fh { flex: 1; display: flex; align-items: flex-end; gap: 18px; }
      .fbar { position: relative; flex: none; width: 96px; border-radius: 6px 6px 0 0; background: var(--grey); display: block; }
      .fbar.b { background: var(--bad); }
      .fx { position: absolute; ${E}: -16px; top: -14px; width: 40px; height: 40px; border-radius: 50%; background: #131519; border: 3px solid var(--bad); color: var(--bad); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 24px; font-weight: 800; font-style: normal; }
      .ft { display: flex; flex-direction: column; padding-bottom: 6px; min-width: 0; }
      .ft b { font-family: "Inter", sans-serif; font-size: 84px; line-height: 1.06; font-weight: 800; letter-spacing: -0.03em; direction: ltr; text-align: ${S}; }
      .ft b.b { color: var(--bad); }
      .ft strong { font-size: ${rtl ? 37 : 34}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      .ft span { display: block; font-size: ${rtl ? 32 : 30}px; line-height: 1.25; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #f2 { text-align: center; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); text-wrap: balance; }
      #f3 { display: flex; flex-direction: column; gap: 8px; }
      .remedy { font-size: ${rtl ? 35 : 33}px; line-height: 1.25; font-weight: 600; color: var(--muted); }
      .rchips { display: flex; flex-wrap: wrap; gap: 8px 10px; }
      .rchips span { padding: ${rtl ? "3px 18px 5px" : "5px 18px"}; border-radius: 22px; border: 2px solid var(--good); font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; }
      .rchips span.b { border-color: var(--bad); }
      .rchips i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); } .rchips .b i { color: var(--bad); }
      .ask { text-align: center; padding: ${rtl ? "6px 24px 10px" : "10px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 43 : 40}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 6px; }
      .chip { padding: ${rtl ? "3px 24px 5px" : "5px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; line-height: 1.2; white-space: nowrap; padding: 7px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: 1.25; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div class="abs" id="sb"><span><i class="tk" id="sbT">${TICK}</i> ${esc(c.small)}</span><span>${L(c.sbWhy)}</span></div>

        <h2 class="head" id="h1">${esc(c.h1)}</h2>
        ${heads}

        <div id="cards">
          <div class="mc" id="cL">
            <div class="cc">${esc(c.capToday)}</div><div class="cn">${esc(c.large)}</div>
            <bdi class="ca money" id="aL">${esc(n.billLarge)}</bdi>
          </div>
          <div class="mc" id="cS">
            <div class="cc">${esc(c.capSwitch)}</div><div class="cn">${esc(c.small)}</div>
            <bdi class="ca money" id="aS">${esc(n.billSmall)}</bdi>
            <i class="tk" id="cTick">${TICK}</i>
          </div>
          <div id="chipCase">${esc(c.chipCase)}</div>
          <div id="shared">${esc(c.shared)}</div>
          <div id="chipCut">${L(c.chipCut)}</div>
        </div>
        <div class="abs" id="warn">${L(c.warn)}</div>

        <div class="abs" id="bub">${esc(c.qPre)} <span class="nb"><span id="qk">${esc(c.qKey)}<i id="ul"></i></span>${esc(c.qPost)}</span><i id="spk"></i><i id="spk2"></i></div>

        <div class="abs" id="sheet">
          <div class="sr hd"><span></span><span>${esc(c.large)}</span><span>${esc(c.small)}</span></div>
          <div class="sr r0"><span>${esc(c.rowBill)}</span><span>${amt(n.billLarge)}</span><span>${amt(n.billSmall)}</span></div>
          <div class="sr rr" id="r1"><span class="rl">${esc(c.rowRes)}</span><span><b class="pc" id="p1L">0%</b><u class="mt"><i id="m1L"></i></u></span><span><b class="pc" id="p1S">0%</b><u class="mt"><i class="wn" id="m1S"></i></u></span></div>
          <div class="sr rr" id="r2"><span class="rl">${esc(c.rowHand)}${c.rowHandGloss ? `<small dir="ltr">${esc(c.rowHandGloss)}</small>` : ""}</span><span><b class="pc" id="p2L">0%</b><u class="mt"><i id="m2L"></i></u></span><span><b class="pc" id="p2S">0%</b><u class="mt"><i class="bd" id="m2S"></i></u></span></div>
        </div>
        <div class="abs" id="chipHand"><span>${L(c.chipHand)}</span></div>

        <div id="ch">
          <div class="abs" id="chCap">${esc(c.capPer)} · <span id="capM">${esc(c.capLarge)}</span></div>
          <div class="abs base" id="base1"></div>
          <div class="bc" id="bcM"><div class="bv" id="bvM">${esc(n.modelLarge)}</div><div class="bb" id="bbM"></div></div>
          <div class="bc" id="bcH"><div class="bv" id="bvH">${esc(n.handLarge)}</div><div class="bb" id="bbH"><span id="wk">${esc(n.workLarge)}</span></div></div>
          <div class="abs bn" id="bnM">${esc(c.barModel)}</div>
          <div class="abs bn" id="bnH">${esc(c.barHand)}</div>
          <div class="abs" id="brk"><i class="v"></i><i class="t"></i><i class="b"></i></div>
          <div class="abs" id="badge"><span>${L(c.badge)}</span></div>
        </div>

        <div id="dv">
          <div class="abs base" id="base2"></div>
          <div class="dc" id="dcL"><div class="dval" id="dvL">${esc(n.totalLarge)}</div><div class="dbar"><i id="dLh"></i><i id="dLm"></i><div class="dtw" id="dtL"><span>${L(c.tagL)}</span></div></div></div>
          <div class="dc" id="dcS"><div class="dval" id="dvS">${esc(n.totalSmall)}</div><div class="dbar"><i id="dSh"></i><i id="dSm"></i><div class="dtw" id="dtS"><span>${L(c.tagS)}</span></div></div></div>
          <div class="abs dm" id="dmL"></div>
          <div class="abs dm" id="dmS"></div>
          <div class="abs dn" id="dnL">${esc(c.large)}</div>
          <div class="abs dn" id="dnS">${esc(c.small)}</div>
          <div class="abs" id="axis"><span id="ax1">${esc(c.axTotal)}</span><span id="ax2">${esc(c.axRes)}</span></div>
          <div class="abs" id="fly">${TICK}</div>
          <div class="abs" id="stamp">${esc(c.stamp)}</div>
        </div>

        <div id="final">
          <div id="f1">
            <div class="fh"><i class="fbar" style="height:${F_L}px"></i><div class="ft"><b>${esc(n.resLarge)}</b><strong>${esc(c.large)}</strong>${two(c.fL)}</div></div>
            <div class="fh"><i class="fbar b" style="height:${F_S}px"><i class="fx">${CROSS}</i></i><div class="ft"><b class="b">${esc(n.resSmall)}</b><strong>${esc(c.small)}</strong>${two(c.fS)}</div></div>
          </div>
          <div id="f2">${L(c.cap)}</div>
          <div id="f3">
            <div class="remedy">${esc(c.remedy)}</div>
            <div class="rchips"><span><i>${TICK}</i> ${esc(c.r1)}</span><span><i>${TICK}</i> ${esc(c.r2)}</span><span class="b"><i>${CROSS}</i> ${esc(c.r3)}</span></div>
          </div>
          <div class="ask" id="f4">${esc(c.ask)}</div>
          <div class="meta" id="f5">
            <span class="chip">${L(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b", GREY = "#8a909b", INK = "#ece9e3";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // A number that rolls inside one cell: it shows its first and last value exactly as written.
      const roll = (id, a, b, t, dur, fmt, first, last, ease = "power2.inOut") => {
        const o = { v: a }, el = document.getElementById(id);
        tl.fromTo(o, { v: a }, { v: b, duration: dur, ease, onUpdate: () => { el.textContent = Math.abs(o.v - b) < 1e-9 ? last : Math.abs(o.v - a) < 1e-9 ? first : fmt(o.v); } }, t);
      };
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the review: two bills, readable from the first frame; the warning lands at 1.1 s
      tl.fromTo("#cards", { scale: 0.95, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3, ease: inn }, 0);
      tl.fromTo("#warn", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 1.1);
      tl.to("#cS", { borderColor: BAD, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.1);
      hide(["#warn", "#shared"], 4.95);
      hide("#h1", 4.96, 0.22);
      // 2 - the first instinct: the large bill looks wrong, the small one gets the tick
      tl.to("#cards", { y: 130, duration: 0.5, ease: "power2.inOut" }, 5.25);
      tl.fromTo("#chipCase", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.35, ease: "bounce.out" }, 5.9);
      tl.fromTo("#aL", { scale: 1 }, { scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 6.0);
      tl.to("#cS", { opacity: 0.6, duration: 0.3 }, 5.9);
      tl.to("#cL", { opacity: 0.6, duration: 0.3 }, 7.4);
      tl.to("#chipCase", { opacity: 0.4, duration: 0.3 }, 7.4);
      tl.to("#cS", { opacity: 1, y: -12, borderColor: GOOD, duration: 0.3, ease: inn }, 7.4);
      tl.fromTo("#cTick", { opacity: 0, scale: 0, rotation: -60 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.5)" }, 7.5);
      tl.fromTo("#chipCut", { opacity: 0, x: DIR * 50 }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 7.8);
      tl.to("#cards", { scale: 0.22, x: DIR * 60, y: -330, opacity: 0, duration: 0.25, ease: out, transformOrigin: "${rtl ? "0" : "100%"} 0" }, 9.55);
      show("#sb", 9.62, { scale: 0.6 }, 0.18);
      // 3 - the question from the contact centre
      show("#bub", 10.3, { y: 140 }, 0.5);
      tl.fromTo("#ul", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: inn }, 11.9);
      tl.to("#bub", { opacity: 0, scale: 0.1, duration: 0.25, ease: out }, 14.35);
      // 4 - the rows the bill leaves out
      show("#sheet", 14.72, { y: 90 }, 0.35);
      const pct = (id, m, val, t) => {
        roll(id, 0, val, t, 0.5, (x) => Math.round(x) + "%", "0%", val + "%", "power2.out");
        tl.fromTo("#" + m, { width: "0%" }, { width: val + "%", duration: 0.5, ease: "power2.out" }, t);
      };
      tl.fromTo("#r1", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 15.8);
      pct("p1L", "m1L", 65, 16.1); pct("p1S", "m1S", 50, 16.35);
      tl.fromTo("#r2", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 17.4);
      pct("p2L", "m2L", 25, 17.7); pct("p2S", "m2S", 40, 17.95);
      tl.to("#p2S", { color: BAD, duration: 0.2 }, 18.4);
      tl.fromTo("#p2S", { scale: 1 }, { scale: 1.14, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 18.4);
      tl.fromTo("#sbT", { rotation: 0 }, { rotation: 14, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 18.4);
      show("#chipHand", 18.9, { scale: 0.7 }, 0.3);
      hide(["#sheet", "#chipHand"], 20.75);
      // 5 - the bar nobody put on the slide: the model call, then the handoff, to scale
      show("#chCap", 21.3, { y: 14 }, 0.3);
      show("#base1", 21.3, {}, 0.3);
      tl.fromTo("#bbM", { height: 0 }, { height: ${M_L}, duration: 0.3, ease: inn }, 21.6);
      show("#bcM", 21.6, {}, 0.3);
      show("#bnM", 21.7, { y: 10 }, 0.3);
      tl.set("#bcH", { opacity: 1 }, 22.4);
      tl.fromTo("#bbH", { height: 0 }, { height: ${H_L}, duration: 1.4, ease: "power1.inOut" }, 22.4);
      show("#bnH", 22.5, { y: 10 }, 0.3);
      tl.fromTo("#bvH", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 23.6);
      tl.fromTo("#wk", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 23.9);
      show("#brk", 24.4, {}, 0.3);
      show("#badge", 24.55, { scale: 0.6 }, 0.3);
      // 6 - the same two bars for the small model: the bill bar shrinks, the handoff bar grows
      hide(["#brk", "#badge"], 26.9);
      tl.set("#capM", { textContent: ${JSON.stringify(c.capSmall)} }, 27.2);
      tl.fromTo("#capM", { color: "${v.color}", scale: 1.12 }, { color: INK, scale: 1, duration: 0.5, ease: inn, immediateRender: false }, 27.2);
      tl.to("#bbM", { height: ${M_S}, duration: 1.5, ease: "power2.inOut" }, 27.4);
      roll("bvM", 0.066, 0.0055, 27.4, 1.5, (x) => "$" + x.toFixed(4), ${JSON.stringify(n.modelLarge)}, ${JSON.stringify(n.modelSmall)});
      tl.to("#bbH", { height: ${H_S}, backgroundColor: BAD, duration: 1.5, ease: "power2.inOut" }, 27.4);
      tl.to("#bvH", { color: BAD, duration: 1.5, ease: "power2.inOut" }, 27.4);
      roll("bvH", 1, 1.6, 27.4, 1.5, (x) => "$" + x.toFixed(2), ${JSON.stringify(n.handLarge)}, ${JSON.stringify(n.handSmall)});
      tl.to("#wk", { opacity: 0, duration: 0.15 }, 28.0);
      tl.set("#wk", { textContent: ${JSON.stringify(n.workSmall)} }, 28.15);
      tl.to("#wk", { opacity: 1, duration: 0.15 }, 28.16);
      tl.to("#bbH", { scaleX: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 29.2);
      tl.to("#ch", { x: DIR * 170, opacity: 0, duration: 0.25, ease: out }, 30.95);
      // 7 - both models side by side: the parts fuse into the total, then divide by the resolution rate
      show("#base2", 31.3, {}, 0.3);
      tl.set([".dc"], { opacity: 1 }, 31.3);
      tl.fromTo([".dval"], { opacity: 0 }, { opacity: 1, duration: 0.3 }, 31.75);
      tl.fromTo("#dLm", { height: 0 }, { height: 10, duration: 0.2, ease: inn }, 31.3);
      tl.fromTo("#dSm", { height: 0 }, { height: 2, duration: 0.2, ease: inn }, 31.3);
      tl.fromTo("#dLh", { height: 0 }, { height: ${T_L - 10}, duration: 0.45, ease: inn }, 31.4);
      tl.fromTo("#dSh", { height: 0 }, { height: ${T_S - 2}, duration: 0.45, ease: inn }, 31.4);
      show(".dn", 31.5, { y: 10 }, 0.3);
      tl.fromTo("#ax1", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 31.6);
      tl.to(["#dLh", "#dLm", "#dSh", "#dSm"], { backgroundColor: GREY, duration: 0.35 }, 32.0);
      // the "total" caption leaves before the first division; the "per resolved" caption arrives once both bars are converted
      tl.to("#ax1", { opacity: 0, duration: 0.2 }, 32.7);
      // large model: 1.066 / 65%
      tl.fromTo("#dtL", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.35, ease: "bounce.out" }, 33.0);
      tl.fromTo("#dmL", { opacity: 0 }, { opacity: 0.9, duration: 0.2 }, 33.3);
      tl.to("#dLh", { height: ${R_L - 10}, duration: 0.8, ease: "power2.inOut" }, 33.3);
      tl.set("#dvL", { textContent: ${JSON.stringify(n.resLarge)} }, 34.1);
      tl.fromTo("#dvL", { scale: 1.12 }, { scale: 1, duration: 0.25, ease: inn, immediateRender: false }, 34.1);
      // small model: 1.6055 / 50%
      tl.fromTo("#dtS", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.35, ease: "bounce.out" }, 34.4);
      tl.fromTo("#dmS", { opacity: 0 }, { opacity: 0.9, duration: 0.2 }, 34.7);
      tl.to("#dSh", { height: ${R_S - 2}, duration: 0.9, ease: "power2.inOut" }, 34.7);
      tl.to(["#dSh", "#dSm"], { backgroundColor: BAD, duration: 0.3 }, 34.95);
      tl.to("#dvS", { color: BAD, duration: 0.2 }, 35.6);
      tl.set("#dvS", { textContent: ${JSON.stringify(n.resSmall)} }, 35.6);
      tl.fromTo("#dvS", { scale: 1.12 }, { scale: 1, duration: 0.25, ease: inn, immediateRender: false }, 35.6);
      tl.fromTo("#ax2", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 35.8);
      // 8 - the sting: the tick leaves the scoreboard, lands on the tall bar and turns into a cross
      hide([".dtw", ".dm"], 37.2, 0.3);
      tl.set("#sbT", { opacity: 0 }, 37.8);
      hide("#sb", 37.85, 0.3);
      tl.set("#fly", { opacity: 1 }, 37.8);
      tl.fromTo("#fly", { x: DIR * -190, y: ${-(B2 - R_S - 22) + 44}, scale: 0.5 }, { x: 0, y: 0, scale: 1, duration: 0.35, ease: "power2.inOut", immediateRender: false }, 37.8);
      tl.to("#fly", { scaleX: 0, duration: 0.2, ease: "power1.in" }, 38.15);
      tl.set("#fly", { textContent: "${CROSS}", backgroundColor: BAD }, 38.35);
      tl.to("#fly", { scaleX: 1, duration: 0.2, ease: "back.out(2)" }, 38.36);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9, rotation: ${dir * -22} }, { opacity: 1, scale: 1, rotation: ${dir * -6}, duration: 0.35, ease: "back.out(2)" }, 38.4);
      // 9 - the final frame: the bars shrink into the summary; built by 43.6 s, then still
      hide("#stamp", 41.75, 0.2);
      tl.to("#dv", { scale: 0.45, y: -260, opacity: 0, duration: 0.35, ease: "power2.inOut" }, 41.85);
      show("#f1", 42.15, { y: 60, scale: 1.1 }, 0.4);
      show("#f2", 42.5, { y: 24 }, 0.3);
      show("#f3", 42.8, { y: 24 }, 0.3);
      show("#f4", 43.1, { y: 24 }, 0.3);
      show("#f5", 43.3, { y: 24 }, 0.3);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = Object.fromEntries(Object.entries(v[lang]).map(([k, s]) => [k, plain(s)])), n = v.numbers;
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (x, w = 2) => String(x).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const cards = `${c.capToday} · ${c.large} · ${n.billLarge} | ${c.capSwitch} · ${c.small} · ${n.billSmall}`;
  const gloss = c.rowHandGloss ? ` ${c.rowHandGloss}` : "";
  const extra = {
    h2: (t) => `${t}\n${c.large}: ${c.chipCase}\n${c.small}: ${c.chipCut} ${TICK}`,
    h3: (t) => `${t}\n${c.qPre} ${c.qKey}${c.qPost}`,
    h4: (t) => `${t}\n${c.rowRes}: 65% · 50%\n${c.rowHand}${gloss}: 25% · 40%\n${c.chipHand}`,
    h5: (t) => `${t}\n${c.capPer} · ${c.capLarge}\n${c.barModel} ${n.modelLarge} · ${c.barHand} ${n.handLarge} (${n.workLarge})\n${c.badge}`,
    h6: (t) => `${t}\n${c.capPer} · ${c.capSmall}\n${c.barModel} ${n.modelSmall} · ${c.barHand} ${n.handSmall} (${n.workSmall})`,
    h7: (t) => `${t}\n${c.large}: ${n.totalLarge} ${c.tagL} = ${n.resLarge}\n${c.small}: ${n.totalSmall} ${c.tagS} = ${n.resSmall}`,
    h8: (t) => `${t}\n${c.axRes}: ${n.resLarge} · ${n.resSmall}\n${c.stamp}`,
  };
  const cues = [[0.1, 5.0, `${c.h1}\n${cards}\n${c.warn}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h9") {
      cues.push([a + 0.05, 45.6, `${c[k]}\n${c.large}: ${n.resLarge} (${c.fL})\n${c.small}: ${n.resSmall} ${CROSS} (${c.fS})\n${c.cap}`]);
      cues.push([45.7, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run (with its $ or %)
  // sits in a left-to-right isolate (U+2066 ... U+2069), so amounts read as written and pairs keep their order.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "\u200F" + l.replace(LTR, "\u2066$&\u2069") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the two bills under "which model is cheaper?" with the red warning line.
export const coverAt = 3.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5.2, 9.8, 14.6, 21, 26.6, 31.2, 37.2, 42.0, 45.7, 50.0];
