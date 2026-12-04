// Lesson video: AI Product Management 3.3, "Please delete my data."
// Copy lives in videos/lessons/aipm-3.3.json.
// One picture carries the lesson: four stores where a delete sweep ticks row after row, and a
// fifth place (model weights) where the same sweep stops. The weights box returns in beat 5
// (where the answer is decided) and in the final frame.
import { W, H, esc, rgb, isoNum, iso } from "./kit.mjs";

const D = 49.8;
const TICK = "✓";
// Headline beats: [key, start, end]. Beat 1 (the customer's message) and beat 7 (the counter)
// have no sentence headline; h8 is the rule and stays to the end.
const HEADS = [["h2", 3.4, 8.6], ["h3", 8.6, 13.8], ["h4", 13.8, 20.6], ["h5", 20.6, 25.4], ["h6", 25.4, 34.6], ["h8", 39.8, null]];
// Store rows (px, inside #stores): open in beat 2, compressed in beat 3.
const ROW = { top: 490, h: 120, gap: 18, h2: 96, gap2: 10 };
const W5 = { top: 4 * (ROW.h2 + ROW.gap2) + 8, h: 280, mx: 58, my: 56 }; // the fifth row; mx/my = centre of its mini bubble
const SWEEP = { y0: 465, y1: ROW.top + 4 * ROW.h + 3 * ROW.gap + 12, t0: 5.2, t1: 7.4 };
// Flow of beat 5 (px, inside #flow; x measured from the start side).
const F = { pillW: 340, boxX: 516, boxW: 420, boxY: 100, boxH: 290, miniX: 286, miniY: 223 };
const CLUSTERS = [[100, 140], [232, 168], [150, 228]]; // centres inside the weights box

