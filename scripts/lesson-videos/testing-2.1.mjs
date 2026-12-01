// Lesson video: Software Testing 2.1, "Bug on. Still 14 green."
// Copy and numbers live in videos/lessons/testing-2.1.json.
import { W, H, esc, rgb, iso, isoNum } from "./kit.mjs";

const D = 49.8, STILL = 43.6; // after STILL only the progress rail moves
// Headline beats: [key, start, end]. h11 is the final frame's rule and stays to the end.
const HEADS = [
  ["h1", 0.6, 3.2], ["h2", 3.2, 6.8], ["h3", 6.8, 11.2], ["h4", 11.2, 13.8], ["h5", 13.8, 19.8], ["h6", 19.8, 24.2],
  ["h7", 24.2, 28.4], ["h8", 28.4, 33.6], ["h9", 33.6, 39], ["h10", 39, 42.4], ["h11", 42.4, null],
];
const TICK = "✓", CROSS = "✗";
// Layout, in the English (left-to-right) frame; Arabic mirrors every x.
const TA = 108, AX0 = 114, AY0 = 590, ASTEPX = 124, ASTEPY = 128; // the 7x2 grid in the pull-request card
const TR = 52, RX0 = 111, RY = 594, RSTEP = 62;                  // the same 14 tiles as one row
const TB = 118, BX0 = 73, BY0 = 520, BSTEP = 136;                 // the rerun grid
const TC = 56, CX0 = 83, CY = 900, CSTEP = 66;                    // the last row, which goes hollow
const CHY = 630;                                                 // centre line of the mock chain
const CH2Y = 980;                                                // centre line of the real-service chain

