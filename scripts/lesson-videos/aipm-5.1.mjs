// Lesson video: AI Product Management 5.1, "It matches a real document. Still a bad output."
// Copy and figures live in videos/lessons/aipm-5.1.json.
//
// Beats (seconds, silent cut):
//   1   0.0- 3.4  the hook: an example draft line with a green tick, stamped BAD
//   2   3.4- 7.8  the guess: the spec's only word is "accurate"; pass or fail?
//   3   7.8-11.6  against the management accounts it matches
//   4  11.6-15.8  against the audited accounts it does not; the verdict chip splits
//   5  15.8-19.2  the proof in one line: 15.1 - 14.2 = 0.9
//   6  19.2-23.4  Dana's question: accurate against what?
//   7  23.4-28.8  one behaviour example decides: bad, no source, a silent choice
//   8  28.8-34.0  the good version: both figures, each source, a flag
//   9  34.0-38.0  the widening: for AI features, the spec is the test
//  10  38.0-48.0  the final frame, built by 40.0 and then still
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 48;
const BUILT = 40.0; // the final frame is complete and the rail is full
// Headline beats: [key, start, end]. The hook (beat 1), Dana's bubble (6), the quote (9) and the
// final rule (h10) are their own elements. h5 enters in three parts.
const HEADS = [["h2", 3.4, 7.8], ["h3", 7.8, 11.6], ["h4", 11.6, 15.8], ["h5", 15.8, 19.2], ["h7", 23.4, 28.8], ["h8", 28.8, 34]];

