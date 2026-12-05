// Lesson video: AI Product Management 9.1, "Everyone can rent the model. Advantage lives in the layers above it."
// Copy lives in videos/lessons/aipm-9.1.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 49.6;
// Headline beats: [key, start, end]. Beat 1 has no headline (the hook sits under the deck card from
// frame 0); beat 3 is Rania's question in a bubble; h11 is the final frame's rule.
const HEADS = [
  ["h2", 4.3, 8.2], ["h4", 13.7, 16.0], ["h5", 17.8, 25.0], ["h7", 25.2, 33.2],
  ["h9", 33.4, 38.0], ["h10", 39.2, 41.9], ["h11", 41.95, null],
];
const TICK = "✓";
// The stack, fixed from beat 5 to the last frame: 8 bars of 44px with 6px gaps (8 x 44 + 7 x 6 = 394px),
// y = 396 to 790, 700px wide from the start side. Bar 1 is the bottom bar. The end-side column holds
// the brackets, the numerals 6 and 2 and their captions.
const ST = 396, BH = 44, STEP = 50, SX = 72, SW = 700;
const barTop = (k) => ST + (8 - k) * STEP;
const DEEP = [6, 7]; // "very slowly": distribution, trust and licence
// Beat 3: the model bar sits low and centred under four banks before it becomes bar 1.
const B3X = 118, B3Y = 234;

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => String(s).replace(/\[\[|\]\]|\{\{|\}\}|\|\|/g, "");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const SO = rtl ? "100%" : "0", EO = rtl ? "0" : "100%"; // transform origins at the start and end sides
  // Whole words only (never letters). A parenthesised English gloss stays one word.
  // [[..]] is red, {{..}} is green, ||..|| is the accent colour.
  const wds = (s, cls) => (s.match(/\([A-Za-z][^)]*\)\S*|\S+/g) || []).map((t) => `<span class="${cls}${/\d/.test(t) ? " num" : ""}">${L(t)}</span>`).join(" ");
  const mark = (s, base = "w") => s.split(/(\[\[.+?\]\]|\{\{.+?\}\}|\|\|.+?\|\|)/).map((seg) => {
    const k = seg.startsWith("[[") ? " bad" : seg.startsWith("{{") ? " good" : seg.startsWith("||") ? " acc" : "";
    const t = (k ? seg.slice(2, -2) : seg).trim();
    return t ? wds(t, base + k) : "";
  }).filter(Boolean).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${mark(c[k])}</h2>`).join("\n        ");
  const bars = [8, 7, 6, 5, 4, 3, 2, 1].map((k) => {
    const end = k === 1 ? `<span class="cp" id="cp1"><i class="cpb"></i><span>${esc(c.chip1)}</span></span>` : k === 2 ? `<span class="cp" id="cp2"><i class="cpb"></i><span>${esc(c.chip2)}</span></span>` : k === 7 ? `<span class="tt" id="tt"><i class="cpb"></i><span>${esc(c.trust)}</span></span><i id="crack"></i>` : "";
    return `<div class="bar" id="b${k}" style="top:${(8 - k) * STEP}px"><i class="wipe" id="wp${k}"></i><span class="lb" id="lb${k}">${esc(c["l" + k])}<i class="strk" id="sk${k}"></i></span><span class="qs" id="qs${k}">?</span>${end}</div>`;
  }).join("\n          ");
  const slide = (i, inner) => `<div class="sl" id="s${i + 1}" style="${S}:${(i % 2) * 480}px; top:${Math.floor(i / 2) * 309}px">${inner}<i class="stk tk" id="tk${i + 1}">${TICK}</i></div>`;
  const banks = [0, 1, 2, 3].map((i) => { const x = SX + B3X + 87.5 + i * 175; return `<i class="bank" id="bk${i}" style="${S}:${x - 55}px"></i><i class="bl" id="bln${i}" style="${S}:${x - 2}px"></i>`; }).join("");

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #8a909b; --gbg: #17231f; --bbg: #2a1716;
        width: 100%; height: 100%; position: relative; overflow: hidden;
        font-family: ${font}; color: var(--ink);
      }
      #stage { position: absolute; inset: 0; }
      .bg-grid { position: absolute; inset: -60px; background-image: radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px); background-size: 44px 44px; }
      .bg-glow { position: absolute; width: 1200px; height: 1200px; ${rtl ? "left: -520px" : "left: 420px"}; top: -560px; border-radius: 50%; background: radial-gradient(circle, rgba(var(--c-rgb), 0.16) 0%, rgba(var(--c-rgb), 0) 62%); }
      .brand { position: absolute; ${S}: 72px; top: 56px; display: flex; align-items: center; gap: 14px; font-family: "JetBrains Mono", monospace; font-size: 24px; letter-spacing: 0.12em; color: var(--muted); direction: ltr; }
      .brand-dot { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; }
      .tag { position: absolute; ${S}: 72px; top: 98px; padding: ${rtl ? "4px 18px 8px" : "8px 18px"}; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; line-height: 1.2; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${SO} 50%; display: block; }
      .w, .bw { display: inline-block; opacity: 0; }
      .num, .acc { color: var(--c); } .bad { color: var(--bad); } .good { color: var(--good); }
      .head { position: absolute; left: 72px; right: 72px; top: ${rtl ? 168 : 180}px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.38 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h11 { font-size: 58px; ${rtl ? "" : "top: 176px;"} }
      .head bdi { font-family: "Inter", sans-serif; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      /* 1 - the deck card: 23 use cases, board in 6 weeks, and the hook */
      #big { position: absolute; left: 120px; top: 250px; width: 840px; height: 525px; }
      .sheet { position: absolute; inset: 0; border-radius: 28px; border: 4px solid var(--line); background: #171a1f; display: block; }
      #card { position: absolute; inset: 0; border-radius: 28px; border: 4px solid #3a404a; background: var(--panel); box-shadow: 0 24px 60px rgba(0,0,0,0.45); }
      #cap { position: absolute; ${S}: 44px; top: -30px; padding: ${rtl ? "2px 24px 10px" : "8px 24px"}; border-radius: 999px; border: 3px solid var(--c); background: #131519; color: var(--c); font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #cap bdi { font-family: "Inter", sans-serif; font-weight: 800; }
      #n23 { position: absolute; left: 0; right: 0; top: 50px; text-align: center; font-family: "Inter", sans-serif; font-size: 290px; line-height: 1; font-weight: 800; letter-spacing: -0.04em; color: var(--c); }
      #unit { position: absolute; left: 0; right: 0; top: ${rtl ? 400 : 414}px; text-align: center; font-size: ${rtl ? 50 : 56}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #hook { position: absolute; left: 72px; right: 72px; top: ${rtl ? 850 : 860}px; font-size: ${rtl ? 104 : 86}px; line-height: ${rtl ? 1.3 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      /* 2-4 - the four slides */
      #deck { position: absolute; left: 72px; top: 440px; width: 936px; height: 594px; transform-origin: ${SO} 0; }
      .sl { position: absolute; width: 456px; height: 285px; border-radius: 22px; border: 3px solid #3a404a; background: var(--panel); opacity: 0; }
      .stk { position: absolute; ${E}: -16px; top: -16px; width: 62px; height: 62px; border-radius: 50%; background: var(--good); color: #131519; font-size: 40px; line-height: 62px; text-align: center; opacity: 0; }
      #sN { position: absolute; left: 0; right: 0; top: 64px; text-align: center; font-family: "Inter", sans-serif; font-size: 158px; line-height: 1; font-weight: 800; letter-spacing: -0.04em; color: var(--c); }
      #sGrid { position: absolute; inset: 44px 50px; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 22px; }
      #sGrid i { display: block; border-radius: 14px; background: #3a404a; }
      #sQ { position: absolute; inset: 48px 30px 48px 30px; padding-inline-start: 22px; border-inline-start: 8px solid var(--c); display: flex; align-items: center; font-size: ${rtl ? 40 : 42}px; line-height: ${rtl ? 1.5 : 1.25}; font-weight: 600; text-wrap: balance; }
      #sQ bdi { font-family: "Inter", sans-serif; }
      #sAmt { position: absolute; left: 70px; right: 70px; top: 82px; height: 120px; border-radius: 16px; border: 4px solid #5a606b; }
      #sAmt i { position: absolute; ${S}: 26px; top: 34px; width: 190px; height: 44px; border-radius: 10px; background: #5a606b; display: block; }
      #stamp1 { left: 0; right: 0; top: 772px; display: flex; justify-content: center; z-index: 6; }
      .stp { display: inline-block; border-radius: 22px; border: 8px solid var(--bad); background: rgba(19,21,25,0.92); color: var(--bad); font-weight: 800; white-space: nowrap; }
      #stamp1 .stp { padding: ${rtl ? "4px 44px 20px" : "14px 44px"}; font-size: ${rtl ? 92 : 100}px; line-height: 1.2; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      /* 3 - Rania's question, and every bank on the same model */
      #who { ${S}: 334px; top: ${rtl ? 232 : 244}px; font-size: ${rtl ? 44 : 44}px; line-height: 1.3; font-weight: 600; color: var(--c); white-space: nowrap; }
      #bub { left: 72px; right: 72px; top: 336px; padding: ${rtl ? "14px 36px 28px" : "26px 36px 30px"}; border-radius: 36px; border-end-start-radius: 6px; background: var(--panel); border: 4px solid var(--c); font-size: ${rtl ? 56 : 56}px; line-height: ${rtl ? 1.45 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; transform-origin: ${SO} 100%; }
      #qchip { ${E}: 72px; top: 92px; width: 62px; height: 62px; border-radius: 50%; border: 4px solid var(--c); color: var(--c); font-family: "Inter", sans-serif; font-size: 40px; line-height: 54px; font-weight: 800; text-align: center; }
      .bank { position: absolute; top: 826px; width: 110px; height: 70px; border: 4px solid var(--grey); border-top: 0; display: block; opacity: 0; }
      .bank::before { content: ""; position: absolute; left: -18px; right: -18px; top: -8px; height: 8px; border-radius: 4px; background: var(--grey); }
      .bl { position: absolute; top: 896px; width: 4px; height: ${ST + 7 * STEP + B3Y - 896}px; background: var(--grey); display: block; opacity: 0; transform-origin: 50% 0; }
      /* 5 to the end - the stack */
      #stack { position: absolute; ${S}: ${SX}px; top: ${ST}px; width: ${SW}px; height: ${8 * STEP - 6}px; }
      .bar { position: absolute; left: 0; right: 0; height: ${BH}px; border-radius: 11px; border: 2px solid #3a404a; background: #262a32; overflow: hidden; opacity: 0; }
      #b1 { border-color: var(--c); background: rgba(var(--c-rgb), 0.42); }
      .wipe { position: absolute; inset: 0; background: #30343c; transform-origin: ${SO} 50%; transform: scaleX(0); display: block; }
      .lb { position: absolute; ${S}: 14px; top: 0; height: ${BH - 4}px; font-size: ${rtl ? 31 : 30}px; line-height: ${rtl ? BH - 12 : BH - 5}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .strk { position: absolute; left: -5px; right: -5px; top: ${rtl ? 23 : 20}px; height: 3px; border-radius: 2px; background: var(--grey); transform-origin: ${SO} 50%; transform: scaleX(0); display: block; }
      .qs { position: absolute; ${E}: 5px; top: 3px; width: 38px; height: 34px; border-radius: 8px; background: #3a404a; color: var(--muted); font-family: "Inter", sans-serif; font-size: 30px; line-height: 34px; font-weight: 800; text-align: center; opacity: 0; }
      .cp, .tt { position: absolute; ${E}: 5px; top: ${rtl ? -4 : 3}px; height: ${rtl ? 48 : 34}px; padding: 0 12px; border-radius: 8px; font-size: ${rtl ? 31 : 30}px; line-height: ${rtl ? 40 : 33}px; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; opacity: 0; transform-origin: ${EO} 50%; }
      .cpb { position: absolute; inset: ${rtl ? "7px 0" : "0"}; border-radius: 8px; display: block; }
      .cp > span, .tt > span { position: relative; }
      .cp { color: var(--bad); } .cp .cpb { background: var(--bbg); border: 2px solid var(--bad); }
      .tt { color: #131519; } .tt .cpb { background: var(--bad); }
      #crack { position: absolute; ${S}: 300px; top: -14px; width: 3px; height: 70px; background: #131519; transform: rotate(${rtl ? -38 : 38}deg); display: block; opacity: 0; }
      .br { ${S}: ${SX + SW + 10}px; width: 16px; border: 5px solid; border-${S}: 0; border-start-end-radius: 12px; border-end-end-radius: 12px; display: block; }
      #brR { top: ${barTop(2)}px; height: ${STEP + BH}px; border-color: var(--bad); transform-origin: 50% 100%; }
      #brG { top: ${ST}px; height: ${5 * STEP + BH}px; border-color: var(--good); transform-origin: 50% 100%; }
      .bn { ${S}: ${SX + SW + 36}px; width: 68px; text-align: center; font-family: "Inter", sans-serif; font-size: 104px; line-height: ${STEP + BH}px; font-weight: 800; letter-spacing: -0.03em; }
      #n2 { top: ${barTop(2)}px; color: var(--bad); z-index: 7; } #n6 { top: ${ST - 2}px; color: var(--good); }
      .bc { font-size: ${rtl ? 31 : 30}px; line-height: ${rtl ? 1.4 : 1.22}; font-weight: 600; }
      .bc bdi { font-family: "Inter", sans-serif; font-weight: 800; }
      #capG { ${S}: ${SX + SW + 36}px; top: ${ST + 108}px; width: 200px; color: var(--good); }
      #capR { ${S}: ${SX + SW + 10}px; top: ${rtl ? 794 : 800}px; width: 226px; color: var(--bad); }
      #badge { ${S}: ${SX + SW + 22}px; top: ${ST}px; width: 214px; display: flex; flex-direction: column; align-items: flex-start; }
      #badge .ba { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #badge .bN { font-family: "Inter", sans-serif; font-size: 150px; line-height: 1.05; font-weight: 800; color: var(--c); }
      #badge .bb { font-size: ${rtl ? 44 : 44}px; line-height: 1.2; font-weight: 800; }
      /* 5-6 - the guess box in the lower zone */
      #gbox { left: 400px; top: 870px; width: 280px; height: 280px; border-radius: 36px; border: 6px dashed #5a606b; }
      #gq { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-family: "Inter", sans-serif; font-size: 190px; line-height: 268px; font-weight: 800; color: var(--muted); }
      /* 6-9 - the rival's copy, in the lower zone */
      #rival { position: absolute; ${S}: ${SX}px; top: 846px; width: ${SW}px; height: 270px; opacity: 0; }
      #rm { position: absolute; ${S}: 0; top: 0; display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #rm i { display: block; width: 18px; height: 18px; border-radius: 5px; background: var(--grey); ${rtl ? "margin-top: 10px;" : ""} }
      #rSlot { position: absolute; left: 0; right: 0; top: 78px; height: 56px; border-radius: 12px; border: 4px dashed #5a606b; transform-origin: 50% 100%; opacity: 0; display: block; }
      .rb { position: absolute; left: 0; right: 0; height: 56px; border-radius: 12px; border: 4px solid var(--grey); display: block; }
      #rb2 { top: 144px; } #rb1 { top: 210px; }
      #stamp2 { left: 0; right: 0; top: 986px; display: flex; justify-content: center; z-index: 6; }
      #stamp2 .stp { border-width: 6px; padding: ${rtl ? "2px 30px 14px" : "10px 30px"}; font-size: ${rtl ? 58 : 58}px; line-height: 1.25; }
      #vdot { ${S}: ${SX + SW + 10 + 16 - 2.5 - 13}px; top: ${ST - 13}px; width: 26px; height: 26px; border-radius: 50%; background: var(--ink); border: 4px solid #131519; display: block; z-index: 5; }
      /* 10 - a benefit, and the missing barrier */
      #qc { left: 300px; top: 820px; width: 480px; height: 132px; border-radius: 22px; border: 3px solid #5a606b; background: var(--panel); display: flex; align-items: center; justify-content: center; text-align: center; padding: ${rtl ? "0 20px 10px" : "0 20px"}; font-size: ${rtl ? 46 : 40}px; line-height: 1.25; font-weight: 600; text-wrap: balance; z-index: 3; }
      .slot { top: 968px; width: 456px; height: 190px; border-radius: 26px; }
      #sl1 { ${S}: 72px; border: 5px solid #5a606b; } #sl2 { ${S}: 552px; border: 5px dashed var(--bad); background: var(--bbg); }
      #sq { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-family: "Inter", sans-serif; font-size: 120px; line-height: 180px; font-weight: 800; color: var(--bad); }
      #ctk { ${S}: ${72 + 456 - 46}px; top: ${968 - 22}px; width: 68px; height: 68px; border-radius: 50%; background: var(--good); z-index: 4; display: block; }
      #ctk i { position: absolute; left: 24px; top: 11px; width: 20px; height: 36px; border: solid #131519; border-width: 0 7px 7px 0; transform: rotate(45deg); display: block; }
      /* 11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 798 : 800}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 7 : 10}px; }
      #final > * { opacity: 0; }
      #f3 { align-self: flex-start; width: ${SW}px; padding: ${rtl ? "0 20px 8px" : "6px 20px 8px"}; border-radius: 18px; border: 2px solid var(--line); border-inline-start: 10px solid var(--c); background: var(--panel); display: flex; flex-direction: column; gap: 0; }
      .remedy { font-size: ${rtl ? 32 : 32}px; line-height: 1.25; font-weight: 800; color: var(--c); }
      .ri { font-size: ${rtl ? 31 : 30}px; line-height: ${rtl ? 1.32 : 1.25}; font-weight: 600; white-space: nowrap; }
      #f3 bdi { font-family: "Inter", sans-serif; }
      .ask { text-align: center; padding: ${rtl ? "2px 24px 10px" : "8px 24px 10px"}; border-radius: 18px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.14); color: var(--ink); font-size: ${rtl ? 40 : 38}px; line-height: ${rtl ? 1.35 : 1.16}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 0 : 3}px; padding-top: ${rtl ? 4 : 8}px; border-top: 2px solid var(--line); }
      .chip { padding: ${rtl ? "1px 24px 4px" : "3px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .free { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; line-height: 1.2; white-space: nowrap; padding: 5px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div class="abs" id="qchip">?</div>

        ${heads}

        <div id="big">
          <i class="sheet" id="sh3"></i><i class="sheet" id="sh2"></i><i class="sheet" id="sh1"></i>
          <div id="card">
            <div id="cap">${L(c.cap)}</div>
            <div id="n23"><bdi dir="ltr">${esc(c.n)}</bdi></div>
            <div id="unit">${esc(c.unit)}</div>
          </div>
        </div>
        <div id="hook">${esc(c.hook)}</div>

        <div id="deck">
          ${slide(0, `<div id="sN"><bdi dir="ltr">${esc(c.n)}</bdi></div>`)}
          ${slide(1, `<div id="sGrid">${"<i></i>".repeat(6)}</div>`)}
          ${slide(2, `<div id="sQ"><span>${L(c.quote)}</span></div>`)}
          ${slide(3, `<div id="sAmt"><i></i></div>`)}
        </div>
        <div class="abs" id="stamp1"><span class="stp" id="st1">${esc(c.stamp1)}</span></div>

        <div class="abs" id="who">${esc(c.who)}</div>
        <div class="abs" id="bub">${mark(c.q, "bw")}</div>
        ${banks}

        <div id="stack">
          ${bars}
        </div>
        <i class="abs br" id="brG"></i>
        <i class="abs br" id="brR"></i>
        <div class="abs bn" id="n6"><bdi dir="ltr">${esc(c.six)}</bdi></div>
        <div class="abs bn" id="n2"><bdi dir="ltr">${esc(c.ans)}</bdi></div>
        <div class="abs bc" id="capG">${L(c.capG)}</div>
        <div class="abs bc" id="capR">${L(c.capR)}</div>
        <div class="abs" id="badge"><span class="ba">${esc(c.badgeA)}</span><bdi dir="ltr" class="bN">${esc(c.badgeN)}</bdi><span class="bb">${esc(c.badgeB)}</span></div>
        <i class="abs" id="vdot"></i>

        <div class="abs" id="gbox"><div id="gq">?</div></div>

        <div id="rival">
          <div id="rm"><i></i><span>${esc(c.rival)}</span></div>
          <i id="rSlot"></i><i class="rb" id="rb2"></i><i class="rb" id="rb1"></i>
        </div>
        <div class="abs" id="stamp2"><span class="stp" id="st2">${esc(c.stamp2)}</span></div>

        <div class="abs" id="qc"><span>${esc(c.claim)}</span></div>
        <div class="abs slot" id="sl1"></div>
        <div class="abs slot" id="sl2"><div id="sq">?</div></div>
        <i class="abs" id="ctk"><i></i></i>

        <div id="final">
          <div id="f3">
            <div class="remedy">${L(c.remedy)}</div>
            <div class="ri">${L(c.r1)}</div>
            <div class="ri">${L(c.r2)}</div>
          </div>
          <div class="ask" id="f4">${esc(c.ask)}</div>
          <div class="meta" id="f5">
            <span class="chip">${L(c.course)}</span>
            <span class="free">${esc(c.free)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", GREY = "#8a909b", INK = "#ece9e3";
      const G_BG = "#1f4f3e", G_BD = "#6cc4a0", D_BG = "#2f8163", D_BD = "#a5ecd0", X_BG = "#30343c", X_BD = "#5a606b";
      const DEEP = ${JSON.stringify(DEEP)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pulse = (sel, t, s = 1.8) => tl.fromTo(sel, { scale: 1 }, { scale: s, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      // The background drifts until the final frame is built (43.0 s), then only the rail moves.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: 43.0, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: 43.0, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the deck card, 23 use cases, the board in 6 weeks and the red line, all there at frame 0
      [1, 2, 3].forEach((i) => tl.fromTo("#sh" + i, { x: 0, y: 0 }, { x: DIR * 14 * i, y: -14 * i, duration: 0.4, ease: inn }, 0));
      pulse("#n23", 0.5, 1.06);
      tl.fromTo("#hook", { scale: 1 }, { scale: 1.05, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut", transformOrigin: "${SO} 50%" }, 1.6);
      tl.to("#big", { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.6);
      tl.set("#big", { x: 0 }, 1.92);
      hide("#hook", 3.9, 0.25);
      // 2 - the deck fans out into four slides, each ticked: it looks finished
      hide(["#cap", "#unit", ".sheet"], 4.2, 0.2);
      tl.to("#big", { x: DIR * -240, y: 70, scale: ${(456 / 840).toFixed(4)}, duration: 0.4, ease: "power2.inOut" }, 4.2);
      tl.to("#n23", { y: 22, duration: 0.4, ease: "power2.inOut" }, 4.2);
      tl.set("#s1", { opacity: 1 }, 4.6);
      tl.set("#big", { opacity: 0 }, 4.62);
      [2, 3, 4].forEach((i) => tl.fromTo("#s" + i, { opacity: 0, x: DIR * -200, y: -40, scale: 0.7 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.4, ease: inn }, 4.6 + (i - 1) * 0.4));
      [1, 2, 3, 4].forEach((i) => tl.fromTo("#tk" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 4.9 + (i - 1) * 0.4));
      // 3 - Rania's question; every bank sits on the same model bar
      tl.to("#deck", { scale: 0.25, y: -272, duration: 0.45, ease: "power2.inOut" }, 8.2);
      hide("#sQ", 8.2, 0.2);
      show("#who", 8.5, { x: DIR * -20, y: 0 }, 0.3);
      tl.fromTo("#bub", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.4)" }, 8.6);
      tl.fromTo("#bub .bw", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: ${(1.95 / 13).toFixed(3)} }, 8.8);
      tl.fromTo("#b1", { opacity: 0, x: DIR * ${B3X + 500}, y: ${B3Y} }, { opacity: 1, x: DIR * ${B3X}, y: ${B3Y}, duration: 0.45, ease: inn }, 10.0);
      [0, 1, 2, 3].forEach((i) => {
        tl.fromTo("#bk" + i, { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 10.4 + i * 0.4);
        tl.fromTo("#bln" + i, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: "none" }, 10.55 + i * 0.4);
      });
      pulse("#b1", 12.2, 1.04);
      // 4 - the deck has no answer: ticks flip to question marks, and the stamp lands
      hide("#who", 13.4, 0.2);
      tl.to("#bub", { opacity: 0, scale: 0.12, x: DIR * 420, y: -470, duration: 0.3, ease: out }, 13.4);
      tl.fromTo("#qchip", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 13.65);
      hide([".bank", ".bl"], 13.4, 0.25);
      tl.to("#b1", { opacity: 0.4, duration: 0.3 }, 13.4);
      tl.to("#deck", { scale: 0.8, x: DIR * 93.6, y: 0, duration: 0.35, ease: "power2.out" }, 13.4);
      tl.to("#sQ", { opacity: 1, duration: 0.2 }, 13.6);
      [1, 2, 3, 4].forEach((i) => {
        const t = 13.8 + (i - 1) * 0.15;
        tl.to("#tk" + i, { scaleX: 0, duration: 0.1, ease: "power1.in" }, t);
        tl.set("#tk" + i, { textContent: "?", backgroundColor: GREY }, t + 0.1);
        tl.to("#tk" + i, { scaleX: 1, duration: 0.18, ease: "back.out(2)" }, t + 0.11);
        tl.to("#s" + i, { borderColor: "#30343c", duration: 0.25 }, t);
      });
      tl.to(["#sN", "#sQ"], { color: GREY, duration: 0.3 }, 13.9);
      tl.to("#sQ", { borderColor: GREY, duration: 0.3 }, 13.9);
      tl.to(["#sN", "#sGrid", "#sAmt"], { opacity: 0.45, duration: 0.3 }, 14.3);
      tl.to("#sQ", { opacity: 0, duration: 0.15 }, 14.5);
      tl.fromTo("#stamp1", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 14.6);
      tl.fromTo("#st1", { scale: 1.15, rotation: DIR * -7 }, { scale: 1, rotation: DIR * -7, duration: 0.25, ease: "back.out(2)" }, 14.6);
      hide("#h4", 15.72, 0.22);
      // 5 - the stack: the model bar becomes the bottom layer, seven blank bars rise above it. Guess.
      tl.to("#deck", { y: 240, opacity: 0, duration: 0.35, ease: out }, 16.0);
      tl.to("#stamp1", { y: 240, opacity: 0, duration: 0.35, ease: out }, 16.0);
      hide("#qchip", 16.0, 0.3);
      tl.to("#b1", { opacity: 1, x: 0, y: 0, duration: 0.4, ease: "power2.inOut" }, 16.0);
      for (let k = 2; k <= 8; k++) tl.fromTo("#b" + k, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 16.4 + (k - 2) * 0.15);
      for (let k = 1; k <= 8; k++) tl.fromTo("#qs" + k, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)" }, 16.55 + (k - 1) * 0.15);
      show("#badge", 17.0, { x: DIR * 30, y: 0 }, 0.35);
      tl.fromTo("#gbox", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, 18.2);
      [18.8, 19.8].forEach((t0) => { for (let k = 8; k >= 1; k--) pulse("#qs" + k, t0 + (8 - k) * 0.09, 1.3); });
      pulse("#gq", 19.4, 1.12); pulse("#gq", 20.3, 1.12);
      // 6 - the answer: the bottom two. Their chips land, their colour drains, a strike runs through each label.
      for (let k = 3; k <= 8; k++) hide("#qs" + k, 21.0, 0.3);
      tl.to(["#lb1", "#lb2"], { opacity: 1, duration: 0.3 }, 21.0);
      [[1, 21.6], [2, 22.4]].forEach(([k, t]) => {
        tl.to("#qs" + k, { scaleX: 0, opacity: 0, duration: 0.12, ease: "power1.in" }, t);
        tl.fromTo("#cp" + k, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: "back.out(1.8)" }, t + 0.12);
        tl.fromTo("#wp" + k, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power1.inOut" }, t + 0.1);
        tl.to("#b" + k, { borderColor: X_BD, duration: 0.5 }, t + 0.1);
        tl.to("#lb" + k, { color: GREY, duration: 0.5 }, t + 0.1);
        tl.fromTo("#sk" + k, { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power1.inOut" }, t + 0.2);
      });
      tl.fromTo("#brR", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 23.0);
      tl.to("#gq", { opacity: 0, scale: 0.5, duration: 0.12 }, 23.0);
      tl.to("#gbox", { borderColor: BAD, duration: 0.15 }, 23.0);
      tl.fromTo("#n2", { opacity: 0, x: DIR * -300, y: 260, scale: 0.8 }, { opacity: 1, x: DIR * -300, y: 260, scale: 2.3, duration: 0.3, ease: "back.out(2.2)" }, 23.05);
      hide("#gbox", 23.5, 0.2);
      tl.to("#n2", { x: 0, y: 0, scale: 1, duration: 0.45, ease: "power2.inOut" }, 23.5);
      tl.fromTo("#rival", { opacity: 0, x: DIR * 900 }, { opacity: 1, x: 0, duration: 0.5, ease: inn }, 23.8);
      // 7 - the six above: labels from bar 3 upward, each turning green; the rival's next bar stalls
      hide("#badge", 25.0, 0.25);
      for (let k = 3; k <= 8; k++) {
        const t = 25.6 + (k - 3) * 0.35, deep = DEEP.includes(k);
        tl.to("#lb" + k, { opacity: 1, duration: 0.3 }, t);
        tl.to("#b" + k, { backgroundColor: deep ? D_BG : G_BG, borderColor: deep ? D_BD : G_BD, duration: 0.3 }, t);
      }
      tl.fromTo("#rSlot", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 28.0);
      tl.to("#rSlot", { x: 5, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut" }, 28.3);
      tl.set("#rSlot", { x: 0 }, 28.7);
      tl.fromTo("#brG", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.4, ease: inn }, 28.8);
      tl.fromTo("#n6", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)" }, 29.0);
      // 8 - the trust sting: slow to build, lost in a day
      tl.fromTo("#b7", { scale: 1 }, { scale: 1.03, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 31.4);
      tl.fromTo("#tt", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "back.out(1.6)" }, 31.6);
      tl.to("#b7", { x: 4, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut" }, 31.65);
      tl.set("#b7", { x: 0 }, 31.97);
      tl.fromTo("#crack", { opacity: 0 }, { opacity: 1, duration: 0.1 }, 31.7);
      tl.to("#crack", { opacity: 0, duration: 0.2 }, 32.2);
      // 9 - the wrapper: nearly all the value in the bottom two, and the rival's copy fills in
      for (let k = 3; k <= 8; k++) {
        tl.set("#b" + k, { borderStyle: "dashed" }, 33.4);
        tl.to("#b" + k, { backgroundColor: "rgba(38,42,50,0)", borderColor: X_BD, duration: 0.6 }, 33.4);
        tl.to("#lb" + k, { opacity: 0.3, duration: 0.6 }, 33.4);
      }
      hide("#rSlot", 33.6, 0.3);
      tl.fromTo("#n2", { scale: 1 }, { scale: 1.15, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 34.0);
      tl.fromTo("#vdot", { opacity: 0, y: 0 }, { opacity: 1, y: 0, duration: 0.15 }, 34.0);
      tl.to("#vdot", { y: ${barTop(2) + (STEP + BH) / 2 - ST}, duration: 0.6, ease: "bounce.out" }, 34.1);
      tl.to(".rb", { backgroundColor: X_BG, borderColor: GREY, duration: 0.5 }, 35.0);
      tl.fromTo("#stamp2", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 35.6);
      tl.fromTo("#st2", { scale: 1.15, rotation: DIR * -5 }, { scale: 1, rotation: DIR * -5, duration: 0.25, ease: "back.out(2)" }, 35.6);
      for (let k = 3; k <= 8; k++) {
        const deep = DEEP.includes(k);
        tl.set("#b" + k, { borderStyle: "solid" }, 37.6);
        tl.to("#b" + k, { backgroundColor: deep ? D_BG : G_BG, borderColor: deep ? D_BD : G_BD, duration: 0.35 }, 37.6);
        tl.to("#lb" + k, { opacity: 1, duration: 0.35 }, 37.6);
      }
      hide(["#rival", "#stamp2", "#vdot"], 37.6, 0.35);
      // 10 - the sting: a claim that is a benefit, and an empty slot for the barrier
      show("#qc", 38.2, { y: 30 }, 0.35);
      show(["#sl1", "#sl2"], 38.5, { y: 24 }, 0.3);
      tl.to("#qc", { x: DIR * -240, y: 177, scale: 0.92, duration: 0.4, ease: "power2.inOut" }, 39.0);
      tl.to("#qc", { borderColor: "rgba(108,196,160,0)", backgroundColor: "rgba(27,30,36,0)", duration: 0.3 }, 39.2);
      tl.to("#sl1", { borderColor: GOOD, backgroundColor: "#17231f", duration: 0.3 }, 39.3);
      tl.fromTo("#ctk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 39.4);
      [39.6, 40.4, 41.0].forEach((t) => pulse("#sq", t, 1.15));
      hide(["#qc", "#sl1", "#sl2", "#ctk"], 41.7, 0.25);
      // 11 - the final frame: the stack has not moved; built by 43.0 s, then still
      show(["#capG", "#capR"], 42.2, { y: 10 }, 0.3);
      show("#f3", 42.3, { y: 20 }, 0.3);
      show("#f4", 42.5, { y: 20 }, 0.3);
      show("#f5", 42.7, { y: 14 }, 0.25);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = Object.fromEntries(Object.entries(v[lang]).map(([k, s]) => [k, plain(s)]));
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (x, w = 2) => String(x).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const badge = `${c.badgeA} ${c.badgeN} ${c.badgeB}`;
  const upper = [8, 7, 6, 5, 4, 3].map((k) => c["l" + k]).join(" · ");
  const cues = [
    [0.1, 4.1, `${c.cap}\n${c.n} ${c.unit}\n${c.hook}`],
    [4.35, 8.1, `${c.h2}\n${c.n} · ${c.quote} ${TICK}`],
    [8.6, 13.3, `${c.who}\n${c.q}`],
    [13.75, 15.9, `${c.h4}\n${c.stamp1}`],
    [16.6, 17.8, badge],
    [17.85, 20.9, `${c.h5}\n${badge}`],
    [21.0, 24.9, `${c.h5} ${c.ans}\n${c.l1}: ${c.chip1}\n${c.l2}: ${c.chip2}\n${c.rival}`],
    [25.25, 31.5, `${c.h7}\n${upper}\n${c.six}`],
    [31.6, 33.1, `${c.l7}: ${c.trust}`],
    [33.45, 37.9, `${c.h9}\n${c.rival}: ${c.stamp2}`],
    [38.2, 39.15, c.claim],
    [39.25, 41.6, `${c.h10}\n${c.claim}`],
    [42.0, 42.95, c.h11],
    [43.0, D - 0.2, `${c.h11}\n${c.capG}\n${c.capR}\n${c.remedy} ${c.r1} ${c.r2}\n${c.ask}`],
  ];
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run
  // sits in a left-to-right isolate (U+2066 ... U+2069), so digits and glosses read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the deck card with 23 use cases, "Board in 6 weeks" and the red hook line under it.
export const coverAt = 2.8;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.2, 8.2, 13.4, 16.0, 20.8, 25.0, 31.4, 33.2, 38.0, 41.7, D];
