// Lesson video: AI Product Management 8.3, "Health metrics cannot see wrong answers."
// Copy lives in videos/lessons/aipm-8.3.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 49.0;
// Headline beats: [key, start, end]. h1 is on screen from frame 0 (built by hand); beat 2 puts Layla's
// question in the headline slot; h10 is the final frame's rule.
const HEADS = [
  ["h3", 7.3, 11.6], ["h4", 11.7, 16.2], ["h5", 16.3, 21.6], ["h6", 21.7, 26.6], ["h7", 26.7, 31.0],
  ["h8", 31.1, 35.8], ["h9", 35.9, 40.2], ["h10", 40.3, null],
];
const TICK = "✓", CROSS = "✗", NEQ = "≠", EQ = "=", TRI = "▲";
// The slim tile strip (beat 3 to the end): column widths per language, 12px gaps, 936px in all.
const COLS = { en: [326, 232, 354], ar: [372, 214, 326] };
const STRIP_T = 360, STRIP_H = 70;
// Bars (beats 9-10): 44px per day. 3 weeks = 21 days = 924px; 24 h = 1 day = 44px.
const DAY = 44, DAYS = 21;
// Timeline (beat 5): three week segments of 300px with 18px gaps; the playhead sweeps 936px in 2.8 s,
// so the complaints marker gets the rest of the beat.
const SWEEP_T = 16.9, SWEEP_D = 2.8;

