// Lesson video: AI Product Management 3.2, "Six months of learning. Blind to new fraud."
// Copy lives in videos/lessons/aipm-3.2.json.
// One diagram carries beats 3 to 9: a gate (the model) sorts a stream into two lanes of equal
// height. The upper lane (flagged) earns labels that loop back into the gate; the lower lane
// (unflagged) earns nothing, until a random sample is lifted out of it in beat 9.
import { W, H, esc, rgb, isoNum, iso } from "./kit.mjs";

const D = 48.6;
const TICK = "✓", CROSS = "✗";
// Headline beats: [key, start, end]. h8 is the rule: it leaves for beat 9 and returns for the final frame.
const HEADS = [
  ["h1", 0, 4.8], ["h2", 4.8, 8.4], ["h3", 8.4, 12.4], ["h4", 12.4, 16], ["h5", 16, 19.6], ["h6", 19.6, 23.6],
  ["h7", 23.6, 28.4], ["h8", 28.4, 32.4], ["h9", 32.4, 38.2],
];
// Diagram geometry (px, English layout; Arabic mirrors every x).
const G = {
  gate: { x: 130, y: 715, w: 200, h: 200 }, box: { x: 708, y: 650, w: 300, h: 220 },
  laneX: 370, laneW: 638, upY: 640, lowY: 990, midY: 815, bandH: 150,
  icoA: 500, icoT: 640, tagX: 800, chipX: 846, chipW: 150, arrowX: 921, arcY: 480,
  ops: { x: 560, y: 1122, w: 448, h: 140 },
};
const V = 330;      // px per second along the lanes
const LANE0 = 0.9;  // seconds from entering the frame to the start of a lane
const TAG0 = 10.9, TAGP = 0.7, TAGN = 39; // labels riding the return arrow: first, period, count
const PICKS = [[33.4, 620, "dot"], [34.0, 900, "dot"], [34.6, 760, "dia"]]; // the random sample: [time, x, shape]

