// Lesson video: AI Product Management 0.3, "It's his product. He can't approve it."
// Copy lives in videos/lessons/aipm-0.3.json. The proof is a three-column table: the decision,
// Faisal's letter, and who holds the A. The lesson's other RACI columns are not drawn.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.8;
// Headline beats: [key, start, end]. Beat 1 is the hook; beats 7 and 8 are the two speech bubbles
// (no headline); the rule sits in #final.
const HEADS = [
  ["h2", 3.6, 8], ["h3", 8, 11.6], ["h4", 11.6, 20], ["h5", 20, 24.2], ["h6", 24.2, 28.2], ["h9", 37.6, 41.6],
];
// The six decisions: Faisal's letter, the letter(s) of whoever holds the A, and that holder.
const FAISAL = ["R", "C", "C", "C", "R", "I"];
const HOLD = [["A", "hcb"], ["R/A", "dana"], ["R/A", "layla"], ["R/A", "sara"], ["A", "rania"], ["A", "hcb"]];
const DASHED = [2, 3]; // Layla and Sara: dotted-line people in the lesson's team diagram
const TALLY = `<bdi dir="ltr">R 2 · C 3 · I 1 · <b>A 0</b></bdi>`;
// "[[...]]" in the copy marks the words that take the accent colour; "{{...}}" keeps words on one line.
const strip = (s) => s.replace(/\[\[|\]\]|\{\{|\}\}/g, "");
const hl = (s, cls = "w") => s.split(/(\[\[.*?\]\]|\{\{.*?\}\})/).map((p) => p.trim()).filter(Boolean)
  .map((p) => (p.startsWith("[[") ? `<span class="grp">${words(p.slice(2, -2), `${cls} acc`)}</span>` : p.startsWith("{{") ? `<span class="grp">${words(p.slice(2, -2), cls)}</span>` : words(p, cls))).join(" ");
