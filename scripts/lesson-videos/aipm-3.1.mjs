// Lesson video: AI Product Management 3.1, "8 years of data. Data isn't the problem." / "It was."
// Copy lives in videos/lessons/aipm-3.1.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.8;
// Headline beats: [key, start, end]. Beat 8 (28.3-32) has no headline: the stamp takes its place.
// h9 is the final frame's rule and stays to the end.
const HEADS = [
  ["h1", 3.4, 7.3], ["h2", 7.3, 10.1], ["h3", 10.1, 14.3], ["h4", 14.3, 18.9], ["h5", 18.9, 22.3], ["h6", 22.3, 28.3],
  ["h7", 32, 36.7], ["h8", 36.7, 41.8], ["h9", 41.75, null],
];
// The block of rows (px): full size, the core left after cut 1, and the width once the PDF stack needs room.
const P = { top: 484, w: 936, h: 580, core: 168, w2: 670 };
const PIPS = 410;
// The table of the "apply" moment: 6 columns, 5 rows; columns 4 and 5 (from the start side) are the two fields.
const T = { top: 612, colW: 146, gap: 12, rowH: 80 };
const AMBER = [3, 4];
const BARS = [62, 44, 70, 52, 66, 40, 58, 72, 48, 64, 54, 68, 46, 60, 74, 50, 42, 66, 56, 70, 62, 48, 58, 44, 68, 52, 64, 46, 72, 56];

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  const eight = [1, 2, 3, 4, 5, 6, 7, 8];
  const headHtml = {
    h1: `${words(c.h1, "w")}<span class="gline">${words(c.guess, "gw")}</span>`,
    h2: `${words(c.h2, "w")}<span class="sub">${words(c.role, "w")}</span>`,
    h7: `${words(c.h7a, "w")} ${words(c.h7b, "w wr")}`,
    h9: `${words(c.ruleA, "w")} ${words(c.ruleB, "w hl")}`,
  };
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${headHtml[k] || words(c[k], "w")}</h2>`).join("\n        ");
  const qm = rtl ? "؟" : "?";
  const bands = eight.map((n) => `<div class="band ${n <= 4 ? "old" : "new"}" id="b${n}"><i class="bt"></i><i class="bb"><i class="bbg"></i></i><i class="st" id="st${n}">${n <= 4 ? `<span class="sq">${qm}</span>` : `<span class="tick"></span>`}</i></div>`).join("");
  const pips = [1, 2, 3, 4].map((n) => `<span class="pip" id="pip${n}">${n}</span>`).join("");
  const page = (cls = "") => `<span class="pg ${cls}"><span class="lat">PDF</span></span>`;
  const cells = [];
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) {
    const a = AMBER.includes(k);
    cells.push(`<div class="cell${a ? ` a r${r}` : ""}"><u style="width:${BARS[r * 6 + k]}%"></u>${a ? `<i class="dsh"></i>` : ""}</div>`);
  }
  // The picture, flattened: the outline of the original block, the core that is left, and the PDF pages outside.
  const mini = (id, cap, pages) => `<div class="mini" id="${id}">
            <div class="mo"><div class="mcore">${eight.map((n) => `<i class="mb ${n <= 4 ? "old" : "new"}"><u></u><b></b></i>`).join("")}<i class="mr m1"></i><i class="mr m2"></i></div>${cap}</div>
            <div class="mpg">${pages}</div>
          </div>`;
  const colS = 72 + AMBER[0] * (T.colW + T.gap), colW2 = 2 * T.colW + T.gap; // the two amber columns, from the start side
  const tblH = 5 * T.rowH + 4 * T.gap;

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
      .tag { position: absolute; ${S}: 72px; top: 98px; padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w, .gw { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h6 { font-size: 58px; }
      .gline { display: block; color: var(--warn); }
      .sub { display: block; margin-top: ${rtl ? 0 : 8}px; font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 600; letter-spacing: 0; color: var(--muted); }
      .wr { color: var(--warn); }
      .hl { color: var(--c); }
      #h9 { text-align: center; top: 182px; font-size: ${rtl ? 72 : 70}px; line-height: ${rtl ? 1.25 : 1.14}; white-space: nowrap; }
      .abs { position: absolute; opacity: 0; }
      .lat { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* 1 - Faisal's message and the red answer */
      #sender { left: 72px; right: 72px; top: 280px; display: flex; align-items: center; justify-content: center; gap: 16px; font-size: ${rtl ? 36 : 36}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .avatar { display: block; width: 46px; height: 46px; border-radius: 50%; background: var(--c); flex: none; }
      #bubble { left: 90px; right: 90px; top: 358px; padding: ${rtl ? "44px 46px 54px" : "54px 46px 60px"}; border-radius: 44px; border-end-start-radius: 8px; background: #1f2a24; border: 4px solid var(--good); text-align: center; font-size: ${rtl ? 80 : 88}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      .bw { display: inline-block; } .bl { display: block; text-wrap: balance; }
      #stampWrap1 { position: absolute; left: 40px; right: 40px; top: ${rtl ? 900 : 900}px; display: flex; justify-content: center; }
      #stamp1 { padding: ${rtl ? "8px 44px 22px" : "14px 60px 26px"}; border: 10px double var(--bad); border-radius: 24px; color: var(--bad); background: #24161a; font-size: ${rtl ? 88 : 170}px; line-height: ${rtl ? 1.5 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; transform: rotate(${rtl ? 4 : -4}deg); opacity: 0; }
      /* the message, parked as a text-free chip at the top end corner */
      #qchip { ${E}: 72px; top: 98px; width: 104px; height: 56px; border-radius: 22px; border-end-start-radius: 6px; border: 3px solid var(--good); background: #1f2a24; display: flex; flex-direction: column; justify-content: center; gap: 7px; padding: 0 20px; }
      #qchip i { display: block; height: 4px; border-radius: 2px; background: var(--good); }
      #qchip i:nth-child(2) { width: 78%; } #qchip i:nth-child(3) { width: 52%; }
      /* 2-8 - the block of rows */
      #pic { ${S}: 72px; top: ${P.top}px; width: ${P.w}px; height: ${P.h}px; }
      #outl { position: absolute; inset: -8px; border: 3px dashed #5a606b; border-radius: 16px; opacity: 0; }
      #bands { position: absolute; inset: 0; display: flex; gap: 6px; }
      .band { flex: 1 1 0; position: relative; transform-origin: 50% 0; }
      .bt, .bb, .bbg, .st { position: absolute; left: 0; right: 0; display: block; }
      .bt { top: 0; height: ${P.core}px; background: repeating-linear-gradient(to bottom, rgba(var(--c-rgb), 0.9) 0 6px, transparent 6px 12px); }
      .bb { top: ${P.core}px; bottom: 0; background: repeating-linear-gradient(to bottom, rgba(var(--c-rgb), 0.9) 0 6px, transparent 6px 12px); }
      .bbg { top: 0; bottom: 0; background: repeating-linear-gradient(to bottom, #6a707b 0 6px, #131519 6px 12px); opacity: 0; }
      .st { top: ${P.core + 10}px; height: 40px; border-radius: 9px; border: 3px solid #5a606b; opacity: 0; display: flex; align-items: center; justify-content: center; }
      .tick { display: block; width: 14px; height: 24px; border: solid #131519; border-width: 0 5px 5px 0; transform: translateY(-3px) rotate(45deg); opacity: 0; }
      .sq { font-family: ${font}; font-size: 30px; line-height: 1; font-weight: 800; color: var(--muted); opacity: 0; }
      .rcol { position: absolute; top: -4px; height: ${P.core + 8}px; width: 26px; background: #131519; border: 3px dashed var(--bad); border-radius: 5px; opacity: 0; display: block; }
      #rc1 { ${S}: 63%; } #rc2 { ${S}: 78%; }
      #cut { top: ${P.core - 2}px; left: -20px; right: -20px; height: 5px; border-radius: 3px; background: var(--ink); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #deals { left: 0; right: 0; top: ${P.core + 30}px; text-align: center; font-size: ${rtl ? 62 : 60}px; line-height: 1.2; font-weight: 800; white-space: nowrap; }
      #br4 { ${E}: 0; width: calc(50% - 3px); top: ${P.core + 58}px; height: 20px; border: 4px solid var(--good); border-top: none; border-radius: 0 0 12px 12px; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      #rel { ${E}: 0; top: ${P.core + 84}px; text-align: end; font-size: ${rtl ? 40 : 40}px; line-height: 1.25; font-weight: 800; color: var(--good); white-space: nowrap; }
      #rel span { display: block; } #rel .num { color: var(--good); }
      #rel span:first-child { font-weight: 600; color: var(--ink); }
      #leftL { ${E}: 0; width: calc(50% - 3px); top: ${P.core + 66}px; text-align: center; font-size: ${rtl ? 46 : 46}px; line-height: 1.25; font-weight: 800; color: var(--c); text-wrap: balance; }
      #looked { left: 0; right: 0; top: 400px; text-align: center; font-size: ${rtl ? 46 : 46}px; line-height: 1.25; font-weight: 800; color: var(--muted); white-space: nowrap; }
      #br8 { left: 0; right: 0; top: ${P.h + 14}px; height: 20px; border: 4px solid var(--muted); border-top: none; border-radius: 0 0 12px 12px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #yrs { left: 0; right: 0; top: ${P.h + 38}px; text-align: center; font-size: ${rtl ? 40 : 40}px; line-height: 1.2; font-weight: 800; }
      #sketch { ${E}: 72px; top: ${rtl ? 1196 : 1200}px; font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #gq { left: 390px; top: ${P.top + 140}px; width: 300px; height: 300px; border-radius: 50%; background: #131519; border: 7px solid var(--warn); color: var(--warn); display: flex; align-items: center; justify-content: center; font-family: ${font}; font-size: 210px; line-height: 1; font-weight: 800; }
      /* 3-8 - the four pips and the time chip */
      #pips { position: absolute; ${S}: 72px; top: ${PIPS}px; display: flex; gap: 14px; }
      .pip { width: 54px; height: 54px; border-radius: 50%; border: 3px solid #5a606b; color: var(--muted); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 30px; font-weight: 800; opacity: 0; }
      #tchip { ${E}: 72px; top: ${PIPS}px; height: 54px; padding: 0 20px; border-radius: 999px; border: 2px solid #4a505b; background: var(--panel); display: flex; align-items: center; font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; }
      /* 6 - declined applications: pages that cannot become rows */
      #divd { ${E}: 300px; top: ${P.top - 8}px; height: ${P.h + 16}px; width: 0; border-inline-start: 4px dashed #5a606b; }
      #stack { ${E}: 72px; top: ${P.top}px; width: 216px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
      .pages { position: relative; width: 186px; height: 226px; }
      .pg { position: absolute; display: flex; align-items: center; justify-content: center; border: 3px dashed #8a909b; border-radius: 6px; background: var(--panel); clip-path: polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 0 100%); color: var(--muted); }
      .pg::after { content: ""; position: absolute; top: -3px; right: -3px; width: 24px; height: 24px; background: linear-gradient(to top right, #8a909b 50%, transparent 50%); }
      .pages .pg { width: 150px; height: 190px; font-size: 40px; }
      .pages .pg:nth-child(1) { left: 36px; top: 0; } .pages .pg:nth-child(2) { left: 18px; top: 18px; } .pages .pg:nth-child(3) { left: 0; top: 36px; }
      #pdfL { position: static; text-align: center; font-size: ${rtl ? 34 : 36}px; line-height: 1.3; font-weight: 800; }
      #noOut { position: static; padding: 6px 16px; border-radius: 999px; border: 2px solid #5a606b; background: var(--panel); color: var(--muted); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; }
      /* 7 - the "apply" moment */
      .over { ${S}: ${colS}px; width: ${colW2}px; display: flex; justify-content: center; white-space: nowrap; }
      #ctag { top: 484px; font-size: ${rtl ? 46 : 44}px; line-height: 1.2; font-weight: 800; color: var(--warn); }
      #ctag .num { color: var(--warn); }
      #csub { top: ${rtl ? 546 : 542}px; font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 600; }
      #tbl { left: 72px; right: 72px; top: ${T.top}px; display: grid; grid-template-columns: repeat(6, ${T.colW}px); grid-auto-rows: ${T.rowH}px; gap: ${T.gap}px; }
      .cell { border-radius: 12px; background: #23262d; border: 3px solid #3a3f48; display: flex; align-items: center; padding: 0 16px; position: relative; }
      .cell u { display: block; height: 12px; border-radius: 6px; background: #5a606b; }
      .dsh { position: absolute; left: 50%; top: 50%; width: 30px; height: 6px; margin: -3px 0 0 -15px; border-radius: 3px; background: var(--bad); opacity: 0; display: block; }
      #btn { ${S}: 72px; top: ${T.top + tblH + 26}px; width: 310px; height: 92px; border-radius: 46px; background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 44 : 46}px; font-weight: 800; white-space: nowrap; }
      .ring { ${S}: ${72 + 155 - 46}px; top: ${T.top + tblH + 26}px; width: 92px; height: 92px; border-radius: 50%; border: 5px solid var(--c); }
      #empt { top: ${T.top + tblH + (rtl ? 36 : 42)}px; font-size: ${rtl ? 46 : 46}px; line-height: 1.3; font-weight: 800; color: var(--bad); }
      /* 8 - the answer to the guess */
      #stampWrap2 { position: absolute; left: 30px; right: 30px; top: ${rtl ? 222 : 214}px; display: flex; justify-content: center; }
      #stamp2 { padding: ${rtl ? "4px 44px 16px" : "16px 40px 22px"}; border: 8px double var(--c); border-radius: 22px; color: var(--c); background: #1d1a26; font-size: ${rtl ? 68 : 64}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; transform: rotate(${rtl ? 5 : -5}deg); opacity: 0; }
      /* the flattened picture (beat 9 thumbnail and the final strip) */
      .mo { position: relative; border: 3px dashed #8a909b; border-radius: 12px; }
      .mcore { position: relative; display: flex; gap: 4px; }
      .mb { flex: 1 1 0; display: block; }
      .mb u { display: block; background: repeating-linear-gradient(to bottom, rgba(var(--c-rgb), 0.9) 0 4px, transparent 4px 8px); }
      .mb b { display: block; border-radius: 4px; }
      .mb.old u { opacity: 0.35; }
      .mb.old b { border: 2px dashed #7d838e; } .mb.new b { background: var(--good); }
      .mr { position: absolute; top: -3px; display: block; background: #131519; border: 3px dashed var(--bad); border-radius: 4px; }
      .mr.m1 { ${S}: 63%; } .mr.m2 { ${S}: 78%; }
      /* 9 - the plan changes */
      #thumb { ${S}: 72px; top: 410px; width: 300px; }
      #thumb .mo { height: 540px; padding: 8px; }
      #thumb .mb u { height: 152px; } #thumb .mb b { height: 18px; margin-top: 6px; }
      #thumb .mr { width: 24px; height: 158px; }
      #thumb .mpg { margin-top: 20px; display: flex; gap: 12px; }
      #thumb .pg { position: relative; width: 92px; height: 110px; font-size: 30px; }
      #plan { ${E}: 72px; top: 410px; width: 612px; height: 670px; border-radius: 26px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.08); padding: 14px 34px; display: flex; flex-direction: column; justify-content: space-around; }
      .pl { opacity: 0; }
      .pl div { font-size: ${rtl ? 44 : 42}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .pl .num { color: var(--warn); }
      .g { position: relative; height: 56px; margin-top: 18px; }
      .g1 { height: 26px; border-radius: 13px; background: #2b2f37; margin-top: 26px; }
      #g1f { position: absolute; inset: 0; border-radius: 13px; background: var(--warn); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .g2 { display: flex; gap: 16px; }
      .g2 span { width: 56px; height: 56px; border-radius: 12px; border: 3px dashed #7d838e; display: block; }
      .g2 i { display: block; width: 100%; height: 100%; border-radius: 9px; background: var(--warn); }
      .g3 { border-bottom: 4px solid #4a505b; }
      .g3 span { position: absolute; bottom: 0; width: 4px; height: 16px; background: #4a505b; display: block; }
      #g3p { position: absolute; ${S}: 96px; top: 0; width: 100px; height: 42px; border-radius: 21px; background: var(--warn); display: block; }
      #arV { ${S}: 224px; top: 598px; width: 5px; height: 148px; background: var(--warn); border-radius: 3px; transform-origin: 50% 0; }
      #arH { ${S}: 224px; top: 743px; width: 150px; height: 5px; background: var(--warn); border-radius: 3px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #arT { ${S}: 372px; top: 732px; width: 0; height: 0; border-top: 14px solid transparent; border-bottom: 14px solid transparent; border-inline-start: 20px solid var(--warn); }
      /* 10 - same finding, two prices */
      #tline { left: 72px; right: 72px; top: 762px; height: 6px; border-radius: 3px; background: #5a606b; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .dot { border-radius: 50%; }
      #dG { ${S}: 270px; top: 745px; width: 40px; height: 40px; background: var(--good); }
      #dR { ${S}: 770px; top: 741px; width: 48px; height: 48px; background: var(--bad); }
      .stem { width: 5px; border-radius: 3px; }
      #sG { ${S}: 288px; top: 690px; height: 55px; background: var(--good); }
      #sR { ${S}: 792px; top: 789px; height: 51px; background: var(--bad); }
      #cG { ${S}: 72px; top: 430px; width: 540px; height: 260px; border-radius: 24px; border: 3px solid var(--good); background: #16251f; display: flex; flex-direction: column; justify-content: center; padding: 0 34px; }
      #cG small { font-size: ${rtl ? 44 : 44}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #cG b { font-size: ${rtl ? 80 : 80}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; color: var(--good); white-space: nowrap; }
      #cR { ${E}: 72px; top: 840px; width: 760px; height: 320px; border-radius: 26px; border: 8px solid var(--bad); background: #24161a; display: flex; flex-direction: column; justify-content: center; padding: 0 38px; }
      #cR small { font-size: ${rtl ? 44 : 44}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #cR small .num { color: var(--ink); } #cG small .num { color: var(--ink); }
      #cR b { font-size: ${rtl ? 88 : 84}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #cR em { font-style: normal; font-size: ${rtl ? 34 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      /* 11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 284 : 284}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 11 : 14}px; }
      #final > * { opacity: 0; }
      #f0 { align-self: stretch; height: 104px; display: flex; gap: 20px; }
      #f0 .mo { flex: 1; padding: 6px; display: flex; align-items: center; gap: 18px; }
      #f0 .mcore { flex: 0 0 ${rtl ? 50 : 54}%; align-self: flex-start; }
      #f0 .mb u { height: 50px; } #f0 .mb b { height: 10px; margin-top: 4px; }
      #f0 .mr { width: 20px; height: 56px; }
      #f0 .mpg { position: relative; width: 84px; flex: none; }
      #f0 .pg { width: 72px; height: 88px; font-size: 30px; clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%); }
      #f0 .pg::after { width: 16px; height: 16px; }
      #f0 .pg:nth-child(1) { ${S}: 12px; top: 2px; } #f0 .pg:nth-child(2) { ${S}: 6px; top: 8px; } #f0 .pg:nth-child(3) { ${S}: 0; top: 14px; }
      .mcap { flex: 1; text-align: center; font-size: 30px; line-height: 1.3; font-weight: 400; color: var(--muted); white-space: nowrap; }
      .tiles { align-self: stretch; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .tile { padding: ${rtl ? "2px 8px 10px" : "10px 8px 14px"}; border-radius: 20px; background: #15171c; border: 4px solid rgba(var(--c-rgb), 0.6); text-align: center; }
      .tile b { display: block; font-size: ${rtl ? 60 : 72}px; line-height: ${rtl ? 1.25 : 1.1}; font-weight: 800; color: var(--c); white-space: nowrap; }
      .tile b .num { color: inherit; }
      .tile span { display: block; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .tile.t2 { border-color: rgba(242,184,75,0.7); } .tile.t2 b { color: var(--warn); }
      .tile.t3 { border-color: #5a606b; } .tile.t3 b { color: var(--muted); }
      .tile.t4 { border-color: var(--bad); } .tile.t4 b { color: var(--bad); }
      .rem { align-self: stretch; }
      .remedy { font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 800; color: var(--good); }
      .rchips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }
      .rchips span { padding: 6px 18px; border-radius: 999px; border: 2px solid var(--good); color: var(--ink); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "8px 20px 14px" : "18px 20px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--ink); font-size: ${rtl ? 38 : 38}px; line-height: ${rtl ? 1.4 : 1.22}; font-weight: 600; text-wrap: balance; }
      .ask b { font-weight: 800; color: var(--c); }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 6 : 8}px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div class="abs" id="qchip"><i></i><i></i><i></i></div>

        ${heads}

        <div class="abs" id="sender"><i class="avatar"></i><span>${esc(c.sender)}</span></div>
        <div class="abs" id="bubble">${c.quote.split(/(?<=\.)\s+/).map((t) => `<span class="bl">${words(t, "bw")}</span>`).join("")}</div>
        <div id="stampWrap1"><div id="stamp1">${esc(c.stamp1)}</div></div>

        <div class="abs" id="pic">
          <div id="outl"></div>
          <div id="bands">${bands}</div>
          <i class="rcol" id="rc1"></i><i class="rcol" id="rc2"></i>
          <div class="abs" id="cut"></div>
          <div class="abs" id="deals">${iso(c.deals).replace(/<bdi/, '<bdi class="num"')}</div>
          <div class="abs" id="br4"></div>
          <div class="abs" id="rel"><span>${esc(c.relL)}</span><span>${iso(c.relV)}</span></div>
          <div class="abs" id="leftL">${iso(c.left)}</div>
          <div class="abs" id="looked">${esc(c.looked)}</div>
          <div class="abs" id="br8"></div>
          <div class="abs" id="yrs">${iso(c.years)}</div>
        </div>
        <div class="abs" id="gq">${qm}</div>
        <div class="abs" id="sketch">${esc(c.sketch)}</div>
        <div id="pips">${pips}</div>
        <div class="abs" id="tchip"><span>${iso(c.tchip)}</span></div>

        <div class="abs" id="divd"></div>
        <div class="abs" id="stack">
          <div class="pages">${page()}${page()}${page()}</div>
          <div class="abs" id="pdfL">${esc(c.pdfL)}</div>
          <div class="abs" id="noOut">${esc(c.noOut)}</div>
        </div>

        <div class="abs over" id="ctag"><span>${iso(c.colTag)}</span></div>
        <div class="abs over" id="csub"><span>${esc(c.colSub)}</span></div>
        <div class="abs" id="tbl">${cells.join("")}</div>
        <div class="abs ring" id="ring1"></div><div class="abs ring" id="ring2"></div>
        <div class="abs" id="btn">${esc(c.apply)}</div>
        <div class="abs over" id="empt"><span>${esc(c.empty)}</span></div>

        <div id="stampWrap2"><div id="stamp2">${esc(c.stamp2)}</div></div>

        <div class="abs" id="thumb">
          ${mini("thumbPic", "", page() + page() + page())}
        </div>
        <div class="abs" id="plan">
          <div class="pl" id="pl1"><div>${esc(c.p1)}</div><div class="g g1"><i id="g1f"></i></div></div>
          <div class="pl" id="pl2"><div>${iso(c.p2)}</div><div class="g g2"><span><i class="g2s"></i></span><span><i class="g2s"></i></span></div></div>
          <div class="pl" id="pl3"><div>${esc(c.p3)}</div><div class="g g3">${[0, 1, 2, 3, 4].map((n) => `<span style="${S}:${n * 120 + 48}px"></span>`).join("")}<i id="g3p"></i></div></div>
        </div>
        <div class="abs" id="arV"></div><div class="abs" id="arH"></div><div class="abs" id="arT"></div>

        <div class="abs" id="tline"></div>
        <div class="abs stem" id="sG"></div><div class="abs stem" id="sR"></div>
        <div class="abs dot" id="dG"></div><div class="abs dot" id="dR"></div>
        <div class="abs" id="cG"><small>${words(c.wkL, "")}</small><b>${esc(c.wkV)}</b></div>
        <div class="abs" id="cR"><small>${esc(c.lateL)}</small><b>${esc(c.lateV)}</b><em>${esc(c.khalid)}</em></div>

        <div id="final">
          ${mini("f0", `<div class="mcap">${esc(c.sketch)}</div>`, page() + page() + page())}
          <div class="tiles" id="f1">
            <div class="tile"><b>${iso(c.t1b)}</b><span>${esc(c.t1)}</span></div>
            <div class="tile t2"><b>${iso(c.t2b)}</b><span>${esc(c.t2)}</span></div>
            <div class="tile t3"><b>${esc(c.t3b)}</b><span>${esc(c.t3)}</span></div>
            <div class="tile t4"><b>${iso(c.t4b)}</b><span>${esc(c.t4)}</span></div>
          </div>
          <div class="rem" id="f2">
            <div class="remedy">${esc(c.remedy)}</div>
            <div class="rchips"><span>${iso(c.r1)}</span><span>${esc(c.r2)}</span></div>
          </div>
          <div class="ask" id="f3"><b>${esc(c.askL)}</b> ${esc(c.ask)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir};
      const C = "${v.color}", GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pip = (n, t) => {
        tl.to("#pip" + n, { backgroundColor: C, borderColor: C, color: "#131519", duration: 0.25 }, t);
        tl.fromTo("#pip" + n, { scale: 1 }, { scale: 1.25, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      };
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - Faisal's message is there from the first frame; the red answer slams in under it
      tl.set("#sender", { opacity: 1 }, 0);
      tl.fromTo("#bubble", { opacity: 1, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo("#stamp1", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power3.in" }, 1.4);
      tl.fromTo("#stampWrap1", { x: 0 }, { x: 12, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 1.6);
      tl.to("#bubble", { opacity: 0.6, duration: 0.3 }, 1.55);
      hide(["#sender", "#bubble", "#stamp1"], 3.12);
      // 2 - the pile, eight year bands, and the guess
      show("#qchip", 3.3, { scale: 0.5, y: 60 }, 0.4);
      tl.set("#pic", { opacity: 1 }, 3.3);
      tl.fromTo(".band", { scaleY: 0 }, { scaleY: 1, duration: 0.2, ease: "power2.out", stagger: 0.2 }, 3.4);
      show("#sketch", 4.0, { y: 10 }, 0.3);
      tl.fromTo("#br8", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 1.4, ease: "none" }, 3.8);
      show("#yrs", 5.0, { y: 12 }, 0.3);
      tl.fromTo("#h1 .gw", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 5.4);
      show("#gq", 5.4, { scale: 0.4 }, 0.35);
      tl.to("#gq", { scale: 1.1, duration: 0.42, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, 5.8);
      tl.to("#gq", { opacity: 0, scale: 0.3, y: -170, duration: 0.26, ease: out }, 7.02);
      // 3 - four pips: Rania's four questions
      tl.fromTo(".pip", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.12 }, 7.4);
      // 4 - cut 1: invoice financing only
      pip(1, 10.2);
      tl.set("#outl", { opacity: 1 }, 11.3);
      tl.fromTo("#cut", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: "power2.inOut" }, 11.3);
      tl.to(".bbg", { opacity: 1, duration: 0.2 }, 11.6);
      tl.to(".bb", { y: 80, opacity: 0, duration: 0.45, ease: "power2.in", stagger: 0.03 }, 11.7);
      hide("#cut", 11.8, 0.2);
      tl.fromTo("#deals", { opacity: 0, scale: 1.8, y: 90 }, { opacity: 1, scale: 1.3, y: 90, duration: 0.35, ease: inn }, 12.1);
      show("#tchip", 12.7, { x: DIR * 60 }, 0.35);
      // 5 - cut 2: outcomes are reliable for the last 4 of the 8 years
      pip(2, 14.4);
      tl.to("#deals", { y: 220, scale: 1, duration: 0.4, ease: "power2.inOut" }, 14.4);
      tl.fromTo(".st", { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.05 }, 14.9);
      for (let n = 5; n <= 8; n++) {
        const at = 15.9 + (n - 5) * 0.16;
        tl.to("#st" + n, { backgroundColor: GOOD, borderColor: GOOD, duration: 0.2 }, at);
        tl.to("#st" + n + " .tick", { opacity: 1, duration: 0.15 }, at + 0.05);
      }
      tl.set(".band.old .st", { borderStyle: "dashed" }, 16.5);
      tl.to(".band.old .sq", { opacity: 1, duration: 0.2 }, 16.5);
      tl.to(".band.old .bt", { opacity: 0.35, duration: 0.3 }, 16.5);
      tl.fromTo("#br4", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 16.9);
      show("#rel", 17.0, { y: 14 }, 0.35);
      // 6 - cut 3: declined applications stay outside, as scanned pages
      pip(3, 19.0);
      tl.to("#pic", { width: ${P.w2}, duration: 0.45, ease: "power2.inOut" }, 19.0);
      tl.fromTo("#divd", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 19.4);
      tl.fromTo("#stack", { opacity: 0, x: DIR * 300 }, { opacity: 1, x: 0, duration: 0.55, ease: "back.out(1.8)" }, 19.5);
      show("#pdfL", 20.1, { y: 12 }, 0.3);
      show("#noOut", 20.7, { y: 12 }, 0.3);
      // 7 - cut 4: zoom into the lit bands; the two strongest fields empty at "apply"
      pip(4, 22.4);
      tl.to("#pic", { scale: 1.6, opacity: 0, duration: 0.4, ease: out, transformOrigin: "${rtl ? "25% 15%" : "75% 15%"}" }, 22.4);
      hide(["#stack", "#divd"], 22.4);
      show("#tbl", 22.75, { scale: 0.6 }, 0.45);
      tl.to(".cell.a", { borderColor: WARN, backgroundColor: "rgba(242,184,75,0.16)", duration: 0.3 }, 23.6);
      tl.to(".cell.a u", { backgroundColor: WARN, duration: 0.3 }, 23.6);
      show("#ctag", 23.6, { y: -16 }, 0.35);
      show("#csub", 24.3, { y: -10 }, 0.3);
      show("#btn", 24.8, { y: 50 }, 0.4);
      tl.to("#btn", { scale: 0.93, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 25.35);
      tl.fromTo("#ring1", { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 3.6, duration: 0.7, ease: "power2.out", immediateRender: false }, 25.4);
      tl.fromTo("#ring2", { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 3.6, duration: 0.7, ease: "power2.out", immediateRender: false }, 25.6);
      for (let r = 0; r < 5; r++) {
        const at = 25.4 + r * 0.1;
        tl.to(".cell.a.r" + r + " u", { opacity: 0, duration: 0.1 }, at);
        tl.set(".cell.a.r" + r, { borderStyle: "dashed", borderColor: BAD, backgroundColor: "rgba(255,107,94,0.06)" }, at + 0.05);
        tl.to(".cell.a.r" + r + " .dsh", { opacity: 1, duration: 0.1 }, at + 0.05);
      }
      show("#empt", 26.0, { scale: 1.3 }, 0.3);
      hide(["#tbl", "#ctag", "#csub", "#btn", "#empt"], 28.0);
      // 8 - zoom back out: what looked ready, and what is left
      tl.set(["#deals", "#rel", "#br4"], { opacity: 0 }, 28.3);
      tl.set(["#pdfL", "#noOut"], { opacity: 0 }, 28.3);
      tl.set(".rcol", { opacity: 1 }, 28.3);
      tl.set("#outl", { borderColor: "#b4bac4" }, 28.3);
      tl.to("#pic", { scale: 1, opacity: 1, duration: 0.45, ease: inn }, 28.35);
      tl.to(["#stack", "#divd"], { opacity: 1, duration: 0.3, ease: inn }, 28.5);
      hide(["#qchip", "#tchip"], 28.5);
      show("#leftL", 28.7, { y: 14 }, 0.3);
      show("#looked", 28.8, { y: 14 }, 0.3);
      tl.fromTo("#stamp2", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 29.3);
      hide(["#pic", "#stack", "#divd", "#stamp2", ".pip"], 31.72);
      // 9 - the product survives, the plan changes
      show("#thumb", 32.1, { scale: 1.5, x: DIR * 240 }, 0.5);
      show("#plan", 32.5, { y: 30 }, 0.35);
      show("#pl1", 32.9, { y: 18 }, 0.3);
      tl.fromTo("#g1f", { scaleX: 1 }, { scaleX: 0.42, duration: 0.5, ease: "power2.inOut" }, 33.0);
      show("#pl2", 33.6, { y: 18 }, 0.3);
      tl.to(".g2s", { scale: 1.25, duration: 0.15, ease: "sine.out", stagger: 0.1 }, 33.8);
      tl.to(".g2s", { scale: 0, opacity: 0, duration: 0.25, ease: out, stagger: 0.1 }, 33.98);
      show("#pl3", 34.3, { y: 18 }, 0.3);
      tl.to("#g3p", { x: DIR * 120, duration: 0.45, ease: "power2.inOut" }, 34.45);
      tl.fromTo("#arV", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: "none" }, 34.9);
      tl.fromTo("#arH", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: "none" }, 35.2);
      tl.fromTo("#arT", { opacity: 0 }, { opacity: 1, duration: 0.1 }, 35.42);
      tl.to("#pl2", { scale: 1.04, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 35.5);
      hide(["#thumb", "#plan", "#arV", "#arH", "#arT", "#sketch"], 36.52);
      // 10 - same finding, two prices
      tl.fromTo("#tline", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 0.25, duration: 0.6, ease: "none" }, 36.8);
      show("#dG", 37.4, { scale: 0.2 }, 0.3);
      tl.fromTo("#sG", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 37.5);
      show("#cG", 37.55, { y: 24 }, 0.35);
      tl.to("#tline", { scaleX: 0.8, duration: 1.1, ease: "none" }, 37.6);
      show("#dR", 38.7, { scale: 0.2 }, 0.3);
      tl.to("#tline", { scaleX: 1, duration: 0.4, ease: "none" }, 38.7);
      tl.fromTo("#sR", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 38.8);
      tl.fromTo("#cR", { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 38.85);
      tl.fromTo("#cR", { x: 0 }, { x: 12, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 39.15);
      hide(["#tline", "#dG", "#dR", "#sG", "#sR", "#cG", "#cR"], 41.52);
      // 11 - the final frame: the whole lesson, then still
      show("#f0", 42.0, { y: 20 }, 0.3);
      show("#f1", 42.3, { y: 20 }, 0.3);
      show("#f2", 42.6, { y: 20 }, 0.3);
      show("#f3", 42.85, { y: 20 }, 0.3);
      show("#f4", 43.1, { y: 14 }, 0.3);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = Object.fromEntries(Object.entries(v[lang]).map(([k, t]) => [k, t.replace(/\u00a0/g, " ")]));
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const t3 = lang === "ar" ? `${c.t3}: ${c.t3b}` : `${c.t3b} ${c.t3}`; // Arabic reads label first
  const cues = [
    [0.1, 3.3, `${c.sender}: ${c.quote}\n${c.stamp1}`],
    [3.45, 7.2, `${c.h1} ${c.guess}\n${c.years} · ${c.sketch}`],
    [7.35, 10.0, `${c.h2}\n${c.role}`],
    [10.15, 14.2, `${c.h3}\n${c.deals} · ${c.tchip}`],
    [14.35, 18.8, `${c.h4}\n${c.relL} ${c.relV}`],
    [18.95, 22.2, `${c.h5}\n${c.pdfL} · ${c.noOut}`],
    [22.35, 28.2, `${c.h6}\n${c.colTag}: ${c.colSub}. ${c.empty}`],
    [28.4, 31.9, `${c.looked} · ${c.left}\n${c.stamp2}`],
    [32.05, 36.6, `${c.h7a} ${c.h7b}\n${c.p1} · ${c.p2} · ${c.p3}`],
    [36.75, 41.7, `${c.h8}\n${c.wkL} ${c.wkV} · ${c.lateL} ${c.lateV} (${c.khalid})`],
    [41.8, 44.9, `${c.ruleA} ${c.ruleB}\n${c.t1b} ${c.t1} · ${c.t2b} ${c.t2} · ${t3} · ${c.t4b} ${c.t4}`],
    [45.0, 47.3, `${c.remedy} ${c.r1} · ${c.r2}`],
    [47.4, D - 0.2, `${c.askL} ${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: Faisal's message with the red "It was." under it.
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.4, 7.3, 10.1, 14.3, 18.9, 22.3, 28.3, 32, 36.8, 41.8, 43.7, 49.8];