// The stream: identical grey dots, never counted, half lifted by the gate in no fixed pattern.
function stream() {
  let seed = 11;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const special = [
    { s: 20.0, f: "l", k: "dia", call: true }, { s: 22.4, f: "l", k: "dia" }, { s: 25.2, f: "l", k: "dia" },
    { s: 29.9, f: "l", k: "dia" }, { s: 35.7, f: "l", k: "dia" },
    ...PICKS.map(([T, x, k]) => ({ s: T - (x - G.laneX - 30) / V - LANE0, f: "l", k, pick: [T, x] })),
  ];
  const out = [...special];
  const last = [];
  for (let i = 0, t = 8.6; t < 37.6; i++, t = 8.6 + i * 0.19) {
    if (special.some((d) => Math.abs(d.s - t) < 0.14)) continue;
    let f = i === 0 ? "u" : rnd() < 0.5 ? "u" : "l";
    if (last.length >= 2 && last[0] === f && last[1] === f) f = f === "u" ? "l" : "u";
    last.unshift(f); last.length = Math.min(last.length, 2);
    out.push({ s: Math.round(t * 1000) / 1000, f, k: "dot" });
  }
  return out.sort((a, b) => a.s - b.s).map((d) => ({ ...d, s: Math.round(d.s * 1000) / 1000 }));
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1;
  const mx = (x) => (rtl ? W - x : x);              // a point
  const lf = (x, w) => (rtl ? W - x - w : x);       // the left edge of a box
  const ARW = rtl ? "←" : "→";
  // Whole words; [[...]] marks the accent phrase; numbers sit in a left-to-right isolate.
  const fmt = (t) => (/\d/.test(t) ? isoNum(esc(t)) : esc(t));
  const mark = (s, cls) => {
    let on = false;
    return s.split("\n").map((line) => line.split(/\s+/).filter(Boolean).map((tok) => {
      let html = "", rest = tok;
      for (;;) {
        const i = rest.indexOf(on ? "]]" : "[[");
        const part = i < 0 ? rest : rest.slice(0, i);
        if (part) html += on ? `<span class="hl">${fmt(part)}</span>` : fmt(part);
        if (i < 0) break;
        on = !on; rest = rest.slice(i + 2);
      }
      return `<span class="${cls}${/\d/.test(tok) ? " num" : ""}">${html}</span>`;
    }).join(" ")).join("<br>");
  };
  const plain = (s) => s.replace(/\[\[|\]\]/g, "").replace(/\n/g, " ");
  const QM = rtl ? "؟" : "?";
  const headHtml = (k) => {
    if (k === "h4") {
      const m = mark(c.h4, "w"), cut = m.lastIndexOf('<span class="w');
      return `${m.slice(0, cut)}<span class="nw">${m.slice(cut)}<span class="w qm">${QM}</span></span>`;
    }
    if (k === "h5") return c.h5.split(/(?<=\.)\s+/).map((s, i) => `<span class="s${i}">${mark(s, "w")}</span>`).join(" ");
    return mark(c[k], "w");
  };
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${headHtml(k)}</h2>`).join("\n        ");

  const DOTS = stream();
  const shape = (d, id) => d.k === "dia"
    ? `<div class="dia" id="${id}"><i></i>${d.call && id[0] === "l" ? `<span class="call" id="call"><u></u>${esc(c.callout)}</span>` : ""}</div>`
    : `<div class="dot${d.f === "u" && id[0] === "l" ? " amb" : ""}" id="${id}"></div>`;
  const inHtml = DOTS.map((d, i) => shape(d, "i" + i)).join("");
  const upHtml = DOTS.map((d, i) => (d.f === "u" ? shape(d, "l" + i) : "")).join("");
  const lowHtml = DOTS.map((d, i) => (d.f === "l" ? shape(d, "l" + i) : "")).join("");
  const tags = Array.from({ length: TAGN }, (_, i) => `<div class="rtag" id="rt${i}"></div>`).join("");

  const g = G.gate, o = G.ops;
  const upTop = G.upY - G.bandH / 2, lowTop = G.lowY - G.bandH / 2;
  // The loop: from the label chip, over the top, back down into the gate.
  const loopPath = `M ${mx(G.arrowX)} ${upTop - 12} V ${G.arcY + 44} Q ${mx(G.arrowX)} ${G.arcY} ${mx(G.arrowX - 44)} ${G.arcY} H ${mx(g.x + 100 + 44)} Q ${mx(g.x + 100)} ${G.arcY} ${mx(g.x + 100)} ${G.arcY + 44} V ${g.y - 28}`;
  const loopHead = `${mx(g.x + 100) - 17},${g.y - 30} ${mx(g.x + 100) + 17},${g.y - 30} ${mx(g.x + 100)},${g.y - 6}`;
  // The remedy's way back: under the lower lane, into the gate from below.
  const backY = o.y + o.h / 2;
  const backPath = `M ${mx(o.x - 6)} ${backY} H ${mx(g.x + 100 + 44)} Q ${mx(g.x + 100)} ${backY} ${mx(g.x + 100)} ${backY - 44} V ${g.y + g.h + 28}`;
  const backHead = `${mx(g.x + 100) - 15},${g.y + g.h + 30} ${mx(g.x + 100) + 15},${g.y + g.h + 30} ${mx(g.x + 100)},${g.y + g.h + 8}`;
  const at = (x, y) => `left:${mx(x)}px;top:${y}px`;
  const mini = (row) => `<svg class="fsvg" width="230" height="62" viewBox="0 0 230 62">${row === 1
    ? `<circle cx="38" cy="40" r="8" fill="#8a909b" stroke="#f2b84b" stroke-width="4"/><circle cx="88" cy="40" r="8" fill="#8a909b" stroke="#f2b84b" stroke-width="4"/><circle cx="138" cy="40" r="9" fill="#6cc4a0"/><rect x="174" y="28" width="48" height="24" rx="7" fill="#6cc4a0"/><path d="M 198 22 C 176 -2, 60 -2, 16 20" fill="none" stroke="${v.color}" stroke-width="5" stroke-linecap="round"/><polygon points="4,30 24,26 14,10" fill="${v.color}"/>`
    : `<circle cx="38" cy="36" r="8" fill="#8a909b"/><rect x="78" y="26" width="20" height="20" fill="#ff6b5e" transform="rotate(45 88 36)"/><circle cx="138" cy="36" r="8" fill="#8a909b"/><rect x="174" y="24" width="48" height="24" rx="7" fill="none" stroke="#7d838e" stroke-width="3" stroke-dasharray="7 5"/>`}</svg>`;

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
      .hl { display: inline-block; color: var(--c); }
      .nw { white-space: nowrap; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1 { opacity: 1; } #h1 .w { opacity: 1; } #h1 .hl { color: var(--bad); }
      #h4 .qm { color: var(--c); margin-inline-start: ${rtl ? 2 : 10}px; }
      #h8 { text-align: center; font-size: ${rtl ? 54 : 58}px; transform-origin: 50% 0; }
      #h9 { top: ${rtl ? 226 : 212}px; font-size: ${rtl ? 56 : 58}px; }
      .abs { position: absolute; opacity: 0; }
      .ctr { white-space: nowrap; }
      .lat { font-family: "Inter", sans-serif; }
      .mk { font-family: "Inter", "DejaVu Sans", sans-serif; font-weight: 800; }
      /* 1 - the phone and the alert card */
      #phone { position: absolute; left: 260px; top: 420px; width: 560px; height: 720px; border-radius: 60px; border: 5px solid #4a505b; background: #15171c; }
      #notch { position: absolute; left: 205px; top: 24px; width: 140px; height: 14px; border-radius: 7px; background: #4a505b; }
      #acard { position: absolute; left: 34px; right: 34px; top: 132px; border-radius: 28px; background: var(--panel); border: 2px solid #3a3f48; overflow: hidden; }
      #acap { height: 84px; background: var(--warn); color: #131519; display: flex; align-items: center; padding: 0 30px; font-size: ${rtl ? 40 : 40}px; font-weight: 800; }
      #abody { padding: 30px 30px 34px; }
      .gbar { height: 22px; border-radius: 11px; background: #3a3f48; margin-bottom: 18px; }
      .pbtn { height: 92px; border-radius: 46px; display: flex; align-items: center; justify-content: center; gap: 14px; font-size: ${rtl ? 38 : 38}px; font-weight: 800; white-space: nowrap; }
      #yes { border: 4px solid var(--ink); margin-top: 34px; }
      #yesTick { opacity: 0; }
      #no { border: 3px solid #4a505b; color: var(--muted); margin-top: 20px; }
      #touch { width: 96px; height: 96px; border-radius: 50%; background: rgba(255,255,255,0.22); border: 3px solid rgba(255,255,255,0.6); left: 0; top: 0; }
      #ripple { width: 96px; height: 96px; border-radius: 50%; border: 4px solid var(--good); left: 540px; top: 833px; }
      /* 2 - the tap becomes a label */
      #wchip { left: 540px; top: 833px; padding: 9px 22px; border-radius: 999px; border: 3px solid var(--good); background: #16251f; font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      #dline { ${S}: 408px; top: 758px; width: 300px; border-top: 4px dashed #4a505b; }
      /* 3-9 - the one diagram */
      #dia { position: absolute; inset: 0; transform-origin: 50% 560px; }
      .layer { position: absolute; inset: 0; }
      #low { opacity: 0; }
      .band { height: ${G.bandH}px; width: ${G.laneW}px; left: ${lf(G.laneX, G.laneW)}px; border-radius: 22px; background: var(--panel); border: 3px solid var(--line); }
      #upBand { top: ${upTop}px; } #lowBand { top: ${lowTop}px; }
      .llab { ${S}: ${G.laneX + 14}px; font-size: ${rtl ? 32 : 32}px; font-weight: 800; line-height: 40px; white-space: nowrap; }
      #upLab { top: ${upTop - 50}px; color: var(--good); } #lowLab { top: ${lowTop + G.bandH + 10}px; color: var(--muted); }
      #gate { left: ${mx(g.x + g.w / 2)}px; top: ${g.y + g.h / 2}px; width: ${G.box.w}px; height: ${G.box.h}px; border-radius: 26px; border: 4px solid var(--c); background: #1d1b26; display: flex; align-items: center; justify-content: center; }
      #gateL { font-size: ${rtl ? 42 : 44}px; font-weight: 800; }
      .gring { left: ${lf(g.x, g.w)}px; top: ${g.y}px; width: ${g.w}px; height: ${g.h}px; border-radius: 26px; }
      #gPulse { border: 6px solid var(--good); box-shadow: 0 0 34px rgba(108,196,160,0.7); }
      #gGlow { border: 6px solid var(--c); box-shadow: 0 0 46px rgba(var(--c-rgb),0.85); }
      .dot { position: absolute; left: 0; top: 0; width: 20px; height: 20px; border-radius: 50%; background: #8a909b; opacity: 0; }
      .dot.amb { box-shadow: 0 0 0 5px var(--warn); }
      .dia { position: absolute; left: 0; top: 0; width: 0; height: 0; opacity: 0; }
      .dia i { position: absolute; left: -14px; top: -14px; width: 28px; height: 28px; background: var(--bad); transform: rotate(45deg); box-shadow: 0 0 18px rgba(255,107,94,0.75); display: block; }
      .call { position: absolute; ${S}: -22px; bottom: 32px; padding: 5px 16px; border-radius: 12px; border: 2px solid var(--bad); background: #2a1715; color: var(--bad); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .call u { position: absolute; ${S}: 21px; top: 100%; width: 2px; height: 16px; background: var(--bad); display: block; }
      #icoA { width: 52px; height: 62px; border-radius: 8px; border: 2px solid #5a606b; background: #23262d; overflow: hidden; }
      #icoA i { display: block; height: 18px; background: var(--warn); }
      #icoA u { display: block; height: 5px; margin: 7px 7px 0; border-radius: 3px; background: #5a606b; }
      #icoT { width: 72px; height: 36px; border-radius: 18px; border: 3px solid var(--ink); }
      #icoT i { position: absolute; ${E}: -14px; top: 8px; width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.3); border: 2px solid rgba(255,255,255,0.7); display: block; }
      #lchip { left: ${lf(G.chipX, G.chipW)}px; top: ${G.upY - 29}px; width: ${G.chipW}px; height: 58px; border-radius: 29px; border: 3px solid var(--good); background: #16251f; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: ${rtl ? 32 : 30}px; font-weight: 800; white-space: nowrap; }
      #lchip .mk { color: var(--good); }
      svg.wire { position: absolute; left: 0; top: 0; overflow: visible; }
      .rtag { position: absolute; left: 0; top: 0; width: 42px; height: 26px; border-radius: 7px; background: var(--good); opacity: 0; }
      #spark { position: absolute; left: 0; top: 0; width: 26px; height: 26px; border-radius: 50%; background: #fff; box-shadow: 0 0 26px 8px rgba(var(--c-rgb), 0.95); opacity: 0; }
      /* 5 - nothing along the lower lane */
      .slot { border: 3px dashed #7d838e; }
      #sl0 { width: 66px; height: 82px; border-radius: 10px; } #sl1 { width: 76px; height: 76px; border-radius: 50%; } #sl2 { width: 132px; height: 54px; border-radius: 27px; }
      .strike { width: 130px; height: 5px; border-radius: 3px; background: var(--bad); }
      #qbig { left: ${mx(900)}px; top: 330px; font-family: ${font}; font-size: 130px; line-height: 1; font-weight: 800; color: var(--c); }
      #stamp { left: ${mx(690)}px; top: ${G.lowY}px; padding: ${rtl ? "4px 30px 8px" : "10px 30px 12px"}; border: 7px double var(--bad); border-radius: 18px; background: #2a1715; color: var(--bad); font-size: ${rtl ? 50 : 52}px; font-weight: 800; }
      #achip { ${E}: 72px; top: ${lowTop + G.bandH + 8}px; padding: 4px 18px; border-radius: 999px; border: 2px solid var(--bad); background: #2a1715; color: var(--bad); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; }
      /* 7 - the sting */
      .vcard { left: 72px; right: 72px; padding: 46px 48px 50px; border-radius: 30px; background: #15171c; display: flex; flex-direction: ${rtl ? "column-reverse" : "column"}; gap: ${rtl ? 2 : 10}px; }
      #vc1 { top: 400px; border: 4px solid var(--good); } #vc2 { top: 790px; border: 4px solid var(--bad); }
      .vl { display: flex; align-items: center; gap: 18px; font-size: ${rtl ? 50 : 50}px; font-weight: 600; color: var(--muted); }
      .vv { display: flex; align-items: center; gap: 22px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      #vc1 .vv { font-size: ${rtl ? 100 : 110}px; line-height: 1.25; color: var(--good); }
      #vc2 .vv { font-size: ${rtl ? 140 : 160}px; line-height: 1.25; color: var(--bad); }
      .varr { font-family: "Inter", "DejaVu Sans", sans-serif; font-weight: 400; font-size: 54px; color: var(--muted); }
      .vico { flex: none; display: block; }
      .vico.loop { width: 38px; height: 38px; border-radius: 50%; border: 6px solid var(--good); border-${E}-color: transparent; }
      .vico.dm { width: 28px; height: 28px; margin: 0 6px; background: var(--bad); transform: rotate(45deg); }
      #c2word { display: inline-block; transform-origin: ${rtl ? "100%" : "0"} 60%; }
      /* 9 - the remedy */
      #ruleS { left: 72px; right: 72px; top: ${rtl ? 174 : 158}px; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); text-wrap: balance; }
      #ring { left: 0; top: 0; width: 62px; height: 62px; border-radius: 50%; border: 5px dashed var(--c); box-shadow: 0 0 22px rgba(var(--c-rgb),0.5); }
      #hchip { left: ${mx(G.laneX + G.laneW / 2)}px; top: ${lowTop - 42}px; padding: 6px 20px; border-radius: 999px; border: 2px solid var(--c); background: #1d1b26; color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      #ops { left: ${lf(o.x, o.w)}px; top: ${o.y}px; width: ${o.w}px; height: ${o.h}px; border-radius: 22px; border: 4px solid var(--c); background: #1d1b26; text-align: center; padding-top: ${rtl ? 6 : 12}px; }
      #ops b { display: block; font-size: ${rtl ? 36 : 38}px; line-height: 1.25; font-weight: 800; }
      #ops span { display: block; font-size: ${rtl ? 31 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #pbar { position: absolute; left: 30px; right: 30px; bottom: 16px; height: 8px; border-radius: 4px; background: #3a3f48; }
      #pfill { display: block; height: 100%; border-radius: 4px; background: var(--c); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #pdia { left: ${mx(o.x - 120)}px; top: ${backY}px; width: 0; height: 0; }
      #pdia i { position: absolute; left: -13px; top: -13px; width: 26px; height: 26px; background: var(--bad); transform: rotate(45deg); box-shadow: 0 0 18px rgba(255,107,94,0.75); display: block; }
      #schip { left: ${mx(o.x - 120)}px; top: ${backY}px; padding: 8px 22px; border-radius: 999px; background: var(--c); color: #131519; font-size: ${rtl ? 32 : 30}px; font-weight: 800; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 366 : 334}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 20 : 22}px; }
      .fi { opacity: 0; }
      .fgroup { align-self: stretch; display: flex; flex-direction: column; align-items: center; gap: 12px; }
      .fpic { align-self: stretch; padding: 12px; border-radius: 22px; background: #15171c; border: 2px solid var(--line); display: flex; flex-direction: column; gap: 10px; }
      .frow { height: 90px; border-radius: 14px; background: var(--panel); border: 3px solid var(--good); display: flex; align-items: center; gap: 14px; padding: 0 18px; }
      .frow.b { border-color: var(--bad); }
      .fmodel { flex: none; height: 50px; padding: 0 12px; border-radius: 10px; border: 3px solid var(--c); background: #1d1b26; display: flex; align-items: center; font-size: 30px; font-weight: 800; }
      .frow.b .fmodel { visibility: hidden; }
      .fsvg { flex: none; display: block; overflow: visible; ${rtl ? "transform: scaleX(-1);" : ""} }
      .ftxt { flex: 1; display: flex; align-items: center; gap: 12px; font-size: ${rtl ? 36 : 36}px; font-weight: 800; white-space: nowrap; }
      .ftxt .mk { font-weight: 400; color: var(--muted); }
      .fmark { font-family: "Inter", "DejaVu Sans", sans-serif; font-size: 40px; font-weight: 800; margin-inline-start: auto; color: var(--good); }
      .frow.b .fmark { color: var(--bad); }
      .fchip { padding: 6px 24px; border-radius: 999px; border: 3px solid var(--bad); background: rgba(255,107,94,0.1); font-size: ${rtl ? 33 : 32}px; font-weight: 800; white-space: nowrap; }
      .rpanel { align-self: stretch; padding: 18px 26px 22px; border-radius: 18px; background: rgba(var(--c-rgb), 0.07); border: 2px solid var(--line); border-inline-start: 4px solid var(--c); }
      .lead { font-size: ${rtl ? 34 : 35}px; font-weight: 600; color: var(--muted); line-height: 1.3; }
      .rline { display: flex; align-items: flex-start; gap: 16px; margin-top: 8px; font-size: ${rtl ? 33 : 34}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; }
      .rline i { flex: none; width: 16px; height: 16px; border-radius: 4px; background: var(--c); margin-top: ${rtl ? 16 : 12}px; display: block; }
      .rline .num { font-weight: 800; }
      .ask { align-self: stretch; text-align: center; padding: 18px 24px ${rtl ? 22 : 20}px; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 40 : 42}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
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

        ${heads}
        <div class="abs" id="ruleS">${esc(plain(c.h8))}</div>

        <div id="phone">
          <i id="notch"></i>
          <div id="acard">
            <div id="acap">${esc(c.cardT)}</div>
            <div id="abody">
              <div class="gbar" style="width:72%"></div><div class="gbar" style="width:46%"></div>
              <div class="pbtn" id="yes"><span>${esc(c.yes)}</span><span class="mk" id="yesTick">${TICK}</span></div>
              <div class="pbtn" id="no">${esc(c.no)}</div>
            </div>
          </div>
        </div>
        <div class="abs" id="ripple"></div>
        <div class="abs" id="dline"></div>

        <div id="dia">
          <div class="layer" id="low">
            <div class="abs band" id="lowBand"></div>
            ${lowHtml}
          </div>
          <div class="layer" id="up">
            <div class="abs band" id="upBand"></div>
            <div class="abs ctr" id="icoA" style="${at(G.icoA, G.upY)}"><i></i><u></u><u></u></div>
            <div class="abs ctr" id="icoT" style="${at(G.icoT, G.upY)}"><i></i></div>
            ${upHtml}
            <div class="abs dlab" id="lchip"><span>${esc(c.label)}</span><span class="mk">${TICK}</span></div>
            <svg class="wire" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
              <path id="loopP" d="${loopPath}" pathLength="1" fill="none" stroke="${v.color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" />
              <polygon id="loopH" points="${loopHead}" fill="${v.color}" opacity="0" />
            </svg>
            ${tags}
            <div class="abs llab dlab" id="upLab">${esc(c.laneUp)}</div>
          </div>
          <div class="layer" id="inL">${inHtml}</div>
          <svg class="wire" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
            <path id="backP" d="${backPath}" pathLength="1" fill="none" stroke="${v.color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" />
            <polygon id="backH" points="${backHead}" fill="${v.color}" opacity="0" />
          </svg>
          <div id="spark"></div>
          <div class="abs" id="gate"><span class="dlab" id="gateL">${esc(c.model)}</span></div>
          <div class="abs gring" id="gPulse"></div>
          <div class="abs gring" id="gGlow"></div>
          <div class="abs llab dlab" id="lowLab">${esc(c.laneLow)}</div>
          <div class="abs ctr slot" id="sl0" style="${at(G.icoA, G.midY)}"></div>
          <div class="abs ctr slot" id="sl1" style="${at(G.icoT, G.midY)}"></div>
          <div class="abs ctr slot" id="sl2" style="${at(G.arrowX, G.midY)}"></div>
          <div class="abs ctr strike" id="st0" style="${at(G.icoA, G.midY)}"></div>
          <div class="abs ctr strike" id="st1" style="${at(G.icoT, G.midY)}"></div>
          <div class="abs ctr strike" id="st2" style="${at(G.arrowX, G.midY)}"></div>
          <div class="abs ctr dlab" id="stamp">${esc(c.stamp)}</div>
          <div class="abs dlab" id="achip">${esc(c.stamp)}</div>
          <div class="abs ctr" id="hchip">${esc(c.hold)}</div>
          <div class="abs" id="ring"></div>
          <div class="abs" id="ops"><b>${esc(c.ops)}</b><span>${iso(c.delay)}</span><div id="pbar"><i id="pfill"></i></div></div>
          <div class="abs" id="pdia"><i></i></div>
          <div class="abs ctr" id="schip">${esc(c.strong)}</div>
        </div>
        <div class="abs ctr" id="qbig">${QM}</div>
        <div class="abs ctr" id="wchip">${esc(c.wchip)}</div>
        <div class="abs" id="touch"></div>

        <div class="abs vcard" id="vc1">
          <div class="vl"><i class="vico loop"></i><span>${esc(c.c1L)}</span></div>
          <div class="vv">${rtl ? "" : `<span class="varr">${ARW}</span>`}<span>${esc(c.c1V)}</span></div>
        </div>
        <div class="abs vcard" id="vc2">
          <div class="vl"><i class="vico dm"></i><span>${esc(c.c2L)}</span></div>
          <div class="vv">${rtl ? "" : `<span class="varr">${ARW}</span>`}<span id="c2word">${esc(c.c2V)}</span></div>
        </div>

        <div id="final">
          <div class="fgroup">
            <div class="fpic fi" id="f1">
              <div class="frow"><span class="fmodel">${esc(c.model)}</span>${mini(1)}<div class="ftxt"><span>${esc(c.row1a)}</span><span class="mk">${ARW}</span><span>${esc(c.row1b)}</span><span class="fmark">${TICK}</span></div></div>
              <div class="frow b"><span class="fmodel">${esc(c.model)}</span>${mini(2)}<div class="ftxt"><span>${esc(c.row2a)}</span><span class="mk">${ARW}</span><span>${esc(c.row2b)}</span><span class="fmark">${CROSS}</span></div></div>
            </div>
            <div class="fchip fi" id="f1b">${mark(c.six, "sw")}</div>
          </div>
          <div class="rpanel fi" id="f2">
            <div class="lead">${esc(c.lead)}</div>
            <div class="rline"><i></i><div>${mark(c.r1, "sw")}</div></div>
            <div class="rline"><i></i><div>${esc(c.r2)}</div></div>
          </div>
          <div class="ask fi" id="f3">${esc(c.ask)}</div>
          <div class="meta fi" id="f4">
            <span class="chip">${iso(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir}, RTL = ${rtl};
      const G = ${JSON.stringify(G)}, DOTS = ${JSON.stringify(DOTS)}, V = ${V}, LANE0 = ${LANE0};
      const MX = (x) => (RTL ? ${W} - x : x);
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", C = "${v.color}";
      gsap.set(".ctr, .dot, .rtag, #spark, #touch, #ripple, #ring, #gate", { xPercent: -50, yPercent: -50 });
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      const LATE = { h4: 0.2, h7: 0.2, h8: 0.2 };
      for (const [k, a, b] of HEADS) {
        if (k !== "h1") {
          tl.set("#" + k, { opacity: 1 }, a);
          if (k !== "h5") tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + (LATE[k] || 0.05));
        }
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the alert is on the phone from the first frame; one tap on "Yes, this was me"
      const BTN = { x: 540, y: 833 };
      const BOXDX = MX(G.box.x + G.box.w / 2) - MX(G.gate.x + G.gate.w / 2), BOXDY = G.box.y + G.box.h / 2 - G.gate.y - G.gate.h / 2;
      tl.fromTo("#h1", { scale: 0.97 }, { scale: 1, duration: 0.3, ease: "back.out(2)", transformOrigin: "${rtl ? "100%" : "0"} 50%" }, 0);
      tl.fromTo("#touch", { opacity: 0, x: MX(1010), y: 1270 }, { opacity: 1, x: BTN.x + DIR * 120, y: BTN.y + 20, duration: 0.8, ease: "power2.out" }, 2.4);
      tl.to("#touch", { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 3.2);
      tl.to("#yes", { scale: 0.96, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 3.2);
      tl.to("#yes", { backgroundColor: GOOD, borderColor: GOOD, color: "#131519", duration: 0.15 }, 3.3);
      tl.to("#yesTick", { opacity: 1, duration: 0.15 }, 3.3);
      tl.to("#touch", { x: BTN.x + DIR * 190, y: BTN.y + 245, opacity: 0.4, duration: 0.35, ease: "power2.inOut" }, 3.45);
      tl.fromTo("#ripple", { opacity: 0.9, scale: 0.6 }, { opacity: 0, scale: 5, duration: 0.7, ease: "power2.out", immediateRender: false }, 3.3);
      // 2 - the tap becomes a label and travels to the model
      hide("#touch", 4.8, 0.3);
      tl.fromTo("#wchip", { opacity: 0, scale: 0.4, x: 0, y: 0 }, { opacity: 1, scale: 1, y: -104, duration: 0.4, ease: "back.out(1.6)" }, 5.2);
      tl.to("#phone", { opacity: 0.5, scale: 0.6, x: DIR * -300, y: -20, duration: 0.8, ease: "power2.inOut" }, 5.6);
      tl.to("#wchip", { x: MX(500) - 540, y: -73, duration: 0.4, ease: "power2.inOut" }, 5.6);
      show("#dline", 5.9, { y: 0 }, 0.3);
      tl.fromTo("#gate", { opacity: 0, scale: 0.85, x: BOXDX, y: BOXDY }, { opacity: 1, scale: 1, duration: 0.4, ease: inn }, 5.8);
      tl.to("#wchip", { x: MX(832) - 540, y: -183, duration: 1.2, ease: "power1.inOut" }, 6.0);
      tl.to("#gate", { scale: 1.05, borderColor: GOOD, boxShadow: "0 0 40px rgba(108,196,160,0.7)", duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, 7.2);
      // 3 - the loop: the gate lifts some dots; they pass an alert and a tap, earn a label, and the label returns
      hide(["#phone", "#dline", "#wchip"], 8.12);
      tl.to("#gate", { x: 0, y: 0, width: G.gate.w, height: G.gate.h, duration: 0.5, ease: "power2.inOut" }, 8.4);
      show("#upBand", 8.9, { y: 0 }, 0.4);
      show(["#icoA", "#icoT"], 9.2, { scale: 0.6 }, 0.35);
      show("#upLab", 9.4, { y: 10 }, 0.3);
      show("#lchip", 10.0, { scale: 0.7 }, 0.35);
      tl.to("#loopP", { strokeDashoffset: 0, duration: 0.5, ease: "power2.inOut" }, 10.4);
      tl.to("#loopH", { opacity: 1, duration: 0.12 }, 10.85);

      // The stream. Each dot enters at the start edge, goes behind the gate, and leaves on a lane.
      const upY = G.upY, lowY = G.lowY, midY = G.midY, laneS = G.laneX + 30, gateEnd = G.gate.x + G.gate.w;
      DOTS.forEach((d, n) => {
        const a = "#i" + n, b = "#l" + n, t0 = d.s + LANE0;
        tl.set(a, { opacity: 1, x: MX(-20), y: midY }, d.s);
        tl.to(a, { x: MX(G.gate.x + 100), duration: (G.gate.x + 120) / V, ease: "none" }, d.s);
        tl.set(a, { opacity: 0 }, d.s + (G.gate.x + 120) / V);
        tl.set(b, { opacity: 1, x: MX(gateEnd), y: midY }, t0 - 0.3);
        tl.to(b, { x: MX(laneS), y: d.f === "u" ? upY : lowY, duration: 0.3, ease: "none" }, t0 - 0.3);
        if (d.f === "u") {
          const span = (G.chipX - laneS) / V;
          tl.to(b, { x: MX(G.chipX), duration: span, ease: "none" }, t0);
          tl.to(b, { backgroundColor: GOOD, boxShadow: "0 0 0 0px #f2b84b", duration: 0.15 }, t0 + (G.icoT - laneS) / V);
          tl.to(b, { width: 42, height: 26, borderRadius: 7, duration: 0.18 }, t0 + (G.tagX - 40 - laneS) / V);
          tl.to(b, { opacity: 0, duration: 0.12 }, t0 + span - 0.12);
        } else if (d.pick) {
          const [T, px] = d.pick;
          tl.to(b, { x: MX(px), duration: T - t0, ease: "none" }, t0);
          tl.to(b, { y: G.ops.y + 4, duration: 0.45, ease: "power2.in" }, T + 0.12);
          tl.to(b, { opacity: 0, duration: 0.12 }, T + 0.45);
        } else {
          tl.to(b, { x: MX(1100), duration: (1100 - laneS) / V, ease: "none" }, t0);
          tl.set(b, { opacity: 0 }, t0 + (1100 - laneS) / V);
        }
      });
      // Labels ride the loop back into the gate, which answers each one.
      const AX = G.arrowX, GX = G.gate.x + 100, upTop = ${upTop};
      const LOOP = [[AX, upTop - 14], [AX, G.arcY + 30], [AX - 30, G.arcY], [GX + 30, G.arcY], [GX, G.arcY + 30], [GX, G.gate.y - 6]];
      const legs = (pts, total) => {
        const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), sum = len.reduce((x, y) => x + y, 0);
        return pts.slice(1).map((p, i) => ({ x: MX(p[0]), y: p[1], duration: total * len[i] / sum, ease: "none" }));
      };
      for (let i = 0; i < ${TAGN}; i++) {
        const t = ${TAG0} + i * ${TAGP}, el = "#rt" + i;
        tl.set(el, { opacity: 1, x: MX(LOOP[0][0]), y: LOOP[0][1] }, t);
        tl.to(el, { keyframes: legs(LOOP, ${TAGP}) }, t);
        tl.set(el, { opacity: 0 }, t + ${TAGP});
        tl.fromTo("#gPulse", { opacity: 0 }, { opacity: 1, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t + ${TAGP} - 0.04);
      }
      // 4 - the question: and the dots it did not lift?
      tl.to("#up", { opacity: 0.55, duration: 0.3 }, 12.4);
      tl.fromTo("#h4 .qm", { scale: 1 }, { scale: 1.16, duration: 0.3, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 13.5);
      tl.to("#low", { opacity: 1, duration: 0.4 }, 13.4);
      show("#lowBand", 13.4, { y: 0 }, 0.4);
      show("#lowLab", 14.0, { y: -10 }, 0.3);
      // 5 - the answer: no alert, no tap, no label
      tl.to("#up", { opacity: 1, duration: 0.3 }, 16.0);
      tl.fromTo("#qbig", { opacity: 0, x: 0, y: 0, scale: 0.6 }, { opacity: 1, x: 540 - MX(900), y: 40, scale: 1, duration: 0.45, ease: inn }, 16.0);
      [16.2, 16.9, 17.6].forEach((t, i) => {
        tl.fromTo("#h5 .s" + i + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, t);
        show("#sl" + i, t, { scale: 0.7 }, 0.3);
        tl.fromTo("#st" + i, { opacity: 1, scaleX: 0, rotation: -DIR * 38 }, { opacity: 1, scaleX: 1, rotation: -DIR * 38, duration: 0.2, ease: inn, immediateRender: false }, t + 0.3);
      });
      tl.to("#qbig", { x: MX(690) - MX(900), y: G.lowY - 330, scale: 0.7, duration: 0.3, ease: "power2.in" }, 18.2);
      tl.to("#qbig", { scaleX: 0, duration: 0.1, ease: "none" }, 18.5);
      tl.set("#qbig", { opacity: 0 }, 18.6);
      tl.fromTo("#stamp", { opacity: 1, scaleX: 0, scaleY: 1.15, rotation: -DIR * 4 }, { opacity: 1, scaleX: 1, scaleY: 1, rotation: -DIR * 4, duration: 0.22, ease: "back.out(2.5)", immediateRender: false }, 18.6);
      // 6 - the proof: a new pattern goes through the gate and along the lower lane with nothing attached
      tl.to("#stamp", { opacity: 0, scale: 0.4, x: DIR * 200, y: 110, duration: 0.3, ease: "power2.in" }, 19.6);
      show("#achip", 19.85, { scale: 0.7 }, 0.3);
      tl.to("#call", { opacity: 1, duration: 0.2 }, 20.0 + LANE0);
      tl.to("#call", { opacity: 0, duration: 0.2 }, 20.0 + LANE0 + (790 - laneS) / V);
      // 7 - the sting: very good at what it flagged, blind to the rest
      tl.to("#dia", { opacity: 0.25, filter: "blur(3px)", duration: 0.35 }, 23.6);
      tl.to(".dlab", { opacity: 0, duration: 0.25 }, 23.6);
      tl.to([".slot", ".strike"], { opacity: 0, duration: 0.25 }, 23.6);
      show("#vc1", 24.6, { x: -DIR * 200, y: 0 }, 0.45);
      show("#vc2", 26.0, { x: -DIR * 200, y: 0 }, 0.45);
      tl.fromTo("#c2word", { scale: 1.2 }, { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, 26.3);
      tl.fromTo("#vc2", { x: 0 }, { x: 6, duration: 0.06, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 26.6);
      // 8 - the rule: the loop is a sealed circle
      tl.to(["#vc1", "#vc2"], { opacity: 0, y: 50, duration: 0.25, ease: out }, 28.1);
      tl.to("#dia", { opacity: 1, filter: "blur(0px)", duration: 0.35 }, 28.4);
      tl.to(["#gateL", "#upLab", "#lowLab", "#lchip", "#achip"], { opacity: 1, duration: 0.3 }, 28.4);
      tl.to([".slot", ".strike"], { opacity: 1, duration: 0.3 }, 28.4);
      tl.to("#gGlow", { opacity: 1, duration: 0.3 }, 29.8);
      tl.to("#lowBand", { borderColor: BAD, duration: 0.3 }, 29.9);
      const LAP = [[gateEnd, midY], [laneS, upY], [AX, upY], [AX, G.arcY], [GX, G.arcY], [GX, G.gate.y + 60], [gateEnd, midY]];
      [29.8, 30.8].forEach((t) => {
        tl.set("#spark", { opacity: 1, x: MX(LAP[0][0]), y: LAP[0][1] }, t);
        tl.to("#spark", { keyframes: legs(LAP, 1) }, t);
      });
      tl.set("#spark", { opacity: 0 }, 31.8);
      tl.to("#gGlow", { opacity: 0, duration: 0.3 }, 31.8);
      // 9 - the remedy: a random sample of the lower lane, reviewed, returns as a strong label
      tl.to("#h8", { scale: 0.55, y: -30, duration: 0.22, ease: out }, 32.16);
      hide([".slot", ".strike", "#achip"], 32.1);
      tl.to("#lowBand", { borderColor: "#2b2f37", duration: 0.3 }, 32.4);
      show("#ruleS", 32.45, { y: 14 }, 0.3);
      show("#ops", 32.8, { y: 30 }, 0.4);
      show("#hchip", 33.2, { scale: 0.7 }, 0.3);
      tl.fromTo("#ring", { opacity: 0, x: MX(laneS + 10), y: lowY, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.15 }, 33.2);
      ${JSON.stringify(PICKS)}.forEach(([T, px], i) => {
        tl.to("#ring", { x: MX(px), duration: i ? 0.5 : 0.18, ease: "power2.inOut" }, T - (i ? 0.5 : 0.18));
        tl.to("#ring", { scale: 1.3, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, T);
      });
      hide("#ring", 34.85, 0.2);
      tl.fromTo("#pfill", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "none" }, 35.0);
      show("#pdia", 35.15, { scale: 0.3, x: DIR * 110 }, 0.3);
      tl.to("#backP", { strokeDashoffset: 0, duration: 0.4, ease: "power2.inOut" }, 35.35);
      tl.to("#backH", { opacity: 1, duration: 0.12 }, 35.7);
      tl.to("#pdia", { opacity: 0, scale: 0.2, duration: 0.15 }, 35.5);
      tl.fromTo("#schip", { opacity: 0, scale: 0.3, x: 0, y: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 35.5);
      const BACK = [[G.ops.x - 120, ${backY}], [GX + 30, ${backY}], [GX, ${backY} - 30], [GX, G.gate.y + G.gate.h + 40]];
      tl.to("#schip", { keyframes: legs(BACK, 0.95).map((k) => ({ ...k, x: k.x - MX(G.ops.x - 120), y: k.y - ${backY} })) }, 35.8);
      // The strong label arrives under the gate and rests there until the beat ends.
      tl.to("#schip", { opacity: 0, scale: 0.5, duration: 0.12 }, 37.9);
      tl.fromTo("#gGlow", { opacity: 0, scale: 1 }, { opacity: 1, scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 36.8);
      // 10 - the final frame: the rule returns, the diagram folds into its miniature, then nothing moves
      hide(["#ruleS", "#hchip"], 37.96);
      tl.to("#h8", { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: inn }, 38.2);
      tl.to("#dia", { opacity: 0, scale: 0.6, duration: 0.3, ease: out }, 38.45);
      tl.set("#dia", { visibility: "hidden" }, 38.78);
      show("#f1", 38.8, { scale: 1.12, y: 30 }, 0.4);
      show("#f1b", 39.1, { y: 16 }, 0.3);
      show("#f2", 39.6, { y: 24 }, 0.35);
      show("#f3", 40.4, { y: 24 }, 0.35);
      show("#f4", 41.0, { y: 16 }, 0.35);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = Object.fromEntries(Object.entries(v[lang]).map(([k, t]) => [k, t.replace(/\[\[|\]\]/g, "").replace(/\n/g, " ")]));
  const AR = lang === "ar" ? "←" : "→", QM = lang === "ar" ? "؟" : "?";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const verdicts = lang === "ar"
    ? `${c.c1V} ${c.c1L}\n${c.c2V} ${c.c2L}`
    : `${c.c1L} ${AR} ${c.c1V}\n${c.c2L} ${AR} ${c.c2V}`;
  const extra = {
    h1: (t) => `${t}\n${c.cardT}: ${lang === "ar" ? `«${c.yes}»` : c.yes} · ${c.no}`,
    h2: (t) => `${t}\n${c.wchip} ${AR} ${c.model}`,
    h3: (t) => `${t}\n${c.model} ${AR} ${c.laneUp} ${AR} ${c.label} ${TICK}`,
    h4: (t) => `${t}${QM}\n${c.laneLow}`,
    h5: (t) => `${t}\n${c.stamp}`,
    h6: (t) => `${t}\n${c.callout}`,
    h7: (t) => `${t}\n${verdicts}`,
    h9: (t) => `${t}\n${c.hold} · ${c.ops} · ${c.delay} ${AR} ${c.strong}`,
  };
  const cues = [];
  for (const [k, a, b] of HEADS) cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  cues.push([38.3, 40.3, `${c.h8}\n${c.row1a} ${AR} ${c.row1b} ${TICK} · ${c.row2a} ${AR} ${c.row2b} ${CROSS}\n${c.six}`]);
  cues.push([40.4, D - 0.2, `${c.lead} ${c.r1} · ${c.r2}\n${c.ask}`]);
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the headline over the phone, just after the tap has turned the button green.
export const coverAt = 3.7;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.8, 8.4, 12.4, 16, 19.6, 23.6, 28.4, 32.4, 38.2, 41.4, 48.6];