// Headline words, revealed whole. Numbers take the course colour; listed phrases take their own.
function hw(s, accents = []) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.split(/\s+/), cls = t.map(() => "");
  for (const [phrase, k] of accents) {
    const a = phrase.split(/\s+/);
    for (let i = 0; i + a.length <= t.length; i++) if (a.every((w, j) => strip(t[i + j]) === w)) { for (let j = 0; j < a.length; j++) cls[i + j] = k; break; }
  }
  const span = (w, i) => {
    const num = /\d/.test(w);
    return `<span class="w${num ? " num" : ""}${cls[i] ? " " + cls[i] : ""}">${num ? isoNum(esc(w)) : esc(w)}</span>`;
  };
  // An accented phrase never breaks across lines.
  const outp = [];
  for (let i = 0; i < t.length; i++) {
    if (!cls[i]) { outp.push(span(t[i], i)); continue; }
    let j = i;
    while (j + 1 < t.length && cls[j + 1] === cls[i]) j++;
    outp.push(`<span style="white-space:nowrap">${t.slice(i, j + 1).map((w, k) => span(w, i + k)).join(" ")}</span>`);
    i = j;
  }
  return outp.join(" ");
}
// A gloss never breaks across lines.
const gl = (s) => iso(s).replace(/\([A-Za-z][^)]*\)/g, (m) => `<span style="white-space:nowrap">${m}</span>`);

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const L = (x, w) => (rtl ? W - x - w : x);                    // left edge of a box drawn at x in the English frame
  const P = (x, y, w, h) => `left:${L(x, w)}px;top:${y}px;width:${w}px;${h ? `height:${h}px;` : ""}`;
  const FT = rtl ? 336 : 336;                                   // top of the final frame's content
  const acc = c.accents || {};
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${hw(c[k], acc[k])}</h2>`).join("\n        ");
  const N = v.count;
  const idx = Array.from({ length: N }, (_, i) => i);
  const tilesA = idx.map((i) => ({ l: L(AX0 + (i % 7) * ASTEPX, TA), t: AY0 + Math.floor(i / 7) * ASTEPY, rl: L(RX0 + i * RSTEP, TR) }));
  const tilesB = idx.map((i) => ({ l: L(BX0 + (i % 7) * BSTEP, TB), t: BY0 + Math.floor(i / 7) * BSTEP }));
  const tile = (cls, i, l, t, s) => `<i class="tile ${cls}" id="${cls}${i}" style="left:${l}px;top:${t}px;width:${s}px;height:${s}px;font-size:${Math.round(s * 0.56)}px"><b>${TICK}</b></i>`;
  const cell = (id, ok, word) => `<div class="tcell ${ok ? "ok" : "no"}" id="${id}"><span class="cin"><i class="mk">${ok ? TICK : CROSS}</i><span>${esc(word)}</span></span></div>`;
  const pathA = Math.atan2(140, 104) * 180 / Math.PI;           // the path that stops short of the real service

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
      .w.bad { color: var(--bad); } .w.warn { color: var(--warn); } .w.good { color: var(--good); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1 { font-size: ${rtl ? 62 : 84}px; }
      #h11 { text-align: center; top: ${rtl ? 176 : 180}px; font-size: ${rtl ? 56 : 60}px; line-height: ${rtl ? 1.36 : 1.14}; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .tk.x { color: var(--bad); }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* parked chips, opposite the tag */
      #chips { position: absolute; ${E}: 72px; top: 58px; display: flex; gap: 12px; }
      .sc { padding: 10px 20px; border-radius: 14px; font-size: 30px; line-height: 38px; font-weight: 800; opacity: 0; white-space: nowrap; }
      .sc .tk { color: inherit; }
      .sc.g { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      .sc.b { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); }
      /* tiles: one test each */
      .tile { position: absolute; border-radius: 18%; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; opacity: 0; transform-origin: 0 0; border: 3px solid var(--good); }
      .tile b { display: block; line-height: 1; }
      .tb, .tc { transform-origin: 50% 50%; }
      /* 1-2 - the pull request */
      #pr { border-radius: 28px; background: var(--panel); border: 3px solid #3a3f49; }
      #prCap { font-size: ${rtl ? 38 : 38}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #cnt { font-size: ${rtl ? 88 : 96}px; line-height: 1.2; font-weight: 800; color: var(--good); white-space: nowrap; }
      #cnt bdi { font-family: "Inter", sans-serif; }
      #sw { display: flex; flex-direction: column; align-items: center; gap: 12px; }
      #swLab { position: relative; width: 100%; height: 44px; }
      #swLab span { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-size: ${rtl ? 32 : 31}px; line-height: 44px; font-weight: 800; white-space: nowrap; color: var(--muted); }
      #swOn { color: var(--bad) !important; opacity: 0; }
      #swTrack { position: relative; width: 150px; height: 72px; border-radius: 36px; background: #4a505b; }
      #swKnob { position: absolute; inset-inline-start: 6px; top: 6px; width: 60px; height: 60px; border-radius: 50%; background: #ece9e3; display: block; }
      .rw { border-radius: 18px; background: #15171c; border: 3px solid #3a3f49; display: flex; align-items: center; justify-content: space-between; padding: 0 30px; font-size: ${rtl ? 42 : 42}px; font-weight: 600; }
      .rw .tk { font-size: 52px; }
      #wipe { position: absolute; top: 0; bottom: 0; left: 0; width: 16px; background: var(--c); opacity: 0; }
      /* 3 - the known bug */
      #strip { border-radius: 18px; background: var(--panel); border: 2px solid #3a3f49; display: flex; align-items: center; justify-content: space-between; padding: 0 30px; font-size: ${rtl ? 36 : 36}px; font-weight: 600; color: var(--muted); }
      #strip b { color: var(--good); font-weight: 800; }
      #bugCard { border-radius: 28px; border: 4px solid var(--bad); background: rgba(255,107,94,0.08); padding: 30px 40px; display: flex; flex-direction: column; gap: 6px; }
      #bugCap { font-size: ${rtl ? 46 : 46}px; line-height: 1.3; font-weight: 600; }
      #bugRow { display: flex; align-items: baseline; gap: 26px; }
      #bugFig { font-size: 116px; line-height: 1.2; font-weight: 500; color: var(--ink); display: block; opacity: 0; }
      #bugAfter { font-size: 46px; font-weight: 600; }
      #bugOut { display: flex; align-items: center; gap: 22px; }
      #bugArrow { font-family: "Inter", sans-serif; font-size: 70px; line-height: 1; font-weight: 800; color: var(--bad); opacity: 0; display: block; }
      #bugPill { padding: 10px 30px; border-radius: 999px; background: var(--bad); color: #131519; font-size: ${rtl ? 44 : 42}px; line-height: 1.35; font-weight: 800; white-space: nowrap; opacity: 0; }
      /* 4 - the rerun */
      #big { text-align: center; font-family: "Inter", sans-serif; font-size: 170px; line-height: 1.1; font-weight: 800; color: var(--good); white-space: nowrap; }
      /* 5-8 - where each test goes */
      .node { border-radius: 24px; background: var(--panel); border: 4px solid #4a505b; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 14px; font-size: ${rtl ? 40 : 40}px; line-height: 1.25; font-weight: 800; }
      #nT { box-shadow: ${sgn * -9}px 9px 0 #2b2f37, ${sgn * -18}px 18px 0 #22262d; }
      #nM { border: 4px dashed var(--muted); background: rgba(19,21,25,0.6); }
      #nMq { position: absolute; left: 0; right: 0; top: 50%; margin-top: -55px; font-family: "Inter", sans-serif; font-size: 92px; line-height: 110px; font-weight: 800; color: var(--warn); text-align: center; }
      #nMt { font-size: ${rtl ? 35 : 46}px; opacity: 0; }
      #nMs { font-size: 30px; line-height: 1.25; font-weight: 600; margin-top: 8px; opacity: 0; }
      #tape { position: absolute; left: 50%; top: -13px; width: 96px; height: 24px; margin-left: -48px; background: #f3e7cb; transform: rotate(-3deg); opacity: 0; display: block; }
      .ln { height: 6px; border-radius: 3px; background: #6b727e; }
      #dot, #pulse, #pulse2 { position: absolute; left: 0; width: 22px; height: 22px; border-radius: 50%; opacity: 0; }
      #dot { top: ${CHY - 11}px; background: var(--ink); }
      #pulse { top: ${CHY - 11}px; background: var(--good); }
      #pulse2 { top: ${CH2Y - 11}px; background: var(--bad); }
      #tabW { display: flex; justify-content: center; }
      #tab { position: relative; padding: 9px 26px; border-radius: 16px; background: #d9bf94; color: #131519; font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #tab::after { content: ""; position: absolute; left: 50%; bottom: -9px; width: 20px; height: 20px; margin-left: -10px; background: #d9bf94; transform: rotate(45deg); }
      .bdg { border-radius: 50%; background: #131519; border: 4px solid var(--good); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 34px; font-weight: 800; color: var(--good); }
      .bdg.x { border-color: var(--bad); color: var(--bad); }
      #real { border-radius: 24px; background: var(--panel); border: 5px solid var(--ink); padding: 20px 26px; }
      #realHead { display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 38 : 38}px; line-height: 1.3; font-weight: 800; }
      #gear { width: 46px; height: 46px; border-radius: 50%; border: 9px dotted var(--muted); display: block; flex: none; }
      #ruleBox { position: relative; margin-top: 30px; height: 76px; border-radius: 14px; border: 3px solid #6b727e; background: #15171c; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 33 : 34}px; font-weight: 600; white-space: nowrap; }
      #badge { position: absolute; inset-inline-end: -16px; top: -30px; padding: 2px 18px; border-radius: 999px; background: var(--bad); color: #131519; font-size: 30px; line-height: 40px; font-weight: 800; opacity: 0; }
      #bring { position: absolute; inset-inline-end: 26px; top: -8px; width: 0; height: 0; opacity: 0; }
      #bring i { position: absolute; left: -70px; top: -36px; width: 140px; height: 72px; border-radius: 38px; border: 3px dashed var(--bad); display: block; }
      #totalW { margin-top: 18px; display: flex; flex-direction: column; align-items: center; opacity: 0; }
      #total { font-size: 58px; line-height: 1.2; font-weight: 500; display: block; }
      #tul { width: 330px; height: 6px; border-radius: 3px; background: var(--c); display: block; }
      #dpath { position: absolute; height: 0; border-top: 7px dotted var(--ink); transform-origin: 0 50%; opacity: 0; }
      #chk { border-radius: 22px; background: var(--panel); border: 3px solid #3a3f49; padding: 18px 24px; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
      .ck { display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 34 : 34}px; line-height: 1.25; font-weight: 600; opacity: 0; }
      .ck i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 44px; width: 44px; height: 44px; line-height: 40px; text-align: center; flex: none; display: block; color: var(--good); }
      #ck2 { color: var(--muted); }
      #ck2 i { border: 3px solid #6b727e; border-radius: 8px; color: #6b727e; font-size: 30px; }
      .ck span { text-wrap: balance; }
      #lk1 { width: 4px; background: var(--good); transform-origin: 50% 100%; }
      #lk2 { height: 0; border-top: 5px dashed #6b727e; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .arw::after { content: ""; position: absolute; ${E}: -4px; top: -9px; border: 12px solid transparent; border-${S}: 16px solid #6b727e; border-${E}: 0; }
      .amt { padding: 6px 0; border-radius: 12px; background: #15171c; border: 3px solid var(--c); color: var(--c); font-size: 32px; line-height: 38px; text-align: center; }
      #pills { display: flex; gap: 20px; opacity: 1; }
      .pl { padding: 8px 26px; border-radius: 999px; font-size: ${rtl ? 36 : 35}px; line-height: 1.35; font-weight: 800; white-space: nowrap; opacity: 0; }
      #pillE { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.08); }
      #pillG { border: 3px solid var(--bad); background: var(--bad); color: #131519; }
      #pillG .tk { color: #131519; }
      /* 10 - the question */
      #ans { text-align: center; font-size: ${rtl ? 80 : 90}px; line-height: 1.25; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #stampW { display: flex; justify-content: center; align-items: center; opacity: 1; }
      #stamp { padding: 6px 40px 10px; border: 8px double var(--warn); border-radius: 20px; color: var(--warn); background: #241d12; font-size: ${rtl ? 66 : 68}px; line-height: 1.25; white-space: nowrap; font-weight: 800; transform: rotate(-6deg); opacity: 0; }
      /* 9-11 - the lesson's table and the final frame */
      #final { position: absolute; left: 72px; right: 72px; top: ${FT}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 9 : 13}px; }
      #final > * { opacity: 0; }
      #tbl { align-self: stretch; display: flex; flex-direction: column; gap: 10px; }
      .trow { display: flex; gap: 10px; align-items: stretch; }
      #tr0 { height: 160px; } #tr1, #tr2 { height: 200px; } #tr3 { height: 50px; }
      .tl { width: ${rtl ? 304 : 224}px; flex: none; display: flex; align-items: center; font-size: 32px; line-height: 1.25; font-weight: 800; text-wrap: balance; }
      .th { flex: 1; display: flex; align-items: center; justify-content: center; gap: 10px; padding: 0 8px; border-radius: 16px; background: var(--panel); border: 2px solid #3a3f49; font-size: ${rtl ? 30 : 30}px; line-height: 1.22; font-weight: 800; }
      .th span { text-wrap: balance;${rtl ? "" : " white-space: nowrap;"} }
      .ic { width: 44px; height: 34px; border-radius: 8px; flex: none; display: block; }
      .ic.m { border: 3px dashed #8c6f45; background: #d9bf94; }
      .ic.r { border: 4px solid var(--ink); background: var(--panel); }
      .tcell { flex: 1; position: relative; display: flex; align-items: center; justify-content: center; border-radius: 16px; border: 3px solid #3a3f49; background: #15171c; }
      .cin { display: flex; align-items: center; gap: 12px; font-size: ${rtl ? 36 : 36}px; line-height: 1.2; font-weight: 800; white-space: nowrap; }
      .mk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 46px; line-height: 1; display: block; }
      #c1a, #c1b { border-color: var(--good); background: rgba(108,196,160,0.1); color: var(--good); opacity: 0; }
      #c2a .cin, #c2b .cin { opacity: 0; }
      #c2a .cin { color: var(--good); } #c2b .cin { color: var(--bad); }
      .qm { position: absolute; left: 0; right: 0; top: 50%; margin-top: -40px; text-align: center; font-family: "Inter", sans-serif; font-size: 66px; line-height: 80px; font-weight: 800; color: var(--warn); opacity: 0; }
      #amber { position: absolute; inset: -9px; border-radius: 22px; border: 7px solid var(--warn); opacity: 0; }
      .tcap { flex: 1; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 31 : 31}px; font-weight: 600; color: var(--muted); opacity: 0; white-space: nowrap; }
      #f1 { color: var(--warn); font-size: ${rtl ? 40 : 40}px; line-height: 1.2; font-weight: 800; white-space: nowrap; }
      #f1 bdi { color: var(--c); font-family: "Inter", sans-serif; font-size: 52px; }
      .remedyP { align-self: stretch; padding: 10px 22px 14px; border-radius: 20px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; flex-direction: column; gap: 4px; }
      .remedyP small { font-size: 30px; line-height: 1.25; font-weight: 800; color: var(--c); }
      .rl { display: flex; align-items: baseline; gap: 12px; font-size: ${rtl ? 30 : 31}px; line-height: 1.28; text-wrap: balance; font-weight: 600; }
      .rl i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); flex: none; }
      .rl em { font-style: normal; display: block; color: var(--muted); font-size: 30px; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? 12 : 14}px 20px; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 42 : 44}px; line-height: 1.25; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 6 : 8}px; }
      .chip { padding: 6px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 8px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: 1.28; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div id="chips"><span class="sc g" id="chipOk"><bdi dir="ltr">${esc(c.chipOk)}</bdi> <i class="tk">${TICK}</i></span><span class="sc b" id="chipBug">${esc(c.chipBug)}</span></div>

        ${heads}

        <div class="abs" id="pr" style="${P(72, 480, 936, 590)}"></div>
        <div class="abs" id="prCap" style="${P(114, 510, 852)}">${gl(c.prCap)}</div>
        ${tilesA.map((p, i) => tile("ta", i, p.l, p.t, TA)).join("")}
        <div class="abs rw" id="rw1" style="${P(112, 672, 856, 96)}"><span>${iso(c.row1)}</span><i class="tk" id="rk1">${TICK}</i></div>
        <div class="abs rw" id="rw2" style="${P(112, 784, 856, 96)}"><span>${esc(c.row2)}</span><i class="tk" id="rk2">${TICK}</i></div>
        <div class="abs" id="cnt" style="${P(114, 896, 520)}">${iso(c.passed)}</div>
        <div class="abs" id="sw" style="${P(646, 892, 320, 128)}">
          <div id="swLab"><span id="swOff">${esc(c.swOff)}</span><span id="swOn">${esc(c.swOn)}</span></div>
          <div id="swTrack"><i id="swKnob"></i></div>
        </div>
        <div id="wipe"></div>

        <div class="abs" id="strip" style="${P(72, 450, 936, 84)}"><span>${gl(c.prCap).replace(/\s*<span[^>]*>\([^)]*\)<\/span>/, "")}</span><b>${iso(c.passed)}</b></div>
        <div class="abs" id="bugCard" style="${P(72, 800, 936)}">
          <div id="bugCap">${esc(c.bugCap)}</div>
          <div id="bugRow"><bdi dir="ltr" class="mono" id="bugFig">${esc(v.limit)}</bdi>${c.bugAfter ? `<span id="bugAfter">${esc(c.bugAfter)}</span>` : ""}</div>
          <div id="bugOut"><i id="bugArrow">${rtl ? "←" : "→"}</i><span id="bugPill">${esc(c.bugPill)}</span></div>
        </div>

        ${tilesB.map((p, i) => tile("tb", i, p.l, p.t, TB)).join("")}
        <div class="abs" id="big" style="left:72px;top:850px;width:936px"><bdi dir="ltr">${esc(c.big)}</bdi> ${TICK}</div>

        <div id="chA" style="position:absolute;inset:0">
        <i id="dot"></i><i id="pulse"></i><i id="pulse2"></i>
        <div class="abs ln" id="l1" style="${P(292, CHY - 3, 84)}"></div>
        <div class="abs ln" id="l2" style="${P(616, CHY - 3, 84)}"></div>
        <div class="abs node" id="nT" style="${P(72, 520, 220, 220)}"><span>${iso(c.nT)}</span></div>
        <div class="abs node" id="nD" style="${P(376, 520, 240, 220)}"><span>${esc(c.nD)}</span></div>
        <div class="abs node" id="nM" style="${P(700, 520, 308, 220)}"><i id="tape"></i><span id="nMq">?</span><span id="nMt">${gl(c.mock)}</span><span id="nMs">${esc(c.mockSub)}</span></div>
        <div class="abs bdg" id="nTk" style="${P(256, 498, 58, 58)}">${TICK}</div>
        <div class="abs" id="tabW" style="${P(458, 432, 400)}"><span id="tab">${esc(c.tab)}</span></div>
        </div>

        <div id="dpath" style="left:${rtl ? W - 496 : 496}px;top:744px;width:174px"></div>
        <div class="abs" id="real" style="${P(600, 830, 408, 300)}">
          <div id="realHead"><i id="gear"></i><span>${esc(c.real)}</span></div>
          <div id="ruleBox"><span id="ruleT">${esc(c.rule)}</span><span id="bring"><i></i></span><span id="badge">${esc(c.badge)}</span></div>
          <div id="totalW"><bdi dir="ltr" class="mono" id="total">${esc(v.running[0])}</bdi><i id="tul"></i></div>
        </div>
        <div class="abs" id="lk1" style="${P(180, 744, 4, 96)}"></div>
        <div class="abs" id="lk2" style="${P(516, 975, 50)}"></div>
        <div class="abs" id="chk" style="${P(72, 840, 440, 270)}">
          <div class="ck" id="ck1"><i>${TICK}</i><span>${esc(c.ck1)}</span></div>
          <div class="ck" id="ck2"><i>–</i><span>${esc(c.ck2)}</span></div>
        </div>

        <div class="abs ln" id="m1" style="${P(272, CH2Y - 3, 56)}"></div>
        <div class="abs ln arw" id="m2" style="${P(528, CH2Y - 3, 62)}"></div>
        <div class="abs node" id="nT2" style="${P(72, 880, 200, 200)}"><span>${esc(c.nT2)}</span></div>
        <div class="abs node" id="nD2" style="${P(328, 880, 200, 200)}"><span>${esc(c.nD)}</span></div>
        <div class="abs bdg x" id="nTx" style="${P(236, 858, 58, 58)}">${CROSS}</div>
        ${v.amounts.map((a, i) => `<div class="abs amt mono" id="amt${i}" style="${P(72, 766, 200)}"><bdi dir="ltr">${esc(a)}</bdi></div>`).join("")}
        <div class="abs" id="pills" style="${P(72, 1160, 936)}"><span class="pl" id="pillE">${esc(c.pillE)}</span><span class="pl" id="pillG">${esc(c.pillG)} <i class="tk x">${CROSS}</i></span></div>

        ${idx.map((i) => tile("tc", i, L(CX0 + i * CSTEP, TC), CY, TC)).join("")}
        <div class="abs" id="ans" style="left:72px;top:1016px;width:936px">${esc(c.ans)}</div>
        <div class="abs" id="stampW" style="left:72px;top:${CY - 30}px;width:936px;height:${TC + 60}px"><div id="stamp">${esc(c.stamp)}</div></div>

        <div id="final">
          <div id="tbl">
            <div class="trow" id="tr0"><div class="tl"></div><div class="th"><i class="ic m"></i><span>${esc(c.colA)}</span></div><div class="th"><i class="ic r"></i><span>${esc(c.colB)}</span></div></div>
            <div class="trow" id="tr1"><div class="tl">${esc(c.rowClean)}</div>${cell("c1a", true, c.passes)}${cell("c1b", true, c.passes)}</div>
            <div class="trow" id="tr2"><div class="tl" id="bugLbl">${esc(c.rowBug)}</div>
              <div class="tcell" id="c2a"><span class="qm" id="q2a">?</span><span class="cin"><i class="mk">${TICK}</i><span>${esc(c.passes)}</span></span><i id="amber"></i></div>
              <div class="tcell" id="c2b"><span class="qm" id="q2b">?</span><span class="cin"><i class="mk">${CROSS}</i><span>${esc(c.fails)}</span></span></div>
            </div>
            <div class="trow" id="tr3"><div class="tl"></div><div class="tcap">${esc(c.capA)}</div><div class="tcap">${esc(c.capB)}</div></div>
          </div>
          <div id="f1">${iso(c.numLine)}</div>
          <div class="remedyP" id="f2">
            <small>${esc(c.remedy)}</small>
            <div class="rl"><i>${TICK}</i><span>${esc(c.r1)}<em>${esc(c.r1sub)}</em></span></div>
            <div class="rl"><i>${TICK}</i><span>${esc(c.r2)}</span></div>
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
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const RTL = ${rtl}, SGN = ${sgn}, FT = ${FT};
      const TA = ${JSON.stringify(tilesA)}, TB = ${JSON.stringify(tilesB)}, RUN = ${JSON.stringify(v.running)};
      const X = (x) => (RTL ? ${W} - x : x); // a point of the English frame, mirrored for Arabic
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // The background comes to rest with the final frame; only the rail runs to the end.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: 14 green ticks are on screen from the first frame; the bug goes on, they stay green.
      tl.set(["#pr", "#prCap", ".ta", "#cnt", "#sw"], { opacity: 1 }, 0);
      const swOn = (t) => {
        tl.to("#swKnob", { x: SGN * 78, duration: 0.22, ease: "power2.inOut" }, t);
        tl.to("#swTrack", { backgroundColor: "#ff6b5e", duration: 0.22 }, t);
        tl.to("#swOff", { opacity: 0, duration: 0.12 }, t);
        tl.to("#swOn", { opacity: 1, duration: 0.12 }, t + 0.12);
        tl.fromTo("#swTrack", { rotation: 0 }, { rotation: 5, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, t + 0.22);
      };
      swOn(0.5);
      TA.forEach((p, i) => {
        tl.to("#ta" + i, { backgroundColor: "#20242b", borderColor: "#20242b", duration: 0.1, ease: "none" }, 0.9 + i * 0.04);
        tl.to("#ta" + i, { backgroundColor: "#6cc4a0", borderColor: "#6cc4a0", duration: 0.12, ease: "none" }, 1.01 + i * 0.04);
      });
      tl.fromTo("#cnt", { scale: 1 }, { scale: 1.06, duration: 0.14, yoyo: true, repeat: 1, transformOrigin: "${S} 60%", immediateRender: false }, 1.7);
      // 2 - rewind: how it looked before anyone touched the switch
      tl.fromTo("#wipe", { x: ${rtl ? -16 : 1080}, opacity: 1 }, { x: ${rtl ? 1080 : -16}, opacity: 1, duration: 0.5, ease: "power2.inOut", immediateRender: false }, 3.2);
      tl.set("#wipe", { opacity: 0 }, 3.72);
      tl.to("#swKnob", { x: 0, duration: 0.25, ease: "power2.inOut" }, 3.3);
      tl.to("#swTrack", { backgroundColor: "#4a505b", duration: 0.25 }, 3.3);
      tl.to("#swOn", { opacity: 0, duration: 0.12 }, 3.3);
      tl.to("#swOff", { opacity: 1, duration: 0.12 }, 3.42);
      tl.to("#sw", { opacity: 0.3, duration: 0.3 }, 3.6);
      TA.forEach((p, i) => tl.to("#ta" + i, { x: p.rl - p.l, y: ${RY} - p.t, scale: ${(TR / TA).toFixed(4)}, duration: 0.5, ease: "power3.inOut" }, 3.8 + i * 0.01));
      show("#rw1", 4.4, { y: 50 });
      tl.fromTo("#rk1", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 4.7);
      show("#rw2", 5.0, { y: 50 });
      tl.fromTo("#rk2", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 5.3);
      hide(["#pr", "#prCap", ".ta", "#rw1", "#rw2", "#cnt"], 6.5);
      // 3 - one known bug goes on in the sample system
      show("#strip", 6.95, { y: 60 });
      tl.to("#sw", { x: SGN * -266, y: -292, scale: 1.5, opacity: 1, duration: 0.5, ease: "power3.inOut" }, 6.9);
      swOn(7.3);
      tl.fromTo("#bugCard", { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 0.4, ease: inn, transformOrigin: "50% 0%" }, 7.9);
      // The figure is the lesson's own and appears whole: no count-up through totals the lesson never states.
      tl.fromTo("#bugFig", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn, transformOrigin: "0% 60%" }, 8.1);
      tl.fromTo("#bugFig", { scale: 1 }, { scale: 1.05, duration: 0.12, yoyo: true, repeat: 1, transformOrigin: "0% 60%", immediateRender: false }, 8.7);
      tl.fromTo("#bugArrow", { opacity: 0, x: SGN * -40 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 8.9);
      tl.fromTo("#bugPill", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 9.2);
      hide(["#strip", "#sw"], 10.9);
      tl.to("#bugCard", { scale: 0.15, y: -740, opacity: 0, duration: 0.3, ease: out, transformOrigin: "${rtl ? "0%" : "100%"} 0%" }, 10.9);
      // 4 - the rerun: all 14 pass, with the bug on
      show("#chipBug", 11.3, { scale: 0.5 });
      tl.set(".tb", { backgroundColor: "#3a3f49", borderColor: "#3a3f49", color: "#3a3f49" }, 11.3);
      tl.fromTo(".tb", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: inn }, 11.3);
      tl.to(".tb", { backgroundColor: "#6cc4a0", borderColor: "#6cc4a0", color: "#131519", duration: 0.15, stagger: 0.05 }, 11.6);
      tl.fromTo("#big", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 12.4);
      tl.to("#big", { scale: 0.15, x: SGN * 330, y: -800, opacity: 0, duration: 0.3, ease: out }, 13.1);
      show("#chipOk", 13.25, { scale: 0.5 }, 0.25);
      // 5 - where each test goes: the desk, then a mock with a ready-made answer
      TB.forEach((p, i) => tl.to("#tb" + i, { x: X(182) - (p.l + ${TB / 2}), y: ${CHY + 170} - (p.t + ${TB / 2}), scale: 0.15, opacity: 0, duration: 0.35, ease: "power2.in" }, 13.8));
      gsap.set("#chA", { y: 170 });
      show("#nT", 14.0, { scale: 0.6 }, 0.35);
      const draw = (sel, t) => tl.fromTo(sel, { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "power1.inOut", transformOrigin: "${rtl ? "100%" : "0%"} 50%" }, t);
      draw("#l1", 14.2);
      show("#nD", 14.5, { scale: 0.8 }, 0.3);
      draw("#l2", 14.8);
      show("#nM", 15.1, { scale: 0.8 }, 0.3);
      const dx = (x) => X(x) - 11;
      tl.fromTo("#dot", { x: dx(292), opacity: 1 }, { x: dx(376), opacity: 1, duration: 0.3, ease: "none", immediateRender: false }, 14.3);
      tl.to("#dot", { x: dx(616), duration: 0.3, ease: "none" }, 14.62);
      tl.to("#dot", { x: dx(684), duration: 0.4, ease: "power2.out" }, 14.95);
      tl.fromTo("#nMq", { scale: 1 }, { scale: 1.3, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 15.2);
      tl.to("#nM", { backgroundColor: "#d9bf94", borderColor: "#8c6f45", color: "#131519", duration: 0.3 }, 16.0);
      tl.to("#nMq", { opacity: 0, duration: 0.15 }, 16.0);
      tl.to("#tape", { opacity: 0.95, duration: 0.2 }, 16.1);
      tl.fromTo("#nMt", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 16.1);
      tl.fromTo("#nMs", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 16.6);
      tl.to("#dot", { x: dx(720), opacity: 0, duration: 0.25, ease: "power1.in" }, 17.6);
      show("#tabW", 17.8, { y: 30, scale: 0.7 }, 0.3);
      const back = (t) => {
        tl.fromTo("#pulse", { x: dx(690), opacity: 1 }, { x: dx(300), opacity: 1, duration: 0.55, ease: "none", immediateRender: false }, t);
        tl.set("#pulse", { opacity: 0 }, t + 0.56);
      };
      back(18.2);
      show("#nTk", 18.8, { scale: 0 }, 0.3);
      // the loop keeps running: test, desk, mock, and back, never further
      for (let t = 19.2; t < 27; t += 1.5) {
        tl.fromTo("#dot", { x: dx(292), opacity: 1 }, { x: dx(690), opacity: 1, duration: 0.55, ease: "none", immediateRender: false }, t);
        tl.set("#dot", { opacity: 0 }, t + 0.56);
        back(t + 0.7);
        tl.fromTo("#nTk", { scale: 1 }, { scale: 1.2, duration: 0.1, yoyo: true, repeat: 1, immediateRender: false }, t + 1.25);
      }
      // 6 - the real service, its rule and the bug: never visited
      tl.to("#chA", { y: 0, duration: 0.5, ease: "power2.inOut" }, 19.85);
      show("#real", 20.4, { y: 60 }, 0.45);
      tl.fromTo("#badge", { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 21.0);
      tl.fromTo("#ruleBox", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 21.2);
      gsap.set("#dpath", { rotation: ${(rtl ? 180 - pathA : pathA).toFixed(2)}, scaleX: 0 });
      tl.set("#dpath", { opacity: 1 }, 21.8);
      tl.fromTo("#dpath", { scaleX: 0 }, { scaleX: 0.6, duration: 0.5, ease: "power1.out", immediateRender: false }, 21.8);
      tl.to("#dpath", { opacity: 0, duration: 0.35 }, 22.4);
      tl.to(["#realHead", "#ruleT"], { opacity: 0.45, duration: 0.4 }, 22.7);
      tl.to("#real", { borderColor: "#6b727e", duration: 0.4 }, 22.7);
      tl.fromTo("#bring", { opacity: 1, scale: 0.8 }, { opacity: 0, scale: 1.5, duration: 0.7, ease: "power1.out", immediateRender: false }, 23.2);
      // 7 - what the 14 tests check
      show("#chk", 24.4, { y: 50 });
      tl.fromTo("#ck1", { opacity: 0, x: SGN * -20 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 24.7);
      tl.fromTo("#lk1", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 25.0);
      tl.fromTo("#ck2", { opacity: 0, x: SGN * -20 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 25.6);
      tl.fromTo("#lk2", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 26.0);
      hide(["#chk", "#lk1", "#lk2"], 28.1);
      // 8 - one test through the real service goes red
      tl.to(["#nT", "#nD", "#nM", "#l1", "#l2", "#tabW", "#nTk"], { opacity: 0.4, duration: 0.3 }, 28.4);
      tl.to(["#realHead", "#ruleT"], { opacity: 1, duration: 0.3 }, 28.6);
      tl.to("#real", { borderColor: "#ece9e3", duration: 0.3 }, 28.6);
      show("#nT2", 28.7, { scale: 0.7 }, 0.3);
      draw("#m1", 28.95);
      show("#nD2", 29.05, { scale: 0.8 }, 0.3);
      draw("#m2", 29.3);
      tl.to("#gear", { rotation: SGN * 540, duration: 3.8, ease: "none" }, 29.5);
      [29.4, 29.85, 30.3].forEach((t, i) => {
        tl.fromTo("#amt" + i, { opacity: 0, x: 0, y: 0, scale: 1 }, { opacity: 1, duration: 0.12 }, t);
        tl.to("#amt" + i, { x: SGN * 560, duration: 0.42, ease: "power1.inOut" }, t + 0.05);
        tl.to("#amt" + i, { y: 70, scale: 0.6, opacity: 0, duration: 0.15, ease: out }, t + 0.47);
        if (i === 0) tl.to("#totalW", { opacity: 1, duration: 0.15 }, t + 0.5);
        else tl.set("#total", { textContent: RUN[i] }, t + 0.55);
        tl.fromTo("#total", { scale: 1.2 }, { scale: 1, duration: 0.25, ease: "back.out(2)", immediateRender: false }, t + 0.55);
      });
      tl.fromTo("#tul", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn }, 30.95);
      tl.fromTo("#pillE", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 31.4);
      tl.fromTo("#pillG", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 31.9);
      tl.fromTo("#pulse2", { x: dx(596), opacity: 1 }, { x: dx(280), opacity: 1, duration: 0.4, ease: "none", immediateRender: false }, 32.0);
      tl.set("#pulse2", { opacity: 0 }, 32.41);
      show("#nTx", 32.4, { scale: 0 }, 0.25);
      tl.to("#nT2", { borderColor: "#ff6b5e", duration: 0.15 }, 32.4);
      tl.fromTo("#nT2", { x: 0 }, { x: 7, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 32.45);
      hide(["#nT", "#nD", "#nM", "#l1", "#l2", "#tabW", "#nTk", "#real", "#nT2", "#nD2", "#m1", "#m2", "#nTx", ".pl"], 33.3);
      // 9 - the lesson's table: which test turns red?
      const rowsTo = (t, h0, h1, h3, y, s, dur) => {
        tl.to("#tr0", { height: h0, duration: dur, ease: "power2.inOut" }, t);
        tl.to(["#tr1", "#tr2"], { height: h1, duration: dur, ease: "power2.inOut" }, t);
        tl.to("#tr3", { height: h3, duration: dur, ease: "power2.inOut" }, t);
        tl.to("#tbl", { y: y - FT, duration: dur, ease: "power2.inOut" }, t);
        tl.to(".cin", { scale: s, duration: dur, ease: "power2.inOut" }, t);
      };
      gsap.set("#tbl", { y: 470 - FT });
      gsap.set(".cin", { scale: 1.5 });
      tl.fromTo("#tbl", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: inn }, 34.0);
      tl.fromTo(["#c1a", "#c1b"], { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.12 }, 34.6);
      tl.to("#bugLbl", { color: "#ff6b5e", duration: 0.2 }, 35.2);
      tl.to(".qm", { opacity: 1, duration: 0.15 }, 35.2);
      tl.fromTo(".qm", { scale: 1 }, { scale: 1.3, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 35.2);
      tl.to("#q2b", { opacity: 0, duration: 0.12 }, 36.2);
      tl.to("#c2b", { borderColor: "#ff6b5e", backgroundColor: "rgba(255,107,94,0.14)", duration: 0.2 }, 36.2);
      tl.to("#c2b .cin", { opacity: 1, duration: 0.2 }, 36.3);
      tl.fromTo("#c2b", { x: 0 }, { x: 7, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 36.3);
      tl.to("#q2a", { opacity: 0, duration: 0.12 }, 37.0);
      tl.to("#c2a", { borderColor: "#6cc4a0", backgroundColor: "rgba(108,196,160,0.1)", duration: 0.2 }, 37.0);
      tl.to("#c2a .cin", { opacity: 1, duration: 0.2 }, 37.1);
      tl.to("#amber", { opacity: 1, duration: 0.15 }, 37.15);
      tl.fromTo("#amber", { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 37.3);
      tl.to(".tcap", { opacity: 1, duration: 0.3, stagger: 0.15 }, 37.8);
      // 10 - the question she cannot answer
      hide(["#chipOk", "#chipBug"], 39.0);
      rowsTo(39.0, 104, 112, 44, 420, 1.15, 0.5);
      tl.fromTo(".tc", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", stagger: 0.025 }, 39.45);
      tl.to(".tc", { backgroundColor: "rgba(0,0,0,0)", borderColor: "#6b727e", duration: 0.15, stagger: 0.04 }, 39.75);
      tl.to(".tc b", { opacity: 0, duration: 0.15, stagger: 0.04 }, 39.75);
      show("#ans", 40.3, { y: 20 }, 0.35);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 40.8);
      // 11 - the final frame: the whole lesson on one screen, then still
      hide([".tc", "#ans", "#stamp"], 42.4);
      rowsTo(42.4, ${rtl ? 88 : 92}, ${rtl ? 80 : 84}, ${rtl ? 38 : 40}, FT, 1, 0.45);
      show("#f1", 42.65, { y: 16 }, 0.3);
      show("#f2", 42.75, { y: 16 }, 0.3);
      show("#f3", 42.85, { y: 16 }, 0.3);
      show("#f4", 42.9, { y: 16 }, 0.3);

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
  const table = `${c.colA} / ${c.colB}\n${c.rowClean}: ${TICK} ${c.passes} / ${TICK} ${c.passes}\n${c.rowBug}: ${TICK} ${c.passes} / ${CROSS} ${c.fails}\n${c.capA} / ${c.capB}`;
  const extra = {
    h2: (t) => `${t}\n${c.row1} ${TICK}\n${c.row2} ${TICK}`,
    h3: (t) => `${t}\n${c.swOn}\n${c.bugCap} ${v.limit}${c.bugAfter ? " " + c.bugAfter : ""} ${lang === "ar" ? "←" : "→"} ${c.bugPill}`,
    h4: (t) => `${t}\n${c.big} ${TICK}`,
    h5: (t) => `${t}\n${c.nT} · ${c.nD} · ${c.mock}: ${c.mockSub}\n${c.tab}`,
    h6: (t) => `${t}\n${c.real} · ${c.rule} · ${c.badge}`,
    h7: (t) => `${t}\n${TICK} ${c.ck1}\n– ${c.ck2}`,
    h8: (t) => `${t}\n${v.amounts.join(" · ")}\n${c.pillE} · ${c.pillG} ${CROSS}`,
    h9: (t) => `${t}\n${table}`,
    h10: (t) => `${t}\n${c.ans}\n${c.stamp}`,
  };
  const cues = [[0.1, 0.55, `${c.prCap}: ${c.passed}`], [0.6, 3.1, `${c.swOn}\n${c.h1}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h1") continue;
    if (k === "h11") {
      cues.push([a + 0.05, 45.9, `${c[k]}\n${c.numLine}`]);
      cues.push([46.0, D - 0.2, `${c.remedy}: ${c.r1} (${c.r1sub}) · ${c.r2}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the red "Known bug · ON" switch beside "14 passed", under "Bug on. Still 14 green."
export const coverAt = 2.8;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.2, 6.8, 11.2, 13.8, 19.8, 24.2, 28.4, 33.6, 39, 42.4, 43.6, 49.8];
