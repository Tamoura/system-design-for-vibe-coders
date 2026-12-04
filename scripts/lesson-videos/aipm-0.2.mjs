// Lesson video: AI Product Management 0.2, "Same question, asked twice. Two different answers."
// Copy lives in videos/lessons/aipm-0.2.json. Every picture is schematic: grey bars, no answer text.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49;
// Headline beats: [key, start, end]. Beat 1 (#h1) is on screen from frame 0; the rule sits in #final.
const HEADS = [
  ["h2", 3.8, 8.4], ["h3", 8.4, 12.4], ["h4", 12.4, 16.4], ["h5", 16.4, 20.2],
  ["h6", 20.2, 25.6], ["h7", 25.6, 32], ["h8", 32, 38],
];
const TICK = "✓";
const SCORE = `<bdi dir="ltr">20 / 20</bdi>`;
// "[[...]]" in the copy marks the words that take the accent colour.
const strip = (s) => s.replace(/\[\[|\]\]/g, "");
const hl = (s, cls = "w") => s.split(/(\[\[.*?\]\])/).map((p) => p.trim()).filter(Boolean)
  .map((p) => (p.startsWith("[[") ? `<span class="grp">${words(p.slice(2, -2), `${cls} acc`)}</span>` : words(p, cls))).join(" ");