const rndFrom = (seed) => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
// Copy markup: [[...]] and {{...}} mark words (classes m1, m2); "|" starts the second half (class hb).
// Whole words only; a marked word keeps its closing punctuation outside the <i> that carries the style.
const mk = (s, cls) => {
  let half = 0;
  return String(s).split(/(\[\[.*?\]\]|\{\{.*?\}\}|\|)/).map((part) => {
    if (part === "|") { half = 1; return ""; }
    let m = "";
    if (part.startsWith("[[")) { m = " m1"; part = part.slice(2, -2); } else if (part.startsWith("{{")) { m = " m2"; part = part.slice(2, -2); }
    const html = esc(part).replace(/\S+/g, (w) => {
      const num = /\d/.test(w);
      let body = num ? isoNum(w) : w;
      if (m) { const p = w.match(/^(.*?)([,،.?؟:]*)$/); body = `<i>${num ? isoNum(p[1]) : p[1]}</i>${p[2]}`; }
      return `<span class="${cls}${half ? " hb" : " ha"}${m}${num ? " num" : ""}">${body}</span>`;
    });
    return m ? `<span class="mg">${html}</span>` : html;
  }).join("");
};
const plain = (s) => String(s).replace(/\[\[|\]\]|\{\{|\}\}|\|/g, "");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const sx = rtl ? -1 : 1;
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${mk(c[k], "w")}</h2>`).join("\n        ");
  const mini = `<span class="mb"></span>`;
  const stores = [c.s1, c.s2, c.s3, c.s4].map((s, i) => `<div class="srow" id="sr${i}" style="top:${i * (ROW.h + ROW.gap)}px">${mini}<span class="sl">${esc(s)}</span><span class="slot"><i class="tk">${TICK}</i></span></div>`).join("");
  // The conversation absorbed into the weights: about 40 dots across the fifth row (texture, no count).
  const r5 = rndFrom(7);
  const dots5 = Array.from({ length: 40 }, (_, i) => {
    // re-roll any dot that would land on the title, sub-line or pill (the text band at the start side)
    let x, y;
    do { x = Math.round(24 + r5() * 880); y = Math.round(16 + r5() * (W5.h - 40)); } while (x > 96 && x < 620 && y < 190);
    const s = 9 + Math.round(r5() * 5);
    return `<i class="d5" style="${S}:${x}px;top:${y}px;width:${s}px;height:${s}px" data-x="${sx * (W5.mx - x)}" data-y="${W5.my - y}"></i>`;
  }).join("");
  const rk = rndFrom(23);
  const kdots = CLUSTERS.map(([cx, cy], k) => Array.from({ length: 9 }, () => {
    const a = rk() * Math.PI * 2, d = 8 + rk() * 40, x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.7);
    return `<i class="kd k${k}" style="${S}:${x}px;top:${y}px" data-x="${sx * (cx - x)}" data-y="${cy - y}"></i>`;
  }).join("")).join("");
  const rf = rndFrom(41);
  const fdots = Array.from({ length: 26 }, () => `<i class="fd" style="left:${Math.round(4 + rf() * 90)}%;top:${Math.round(32 + rf() * 60)}%"></i>`).join("");
  const minis = [0, 1, 2].map((i) => `<span class="mb fm" id="fm${i}"></span>`).join("");
  const pills = [0, 1, 2, 3, 4].map((i) => `<span class="qp${i === 3 ? " big" : ""}" id="qp${i}">${esc(c.qmark)}</span>`).join("");
  const fchip = (s) => `<div class="fc"><span>${esc(s)}</span><i class="tk">${TICK}</i></div>`;
  const rline = (n, s) => `<div class="rl"><b>${n}</b><span>${esc(s)}</span></div>`;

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
      i { font-style: normal; }
      .mg { white-space: nowrap; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h3 .m1 { color: var(--warn); }
      #h8 { text-align: center; } #h8 .m1 i { color: var(--c); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      /* the record of one customer's conversation: a miniature chat bubble */
      .mb { display: block; flex: none; width: 56px; height: 44px; border-radius: 14px; border-end-start-radius: 3px; border: 3px solid var(--c); background: linear-gradient(var(--c), var(--c)) 50% 11px / 28px 4px no-repeat, linear-gradient(var(--c), var(--c)) 50% 22px / 28px 4px no-repeat, rgba(var(--c-rgb), 0.14); }
      /* 1 - the customer's message */
      #sender { left: 72px; right: 72px; top: 330px; text-align: start; padding-inline-start: 60px; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #cb { ${S}: 72px; top: 400px; max-width: 900px; padding: ${rtl ? "44px 60px 52px" : "50px 56px"}; border-radius: 44px; border-end-start-radius: 8px; background: var(--panel); border: 4px solid var(--c); font-size: ${rtl ? 84 : 88}px; line-height: ${rtl ? 1.35 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .hk { left: 72px; right: 72px; text-align: center; font-size: ${rtl ? 74 : 76}px; line-height: 1.2; font-weight: 800; color: var(--bad); }
      #hk1 { top: 880px; } #hk2 { top: ${rtl ? 990 : 978}px; }
      /* 2-3 - four stores, then a fifth place */
      #stores { position: absolute; left: 72px; right: 72px; top: ${ROW.top}px; height: 700px; }
      .srow { position: absolute; left: 0; right: 0; height: ${ROW.h}px; border-radius: 18px; background: var(--panel); border: 3px solid var(--line); display: flex; align-items: center; gap: 24px; padding: 0 30px; opacity: 0; }
      .sl { flex: 1; font-size: ${rtl ? 44 : 44}px; font-weight: 700; white-space: nowrap; }
      .slot { flex: none; width: 56px; height: 56px; border-radius: 50%; border: 3px dashed #4a505b; display: flex; align-items: center; justify-content: center; }
      .slot .tk { font-size: 40px; line-height: 1; opacity: 0; }
      #sweep { position: absolute; left: 72px; right: 72px; top: 0; height: 6px; border-radius: 3px; background: var(--c); box-shadow: 0 0 22px 4px rgba(var(--c-rgb), 0.55); opacity: 0; }
      #w5 { left: 0; right: 0; top: ${W5.top}px; height: ${W5.h}px; border-radius: 22px; background: rgba(var(--c-rgb), 0.06); border: 4px dashed var(--c); padding: 30px 30px; display: flex; align-items: flex-start; gap: 24px; }
      #w5 > * { position: relative; z-index: 1; }
      #w5 .d5 { position: absolute; z-index: 0; border-radius: 50%; background: var(--c); opacity: 0; display: block; }
      #w5 .txt { flex: 1; display: flex; flex-direction: column; align-items: flex-start; }
      #w5 .t1 { font-size: ${rtl ? 48 : 48}px; line-height: 1.2; font-weight: 800; }
      #w5 .t2 { font-size: ${rtl ? 34 : 34}px; line-height: 1.35; font-weight: 600; color: #c9cdd4; }
      .t2 bdi, .sl bdi { font-family: "Inter", sans-serif; }
      .nobtn { display: inline-block; padding: 6px 22px 8px; border-radius: 999px; border: 3px solid var(--bad); background: #24161a; color: var(--bad); font-size: ${rtl ? 34 : 34}px; font-weight: 800; white-space: nowrap; }
      #noBtn { margin-top: 26px; opacity: 0; }
      #w5 .side { flex: none; display: flex; align-items: center; gap: 20px; margin-top: 22px; }
      #ghost { position: relative; padding: 12px 34px 14px; border-radius: 16px; border: 3px dashed #8a909a; color: #c9cdd4; font-size: ${rtl ? 36 : 34}px; font-weight: 700; opacity: 0; }
      #strike { position: absolute; inset: -3px; border-radius: 16px; background: linear-gradient(to top right, transparent calc(50% - 2.5px), #c9cdd4 calc(50% - 2.5px), #c9cdd4 calc(50% + 2.5px), transparent calc(50% + 2.5px)); opacity: 0; }
      .circ { display: block; flex: none; width: 60px; height: 60px; border-radius: 50%; border: 4px dashed #8a909a; }
      #w5 .circ { opacity: 0; }
      /* 4 - the proposal */
      #card { left: 72px; right: 72px; top: 560px; padding: 62px 46px 54px; border-radius: 26px; background: var(--panel); border: 3px solid var(--line); border-${S}: 12px solid var(--c); transform-origin: 50% 0; }
      #cardBody { font-size: ${rtl ? 68 : 76}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #pitch { margin-top: 36px; padding: 26px 24px 28px; border-radius: 16px; background: #262a33; color: var(--c); font-size: ${rtl ? 54 : 46}px; white-space: nowrap; line-height: 1.25; font-weight: 600; opacity: 0; }
      #badge { position: absolute; ${E}: 28px; top: -36px; padding: 10px 26px 12px; border-radius: 999px; border: 3px solid var(--good); background: #16251f; color: var(--good); font-size: ${rtl ? 38 : 38}px; font-weight: 800; display: flex; align-items: center; gap: 14px; white-space: nowrap; opacity: 0; }
      #badge i { display: block; width: 18px; height: 18px; border-radius: 50%; background: var(--good); }
      /* 5 - where the delete answer is decided */
      #flow { position: absolute; left: 72px; right: 72px; top: 784px; height: 400px; }
      #flag { ${E}: 0; top: 0; width: ${F.boxW}px; text-align: center; padding: 12px 10px 14px; border-radius: 16px; border: 3px solid var(--warn); background: #2a2415; color: var(--warn); font-size: ${rtl ? 38 : 38}px; font-weight: 800; white-space: nowrap; }
      #fpill { ${S}: 0; top: ${F.boxY + F.boxH / 2 - 52}px; width: ${F.pillW}px; height: 104px; border-radius: 52px; background: var(--panel); border: 3px solid #4a505b; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 40 : 38}px; font-weight: 700; white-space: nowrap; }
      #farrow { position: absolute; ${S}: ${F.pillW + 14}px; top: ${F.boxY + F.boxH / 2 - 4}px; width: ${F.boxX - F.pillW - 28}px; height: 8px; background: var(--c); border-radius: 4px; transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; }
      #farrow::after { content: ""; position: absolute; inset-inline-end: -4px; top: -12px; border-block: 16px solid transparent; border-inline-start: 26px solid var(--c); }
      #fbox { ${E}: 0; top: ${F.boxY}px; width: ${F.boxW}px; height: ${F.boxH}px; border-radius: 22px; background: #1a1922; border: 4px dashed var(--c); padding: 22px 26px; }
      #fbox .t1 { font-size: ${rtl ? 44 : 44}px; line-height: 1.2; font-weight: 800; position: relative; z-index: 1; }
      .kd { position: absolute; display: block; width: 12px; height: 12px; margin: -6px; border-radius: 50%; background: var(--c); opacity: 0; }
      #fcirc { position: absolute; ${E}: 22px; bottom: 22px; opacity: 0; }
      .fm { position: absolute; ${S}: ${F.miniX}px; top: ${F.miniY}px; opacity: 0; }
      /* 6 - Sara's question */
      #sb { left: 72px; right: 72px; top: 384px; padding: ${rtl ? "34px 44px 42px" : "40px 46px 44px"}; border-radius: 40px; border-end-end-radius: 8px; background: #26221a; border: 4px solid var(--warn); font-size: ${rtl ? 52 : 52}px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 600; transform-origin: ${rtl ? "0" : "100%"} 100%; }
      .qw { display: inline-block; opacity: 0; }
      #sb .m1 i { border-bottom: 5px solid rgba(var(--c-rgb), 0); }
      /* 7 - five questions, no answers */
      #tiles { position: absolute; left: 72px; right: 72px; top: 200px; display: flex; gap: 24px; }
      .tile { flex: 1; height: 212px; border-radius: 24px; padding: ${rtl ? "6px 28px" : "16px 28px"}; opacity: 0; }
      .tile small { display: block; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 700; color: var(--ink); margin-bottom: ${rtl ? 22 : 6}px; }
      .tile div { display: flex; align-items: baseline; gap: 18px; }
      .tile b { font-family: "Inter", sans-serif; font-size: 120px; line-height: 1.02; font-weight: 800; }
      .tile span { font-size: ${rtl ? 44 : 44}px; font-weight: 700; }
      #tileA { border: 4px solid var(--warn); background: #26221a; } #tileA b, #tileA span { color: var(--warn); }
      #tileB { border: 4px solid var(--bad); background: #24161a; } #tileB b, #tileB span { color: var(--bad); }
      #qps { position: absolute; ${S}: 72px; top: 428px; width: 456px; height: 76px; display: flex; align-items: center; justify-content: center; gap: 14px; }
      .qp { width: 60px; height: 60px; border-radius: 50%; border: 3px solid var(--warn); background: #2a2415; color: var(--warn); font-family: ${font}; font-size: ${rtl ? 48 : 36}px; line-height: 1; font-weight: 800; display: flex; align-items: center; justify-content: center; opacity: 0; }
      .qp.big { width: 74px; height: 74px; font-size: ${rtl ? 58 : 46}px; background: rgba(242,184,75,0.3); }
      #verdict { left: 72px; right: 72px; top: 530px; text-align: center; font-size: ${rtl ? 44 : 44}px; font-weight: 600; color: var(--muted); }
      #stampWrap { position: absolute; left: 40px; right: 40px; top: 850px; display: flex; justify-content: center; }
      #stamp { padding: 26px 44px 30px; border: 9px double var(--bad); border-radius: 22px; color: var(--bad); background: #24161a; font-size: ${rtl ? 76 : 80}px; white-space: nowrap; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.01em"}; line-height: 1.1; text-align: center; opacity: 0; }
      #stamp small { display: block; margin-top: 8px; font-size: ${rtl ? 44 : 44}px; line-height: 1.25; font-weight: 700; letter-spacing: 0; }
      /* 8 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 372 : 356}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 20 : 20}px; }
      #final > * { opacity: 0; }
      #fp { align-self: stretch; display: flex; gap: 18px; height: ${rtl ? 250 : 244}px; }
      .fgrid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
      .fc { border-radius: 16px; border: 3px solid var(--good); background: #16251f; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 16px; font-size: ${rtl ? 31 : 30}px; line-height: 1.2; font-weight: 700; opacity: 0; }
      .fc .tk { font-size: 34px; }
      #fw { position: relative; width: 322px; border-radius: 18px; border: 4px solid var(--bad); background: #1a1922; padding: 14px 10px 14px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; opacity: 0; overflow: hidden; }
      #fw > * { position: relative; z-index: 1; }
      #fw .fd { position: absolute; z-index: 0; display: block; width: 8px; height: 8px; border-radius: 50%; background: var(--c); opacity: 0.4; }
      #fw .t1 { font-size: ${rtl ? 36 : 36}px; line-height: 1.2; font-weight: 800; white-space: nowrap; }
      #fw .circ { width: 54px; height: 54px; background: #1a1922; }
      #fw .nobtn { font-size: ${rtl ? 31 : 30}px; padding: 4px 16px 6px; }
      #fr { align-self: stretch; padding: ${rtl ? "14px 26px 16px" : "18px 26px 20px"}; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); border-${S}: 10px solid var(--c); }
      #fr .rh { font-size: ${rtl ? 34 : 34}px; line-height: 1.3; font-weight: 800; color: var(--warn); margin-bottom: 6px; }
      .rl { display: flex; gap: 14px; font-size: ${rtl ? 35 : 34}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; padding: ${rtl ? 1 : 4}px 0; opacity: 0; }
      .rl b { flex: none; font-family: "Inter", sans-serif; font-weight: 800; color: var(--c); }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "10px 22px 14px" : "14px 22px 16px"}; border-radius: 18px; background: rgba(242,184,75,0.12); border: 3px solid var(--warn); color: var(--ink); font-size: ${rtl ? 38 : 40}px; line-height: ${rtl ? 1.4 : 1.22}; font-weight: 800; text-wrap: balance; }
      .ask .m1 i { color: var(--c); }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 7px; }
      .chip { padding: 6px 24px 8px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 7px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.28; text-align: center; color: var(--muted); }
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
        <div class="abs" id="cb">${esc(c.quote)}</div>
        <div class="abs hk" id="hk1">${esc(c.hook1)}</div>
        <div class="abs hk" id="hk2">${esc(c.hook2)}</div>

        <div id="stores">
          ${stores}
          <div class="abs" id="w5">
            ${dots5}
            ${mini}
            <div class="txt"><div class="t1">${esc(c.wTitle)}</div><div class="t2">${iso(c.wSub)}</div><span class="nobtn" id="noBtn">${esc(c.noBtn)}</span></div>
            <div class="side"><div id="ghost">${esc(c.ghost)}<span id="strike"></span></div><span class="circ"></span></div>
          </div>
        </div>
        <div id="sweep"></div>

        <div class="abs" id="card">
          <div id="badge"><i></i><span>${esc(c.badge)}</span></div>
          <div id="cardBody">${esc(c.cardBody)}</div>
          <div id="pitch">${esc(c.pitch)}</div>
        </div>

        <div id="flow">
          <div class="abs" id="flag">${esc(c.flag)}</div>
          <div class="abs" id="fpill">${esc(c.fFrom)}</div>
          <div id="farrow"></div>
          <div class="abs" id="fbox"><div class="t1">${esc(c.wTitle)}</div>${kdots}<span class="circ" id="fcirc"></span></div>
          ${minis}
        </div>

        <div class="abs" id="sb">${mk(c.question, "qw")}</div>

        <div id="tiles">
          <div class="tile" id="tileA"><small>${esc(c.t1Name)}</small><div><b id="nA">0</b><span>${esc(c.t1Word)}</span></div></div>
          <div class="tile" id="tileB"><small>${esc(c.t2Name)}</small><div><b>0</b><span>${esc(c.t2Word)}</span></div></div>
        </div>
        <div id="qps">${pills}</div>
        <div class="abs" id="verdict">${esc(c.verdict)}</div>
        <div id="stampWrap"><div id="stamp" data-layout-allow-overlap>${esc(c.stamp)}<small data-layout-allow-overlap>${iso(c.stampSub).replace(/<bdi/g, "<bdi data-layout-allow-overlap")}</small></div></div>

        <div id="final">
          <div id="fp" style="opacity:1">
            <div class="fgrid">${fchip(c.s1)}${fchip(c.s2)}${fchip(c.s3)}${fchip(c.s4f)}</div>
            <div id="fw">${fdots}<div class="t1">${esc(c.wTitle)}</div><span class="circ"></span><span class="nobtn">${esc(c.noBtn)}</span></div>
          </div>
          <div id="fr"><div class="rh">${esc(c.remedy)}</div>${rline(1, c.r1)}${rline(2, c.r2)}${rline(3, c.r3)}</div>
          <div class="ask" id="fa">${mk(c.ask, "aw")}</div>
          <div class="meta" id="fm">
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
      const C = "${v.color}", GOOD = "#6cc4a0", BAD = "#ff6b5e";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, from = 0.5, dur = 0.3) => tl.fromTo(sel, { opacity: 0, scale: from }, { opacity: 1, scale: 1, duration: dur, ease: "back.out(2.5)" }, t);
      const shake = (sel, t, px = 8, rep = 3) => tl.fromTo(sel, { x: 0 }, { x: px, duration: 0.05, yoyo: true, repeat: rep, ease: "sine.inOut", immediateRender: false }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 (0-3.4) - one message, alone on the screen; then the hook in red
      tl.set("#sender", { opacity: 1 }, 0);
      tl.fromTo("#cb", { opacity: 1, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      show("#hk1", 1.3, { y: 20 }, 0.3);
      show("#hk2", 2.0, { y: 20 }, 0.3);
      tl.to("#cb", { borderColor: BAD, duration: 0.2 }, 2.0);
      shake("#cb", 2.05, 10);
      hide(["#hk1", "#hk2", "#sender"], 3.1);
      // 2 (3.4-8.6) - the request docks; four stores; the delete sweep ticks them one by one
      tl.to("#cb", { scale: 0.32, y: -32, borderColor: C, duration: 0.45, ease: "power2.inOut" }, 3.4);
      tl.fromTo(".srow", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.07 }, 4.0);
      tl.fromTo("#sweep", { opacity: 0, y: ${SWEEP.y0} }, { opacity: 1, y: ${SWEEP.y0}, duration: 0.15 }, ${SWEEP.t0 - 0.15});
      tl.to("#sweep", { y: ${SWEEP.y1}, duration: ${SWEEP.t1 - SWEEP.t0}, ease: "none" }, ${SWEEP.t0});
      [0, 1, 2, 3].forEach((i) => {
        const yc = ${ROW.top} + i * ${ROW.h + ROW.gap} + ${ROW.h / 2};
        const t = ${SWEEP.t0} + (yc - ${SWEEP.y0}) / ${(SWEEP.y1 - SWEEP.y0) / (SWEEP.t1 - SWEEP.t0)};
        tl.to("#sr" + i + " .mb", { scale: 0, opacity: 0, duration: 0.25, ease: out }, t - 0.12);
        tl.to("#sr" + i, { borderColor: GOOD, duration: 0.2 }, t);
        tl.to("#sr" + i + " .slot", { borderColor: GOOD, duration: 0.2 }, t);
        tl.fromTo("#sr" + i + " .tk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t);
      });
      // 3 (8.6-13.8) - a fifth place, where the same sweep stops
      [0, 1, 2, 3].forEach((i) => tl.to("#sr" + i, { y: -i * ${ROW.h + ROW.gap - ROW.h2 - ROW.gap2}, height: ${ROW.h2}, opacity: 0.75, duration: 0.35, ease: "power2.inOut" }, 8.7));
      tl.to("#sweep", { y: ${ROW.top + W5.top - 12}, duration: 0.35, ease: "power2.inOut" }, 8.7);
      show("#w5", 9.0, { y: 60 }, 0.45);
      tl.to("#sweep", { y: ${ROW.top + W5.top - 3}, duration: 0.15, ease: "power2.in" }, 9.8);
      shake("#sweep", 9.95, 9, 5);
      tl.to("#sweep", { backgroundColor: BAD, boxShadow: "0 0 22px 4px rgba(255,107,94,0.55)", duration: 0.15 }, 9.95);
      tl.to("#sweep", { opacity: 0, duration: 0.2 }, 10.1);
      tl.to("#w5 .mb", { opacity: 0, duration: 0.2 }, 10.3);
      document.querySelectorAll(".d5").forEach((d, i) => tl.fromTo(d, { opacity: 0, x: +d.dataset.x, y: +d.dataset.y, scale: 0.4 }, { opacity: 0.65, x: 0, y: 0, scale: 1, duration: 0.5, ease: "power2.out" }, 10.3 + i * 0.006));
      tl.to("#w5", { borderColor: BAD, duration: 0.2 }, 10.5);
      tl.set("#w5", { borderStyle: "solid" }, 10.5);
      tl.fromTo("#ghost", { opacity: 0 }, { opacity: 0.8, duration: 0.07, yoyo: true, repeat: 3, ease: "none" }, 10.8);
      tl.to("#ghost", { opacity: 0.45, duration: 0.15 }, 11.08);
      tl.to("#strike", { opacity: 1, duration: 0.15 }, 11.12);
      pop("#w5 .circ", 10.95);
      pop("#noBtn", 11.3, 0.7);
      tl.to("#cb", { x: ${sx * -900}, opacity: 0, duration: 0.3, ease: out }, 13.5);
      // 4 (13.8-20.6) - today's pitch, and the man who likes it
      tl.to("#stores", { x: ${sx * -1100}, opacity: 0, duration: 0.4, ease: out }, 13.8);
      show("#card", 14.2, { y: 80 }, 0.45);
      tl.to("#cardBody", { opacity: 1, duration: 0.3 }, 14.4);
      tl.fromTo("#pitch", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 16.4);
      tl.fromTo("#badge", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 18.0);
      // 5 (20.6-25.4) - where the delete answer is decided: transcripts flow into the weights
      tl.to("#card", { y: -160, scale: 0.76, duration: 0.45, ease: "power2.inOut" }, 20.65);
      show("#fpill", 21.0, { x: ${sx * -30}, y: 0 }, 0.3);
      tl.fromTo("#farrow", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 21.15);
      show("#fbox", 21.3, { scale: 0.9, y: 0 }, 0.3);
      ${JSON.stringify(CLUSTERS)}.forEach(([cx, cy], i) => {
        const t = 21.6 + i * 0.35;
        tl.fromTo("#fm" + i, { opacity: 0, x: 0, y: 0, scale: 1 }, { opacity: 1, duration: 0.08 }, t);
        tl.to("#fm" + i, { x: ${sx} * (${F.boxX} + cx - 28 - ${F.miniX}), y: ${F.boxY} + cy - 22 - ${F.miniY}, duration: 0.36, ease: "power1.in" }, t + 0.04);
        tl.to("#fm" + i, { opacity: 0, scale: 0.3, duration: 0.1 }, t + 0.4);
        document.querySelectorAll(".k" + i).forEach((d) => tl.fromTo(d, { opacity: 0, x: +d.dataset.x, y: +d.dataset.y, scale: 0.3 }, { opacity: 0.85, x: 0, y: 0, scale: 1, duration: 0.3, ease: "power2.out" }, t + 0.4));
      });
      pop("#flag", 23.05, 0.6);
      pop("#fcirc", 23.2);
      // 6 (25.4-34.6) - a different speaker: Sara's question, at reading pace
      hide("#card", 25.4, 0.3);
      tl.to("#flow", { opacity: 0.3, y: 44, duration: 0.4, ease: "power2.inOut" }, 25.4);
      show("#sb", 26.0, { x: ${sx * 200}, y: 0 }, 0.35);
      tl.fromTo("#sb .ha", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2, ease: inn, stagger: 0.15 }, 26.2);
      tl.fromTo("#sb .hb", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2, ease: inn, stagger: 0.16 }, 28.4);
      tl.to("#sb .m1 i", { borderBottomColor: C, duration: 0.3 }, 28.0);
      tl.to("#sb .m2 i", { color: BAD, duration: 0.3 }, 30.3);
      tl.to("#fbox", { borderColor: BAD, duration: 0.2, yoyo: true, repeat: 1 }, 30.4);
      tl.to("#flow", { opacity: 0.65, duration: 0.2, yoyo: true, repeat: 1 }, 30.4);
      tl.to("#sb", { scale: 0.4, opacity: 0, duration: 0.28, ease: out }, 34.3);
      hide("#flow", 34.3);
      // 7 (34.6-39.8) - five questions, no answers; the proposal is stamped
      show("#tileA", 34.7, { y: -30 }, 0.3);
      show("#tileB", 34.7, { y: -30 }, 0.3);
      [0, 1, 2, 3, 4].forEach((i) => {
        const t = 35.1 + i * 0.18;
        tl.set("#nA", { textContent: String(i + 1) }, t);
        pop("#qp" + i, t, 0.3, 0.2);
        shake("#tileB", t, 6, 1);
      });
      show("#verdict", 36.2, { y: 10 }, 0.35);
      tl.fromTo("#card", { opacity: 0, y: 170, scale: 1 }, { opacity: 0.6, y: 130, scale: 1, duration: 0.4, ease: inn }, 34.9);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9, rotation: ${rtl ? 6 : -6} }, { opacity: 1, scale: 1, rotation: ${rtl ? 6 : -6}, duration: 0.45, ease: "back.out(2)" }, 37.6);
      tl.to("#badge", { borderColor: "#5a606b", color: "#9aa0aa", backgroundColor: "#22252c", duration: 0.25 }, 37.65);
      tl.to("#badge i", { backgroundColor: "#9aa0aa", duration: 0.25 }, 37.65);
      tl.to("#card", { border${rtl ? "Right" : "Left"}Color: BAD, duration: 0.25 }, 37.65);
      shake("#card", 37.7, 8);
      hide(["#tileA", "#tileB", ".qp", "#verdict", "#card", "#stamp"], 39.5);
      // 8 (39.8-49.8) - the final frame: built by 43.0, then nothing moves
      tl.fromTo(".fc", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)", stagger: 0.08 }, 40.1);
      show("#fw", 40.6, { scale: 0.9, y: 0 }, 0.35);
      show("#fr", 41.6, { y: 16 }, 0.25);
      document.querySelectorAll(".rl").forEach((r, i) => tl.fromTo(r, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.22, ease: inn }, 41.8 + i * 0.25));
      show("#fa", 42.5, { y: 16 }, 0.25);
      show("#fm", 42.78, { y: 10 }, 0.2);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], arrow = lang === "ar" ? "←" : "→";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const cues = [
    [0.1, 3.3, `${c.sender}: ${c.quote}\n${c.hook1} ${c.hook2}`],
    [3.45, 8.5, `${c.h2}\n${[c.s1, c.s2, c.s3, c.s4].map((s) => `${s} ${TICK}`).join(" · ")}`],
    [8.65, 13.7, `${plain(c.h3)}\n${c.wTitle} · ${c.wSub}\n${c.noBtn}`],
    [13.85, 20.5, `${c.h4}\n${c.cardBody}\n${c.pitch} · ${c.badge}`],
    [20.65, 25.3, `${c.h5}\n${c.fFrom} ${arrow} ${c.wTitle} · ${c.flag}`],
    [25.45, 34.5, `${c.h6}\n${plain(c.question)}`],
    [34.7, 39.7, `${c.t1Name} 5 ${c.t1Word} · ${c.t2Name} 0 ${c.t2Word}\n${c.verdict}\n${c.stamp} ${c.stampSub}`],
    [39.85, 41.5, `${plain(c.h8)}\n${[c.s1, c.s2, c.s3, c.s4f].map((s) => `${s} ${TICK}`).join(" · ")} | ${c.wTitle}: ${c.noBtn}`],
    [41.6, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${plain(c.ask)}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the customer's message with the hook in red beneath it.
export const coverAt = 2.8;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.4, 8.6, 13.8, 20.6, 25.4, 34.6, 39.8, 43.0, 49.8];
