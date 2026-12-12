// Lesson video: AI Product Management 9.4, "Oversight counts only if the human can disagree."
// Copy lives in videos/lessons/aipm-9.4.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 50;
// Headline beats: [key, start, end]. h1 is on screen from frame 0; h9 is the final frame's rule and stays.
const HEADS = [
  ["h1", 0, 4.6], ["h2", 4.6, 9], ["h3", 9, 14], ["h4", 14, 19], ["h5", 19, 23.6],
  ["h6", 23.6, 29.6], ["h7", 29.6, 34.4], ["h8", 34.4, 42], ["h9", 42, null],
];
// The queue panel (natural size) and where it sits later: small and dim under the meter (beat 2),
// then at 0.8 under the headline (beats 6 to 8).
const PANEL = { top: 520, h: 640 }, P2 = { y: 196, s: 0.76 }, P6 = { y: -140, s: 0.8 };
const DOCK_TOP = 1090, DOCK_UP = -175, DOCK_FIX = 16;
const FINAL_TOP = { en: 356, ar: 372 };
// Queue cycles: [start, length]. Four in beat 1 (each slightly faster), then on under the meter.
const CYCLES = [[1.5, 0.7], [2.3, 0.66], [3.1, 0.62], [3.9, 0.58], [5.1, 0.58], [5.8, 0.58], [6.5, 0.58], [7.2, 0.58], [7.9, 0.58]];

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.%  \/_-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => s.replace(/\[\[|\]\]/g, "");
// Headline words (whole words only). [[...]] takes the amber or course colour (set per headline in
// CSS); numbers take the course colour. In Arabic a Latin gloss stays one unit so it reads left to right.
const hw = (s, rtl) => s.split(/(\[\[.*?\]\])/).filter(Boolean).flatMap((part) => {
  const mark = part.startsWith("[[");
  let txt = (mark ? part.slice(2, -2) : part).trim();
  if (rtl) txt = txt.replace(LTR, (m) => m.replace(/ /g, " "));
  return txt.split(/[ \n]+/).filter(Boolean).map((w) => {
    const num = /\d/.test(w);
    const inner = rtl ? ltrIso(w).replace(/ /g, " ") : esc(w);
    return `<span class="w${mark ? " mk" : num ? " num" : ""}">${inner}</span>`;
  });
}).join(" ");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const T = (s) => (rtl ? ltrIso(s) : esc(s));
  const G = (s) => esc(s).replace(/\(([A-Za-z ]+)\)/, `<span class="nb">(<bdi dir="ltr">$1</bdi>)</span>`);
  const dir = rtl ? -1 : 1;
  const SO = rtl ? "100%" : "0"; // transform origin on the start side
  const heads = HEADS.map(([k]) => k === "h1"
    ? `<h2 class="head" id="h1">${hw(c.h1, rtl)}<span id="h1b">${esc(c.h1b)}</span></h2>`
    : `<h2 class="head" id="${k}">${hw(c[k], rtl)}</h2>`).join("\n        ");
  const check = (id) => `<span class="cb" id="${id}"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="ck" pathLength="1" d="M9 21 L17 29 L31 11" /></svg></span>`;
  const p = c.ctrlParts;
  const dockText = `${p.before ? esc(p.before) + " " : ""}<span class="ins" id="mean">${esc(p.word)}&nbsp;</span>${p.swapFrom ? `<span class="sw"><span id="hU">${esc(p.swapFrom)}</span><span id="hL">${esc(p.swapTo)}</span></span> ` : ""}${esc(p.after)}`;
  const slot = (i) => `<div class="slot${i === 0 ? " time" : ""}" id="sl${i}"><span class="sn">${esc(c.slots[i])}</span>${i === 0 ? `<span class="snote">${esc(c.timeNote)}</span>` : `<span class="sq">${esc(c.qmark)}</span>`}</div>`;
  const cycles = CYCLES.map(([t, d]) => `[${t}, ${d}]`).join(", ");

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
        --good: #6cc4a0; --warn: #f2b84b;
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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${SO} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1, #h1 .w { opacity: 1; }
      #h1b { display: block; color: var(--warn); opacity: 0; }
      #h5 .mk { color: var(--warn); }
      #h9 { text-align: center; } #h9 .mk { color: var(--c); }
      .abs { position: absolute; opacity: 0; }
      .nb { white-space: nowrap; display: inline-block; }

      /* scoreboard chip, opposite the tag */
      #score { ${E}: 72px; top: 58px; padding: ${rtl ? "4px 20px 10px" : "10px 20px"}; border-radius: 14px; border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }

      /* 1 - the credit officer's queue */
      #qcap { position: absolute; left: 72px; right: 72px; top: ${rtl ? 450 : 432}px; font-size: ${rtl ? 36 : 36}px; line-height: 1.4; font-weight: 600; color: var(--muted); }
      #panel { position: absolute; left: 72px; top: ${PANEL.top}px; width: 936px; height: ${PANEL.h}px; border-radius: 36px; background: var(--panel); border: 3px solid #3a3f49; overflow: hidden; padding: 36px; transform-origin: 50% 0; }
      #card { position: relative; height: 400px; border-radius: 26px; background: #23272f; border: 3px solid #4a505b; padding: 30px 32px; }
      #ctitle { font-size: ${rtl ? 50 : 52}px; line-height: 66px; font-weight: 800; white-space: nowrap; }
      .bar { position: relative; height: 44px; border-radius: 12px; background: #3a3f49; margin-top: 28px; box-shadow: 0 0 0 0px rgba(242,184,75,0); overflow: hidden; transform-origin: ${SO} 50%; }
      #bar1 { width: 800px; } #bar2 { width: 688px; } #bar3 { width: 512px; }
      #b3fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 50%; background: var(--c); opacity: 0; display: block; }
      .blbl { position: absolute; ${S}: 32px; font-size: ${rtl ? 46 : 44}px; line-height: 60px; font-weight: 600; color: var(--c); opacity: 0; white-space: nowrap; }
      #lblR { top: 152px; } #lblU { top: 260px; }
      #brow { display: flex; align-items: center; margin-top: 26px; height: 136px; }
      #confirm { flex: 1; height: 136px; border-radius: 26px; background: var(--c); color: #1a1530; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 56 : 54}px; font-weight: ${rtl ? 600 : 800}; ${rtl ? "padding-bottom: 12px;" : ""} box-shadow: 0 0 0 0px rgba(242,184,75,0); }
      #ghostW { flex: none; width: 0; height: 136px; overflow: hidden; }
      #ghost { width: 300px; height: 136px; margin-inline-start: 22px; border-radius: 26px; border: 5px dashed #9aa0aa; color: var(--muted); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 56 : 54}px; font-weight: ${rtl ? 600 : 800}; ${rtl ? "padding-bottom: 12px;" : ""} white-space: nowrap; overflow: hidden; opacity: 0; }
      .tm { position: relative; height: 34px; border-radius: 17px; background: #3a3f49; overflow: hidden; box-shadow: 0 0 0 0px rgba(242,184,75,0); }
      .tm i { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--ink); border-radius: 17px; display: block; transform-origin: ${SO} 50%; transform: scaleX(0.1); }
      #timer { flex: none; width: 176px; margin-inline-start: 26px; overflow: visible; }
      #timer i { transform: scaleX(0); }

      /* 2 - the meter */
      #meter { left: 72px; right: 72px; top: 400px; height: 200px; border-radius: 30px; background: var(--panel); border: 3px solid #3a3f49; overflow: hidden; transform-origin: ${rtl ? "0" : "100%"} 0; }
      #mfill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 99%; background: var(--good); display: block; transform-origin: ${SO} 50%; }
      #mtxt { position: absolute; inset: 0; display: flex; align-items: baseline; justify-content: center; gap: 26px; color: #0f241c; opacity: 0; padding-top: ${rtl ? 22 : 34}px; }
      #mtxt b { font-family: "Inter", sans-serif; font-size: 128px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; direction: ltr; }
      #mtxt span { font-size: ${rtl ? 64 : 62}px; font-weight: ${rtl ? 600 : 800}; }
      #sliver { ${E}: 72px; top: 612px; font-size: ${rtl ? 38 : 36}px; line-height: 1.4; font-weight: 600; color: var(--muted); padding-top: 22px; }
      #sliver::before { content: ""; position: absolute; ${E}: 0; top: 0; border-left: 10px solid transparent; border-right: 10px solid transparent; border-bottom: 16px solid var(--muted); }

      /* 3 - the control row and the tempting reading */
      .cb { flex: none; display: flex; border-radius: 16px; border: 5px solid #8a909b; background: rgba(0,0,0,0); }
      .cb svg { width: 100%; height: 100%; display: block; }
      .ck { fill: none; stroke: var(--good); stroke-width: 5.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
      #ctrl { left: 72px; right: 72px; top: 570px; min-height: 250px; padding: ${rtl ? "30px 44px 46px" : "40px 44px"}; border-radius: 30px; background: var(--panel); border: 4px solid #4a505b; display: flex; align-items: center; gap: 36px; font-size: ${rtl ? 66 : 64}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; transform-origin: 50% 100%; }
      #cbC { width: 112px; height: 112px; }
      #tempt { left: 72px; right: 72px; top: 920px; display: flex; justify-content: center; transform-origin: 50% 0; }
      #temptIn { position: relative; padding: ${rtl ? "14px 40px 28px" : "24px 40px 26px"}; border-radius: 24px; border: 4px solid var(--good); background: rgba(108,196,160,0.1); color: var(--good); font-size: ${rtl ? 62 : 58}px; line-height: 1.25; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      .strike { position: absolute; left: 22px; right: 22px; top: 50%; height: 6px; margin-top: -3px; border-radius: 3px; background: var(--ink); display: block; transform-origin: ${SO} 50%; transform: scaleX(0); }
      #dock { left: 72px; right: 72px; top: ${DOCK_TOP}px; height: 104px; padding: 0 26px; border-radius: 22px; background: var(--panel); border: 4px solid var(--good); display: flex; align-items: center; gap: 22px; font-size: ${rtl ? 40 : 38}px; line-height: 1.5; font-weight: 600; white-space: nowrap; }
      #dockTxt { ${rtl ? "padding-bottom: 8px;" : ""} }
      #cbD { width: 58px; height: 58px; border-radius: 13px; border-width: 4px; border-color: var(--good); background: var(--good); }
      #cbD .ck { stroke: #0f241c; stroke-dashoffset: 0; }
      .ins { display: inline-block; max-width: 0; overflow: hidden; white-space: nowrap; vertical-align: bottom; color: var(--c); font-weight: ${rtl ? 600 : 800}; opacity: 0; }
      .sw { position: relative; display: inline-block; }
      #hL { position: absolute; left: 0; top: 0; opacity: 0; }

      /* 4 and 5 - two tiles */
      #tiles { left: 72px; right: 72px; top: 552px; height: 430px; display: flex; justify-content: space-between; }
      .tile { position: relative; width: 430px; height: 430px; border-radius: 30px; border: 5px solid var(--good); background: #16211e; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; }
      #taPct { font-family: "Inter", sans-serif; font-size: 168px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; color: var(--good); direction: ltr; }
      #taCap { font-size: ${rtl ? 54 : 52}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; color: var(--ink); margin-top: ${rtl ? 4 : 14}px; }
      #tileB { border-color: #5a606b; background: #1b1e24; gap: ${rtl ? 30 : 44}px; padding: 0 30px; }
      #tbTm { width: 300px; height: 40px; border-radius: 20px; }
      #tbTxt { font-size: ${rtl ? 60 : 62}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: ${rtl ? 600 : 800}; color: var(--warn); text-align: center; text-wrap: balance; opacity: 0; }
      #shut { position: absolute; inset: 0; background: #2c3038; display: flex; align-items: center; justify-content: center; font-size: 240px; line-height: 1; font-weight: 800; color: #9aa0aa; ${rtl ? "padding-bottom: 40px;" : ""} }
      #plus { left: 502px; top: 727px; width: 76px; height: 80px; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 86px; line-height: 1; font-weight: 800; color: var(--warn); }
      .lab { ${S}: 72px; top: 462px; width: 430px; display: flex; justify-content: center; }
      .lab span { position: relative; padding: 0 12px; font-size: ${rtl ? 46 : 44}px; line-height: 1.4; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #newL span { color: var(--warn); font-weight: ${rtl ? 600 : 800}; font-size: ${rtl ? 50 : 48}px; }

      /* 6 - the four conditions */
      #slots { position: absolute; left: 72px; right: 72px; top: 918px; height: 140px; display: flex; gap: 10px; }
      .slot { flex: 1 1 0; min-width: 0; border-radius: 20px; border: 4px dashed #6a707b; background: rgba(27,30,36,0.7); display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; ${rtl ? "padding-bottom: 8px;" : ""} }
      .slot.time { flex: 1.15 1 0; border: 4px solid var(--warn); background: rgba(242,184,75,0.1); }
      .sn { font-size: ${rtl ? 36 : 30}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      .snote { font-size: ${rtl ? 36 : 31}px; line-height: 1.35; font-weight: ${rtl ? 600 : 800}; color: var(--warn); white-space: nowrap; }
      .sq { font-size: 52px; line-height: 1.1; font-weight: 800; color: var(--warn); }

      /* 7 - the stamp */
      #stampWrap { position: absolute; left: 0; right: 0; top: 702px; height: 190px; display: flex; align-items: center; justify-content: center; }
      #stamp { padding: ${rtl ? "14px 50px 40px" : "30px 46px 34px"}; border: 10px double var(--warn); border-radius: 24px; color: var(--warn); background: #241d10; font-size: ${rtl ? 104 : 84}px; white-space: nowrap; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "0.01em"}; line-height: 1.1; text-transform: uppercase; transform: rotate(-8deg); opacity: 0; clip-path: inset(-20% -20% -20% -20%); }
      #ring { position: absolute; left: 50%; top: 50%; width: 760px; height: 200px; margin: -100px 0 0 -380px; border: 5px solid var(--warn); border-radius: 30px; transform: rotate(-8deg); opacity: 0; }
      #nominal { left: 72px; right: 72px; top: ${DOCK_TOP + DOCK_UP + 104}px; display: flex; flex-direction: column; align-items: center; }
      #nominal i { display: block; width: 5px; height: 22px; background: var(--warn); }
      #nominal span { padding: ${rtl ? "6px 34px 18px" : "14px 34px 16px"}; border-radius: 20px; border: 4px solid var(--warn); background: rgba(242,184,75,0.12); color: var(--warn); font-size: ${rtl ? 50 : 48}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }

      /* 8 - the review, measured */
      #meters { position: absolute; left: 72px; right: 72px; top: 912px; display: flex; gap: 24px; align-items: stretch; }
      .mt { flex: 1 1 0; min-width: 0; min-height: 156px; border-radius: 22px; background: var(--panel); border: 3px solid rgba(var(--c-rgb), 0.6); padding: ${rtl ? "8px 22px 22px" : "16px 22px 24px"}; display: flex; flex-direction: column; justify-content: space-between; gap: 14px; opacity: 0; }
      .ml { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: ${rtl ? 34 : 36}px; line-height: 1.4; font-weight: 600; }
      .wk { flex: none; padding: ${rtl ? "0 16px 6px" : "2px 16px 4px"}; border-radius: 999px; background: var(--c); color: #1a1530; font-size: ${rtl ? 31 : 30}px; line-height: 1.4; font-weight: ${rtl ? 600 : 800}; opacity: 0; }
      .trk { position: relative; height: 26px; border-radius: 13px; background: #3a3f49; }
      #mk { position: absolute; ${S}: 0; top: -12px; bottom: -12px; width: 16px; border-radius: 8px; background: var(--c); display: block; box-shadow: 0 0 0 4px #1b1e24; }
      #rfill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; border-radius: 13px; background: var(--c); display: block; transform-origin: ${SO} 50%; transform: scaleX(0.1); }

      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${FINAL_TOP[lang]}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 20 : 20}px; }
      #final > * { opacity: 0; }
      #f1 { display: flex; align-items: stretch; gap: 12px; min-height: 240px; }
      .ft { border-radius: 22px; border: 4px solid var(--warn); background: #1d1a13; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: ${rtl ? "10px 12px 20px" : "16px 12px 18px"}; text-align: center; }
      #ft1 { flex: 0 0 252px; } #ft2 { flex: 0 0 ${rtl ? 280 : 236}px; gap: 22px; } #ft3 { flex: 1 1 0; min-width: 0; border-color: transparent; background: transparent; padding-left: 0; padding-right: 0; }
      #ft1 b { font-family: "Inter", sans-serif; font-size: 122px; line-height: 1.05; font-weight: 800; letter-spacing: -0.03em; color: var(--warn); direction: ltr; }
      #ft1 span, #ft2 span { font-size: ${rtl ? 42 : 38}px; line-height: 1.3; font-weight: 600; text-wrap: balance; }
      #ft2 span { color: var(--warn); }
      #ft2 .tm { width: ${rtl ? 210 : 180}px; height: 30px; }
      .op { flex: none; align-self: center; font-family: "Inter", sans-serif; font-size: 56px; line-height: 1; font-weight: 800; color: var(--muted); }
      .fres { font-size: ${rtl ? 52 : 44}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.01em"}; color: var(--warn); text-wrap: balance; ${rtl ? "padding-bottom: 10px;" : ""} }
      .rem { border-radius: 16px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 10px solid var(--good); padding: ${rtl ? "10px 26px 20px" : "16px 26px 18px"}; font-size: ${rtl ? 46 : 44}px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 600; }
      .ask { text-align: center; padding: ${rtl ? "10px 20px 20px" : "16px 20px 18px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.12); border: 4px solid var(--c); color: var(--c); font-size: ${rtl ? 46 : 46}px; line-height: ${rtl ? 1.45 : 1.25}; font-weight: ${rtl ? 600 : 800}; text-wrap: balance; }
      .ask small { display: block; font-size: ${rtl ? 35 : 33}px; line-height: 1.4; font-weight: 600; color: var(--muted); margin-top: 6px; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 10 : 10}px; padding-top: 2px; }
      .chip { padding: ${rtl ? "2px 24px 8px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div class="abs" id="score">${T(c.chip)}</div>

        ${heads}

        <div id="qcap">${esc(c.queueCap)}</div>
        <div id="panel">
          <div id="card">
            <div id="ctitle">${esc(c.cardTitle)}</div>
            <div class="bar" id="bar1"></div>
            <div class="bar" id="bar2"></div>
            <div class="bar" id="bar3"><i id="b3fill"></i></div>
            <div class="blbl" id="lblR">${esc(c.reasons)}</div>
            <div class="blbl" id="lblU">${esc(c.uncertainty)}</div>
          </div>
          <div id="brow">
            <div id="confirm">${esc(c.confirm)}</div>
            <div id="ghostW"><div id="ghost">${esc(c.disagree)}</div></div>
            <div class="tm" id="timer"><i id="tfill"></i></div>
          </div>
        </div>

        <div class="abs" id="meter"><i id="mfill"></i><div id="mtxt"><b>${esc(c.pct)}</b><span>${esc(c.confirmed)}</span></div></div>
        <div class="abs" id="sliver">${T(c.sliver)}</div>

        <div class="abs" id="ctrl">${check("cbC")}<span>${esc(c.ctrl)}</span></div>
        <div class="abs" id="tempt"><div id="temptIn">${esc(c.tempting)}<i class="strike" id="stT"></i></div></div>
        <div class="abs" id="dock">${check("cbD")}<span id="dockTxt">${dockText}</span></div>

        <div class="abs" id="tiles">
          <div class="tile" id="tileA"><span id="taPct">${esc(c.pct)}</span><span id="taCap">${esc(c.confirmed)}</span></div>
          <div class="tile" id="tileB"><div class="tm" id="tbTm"><i></i></div><div id="tbTxt">${esc(c.fewEach)}</div><div id="shut">${esc(c.qmark)}</div></div>
        </div>
        <div class="abs" id="plus">+</div>
        <div class="abs lab" id="oldL"><span>${esc(c.oldLabel)}<i class="strike" id="stL"></i></span></div>
        <div class="abs lab" id="newL"><span>${esc(c.newLabel)}</span></div>

        <div id="slots">${[0, 1, 2, 3].map(slot).join("")}</div>

        <div id="stampWrap"><div id="ring"></div><div id="stamp">${esc(c.stamp)}</div></div>
        <div class="abs" id="nominal"><i></i><span>${esc(c.nominal)}</span></div>

        <div id="meters">
          <div class="mt" id="mtO"><div class="ml"><span>${G(c.override)}</span></div><div class="trk"><i id="mk"></i></div></div>
          <div class="mt" id="mtR"><div class="ml"><span>${esc(c.reviewTime)}</span><b class="wk" id="wk">${esc(c.weekly)}</b></div><div class="trk"><i id="rfill"></i></div></div>
        </div>

        <div id="final">
          <div id="f1">
            <div class="ft" id="ft1"><b>${esc(c.pct)}</b><span>${esc(c.confirmed)}</span></div>
            <div class="op">+</div>
            <div class="ft" id="ft2"><div class="tm"><i></i></div><span>${esc(c.fewEach)}</span></div>
            <div class="op">=</div>
            <div class="ft" id="ft3"><div class="fres">${esc(c.notMeaningful)}</div></div>
          </div>
          <div class="rem" id="f2">${esc(c.rem1)}<br>${esc(c.rem2)}</div>
          <div class="ask" id="f3">${esc(c.ask)}<small>${esc(c.four)}</small></div>
          <div class="meta" id="f4">
            <span class="chip">${T(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, CYCLES = [${cycles}];
      const C = "${v.color}", GOOD = "#6cc4a0", WARN = "#f2b84b", INK = "#ece9e3", DARK = "#0f241c", CLEAR = "rgba(0,0,0,0)";
      const AMB0 = "0 0 0 0px rgba(242,184,75,0)", AMB1 = "0 0 0 7px rgba(242,184,75,1)";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in", io = "power2.inOut";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t) => tl.fromTo(sel, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)" }, t);
      const pulse = (sel, t, n = 3) => tl.fromTo(sel, { boxShadow: AMB0 }, { boxShadow: AMB1, duration: 0.2, yoyo: true, repeat: n, ease: "sine.inOut" }, t);
      // The background drifts until the final frame is built (43.6 s), then only the rail moves.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: 43.6, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: 43.6, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        if (k !== "h1") {
          tl.set("#" + k, { opacity: 1 }, a);
          tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        }
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the queue: the hook and the screen are there at frame 0; the second line (the doubt) lands at 1.0 s.
      tl.fromTo("#panel", { opacity: 1, scale: 1, y: 0 }, { opacity: 1, scale: 1, y: 0, duration: 0.01 }, 0);
      tl.fromTo("#h1b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 1.0);
      pulse("#timer", 1.0, 1);
      for (const [t, d] of CYCLES) {
        tl.fromTo("#tfill", { scaleX: 0 }, { scaleX: 0.1, duration: d * 0.24, ease: "none" }, t);
        tl.fromTo("#confirm", { scale: 1, backgroundColor: C }, { scale: 0.96, backgroundColor: GOOD, duration: d * 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, t + d * 0.24);
        tl.fromTo("#card", { x: 0, y: 0, opacity: 1 }, { x: ${900 * dir}, opacity: 0, duration: d * 0.3, ease: out }, t + d * 0.4);
        tl.set("#tfill", { scaleX: 0 }, t + d * 0.5);
        tl.fromTo("#card", { x: 0, y: -70, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: d * 0.28, ease: inn, immediateRender: false }, t + d * 0.72);
      }

      // 2 - the meter: green and calm; the queue keeps cycling underneath
      hide("#qcap", 4.35, 0.2);
      tl.to("#panel", { scale: ${P2.s}, y: ${P2.y}, opacity: 0.6, duration: 0.45, ease: io }, 4.6);
      show("#meter", 4.7, { y: 20 }, 0.3);
      tl.fromTo("#mfill", { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "power1.inOut" }, 4.9);
      tl.fromTo("#mtxt", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 6.2);
      show("#sliver", 7.4, { y: 14 }, 0.3);

      // 3 - on paper, the control is met
      hide("#panel", 8.7, 0.25);
      hide("#sliver", 8.7, 0.2);
      tl.to("#meter", { scale: 0.2, opacity: 0, y: -330, duration: 0.4, ease: io }, 9.0);
      pop("#score", 9.3);
      show("#ctrl", 9.4, { y: 120 }, 0.5);
      tl.fromTo("#cbC .ck", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, ease: io }, 10.2);
      tl.to("#ctrl", { borderColor: GOOD, duration: 0.3 }, 10.2);
      tl.to("#cbC", { backgroundColor: GOOD, borderColor: GOOD, duration: 0.25 }, 10.5);
      tl.to("#cbC .ck", { stroke: DARK, duration: 0.25 }, 10.5);
      pop("#tempt", 11.4);

      // 4 - the turn: one question opens the second tile
      tl.to("#ctrl", { y: 330, scale: 0.55, opacity: 0, duration: 0.35, ease: out }, 13.75);
      tl.to("#tempt", { y: -465, scale: 0.7, duration: 0.45, ease: io }, 14.0);
      show("#dock", 14.1, { y: -60 }, 0.4);
      show("#tiles", 14.3, { y: 30 }, 0.4);
      tl.to("#shut", { xPercent: ${100 * dir}, duration: 0.5, ease: io }, 16.2);
      tl.set("#shut", { opacity: 0 }, 16.72);
      tl.to("#tileB", { borderColor: WARN, backgroundColor: "#1d1a13", duration: 0.3 }, 16.7);
      pop("#tbTxt", 16.8);
      tl.fromTo("#stT", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: io }, 16.8);
      hide("#tempt", 17.15, 0.25);

      // 5 - the flip: the same 99% is now a warning sign
      show("#oldL", 19.2, { y: 14 }, 0.3);
      pop("#plus", 19.3);
      tl.to("#tileA", { borderColor: WARN, backgroundColor: "#1d1a13", duration: 0.5 }, 20.0);
      tl.to("#taPct", { color: WARN, duration: 0.5 }, 20.0);
      tl.to("#score", { color: WARN, borderColor: WARN, backgroundColor: "rgba(242,184,75,0.1)", duration: 0.5 }, 20.0);
      tl.to("#cbD", { backgroundColor: CLEAR, borderColor: WARN, duration: 0.5 }, 20.0);
      tl.to("#cbD .ck", { stroke: WARN, strokeWidth: 3.5, duration: 0.5 }, 20.0);
      tl.to("#dock", { borderColor: WARN, duration: 0.5 }, 20.0);
      tl.fromTo("#stL", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: io }, 20.6);
      hide("#oldL", 20.95, 0.2);
      pop("#newL", 21.15);

      // 6 - the proof on the credit officer's own screen: four conditions, one known
      hide(["#tiles", "#plus", "#newL"], 23.3, 0.25);
      tl.set("#tfill", { scaleX: 0.1 }, 23.6);
      tl.fromTo("#panel", { opacity: 0, y: ${P6.y + 50}, scale: ${P6.s} }, { opacity: 1, y: ${P6.y}, scale: ${P6.s}, duration: 0.45, ease: inn, immediateRender: false }, 23.75);
      pop("#sl0", 24.8);
      tl.to("#timer", { boxShadow: AMB1, duration: 0.3 }, 24.8);
      tl.fromTo(["#sl1", "#sl2", "#sl3"], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 26.2);
      pulse(".bar", 26.3, 3);
      pulse("#confirm", 26.95, 1);
      tl.fromTo("#ghostW", { width: 0 }, { width: 322, duration: 0.3, ease: io }, 27.5);
      tl.fromTo("#ghost", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 27.5);
      tl.to("#ghostW", { width: 0, duration: 0.3, ease: io }, 28.3);
      tl.to("#ghost", { opacity: 0, duration: 0.3 }, 28.3);

      // 7 - the sting: the Confirm button comes down as a rubber stamp
      tl.to(".slot", { opacity: 0, scale: 0.85, duration: 0.25, ease: out }, 29.3);
      tl.to("#dock", { y: ${DOCK_UP}, duration: 0.45, ease: io }, 29.7);
      // The question holds about 1.5 s before the answer comes down.
      tl.to("#confirm", { y: -34, rotation: -6, scale: 1.06, duration: 0.3, ease: "power2.out" }, 31.0);
      tl.to(["#confirm", "#timer"], { opacity: 0, duration: 0.12 }, 31.32);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 31.3);
      tl.fromTo("#ring", { opacity: 0.55, scale: 1 }, { opacity: 0, scale: 1.22, duration: 0.5, ease: "power1.out", immediateRender: false }, 31.6);
      show("#nominal", 32.4, { y: -16 }, 0.35);

      // 8 - the remedy: the screen repaired, the review measured
      hide("#nominal", 34.1, 0.25);
      tl.to("#stamp", { clipPath: "${rtl ? "inset(-20% 120% -20% -20%)" : "inset(-20% -20% -20% 120%)"}", duration: 0.4, ease: io }, 34.4);
      tl.set("#stamp", { opacity: 0 }, 34.82);
      tl.to("#dock", { y: ${DOCK_FIX}, duration: 0.45, ease: io }, 34.5);
      tl.to("#timer", { boxShadow: AMB0, opacity: 1, duration: 0.3 }, 34.7);
      tl.to("#confirm", { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.3, ease: inn }, 34.75);
      tl.to("#bar1", { x: ${300 * dir}, scaleX: ${500 / 800}, backgroundColor: C, duration: 0.35, ease: io }, 35.2);
      tl.to("#bar2", { x: ${300 * dir}, scaleX: ${(410 / 688).toFixed(4)}, backgroundColor: C, duration: 0.35, ease: io }, 35.7);
      tl.fromTo("#lblR", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 35.75);
      tl.to("#bar3", { x: ${300 * dir}, scaleX: ${(500 / 512).toFixed(4)}, backgroundColor: "rgba(${rgb(v.color)}, 0.3)", duration: 0.35, ease: io }, 36.2);
      tl.to("#b3fill", { opacity: 1, duration: 0.3 }, 36.3);
      tl.fromTo("#lblU", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 36.3);
      tl.set("#ghost", { borderStyle: "solid", borderColor: C, color: INK, backgroundColor: "rgba(${rgb(v.color)}, 0.16)" }, 36.4);
      tl.to("#ghostW", { width: 322, duration: 0.35, ease: io }, 36.4);
      tl.to("#ghost", { opacity: 1, duration: 0.35 }, 36.4);
      show("#mtO", 36.8, { y: 24 }, 0.35);
      tl.fromTo("#mk", { x: ${30 * dir} }, { keyframes: [{ x: ${290 * dir}, duration: 0.55, ease: io }, { x: ${170 * dir}, duration: 0.45, ease: io }] }, 37.0);
      show("#mtR", 37.6, { y: 24 }, 0.35);
      tl.fromTo("#rfill", { scaleX: 0.1 }, { scaleX: 0.62, duration: 0.6, ease: io }, 37.8);
      tl.fromTo("#tfill", { scaleX: 0.1 }, { scaleX: 0.62, backgroundColor: C, duration: 0.6, ease: io, immediateRender: false }, 37.8);
      pop("#wk", 37.7);
      // The row gains its missing word once the meters have settled, and holds about 2.3 s.
      tl.to("#mean", { maxWidth: 420, opacity: 1, duration: 0.35, ease: io }, 39.4);
      ${p.swapFrom ? `tl.set("#hU", { opacity: 0, position: "absolute", left: 0, top: 0 }, 39.45); tl.set("#hL", { opacity: 1, position: "static" }, 39.45);` : ""}
      tl.to("#dock", { x: ${10 * dir}, duration: 0.09, yoyo: true, repeat: 1, ease: "sine.inOut" }, 39.7);
      tl.to("#cbD", { backgroundColor: GOOD, borderColor: GOOD, duration: 0.3 }, 39.75);
      tl.to("#cbD .ck", { stroke: DARK, strokeWidth: 5.5, duration: 0.3 }, 39.75);
      tl.to("#dock", { borderColor: GOOD, duration: 0.3 }, 39.75);

      // 9 - the final frame: built by 43.6 s, then still
      hide(["#panel", "#mtO", "#mtR", "#dock", "#score"], 41.7, 0.25);
      show("#f1", 42.4, { y: 20 }, 0.3);
      show("#f2", 42.7, { y: 16 }, 0.3);
      show("#f3", 43.0, { y: 16 }, 0.3);
      show("#f4", 43.3, { y: 12 }, 0.25);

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
  const four = `${c.slots[0]}: ${c.timeNote} · ${c.slots.slice(1).map((s) => `${s} ${c.qmark}`).join(" · ")}`;
  const meters = `${c.override} · ${c.reviewTime} (${c.weekly})`;
  const cues = [
    [0.0, 0.9, `${c.h1}\n${c.queueCap} · ${c.cardTitle} · ${c.confirm}`],
    [1.0, 4.5, `${c.h1} ${c.h1b}\n${c.queueCap} · ${c.cardTitle} · ${c.confirm}`],
    [4.65, 7.3, `${c.h2}\n${c.pct} ${c.confirmed}`],
    [7.4, 8.9, `${c.h2}\n${c.pct} ${c.confirmed} · ${c.sliver}`],
    [9.05, 11.3, `${c.h3}\n${c.ctrl}`],
    [11.4, 13.9, `${c.h3}\n${c.ctrl}\n${c.tempting}`],
    [14.05, 16.7, `${c.h4}\n${c.chip} · ${c.qmark}`],
    [16.8, 18.9, `${c.h4}\n${c.chip} · ${c.fewEach}`],
    [19.05, 20.9, `${plain(c.h5)}\n${c.oldLabel}`],
    [21.0, 23.5, `${plain(c.h5)}\n${c.newLabel}: ${c.chip} + ${c.fewEach}`],
    [23.65, 26.1, `${c.h6}\n${c.slots[0]}: ${c.timeNote}`],
    [26.2, 27.4, `${c.h6}\n${four}`],
    [27.5, 28.6, `${c.h6}\n${four}\n${c.disagree}`],
    [28.7, 29.5, `${c.h6}\n${four}`],
    [29.65, 31.2, c.h7],
    [31.3, 32.3, `${c.h7}\n${c.stamp}`],
    [32.4, 34.3, `${c.h7}\n${c.stamp} · ${c.nominal}`],
    [34.45, 35.7, c.h8],
    [35.75, 36.7, `${c.h8}\n${c.reasons} · ${c.uncertainty} · ${c.confirm} · ${c.disagree}`],
    [36.8, 37.5, `${c.h8}\n${c.override}`],
    [37.6, 39.3, `${c.h8}\n${meters}`],
    [39.4, 41.9, `${c.h8}\n${meters}\n${c.ctrlFull}`],
    [42.05, 45.9, `${plain(c.h9)}\n${c.pct} ${c.confirmed} + ${c.fewEach} = ${c.notMeaningful}`],
    [46.0, D - 0.2, `${c.rem1} ${c.rem2}\n${c.ask}\n${c.four}`],
  ];
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run
  // sits in a left-to-right isolate (U+2066 ... U+2069), so digits and glosses read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: both headline lines ("A human checks every AI decision." / "For a few seconds each.") over the queue, card at rest.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.6, 9, 14, 19, 23.6, 29.6, 34.4, 42, 46, 50];