// Whole words. [words] is an underlined group, ^word is green (pass), ~word is red (fail).
const word = (w, cls) => {
  const m = w.match(/^([\^~]?)(.*)$/);
  const k = m[1] === "^" ? " ok" : m[1] === "~" ? " no" : "";
  return `<span class="${cls}${k}">${esc(m[2])}</span>`;
};
const rich = (s, cls) => s.split(/(\[[^\]]*\])/).filter((p) => p.trim()).map((p) => {
  const ws = p.replace(/[\[\]]/g, "").trim().split(/\s+/).map((w) => word(w, cls)).join(" ");
  return p[0] === "[" ? `<span class="ulg">${ws}<i class="uline"></i></span>` : ws;
}).join(" ");
const plain = (s) => s.replace(/[\[\]^~]/g, "");
// An amount: the number is one left-to-right unit; the unit words sit around it.
const moneyH = (c, rtl, n, tag = "bdi") => `${c.unitPre ? esc(c.unitPre) + " " : ""}<${tag} dir="ltr">${n}</${tag}>${rtl ? " " : ""}${esc(c.unitPost)}`;
const moneyT = (c, lang, n) => `${c.unitPre ? c.unitPre + " " : ""}${n}${lang === "ar" ? " " : ""}${c.unitPost}`;

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", f = v.figs;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const X = (x) => (rtl ? W - x : x); // mirror a horizontal position
  const path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${k === "h5" ? c.h5.map((p, i) => `<span class="p${i}">${words(p, "w")}</span>`).join(" ") : words(c[k], "w")}</h2>`).join("\n        ");

  // Scene geometry. The draft figure sits after the label, so its centre differs by language.
  const FX = rtl ? 740 : 560;                      // centre of the draft figure
  const AX = X(300), BX = X(780);                  // document centres: A at the start side
  const CY0 = 772, CY1 = 925, K = 0.62;            // connectors: card bottom to document top
  const mAx = Math.round(FX + (AX - FX) * K), mBx = Math.round(FX + (BX - FX) * K), mY = Math.round(CY0 + (CY1 - CY0) * K);
  const beside = (mx, side, gap = 38) => (side === "left" ? `right: ${W - mx + gap}px` : `left: ${mx + gap}px`);
  const outA = rtl ? "right" : "left", outB = rtl ? "left" : "right"; // the outer side of each mark
  // Good version: each source chip to its own document, round the end edge of the card.
  const GY1 = 528, GY2 = 608, ROW = 1100;
  const g1 = path([[X(982), GY1], [X(1042), GY1], [X(1042), ROW], [X(1012), ROW]]);
  const g2 = path([[X(982), GY2], [X(1024), GY2], [X(1024), 806], [X(300), 806], [X(300), CY1]]);
  // Final picture (inside a 936-wide box).
  const FW = 936, Xf = (x) => (rtl ? FW - x : x);
  const FFX = rtl ? 698 : 408, fAx = Xf(228), fBx = Xf(708), FY0 = 170, FY1 = 246, FK = 0.52;
  const fmAx = Math.round(FFX + (fAx - FFX) * FK), fmBx = Math.round(FFX + (fBx - FFX) * FK), fmY = Math.round(FY0 + (FY1 - FY0) * FK);
  const besideF = (mx, side, gap = 34) => (side === "left" ? `right: ${FW - mx + gap}px` : `left: ${mx + gap}px`);

  const tab = (gloss) => `${esc(c.tabTerm)}${gloss && c.tabGloss ? ` <bdi dir="ltr">(${esc(c.tabGloss)})</bdi>` : ""} · ${iso(c.tabCount)}`;
  const doc = (id, name, n) => `<div class="doc" id="${id}">
            <i class="fold"></i>
            <div class="dh">${esc(name)}</div>
            <div class="rules"><i class="sk" style="width:82%"></i><i class="sk" style="width:58%"></i></div>
            <div class="drow"><span class="dl">${esc(c.rev)}</span><b class="dfw"><span class="df" id="${id}fig">${moneyH(c, rtl, n)}</span></b></div>
          </div>`;
  const gline = (id, n, src) => `<div class="gl" id="${id}"><span class="gt">${esc(c.rev)}: ${moneyH(c, rtl, n, "b")}</span><span class="src">${esc(src)}</span></div>`;
  const draftLine = (figId) => `<span class="lb">${esc(c.rev)}:</span>${c.unitPre ? `<span class="un">${esc(c.unitPre)}</span>` : ""}<span class="fgw"><b class="fg"${figId ? ` id="${figId}"` : ""}><bdi dir="ltr">${f.mgmt}</bdi></b>${rtl ? "" : `<span class="un">${esc(c.unitPost)}</span>`}</span>${rtl ? `<span class="un">${esc(c.unitPost)}</span>` : ""}`;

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
      .num { color: inherit; } .num bdi { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .sk { display: block; height: 10px; border-radius: 999px; background: #3a3f48; }
      svg { display: block; overflow: visible; }
      .ok { color: var(--good); } .no { color: var(--bad); }
      .ulg { position: relative; display: inline-block; white-space: nowrap; }
      .uline { position: absolute; left: 0; right: 0; bottom: ${rtl ? 2 : -4}px; height: 6px; border-radius: 3px; background: var(--c); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .tick { position: relative; display: inline-block; width: 1em; height: 1em; border-radius: 50%; background: var(--good); flex: none; }
      .tick::after { content: ""; position: absolute; left: 0.37em; top: 0.17em; width: 0.24em; height: 0.5em; border: solid #131519; border-width: 0 0.13em 0.13em 0; transform: rotate(45deg); }
      .xc { position: relative; display: inline-block; width: 1em; height: 1em; border-radius: 50%; background: var(--bad); flex: none; }
      .xc::before, .xc::after { content: ""; position: absolute; left: 0.435em; top: 0.2em; width: 0.13em; height: 0.6em; border-radius: 0.065em; background: #131519; transform: rotate(45deg); }
      .xc::after { transform: rotate(-45deg); }
      /* 1 - the hook */
      #h1 { opacity: 1; }
      #hookB { position: absolute; left: 72px; right: 72px; top: ${rtl ? 880 : 870}px; font-size: ${rtl ? 110 : 108}px; line-height: ${rtl ? 1.35 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      /* the scene: draft card, connectors, the two documents */
      #scene { position: absolute; inset: 0; transform-origin: 540px 1160px; }
      #wires { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
      .wire { fill: none; stroke: #7d838e; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
      .wire.g { stroke: var(--good); }
      #memo { position: absolute; left: 72px; right: 72px; top: 540px; height: 230px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; }
      .mtab { position: absolute; ${S}: 26px; top: -25px; padding: ${rtl ? "0 20px 4px" : "2px 20px 4px"}; border-radius: 12px; font-size: ${rtl ? 30 : 30}px; line-height: 1.4; font-weight: 600; white-space: nowrap; }
      .mtab.a { background: #131519; border: 2px solid #4a505b; color: var(--muted); }
      .mtab.b { background: #2a2440; border: 2px solid var(--c); color: var(--c); opacity: 0; }
      .cv { position: absolute; ${E}: 22px; top: 32px; padding: ${rtl ? "0 22px 4px" : "2px 22px 4px"}; border-radius: 12px; font-size: ${rtl ? 32 : 32}px; line-height: 1.4; font-weight: 800; white-space: nowrap; opacity: 0; }
      .cv.g { background: var(--good); color: #131519; }
      .cv.r { background: var(--bad); color: #131519; }
      .cv.q { border: 3px solid #7d838e; color: var(--muted); padding-top: 0; padding-bottom: 1px; font-family: "Inter", sans-serif; }
      #chSplit { padding: 0; display: flex; gap: 4px; background: none; }
      #chSplit span { padding: ${rtl ? "0 18px 4px" : "2px 18px 4px"}; color: #131519; display: block; }
      #chSplit .hg { background: var(--good); border-start-start-radius: 12px; border-end-start-radius: 12px; }
      #chSplit .hr { background: var(--bad); border-start-end-radius: 12px; border-end-end-radius: 12px; }
      .mline { position: absolute; left: 30px; right: 30px; bottom: 22px; display: flex; align-items: baseline; gap: ${rtl ? 14 : 16}px; white-space: nowrap; }
      .mline .lb, .mline .un { font-size: ${rtl ? 40 : 50}px; font-weight: 600; }
      .fgw { display: inline-flex; align-items: baseline; }
      .fg { display: inline-block; font-family: "Inter", sans-serif; font-size: ${rtl ? 100 : 108}px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; }
      .trail { margin-inline-start: auto; align-self: center; position: relative; width: ${rtl ? 164 : 186}px; height: 72px; flex: none; }
      #mtick { position: absolute; ${E}: 0; top: 4px; font-size: 64px; }
      #slot { position: absolute; inset: 0; border: 4px dashed #7d838e; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--bad); opacity: 0; }
      #slot span { opacity: 0; }
      .stamp { position: absolute; ${E}: 54px; padding: ${rtl ? "0 36px 10px" : "8px 32px 10px"}; border: 8px double; border-radius: 20px; font-size: ${rtl ? 84 : 68}px; line-height: 1.15; font-weight: 800; letter-spacing: ${rtl ? 0 : "0.02em"}; white-space: nowrap; opacity: 0; z-index: 5; }
      #stampBad { top: 384px; border-color: var(--bad); color: var(--bad); background: #24161a; }
      #stampGood { top: 352px; border-color: var(--good); color: var(--good); background: #14241d; }
      .doc { position: absolute; top: 925px; width: 456px; height: 236px; border-radius: 18px; background: var(--panel); border: 3px solid #4a505b; opacity: 0; }
      #docA { ${S}: 72px; } #docB { ${E}: 72px; }
      .doc .fold { position: absolute; top: -3px; ${E}: -3px; width: 38px; height: 38px; background: linear-gradient(${rtl ? "135deg" : "225deg"}, #131519 50%, #5a606b 50%); display: block; }
      .doc .dh { height: 56px; border-radius: 15px 15px 0 0; background: #262a32; display: flex; align-items: center; padding: 0 22px; font-size: ${rtl ? 32 : 32}px; font-weight: 800; white-space: nowrap; }
      .doc .rules { padding: 10px 22px 0; display: flex; flex-direction: column; gap: 8px; }
      .doc .drow { position: absolute; left: 12px; right: 12px; bottom: 12px; border-radius: 12px; background: rgba(var(--c-rgb), 0.12); border: 2px solid rgba(var(--c-rgb), 0.45); padding: ${rtl ? "0 16px 4px" : "4px 16px 6px"}; display: flex; flex-direction: column; }
      .dl { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .dfw { display: block; font-weight: 800; }
      .df { display: inline-block; font-size: ${rtl ? 40 : 48}px; line-height: ${rtl ? 1.4 : 1.15}; white-space: nowrap; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .mk { position: absolute; top: ${mY - 26}px; font-size: 52px; opacity: 0; z-index: 3; }
      .lbm { position: absolute; top: ${mY - 24}px; font-size: ${rtl ? 32 : 32}px; line-height: 48px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #lbA { color: var(--good); } #lbB { color: var(--bad); }
      #bracket { position: absolute; left: 300px; right: 300px; top: 1168px; height: 14px; border: 4px solid var(--warn); border-top: 0; border-radius: 0 0 10px 10px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #sub { position: absolute; left: 72px; right: 72px; top: 1188px; display: flex; justify-content: center; gap: 18px; direction: ltr; font-family: "JetBrains Mono", monospace; font-size: 44px; line-height: 1.2; font-weight: 500; }
      #sub span { opacity: 0; } #sub .res { color: var(--warn); }
      #reason { left: 72px; right: 72px; top: 771px; height: 60px; border-radius: 12px; background: #131519; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: ${rtl ? 33 : 33}px; font-weight: 600; white-space: nowrap; z-index: 2; }
      #reason b { color: var(--bad); font-weight: 800; }
      /* 2 - the spec and the guess */
      #spec { left: 72px; right: 72px; top: 296px; padding: ${rtl ? "12px 34px 20px" : "18px 34px 26px"}; border-radius: 22px; background: #1c1a26; border: 2px solid var(--c); }
      #spec small { display: block; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--c); margin-bottom: ${rtl ? 0 : 8}px; }
      #spec div { font-size: ${rtl ? 54 : 50}px; white-space: nowrap; line-height: ${rtl ? 1.45 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      #spec .uline { background: var(--warn); }
      #guess { left: 72px; right: 72px; top: 890px; display: flex; justify-content: center; }
      #guess span { padding: ${rtl ? "14px 50px 26px" : "24px 50px 28px"}; border-radius: 30px; border: 5px solid #7d838e; font-size: ${rtl ? 84 : 88}px; line-height: 1.15; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; }
      #dots { left: 72px; right: 72px; top: 1100px; display: flex; justify-content: center; gap: 30px; }
      #dots i { width: 34px; height: 34px; border-radius: 50%; border: 5px solid #9aa0aa; background: #9aa0aa; display: block; }
      /* 3-7 - the quoted word */
      .qpill { border-radius: 999px; border: 3px solid var(--warn); background: #2a2314; color: var(--warn); font-weight: 800; white-space: nowrap; }
      .qpill u { text-decoration: underline; text-decoration-thickness: 4px; text-underline-offset: ${rtl ? 12 : 8}px; }
      #pill { ${S}: 72px; top: 428px; padding: ${rtl ? "0 26px 12px" : "6px 26px 12px"}; font-size: ${rtl ? 38 : 38}px; line-height: 1.4; }
      #strike { position: absolute; left: 14px; right: 14px; top: 50%; height: 5px; margin-top: -1px; border-radius: 3px; background: var(--ink); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      /* 6 - Dana's question */
      #bubble { left: 84px; right: 84px; top: 172px; padding: ${rtl ? "20px 40px 34px" : "26px 40px 32px"}; border-radius: 40px; background: #221d2e; border: 4px solid var(--c); color: var(--c); text-align: center; font-size: ${rtl ? 84 : 88}px; line-height: ${rtl ? 1.3 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #bubble::after { content: ""; position: absolute; ${S}: 90px; bottom: -19px; width: 30px; height: 30px; background: #221d2e; border-right: 4px solid var(--c); border-bottom: 4px solid var(--c); transform: rotate(45deg); }
      #dana { left: 72px; right: 72px; top: 438px; text-align: center; font-size: ${rtl ? 35 : 34}px; font-weight: 600; color: var(--muted); }
      #cpill { left: 72px; right: 72px; top: 494px; display: flex; justify-content: center; align-items: center; gap: 16px; opacity: 1; }
      #cpill .qpill { padding: ${rtl ? "0 34px 14px" : "6px 34px 14px"}; font-size: ${rtl ? 50 : 52}px; line-height: 1.35; opacity: 0; }
      #cpill .tick, #cpill .xc { font-size: 58px; opacity: 0; }
      #sub6 { left: 72px; right: 72px; top: 598px; text-align: center; font-size: ${rtl ? 38 : 38}px; font-weight: 600; }
      /* 8 - the good version */
      #gcard { left: 72px; right: 72px; top: 440px; height: 330px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; padding: 50px 30px 0; }
      #gcard .mtab { opacity: 1; }
      .gl { height: 80px; display: flex; align-items: center; justify-content: space-between; white-space: nowrap; opacity: 0; }
      .gt { font-size: ${rtl ? 36 : 42}px; font-weight: 600; }
      .gt b { font-family: "Inter", sans-serif; font-size: ${rtl ? 56 : 60}px; font-weight: 800; letter-spacing: -0.02em; }
      .src { padding: ${rtl ? "0 18px 4px" : "2px 18px 4px"}; border-radius: 999px; border: 3px solid var(--good); background: #14241d; color: var(--good); font-size: ${rtl ? 31 : 30}px; line-height: 1.4; font-weight: 600; }
      #g3 { height: auto; min-height: 84px; justify-content: flex-start; gap: 18px; white-space: normal; padding-inline-end: 150px; font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 600; color: var(--warn); }
      .flag { position: relative; width: 44px; height: 54px; flex: none; display: block; transform-origin: ${rtl ? "100%" : "0"} 100%; }
      .flag::before { content: ""; position: absolute; ${S}: 0; top: 0; width: 6px; height: 54px; border-radius: 3px; background: var(--warn); }
      .flag::after { content: ""; position: absolute; ${S}: 6px; top: 3px; border-top: 13px solid transparent; border-bottom: 13px solid transparent; border-${S}: 34px solid var(--warn); }
      #gchip { top: auto; bottom: 20px; }
      .gk { position: absolute; font-size: 44px; opacity: 0; z-index: 3; }
      /* 9 - the widening */
      #quote { left: 72px; right: 72px; top: 196px; padding: ${rtl ? "26px 40px 40px" : "30px 40px 40px"}; border-radius: 30px; background: #1c1a26; border: 3px solid rgba(var(--c-rgb), 0.55); }
      #speaker { display: inline-block; padding: ${rtl ? "0 24px 6px" : "4px 24px 6px"}; border-radius: 999px; background: var(--c); color: #131519; font-size: ${rtl ? 36 : 34}px; line-height: 1.4; font-weight: 800; margin-bottom: ${rtl ? 10 : 20}px; opacity: 0; }
      #qtext { font-size: ${rtl ? 66 : 78}px; line-height: ${rtl ? 1.45 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #qtext .uline { height: 8px; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: 170px; bottom: 86px; display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; }
      #final > * { opacity: 0; }
      #h10 { font-size: ${rtl ? 50 : 52}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #h10 .uline { height: 6px; }
      #fpic { position: relative; height: 350px; flex: none; }
      #fpill { position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: center; align-items: center; gap: 12px; }
      #fpill .qpill { padding: ${rtl ? "0 20px 6px" : "2px 20px 6px"}; font-size: ${rtl ? 31 : 30}px; line-height: 1.4; border-width: 2px; }
      #fpill .tick, #fpill .xc { font-size: 38px; }
      #fcard { position: absolute; left: 0; right: 0; top: 62px; height: 108px; border-radius: 20px; background: var(--panel); border: 3px solid #4a505b; }
      #fcard .mline { left: 26px; right: 22px; bottom: 6px; }
      #fcard .lb, #fcard .un { font-size: ${rtl ? 36 : 40}px; }
      #fcard .fg { font-size: 90px; }
      #fslot { margin-inline-start: auto; align-self: center; padding: ${rtl ? "2px 16px 8px" : "6px 16px 8px"}; border: 3px dashed var(--bad); border-radius: 12px; color: var(--bad); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      #fwires { position: absolute; left: 0; top: 0; width: ${FW}px; height: 350px; }
      #fwires path { fill: none; stroke: #7d838e; stroke-width: 4; stroke-linecap: round; }
      .fmk { position: absolute; top: ${fmY - 19}px; font-size: 38px; }
      .flb { position: absolute; top: ${fmY - 35}px; font-size: ${rtl ? 30 : 30}px; line-height: 42px; font-weight: 800; white-space: nowrap; }
      .fdoc { position: absolute; top: 246px; width: 456px; height: 104px; border-radius: 14px; background: var(--panel); border: 3px solid #4a505b; padding: 0 20px ${rtl ? 6 : 2}px; display: flex; flex-direction: column; justify-content: center; }
      .fdoc span { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .fdoc b { font-size: ${rtl ? 36 : 38}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      .remedy { font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); margin-bottom: ${rtl ? 4 : 8}px; }
      .rrow { display: flex; align-items: center; gap: 16px; margin-top: ${rtl ? 6 : 8}px; }
      .rc { flex: none; padding: ${rtl ? "0 18px 4px" : "2px 18px 4px"}; border-radius: 999px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 30 : 30}px; line-height: 1.4; font-weight: 600; white-space: nowrap; }
      .rt { font-size: ${rtl ? 30 : 30}px; line-height: 1.25; font-weight: 400; color: #b9bec7; white-space: nowrap; }
      .ask { text-align: center; padding: ${rtl ? "8px 24px 16px" : "14px 24px 16px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 42 : 42}px; line-height: 1.3; font-weight: 800; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; padding-top: 14px; border-top: 2px solid var(--line); }
      .chip { padding: ${rtl ? "4px 24px 8px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.25; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 9px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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

        <h2 class="head" id="h1">${esc(c.h1)}</h2>
        ${heads}
        <div id="hookB">${words(c.hookB, "w")}</div>

        <div class="abs" id="spec"><small>${esc(c.specCap)}</small><div>${rich(c.spec, "sw")}</div></div>
        <div class="abs" id="guess"><span>${esc(c.guess)}</span></div>
        <div class="abs" id="dots"><i id="dot1"></i><i id="dot2"></i></div>

        <div class="abs qpill" id="pill"><u>${esc(c.pill)}</u><i id="strike"></i></div>

        <div id="scene">
          <svg id="wires" viewBox="0 0 ${W} ${H}">
            <path class="wire" id="cA" pathLength="1" d="${path([[FX, CY0], [AX, CY1]])}" />
            <path class="wire" id="cB" pathLength="1" d="${path([[FX, CY0], [BX, CY1]])}" />
            <path class="wire g" id="gA" pathLength="1" d="${g2}" />
            <path class="wire g" id="gB" pathLength="1" d="${g1}" />
          </svg>
          ${doc("docA", c.docA, f.mgmt)}
          ${doc("docB", c.docB, f.audited)}
          <i class="tick mk" id="mkA" style="left:${mAx - 26}px"></i>
          <i class="xc mk" id="mkB" style="left:${mBx - 26}px"></i>
          <div class="lbm" id="lbA" style="${beside(mAx, outA)}">${esc(c.match)}</div>
          <div class="lbm" id="lbB" style="${beside(mBx, outB)}">${esc(c.noMatch)}</div>
          <i id="bracket"></i>
          <div id="sub"><span id="s0">${f.mgmt}</span><span id="s1">−</span><span id="s2">${f.audited}</span><span id="s3">=</span><span id="s4" class="res">${f.gap}</span></div>
          <div class="abs" id="reason"><b>${esc(c.whyLabel)}</b><span>${esc(c.why)}</span></div>

          <div id="memo">
            <span class="mtab a" id="mtabA">${esc(c.memoCap)}</span>
            <span class="mtab b" id="mtabB">${tab(true)}</span>
            <span class="cv g" id="chPass">${esc(c.pass)}</span>
            <span class="cv" id="chSplit"><span class="hg" id="hg">${esc(c.pass)}</span><span class="hr" id="hr">${esc(c.fail)}</span></span>
            <span class="cv q" id="chQ">?</span>
            <span class="cv r" id="chFail">${esc(c.fail)}</span>
            <div class="mline">${draftLine("mfig")}<span class="trail"><i class="tick" id="mtick"></i><span id="slot"><span id="slotT">${esc(c.noSource)}</span></span></span></div>
          </div>
          <div class="stamp" id="stampBad">${esc(c.stampBad)}</div>

          <div class="abs" id="gcard">
            <span class="mtab b">${tab(false)}</span>
            ${gline("g1", f.audited, c.srcB)}
            ${gline("g2", f.mgmt, c.srcA)}
            <div class="gl" id="g3"><i class="flag" id="flag"></i><span>${esc(c.flag)}</span></div>
            <span class="cv g" id="gchip">${esc(c.pass)}</span>
          </div>
          <i class="tick gk" id="gkB" style="left:${X(1042) - 22}px; top:838px"></i>
          <i class="tick gk" id="gkA" style="left:${X(300) - 22}px; top:842px"></i>
          <div class="stamp" id="stampGood">${esc(c.stampGood)}</div>
        </div>

        <div class="abs" id="bubble">${esc(c.bubble)}</div>
        <div class="abs" id="dana">${esc(c.dana)}</div>
        <div class="abs" id="cpill"><span class="qpill" id="cpP"><u>${esc(c.pill)}</u></span><i class="tick" id="cpT"></i><i class="xc" id="cpX"></i></div>
        <div class="abs" id="sub6">${esc(c.sub6)}</div>

        <div class="abs" id="quote"><span id="speaker">${esc(c.speaker)}</span><div id="qtext">${rich(c.quote, "w")}</div></div>

        <div id="final">
          <h2 id="h10">${rich(c.h10, "w")}</h2>
          <div id="fpic">
            <svg id="fwires" viewBox="0 0 ${FW} 350"><path d="${path([[FFX, FY0], [fAx, FY1]])}" /><path d="${path([[FFX, FY0], [fBx, FY1]])}" /></svg>
            <div id="fpill"><span class="qpill"><u>${esc(c.pill)}</u></span><i class="tick"></i><i class="xc"></i></div>
            <div id="fcard"><div class="mline">${draftLine("")}<span id="fslot">${esc(c.noSource)}</span></div></div>
            <i class="tick fmk" style="left:${fmAx - 19}px"></i>
            <i class="xc fmk" style="left:${fmBx - 19}px"></i>
            <div class="flb ok" style="${besideF(fmAx, outA)}">${esc(c.match)}</div>
            <div class="flb no" style="${besideF(fmBx, outB)}">${esc(c.noMatch)}</div>
            <div class="fdoc" style="${S}:0"><span>${esc(c.docA)}</span><b>${moneyH(c, rtl, f.mgmt)}</b></div>
            <div class="fdoc" style="${E}:0"><span>${esc(c.docB)}</span><b>${moneyH(c, rtl, f.audited)}</b></div>
          </div>
          <div id="frem">
            <div class="remedy">${esc(c.remedy)}</div>
            <div class="rrow"><span class="rc">${esc(c.r1)}</span><span class="rt">${esc(c.r1t)}</span></div>
            <div class="rrow"><span class="rc">${esc(c.r2)}</span><span class="rt">${esc(c.r2t)}</span></div>
            <div class="rrow"><span class="rc">${esc(c.r3)}</span><span class="rt">${esc(c.r3t)}</span></div>
          </div>
          <div class="ask" id="fask">${esc(c.ask)}</div>
          <div class="meta" id="fmeta">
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
      const dir = ${rtl ? -1 : 1}; // +1: the start side is the left
      const GOOD = "#6cc4a0", WARN = "#f2b84b", BAD = "#ff6b5e", GREY = "#5a606b";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const again = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn, immediateRender: false }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, dur = 0.3) => tl.fromTo(sel, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: dur, ease: "back.out(2.5)" }, t);
      const pulse = (sel, t, s = 1.12) => tl.to(sel, { scale: s, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      const draw = (sel, t, dur = 0.5) => tl.to(sel, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" }, t);
      const shake = (sel, t, px, n) => tl.fromTo(sel, { x: 0 }, { x: px, duration: 0.05, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut", immediateRender: false }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: ${BUILT}, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      tl.set(".sw", { opacity: 1 }, 0);
      gsap.set("#stampBad", { rotation: ${rtl ? 6 : -6} });
      gsap.set("#stampGood", { rotation: ${rtl ? 5 : -5} });

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        if (k === "h5") [0, 1, 2].forEach((i) => tl.fromTo("#h5 .p" + i + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.1 + i * 0.45));
        else tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.1);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook. The draft line, its green tick and the first sentence are there from frame 0;
      // the tick wobbles, the red stamp lands beside it, then the red line.
      tl.to("#mtick", { keyframes: [{ rotation: 8 }, { rotation: -8 }, { rotation: 8 }, { rotation: -8 }, { rotation: 0 }], duration: 0.36, ease: "sine.inOut" }, 0.3);
      tl.fromTo("#stampBad", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power3.in" }, 0.7);
      shake("#memo", 0.95, 6, 3);
      tl.fromTo("#hookB .w", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.12 }, 0.95);
      hide(["#h1", "#hookB"], 3.1);
      // 2 - the guess: the stamp lifts off, the tick greys, the spec drops in; pass or fail?
      tl.to("#stampBad", { opacity: 0, scale: 1.4, duration: 0.3, ease: "power2.out" }, 3.4);
      tl.to("#mtick", { backgroundColor: GREY, duration: 0.4 }, 3.4);
      show("#spec", 3.6, { y: -40 }, 0.45);
      show("#guess", 4.0, { scale: 0.85, y: 0 }, 0.4);
      show("#dots", 4.2, { y: 10 }, 0.3);
      tl.fromTo("#spec .uline", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, 4.6);
      tl.to("#dot1", { backgroundColor: "rgba(154,160,170,0)", duration: 0.3 }, 6.0);
      tl.to("#dot2", { backgroundColor: "rgba(154,160,170,0)", duration: 0.3 }, 6.8);
      hide(["#spec", "#guess", "#dots"], 7.5);
      // 3 - the first document: the draft figure matches the management accounts
      pop("#pill", 7.9);
      show("#docA", 8.0, { x: -dir * 140, y: 0 }, 0.5);
      draw("#cA", 8.8);
      pulse("#mfig", 9.3); pulse("#docAfig", 9.3);
      pop("#mkA", 9.6);
      show("#lbA", 9.7, { y: 10 }, 0.25);
      pop("#chPass", 10.0);
      // 4 - the second document: the same figure does not match the audited accounts
      show("#docB", 11.8, { x: dir * 140, y: 0 }, 0.5);
      draw("#cB", 12.6);
      pulse("#mfig", 13.1); pulse("#docBfig", 13.3);
      pop("#mkB", 13.5);
      show("#lbB", 13.6, { y: 10 }, 0.25);
      shake("#memo", 13.55, 7, 4);
      hide("#chPass", 14.0, 0.12);
      tl.set("#chSplit", { opacity: 1 }, 14.1);
      tl.fromTo("#hg", { opacity: 0, x: dir * 20 }, { opacity: 1, x: 0, duration: 0.3, ease: "back.out(2)" }, 14.1);
      tl.fromTo("#hr", { opacity: 0, x: -dir * 20 }, { opacity: 1, x: 0, duration: 0.3, ease: "back.out(2)" }, 14.1);
      // 5 - the proof in one line
      tl.fromTo("#bracket", { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.out" }, 15.9);
      ["#s0", "#s1", "#s2", "#s3", "#s4"].forEach((s, i) => tl.fromTo(s, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2, ease: inn }, 16.2 + i * 0.2));
      pulse(["#docA", "#docB"], 17.4, 1.04);
      // 6 - Dana's question: the scene steps back, the tick and the cross dock on the word
      tl.to("#scene", { opacity: 0.4, scale: 0.8, y: 26, duration: 0.5, ease: "power2.inOut" }, 19.2);
      hide("#pill", 19.2, 0.2);
      hide(["#mkA", "#mkB"], 19.45, 0.15);
      tl.fromTo("#bubble", { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 19.4);
      tl.fromTo("#cpP", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 19.45);
      tl.fromTo("#cpT", { opacity: 0, x: ${mAx - X(687)}, y: 330 }, { opacity: 1, x: 0, y: 0, duration: 0.6, ease: "power2.inOut" }, 19.5);
      tl.fromTo("#cpX", { opacity: 0, x: ${mBx - X(761)}, y: 330 }, { opacity: 1, x: 0, y: 0, duration: 0.6, ease: "power2.inOut" }, 19.6);
      show("#dana", 20.0, { y: 10 }, 0.3);
      show("#sub6", 20.6, { y: 14 }, 0.35);
      hide("#chSplit", 20.6, 0.15);
      pop("#chQ", 20.7);
      hide(["#bubble", "#dana", "#cpill", "#sub6"], 23.1);
      // 7 - one behaviour example decides: bad. No source; a silent choice.
      tl.to("#scene", { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "power2.inOut" }, 23.4);
      tl.to(["#mkA", "#mkB"], { opacity: 1, duration: 0.25 }, 23.6);
      hide(["#bracket", "#sub"], 23.6, 0.2);
      again("#pill", 23.7, { scale: 0.7, y: 0 }, 0.3);
      tl.fromTo("#strike", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 23.95);
      hide("#mtabA", 23.9, 0.1);
      show("#mtabB", 24.0, { y: 14 }, 0.3);
      hide("#mtick", 24.7, 0.1);
      tl.fromTo("#slot", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn }, 24.8);
      tl.to("#slot", { borderColor: BAD, duration: 0.14, yoyo: true, repeat: 2, ease: "steps(1)" }, 24.95);
      tl.to("#slotT", { opacity: 1, duration: 0.2 }, 25.2);
      tl.fromTo("#stampBad", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power3.in", immediateRender: false }, 25.6);
      shake("#memo", 25.85, 6, 3);
      hide("#chQ", 25.75, 0.1);
      pop("#chFail", 25.85);
      show("#reason", 26.4, { y: -16 }, 0.35);
      tl.to(["#cA", "#cB"], { stroke: WARN, duration: 0.3 }, 26.4);
      // 8 - the good version replaces it: both figures, each source, a flag
      tl.to(["#stampBad", "#reason"], { x: dir * 90, opacity: 0, duration: 0.3, ease: out }, 28.8);
      tl.to("#memo", { x: -dir * 160, opacity: 0, duration: 0.35, ease: out, overwrite: "auto" }, 28.8);
      hide(["#cA", "#cB", "#mkA", "#mkB", "#lbA", "#lbB", "#pill"], 28.8, 0.25);
      show("#gcard", 29.05, { y: 30 }, 0.35);
      show("#g1", 29.4, { x: -dir * 24, y: 0 }, 0.3);
      draw("#gB", 29.6, 0.4);
      pop("#gkB", 29.95);
      show("#g2", 30.0, { x: -dir * 24, y: 0 }, 0.3);
      draw("#gA", 30.2, 0.5);
      show("#g3", 30.6, { x: -dir * 24, y: 0 }, 0.3);
      pop("#gkA", 30.7);
      tl.to("#flag", { keyframes: [{ skewY: -12 }, { skewY: 10 }, { skewY: 0 }], duration: 0.5, ease: "sine.inOut" }, 30.9);
      tl.fromTo("#stampGood", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }, 31.6);
      pop("#gchip", 31.7);
      // 9 - the widening: the picture steps down, Rania's line above it
      tl.to("#scene", { scale: 0.75, duration: 0.6, ease: "power2.inOut" }, 34.0);
      tl.fromTo("#quote", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 34.4);
      tl.fromTo("#speaker", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 34.45);
      tl.fromTo("#qtext .w", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.06 }, 34.5);
      tl.fromTo("#qtext .uline", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, 35.2);
      hide("#quote", 37.7, 0.3);
      // 10 - the final frame: the whole lesson, built by ${BUILT} and then still
      tl.to("#scene", { opacity: 0, duration: 0.3, ease: out }, 38.0);
      tl.set("#h10", { opacity: 1 }, 38.2);
      tl.fromTo("#h10 .w", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.03 }, 38.2);
      tl.fromTo("#h10 .uline", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 38.8);
      show("#fpic", 38.6, { y: 24 }, 0.4);
      show("#frem", 39.1, { y: 20 }, 0.35);
      show("#fask", 39.5, { y: 20 }, 0.3);
      show("#fmeta", 39.8, { y: 12 }, 0.2);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], f = v.figs;
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const m = (n) => moneyT(c, lang, n);
  const line = `${c.rev}: ${m(f.mgmt)}`;
  const tab = (g) => `${c.tabTerm}${g && c.tabGloss ? ` (${c.tabGloss})` : ""} · ${c.tabCount}`;
  const cues = [
    [0.1, 3.1, `${c.memoCap}\n${line} — ${c.stampBad}\n${c.h1} ${c.hookB}`],
    [3.5, 7.5, `${c.h2}\n${c.specCap}: ${plain(c.spec)}\n${line} — ${c.guess}`],
    [7.9, 11.4, `${c.h3}\n${c.docA}: ${m(f.mgmt)} · ${c.match} · ${c.pass}`],
    [11.7, 15.6, `${c.h4}\n${c.docB}: ${m(f.audited)} · ${c.noMatch}\n${c.pass} | ${c.fail}`],
    [15.9, 19.0, `${c.h5.join(" ")}\n${f.mgmt} − ${f.audited} = ${f.gap}`],
    [19.4, 20.6, `${c.bubble}\n${c.dana}`],
    [20.6, 23.1, `${c.bubble}\n${c.sub6}`],
    [23.5, 26.4, `${c.h7}\n${tab(true)}\n${line} · ${c.noSource} — ${c.stampBad} · ${c.fail}`],
    [26.4, 28.6, `${c.h7}\n${c.whyLabel} ${c.why}`],
    [28.9, 31.6, `${c.h8}\n${c.rev}: ${m(f.audited)} · ${c.srcB}\n${c.rev}: ${m(f.mgmt)} · ${c.srcA}\n${c.flag}`],
    [31.6, 33.8, `${c.h8}\n${c.flag}\n${c.stampGood} · ${c.pass}`],
    [34.4, 37.7, `${c.speaker}: ${plain(c.quote)}`],
    [38.2, BUILT, `${plain(c.h10)}\n${line} · ${c.noSource}\n${c.docA}: ${c.match} · ${c.docB}: ${c.noMatch}`],
    [BUILT, D - 0.2, `${c.remedy}\n${c.r1}: ${c.r1t}\n${c.r2}: ${c.r2t}\n${c.r3}: ${c.r3t}\n${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the draft line with its green tick, the red BAD stamp, and both hook sentences.
export const coverAt = 2.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.4, 7.8, 11.6, 15.8, 19.2, 23.4, 28.8, 34, 38, 41.6, 48];