// The answer bubbles: one overlapping, irregular pile that runs off the frame (never a grid, never countable).
const rnd = (() => { let s = 83; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
const NB = 28, TEXT = [5, 13, 21];
const BUB = Array.from({ length: NB }, (_, i) => {
  const ti = TEXT.indexOf(i);
  return {
    px: -30 + (i / (NB - 1)) * 1150 + (rnd() - 0.5) * 150, py: 885 + rnd() * 290, pr: (rnd() - 0.5) * 18,
    cx: ti >= 0 ? [265, 540, 815][ti] : 200 + rnd() * 680, cy: ti >= 0 ? [800, 814, 796][ti] : 950 + rnd() * 210,
    cr: ti >= 0 ? [-3, 2, -2][ti] : (rnd() - 0.5) * 16, cs: ti >= 0 ? 1 : 0.8, text: ti >= 0,
  };
});

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => String(s).replace(/\[\[|\]\]|\{\{|\}\}/g, "");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const mx = (x) => (rtl ? W - x : x);
  const cols = COLS[lang];
  // Tile centres, measured from the start edge of the frame.
  const CS = [72 + cols[0] / 2, 72 + cols[0] + 12 + cols[1] / 2, 72 + cols[0] + 12 + cols[1] + 12 + cols[2] / 2];
  // Whole words only (never letters). A parenthesised English gloss stays one word. [[..]] is red, {{..}} is green.
  const wds = (s, cls) => (s.match(/\([A-Za-z][^)]*\)|\S+/g) || []).map((t) => `<span class="${cls}${/\d/.test(t) ? " num" : ""}">${L(t)}</span>`).join(" ");
  const mark = (s, base = "w") => s.split(/(\[\[.+?\]\]|\{\{.+?\}\})/).map((seg) => {
    const k = seg.startsWith("[[") ? " bad" : seg.startsWith("{{") ? " good" : "";
    const t = (k ? seg.slice(2, -2) : seg).trim();
    return t ? wds(t, base + k) : "";
  }).filter(Boolean).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${mark(c[k])}</h2>`).join("\n        ");
  const tri = `<i class="tri"></i>`;
  const gloss = (g) => (g ? ` <bdi dir="ltr" class="gl">${esc(g)}</bdi>` : "");
  const stripTile = (id, label, val, extra = "") => `<div class="st" id="${id}"><i class="dot sdot"></i><span>${esc(label)} · <b>${L(val)}</b>${extra}</span></div>`;
  const bub = BUB.map((b, i) => `<div class="ab" id="ab${i}" style="z-index:${b.text ? 60 : i + 1}"><div class="abS">${b.text ? `${esc(c.stamp)} <i class="tk">${TICK}</i>` : ""}</div><div class="abB"><i></i><i></i></div>${b.text ? `<div class="abX">${esc(c.old)} <i class="tk">${CROSS}</i></div>` : ""}</div>`).join("");
  const BJ = BUB.map((b) => ({ px: Math.round(mx(b.px)) - 115, py: Math.round(b.py) - 62, pr: +(b.pr * dir).toFixed(1), cx: Math.round(mx(b.cx)) - 115, cy: Math.round(b.cy) - 62, cr: +(b.cr * dir).toFixed(1), cs: b.cs, text: b.text }));
  const flow = (cls, tick) => `<span class="fc ${cls}1">${esc(c.c1)}</span><i class="fa ${cls}a1"></i><span class="fc ${cls}2">${esc(c.c2)}</span><i class="fa ${cls}a2"></i><span class="fc ${cls}3">${esc(c.c3)}${tick ? ` <i class="tk" id="fTick">${TICK}</i>` : ""}</span>`;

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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w { display: inline-block; opacity: 0; } .w0 { display: inline-block; }
      .num { color: var(--c); } .bad { color: var(--bad); } .good { color: var(--good); }
      .head { position: absolute; left: 72px; right: 72px; top: ${rtl ? 172 : 180}px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1 { opacity: 1; }
      #h5, #h6, #h8 { font-size: 58px; }
      .gl { font-family: "Inter", sans-serif; }
      .head .gl, .head bdi { font-family: "Inter", sans-serif; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      .tri { display: inline-block; width: 0; height: 0; border-left: 0.3em solid transparent; border-right: 0.3em solid transparent; border-bottom: 0.52em solid var(--good); margin-inline-start: 0.12em; }
      .dot { flex: none; display: block; width: 16px; height: 16px; border-radius: 50%; background: var(--good); }
      /* 1-2 - the dashboard wall and the customer's screenshot */
      #wall { position: absolute; left: 72px; right: 72px; top: 440px; height: 320px; display: flex; gap: 20px; }
      .tile { flex: 1; min-width: 0; padding: 26px 22px 30px; border-radius: 28px; border: 4px solid var(--good); background: var(--gbg); display: flex; flex-direction: column; justify-content: flex-start; gap: 22px; }
      .tl { display: flex; align-items: flex-start; gap: 12px; font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 600; color: var(--ink); }
      .tl .dot { margin-top: ${rtl ? 18 : 14}px; }
      .tl .gl { display: block; font-size: 30px; color: var(--muted); }
      .tv { font-size: ${rtl ? 64 : 66}px; line-height: 1.15; font-weight: 800; color: var(--good); white-space: nowrap; }
      .tv.n0 { font-family: "Inter", sans-serif; font-size: 112px; line-height: 1; }
      #phone { position: absolute; ${E}: 50px; top: 708px; width: 500px; height: 520px; padding: 58px 40px 0; border-radius: 52px; border: 6px solid var(--bad); background: var(--panel); z-index: 3; box-shadow: 0 24px 60px rgba(0,0,0,0.5); }
      #phone::before { content: ""; position: absolute; left: 50%; top: 20px; width: 110px; height: 12px; margin-left: -55px; border-radius: 6px; background: #343a44; }
      #phCap { font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #phBub { margin-top: 26px; width: 340px; padding: 28px 26px; border-radius: 26px; border-end-start-radius: 6px; background: #2a2e37; display: flex; flex-direction: column; gap: 18px; }
      #phBub i { display: block; height: 20px; border-radius: 10px; background: #5a606b; } #phBub i + i { width: 62%; }
      .oldp { display: inline-block; border-radius: 999px; border: 4px solid var(--bad); background: var(--bbg); color: var(--bad); font-weight: 800; white-space: nowrap; }
      #phPill { margin-top: 44px; padding: ${rtl ? "4px 30px 12px" : "10px 30px"}; font-size: ${rtl ? 50 : 58}px; line-height: 1.25; }
      /* 2 - Layla's question, in the headline slot */
      #who { ${S}: 76px; top: 166px; font-size: ${rtl ? 32 : 30}px; line-height: 1.2; font-weight: 600; color: var(--c); white-space: nowrap; }
      #bub { left: 72px; right: 72px; top: ${rtl ? 214 : 212}px; padding: ${rtl ? "10px 34px 22px" : "22px 34px 26px"}; border-radius: 34px; border-start-start-radius: 6px; background: var(--panel); border: 4px solid var(--c); font-size: ${rtl ? 54 : 54}px; line-height: ${rtl ? 1.45 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .nb { white-space: nowrap; } #qm { display: inline-block; color: var(--c); }
      /* 3 to the end - the slim strip of green tiles */
      #strip { position: absolute; left: 72px; right: 72px; top: ${STRIP_T}px; height: ${STRIP_H}px; display: grid; grid-template-columns: ${cols.map((x) => x + "px").join(" ")}; gap: 12px; opacity: 0; }
      .st { display: flex; align-items: center; justify-content: center; gap: 10px; border-radius: 18px; border: 3px solid var(--good); background: var(--gbg); font-size: ${rtl ? 31 : 30}px; line-height: 1.2; font-weight: 600; white-space: nowrap; ${rtl ? "padding-bottom: 5px;" : ""} }
      .st .dot { width: 13px; height: 13px; ${rtl ? "margin-top: 5px;" : ""} }
      .st b { font-weight: ${rtl ? 600 : 800}; color: var(--good); }
      #pill9 { ${E}: 48px; top: ${STRIP_T + 67}px; z-index: 6; }
      #pill9 span { padding: ${rtl ? "0 16px 5px" : "3px 16px"}; font-size: ${rtl ? 31 : 30}px; line-height: 1.25; border-width: 3px; }
      /* 3-4 and 8 - the published page and the indexed copy */
      .pc { position: absolute; top: 500px; height: 500px; border-radius: 26px; background: var(--panel); opacity: 0; }
      #cardA { ${S}: 72px; width: 936px; border: 4px solid var(--line); border-inline-start: 12px solid var(--c); }
      #cardB { ${E}: 72px; width: 448px; border: 4px dashed #7d838e; }
      .pt { position: absolute; top: 24px; inset-inline: 26px; font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 600; }
      #cardB .pt { color: var(--muted); }
      .pt .gl { display: block; font-size: 31px; }
      .pb { position: absolute; top: 172px; inset-inline: 26px; }
      .pb i { display: block; height: 20px; margin-bottom: 20px; border-radius: 10px; background: #343a44; } .pb i:nth-child(2) { width: 84%; } .pb i:nth-child(3) { width: 58%; }
      .pv { position: absolute; bottom: 26px; inset-inline: 26px; height: 196px; }
      .v { position: absolute; ${S}: 0; top: 84px; font-size: ${rtl ? 64 : 88}px; line-height: ${rtl ? 1.5 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; opacity: 0; }
      #vOldA { top: 40px; color: var(--ink); opacity: 1; transform-origin: ${rtl ? "100%" : "0"} 0; }
      #vNewA, #vNewB { color: var(--c); } #vOldB { color: var(--muted); opacity: 1; }
      #strk { position: absolute; left: -8px; right: -8px; top: 54%; height: 8px; border-radius: 4px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #pgDot { position: absolute; ${E}: 26px; top: 30px; width: 22px; height: 22px; border-radius: 50%; background: var(--c); display: block; }
      #neq { left: ${W / 2 - 36}px; top: 874px; width: 72px; height: 72px; border-radius: 50%; background: var(--bad); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 52px; line-height: 1; font-weight: 800; z-index: 3; }
      #conn { position: absolute; left: 0; right: 0; top: 1000px; height: 110px; }
      .cn { position: absolute; opacity: 0; }
      #cA { ${S}: 294px; top: 4px; height: 50px; border-inline-start: 4px dotted var(--grey); }
      #cH1 { ${S}: 294px; top: 52px; width: 142px; border-top: 4px dotted var(--grey); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #cH2 { ${S}: 646px; top: 52px; width: 142px; border-top: 4px dotted var(--grey); }
      #cB { ${S}: 784px; top: 4px; height: 50px; border-inline-start: 4px dotted var(--grey); }
      #cLbl { left: 390px; width: 300px; top: 30px; text-align: center; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #sA { ${S}: 294px; top: 0; width: 5px; height: 56px; background: var(--c); transform-origin: 50% 0; }
      #sH { ${S}: 294px; top: 52px; width: 495px; height: 5px; background: var(--c); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #sB { ${S}: 784px; top: 14px; width: 5px; height: 42px; background: var(--c); transform-origin: 50% 100%; }
      #sArr { ${S}: 774px; top: -2px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-bottom: 20px solid var(--c); }
      /* 5 - three weeks */
      #pair { left: 72px; right: 72px; top: 466px; height: 100px; display: flex; align-items: center; justify-content: center; gap: 22px; }
      .pm { padding: ${rtl ? "4px 30px 12px" : "10px 30px"}; border-radius: 20px; background: var(--panel); font-size: ${rtl ? 42 : 46}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #pmA { border: 4px solid var(--line); border-inline-start: 10px solid var(--c); color: var(--c); } #pmB { border: 4px dashed #7d838e; color: var(--muted); }
      .nq { flex: none; width: 70px; height: 70px; border-radius: 50%; background: var(--bad); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 50px; line-height: 1; font-weight: 800; }
      #chipKD { left: 0; right: 0; top: 582px; display: flex; justify-content: center; }
      #chipKD span { padding: ${rtl ? "2px 24px 8px" : "6px 24px"}; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #chipKD .gl { font-size: 30px; font-weight: 600; }
      #mark { ${E}: 72px; top: 662px; display: flex; align-items: center; gap: 12px; padding: ${rtl ? "3px 20px 8px" : "6px 20px"}; border-radius: 999px; border: 3px solid var(--bad); background: var(--bbg); font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; transform-origin: ${rtl ? "0" : "100%"} 100%; }
      #mark i { display: block; width: 14px; height: 14px; border-radius: 50%; background: var(--bad); }
      #stem { ${E}: 84px; top: 718px; width: 5px; height: 98px; border-radius: 2px; background: var(--bad); transform-origin: 50% 0; }
      .wk { top: 734px; width: 300px; text-align: center; font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .sg { top: 792px; width: 300px; height: 24px; border-radius: 12px; background: var(--line); overflow: hidden; }
      .sg i { display: block; width: 100%; height: 100%; background: #8478a8; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #ph { ${S}: 69px; top: 778px; width: 6px; height: 52px; border-radius: 3px; background: var(--ink); z-index: 2; }
      #pile { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; z-index: 5; transform-origin: 540px 820px; }
      .ab { position: absolute; left: 0; top: 0; width: 230px; height: 124px; border-radius: 22px; border: 3px solid #4a505b; background: #262a32; overflow: hidden; opacity: 0; }
      .abS { height: 44px; background: #1d3a30; border-bottom: 3px solid var(--good); color: var(--good); text-align: center; font-size: 30px; line-height: ${rtl ? "36px" : "41px"}; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; opacity: 0; }
      .abB { position: absolute; left: 0; right: 0; top: 44px; bottom: 0; padding: 0 22px; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
      .abB i { display: block; height: 16px; border-radius: 8px; background: #5a606b; } .abB i + i { width: 60%; }
      .abX { position: absolute; left: 0; right: 0; top: 44px; bottom: 0; display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--bad); font-size: ${rtl ? 31 : 32}px; line-height: 1.2; font-weight: 800; white-space: nowrap; opacity: 0; ${rtl ? "padding-bottom: 6px;" : ""} }
      /* 6 - inside the Containment tile */
      #panel { left: 120px; top: 540px; width: 840px; height: 560px; border-radius: 32px; border: 5px solid var(--good); background: var(--gbg); z-index: 4; box-shadow: 0 24px 70px rgba(0,0,0,0.55); }
      #pnT { position: absolute; left: 0; right: 0; top: 22px; display: flex; align-items: center; justify-content: center; gap: 14px; font-size: ${rtl ? 46 : 46}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #pnT b { color: var(--good); }
      #pnD { position: absolute; left: 0; right: 0; top: ${rtl ? 104 : 98}px; text-align: center; font-size: ${rtl ? 36 : 35}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      /* 7 - what the tiles answer, and what nothing answers */
      .t7 { top: ${STRIP_T + STRIP_H + 14}px; width: 56px; height: 56px; border-radius: 50%; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; }
      .rs { top: ${STRIP_T + STRIP_H + 70}px; width: 5px; height: 126px; background: var(--good); transform-origin: 50% 100%; }
      #bus { ${S}: 72px; top: ${STRIP_T + STRIP_H + 194}px; width: ${Math.round(CS[2] - 72 + 3)}px; height: 5px; background: var(--good); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .qq { font-size: ${rtl ? 60 : 62}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #q1 { ${S}: 72px; top: ${STRIP_T + STRIP_H + (rtl ? 208 : 220)}px; white-space: nowrap; }
      #q2 { ${S}: 72px; top: ${rtl ? 926 : 940}px; width: 500px; text-wrap: balance; }
      #nom { ${E}: 72px; top: 910px; width: 390px; height: 220px; border-radius: 28px; border: 4px dashed #7d838e; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 42 : 42}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      /* 8 - the control */
      #flow { position: absolute; left: 40px; right: 40px; top: 985px; display: flex; align-items: center; justify-content: center; gap: 10px; }
      .fc { padding: ${rtl ? "3px 16px 9px" : "8px 16px"}; border-radius: 16px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.12); font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      .fa { flex: none; display: block; position: relative; width: 34px; height: 4px; margin-inline: 2px 8px; background: var(--c); }
      .fa::after { content: ""; position: absolute; ${E}: -8px; top: -8px; border-top: 10px solid transparent; border-bottom: 10px solid transparent; border-${S}: 13px solid var(--c); }
      #flow .fc, #flow .fa { opacity: 0; }
      #fTick { color: var(--good); opacity: 0; }
      /* 9-10 - three weeks against 24 hours, to scale */
      .bl { ${S}: 72px; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 600; white-space: nowrap; transform-origin: ${rtl ? "100%" : "0"} 0; }
      #bl1 { top: ${rtl ? 506 : 516}px; } #bl2 { top: ${rtl ? 806 : 816}px; }
      .bar { position: absolute; ${S}: 72px; display: flex; transform-origin: 50% 0; }
      #b1 { top: 580px; height: 150px; width: ${DAY * DAYS}px; } #b2 { top: 880px; height: 150px; width: ${DAY}px; }
      .cell { display: block; flex: none; width: ${DAY}px; height: 100%; border-radius: 7px; border: 2px solid #131519; opacity: 0; }
      #b1 .cell { background: var(--bad); } #b2 .cell { background: var(--good); }
      #bell { ${S}: 134px; top: 931px; width: 44px; height: 48px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #bell i { position: absolute; display: block; background: var(--good); }
      #bell .b1 { left: 19px; top: 0; width: 6px; height: 8px; border-radius: 3px; }
      #bell .b2 { left: 5px; top: 5px; width: 34px; height: 30px; border-radius: 17px 17px 4px 4px; }
      #bell .b3 { left: 0; top: 33px; width: 44px; height: 6px; border-radius: 3px; }
      #bell .b4 { left: 17px; top: 41px; width: 10px; height: 6px; border-radius: 0 0 5px 5px; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 704 : 712}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 14 : 20}px; }
      #final > * { opacity: 0; }
      #f3 { padding: ${rtl ? "4px 14px 14px" : "10px 14px 16px"}; border-radius: 20px; border: 3px solid var(--c); background: var(--panel); display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 8}px; }
      .remedy { font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 800; color: var(--c); }
      .rchips { display: flex; align-items: center; justify-content: center; gap: 8px; }
      .rchips .fc { padding: ${rtl ? "1px 13px 7px" : "5px 13px"}; font-size: ${rtl ? 31 : 30}px; border-width: 2px; background: none; }
      .rchips .fa { width: 26px; }
      .ask { text-align: center; padding: ${rtl ? "6px 24px 14px" : "14px 24px"}; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 43 : 42}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 8}px; padding-top: ${rtl ? 12 : 18}px; border-top: 2px solid var(--line); }
      .chip { padding: ${rtl ? "3px 24px 5px" : "5px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .free { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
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

        <h2 class="head" id="h1">${mark(c.h1, "w0")}</h2>
        ${heads}

        <div id="wall">
          <div class="tile"><div class="tl"><i class="dot wdot"></i><span>${esc(c.tLat)}${gloss(c.latGloss)}</span></div><div class="tv">${esc(c.vLat)}</div></div>
          <div class="tile"><div class="tl"><i class="dot wdot"></i><span>${esc(c.tErr)}</span></div><div class="tv n0"><bdi dir="ltr">${esc(c.vErr)}</bdi></div></div>
          <div class="tile"><div class="tl"><i class="dot wdot"></i><span>${esc(c.tCon)}${gloss(c.conGloss)}</span></div><div class="tv">${esc(c.vCon)} ${tri}</div></div>
        </div>
        <div id="phone">
          <div id="phCap">${esc(c.phoneCap)}</div>
          <div id="phBub"><i></i><i></i></div>
          <div class="oldp" id="phPill">${esc(c.old)} <i class="tk">${CROSS}</i></div>
        </div>

        <div class="abs" id="who">${esc(c.who)}</div>
        <div class="abs" id="bub">${esc(c.qOpen)}${esc(c.q)} <span class="nb">${esc(c.qLast)}<span id="qm">${esc(c.qMark)}</span>${esc(c.qClose)}</span></div>

        <div id="strip">
          ${stripTile("st1", c.tLat, c.vLat)}
          ${stripTile("st2", c.tErr, c.vErr)}
          ${stripTile("st3", c.tCon, c.vCon, " " + tri)}
        </div>
        <div class="abs" id="pill9"><span class="oldp">${esc(c.old)} <i class="tk">${CROSS}</i></span></div>

        <div class="pc" id="cardA">
          <div class="pt">${esc(c.cardPub)}</div><i id="pgDot"></i>
          <div class="pb"><i></i><i></i><i></i></div>
          <div class="pv"><div class="v" id="vOldA">${esc(c.old)}<i id="strk"></i></div><div class="v" id="vNewA">${esc(c.new)}</div></div>
        </div>
        <div class="pc" id="cardB">
          <div class="pt">${esc(c.cardIdx)}${c.idxGloss ? `<bdi dir="ltr" class="gl" id="idxG">${esc(c.idxGloss)}</bdi>` : ""}</div>
          <div class="pb"><i></i><i></i><i></i></div>
          <div class="pv"><div class="v" id="vOldB">${esc(c.old)}</div><div class="v" id="vNewB">${esc(c.new)}</div></div>
        </div>
        <div class="abs" id="neq">${NEQ}</div>
        <div id="conn">
          <i class="cn" id="cA"></i><i class="cn" id="cH1"></i><i class="cn" id="cH2"></i><i class="cn" id="cB"></i>
          <div class="cn" id="cLbl">${esc(c.notLinked)}</div>
          <i class="cn" id="sA"></i><i class="cn" id="sH"></i><i class="cn" id="sB"></i><i class="cn" id="sArr"></i>
        </div>

        <div class="abs" id="pair"><span class="pm" id="pmA">${esc(c.new)}</span><i class="nq tk">${NEQ}</i><span class="pm" id="pmB">${esc(c.old)}</span></div>
        <div class="abs" id="chipKD"><span>${esc(c.drift)}${gloss(c.driftGloss)}</span></div>
        <div class="abs" id="mark"><i></i><span>${esc(c.mark)}</span></div>
        <i class="abs" id="stem"></i>
        ${[c.w1, c.w2, c.w3].map((t, i) => `<div class="abs wk" style="${S}:${72 + i * 318}px">${L(t)}</div><div class="abs sg" style="${S}:${72 + i * 318}px"><i id="sg${i}"></i></div>`).join("\n        ")}
        <i class="abs" id="ph"></i>

        <div class="abs" id="panel">
          <div id="pnT"><i class="dot"></i><span>${esc(c.tCon)} · <b>${esc(c.vCon)}</b> ${tri}</span></div>
          <div id="pnD">${esc(c.def)}</div>
        </div>
        <div id="pile">${bub}</div>

        ${CS.map((x, i) => `<i class="abs rs" id="rs${i}" style="${S}:${Math.round(x) - 2}px"></i><i class="abs t7 tk" id="t7${i}" style="${S}:${Math.round(x) - 28}px">${TICK}</i>`).join("\n        ")}
        <i class="abs" id="bus"></i>
        <div class="abs qq" id="q1">${esc(c.q1)}</div>
        <div class="abs qq" id="q2">${esc(c.q2)}</div>
        <div class="abs" id="nom">${esc(c.noMetric)}</div>

        <div id="flow">${flow("k", true)}</div>

        <div class="abs bl" id="bl1">${L(c.bar1)}</div>
        <div class="bar" id="b1">${`<i class="cell"></i>`.repeat(DAYS)}</div>
        <div class="abs bl" id="bl2">${L(c.bar2)}</div>
        <div class="bar" id="b2"><i class="cell"></i></div>
        <div class="abs" id="bell"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div>

        <div id="final">
          <div id="f3">
            <div class="remedy">${esc(c.remedy)}</div>
            <div class="rchips">${flow("r", false)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir}, BUB = ${JSON.stringify(BJ)};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", GREY = "#8a909b", INK = "#ece9e3";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pulse = (sel, t, s = 1.8) => tl.fromTo(sel, { scale: 1 }, { scale: s, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      // The background drifts until the final frame is built (41.6 s), then only the rail moves.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: 41.6, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: 41.6, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      tl.set("#phone", { rotation: DIR * 4 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: three green tiles and a customer's screenshot, all readable from the first frame
      pulse(".wdot", 1.4);
      tl.to("#phone", { x: DIR * -10, y: -10, duration: 0.3, ease: "back.out(2)" }, 2.0);
      tl.to("#phone", { borderColor: "#ffd0cb", duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2.0);
      hide("#h1", 3.74, 0.22);
      // 2 - Layla's question takes the headline slot; the tiles and the phone stay
      show("#who", 4.0, { y: 10 }, 0.3);
      tl.fromTo("#bub", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4, ease: inn }, 4.0);
      pulse("#qm", 5.4, 1.3);
      hide(["#who", "#bub"], 6.9, 0.22);
      // 3 - rewind to March: the wall becomes the slim strip, the page changes its fee
      tl.to("#phone", { x: DIR * 580, duration: 0.4, ease: out }, 7.2);
      tl.to("#wall", { scale: 0.3, y: -205, opacity: 0, duration: 0.5, ease: "power2.inOut" }, 7.2);
      show("#strip", 7.45, { y: 70, scale: 1.12 }, 0.4);
      show("#cardA", 7.9, { y: 50 }, 0.45);
      tl.fromTo("#strk", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn }, 9.4);
      tl.to("#vOldA", { y: -18, scale: 0.55, color: GREY, duration: 0.4, ease: "power2.inOut" }, 9.7);
      tl.fromTo("#vNewA", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4, ease: inn }, 9.8);
      pulse("#pgDot", 9.9, 2);
      // 4 - two copies: the published page and the copy in the index, not linked
      hide("#vOldA", 11.7, 0.2);
      tl.to("#cardA", { width: 448, duration: 0.6, ease: "power2.inOut" }, 11.8);
      tl.fromTo("#cardB", { opacity: 0, x: DIR * -488 }, { opacity: 1, x: 0, duration: 0.6, ease: "power2.inOut" }, 12.3);
      tl.fromTo("#cA", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 13.0);
      tl.fromTo("#cH1", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.5, ease: "none" }, 13.1);
      tl.fromTo("#cLbl", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 13.6);
      tl.fromTo(["#cH2", "#cB"], { opacity: 0 }, { opacity: 0.4, duration: 0.3 }, 13.7);
      tl.fromTo("#neq", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.5)" }, 14.2);
      hide(["#cardA", "#cardB", "#neq", "#cA", "#cH1", "#cH2", "#cB", "#cLbl"], 15.9);
      // 5 - three weeks: the timeline fills, the answers pile up, the tiles stay green
      show("#pair", 16.3, { y: 60, scale: 1.3 }, 0.4);
      show("#chipKD", 16.6, { y: -14 }, 0.3);
      show([".wk", ".sg"], 16.5, { y: 14 }, 0.3);
      tl.set("#ph", { opacity: 1 }, ${SWEEP_T});
      tl.fromTo("#ph", { x: 0 }, { x: DIR * 936, duration: ${SWEEP_D}, ease: "none" }, ${SWEEP_T});
      const PER = ${SWEEP_D} / 936;
      [0, 1, 2].forEach((i) => {
        tl.fromTo("#sg" + i, { scaleX: 0 }, { scaleX: 1, duration: 300 * PER, ease: "none" }, ${SWEEP_T} + i * 318 * PER);
        pulse(".sdot", ${SWEEP_T} + (i * 318 + 300) * PER);
      });
      const OX = ${Math.round(mx(735)) - 115}, OY = 516 - 62;
      BUB.forEach((b, i) => {
        tl.fromTo("#ab" + i, { opacity: 0, x: OX, y: OY, scale: 0.25, rotation: 0 }, { opacity: 0.92, x: b.px, y: b.py, scale: 0.62, rotation: b.pr, duration: 0.5, ease: "power2.in" }, 17.0 + (i / (BUB.length - 1)) * 2.45);
      });
      tl.fromTo("#stem", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: inn }, 19.6);
      tl.fromTo("#mark", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 19.65);
      hide("#ph", 19.8, 0.2);
      hide(["#pair", "#chipKD", "#mark", "#stem", ".wk", ".sg"], 21.3);
      // 6 - the surprise: open the Containment tile and look at what it counted
      tl.to("#st3", { opacity: 0.4, duration: 0.3 }, 21.7);
      tl.fromTo("#panel", { opacity: 0, scale: 0.3, x: ${Math.round(mx(CS[2])) - 540}, y: ${STRIP_T + STRIP_H / 2 - 820} }, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.5, ease: "power2.out" }, 21.7);
      tl.fromTo("#pnD", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 22.4);
      BUB.forEach((b, i) => {
        const t = 22.8 + i * 0.05;
        tl.to("#ab" + i, { opacity: 1, x: b.cx, y: b.cy, scale: b.cs, rotation: b.cr, duration: 0.4, ease: "power2.inOut" }, t);
        tl.to("#ab" + i + " .abS", { opacity: 1, duration: 0.15 }, t + 0.36);
        const f = 24.7 + i * 0.008;
        tl.to("#ab" + i, { borderColor: BAD, backgroundColor: "#2a1716", duration: 0.25 }, f);
        tl.to("#ab" + i + " .abB i", { backgroundColor: BAD, opacity: b.text ? 0 : 0.75, duration: 0.25 }, f);
        if (b.text) tl.to("#ab" + i + " .abX", { opacity: 1, duration: 0.25 }, f);
      });
      tl.to(["#panel", "#pile"], { opacity: 0, scale: 0.25, x: ${Math.round(mx(CS[2])) - 540}, y: ${STRIP_T + STRIP_H / 2 - 820}, duration: 0.28, ease: out }, 26.3);
      tl.to("#st3", { opacity: 1, duration: 0.2 }, 26.4);
      // 7 - the widening: every tile answers "did it answer?"; nothing answers "is it still true?"
      show("#q1", 26.8, { y: 20 }, 0.3);
      tl.fromTo("#bus", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "none" }, 26.9);
      [0, 1, 2].forEach((i) => {
        tl.fromTo("#rs" + i, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: "none" }, 27.2 + i * 0.25);
        tl.fromTo("#t7" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 27.45 + i * 0.25);
      });
      show("#q2", 28.2, { y: 24 }, 0.35);
      show("#nom", 28.5, { scale: 0.85 }, 0.35);
      hide(["#q1", "#bus", ".rs", ".t7", "#q2", "#nom"], 30.7);
      // 8 - the remedy: link the page's publishing to the index
      tl.set(".pc", { height: 300 }, 31.0);
      tl.set(".pb", { display: "none" }, 31.0);
      ${c.idxGloss ? `tl.set("#idxG", { display: "none" }, 31.0);` : ""}
      tl.set("#conn", { top: 800 }, 31.0);
      tl.set("#neq", { top: 674 }, 31.0);
      tl.fromTo(["#cardA", "#cardB"], { opacity: 0 }, { opacity: 1, duration: 0.35, ease: inn, immediateRender: false }, 31.1);
      tl.fromTo(["#cA", "#cH1", "#cLbl"], { opacity: 0 }, { opacity: 1, duration: 0.25 }, 31.1);
      tl.fromTo(["#cH2", "#cB"], { opacity: 0 }, { opacity: 0.4, duration: 0.25, immediateRender: false }, 31.1);
      tl.fromTo("#neq", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, 31.15);
      hide(["#cA", "#cH1", "#cH2", "#cB", "#cLbl"], 31.55, 0.15);
      tl.fromTo("#sA", { opacity: 1, scaleY: 0 }, { scaleY: 1, duration: 0.12, ease: "none" }, 31.6);
      tl.fromTo("#sH", { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "none" }, 31.72);
      tl.fromTo("#sB", { opacity: 1, scaleY: 0 }, { scaleY: 1, duration: 0.12, ease: "none" }, 32.17);
      tl.fromTo("#sArr", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 32.26);
      const chip = (sel, t) => tl.fromTo(sel, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, t);
      chip("#flow .k1", 32.4); chip(["#flow .ka1", "#flow .k2"], 33.0); chip(["#flow .ka2", "#flow .k3"], 33.6);
      tl.to("#vOldB", { opacity: 0, y: -30, duration: 0.25, ease: out }, 33.0);
      tl.fromTo("#vNewB", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 33.15);
      tl.set("#cardB", { borderStyle: "solid" }, 33.15);
      tl.to("#cardB", { borderColor: GOOD, duration: 0.3 }, 33.15);
      tl.to("#cardB .pt", { color: INK, duration: 0.3 }, 33.15);
      tl.to("#neq", { scaleX: 0, duration: 0.12, ease: "power1.in" }, 33.15);
      tl.set("#neq", { textContent: "${EQ}", backgroundColor: GOOD }, 33.27);
      tl.to("#neq", { scaleX: 1, duration: 0.2, ease: "back.out(2)" }, 33.28);
      tl.fromTo("#fTick", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 33.8);
      hide(["#cardA", "#cardB", "#neq", "#sA", "#sH", "#sB", "#sArr", "#flow"], 35.5);
      // 9 - the picture: 21 days against 1 day, one cell per day
      show("#bl1", 35.95, { y: 14 }, 0.3);
      tl.fromTo("#b1 .cell", { opacity: 0, scaleY: 0.4 }, { opacity: 1, scaleY: 1, duration: 0.14, ease: inn, stagger: 1.4 / ${DAYS} }, 36.1);
      show("#bl2", 37.6, { y: 14 }, 0.3);
      tl.fromTo("#b2 .cell", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 38.0);
      tl.fromTo("#bell", { opacity: 0, scale: 0, rotation: -30 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.35, ease: "back.out(3)" }, 38.2);
      // 10 - the final frame: built by 41.6 s, then still
      tl.fromTo("#pill9", { opacity: 0, x: DIR * 120, rotation: 0 }, { opacity: 1, x: 0, rotation: DIR * -4, duration: 0.3, ease: "back.out(1.6)" }, 40.5);
      const mv = "power2.inOut";
      tl.to("#bl1", { y: -38, scale: 0.85, duration: 0.45, ease: mv }, 40.7);
      tl.to("#b1", { y: -54, scaleY: ${(DAY / 150).toFixed(4)}, duration: 0.45, ease: mv }, 40.7);
      tl.to("#bl2", { y: -226, scale: 0.85, duration: 0.45, ease: mv }, 40.7);
      tl.to("#b2", { y: -242, scaleY: ${(DAY / 150).toFixed(4)}, duration: 0.45, ease: mv }, 40.7);
      tl.to("#bell", { y: -295, scale: 0.85, duration: 0.45, ease: mv }, 40.7);
      show("#f3", 41.0, { y: 24 }, 0.3);
      show("#f4", 41.2, { y: 24 }, 0.3);
      show("#f5", 41.4, { y: 16 }, 0.2);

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
  const arrow = lang === "ar" ? "←" : "→";
  const g = (s) => (s ? ` ${s}` : "");
  const tiles = `${c.tLat} · ${c.vLat} | ${c.tErr} · ${c.vErr} | ${c.tCon} · ${c.vCon} ${TRI}`;
  const tiles1 = `${c.tLat}${g(c.latGloss)} · ${c.vLat} | ${c.tErr} · ${c.vErr} | ${c.tCon}${g(c.conGloss)} · ${c.vCon} ${TRI}`;
  const flow = `${c.c1} ${arrow} ${c.c2} ${arrow} ${c.c3}`;
  const extra = {
    h3: (t) => `${t}\n${c.cardPub}: ${c.old} ${arrow} ${c.new}`,
    h4: (t) => `${t}\n${c.cardPub}: ${c.new} ${NEQ} ${c.cardIdx}${g(c.idxGloss)}: ${c.old}\n${c.notLinked}`,
    h5: (t) => `${t}\n${c.drift}${g(c.driftGloss)}\n${c.w1} · ${c.w2} · ${c.w3}\n${c.mark}`,
    h6: (t) => `${t}\n${c.def}\n${c.stamp} ${TICK} · ${c.old} ${CROSS}`,
    h7: (t) => `${t}\n${c.q1} ${TICK} ${TICK} ${TICK}\n${c.q2} ${c.noMetric}`,
    h8: (t) => `${t}\n${flow} ${TICK}\n${c.cardIdx}: ${c.new}`,
    h9: (t) => `${t}\n${c.bar1}\n${c.bar2}`,
  };
  const cues = [
    [0.1, 3.9, `${c.h1}\n${tiles1}\n${c.phoneCap}: ${c.old} ${CROSS}`],
    [4.05, 7.1, `${c.who}\n${c.qOpen}${c.q} ${c.qLast}${c.qMark}${c.qClose}\n${tiles}`],
  ];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      // The build (bars shrinking into place), then the whole final frame from the moment it is readable.
      cues.push([a + 0.05, 41.3, `${c[k]}\n${tiles} · ${c.old} ${CROSS}\n${c.bar1}\n${c.bar2}`]);
      cues.push([41.4, D - 0.2, `${c[k]}\n${c.bar1}\n${c.bar2}\n${c.remedy} ${flow}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run
  // sits in a left-to-right isolate (U+2066 ... U+2069), so digits and glosses read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the hook over three green tiles, with the customer's screenshot of the old fee on top of them.
export const coverAt = 2.8;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.0, 7.2, 11.6, 16.2, 21.6, 26.6, 31.0, 35.8, 40.2, 44.5, 49.0];