const bars = (ws, cls = "") => ws.map((w, i) => `<i class="bar b${i} ${cls}" style="width:${w}%"></i>`).join("");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const O = rtl ? "100%" : "0"; // transform origin on the start side
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${hl(c[k])}</h2>`).join("\n        ");
  // the two answers in miniature: one with the condition row, one with the empty slot
  const pair = (id, cls = "") => `<div class="mini ${cls}" id="${id}"><div class="mc">${bars([100, 70, 90])}<i class="mrow g"></i></div><span class="neq"></span><div class="mc">${bars([70, 100, 50])}<i class="mrow d"></i></div></div>`;
  const person = (i) => `<div class="cu" id="cu${i}"><span class="sb"><i class="d0"></i><i class="d1"></i><i class="d2"></i></span><span class="hd"></span><span class="sh"></span>${i === 6 ? `<i class="rg" id="ring1"></i>` : ""}${i === 3 ? `<i class="rg dash" id="ring2"></i>` : ""}</div>`;
  const people = Array.from({ length: 10 }, (_, i) => person(i)).join("");
  const cells = (p) => Array.from({ length: 20 }, (_, i) => `<div class="cell"><i class="tk ${p}r${Math.floor(i / 5)}" id="${p}${i}">${TICK}</i></div>`).join("");
  const table = (id, cls, label) => `<div class="abs tab ${cls}" id="${id}"><small>${esc(label)}</small><div class="tgrid">${Array.from({ length: 3 }, () => `<span><i class="bar" style="width:38%"></i><i class="bar" style="width:52%"></i></span>`).join("")}</div></div>`;
  const outA = [100, 70, 90, 50], outB = [60, 100, 40];
  const oc = (id, cls, ws) => `<div class="oc ${cls}" id="${id}">${bars(ws)}</div>`;
  const specWords = c.specLine.split(/\s+/);
  specWords[0] = (rtl ? "«" : "“") + specWords[0];
  specWords[specWords.length - 1] += rtl ? "»" : "”";
  const specLine = specWords.map((w) => `<span class="sw">${esc(w)}<i class="st"></i></span>`).join(" ");
  const rates = c.rates.split(/(\[\[.*?\]\])/).filter(Boolean).map((p) => (p.startsWith("[[") ? `<span class="gs">${esc(p.slice(2, -2))}<i id="gsUl"></i></span>` : esc(p))).join("");
  const rule2 = c.rule2.split(/(\[\[.*?\]\])/).filter(Boolean).map((p) => (p.startsWith("[[") ? `<span class="acc">${esc(p.slice(2, -2))}</span>` : esc(p))).join("");
  const miniTicks = Array.from({ length: 20 }, () => `<i>${TICK}</i>`).join("");
  const miniPeople = Array.from({ length: 10 }, () => `<i class="mp"><b></b><u></u></i>`).join("");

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
      .w { display: inline-block; opacity: 0; }
      .num, .acc { color: var(--c); }
      .grp { white-space: nowrap; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h3 .acc, #h3 .num { color: var(--good); }
      #h1 { opacity: 1; font-size: ${rtl ? 62 : 62}px; text-wrap: nowrap; }
      #h1 > span { display: block; white-space: nowrap; }
      #h1 .x { display: inline; }
      #h1b { opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .bar { display: block; height: 30px; border-radius: 8px; background: #4a505b; transform-origin: ${O} 50%; }
      /* the "not equal" sign, drawn (no glyph needed) */
      .neq { position: relative; display: inline-block; flex: none; width: 1em; height: 1em; color: var(--warn); }
      .neq::before { content: ""; position: absolute; left: 10%; right: 10%; top: 30%; height: 12%; background: currentColor; border-radius: 3px; box-shadow: 0 0.28em 0 currentColor; }
      .neq::after { content: ""; position: absolute; left: 44%; top: 6%; width: 12%; height: 88%; background: currentColor; border-radius: 3px; transform: rotate(28deg); }
      /* the demo stamp, opposite the brand */
      #stamp { position: absolute; ${E}: 72px; top: 52px; padding: 9px 18px; border-radius: 14px; border: 2px solid #4a505b; background: rgba(19,21,25,0.85); font-size: 30px; font-weight: 600; color: var(--muted); white-space: nowrap; display: flex; gap: 10px; align-items: center; transform-origin: ${rtl ? "0" : "100%"} 0; }
      #stamp bdi { font-family: "Inter", sans-serif; font-weight: 800; color: var(--ink); }
      /* 1 - the chat: same question twice, two answers */
      #chat { position: absolute; left: 72px; right: 72px; top: 400px; }
      .qb, .ab { position: absolute; display: flex; align-items: center; gap: 26px; padding: 0 34px; opacity: 0; }
      .qb { inset-inline-end: 0; width: 470px; height: 140px; border-radius: 40px; border-end-end-radius: 8px; background: rgba(var(--c-rgb), 0.16); border: 3px solid rgba(var(--c-rgb), 0.7); }
      .qb .bar { background: rgba(var(--c-rgb), 0.55); height: 26px; }
      .ab { inset-inline-start: 0; width: 590px; border-radius: 40px; border-end-start-radius: 8px; background: var(--panel); border: 3px solid #4a505b; }
      .col { flex: 1; display: flex; flex-direction: column; gap: 18px; }
      .badge { flex: none; width: 68px; height: 68px; border-radius: 50%; background: var(--c); color: #131519; font-family: "Inter", sans-serif; font-size: 40px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      #q1 { top: 0; opacity: 1; } #a1 { top: 164px; height: 236px; }
      #q2 { top: 436px; } #a2 { top: 600px; height: 190px; }
      #neq1 { inset-inline-start: 180px; top: 430px; width: 150px; height: 150px; border-radius: 50%; border: 5px solid var(--warn); background: #24201a; display: flex; align-items: center; justify-content: center; font-size: 96px; }
      /* 2 - the two answers side by side */
      #cards2 { position: absolute; left: 72px; right: 72px; top: 400px; display: flex; gap: 40px; }
      .acard { flex: 1; height: 680px; padding: 34px 32px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; display: flex; flex-direction: column; gap: 34px; opacity: 0; }
      .acard b { font-size: ${rtl ? 46 : 46}px; font-weight: 800; line-height: 1.2; }
      .acard .bar { height: 38px; }
      .crow { margin-top: auto; height: 120px; border-radius: 18px; display: flex; align-items: center; gap: 16px; padding: 0 22px; font-size: ${rtl ? 38 : 36}px; font-weight: 600; opacity: 0; }
      #crow1 { border: 4px solid var(--good); background: rgba(108,196,160,0.12); color: var(--good); }
      #crow1 .bar { background: var(--good); width: 70px; height: 24px; opacity: 0.6; }
      #crow2 { border: 4px dashed #4a505b; justify-content: center; text-align: center; color: var(--warn); font-size: ${rtl ? 36 : 30}px; }
      #noc { opacity: 0; }
      #guide { position: absolute; left: 50%; margin-left: -24px; width: 48px; top: 584px; border-top: 5px dashed var(--warn); transform-origin: ${O} 50%; opacity: 0; }
      #schem { left: 72px; right: 72px; top: 1118px; text-align: center; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); }
      /* the two answers in miniature */
      .mini { display: flex; align-items: center; gap: 0.4em; font-size: 36px; }
      .mc { width: 3.4em; height: 4em; border-radius: 0.36em; border: 2px solid #4a505b; background: var(--panel); padding: 0.36em; display: flex; flex-direction: column; gap: 0.28em; }
      .mc .bar { height: 0.3em; border-radius: 0.1em; }
      .mrow { display: block; margin-top: auto; height: 0.8em; border-radius: 0.2em; }
      .mrow.g { background: rgba(108,196,160,0.3); border: 2px solid var(--good); }
      .mrow.d { border: 2px dashed var(--warn); }
      #pairC { ${E}: 72px; top: 1070px; }
      /* 3 - the demo scoreboard */
      #board { left: 72px; right: 72px; top: 420px; padding: 40px 32px 52px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; transform-origin: ${rtl ? "0" : "100%"} 0; }
      .cap { font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); margin-bottom: 22px; }
      #boardBody { display: flex; align-items: center; }
      .tgrid5 { display: grid; grid-template-columns: repeat(5, var(--cell)); gap: var(--gap); flex: none; }
      .cell { width: var(--cell); height: var(--cell); border-radius: 14px; background: #15171c; border: 2px solid #3a3f48; display: flex; align-items: center; justify-content: center; }
      #bgrid { --cell: 90px; --gap: 14px; margin-inline-end: 26px; }
      #bgrid .tk { font-size: 56px; opacity: 0; }
      .cnt { flex: 1; text-align: center; font-family: "Inter", sans-serif; font-size: 92px; font-weight: 800; letter-spacing: -0.03em; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--muted); }
      /* 4 - ten real customers */
      #custCap { ${S}: 72px; top: 396px; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); }
      #cust { position: absolute; left: 72px; right: 72px; top: 465px; display: grid; grid-template-columns: repeat(5, 1fr); row-gap: 30px; transform-origin: 50% 0; }
      .cu { position: relative; height: 250px; display: flex; flex-direction: column; align-items: center; opacity: 0; }
      .sb { width: 112px; height: 62px; border-radius: 22px; border: 3px solid #4a505b; background: var(--panel); display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 22px; }
      .sb i { width: 13px; height: 13px; border-radius: 50%; background: var(--ink); opacity: 0; display: block; }
      .hd { width: 64px; height: 64px; border-radius: 50%; background: var(--grey); display: block; }
      .sh { width: 124px; height: 58px; margin-top: 6px; border-radius: 62px 62px 14px 14px; background: var(--grey); display: block; }
      .rg { position: absolute; left: 50%; top: 68px; width: 164px; height: 164px; margin-left: -82px; border-radius: 50%; border: 6px solid var(--c); opacity: 0; display: block; }
      .rg.dash { border-style: dashed; }
      .ln { position: absolute; background: var(--c); opacity: 0; display: block; }
      #ln1v { inset-inline-start: 349px; top: 977px; width: 4px; height: 167px; transform-origin: 50% 0; }
      #ln1h { inset-inline-start: 349px; top: 1140px; height: 4px; width: 330px; transform-origin: ${O} 50%; }
      /* 5 - another customer: two fee schedules in one answer */
      .tab { top: 826px; width: 262px; }
      .tab small { display: block; font-size: ${rtl ? 34 : 32}px; font-weight: 800; margin-bottom: 10px; }
      .tgrid { border-radius: 14px; border: 3px solid; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
      .tgrid span { display: flex; gap: 12px; }
      .tgrid .bar { height: 24px; border-radius: 6px; }
      #tabA { inset-inline-start: 72px; color: var(--c); } #tabA .bar { background: var(--c); }
      #tabB { inset-inline-end: 72px; color: var(--warn); } #tabB .bar { background: var(--warn); }
      #mix { left: 380px; width: 320px; top: 874px; height: 186px; padding: 26px 24px; border-radius: 20px; background: var(--panel); border: 3px solid #4a505b; display: flex; flex-direction: column; gap: 14px; }
      #mix .bar { height: 22px; border-radius: 6px; opacity: 0; }
      .ta { background: var(--c) !important; } .tb { background: var(--warn) !important; }
      #conf { position: absolute; inset-inline-start: -24px; top: -36px; padding: 6px 16px; border-radius: 12px; border: 3px solid var(--ink); background: #131519; font-size: ${rtl ? 32 : 30}px; font-weight: 800; white-space: nowrap; transform: rotate(-5deg); opacity: 0; }
      #ln2 { inset-inline-start: 598px; top: 556px; width: 4px; height: 318px; transform-origin: 50% 0; }
      /* 6 - what the demo covered, and what to test as well */
      #g6 { inset-inline-start: 72px; top: 420px; width: 470px; }
      #grid6 { --cell: 84px; --gap: 12px; }
      #grid6 .tk { font-size: 52px; }
      #cnt6 { display: block; margin-top: 30px; font-size: 110px; color: var(--good); }
      #also { inset-inline-start: 574px; top: 396px; font-size: ${rtl ? 42 : 42}px; font-weight: 800; }
      .bx { inset-inline-end: 72px; width: 434px; height: 340px; border-radius: 22px; border: 4px dashed #4a505b; padding: 22px 24px; display: flex; flex-direction: column; align-items: center; gap: 18px; }
      .bx > span { align-self: stretch; font-size: ${rtl ? 32 : 32}px; line-height: 1.3; font-weight: 600; text-wrap: balance; }
      #bx1 { top: 470px; } #bx2 { top: 836px; }
      .thumb { margin: auto 0; opacity: 0; }
      #mixT { width: 230px; height: 160px; padding: 22px 20px; border-radius: 16px; background: var(--panel); border: 2px solid #4a505b; display: flex; flex-direction: column; gap: 12px; }
      #mixT .bar { height: 18px; border-radius: 5px; }
      #pairT { font-size: 42px; }
      /* 7 - a fee calculator and an AI model */
      #pan { position: absolute; left: 72px; right: 72px; top: ${rtl ? 420 : 410}px; display: flex; gap: 28px; }
      .pn { flex: 1; padding: 32px 22px 30px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; display: flex; flex-direction: column; align-items: center; opacity: 0; min-width: 0; }
      .pn b { font-size: ${rtl ? 38 : 42}px; font-weight: 800; line-height: 1.25; text-align: center; white-space: nowrap; }
      .inp { margin-top: 30px; width: 170px; height: 100px; border-radius: 18px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.14); padding: 22px 24px; display: flex; flex-direction: column; gap: 14px; }
      .inp .bar { height: 16px; background: var(--c); }
      .arr { display: block; width: 8px; height: 56px; background: #4a505b; position: relative; margin: 16px 0 36px; }
      .arr::after { content: ""; position: absolute; left: 50%; bottom: -20px; margin-left: -17px; border: 17px solid transparent; border-top: 22px solid #4a505b; border-bottom: 0; }
      .outs { display: flex; gap: 14px; align-items: flex-end; justify-content: center; height: 196px; }
      .oc { width: 122px; height: 190px; border-radius: 16px; border: 4px solid var(--grey); background: #15171c; padding: 22px 14px; display: flex; flex-direction: column; gap: 16px; opacity: 0; }
      .oc .bar { height: 16px; border-radius: 5px; background: var(--grey); }
      .oc.g { border-color: var(--good); } .oc.g .bar { background: var(--good); opacity: 0.75; }
      .oc.odd { border-color: var(--warn); width: 100px; height: 160px; } .oc.odd .bar { background: var(--warn); opacity: 0.8; }
      .pcap { margin-top: 30px; min-height: ${rtl ? 150 : 132}px; font-size: ${rtl ? 34 : 34}px; line-height: 1.3; font-weight: 600; text-align: center; text-wrap: balance; color: var(--ink); opacity: 0; }
      /* 8 - the spec line, struck through */
      #turn { position: absolute; left: 72px; right: 72px; top: ${rtl ? 440 : 430}px; display: flex; flex-direction: column; align-items: flex-start; gap: 56px; }
      #specCard { align-self: stretch; padding: 40px 46px 60px; border-radius: 26px; background: var(--panel); border: 3px solid #4a505b; border-inline-start: 12px solid var(--c); opacity: 0; }
      #specCard small { display: block; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); padding-bottom: 18px; margin-bottom: 30px; border-bottom: 2px solid #3a3f48; }
      #specLine { font-size: ${rtl ? 70 : 78}px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .sw { position: relative; display: inline-block; }
      .st { position: absolute; left: -0.16em; right: -0.16em; top: 54%; height: 6px; background: var(--c); border-radius: 3px; opacity: 0; transform-origin: ${O} 50%; display: block; }
      #rates { padding: 24px 38px; border-radius: 22px; background: var(--c); color: #131519; font-size: ${rtl ? 43 : 60}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      .gs { position: relative; display: inline-block; }
      #gsUl { position: absolute; left: 0; right: 0; bottom: ${rtl ? 0 : -2}px; height: 6px; background: #131519; border-radius: 3px; opacity: 0; transform-origin: ${O} 50%; display: block; }
      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 180 : 188}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 12 : 18}px; }
      .fx { opacity: 0; }
      .rule { font-size: ${rtl ? 52 : 60}px; line-height: ${rtl ? 1.32 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      .rule span { display: block; white-space: nowrap; } .rule span span { display: inline; }
      .tiles { display: flex; gap: 16px; align-items: stretch; }
      .tile { flex: 1; min-width: 0; padding: 18px 18px 18px; border-radius: 20px; background: #15171c; border: 3px solid #4a505b; }
      .tile.key { flex: 1.36; border-color: var(--c); }
      .pic { height: 78px; display: flex; align-items: center; }
      .mt { display: grid; grid-template-columns: repeat(5, 22px); gap: 2px 2px; }
      .mt i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 16px; line-height: 18px; color: var(--grey); text-align: center; display: block; }
      .mps { display: grid; grid-template-columns: repeat(5, 28px); gap: 6px 4px; }
      .mp { display: flex; flex-direction: column; align-items: center; gap: 2px; }
      .mp b { width: 13px; height: 13px; border-radius: 50%; background: var(--grey); display: block; }
      .mp u { width: 24px; height: 12px; border-radius: 12px 12px 3px 3px; background: var(--grey); display: block; }
      .tile .mini { font-size: 19px; }
      .tv { display: block; margin-top: 8px; font-family: ${font}; font-size: 62px; line-height: 1.1; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      .tv bdi { font-family: "Inter", sans-serif; }
      .tile.key .tv { font-size: ${rtl ? 40 : 40}px; line-height: 68px; color: var(--c); }
      .tl { display: block; margin-top: 4px; font-size: ${rtl ? 30 : 30}px; line-height: 1.25; font-weight: 600; color: var(--ink); text-wrap: balance; }
      .struck { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); text-decoration: line-through; text-decoration-color: var(--c); text-decoration-thickness: 3px; }
      .rhead { margin-top: 4px; font-size: ${rtl ? 36 : 38}px; line-height: 1.3; font-weight: 800; }
      .rrows { display: flex; flex-direction: column; gap: ${rtl ? 4 : 8}px; margin-top: 8px; }
      .rr { display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 32 : 33}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .rr i { flex: none; width: 40px; height: 40px; border-radius: 10px; background: var(--c); color: #131519; font-style: normal; font-family: "Inter", sans-serif; font-size: 30px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      .ask { padding: ${rtl ? "12px 24px" : "16px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 36 : 37}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: flex-start; gap: ${rtl ? 4 : 8}px; }
      .mrow1 { display: flex; align-items: center; gap: 6px 18px; flex-wrap: wrap; white-space: nowrap; }
      .chip { padding: 7px 20px; border-radius: 999px; background: var(--c); color: #131519; font-size: ${rtl ? 30 : 30}px; font-weight: 600; }
      .free { font-size: ${rtl ? 30 : 30}px; font-weight: 600; color: var(--ink); }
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
        <div id="stamp"><span>${esc(c.stampL)}</span>${SCORE}<i class="tk" id="stampTick">${TICK}</i></div>

        <h2 class="head" id="h1"><span id="h1a">${esc(c.h1a)}</span><span id="h1b">${hl(c.h1b, "x")}</span></h2>
        ${heads}

        <div id="chat">
          <div class="qb" id="q1"><span class="badge">1</span><span class="col">${bars([100, 62])}</span></div>
          <div class="ab" id="a1"><span class="col">${bars([100, 66, 92])}</span></div>
          <div class="qb" id="q2"><span class="badge">2</span><span class="col">${bars([100, 62])}</span></div>
          <div class="ab" id="a2"><span class="col">${bars([64, 38])}</span></div>
          <div class="abs" id="neq1"><span class="neq"></span></div>
        </div>

        <div id="cards2">
          <div class="acard" id="ac1"><b>${iso(c.a1)}</b>${bars([100, 66, 92])}<div class="crow" id="crow1"><i class="tk">${TICK}</i><span>${esc(c.cond)}</span><i class="bar"></i></div></div>
          <div class="acard" id="ac2"><b>${iso(c.a2)}</b>${bars([64, 100, 40])}<div class="crow" id="crow2"><span id="noc">${esc(c.noCond)}</span></div></div>
          <i id="guide"></i>
        </div>
        <div class="abs" id="schem">${esc(c.schem)}</div>

        ${pair("pairC", "abs")}

        <div class="abs" id="board">
          <div class="cap">${esc(c.prep)}</div>
          <div id="boardBody"><div class="tgrid5" id="bgrid">${cells("bt")}</div><bdi dir="ltr" class="cnt" id="cnt">0 / 20</bdi></div>
        </div>

        <div class="abs" id="custCap">${esc(c.session)}</div>
        <div id="cust">${people}</div>
        <i class="ln" id="ln1v"></i><i class="ln" id="ln1h"></i>

        ${table("tabA", "", c.schA)}
        ${table("tabB", "", c.schB)}
        <div class="abs" id="mix"><i class="bar ta" id="mb0" style="width:92%"></i><i class="bar tb" id="mb1" style="width:70%"></i><i class="bar ta" id="mb2" style="width:84%"></i><i class="bar tb" id="mb3" style="width:56%"></i><span id="conf">${esc(c.conf)}</span></div>
        <i class="ln" id="ln2"></i>

        <div class="abs" id="g6">
          <div class="cap">${esc(c.prep)}</div>
          <div class="tgrid5" id="grid6">${cells("gt")}</div>
          <bdi dir="ltr" class="cnt" id="cnt6">20 / 20</bdi>
        </div>
        <div class="abs" id="also">${esc(c.also)}</div>
        <div class="abs bx" id="bx1"><span>${esc(c.box1)}</span><div class="thumb" id="mixT"><i class="bar ta" style="width:92%"></i><i class="bar tb" style="width:70%"></i><i class="bar ta" style="width:84%"></i><i class="bar tb" style="width:56%"></i></div></div>
        <div class="abs bx" id="bx2"><span>${esc(c.box2)}</span>${pair("pairT", "thumb")}</div>

        <div id="pan">
          <div class="pn" id="pnA"><b>${esc(c.calc)}</b><div class="inp" id="inA">${bars([100, 60])}</div><i class="arr"></i><div class="outs">${oc("oa0", "g", outA)}${oc("oa1", "g", outA)}${oc("oa2", "g", outA)}</div><div class="pcap" id="capA">${esc(c.calcCap)}</div></div>
          <div class="pn" id="pnB"><b>${esc(c.ai)}</b><div class="inp" id="inB">${bars([100, 60])}</div><i class="arr"></i><div class="outs">${oc("ob0", "", outA)}${oc("ob1", "", outA)}${oc("ob2", "odd", outB)}</div><div class="pcap" id="capB">${esc(c.aiCap)}</div></div>
        </div>

        <div id="turn">
          <div id="specCard"><small>${esc(c.spec)}</small><div id="specLine">${specLine}</div></div>
          <div id="rates">${rates}</div>
        </div>

        <div id="final">
          <div class="rule fx" id="f0"><span>${esc(c.rule1)}</span><span>${rule2}</span></div>
          <div class="tiles">
            <div class="tile fx" id="t1"><div class="pic"><div class="mt">${miniTicks}</div></div><b class="tv">${SCORE}</b><span class="tl">${esc(c.t1l)}</span></div>
            <div class="tile fx" id="t2"><div class="pic"><div class="mps">${miniPeople}</div></div><b class="tv"><bdi dir="ltr">${esc(c.t2v)}</bdi></b><span class="tl">${esc(c.t2l)}</span></div>
            <div class="tile key fx" id="t3"><div class="pic">${pair("pairF")}</div><b class="tv">${iso(c.t3a + " × 2")}</b><span class="tl">${iso(c.t3l)}</span></div>
          </div>
          <div>
            <div class="struck fx" id="fs">${esc(c.specLine)}</div>
            <div class="rhead fx" id="fh">${esc(c.remedy)}</div>
            <div class="rrows">
              <div class="rr fx" id="fr1"><i>1</i><span>${iso(c.r1)}</span></div>
              <div class="rr fx" id="fr2"><i>2</i><span>${esc(c.r2)}</span></div>
              <div class="rr fx" id="fr3"><i>3</i><span>${esc(c.r3)}</span></div>
            </div>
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
      const GREY = "#7d838e", GOOD = "#6cc4a0", WARN = "#f2b84b";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in", pop = "back.out(2)";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the same question twice, two answers that do not match. Line 1, the stamp and question 1 are there at frame 0.
      tl.fromTo("#q2", { opacity: 0, x: 70 * dx }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 0.6);
      tl.fromTo("#a1", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: pop }, 1.2);
      tl.fromTo("#a2", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: pop }, 1.6);
      tl.fromTo("#h1b", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 1.8);
      tl.fromTo("#neq1", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(3)" }, 2.2);
      tl.to("#a2", { borderColor: WARN, duration: 0.3 }, 2.2);
      hide(["#h1", "#q1", "#q2", "#a1", "#a2", "#neq1"], 3.5);

      // 2 - the proof: one answer has the condition, the other has an empty slot
      show("#ac1", 3.9, { scale: 0.6 });
      show("#ac2", 4.0, { scale: 0.6 });
      [0, 1, 2].forEach((i) => tl.fromTo(["#ac1 .b" + i, "#ac2 .b" + i], { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: inn }, 4.2 + i * 0.22));
      tl.fromTo("#crow1", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 4.9);
      tl.to("#crow1", { boxShadow: "0 0 44px rgba(108,196,160,0.65)", duration: 0.3 }, 5.2);
      tl.to("#crow1", { boxShadow: "0 0 0px rgba(108,196,160,0)", duration: 0.5 }, 5.7);
      tl.fromTo("#guide", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "none" }, 5.8);
      tl.fromTo("#crow2", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 6.0);
      tl.to("#crow2", { borderColor: WARN, backgroundColor: "rgba(242,184,75,0.08)", duration: 0.3 }, 6.2);
      tl.fromTo("#noc", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 6.3);
      show("#schem", 6.6, { y: 12 }, 0.35);
      hide(["#ac1", "#ac2", "#guide", "#schem"], 8.15);

      // 3 - the surprise: the same assistant, 20 of 20 in its demo
      hide("#stamp", 8.42, 0.15);
      tl.fromTo("#pairC", { opacity: 0, scale: 2.2, x: -260 * dx, y: -320 }, { opacity: 0.6, scale: 1, x: 0, y: 0, duration: 0.45, ease: inn }, 8.45);
      show("#board", 8.5, { scale: 0.3 }, 0.4);
      for (let i = 0; i < 20; i++) {
        const t = 8.8 + i * 0.08;
        tl.fromTo("#bt" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, t);
        tl.set("#cnt", { textContent: (i + 1) + " / 20" }, t);
      }
      tl.to("#cnt", { color: GOOD, duration: 0.2 }, 10.35);
      tl.to("#bgrid", { scale: 1.04, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 10.6);
      hide("#board", 12.15);

      // 4 - ten real customers type their own questions
      tl.fromTo("#stamp", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: inn, immediateRender: false }, 12.45);
      show("#custCap", 12.5, { y: 12 });
      for (let i = 0; i < 10; i++) {
        tl.fromTo("#cu" + i, { opacity: 0, scale: 0.5, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: pop }, 12.8 + i * 0.12);
        for (let d = 0; d < 3; d++) tl.fromTo("#cu" + i + " .d" + d, { opacity: 0 }, { opacity: 0.85, duration: 0.15 }, 14.0 + (i % 5) * 0.05 + Math.floor(i / 5) * 0.08 + d * 0.22);
      }
      tl.fromTo("#ring1", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn }, 15.2);
      tl.fromTo("#ln1v", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: "none" }, 15.3);
      tl.fromTo("#ln1h", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.2, ease: "none" }, 15.5);
      tl.to("#pairC", { opacity: 1, duration: 0.2 }, 15.6);

      // 5 - the sting: a different customer, a confident answer that mixes two fee schedules
      hide(["#ln1v", "#ln1h"], 16.42, 0.15);
      tl.to("#cust", { scale: 0.6, duration: 0.4, ease: "power2.inOut" }, 16.45);
      tl.fromTo("#ring2", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn }, 16.9);
      show("#tabA", 17.0, { x: -90 * dx });
      show("#tabB", 17.0, { x: 90 * dx });
      show("#mix", 17.2, { y: 30 });
      tl.fromTo("#ln2", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: "none" }, 17.3);
      for (let k = 0; k < 4; k++) tl.fromTo("#mb" + k, { opacity: 0, x: (k % 2 ? 1 : -1) * 240 * dx, y: -30 }, { opacity: 1, x: 0, y: 0, duration: 0.35, ease: inn }, 17.6 + k * 0.15);
      tl.fromTo("#conf", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: pop }, 18.4);
      hide(["#cust", "#custCap", "#tabA", "#tabB", "#mix", "#ln2", "#pairC", "#stamp"], 19.95);

      // 6 - what the 20 ticks covered, and the two things to test as well
      show("#g6", 20.35, { scale: 0.8 });
      for (let r = 0; r < 4; r++) tl.to(".gtr" + r, { color: GREY, duration: 0.25 }, 20.8 + r * 0.2);
      tl.to("#cnt6", { color: GREY, duration: 0.3 }, 21.5);
      show("#also", 21.7, { y: 12 });
      show("#bx1", 21.8, { scale: 0.95 });
      show("#bx2", 21.95, { scale: 0.95 });
      tl.fromTo("#mixT", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" }, 22.5);
      tl.fromTo("#pairT", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" }, 22.9);
      hide(["#g6", "#also", "#bx1", "#bx2"], 25.35);

      // 7 - the why: after a fix a calculator is right every time; a model's outputs can differ
      tl.set("#stampTick", { color: GREY }, 25.62);
      tl.set("#stamp bdi", { color: "#9aa0aa" }, 25.62);
      tl.fromTo("#stamp", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: inn, immediateRender: false }, 25.7);
      show("#pnA", 25.9, { y: 30 });
      show("#pnB", 26.0, { y: 30 });
      for (let k = 0; k < 3; k++) {
        tl.fromTo("#inA", { y: -24 }, { y: 0, duration: 0.2, ease: "power2.in", immediateRender: false }, 27.2 + k * 0.4);
        tl.fromTo("#oa" + k, { opacity: 0, scale: 0.5, y: -40 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: pop }, 27.35 + k * 0.4);
        tl.fromTo("#inB", { y: -24 }, { y: 0, duration: 0.2, ease: "power2.in", immediateRender: false }, 28.6 + k * 0.4);
        tl.fromTo("#ob" + k, { opacity: 0, scale: 0.5, y: -40 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: pop }, 28.75 + k * 0.4);
      }
      tl.fromTo("#ob2", { rotation: 0 }, { rotation: 5, duration: 0.07, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 29.82);
      tl.fromTo("#capA", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 28.45);
      tl.fromTo("#capB", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 30.05);
      hide(["#pnA", "#pnB", "#stamp"], 31.75);

      // 8 - the turn: the one-line spec is struck, rates on a golden set take its place
      show("#specCard", 32.5, { y: 40 }, 0.5);
      const sts = gsap.utils.toArray("#specLine .st");
      tl.fromTo(sts, { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.5 / sts.length + 0.04, ease: "none", stagger: 0.5 / sts.length }, 35.0);
      tl.to("#specLine", { opacity: 0.45, duration: 0.3 }, 35.5);
      show("#rates", 35.8, { y: 40 }, 0.45);
      tl.fromTo("#gsUl", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 36.3);
      hide(["#specCard", "#rates"], 37.7);

      // 9 - the final frame: rule, numbers, remedy, question, course; still from 41.4
      show("#f0", 38.05, { y: 24 }, 0.4);
      ["#t1", "#t2", "#t3"].forEach((s, i) => show(s, 38.8 + i * 0.2, { y: 30 }, 0.4));
      show("#fs", 39.7, { y: 12 }, 0.3);
      show("#fh", 39.7, { y: 12 }, 0.3);
      ["#fr1", "#fr2", "#fr3"].forEach((s, i) => show(s, 39.9 + i * 0.2, { x: -30 * dx, y: 0 }, 0.3));
      show("#f3", 40.6, { scale: 0.96, y: 0 }, 0.35);
      show("#f4", 41.0, { y: 12 }, 0.35);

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
  const extra = {
    h2: (t) => `${t}\n${c.a1}: ${TICK} ${c.cond} · ${c.a2}: ${c.noCond}`,
    h3: (t) => `${t}\n${c.prep}: 20 / 20`,
    h4: (t) => `${t}\n${c.session}`,
    h5: (t) => `${t}\n${c.schA} · ${c.schB} · ${c.conf}`,
    h6: (t) => `${t}\n${c.also} ${c.box1} · ${c.box2}`,
    h7: (t) => `${t}\n${c.calc}: ${c.calcCap} · ${c.ai}: ${c.aiCap}`,
    h8: (t) => `${t}\n${c.spec}: ${c.specLine} ${lang === "ar" ? "←" : "→"} ${strip(c.rates)}`,
  };
  const cues = [[0.1, 3.7, `${c.h1a} ${strip(c.h1b)}\n${c.stampL} 20 / 20`]];
  for (const [k, a, b] of HEADS) cues.push([a + 0.05, b - 0.1, extra[k](strip(c[k]))]);
  cues.push([38.1, 39.6, `${c.rule1} ${strip(c.rule2)}\n20 / 20 ${c.t1l} · ${c.t2v} ${c.t2l} · ${c.t3a} × 2: ${c.t3l}`]);
  cues.push([39.7, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]);
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: both questions, both answers and the "not equal" sign under the two-line hook.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.8, 8.4, 12.4, 16.4, 20.2, 25.6, 32, 38, 41.4, 49];
