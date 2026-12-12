// Lesson video: AI Product Management 2.2, "Mine scored 5 out of 5 on value. It ranked last."
// Copy lives in videos/lessons/aipm-2.2.json.
import { W, H, esc, rgb, words } from "./kit.mjs";

const D = 49;
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 3.6, 8], ["h3", 8, 14], ["h4", 14, 19.2], ["h5", 19.2, 24.4], ["h6", 24.4, 27.8],
  ["h7", 30.2, 33], ["h8", 33, 36.6], ["h9", 36.6, 41], ["h10", 41, null],
];
// The four scored ideas: key, scores (value, feasibility, risk), colour class.
// A = copilot, B = smart alerts, C = customer assistant, D = the sponsor's idea.
const IDEAS = [["A", [4, 4, 4], "g"], ["B", [3, 4, 4], "n"], ["C", [4, 3, 3], "n"], ["D", [5, 2, 2], "c"]];
const W1 = [40, 35, 25], W2 = [60, 25, 15];
const score = (s, w) => (s[0] * w[0] + s[1] * w[1] + s[2] * w[2]) / 100;
const pct = (x) => (x / 5) * 100; // bar length on the 0-to-5 track
const S1 = Object.fromEntries(IDEAS.map(([k, s]) => [k, score(s, W1)])); // 4.00 3.60 3.40 3.20
const S2 = Object.fromEntries(IDEAS.map(([k, s]) => [k, score(s, W2)])); // 4.00 3.40 3.60 3.80
// Chart geometry (px): row pitch, the gap an evidence card opens, and the rank column.
const CH = { top: 476, slot: 140, shift: 104, rank: 80 };

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const ORIG = rtl ? "100% 50%" : "0 50%";
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  // Numbers in a left-to-right isolate, in the accent colour when cls is given.
  const num = (s, cls = "") => esc(s).replace(/\d[\d.,/]*\d|\d/g, (m) => `<bdi dir="ltr"${cls ? ` class="${cls}"` : ""}>${m}</bdi>`);
  const ltr = (s, attrs = "") => `<bdi dir="ltr" ${attrs}>${esc(s)}</bdi>`;
  const f2 = (x) => x.toFixed(2);
  const names = { A: c.nA, B: c.nB, C: c.nC, D: c.nD };
  const rowHtml = ([k, , col]) => `<div class="row ${col}" id="r${k}">
            <div class="rname">${esc(names[k])}</div>${k === "D" ? `
            <span class="rchip bad" id="lastChip"><span>${num(c.lastChip)}</span></span>
            <span class="rchip vt" id="vt"><span>${num(c.vt)}</span></span>
            <span class="rchip warn" id="held"><span>${num(c.held)}</span></span>` : ""}
            <div class="track"><div class="bar" id="b${k}" style="width:${pct(S1[k])}%"><b dir="ltr" id="s${k}">${f2(S1[k])}</b></div></div>
          </div>`;
  const seg = (id, cls, name, p) => `<div class="seg ${cls}" id="${id}"><span>${esc(name)}</span><b dir="ltr">${p}%</b></div>`;
  const wbar = (id) => `<div class="abs wb" id="${id}">
          ${seg(id + "V", "sv", c.wV, 40)}${seg(id + "F", "sf", c.wF, 35)}${seg(id + "R", "sr", c.wR, 25)}
        </div>`;
  const sumParts = c.sum.split(" ").map((p) => `<span class="sp">${esc(p)}</span>`).join(" ");
  const sender = (id, text = c.sender) => `<div class="sender" id="${id}"><i class="avatar"></i><span>${esc(text)}</span></div>`;
  const fbar = (cls, text, w, gap) => `<div class="ftrack"><div class="fbar ${cls}" style="width:${w}%"><span>${num(text)}</span></div>${gap ? `<i class="fgap"></i>` : ""}<i class="fmk"></i></div>`;
  // A list of numbers follows the reading order: in Arabic the first item sits on the right,
  // while each number (and the run itself) stays left to right.
  const seq = (a) => (rtl ? [...a].reverse() : a);
  const trip = (s, hatch) => `<bdi dir="ltr">${seq(s.map((n, i) => (i === 0 && hatch ? `<i class="h5">${n}</i>` : n))).join(" · ")}</bdi>`;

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
        --good: #b4d56b; --bad: #ff6b5e; --warn: #f2b84b; --n1: #7d838e; --n2: #555b66;
        --hatch: repeating-linear-gradient(45deg, rgba(var(--c-rgb), 0.42) 0 7px, rgba(var(--c-rgb), 0.08) 7px 14px);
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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${ORIG}; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h3 .num ~ .num, #h10 .num ~ .num { color: var(--bad); }
      #h5 .w:last-child { box-shadow: inset 0 -8px 0 var(--warn); }
      #h7 .w:nth-last-child(-n+2) { color: var(--bad); }
      #h10 { text-align: center; }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; font-weight: 500; }
      i { font-style: normal; }
      /* 1 - the sponsor's line and the red chip */
      #hook { position: absolute; left: 72px; right: 72px; top: 200px; bottom: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px; }
      .sender { display: flex; align-items: center; gap: 18px; font-size: ${rtl ? 42 : 40}px; font-weight: 600; color: var(--muted); }
      .avatar { display: block; width: 56px; height: 56px; border-radius: 50%; background: var(--c); flex: none; }
      #bubble { align-self: stretch; padding: ${rtl ? "40px 52px 52px" : "48px 52px 56px"}; border-radius: 44px; border-end-start-radius: 8px; background: var(--panel); border: 4px solid #4a505b; font-size: ${rtl ? 98 : 108}px; line-height: ${rtl ? 1.35 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #last { padding: ${rtl ? "14px 48px 22px" : "22px 52px 26px"}; border-radius: 30px; border: 6px solid var(--bad); background: rgba(255,107,94,0.12); color: var(--bad); font-size: ${rtl ? 76 : 92}px; line-height: 1.2; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; opacity: 0; }
      /* the reminder chip, parked at the top end corner */
      #rem { ${E}: 72px; top: 96px; padding: 8px 22px; border-radius: 999px; font-size: ${rtl ? 31 : 30}px; font-weight: 800; white-space: nowrap; color: #131519; overflow: hidden; }
      #rem i { position: absolute; inset: 0; border-radius: 999px; display: block; }
      #remS { background: var(--c); }
      #remH { background: var(--hatch); border: 3px dashed var(--warn); opacity: 0; }
      #rem span { position: relative; }
      /* 2 and 6 - the weight bar; 3-8 - its compact strip */
      .wb { left: 72px; right: 72px; display: flex; border-radius: 24px; }
      .seg { display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; white-space: nowrap; transform-origin: ${ORIG}; }
      .seg b { font-family: "Inter", sans-serif; font-weight: 800; line-height: 1.1; }
      .seg span { font-weight: 600; }
      .sv { width: 40%; background: var(--c); color: #131519; border-start-start-radius: 24px; border-end-start-radius: 24px; }
      .sf { width: 35%; background: var(--n1); color: #131519; }
      .sr { width: 25%; background: var(--n2); color: var(--ink); border-start-end-radius: 24px; border-end-end-radius: 24px; }
      #wb1 { top: 600px; height: 400px; }
      #wb1 .seg { opacity: 0; }
      #wb1 .seg span { font-size: ${rtl ? 38 : 38}px; }
      #wb1 .seg b { font-size: 84px; }
      #wcap { left: 72px; right: 72px; top: 1040px; text-align: center; font-size: ${rtl ? 33 : 34}px; line-height: 1.4; font-weight: 600; color: var(--muted); text-wrap: balance; }
      #wb2 { top: 1084px; height: 150px; }
      #wb2 .seg span { font-size: ${rtl ? 31 : 30}px; }
      #wb2 .seg b { font-size: 46px; }
      .hd { position: absolute; top: -10px; bottom: -10px; width: 14px; margin-${S}: -7px; border-radius: 7px; background: var(--ink); box-shadow: 0 0 0 4px #131519; display: block; }
      #hd1 { ${S}: 40%; } #hd2 { ${S}: 75%; }
      #strip { ${S}: 72px; top: 396px; display: flex; align-items: center; gap: 16px; padding: 6px 20px; border-radius: 14px; border: 2px solid var(--line); background: var(--panel); }
      #strip b { direction: ltr; unicode-bidi: isolate; font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 36px; line-height: 1.3; color: var(--ink); white-space: nowrap; }
      .m3 { display: flex; width: 120px; height: 22px; border-radius: 6px; overflow: hidden; direction: ${rtl ? "rtl" : "ltr"}; }
      .m3 i { display: block; height: 100%; }
      #m3v { width: 40%; background: var(--c); } #m3f { width: 35%; background: var(--n1); } #m3r { width: 25%; background: var(--n2); }
      /* 3 - his three scores, then one stacked bar */
      #scard { left: 72px; right: 72px; top: 470px; height: 762px; border-radius: 30px; border: 5px solid var(--c); background: var(--panel); }
      #stitle { position: absolute; inset-inline: 40px; top: 30px; font-size: ${rtl ? 44 : 46}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #tiles { position: absolute; inset-inline: 40px; top: 130px; display: flex; gap: 28px; }
      .tile { flex: 1; opacity: 0; }
      .tile span { display: block; font-size: ${rtl ? 36 : 36}px; line-height: 52px; font-weight: 600; text-align: center; white-space: nowrap; }
      .tile b { display: flex; align-items: center; justify-content: center; height: 380px; margin-top: 8px; border-radius: 26px; border: 5px solid var(--bad); background: rgba(255,107,94,0.1); color: var(--bad); font-family: "Inter", sans-serif; font-size: 260px; line-height: 1; font-weight: 800; }
      #t0 b { border-color: var(--c); background: rgba(var(--c-rgb), 0.12); color: var(--c); }
      #rnote { position: absolute; inset-inline: 40px; top: 590px; text-align: end; font-size: ${rtl ? 33 : 32}px; line-height: 1.4; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      #strack { position: absolute; inset-inline: 40px; top: 150px; height: 130px; border-radius: 18px; background: rgba(255,255,255,0.05); border: 2px solid #3a3f48; display: flex; overflow: hidden; opacity: 0; }
      .blk { height: 100%; display: block; transform-origin: ${ORIG}; }
      #k0 { width: 40%; background: var(--c); } #k1 { width: 14%; background: var(--bad); } #k2 { width: 10%; background: #b8483f; }
      .tick { position: absolute; top: 290px; font-family: "JetBrains Mono", monospace; font-size: 32px; color: var(--muted); opacity: 0; }
      #tk0 { inset-inline-start: 44px; } #tk5 { inset-inline-end: 44px; }
      #sum { position: absolute; inset-inline: 20px; top: 356px; text-align: center; font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 46px; line-height: 1.3; white-space: nowrap; direction: ltr; }
      .sp { display: inline-block; opacity: 0; }
      .sp:last-child { color: var(--c); }
      #total { position: absolute; inset-inline: 40px; top: 436px; display: flex; flex-direction: column; align-items: center; gap: 10px; opacity: 0; }
      #total b { display: block; font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 180px; line-height: 1.3; color: var(--c); }
      #total span { display: block; font-size: ${rtl ? 36 : 38}px; line-height: 1.4; font-weight: 600; color: var(--muted); }
      /* 4-8 - the scorecard as four bars */
      #chart { position: absolute; left: 72px; right: 72px; top: ${CH.top}px; height: ${4 * CH.slot}px; }
      .rk { position: absolute; inset-inline-start: 0; top: 56px; width: 60px; height: 64px; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 56px; font-weight: 800; color: var(--muted); opacity: 0; }
      .row { position: absolute; inset-inline: 0; top: 0; height: 128px; opacity: 0; }
      #rD { z-index: 3; }
      .rname { position: absolute; inset-inline-start: ${CH.rank}px; top: 0; font-size: ${rtl ? 35 : 36}px; line-height: 50px; font-weight: 600; white-space: nowrap; }
      .track { position: absolute; inset-inline-start: ${CH.rank}px; inset-inline-end: 0; top: 56px; height: 64px; border-radius: 12px; background: rgba(255,255,255,0.05); }
      .bar { height: 100%; border-radius: 12px; display: flex; align-items: center; justify-content: flex-end; padding-inline-end: 16px; overflow: hidden; }
      .bar b { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 42px; color: #131519; }
      .row.g .bar { background: var(--good); } .row.n .bar { background: var(--n1); } .row.c .bar { background: var(--c); }
      .rchip { position: absolute; inset-inline-end: 0; top: 0; height: 48px; padding: 0 18px; border-radius: 12px; display: flex; align-items: center; font-size: ${rtl ? 31 : 30}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      .rchip.bad { background: var(--bad); color: #131519; }
      .rchip.vt { background: var(--hatch); border: 3px dashed var(--warn); color: var(--ink); }
      .rchip.warn { z-index: 2;${rtl ? " font-size: 28px; padding: 0 14px;" : ""} background: #2b2515; border: 3px solid var(--warn); color: var(--warn); }
      #axis { left: ${rtl ? 72 : 72 + CH.rank}px; right: ${rtl ? 72 + CH.rank : 72}px; top: ${CH.top + 4 * CH.slot - 8}px; display: flex; justify-content: space-between; font-size: ${rtl ? 31 : 30}px; line-height: 1.4; font-weight: 600; color: var(--muted); }
      #axis b { font-family: "JetBrains Mono", monospace; font-weight: 500; }
      #marker { position: absolute; inset-inline-start: calc(${CH.rank}px + (100% - ${CH.rank}px) * 0.8 - 2px); top: 40px; height: ${CH.slot + 96}px; border-inline-start: 5px dashed var(--ink); transform-origin: 50% 0; opacity: 0; }
      #gap { position: absolute; inset-inline-start: calc(${CH.rank}px + (100% - ${CH.rank}px) * 0.76); width: calc((100% - ${CH.rank}px) * 0.04); top: ${CH.slot + 50}px; height: 76px; background: rgba(255,107,94,0.55); border-block: 6px solid var(--bad); opacity: 0; }
      /* 5 - the evidence behind each score */
      .ev { position: absolute; inset-inline: 0; height: 90px; padding: 0 22px; border-radius: 16px; background: #15171c; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: ${rtl ? 32 : 31}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .ev em { font-style: normal; padding: 6px 18px; border-radius: 999px; font-size: ${rtl ? 31 : 30}px; font-weight: 800; color: #131519; }
      #evD { top: ${4 * CH.slot - 6}px; border: 4px dashed var(--warn); } #evD em { background: var(--warn); }
      #evA { top: ${CH.slot - 6}px; border: 4px solid var(--good); } #evA em { background: var(--good); }
      /* 8 - the stamp */
      #stampWrap { position: absolute; left: 72px; right: 72px; top: ${rtl ? 1062 : 1076}px; display: flex; justify-content: center; }
      #stamp { padding: ${rtl ? "4px 44px 12px" : "14px 44px 18px"}; border: 8px double var(--good); border-radius: 20px; color: var(--good); background: #1c2413; font-size: ${rtl ? 64 : 58}px; line-height: 1.3; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; opacity: 0; }
      /* 9 - the written commitment */
      #close { left: 72px; right: 72px; top: 460px; display: flex; flex-direction: column; align-items: center; gap: 26px; }
      #sender2 { padding: 10px 26px; border-radius: 999px; background: #131519; border: 2px solid var(--line); }
      #doc { align-self: stretch; padding: ${rtl ? "36px 46px 46px" : "44px 46px 50px"}; border-radius: 26px; border: 5px solid var(--warn); background: var(--panel); font-size: ${rtl ? 62 : 64}px; line-height: ${rtl ? 1.45 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; box-shadow: 0 30px 80px rgba(0,0,0,0.6); }
      .dw { display: inline-block; opacity: 0; }
      .cal { display: inline-block; position: relative; width: 62px; height: 62px; margin-inline-start: 14px; vertical-align: -8px; border-radius: 12px; border: 5px solid var(--warn); border-top-width: 16px; opacity: 0; }
      .cal::after { content: ""; position: absolute; left: 16px; top: 2px; width: 14px; height: 26px; border: solid var(--warn); border-width: 0 6px 6px 0; transform: rotate(40deg); }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 366 : 350}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 16 : 20}px; }
      #final > * { opacity: 0; }
      .fsub { font-size: ${rtl ? 42 : 44}px; line-height: 1.25; font-weight: 800; color: var(--warn); text-align: center; }
      .fsub bdi { color: var(--warn); }
      .fpanel { align-self: stretch; padding: 14px 26px 24px; border-radius: 22px; background: var(--panel); border: 2px solid var(--line); }
      .fleg { font-size: ${rtl ? 31 : 30}px; line-height: 1.4; font-weight: 600; color: var(--muted); }
      .fgrid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 30px; row-gap: 6px; margin-top: 4px; }
      .fhd { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 36px; line-height: 1.3; }
      .flab { grid-column: 1 / 3; margin-top: 6px; font-size: ${rtl ? 33 : 32}px; line-height: 1.5; font-weight: 600; white-space: nowrap; }
      .h5 { display: inline-block; padding: 0 12px; margin-inline: 2px; border-radius: 8px; background: var(--hatch); border: 3px dashed var(--warn); font-weight: 800; line-height: 1.25; }
      .ftrack { position: relative; height: 54px; border-radius: 10px; background: rgba(255,255,255,0.05); }
      .fbar { height: 100%; border-radius: 10px; display: flex; align-items: center; padding-inline-start: 14px; font-size: ${rtl ? 31 : 30}px; font-weight: 800; color: #131519; white-space: nowrap; overflow: hidden; transform-origin: ${ORIG}; }
      .fbar.c { background: var(--c); } .fbar.g { background: var(--good); }
      .fmk { position: absolute; inset-inline-start: calc(80% - 2px); top: -7px; bottom: -7px; border-inline-start: 4px dashed var(--ink); display: block; }
      .fgap { position: absolute; inset-inline-start: 76%; width: 4%; top: -3px; bottom: -3px; background: rgba(255,107,94,0.55); border-block: 5px solid var(--bad); display: block; }
      .remedy { align-self: stretch; text-align: center; padding: ${rtl ? "12px 20px 16px" : "16px 20px 18px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 38 : 34}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .ask { align-self: stretch; text-align: center; font-size: ${rtl ? 44 : 46}px; line-height: ${rtl ? 1.35 : 1.18}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 10px; }
      .chip { padding: 10px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 12px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div class="abs" id="rem"><i id="remS"></i><i id="remH"></i><span id="remT">${num(c.rem)}</span></div>

        ${heads}

        <div id="hook">
          ${sender("sender1")}
          <div id="bubble">${num(c.bubble, "num")}</div>
          <div id="last">${esc(c.last)}</div>
        </div>

        ${wbar("wb1")}
        <div class="abs" id="wcap">${esc(c.wcap)}</div>
        <div class="abs" id="strip"><span class="m3"><i id="m3v"></i><i id="m3f"></i><i id="m3r"></i></span><b id="stripT" dir="ltr">${seq(W1).join(" / ")}</b></div>

        <div class="abs" id="scard">
          <div id="stitle">${esc(c.nD)}</div>
          <div id="tiles">
            <div class="tile" id="t0"><span>${esc(c.wV)}</span><b>5</b></div>
            <div class="tile" id="t1"><span>${esc(c.wF)}</span><b>2</b></div>
            <div class="tile" id="t2"><span>${esc(c.wR)}</span><b>2</b></div>
          </div>
          <div id="rnote">${num(c.riskNote)}</div>
          <div id="strack"><i class="blk" id="k0"></i><i class="blk" id="k1"></i><i class="blk" id="k2"></i></div>
          <span class="tick" id="tk0">0</span><span class="tick" id="tk5">5</span>
          <div id="sum">${sumParts}</div>
          <div id="total"><b dir="ltr" id="totN">${f2(S1.D)}</b><span>${esc(c.totalL)}</span></div>
        </div>

        <div id="chart">
          ${[1, 2, 3, 4].map((n) => `<div class="rk" id="rk${n}">${n}</div>`).join("")}
          ${IDEAS.map(rowHtml).join("\n          ")}
          <div class="ev" id="evA"><span>${num(c.evA)}</span><em>${esc(c.confA)}</em></div>
          <div class="ev" id="evD"><span>${num(c.evD)}</span><em>${esc(c.confD)}</em></div>
          <i id="gap"></i>
          <i id="marker"></i>
        </div>
        <div class="abs" id="axis"><b dir="ltr">0</b><span>${esc(c.axis)}</span><b dir="ltr">5</b></div>
        ${wbar("wb2").replace("</div>\n        </div>", `</div><i class="hd" id="hd1"></i><i class="hd" id="hd2"></i>\n        </div>`)}
        <div id="stampWrap"><div id="stamp">${esc(c.stamp)}</div></div>

        <div class="abs" id="close">
          ${sender("sender2", c.senderTo)}
          <div id="doc">${words(c.doc, "dw")}<i class="cal" id="cal"></i></div>
        </div>

        <div id="final">
          <div class="fsub" id="f0">${num(c.fsub)}</div>
          <div class="fpanel" id="f1">
            <div class="fleg">${esc(c.fleg)}</div>
            <div class="fgrid">
              <div class="fhd">${ltr(seq(W1).join(" / "))}</div><div class="fhd">${ltr(seq(W2).join(" / "))}</div>
              <div class="flab">${esc(c.fnD)} · ${trip(IDEAS[3][1], true)} · ${esc(c.fevD)}</div>
              ${fbar("c", c.fD1, pct(S1.D), false)}${fbar("c", c.fD2, pct(S2.D), true)}
              <div class="flab">${esc(c.fnA)} · ${trip(IDEAS[0][1], false)} · ${num(c.fevA)}</div>
              ${fbar("g", c.fA1, pct(S1.A), false)}${fbar("g", c.fA2, pct(S2.A), false)}
            </div>
          </div>
          <div class="remedy" id="f2">${esc(c.remedy)}</div>
          <div class="ask" id="f3">${esc(c.ask)}</div>
          <div class="meta" id="f4">
            <span class="chip">${num(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir}, SLOT = ${CH.slot}, SHIFT = ${CH.shift};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const fade = (sel, t, to = 1, dur = 0.3) => tl.to(sel, { opacity: to, duration: dur, ease: "power1.out" }, t);
      const f2 = (x) => x.toFixed(2);
      // Digits that count from a to b; they always land on the exact end value.
      const count = (sel, a, b, t, dur, fmt = f2) => {
        const el = document.querySelector(sel), o = { v: a };
        tl.fromTo(o, { v: a }, { v: b, duration: dur, ease: "none", immediateRender: false, onUpdate: () => { el.textContent = fmt(Math.abs(o.v - b) < 1e-9 ? b : o.v); } }, t);
      };
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      // Rows and rank numbers sit in slots; a row's y is its place in the ranking.
      const SLOT0 = { A: 0, B: 1, C: 2, D: 3 };
      for (const k in SLOT0) gsap.set("#r" + k, { y: SLOT0[k] * SLOT });
      for (let n = 1; n <= 4; n++) gsap.set("#rk" + n, { y: (n - 1) * SLOT });
      gsap.set("#stamp", { rotation: ${-6 * dir} });

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the sponsor's line, there from the first frame; the red chip drops at 1.8 s
      tl.fromTo("#bubble", { scale: 0.94 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#last", { opacity: 0, y: -150 }, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(2.2)" }, 1.8);
      tl.to("#bubble", { scale: 0.16, x: DIR * 380, y: -470, opacity: 0, duration: 0.28, ease: "power2.in" }, 3.3);
      hide(["#sender1", "#last"], 3.32);
      // 2 - the method: one set of weights for every idea
      show("#rem", 3.7, { scale: 0.5, y: 40 }, 0.35);
      ["#wb1V", "#wb1F", "#wb1R"].forEach((s, i) => tl.fromTo(s, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 5.0 + i * 0.4));
      tl.set("#wb1", { opacity: 1 }, 5.0);
      show("#wcap", 5.0, { y: 14 }, 0.35);
      tl.to("#wb1", { scale: 0.3, y: -330, x: -DIR * 300, opacity: 0, duration: 0.28, ease: "power2.in" }, 7.7);
      hide("#wcap", 7.72);
      // 3 - his three scores, then one stacked bar on a 0-to-5 track
      show("#strip", 8.1, { y: 20 }, 0.3);
      show("#scard", 8.15, { x: DIR * 160 }, 0.4);
      [0, 1, 2].forEach((i) => tl.fromTo("#t" + i, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 8.4 + i * 0.6));
      show("#rnote", 9.6, { y: 10 }, 0.3);
      hide("#rnote", 11.2, 0.2);
      [0, 1, 2].forEach((i) => tl.to("#t" + i, { opacity: 0, scale: 0.3, x: -DIR * (i * 240 - 60), y: -90, duration: 0.35, ease: "power2.in" }, 11.3));
      fade("#strack", 11.45, 1, 0.2);
      [0, 1, 2].forEach((i) => tl.fromTo("#k" + i, { scaleX: 0 }, { scaleX: 1, duration: 0.22, ease: "power2.out" }, 11.6 + i * 0.2));
      fade(".tick", 11.7, 1, 0.2);
      tl.fromTo(".sp", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.18, ease: inn, stagger: 0.07 }, 11.8);
      fade("#total", 12.3, 1, 0.2);
      count("#totN", 0, ${S1.D}, 12.3, 0.55);
      // 4 - the surprise: four bars, his at the bottom
      tl.to("#scard", { opacity: 0, scaleY: 0.2, y: 300, duration: 0.26, ease: "power2.in" }, 13.72);
      show("#axis", 14.3, { y: 10 }, 0.3);
      ${JSON.stringify(IDEAS.map(([k]) => [k, pct(S1[k]), S1[k]]))}.forEach(([k, w, s], i) => {
        const t = 14.4 + i * 0.5;
        fade(["#r" + k, "#rk" + (i + 1)], t, 1, 0.2);
        tl.fromTo("#b" + k, { width: "0%" }, { width: w + "%", duration: 0.4, ease: "power2.out" }, t);
        count("#s" + k, 0, s, t, 0.4);
      });
      tl.fromTo("#lastChip", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, 16.6);
      tl.to("#rem", { scale: 1.22, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 16.6);
      // 5 - a second problem: the 5 itself is a guess
      hide(["#lastChip", "#axis"], 18.92);
      fade(["#rB", "#rC", "#rk2", "#rk3"], 19.3, 0.25);
      fade("#remH", 19.6, 1, 0.4);
      fade("#remS", 19.6, 0, 0.4);
      tl.to("#remT", { color: "#ece9e3", duration: 0.4 }, 19.6);
      tl.fromTo("#vt", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 19.7);
      tl.fromTo("#evD", { opacity: 0, x: DIR * 120 }, { opacity: 1, x: 0, duration: 0.4, ease: inn }, 20.4);
      tl.to(["#rB", "#rC", "#rD", "#rk2", "#rk3", "#rk4", "#evD"], { y: "+=" + SHIFT, duration: 0.3, ease: "power2.inOut" }, 21.85);
      tl.fromTo("#evA", { opacity: 0, x: DIR * 120 }, { opacity: 1, x: 0, duration: 0.4, ease: inn }, 22.2);
      // 6 - the test: what if value counted for more?
      hide([".ev", "#vt"], 24.1);
      tl.to(["#rB", "#rC", "#rD", "#rk2", "#rk3", "#rk4", "#evD"], { y: "-=" + SHIFT, duration: 0.3, ease: "power2.inOut" }, 24.5);
      fade(["#rB", "#rC", "#rk2", "#rk3"], 24.5, 1);
      tl.to("#strip", { opacity: 0, y: 20, duration: 0.3, ease: "power2.in" }, 24.5);
      show("#wb2", 24.8, { y: -80 }, 0.35);
      tl.to("#wb2V", { width: "60%", duration: 1.2, ease: "power2.inOut" }, 25.4);
      tl.to("#wb2F", { width: "25%", duration: 1.2, ease: "power2.inOut" }, 25.4);
      tl.to("#wb2R", { width: "15%", duration: 1.2, ease: "power2.inOut" }, 25.4);
      tl.to("#hd1", { x: DIR * ${(W - 144) * 0.2}, duration: 1.2, ease: "power2.inOut" }, 25.4);
      tl.to("#hd2", { x: DIR * ${(W - 144) * 0.1}, duration: 1.2, ease: "power2.inOut" }, 25.4);
      const pc = (x) => Math.round(x) + "%";
      count("#wb2V b", 40, 60, 25.4, 1.2, pc);
      count("#wb2F b", 35, 25, 25.4, 1.2, pc);
      count("#wb2R b", 25, 15, 25.4, 1.2, pc);
      tl.to("#wb2V", { boxShadow: "0 0 50px rgba(${rgb(v.color)}, 0.85)", duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 26.6);
      // 7 - the sting: the bars answer, the rows re-sort, and his stops short of 4.00
      tl.to("#wb2", { opacity: 0, scale: 0.9, duration: 0.26, ease: "power2.in" }, 27.5);
      tl.set("#stripT", { textContent: "${seq(W2).join(" / ")}" }, 27.85);
      tl.set("#m3v", { width: "60%" }, 27.85); tl.set("#m3f", { width: "25%" }, 27.85); tl.set("#m3r", { width: "15%" }, 27.85);
      tl.fromTo("#strip", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, immediateRender: false }, 27.9);
      ${JSON.stringify(["B", "C", "D"].map((k) => [k, pct(S2[k]), S1[k], S2[k]]))}.forEach(([k, w, a, b]) => {
        tl.to("#b" + k, { width: w + "%", duration: 1.6, ease: "power2.inOut" }, 28.2);
        count("#s" + k, a, b, 29.8, 0.01); // the label switches once, when the bar lands
      });
      tl.to("#bA", { boxShadow: "0 0 36px rgba(180,213,107,0.8)", duration: 0.4, yoyo: true, repeat: 1, ease: "sine.inOut" }, 28.6);
      tl.to("#rD", { y: SLOT, duration: 0.7, ease: "power2.inOut" }, 29.8);
      tl.to("#rB", { y: 3 * SLOT, duration: 0.7, ease: "power2.inOut" }, 29.8);
      tl.to(["#rk2", "#rk4"], { scale: 1.3, color: "#ece9e3", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 30.3);
      show("#axis", 30, { y: 10 }, 0.3);
      tl.fromTo("#marker", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: "power2.out" }, 30.6);
      tl.fromTo("#gap", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none" }, 30.85);
      tl.fromTo("#gap", { opacity: 1 }, { opacity: 0.3, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 31);
      tl.fromTo("#held", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, 31.2);
      // 8 - the widening: three scores moved, the top pick did not
      hide("#axis", 32.72);
      fade(["#rB", "#rC", "#rD", "#rk2", "#rk3", "#rk4"], 33.2, 0.74);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 34);
      tl.fromTo("#stamp", { x: 0 }, { x: 10, duration: 0.06, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 34.3);
      // 9 - the human close: not killed, a strategic bet with a written commitment
      fade(["#chart", "#stampWrap", "#strip"], 36.3, 0.04, 0.28);
      show("#close", 36.8, { y: 40 }, 0.4);
      tl.fromTo(".dw", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.22, ease: inn, stagger: 0.12 }, 37.1);
      tl.fromTo("#cal", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 38.3);
      // 10 - the final frame: the whole lesson, then still
      hide(["#chart", "#stampWrap", "#strip", "#close", "#rem"], 40.7);
      show("#f0", 41.2, { y: 16 }, 0.3);
      show("#f1", 41.35, { y: 20 }, 0.3);
      tl.fromTo(".fbar", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 41.55);
      tl.fromTo([".fmk", ".fgap"], { opacity: 0 }, { opacity: 1, duration: 0.15 }, 41.8);
      show("#f2", 41.6, { y: 20 }, 0.3);
      show("#f3", 41.7, { y: 20 }, 0.3);
      show("#f4", 41.8, { y: 14 }, 0.3);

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
  const f2 = (x) => x.toFixed(2);
  const names = { A: c.nA, B: c.nB, C: c.nC, D: c.nD };
  const list = (S, order) => order.map((k, i) => `${i + 1}. ${names[k]} ${f2(S[k])}`).join(" · ");
  const extra = {
    h2: (t) => `${t}\n${c.wV} 40% · ${c.wF} 35% · ${c.wR} 25%. ${c.wcap}`,
    h3: (t) => `${t}\n${c.nD}. ${c.riskNote}. ${c.sum}. ${c.totalL}: ${f2(S1.D)}`,
    h4: (t) => `${t}\n${list(S1, ["A", "B", "C", "D"])}. ${c.lastChip}`,
    h5: (t) => `${t}\n${c.evD}. ${c.confD}. ${c.evA}. ${c.confA}`,
    h6: (t) => `${t}\n${c.wV} 60% · ${c.wF} 25% · ${c.wR} 15%`,
    h7: (t) => `${t}\n${list(S2, ["A", "D", "C", "B"])}. ${c.held}`,
    h8: (t) => `${t}\n${c.stamp}`,
    h9: (t) => `${t}\n${c.doc}`,
  };
  const cues = [[0.1, 3.5, `${c.sender}: ${c.bubble}\n${c.last}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      cues.push([a + 0.05, 44.9, `${c.h10} ${c.fsub}\n${W1.join(" / ")}: ${c.fD1} · ${c.fA1}. ${W2.join(" / ")}: ${c.fD2} · ${c.fA2}`]);
      cues.push([45.0, D - 0.2, `${c.remedy}\n${c.ask}`]);
      continue;
    }
    if (k === "h6") {
      // The new weights are captioned only once the bar on screen has reached them.
      cues.push([a + 0.05, 26.5, c[k]], [26.6, b - 0.1, extra[k](c[k])]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the sponsor's line with the red "It ranked last." chip under it.
export const coverAt = 2.8;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.6, 8, 14, 19.2, 24.4, 27.8, 33, 36.6, 41, 45, 49];