const tile = (t, cls = "til") => `<bdi dir="ltr" class="${cls}">${t === "R/A" ? "<u>R/</u>A" : t}</bdi>`;
// Sting geometry (px, English layout; mirrored for Arabic).
const NODE = { x: 540, y: 800 };
const FN = [[276, 560], [804, 560], [276, 1040], [804, 1040]];

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const O = rtl ? "100%" : "0"; // transform origin on the start side
  const OE = rtl ? "0" : "100%"; // transform origin on the end side
  const heads = HEADS.map(([k]) => (k === "h6"
    ? `<h2 class="head" id="h6"><span class="w" id="h6a">${iso(c.h6a)}</span><span class="w" id="h6b">${esc(c.h6b)}</span></h2>`
    : `<h2 class="head" id="${k}">${hl(c[k])}</h2>`)).join("\n        ");
  const who = (i) => {
    const k = HOLD[i][1];
    if (k === "hcb") return `<span class="who"><b class="long">${esc(c.hcb)}</b>${i === 5 ? `<span>${esc(c.owner)}</span>` : ""}</span>`;
    return `<span class="who"><b>${esc(c[k])}</b>${c[k + "R"] ? `<span>${esc(c[k + "R"])}</span>` : ""}</span>`;
  };
  const rows = c.rows.map((label, i) => `<div class="tr" id="r${i}">
            <div class="lab" id="lab${i}"><b>${i + 1}</b><span>${esc(label)}</span></div>
            <div class="fc" id="fc${i}"><bdi dir="ltr" class="fl" id="fl${i}">${FAISAL[i]}</bdi>${i === 5 ? `<span id="inf">${esc(c.inf)}</span>` : ""}</div>
            <div class="hc"><div class="slot" id="s${i}"><bdi dir="ltr">A</bdi><span>${rtl ? "؟" : "?"}</span></div><div class="hch${DASHED.includes(i) ? " dash" : ""}" id="hch${i}">${tile(HOLD[i][0]).replace('class="til"', `class="til" id="til${i}"`)}${who(i)}</div></div>
          </div>`).join("\n          ");
  const lg = (k, t) => `<span class="lg" id="lg${t}"><bdi dir="ltr" class="lt0${t === "A" ? " on" : ""}">${t}</bdi><span>${esc(c[k])}</span></span>`;
  const pageCells = Array.from({ length: 18 }, (_, i) => `<i${i % 3 === 1 ? ` class="pm" id="pm${Math.floor(i / 3)}"` : ""}></i>`).join("");
  const thumbRows = FAISAL.map((f, i) => `<div class="trw"><i class="bar" style="width:${[46, 40, 78, 34, 74, 62][i]}%"></i><bdi dir="ltr" class="tfl" id="tf${i}">${f}</bdi>${tile(HOLD[i][0], `tta${DASHED.includes(i) ? " dash" : ""}`).replace("<bdi", `<bdi id="ta${i}"`)}</div>`).join("");
  const phrases = c.quote.map((p, i) => `<span class="ph" id="ph${i}">${esc(p)}</span>`).join(" ");
  const replyParts = hl(c.reply, "rw");
  // the sting: four dashed chips round one solid node, joined by dashed lines drawn toward the node
  const mx = (x) => (rtl ? W - x : x);
  const fns = FN.map(([x0, y], i) => {
    const x = mx(x0), s = x < NODE.x ? 1 : -1, vs = y < NODE.y ? 1 : -1;
    const ax = x + s * 60, ay = y + vs * 54, bx = NODE.x - s * 110, by = NODE.y - vs * 77;
    const len = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
    return {
      chip: `<div class="fnc" id="fn${i}" style="left:${x - 200}px; top:${y - 52}px">${esc(c.fn[i])}<i class="stp" id="stp${i}"></i></div>`,
      line: `<i class="sln" id="sl${i}" data-len="${len.toFixed(1)}" style="left:${ax}px; top:${ay}px; transform: rotate(${ang.toFixed(2)}deg)"></i>`,
    };
  });
  const rule = c.rule.split(/(\[\[.*?\]\])/).filter(Boolean).map((p) => (p.startsWith("[[") ? `<span class="acc">${esc(p.slice(2, -2))}</span>` : esc(p))).join("");
  const strip6 = FAISAL.map((f) => `<bdi dir="ltr" class="lt">${f}</bdi>`).join("");
  const of6 = c.of6.split(/\s+/); // "0", "of", "6"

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #7d838e;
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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${O} 50%; display: block; }
      .w, .rw { display: inline-block; opacity: 0; }
      .num, .acc { color: var(--c); }
      .grp { white-space: nowrap; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h6 { color: var(--bad); } #h6 .w { display: block; }
      #h6a { font-size: ${rtl ? 80 : 88}px; line-height: ${rtl ? 1.2 : 1.05}; } #h6a bdi { font-family: "Inter", sans-serif; }
      #h6b { font-size: ${rtl ? 44 : 48}px; line-height: 1.3; }
      #h9 .acc { color: var(--bad); }
      .abs { position: absolute; opacity: 0; }
      .mono, .til, .fl, .lt, .lt0, .tfl, .tta { font-family: "JetBrains Mono", monospace; font-weight: 800; }
      .bar { display: block; height: 18px; border-radius: 6px; background: #3a3f48; }
      /* 1 - the hook: who he is, the page, the line */
      #idc { position: absolute; ${S}: 72px; top: 190px; padding: ${rtl ? "10px 28px 14px" : "16px 28px"}; border-radius: 16px; background: var(--panel); border: 3px solid #4a505b; border-inline-start: 10px solid var(--c); font-size: ${rtl ? 40 : 40}px; font-weight: 600; white-space: nowrap; }
      #page { position: absolute; left: 250px; width: 580px; top: 296px; height: 620px; padding: 30px 28px 32px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; display: flex; flex-direction: column; gap: 20px; }
      #page .bar { width: 52%; height: 20px; }
      .pg { flex: 1; display: grid; grid-template-columns: 300fr 236fr 394fr; grid-template-rows: repeat(6, 1fr); border: 2px solid #4a505b; border-radius: 12px; overflow: hidden; }
      .pg i { display: block; border: 1px solid #3a3f48; }
      #hook { position: absolute; left: 72px; right: 72px; top: ${rtl ? 940 : 956}px; font-size: ${rtl ? 76 : 84}px; line-height: ${rtl ? 1.36 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; transform-origin: ${O} 50%; }
      #hook span { display: block; white-space: nowrap; }
      #hk2 { color: var(--bad); }
      /* 2-6 - the table: decision, Faisal, who holds the A */
      #legend { position: absolute; left: 72px; right: 72px; top: 366px; height: 50px; display: flex; align-items: center; gap: ${rtl ? 30 : 18}px; }
      .lg { display: flex; align-items: center; gap: 9px; font-size: 30px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .lt0 { flex: none; width: 44px; height: 44px; border-radius: 10px; border: 3px solid var(--grey); font-size: 28px; display: flex; align-items: center; justify-content: center; }
      .lt0.on { background: var(--c); border-color: var(--c); color: #131519; }
      #tbl { position: absolute; left: 72px; right: 72px; top: 432px; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; opacity: 0; transform-origin: 50% 12%; }
      .tt { height: 60px; display: flex; align-items: center; padding: 0 22px; border-bottom: 2px solid #3a3f48; font-size: ${rtl ? 30 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .thr, .tr { display: grid; grid-template-columns: 300px 236px 1fr; }
      .thr { height: 58px; }
      .thr span { display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 32 : 32}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #thF { color: var(--c); } #thH { justify-content: flex-start; padding-inline-start: 22px; }
      .tr { height: 98px; border-top: 2px solid #3a3f48; opacity: 0; }
      #r5 { height: 132px; border-radius: 0 0 19px 19px; }
      .lab { display: flex; align-items: center; gap: 12px; padding-inline: 18px 6px; font-size: 32px; line-height: ${rtl ? 1.3 : 1.2}; font-weight: 600; color: var(--muted); min-width: 0; }
      .lab b { flex: none; width: 22px; text-align: center; font-family: "Inter", sans-serif; font-weight: 800; color: var(--c); }
      .fc { display: flex; flex-direction: column; align-items: center; justify-content: center; }
      .fl { font-size: 52px; line-height: 1; color: var(--ink); opacity: 0; display: flex; align-items: center; justify-content: center; }
      #fl5 { width: 62px; height: 62px; border-radius: 50%; border: 4px solid var(--bad); font-size: 42px; }
      #inf { margin-top: ${rtl ? 0 : 5}px; font-size: 30px; line-height: 1.2; font-weight: 800; color: var(--bad); white-space: nowrap; opacity: 0; }
      .hc { position: relative; display: flex; align-items: center; padding-inline: 10px; min-width: 0; }
      .slot { position: absolute; inset-inline-start: 20px; top: 50%; margin-top: -28px; height: 56px; padding: 0 18px; border-radius: 14px; border: 3px solid rgba(var(--c-rgb), 0.8); display: flex; align-items: center; gap: 14px; font-family: "Inter", sans-serif; font-size: 32px; font-weight: 800; color: rgba(var(--c-rgb), 0.6); opacity: 0; }
      .hch { display: flex; align-items: center; gap: 12px; padding: 5px 10px; border-radius: 16px; border: 3px solid transparent; opacity: 0; min-width: 0; }
      .hch.dash { border: 3px dashed var(--muted); padding-inline-end: 16px; }
      .til { flex: none; height: 52px; min-width: 52px; padding: 0 10px; border-radius: 12px; background: var(--c); color: #131519; font-size: 32px; display: flex; align-items: center; justify-content: center; }
      .til u, .tta u { text-decoration: none; opacity: 0.6; }
      .who { font-size: 30px; line-height: ${rtl ? 1.3 : 1.15}; min-width: 0; }
      .who b { display: block; font-weight: 800; } .who b.long { font-weight: 600; }
      .who span { display: block; font-weight: 600; color: var(--muted); }
      #r5 .who span { color: var(--c); }
      #fcol { position: absolute; inset-inline-start: 300px; width: 236px; top: 62px; bottom: -3px; border: 3px solid rgba(var(--c-rgb), 0.75); border-radius: 14px; opacity: 0; }
      #brk { position: absolute; inset-inline-end: -30px; width: 20px; top: 169px; height: 507px; border: 4px solid var(--c); border-inline-start: 0; border-start-end-radius: 12px; border-end-end-radius: 12px; opacity: 0; }
      #brkL { position: absolute; inset-inline-end: -36px; top: 398px; padding: ${rtl ? "0 12px 4px" : "3px 12px"}; border-radius: 12px; background: #131519; border: 3px solid var(--c); color: var(--c); font-size: 30px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #cnt { ${S}: 365px; width: 256px; top: 1192px; height: 56px; border-radius: 14px; border: 3px solid #4a505b; background: var(--panel); display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 800; white-space: nowrap; }
      #cnt bdi { font-family: "Inter", sans-serif; }
      #cntB { display: none; }
      #tally { ${S}: 245px; width: 496px; top: 1192px; height: 56px; display: flex; align-items: center; justify-content: center; font-family: "JetBrains Mono", monospace; font-size: 36px; font-weight: 800; white-space: nowrap; }
      #tally b { color: var(--bad); font-weight: 800; }
      /* 7-8 - the table as a thumbnail, and the exchange */
      #cchip { ${E}: 72px; top: 92px; padding: 8px 20px; border-radius: 14px; border: 3px solid var(--bad); background: #131519; color: var(--bad); font-size: 32px; font-weight: 800; white-space: nowrap; }
      #cchip bdi { font-family: "Inter", sans-serif; }
      #thumb { left: 240px; width: 600px; top: 186px; padding: 10px 0; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; }
      .trw { height: 62px; display: grid; grid-template-columns: 1fr 120px 190px; align-items: center; border-top: 2px solid var(--line); }
      .trw:first-child { border-top: 0; }
      .trw .bar { margin-inline-start: 24px; }
      .tfl { justify-self: center; width: 66px; height: 48px; border-radius: 10px; font-size: 36px; color: #c9c6c0; display: flex; align-items: center; justify-content: center; }
      .tta { justify-self: start; margin-inline-start: 26px; height: 42px; min-width: 42px; padding: 0 8px; border-radius: 10px; background: rgba(var(--c-rgb), 0.8); color: #131519; font-size: 30px; display: flex; align-items: center; justify-content: center; }
      .tta.dash { outline: 3px dashed var(--muted); outline-offset: 3px; }
      .say { position: absolute; left: 72px; right: 72px; display: flex; flex-direction: column; opacity: 0; }
      .snd { font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); margin-bottom: 12px; display: flex; align-items: center; gap: 12px; }
      .snd i { width: 16px; height: 16px; border-radius: 50%; display: block; }
      .bub { border-radius: 40px; background: #1d1b26; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      #say1 { top: 712px; align-items: flex-start; transform-origin: ${O} 0; }
      #say1 .snd i { background: var(--c); }
      #bub1 { width: 860px; padding: ${rtl ? "26px 42px 36px" : "38px 44px 42px"}; border: 4px solid var(--c); border-end-start-radius: 8px; font-size: ${rtl ? 62 : 66}px; line-height: ${rtl ? 1.45 : 1.2}; }
      .ph { opacity: 0; }
      #say2 { top: 850px; align-items: flex-end; transform-origin: ${OE} 100%; }
      #say2 .snd i { background: var(--good); }
      #bub2 { width: 900px; padding: ${rtl ? "26px 42px 36px" : "38px 44px 42px"}; border: 4px solid var(--good); background: #1f2a24; border-end-end-radius: 8px; font-size: ${rtl ? 56 : 58}px; line-height: ${rtl ? 1.45 : 1.2}; }
      /* 9 - the sting: four functions, each able to stop the launch */
      #node { left: ${NODE.x - 170}px; top: ${NODE.y - 77}px; width: 340px; height: 154px; border-radius: 30px; background: var(--c); color: #131519; font-size: ${rtl ? 60 : 64}px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      .fnc { position: absolute; width: 400px; height: 104px; border-radius: 22px; border: 4px dashed var(--muted); background: var(--panel); font-size: ${rtl ? 44 : 44}px; font-weight: 800; white-space: nowrap; display: flex; align-items: center; justify-content: center; opacity: 0; }
      .stp { position: absolute; top: -24px; inset-inline-end: -20px; width: 54px; height: 54px; border-radius: 13px; background: var(--bad); display: flex; align-items: center; justify-content: center; opacity: 0; }
      .stp::after { content: ""; width: 22px; height: 22px; border-radius: 4px; background: #131519; display: block; }
      .sln { position: absolute; display: block; width: 0; height: 0; border-top: 5px dashed var(--muted); transform-origin: 0 50%; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 178 : 188}px; bottom: 100px; display: flex; flex-direction: column; justify-content: space-between; }
      .fx { opacity: 0; }
      .rule { text-align: center; font-size: ${rtl ? 72 : 64}px; line-height: ${rtl ? 1.3 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      .cards { display: flex; gap: 20px; align-items: stretch; }
      .cd { flex: 1; min-width: 0; padding: ${rtl ? "14px 18px 16px" : "20px 18px"}; border-radius: 22px; background: #15171c; border: 3px solid #4a505b; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
      .strip { display: flex; gap: 8px; justify-content: center; }
      .lt { width: 58px; height: 58px; border-radius: 12px; border: 3px solid #4a505b; background: var(--panel); font-size: 36px; color: var(--ink); display: flex; align-items: center; justify-content: center; }
      .acc0 { display: flex; align-items: baseline; justify-content: center; gap: 12px; color: var(--bad); font-size: ${rtl ? 36 : 34}px; font-weight: 800; white-space: nowrap; }
      .acc0 .big { font-family: "Inter", sans-serif; font-size: 96px; line-height: 1; }
      .acc0 bdi { font-family: "Inter", sans-serif; }
      .cdt { font-size: ${rtl ? 34 : 34}px; line-height: 1.25; font-weight: 800; }
      .fgs { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
      .fg { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 30px; line-height: 1.2; font-weight: 600; text-align: center; }
      .fg .lt.a { background: var(--c); border-color: var(--c); color: #131519; }
      .fg .lt.c { border: 3px dashed var(--muted); color: var(--muted); }
      .fg .lt.i { border: 4px solid var(--bad); border-radius: 50%; color: var(--bad); }
      .rem { padding: ${rtl ? "14px 26px 18px" : "20px 26px"}; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; border-inline-start: 12px solid var(--c); display: flex; flex-direction: column; gap: ${rtl ? 8 : 12}px; }
      .rl { display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 36 : 35}px; line-height: 1.25; font-weight: 800; text-wrap: balance; }
      .rl i { flex: none; width: 24px; height: 24px; border-radius: 7px; border: 3px dashed var(--c); display: block; }
      .fchips { display: flex; gap: 10px; padding-inline-start: 40px; }
      .fch { padding: ${rtl ? "2px 14px 6px" : "5px 14px"}; border-radius: 12px; border: 3px dashed var(--muted); font-size: 30px; font-weight: 600; white-space: nowrap; }
      .ask { padding: ${rtl ? "14px 24px 20px" : "24px 24px"}; border-radius: 18px; background: var(--c); color: #131519; text-align: center; font-size: ${rtl ? 52 : 56}px; line-height: 1.2; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .meta { display: flex; flex-direction: column; align-items: flex-start; gap: ${rtl ? 4 : 8}px; }
      .mrow1 { display: flex; align-items: center; gap: 6px 18px; flex-wrap: wrap; white-space: nowrap; }
      .chip { padding: 7px 20px; border-radius: 999px; background: var(--c); color: #131519; font-size: 30px; font-weight: 600; }
      .free { font-size: 30px; font-weight: 600; color: var(--ink); }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 8px 18px; border-radius: 12px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.3; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div class="abs" id="cchip">${iso(c.of6)}</div>

        <div id="idc">${esc(c.card)}</div>
        <div id="page"><i class="bar"></i><div class="pg">${pageCells}</div></div>
        <div id="hook"><span id="hk1">${esc(c.hook1)}</span><span id="hk2">${esc(c.hook2)}</span></div>

        ${heads}

        <div id="legend">${lg("lgA", "A")}${lg("lgR", "R")}${lg("lgC", "C")}${lg("lgI", "I")}</div>
        <div id="tbl">
          <div class="tt">${esc(c.title)}</div>
          <div class="thr"><span></span><span id="thF">${esc(c.faisal)}</span><span id="thH">${esc(c.thH)}</span></div>
          ${rows}
          <i id="fcol"></i>
          <i id="brk"></i>
          <span id="brkL">${iso(c.x2)}</span>
        </div>
        <div class="abs" id="cnt"><span id="cntA">${iso(c.cnt0)}</span><span id="cntB">${iso(c.of6)}</span></div>
        <div class="abs" id="tally">${TALLY}</div>

        <div class="abs" id="thumb">${thumbRows}</div>
        <div class="say" id="say1"><div class="snd"><i></i><span>${esc(c.faisal)}</span></div><div class="bub" id="bub1">${phrases}</div></div>
        <div class="say" id="say2"><div class="snd"><i></i><span>${esc(c.rania)}</span></div><div class="bub" id="bub2">${replyParts}</div></div>

        ${fns.map((f) => f.line).join("")}
        <div class="abs" id="node">${esc(c.node)}</div>
        ${fns.map((f) => f.chip).join("\n        ")}

        <div id="final">
          <div class="rule fx" id="f0">${rule}</div>
          <div class="cards">
            <div class="cd fx" id="cd1"><div class="strip">${strip6}</div><div class="acc0"><span>${esc(c.accL)}</span><bdi dir="ltr" class="big">${of6[0]}</bdi><span>${esc(of6[1])} <bdi dir="ltr">${of6[2]}</bdi></span></div></div>
            <div class="cd fx" id="cd2"><div class="cdt">${esc(c.fgo)}</div><div class="fgs">
              <div class="fg"><bdi dir="ltr" class="lt a">A</bdi><span>${esc(c.capOwner)}</span></div>
              <div class="fg"><bdi dir="ltr" class="lt c">C</bdi><span>${esc(c.layla)}</span></div>
              <div class="fg"><bdi dir="ltr" class="lt i">I</bdi><span>${esc(c.faisal)}</span></div>
            </div></div>
          </div>
          <div class="rem fx" id="f2">
            <div class="rl"><i></i><span>${esc(c.r1)}</span></div>
            <div class="fchips">${c.fn.map((f) => `<span class="fch">${esc(f)}</span>`).join("")}</div>
            <div class="rl"><i></i><span>${esc(c.r2)}</span></div>
          </div>
          <div class="ask fx" id="f3">${esc(c.ask)}</div>
          <div class="meta fx" id="f4">
            <div class="mrow1"><span class="chip">${iso(c.course)}</span><span class="free">${esc(c.free)}</span></div>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const dx = ${rtl ? -1 : 1}; // +x points to the end side
      const INK = "#ece9e3", BAD = "#ff6b5e", WARN = "#f2b84b", C = "${v.color}", CA = (a) => "rgba(${rgb(v.color)}, " + a + ")";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in", pop = "back.out(2)";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const shake = (sel, t) => { tl.to(sel, { x: -8, duration: 0.05 }, t); tl.to(sel, { x: 8, duration: 0.08 }, t + 0.05); tl.to(sel, { x: -4, duration: 0.07 }, t + 0.13); tl.to(sel, { x: 0, duration: 0.06 }, t + 0.2); };
      const pulse = (sel, t, s = 1.2, dur = 0.18) => tl.fromTo(sel, { scale: 1 }, { scale: s, duration: dur, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: k === "h6" ? 0.5 : 0.06 }, a + 0.05);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook. Card, page and both lines are on screen at frame 0; his column is marked at 1.4.
      tl.fromTo("#page", { scale: 0.95 }, { scale: 1, duration: 0.3, ease: inn }, 0);
      tl.fromTo("#hook", { scale: 1 }, { scale: 1.04, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.2);
      for (let i = 0; i < 6; i++) {
        tl.to("#pm" + i, { backgroundColor: CA(0.7), duration: 0.14 }, 1.4 + i * 0.08);
        tl.to("#pm" + i, { backgroundColor: CA(0.2), borderColor: CA(0.8), duration: 0.3 }, 1.54 + i * 0.08);
      }
      hide(["#idc", "#page", "#hook"], 3.35, 0.22);

      // 2 - the grid arrives: six numbered decisions, the two person columns still empty
      tl.fromTo("#tbl", { opacity: 0, scale: 0.62 }, { opacity: 1, scale: 1, duration: 0.45, ease: inn }, 3.62);
      for (let i = 0; i < 6; i++) show("#r" + i, 4.2 + i * 0.3, { y: 22 }, 0.35);

      // 3 - the question: his column, and an empty A slot in every row
      show("#thF", 8.2, { y: -20 }, 0.3);
      show("#thH", 8.2, { y: -20 }, 0.3);
      tl.fromTo("#fcol", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 8.25);
      tl.fromTo(".slot", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: pop }, 8.4);
      show("#lgA", 8.6, { y: 12 }, 0.3);
      tl.to(".slot", { opacity: 0.5, duration: 0.45, yoyo: true, repeat: 3, ease: "sine.inOut" }, 8.9);

      // 4 - the proof, rows 1 to 5: each A lands, then his cell in the same row; the counter never moves
      show("#cnt", 11.8, { y: 14 }, 0.3);
      for (let i = 0; i < 5; i++) {
        const t = 12.2 + i * 1.4;
        tl.to("#lab" + i, { color: INK, duration: 0.25 }, t);
        tl.to("#s" + i, { opacity: 0, scaleY: 0, duration: 0.14, ease: out }, t + 0.05);
        tl.fromTo("#hch" + i, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.26, ease: pop }, t + 0.19);
        tl.fromTo("#fl" + i, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, t + 0.55);
        shake("#cnt", t + 0.9);
      }
      show("#lgR", 12.9, { y: 12 }, 0.3);
      show("#lgC", 14.3, { y: 12 }, 0.3);

      // 5 - the final go: the same holder as row 1 has the A; Faisal's cell is a plain I
      tl.to(["#r0", "#r1", "#r2", "#r3", "#r4"], { opacity: 0.45, duration: 0.3 }, 20.05);
      tl.to("#r5", { scale: 1.06, backgroundColor: "#221f2c", boxShadow: "0 0 0 4px " + C, duration: 0.35, ease: inn }, 20.05);
      tl.to("#lab5", { color: INK, duration: 0.25 }, 20.1);
      tl.to("#s5", { opacity: 0, scaleY: 0, duration: 0.14, ease: out }, 20.4);
      tl.fromTo("#hch5", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.26, ease: pop }, 20.54);
      tl.fromTo("#brk", { opacity: 0.8, clipPath: "inset(100% 0% 0% 0%)" }, { opacity: 0.8, clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "power1.inOut" }, 20.65);
      tl.to("#r0", { opacity: 1, duration: 0.25 }, 20.9);
      tl.fromTo("#brkL", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: pop }, 21.0);
      tl.fromTo("#fl5", { opacity: 0, rotationX: 90 }, { opacity: 1, rotationX: 0, duration: 0.5, ease: "power2.out" }, 21.6);
      tl.fromTo("#inf", { opacity: 1, clipPath: "inset(0% ${rtl ? "0% 0% 100%" : "100% 0% 0%"})" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.35, ease: "none" }, 22.1);
      show("#lgI", 22.2, { y: 12 }, 0.3);
      tl.set("#cntA", { display: "none" }, 22.8);
      tl.set("#cntB", { display: "inline" }, 22.8);
      tl.to("#cnt", { color: BAD, borderColor: BAD, duration: 0.2 }, 22.8);
      shake("#cnt", 22.85);

      // 6 - the count: his column lights top to bottom, the tally, then all six A tiles together
      tl.to(["#r1", "#r2", "#r3", "#r4"], { opacity: 1, duration: 0.3 }, 24.25);
      tl.to("#r5", { scale: 1, backgroundColor: "rgba(34,31,44,0)", boxShadow: "0 0 0 0px " + C, duration: 0.3 }, 24.25);
      for (let i = 0; i < 6; i++) {
        tl.to("#fc" + i, { backgroundColor: CA(0.3), duration: 0.14 }, 24.6 + i * 0.15);
        tl.to("#fc" + i, { backgroundColor: CA(0.1), duration: 0.3 }, 24.74 + i * 0.15);
        pulse("#fl" + i, 24.6 + i * 0.15, 1.25, 0.12);
      }
      hide("#cnt", 25.4, 0.15);
      show("#tally", 25.6, { y: 12 }, 0.35);
      for (let i = 0; i < 6; i++) pulse("#til" + i, 26.2, 1.22, 0.2);
      tl.to("#brk", { opacity: 1, duration: 0.3 }, 26.2);
      pulse("#brkL", 26.2, 1.15, 0.2);

      // 7 - Faisal's line: the table becomes a thumbnail; each phrase lights one cell
      hide(["#legend", "#tally"], 28.22, 0.2);
      tl.to("#tbl", { opacity: 0, scale: 0.6, y: -150, duration: 0.3, ease: "power2.in" }, 28.22);
      show("#thumb", 28.35, { scale: 1.3, y: 60 }, 0.35);
      show("#cchip", 28.45, { scale: 0.6 }, 0.3);
      show("#say1", 28.5, { y: 30 }, 0.3);
      [28.7, 29.8, 30.9].forEach((t, i) => tl.fromTo("#ph" + i, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t));
      tl.to("#tf4", { backgroundColor: CA(0.35), color: "#ffffff", scale: 1.15, duration: 0.3, ease: pop }, 28.7);
      tl.to("#ta5", { backgroundColor: C, scale: 1.25, boxShadow: "0 0 26px " + CA(0.8), duration: 0.3, ease: pop }, 29.8);
      tl.to("#ta2", { backgroundColor: WARN, outlineColor: WARN, scale: 1.2, boxShadow: "0 0 26px rgba(242,184,75,0.7)", duration: 0.3, ease: pop }, 30.9);

      // 8 - Rania's reply
      tl.to("#say1", { scale: 0.5, y: -104, opacity: 0.55, duration: 0.3, ease: "power2.inOut" }, 32.82);
      tl.fromTo("#say2", { opacity: 0, scale: 0.5, x: 60 * dx }, { opacity: 1, scale: 1, x: 0, duration: 0.35, ease: inn }, 33.0);
      const rws = gsap.utils.toArray("#bub2 .rw");
      tl.fromTo(rws[0], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25, ease: inn }, 33.1);
      tl.fromTo(rws.slice(1), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.11 }, 33.6);
      pulse("#tf4", 35.2, 1.4, 0.2);
      hide(["#thumb", "#say1", "#say2"], 37.32, 0.22);

      // 9 - the sting: four functions; each dashed line is drawn toward the node, then a stop mark
      tl.fromTo("#node", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: pop }, 37.8);
      for (let i = 0; i < 4; i++) {
        show("#fn" + i, 37.85 + i * 0.06, { scale: 0.8, y: 0 }, 0.3);
        const t = 38.2 + i * 0.4, len = Number(document.getElementById("sl" + i).dataset.len);
        tl.fromTo("#sl" + i, { width: 0, opacity: 1 }, { width: len, opacity: 1, duration: 0.28, ease: "none" }, t);
        tl.fromTo("#stp" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t + 0.28);
      }
      for (let i = 0; i < 4; i++) pulse("#stp" + i, 40.2, 1.35, 0.2);
      hide(["#node", ".sln", "#cchip"], 41.35, 0.2);

      // 10 - the final frame: the four chips travel into the remedy panel; all still from 42.8
      for (let i = 0; i < 4; i++) tl.to("#fn" + i, { y: i < 2 ? 260 : -160, x: (i % 2 ? -1 : 1) * 120 * dx, scale: 0.45, opacity: 0, duration: 0.3, ease: "power2.in" }, 41.62);
      show("#f0", 41.8, { y: 24 }, 0.3);
      show("#cd1", 42.0, { y: 24 }, 0.3);
      show("#cd2", 42.06, { y: 24 }, 0.3);
      show("#f2", 42.2, { y: 24 }, 0.3);
      show("#f3", 42.35, { scale: 0.96, y: 0 }, 0.3);
      show("#f4", 42.5, { y: 12 }, 0.3);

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
  const cm = lang === "ar" ? "،" : ","; // Arabic text takes the Arabic comma
  const holder = (i) => { const k = HOLD[i][1]; return `${HOLD[i][0]} ${c[k]}${c[k + "R"] ? ` (${c[k + "R"]})` : ""}`; };
  const extra = {
    h2: (t) => `${t}\n${c.title}: ${c.rows.map((r, i) => `${i + 1} ${r}`).join(" · ")}`,
    h3: (t) => `${t}\n${c.faisal} | ${c.thH}`,
    h4: (t) => `${t}\n${[0, 1, 2, 3, 4].map((i) => `${i + 1}: ${holder(i)}${cm} ${c.faisal} ${FAISAL[i]}`).join(" · ")}\n${c.cnt0}`,
    h5: (t) => `${t}\n6: ${holder(5)}${cm} ${c.owner} · ${c.faisal} I${cm} ${c.inf} · ${c.of6}`,
    h6: () => `${c.h6a} ${c.h6b}\nR 2 · C 3 · I 1 · A 0`,
    h9: (t) => `${t}\n${c.fn.join(" · ")}`,
  };
  const cues = [[0.1, 3.5, `${c.card}\n${c.hook1} ${c.hook2}`]];
  for (const [k, a, b] of HEADS.slice(0, 5)) cues.push([a + 0.05, b - 0.1, extra[k](strip(c[k] || ""))]);
  cues.push([28.5, 32.7, `${c.faisal}: ${c.quote.join(" ")}`]);
  cues.push([33.0, 37.4, `${c.rania}: ${strip(c.reply)}`]);
  cues.push([37.65, 41.5, extra.h9(strip(c.h9))]);
  cues.push([41.7, 45.6, `${strip(c.rule)}\nR C C C R I · ${c.accL} ${c.of6} · ${c.fgo} ${c.capOwner} A · ${c.layla} C · ${c.faisal} I`]);
  cues.push([45.6, D - 0.2, `${c.r1} ${c.fn.join(" · ")}\n${c.r2}\n${c.ask}`]);
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: who he is, the page with his column marked, and both lines of the hook.
export const coverAt = 2.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.6, 8, 11.6, 20, 24.2, 28.2, 32.8, 37.6, 41.6, 45.6, 49.8];
