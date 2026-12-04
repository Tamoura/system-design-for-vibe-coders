// Lesson video: AI Product Management 4.1, "99.8% agreement: safety net, or rubber stamp?".
// Copy lives in videos/lessons/aipm-4.1.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 48;
// Headline beats: [key, start, end]. The hook (beat 1) and the final rule (h10) are their own
// elements: the hook is on screen from the first frame, the rule sits inside the final frame.
const HEADS = [
  ["h2", 4.2, 7.5], ["h3", 7.5, 11], ["h4", 11.3, 14], ["h5", 14, 20], ["h6", 20, 25.5],
  ["h7", 25.5, 29], ["h8", 29.2, 33.5], ["h9", 33.5, 38],
];
const TICK = "✓";
const GREY = "#5a606b";
const PICKS = [1, 4, 6]; // the three sampled cards in the row of eight (irregular positions)

// An English gloss in parentheses stays one left-to-right unit inside Arabic text.
const GLOSS = /(\([A-Za-z][A-Za-z ]*\))/;
const wordsG = (s, cls) => s.split(GLOSS).filter((p) => p.trim()).map((p) => (GLOSS.test(p) ? `<span class="${cls}" dir="ltr">${esc(p)}</span>` : words(p.trim(), cls))).join(" ");
const isoG = (s) => s.split(GLOSS).map((p) => (GLOSS.test(p) ? `<bdi dir="ltr">${esc(p)}</bdi>` : iso(p))).join("");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  // English h5 and h6 are two short sentences: one per line, so the contrast reads at a glance.
  const TWO = rtl ? [] : ["h5", "h6"];
  const headText = (k) => (TWO.includes(k) ? c[k].split(/(?<=\.)\s+/).map((p) => `<span class="ln">${words(p, "w")}</span>`).join(" ") : words(c[k], "w"));
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${headText(k)}</h2>`).join("\n        ");
  const TIMER = `<bdi dir="ltr">0:10</bdi>`, PCT = `<bdi dir="ltr">99.8%</bdi>`;
  // Half-circle gauge. The fill sweeps from the start side (left in English, right in Arabic).
  const arcD = rtl ? "M 186 100 A 86 86 0 0 0 14 100" : "M 14 100 A 86 86 0 0 1 186 100";
  const gauge = (id, off = 2, color = "var(--good)") => `<svg class="gsvg" viewBox="0 0 200 106"><path class="trk" d="M 14 100 A 86 86 0 0 1 186 100"/><path class="arc" id="${id}" d="${arcD}" pathLength="1000" style="stroke-dasharray:1000;stroke-dashoffset:${off};stroke:${color}"/></svg>`;
  const ring = (id) => `<svg viewBox="0 0 100 100"><circle class="rtrk" cx="50" cy="50" r="42"/><circle class="rarc" id="${id}" cx="50" cy="50" r="42" pathLength="100" transform="rotate(-90 50 50)" style="stroke-dasharray:100;stroke-dashoffset:0"/></svg>`;
  const cases = [0, 1, 2, 3].map((i) => `<div class="case" id="k${i}"${i ? ` style="opacity:0"` : ""}><small>${esc(c.cap)}</small><i class="sk" style="width:82%"></i><i class="sk" style="width:56%"></i><div class="stmp" id="st${i}">${esc(c.agree)}</div></div>`).join("");
  const row8 = Array.from({ length: 8 }, (_, i) => `<div class="mc" id="mc${i}"><i class="sk"></i><i class="sk" style="width:60%"></i><i class="ctick"></i></div>`).join("");
  const samp = PICKS.map((_, k) => `<div class="sc" id="sc${k}"><i class="sk" style="width:70%"></i><i class="sk" style="width:48%"></i><i class="sk ev" style="width:94%"></i><i class="sk ev" style="width:80%"></i><i class="sk ev" style="width:88%"></i><span class="schip">${esc(c.sampled)}</span></div>`).join("");
  const arrow = (id) => `<i class="ar" id="${id}">${rtl ? "←" : "→"}</i>`;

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
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h8 { color: var(--warn); }
      .head .ln { display: block; }
      .abs { position: absolute; opacity: 0; }
      .sk { display: block; height: 28px; border-radius: 14px; background: #3a3f48; }
      svg { display: block; width: 100%; height: 100%; overflow: visible; }
      .trk { fill: none; stroke: var(--line); stroke-width: 20; }
      .arc { fill: none; stroke-width: 20; }
      .rtrk { fill: none; stroke: var(--line); stroke-width: 9; }
      .rarc { fill: none; stroke: var(--c); stroke-width: 9; }
      .ringbox { position: absolute; }
      .ringbox span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-weight: 800; }
      .pdots { position: absolute; ${S}: 36px; top: 36px; display: flex; gap: 12px; }
      .pdots i { width: 20px; height: 20px; border-radius: 50%; background: #3a3f48; display: block; }
      /* 1 - the hook and the review screen */
      #hook { position: absolute; left: 72px; right: 72px; top: 186px; font-size: ${rtl ? 60 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #hook div { text-wrap: balance; }
      #hookB { color: var(--warn); opacity: 0; } #hookB .num { color: var(--warn); }
      #hook .w { opacity: 1; }
      #panel { position: absolute; left: 100px; width: 880px; top: 440px; height: 760px; border-radius: 30px; background: var(--panel); border: 3px solid #3a3f48; overflow: hidden; }
      #ring1 { ${E}: 32px; top: 26px; width: 150px; height: 150px; } #ring1 span { font-size: 42px; }
      #cases { position: absolute; left: 40px; right: 40px; top: 200px; height: 330px; }
      .case { position: absolute; inset: 0; border-radius: 22px; background: #15171c; border: 2px solid #3a3f48; padding: 34px 38px; }
      .case small { display: block; font-size: ${rtl ? 40 : 38}px; font-weight: 600; color: var(--ink); margin-bottom: 30px; }
      .case .sk { margin-top: 24px; height: 34px; border-radius: 17px; }
      .stmp { position: absolute; ${E}: 44px; bottom: 34px; padding: 6px 30px 10px; border: 7px solid var(--good); border-radius: 16px; color: var(--good); background: #16251f; font-size: ${rtl ? 58 : 60}px; font-weight: 800; line-height: 1.2; opacity: 0; }
      #btn { position: absolute; ${S}: 40px; top: 572px; width: 520px; height: 140px; border-radius: 26px; background: var(--good); color: #10231b; font-size: ${rtl ? 58 : 58}px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      #rip { position: absolute; ${S}: 230px; top: 572px; width: 140px; height: 140px; border-radius: 50%; border: 7px solid #ffffff; display: block; opacity: 0; }
      #lnk { position: absolute; ${E}: 40px; top: 572px; width: 240px; height: 140px; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 34 : 32}px; font-weight: 400; color: #7d838e; text-decoration: underline; }
      /* 3-4 - the dashboard and the small review tile */
      #dash { left: 72px; right: 72px; top: 410px; height: 540px; border-radius: 30px; background: var(--panel); border: 3px solid #3a3f48; }
      #dash .gsvg { position: absolute; left: 88px; top: 70px; width: 760px; height: 403px; }
      #fig { position: absolute; left: 0; right: 0; top: 318px; text-align: center; font-family: "Inter", sans-serif; font-size: 150px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; }
      .pill { position: absolute; ${E}: 36px; top: -36px; padding: 12px 32px 14px; border-radius: 999px; font-size: ${rtl ? 40 : 38}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #pillA { border: 4px solid var(--good); color: var(--good); background: #16251f; }
      #pillB { border: 4px solid var(--warn); color: var(--warn); background: #2a2314; }
      #tile { ${S}: 72px; top: 1010px; width: 440px; height: 212px; border-radius: 22px; background: var(--panel); border: 3px solid #3a3f48; }
      #tile .tcard { position: absolute; ${S}: 22px; top: 22px; width: 220px; height: 106px; border-radius: 12px; background: #15171c; border: 2px solid #3a3f48; padding: 18px 16px; }
      #tile .tcard .sk { height: 16px; margin-bottom: 16px; }
      #tile .tbtn { position: absolute; ${S}: 22px; top: 146px; width: 150px; height: 42px; border-radius: 10px; background: var(--good); display: block; }
      #tile .tlnk { position: absolute; ${S}: 190px; top: 162px; width: 52px; height: 8px; border-radius: 4px; background: #4a505b; display: block; }
      #ringT { ${E}: 24px; top: 30px; width: 150px; height: 150px; } #ringT span { font-size: 42px; }
      /* 5 - the two click paths */
      #paths { left: 72px; right: 72px; top: 450px; height: 590px; display: flex; gap: 24px; }
      .pcol { border-radius: 26px; background: var(--panel); border: 3px solid #3a3f48; display: flex; flex-direction: column; align-items: center; padding: 30px 10px; }
      #pA { width: 220px; flex: none; } #pB { flex: 1; min-width: 0; }
      .pcol h3 { font-size: ${rtl ? 48 : 46}px; font-weight: 800; }
      .prow { flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px; }
      .node { width: 96px; height: 96px; flex: none; border-radius: 50%; border: 5px solid #4a505b; background: #15171c; color: var(--muted); font-family: "Inter", sans-serif; font-size: 52px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      .ar { font-style: normal; font-family: "Inter", sans-serif; font-size: 40px; font-weight: 800; color: #6a707b; width: 44px; text-align: center; flex: none; }
      #formB { width: 172px; height: 330px; flex: none; border-radius: 16px; border: 4px solid var(--warn); background: #2a2314; padding: 16px 16px; opacity: 0; }
      #formB b { display: block; font-size: ${rtl ? 36 : 36}px; font-weight: 800; color: var(--warn); margin-bottom: 10px; }
      #formB .sk { height: 50px; border-radius: 8px; margin-top: 20px; background: #15171c; border: 2px solid #5b4a22; }
      #stamp2Wrap { position: absolute; left: 30px; right: 30px; top: 1010px; display: flex; justify-content: center; }
      #stamp2 { padding: 22px 44px 28px; border: 9px double var(--warn); border-radius: 22px; color: var(--warn); background: #2a2314; font-size: ${rtl ? 70 : 60}px; white-space: nowrap; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.01em"}; line-height: 1.15; transform: rotate(-7deg); opacity: 0; }
      /* 6-7 - the twin gauges and the needle */
      #twin { position: absolute; left: 72px; right: 72px; top: 450px; display: flex; gap: 36px; }
      .tg { flex: 1; position: relative; opacity: 0; }
      .tg .gbox { position: relative; width: 450px; height: 239px; }
      .tg .tfig { position: absolute; left: 0; right: 0; top: 142px; text-align: center; font-family: "Inter", sans-serif; font-size: 90px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; }
      .tlab { margin-top: 36px; text-align: center; font-size: ${rtl ? 44 : 42}px; line-height: 1.25; font-weight: 800; text-wrap: balance; opacity: 0; }
      #needle { position: absolute; left: 540px; top: 1150px; width: 0; height: 0; opacity: 0; }
      #nd { position: absolute; left: -6px; top: -210px; width: 12px; height: 210px; border-radius: 6px; background: var(--ink); transform-origin: 50% 100%; display: block; }
      #needle b { position: absolute; left: -22px; top: -22px; width: 44px; height: 44px; border-radius: 50%; background: var(--ink); border: 8px solid #131519; display: block; }
      /* 7 - sample-check */
      #row8 { position: absolute; left: 84px; top: 650px; display: flex; gap: 16px; }
      .mc { width: 100px; height: 130px; border-radius: 12px; background: var(--panel); border: 3px solid #3a3f48; padding: 16px 12px; position: relative; opacity: 0; }
      .mc .sk { height: 12px; margin-bottom: 12px; }
      .ctick { position: absolute; ${E}: 14px; bottom: 16px; width: 16px; height: 28px; border: solid var(--good); border-width: 0 6px 6px 0; transform: rotate(45deg); display: block; }
      #samp { position: absolute; left: 72px; right: 72px; top: 850px; display: flex; gap: 33px; }
      .sc { width: 290px; height: 370px; flex: none; border-radius: 20px; background: var(--panel); border: 5px solid var(--c); padding: 30px 26px; position: relative; opacity: 0; }
      .sc .sk { height: 24px; margin-bottom: 20px; }
      .sc .sk.ev { background: rgba(var(--c-rgb), 0.45); }
      .schip { position: absolute; ${S}: 24px; bottom: 24px; padding: 6px 22px 8px; border-radius: 999px; background: rgba(var(--c-rgb), 0.16); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 36 : 34}px; font-weight: 800; }
      /* 8 - model, reviewer, outcome */
      #flow { position: absolute; left: 72px; right: 72px; top: 660px; height: 290px; display: flex; align-items: center; justify-content: space-between; }
      #fline { position: absolute; left: 120px; right: 120px; top: 141px; height: 8px; border-radius: 4px; background: #3a3f48; opacity: 0; }
      #fdot { position: absolute; ${S}: 103px; top: 123px; width: 44px; height: 44px; border-radius: 50%; background: var(--c); box-shadow: 0 0 30px rgba(var(--c-rgb), 0.8); opacity: 0; display: block; }
      .fb { position: relative; z-index: 2; width: 250px; height: 220px; border-radius: 26px; background: var(--panel); border: 4px solid #4a505b; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 48 : 46}px; font-weight: 800; opacity: 0; }
      #fcirc { position: relative; width: 290px; height: 290px; opacity: 0; }
      #fcA, #fcB { position: absolute; inset: 0; border-radius: 50%; }
      #fcA { z-index: 2; background: var(--panel); border: 6px solid var(--c); }
      #fcB { z-index: 0; border: 6px dashed #6a707b; opacity: 0; }
      #fcT { position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 48 : 46}px; font-weight: 800; }
      /* 9 - the redesigned review */
      #fix { left: 90px; width: 900px; top: 420px; height: 800px; border-radius: 30px; background: var(--panel); border: 3px solid #3a3f48; }
      #ringF { ${E}: 30px; top: 22px; width: 130px; height: 130px; } #ringF span { font-size: 36px; }
      #fcard { position: absolute; left: 36px; right: 36px; top: 170px; height: 410px; border-radius: 22px; background: #15171c; border: 2px solid #3a3f48; padding: 26px 34px; }
      #fcard small { display: block; font-size: ${rtl ? 40 : 38}px; font-weight: 600; margin-bottom: 4px; }
      #fcard .sk { margin-top: 20px; height: 28px; }
      #evL { display: block; margin-top: 22px; font-size: ${rtl ? 34 : 32}px; font-weight: 800; color: var(--c); opacity: 0; }
      #fcard .sk.ev { margin-top: 14px; height: 32px; border-radius: 10px; background: rgba(var(--c-rgb), 0.55); opacity: 0; }
      .fbtn { position: absolute; top: 606px; width: 402px; height: 120px; border-radius: 24px; font-size: 52px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      #fxA { ${S}: 36px; background: var(--good); color: #10231b; }
      #fxO { ${E}: 36px; background: var(--warn); color: #2a2006; opacity: 0; }
      #fxL { position: absolute; ${E}: 36px; top: 606px; width: 402px; height: 120px; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 34 : 32}px; color: #7d838e; text-decoration: underline; }
      #fxC { position: absolute; ${E}: 36px; top: 738px; width: 402px; text-align: center; font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--warn); opacity: 0; white-space: nowrap; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: 170px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 13 : 17}px; }
      #final > * { opacity: 0; }
      #h10 { font-size: ${rtl ? 54 : 62}px; line-height: ${rtl ? 1.36 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #h10 span[dir="ltr"] { font-size: 46px; color: var(--muted); letter-spacing: 0; }
      .sub { font-size: ${rtl ? 32 : 31}px; line-height: 1.32; font-weight: 600; color: var(--muted); text-wrap: balance; }
      .ftiles { display: flex; gap: 14px; opacity: 1 !important; }
      .ftile { flex: 1 1 0; min-width: 0; padding: ${rtl ? "16px 6px 16px" : "20px 6px 20px"}; border-radius: 22px; background: #15171c; border: 4px solid #3a3f48; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 2px; text-align: center; opacity: 0; }
      .ftile.w3 { border-color: var(--warn); flex-grow: 1.05; }
      .ftile.w1 { flex-grow: 1.12; }
      .ftile .gfx { height: 84px; display: flex; align-items: flex-end; justify-content: center; }
      .ftile b { display: block; font-family: "Inter", sans-serif; font-size: 90px; line-height: 1.02; font-weight: 800; letter-spacing: -0.03em; white-space: nowrap; }
      .ftile b small.pre { display: block; line-height: 1.1; margin-bottom: 2px; }
      .ftile b small { font-family: ${font}; font-size: ${rtl ? 36 : 34}px; font-weight: 600; letter-spacing: 0; color: var(--ink); }
      .ftile span.cp { font-size: ${rtl ? 32 : 31}px; font-weight: 600; line-height: 1.25; display: block; text-wrap: balance; }
      .mgauge { width: 156px; height: 83px; }
      .mring { width: 60px; height: 60px; }
      .mpaths { display: flex; flex-direction: column; gap: 14px; align-items: flex-start; padding-top: 4px; }
      .mpaths div { display: flex; gap: 10px; align-items: center; }
      .mpaths i { width: 46px; height: 46px; border-radius: 50%; display: block; background: var(--warn); }
      .mpaths i.g { background: var(--good); }
      .mpaths i.f { width: 50px; height: 62px; border-radius: 8px; background: #2a2314; border: 4px solid var(--warn); }
      .rbox { padding: ${rtl ? "12px 22px 14px" : "18px 24px 22px"}; border-radius: 22px; border: 3px solid #3a3f48; background: #15171c; }
      .remedy { font-size: ${rtl ? 36 : 38}px; font-weight: 800; }
      .rchips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px; }
      .rchips span { padding: 6px 20px 8px; border-radius: 999px; border: 2px solid var(--good); color: var(--ink); font-size: ${rtl ? 32 : 31}px; font-weight: 600; white-space: nowrap; }
      .rline { margin-top: ${rtl ? 10 : 14}px; font-size: ${rtl ? 33 : 35}px; font-weight: 600; color: var(--ink); opacity: 0; }
      .ask { text-align: center; padding: ${rtl ? "12px 20px 14px" : "18px 20px 20px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 40 : 41}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.32; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        <div id="hook"><div id="hookA">${esc(c.hookA)}</div><div id="hookB">${words(c.hookB, "w")}</div></div>
        ${heads}

        <div id="panel">
          <div class="pdots"><i></i><i></i><i></i></div>
          <div class="ringbox" id="ring1">${ring("arc1")}<span>${TIMER}</span></div>
          <div id="cases">${cases}</div>
          <div id="btn">${esc(c.agree)}</div>
          <i id="rip"></i>
          <div id="lnk">${esc(c.override)}</div>
        </div>

        <div class="abs" id="dash">
          ${gauge("arcD", 1000)}
          <div id="fig"><bdi dir="ltr" id="figN">99.8%</bdi></div>
          <div class="pill" id="pillA">${esc(c.pillA)}</div>
          <div class="pill" id="pillB">${esc(c.pillB)}</div>
        </div>
        <div class="abs" id="tile">
          <div class="tcard"><i class="sk" style="width:86%"></i><i class="sk" style="width:58%"></i></div>
          <i class="tbtn"></i><i class="tlnk"></i>
          <div class="ringbox" id="ringT">${ring("arcT")}<span>${TIMER}</span></div>
        </div>

        <div class="abs" id="paths">
          <div class="pcol" id="pA"><h3>${esc(c.agree)}</h3><div class="prow"><div class="node" id="nA">${TICK}</div></div></div>
          <div class="pcol" id="pB"><h3>${esc(c.override)}</h3>
            <div class="prow"><div class="node" id="n1">1</div>${arrow("ar0")}<div class="node" id="n2">2</div>${arrow("ar1")}<div class="node" id="n3">3</div>${arrow("ar2")}
              <div id="formB"><b>${esc(c.form)}</b><i class="sk"></i><i class="sk"></i><i class="sk"></i></div>
            </div>
          </div>
        </div>
        <div id="stamp2Wrap"><div id="stamp2">${esc(c.stamp2)}</div></div>

        <div id="twin">
          <div class="tg" id="g1"><div class="gbox">${gauge("arcG1")}<div class="tfig">${PCT}</div></div><div class="tlab" id="lab1">${esc(c.labA)}</div></div>
          <div class="tg" id="g2"><div class="gbox">${gauge("arcG2")}<div class="tfig">${PCT}</div></div><div class="tlab" id="lab2">${esc(c.labB)}</div></div>
        </div>
        <div id="needle"><i id="nd"></i><b></b></div>

        <div id="row8">${row8}</div>
        <div id="samp">${samp}</div>

        <div id="flow">
          <i id="fline"></i><i id="fdot"></i>
          <div class="fb" id="fbM">${esc(c.model)}</div>
          <div id="fcirc"><i id="fcA"></i><i id="fcB"></i><div id="fcT">${esc(c.reviewer)}</div></div>
          <div class="fb" id="fbO">${esc(c.outcome)}</div>
        </div>

        <div class="abs" id="fix">
          <div class="pdots"><i></i><i></i><i></i></div>
          <div class="ringbox" id="ringF">${ring("arcF")}<span>${TIMER}</span></div>
          <div id="fcard"><small>${esc(c.cap)}</small><i class="sk" style="width:82%"></i><i class="sk" style="width:56%"></i>
            <span id="evL">${esc(c.evidence)}</span><i class="sk ev" style="width:94%"></i><i class="sk ev" style="width:76%"></i><i class="sk ev" style="width:86%"></i></div>
          <div class="fbtn" id="fxA">${esc(c.agree)}</div>
          <div id="fxL">${esc(c.override)}</div>
          <div class="fbtn" id="fxO">${esc(c.override)}</div>
          <div id="fxC">${iso(c.fixCap)}</div>
        </div>

        <div id="final">
          <h2 id="h10">${wordsG(c.h10, "w")}</h2>
          <div class="sub" id="f0">${esc(c.sub)}</div>
          <div class="ftiles" id="f1">
            <div class="ftile w1"><div class="gfx"><div class="mgauge">${gauge("arcM", 2, GREY)}</div></div><b>${PCT}</b><span class="cp">${esc(c.t1)}</span></div>
            <div class="ftile"><div class="gfx"><div class="mring">${ring("arcR")}</div></div><b>${c.t2pre ? `<small class="pre">${esc(c.t2pre)}</small>` : ""}<bdi dir="ltr">${esc(c.t2num)}</bdi>${c.t2post ? ` <small>${esc(c.t2post)}</small>` : ""}</b><span class="cp">${esc(c.t2)}</span></div>
            <div class="ftile w3"><div class="mpaths"><div><i class="g"></i></div><div><i></i><i></i><i></i><i class="f"></i></div></div><span class="cp">${iso(c.t3)}</span></div>
          </div>
          <div class="rbox" id="f2">
            <div class="remedy">${esc(c.remedy)}</div>
            <div class="rchips"><span>${esc(c.r1)}</span><span>${esc(c.r2)}</span><span>${esc(c.r3)}</span><span>${esc(c.r4)}</span></div>
            <div class="rline" id="f2l">${isoG(c.rline)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, PICKS = ${JSON.stringify(PICKS)};
      const dir = ${rtl ? -1 : 1}; // +1: the start side is the left
      const GOOD = "#6cc4a0", WARN = "#f2b84b", GREY = "${GREY}", ACC = "${v.color}";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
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

      // One click on the green button: a ripple, a press, and the stamp on that card.
      const click = (t, i) => {
        tl.set("#rip", { opacity: 0.9, scale: 0.25 }, t);
        tl.to("#rip", { opacity: 0, scale: 1.7, duration: 0.3, ease: "power1.out" }, t + 0.01);
        tl.to("#btn", { scale: 0.95, duration: 0.07, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
        tl.fromTo("#st" + i, { opacity: 0, scale: 1.9, rotation: -26 }, { opacity: 1, scale: 1, rotation: -9, duration: 0.2, ease: "back.out(2)" }, t + 0.06);
      };

      // 1 - a human checks every decision, in about 10 seconds. The panel is there from frame 0.
      tl.fromTo("#panel", { scale: 0.97 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#hookB", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 1.3);
      tl.to("#arc1", { strokeDashoffset: 100, duration: 1.65, ease: "none" }, 1.3);
      click(3.0, 0);
      hide("#hook", 3.72);
      // 2 - case after case: three more cards, one sweep of the ring and one click each
      tl.to("#k0", { x: -dir * 900, opacity: 0, duration: 0.22, ease: out }, 4.02);
      [1, 2, 3].forEach((i) => {
        const t0 = 4.3 + (i - 1) * 1.05;
        tl.fromTo("#k" + i, { x: dir * 900, opacity: 0 }, { x: 0, opacity: 1, duration: 0.2, ease: inn }, t0);
        tl.set("#arc1", { strokeDashoffset: 0 }, t0);
        tl.to("#arc1", { strokeDashoffset: 100, duration: 0.64, ease: "none" }, t0 + 0.08);
        click(t0 + 0.72, i);
        if (i < 3) tl.to("#k" + i, { x: -dir * 900, opacity: 0, duration: 0.14, ease: out }, t0 + 0.9);
      });
      // 3 - pull back: the review shrinks to a tile, the dashboard reads 99.8%
      tl.to("#panel", { scale: 0.34, x: -dir * 248, y: 520, opacity: 0, duration: 0.4, ease: "power2.inOut" }, 7.5);
      show("#tile", 7.75, { scale: 0.7 }, 0.3);
      show("#dash", 7.7, { y: 40 }, 0.4);
      const cnt = { v: 0 }, figN = document.getElementById("figN");
      tl.fromTo("#arcD", { strokeDashoffset: 1000 }, { strokeDashoffset: 2, duration: 0.6, ease: "power1.inOut" }, 8.1);
      tl.fromTo(cnt, { v: 0 }, { v: 99.8, duration: 0.6, ease: "power1.inOut", onUpdate: () => { figN.textContent = cnt.v.toFixed(1) + "%"; } }, 8.1);
      tl.fromTo("#pillA", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 9.3);
      // 4 - the turn: same reading, the green drains, the pill flips
      tl.to("#arcD", { stroke: GREY, duration: 0.6, ease: "none" }, 11.2);
      tl.to("#tile", { scale: 1.08, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, 11.5);
      tl.to("#arcT", { stroke: WARN, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut" }, 11.5);
      tl.to("#pillA", { rotationX: 90, duration: 0.18, ease: "power1.in" }, 12.2);
      tl.set("#pillA", { opacity: 0 }, 12.38);
      tl.fromTo("#pillB", { opacity: 1, rotationX: -90 }, { opacity: 1, rotationX: 0, duration: 0.24, ease: "back.out(2)", immediateRender: false }, 12.38);
      // 5 - the proof: 1 click against 3 clicks and a form
      tl.to("#dash", { x: -dir * 1100, opacity: 0, duration: 0.35, ease: out }, 14.0);
      tl.to("#tile", { scale: 2.2, x: dir * 240, y: -360, opacity: 0, duration: 0.35, ease: "power2.in" }, 14.0);
      show("#paths", 14.3, { scale: 0.8 }, 0.4);
      tl.to("#nA", { backgroundColor: GOOD, borderColor: GOOD, color: "#10231b", scale: 1.15, duration: 0.3, ease: "back.out(3)" }, 14.8);
      tl.to("#nA", { scale: 1, duration: 0.2 }, 15.15);
      [1, 2, 3].forEach((n, k) => {
        const t = 15.6 + k * 1.0;
        tl.to("#n" + n, { backgroundColor: WARN, borderColor: WARN, color: "#2a2006", scale: 1.15, duration: 0.3, ease: "back.out(3)" }, t);
        tl.to("#n" + n, { scale: 1, duration: 0.2 }, t + 0.35);
        tl.to("#ar" + k, { color: WARN, duration: 0.2 }, t + 0.55 - (k === 2 ? 0.4 : 0));
      });
      tl.fromTo("#formB", { opacity: 0, scaleY: 0, transformOrigin: "50% 0%" }, { opacity: 1, scaleY: 1, duration: 0.45, ease: "back.out(1.6)" }, 17.8);
      tl.fromTo("#stamp2", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 18.6);
      // 6 - the surprise: one gauge, then two identical ones; the colour stops meaning anything
      tl.to(["#paths", "#stamp2"], { opacity: 0, scale: 0.7, duration: 0.25, ease: out }, 19.75);
      tl.fromTo("#g1", { opacity: 0, x: dir * 243, scale: 0.7 }, { opacity: 1, x: dir * 243, scale: 1, duration: 0.35, ease: "back.out(1.8)" }, 20.2);
      tl.to("#g1", { x: 0, duration: 0.6, ease: "power2.inOut" }, 20.8);
      tl.fromTo("#g2", { opacity: 0, x: -dir * 243 }, { opacity: 1, x: 0, duration: 0.6, ease: "power2.inOut" }, 20.8);
      tl.fromTo("#needle", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 21.4);
      tl.fromTo("#nd", { rotation: -dir * 44 }, { rotation: dir * 44, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: 4 }, 21.4);
      tl.fromTo("#lab1", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: inn }, 21.8);
      tl.fromTo("#lab2", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: inn }, 22.8);
      tl.to(["#arcG1", "#arcG2"], { stroke: GREY, duration: 0.5, ease: "none" }, 23.6);
      // 7 - sample-check: three of the stamped cases are opened and read
      hide(["#lab1", "#lab2"], 25.5, 0.2);
      tl.to("#twin", { scale: 0.5, y: -64, transformOrigin: "50% 0%", duration: 0.4, ease: "power2.inOut" }, 25.6);
      tl.to("#needle", { y: -540, scale: 0.45, duration: 0.4, ease: "power2.inOut" }, 25.6);
      tl.fromTo(".mc", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.03 }, 25.8);
      PICKS.forEach((i, k) => {
        const t = 26.1 + k * 0.5;
        const dx = dir * ((84 + 50 + i * 116) - (72 + 145 + k * 323));
        tl.to("#mc" + i, { borderColor: ACC, y: -16, duration: 0.2, ease: inn }, t);
        tl.fromTo("#sc" + k, { opacity: 0, x: dx, y: -300, scale: 0.34 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.45, ease: "power2.out" }, t + 0.12);
      });
      // 8 - the sting: the decision passes straight through the reviewer
      hide(["#twin", "#needle", "#row8", "#samp"], 28.72);
      tl.fromTo("#fline", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 29.1);
      tl.fromTo(["#fbM", "#fcirc", "#fbO"], { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)", stagger: 0.12 }, 29.1);
      tl.set("#fdot", { opacity: 1 }, 29.5);
      tl.fromTo("#fdot", { x: 0 }, { x: dir * 686, duration: 3.0, ease: "none" }, 29.5);
      tl.to("#fcA", { opacity: 0, duration: 0.3 }, 30.4);
      tl.to("#fcB", { opacity: 1, duration: 0.3 }, 30.4);
      tl.to("#fcT", { opacity: 0.5, duration: 0.3 }, 30.4);
      tl.to("#fbO", { borderColor: ACC, scale: 1.06, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 32.4);
      // 9 - the fix: evidence on screen, override as easy as agreeing, no countdown
      hide("#flow", 33.22);
      show("#fix", 33.6, { scale: 0.9 }, 0.4);
      tl.fromTo(["#evL", "#fcard .ev"], { opacity: 0, x: dir * 70 }, { opacity: 1, x: 0, duration: 0.35, ease: inn, stagger: 0.13 }, 34.4);
      tl.to("#fxL", { opacity: 0, duration: 0.1, ease: out }, 35.4);
      tl.fromTo("#fxO", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 35.52);
      tl.fromTo("#fxC", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 35.8);
      tl.to("#ringF", { opacity: 0, scale: 0.4, duration: 0.25, ease: out }, 36.1);
      tl.to(["#fxA", "#fxO"], { scale: 1.06, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 36.4);
      // 10 - the final frame: the whole lesson, built by 41.0 and then still
      tl.to("#fix", { opacity: 0, scale: 0.6, duration: 0.28, ease: out }, 37.7);
      tl.set("#h10", { opacity: 1 }, 38.2);
      tl.fromTo("#h10 .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.05 }, 38.2);
      show("#f0", 38.8, { y: 20 }, 0.35);
      tl.fromTo(".ftile", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: inn, stagger: 0.12 }, 39.3);
      show("#f2", 39.9, { y: 20 }, 0.3);
      tl.fromTo(".rchips span", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.07 }, 39.95);
      tl.fromTo("#f2l", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 40.3);
      show("#f3", 40.5, { y: 20 }, 0.3);
      show("#f4", 40.7, { y: 16 }, 0.3);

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
  const t2 = [c.t2pre, c.t2num, c.t2post].filter(Boolean).join(" ");
  const extra = {
    h6: (t) => `${t}\n${c.labA} · ${c.labB}`,
  };
  const cues = [[0.1, 3.9, `${c.hookA}\n${c.hookB}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h5") { cues.push([a + 0.05, 18.5, c[k]]); cues.push([18.6, b - 0.1, `${c[k]}\n${c.stamp2}`]); continue; }
    // Secondary text joins the caption when it appears on screen, not before.
    if (k === "h3") { cues.push([a + 0.05, 9.3, c[k]]); cues.push([9.3, b - 0.1, `${c[k]}\n${c.pillA}`]); continue; }
    if (k === "h4") { cues.push([a + 0.05, 12.35, `${c[k]}\n${c.pillA}`]); cues.push([12.4, b - 0.1, `${c[k]}\n${c.pillB}`]); continue; }
    if (k === "h9") { cues.push([a + 0.05, 34.4, c[k]]); cues.push([34.4, 35.5, `${c[k]}\n${c.evidence}`]); cues.push([35.5, b - 0.1, `${c[k]}\n${c.evidence} · ${c.override}: ${c.fixCap}`]); continue; }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  cues.push([38.2, 39.2, `${c.h10}\n${c.sub}`]);
  cues.push([39.3, D - 0.2, `99.8% ${c.t1} · ${t2} ${c.t2} · ${c.t3}\n${c.remedy} ${c.r1} · ${c.r2} · ${c.r3} · ${c.r4}. ${c.rline}\n${c.ask}`]);
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the hook over the review screen, the Agree stamp already on the card.
export const coverAt = 3.5;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4, 7.5, 11, 14, 20, 25.5, 29, 33.5, 38, 42, 48];
