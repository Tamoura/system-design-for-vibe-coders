// Lesson video: AI Product Management 4.2, "It read perfectly. Wrong facility's covenant."
// Copy lives in videos/lessons/aipm-4.2.json.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 49.5;
// Headline beats: [key, start, end]. The hook (beat 1), the speech bubble (beat 3), the big
// line (beat 9) and the final rule (h10) are their own elements.
const HEADS = [
  ["h2", 5, 9], ["h4", 14.5, 18.5], ["h5", 18.5, 22.5], ["h6", 22.5, 27.5], ["h7", 27.5, 32], ["h8", 32, 37],
];
const TICK = "✓";

// Whole words; [..] marks the accent-coloured words, and an English gloss in parentheses stays
// one left-to-right unit with the punctuation that follows it.
const rich = (s, cls) => {
  let acc = false;
  const out = [];
  const re = /(\([A-Za-z][A-Za-z ]*\))([^\s\[\]]*)|\[|\]([^\s\[\]]*)|[^\s\[\]]+/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[0] === "|") { out.push("<br>"); continue; } // a chosen line break
    if (m[0] === "[") { acc = true; continue; }
    if (m[0][0] === "]") {
      acc = false;
      if (m[3]) out[out.length - 1] = out[out.length - 1].replace(/<\/span>$/, `<i class="pn">${esc(m[3])}</i></span>`);
      continue;
    }
    if (m[1]) { out.push(`<span class="${cls} gl"><bdi dir="ltr">${esc(m[1])}</bdi>${esc(m[2])}</span>`); continue; }
    const num = /\d/.test(m[0]);
    out.push(`<span class="${cls}${acc ? " ac" : ""}">${num ? isoNum(esc(m[0])) : esc(m[0])}</span>`);
  }
  return out.join(" ");
};
const plain = (s) => s.replace(/[\[\]]/g, "").replace(/\s*\|\s*/g, " ");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const X = (x) => (rtl ? W - x : x); // mirror a horizontal position for the wires
  const path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${X(x)} ${y}`).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}${k === "h4" ? `<span class="sub2" id="h4sub">${esc(c.h4sub)}</span>` : ""}</h2>`).join("\n        ");
  const pers = `<div class="pers"><i class="hd"></i><i class="sh"></i></div>`;
  const QM = `<i class="qm"><i></i><i></i></i>`; // a quotation-mark shape, not a glyph
  const doc = `<div class="doc"><i class="sk" style="width:80%"></i><i class="sk" style="width:56%"></i><i class="sk" style="width:70%"></i></div>`;
  const draftIcon = (id) => `<div class="dicon" id="${id}"><i class="sk" style="width:76%"></i><i class="sk" style="width:52%"></i><i class="sk" style="width:66%"></i><i class="dstrike" id="${id}S"></i></div>`;
  const rows = [0, 1, 2].map((i) => `<div class="qr" id="qr${i}">${QM}${i === 2 ? `<i class="cdot" id="cdot"></i>` : ""}<i class="sk" style="width:${[52, 44, 48][i]}%"></i><span class="cbx" id="cb${i}"><i></i></span></div>`).join("");
  // The sting: the bracketed words get an underline that draws from the start side.
  const [stA, stB, stC] = c.sting.split(/[\[\]]/);
  const sting = `${words(stA.trim(), "w")} <span class="ul">${words(stB.trim(), "w")}<i class="uline" id="uline"></i></span>${stC ? `<span class="w">${esc(stC.trim())}</span>` : ""}`;
  const quote = c.quote.map((q, i) => `<span class="qc" id="q${i}">${esc(q)}</span>`).join(" ");
  // The big line: "|" is a chosen line break.
  const big = c.big.split("|").map((p) => words(p.trim(), "w")).join("<br>");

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
      .sub2 { display: block; margin-top: ${rtl ? 4 : 14}px; font-size: ${rtl ? 44 : 44}px; line-height: 1.3; font-weight: 800; letter-spacing: 0; color: var(--c); opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .sk { display: block; height: 28px; border-radius: 999px; background: #3a3f48; }
      svg { display: block; overflow: visible; }
      #wires { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
      .wire { fill: none; stroke: var(--c); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
      #w1 { stroke: var(--warn); }
      #arc { fill: none; stroke: var(--bad); stroke-width: 6; stroke-linecap: round; stroke-dasharray: 1 16; opacity: 0; }
      .mpill { display: inline-block; padding: 6px 20px 8px; border-radius: 999px; border: 3px solid #5a606b; background: #15171c; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; color: var(--ink); }
      .stamp { display: inline-block; border-radius: 999px; border: 4px solid var(--bad); background: #2a1716; color: var(--bad); font-weight: 800; white-space: nowrap; line-height: 1.3; }
      .pers { position: relative; width: calc(var(--u) * 2); height: calc(var(--u) * 2.08); flex: none; }
      .pers .hd { position: absolute; left: 50%; top: 0; width: var(--u); height: var(--u); margin-left: calc(var(--u) * -0.5); border-radius: 50%; background: #5a606b; display: block; }
      .pers .sh { position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--u) * 0.98); border-radius: var(--u) var(--u) 16px 16px; background: #5a606b; display: block; }
      .tp { border-radius: 22px; border: 4px solid; text-align: center; font-weight: 800; text-wrap: balance; }
      .tp.bad { border-color: var(--bad); color: var(--bad); background: #2a1716; }
      .tp.warn { border-color: var(--warn); color: var(--warn); background: #2a2314; }
      .qm { display: flex; gap: 0.14em; flex: none; font-size: 40px; }
      .qm i { width: 0.36em; height: 0.46em; background: var(--c); border-radius: ${rtl ? "50% 50% 12% 50%" : "50% 50% 50% 12%"}; display: block; }
      .dicon { position: relative; border-radius: 10px; border: 4px solid #c9cdd4; background: var(--panel); flex: none; }
      .dicon .sk { background: #c9cdd4; }
      .dstrike { position: absolute; left: -18%; right: -18%; top: 50%; height: 6px; margin-top: -3px; border-radius: 3px; background: var(--warn); transform: rotate(-52deg); display: block; }
      /* 1 - the hook and the draft */
      #hook { position: absolute; left: 72px; right: 72px; top: 186px; font-size: ${rtl ? 60 : 64}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #hookB { color: var(--bad); opacity: 0; }
      #hook .w { opacity: 1; }
      #memo1 { position: absolute; left: 72px; right: 72px; top: 440px; height: 740px; border-radius: 30px; background: var(--panel); border: 3px solid #3a3f48; padding: 40px 44px; }
      #memo1 .mtop { display: flex; justify-content: space-between; align-items: center; }
      #memo1 .mpill { font-size: ${rtl ? 40 : 40}px; padding: 8px 28px 12px; }
      #memo1 .mcap { font-size: ${rtl ? 36 : 36}px; font-weight: 600; color: var(--muted); }
      #memo1 .sk { height: 58px; margin-top: 76px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .claim1 { position: relative; height: 58px; margin-top: 76px; display: flex; align-items: center; justify-content: flex-end; }
      #memo1 .claim1 .sk { position: absolute; ${S}: 0; top: 0; margin-top: 0; }
      #stamp1 { position: relative; font-size: ${rtl ? 50 : 48}px; padding: 12px 34px 16px; border-width: 6px; opacity: 0; box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
      /* 2-4 - three columns: RM 1, the memo, RM 2 */
      #cols { position: absolute; left: 72px; right: 72px; top: 440px; height: 700px; }
      .pc { position: absolute; top: 0; width: 240px; height: 540px; border-radius: 26px; background: var(--panel); border: 3px solid #3a3f48; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px; opacity: 0; --u: 96px; }
      .pc b { font-size: ${rtl ? 37 : 60}px; font-weight: 800; white-space: nowrap; }
      #p1 { ${S}: 0; } #p2, #slot2 { ${E}: 0; }
      #slot2 { position: absolute; top: 0; width: 240px; height: 540px; border-radius: 26px; border: 4px dashed #4a505b; opacity: 0; }
      #cols .tp { position: absolute; top: 562px; width: 240px; padding: 14px 8px 18px; font-size: ${rtl ? 35 : 35}px; line-height: 1.25; opacity: 0; }
      #pillM { ${S}: 0; } #pillL { ${E}: 0; }
      #memo2 { position: absolute; ${S}: 258px; top: 0; width: 420px; height: 700px; border-radius: 26px; background: var(--panel); border: 3px solid #3a3f48; padding: 22px 18px; opacity: 0; }
      #memo2 .sk { height: 36px; margin-top: 36px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #stamp2 { margin-top: 14px; font-size: ${rtl ? 33 : 31}px; padding: 5px 14px 8px; }
      #paste { position: absolute; ${S}: 55px; top: 320px; width: 130px; height: 36px; border-radius: 18px; background: var(--bad); box-shadow: 0 0 30px rgba(255,107,94,0.7); opacity: 0; display: block; }
      #draftI { position: absolute; ${S}: 566px; top: 440px; width: 92px; height: 118px; padding: 14px 12px; opacity: 0; }
      #draftI .sk { height: 10px; margin-bottom: 14px; }
      #chipBM { position: absolute; ${S}: 258px; width: 420px; top: 596px; display: flex; justify-content: center; opacity: 0; }
      #chipBM span { position: relative; display: flex; align-items: center; gap: 14px; padding: 10px 26px 14px; border-radius: 18px; border: 4px solid var(--c); background: #221d2e; color: var(--c); font-size: ${rtl ? 37 : 36}px; font-weight: 800; white-space: nowrap; }
      #chipBM .up { width: 0; height: 0; border-left: 13px solid transparent; border-right: 13px solid transparent; border-bottom: 22px solid currentColor; display: block; }
      #bmS { position: absolute; left: -10px; right: -10px; top: 50%; height: 5px; margin-top: 0; border-radius: 3px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #bubble { left: 72px; right: 72px; top: 176px; padding: ${rtl ? "22px 36px 28px" : "30px 38px 34px"}; border-radius: 36px; background: #2a2314; border: 4px solid var(--warn); font-size: ${rtl ? 52 : 50}px; line-height: ${rtl ? 1.45 : 1.22}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; transform-origin: ${rtl ? "12%" : "88%"} 100%; }
      #bubble::after { content: ""; position: absolute; ${E}: 96px; bottom: -22px; width: 36px; height: 36px; background: #2a2314; border-right: 4px solid var(--warn); border-bottom: 4px solid var(--warn); transform: rotate(45deg); }
      .qc { opacity: 0; display: inline-block; }
      /* 5-8 - the claim, its source, the cost of checking */
      .cchip { top: 406px; display: flex; align-items: center; gap: 12px; padding: 6px 22px 8px; border-radius: 999px; border: 3px solid #4a505b; background: var(--panel); font-size: ${rtl ? 32 : 34}px; font-weight: 800; white-space: nowrap; }
      .cchip i { width: 18px; height: 18px; border-radius: 50%; display: block; }
      #cc1 { ${S}: 72px; } #cc1 i { background: var(--bad); }
      #cc2 { ${E}: 72px; } #cc2 i { background: var(--warn); }
      #memo3 { ${S}: 72px; top: 480px; width: 936px; height: 314px; border-radius: 24px; background: var(--panel); border: 3px solid #3a3f48; padding: 18px 22px; }
      #memo3 > .sk { height: 24px; margin-top: 22px; }
      #claim3 { margin-top: 16px; padding: 5px 8px; border-radius: 16px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; align-items: center; gap: 12px; }
      #c3bar { flex: 1; min-width: 0; height: 24px; background: var(--bad); }
      .stk { position: relative; flex: none; display: block; }
      .stk > :last-child { position: absolute; ${S}: 0; top: 0; opacity: 0; }
      #claim3 .stamp { font-size: ${rtl ? 32 : 30}px; padding: 4px 14px 7px; display: block; }
      #st3A { border-color: var(--c); color: var(--c); background: #221d2e; }
      #conn { position: absolute; ${S}: 542px; top: 694px; width: 56px; height: 5px; border-radius: 3px; background: var(--c); transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; display: block; }
      #neq { position: absolute; ${S}: 542px; top: 496px; width: 56px; height: 58px; }
      #neq span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 54px; font-weight: 800; opacity: 0; }
      #neqA { color: var(--bad); } #neqB { color: var(--good); }
      #src { ${E}: 72px; top: 480px; width: 410px; height: 314px; border-radius: 24px; background: #15171c; border: 3px solid var(--c); padding: 14px 24px 18px; }
      #src .stk b { display: block; font-size: ${rtl ? 46 : 46}px; line-height: ${rtl ? 1.35 : 1.25}; font-weight: 800; white-space: nowrap; }
      #nA { color: var(--c); }
      #src small { display: block; margin-top: 2px; font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .qrow { display: flex; align-items: flex-start; gap: 14px; margin-top: 12px; }
      .qrow .qm { font-size: 50px; margin-top: 4px; }
      .qrow div { flex: 1; } .qrow .sk { height: 18px; margin-bottom: 12px; }
      #act { display: inline-block; margin-top: 8px; padding: 6px 20px 9px; border-radius: 14px; background: var(--c); color: #1a1626; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; opacity: 0; }
      #docs { left: 72px; right: 72px; top: 836px; display: flex; justify-content: center; gap: 30px; }
      .doc { width: 220px; height: 150px; border-radius: 14px; background: var(--panel); border: 3px solid #4a505b; padding: 26px 22px; }
      .doc .sk { height: 14px; margin-bottom: 18px; }
      #ddot { position: absolute; ${S}: 273px; top: 818px; width: 34px; height: 34px; border-radius: 50%; background: var(--warn); box-shadow: 0 0 24px rgba(242,184,75,0.8); opacity: 0; display: block; }
      .blab { ${S}: 72px; font-size: ${rtl ? 37 : 36}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      #lab1 { top: 1014px; color: var(--warn); }
      #lab2 { top: 1138px; ${S}: 114px; color: var(--c); }
      .bar { position: absolute; ${S}: 72px; width: 936px; height: 44px; border-radius: 12px; transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; display: block; }
      #bar1 { top: 1072px; background: var(--warn); }
      #bar2 { top: 1140px; background: var(--c); }
      .sp { top: 830px; width: 456px; height: 172px; border-radius: 22px; background: var(--panel); border: 3px solid #3a3f48; padding: 14px 18px; --u: 28px; }
      #sp1 { ${S}: 72px; } #sp2 { ${E}: 72px; }
      .sp .r1 { display: flex; align-items: center; gap: 16px; height: 62px; }
      .sp .r1 b { font-size: ${rtl ? 36 : 40}px; font-weight: 800; white-space: nowrap; flex: 1; }
      .sp .dicon { width: 44px; height: 56px; padding: 8px 6px; border-width: 3px; }
      .sp .dicon .sk { height: 5px; margin-bottom: 7px; }
      .flipbox { position: relative; height: 56px; margin-top: 14px; }
      .flipbox span { position: absolute; ${S}: 0; top: 0; padding: 4px 16px 7px; border-radius: 999px; border: 3px solid; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .flipbox .bad { border-color: var(--bad); color: var(--bad); background: #2a1716; }
      .flipbox .warn { border-color: var(--warn); color: var(--warn); background: #2a2314; }
      .flipbox .okp { border-color: var(--c); color: var(--c); background: #221d2e; opacity: 0; }
      .qr { position: absolute; left: 72px; right: 72px; height: 62px; border-radius: 16px; background: var(--panel); border: 3px solid #3a3f48; display: flex; align-items: center; gap: 18px; padding: 0 20px; opacity: 0; }
      #qr0 { top: 814px; } #qr1 { top: 886px; } #qr2 { top: 958px; }
      .qr .qm { font-size: 46px; }
      .qr .sk { height: 22px; }
      .cdot { width: 22px; height: 22px; border-radius: 50%; background: var(--bad); display: block; flex: none; }
      .cbx { position: relative; width: 44px; height: 44px; border-radius: 10px; border: 4px solid #7d838e; margin-${S}: auto; display: block; flex: none; }
      .cbx i { position: absolute; left: 11px; top: 1px; width: 14px; height: 26px; border: solid var(--good); border-width: 0 6px 6px 0; transform: rotate(45deg); opacity: 0; display: block; }
      #exp { left: 72px; right: 72px; top: 1044px; height: 112px; border-radius: 24px; border: 5px solid var(--warn); background: #2a2314; color: var(--warn); display: flex; align-items: center; justify-content: center; gap: 26px; font-size: ${rtl ? 50 : 50}px; font-weight: 800; }
      .lock { position: relative; width: 46px; height: 60px; display: block; flex: none; }
      .lock .bd { position: absolute; left: 0; right: 0; bottom: 0; height: 34px; border-radius: 8px; background: currentColor; display: block; }
      .lock .shk { position: absolute; left: 8px; top: 0; width: 30px; height: 32px; border: 7px solid currentColor; border-bottom: 0; border-radius: 15px 15px 0 0; transform-origin: 100% 100%; display: block; }
      #blk { padding: 4px 20px 7px; border-radius: 999px; border: 3px solid var(--warn); font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 800; color: var(--warn); background: #131519; }
      #cur { position: absolute; ${S}: 0; top: 0; width: 44px; height: 44px; border-radius: 50%; background: rgba(255,255,255,0.92); border: 5px solid #131519; box-shadow: 0 0 0 4px rgba(255,255,255,0.5); opacity: 0; display: block; z-index: 5; }
      /* 9 - the widening */
      #big { position: absolute; left: 72px; right: 72px; top: 196px; font-size: ${rtl ? 76 : 96}px; line-height: ${rtl ? 1.38 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      #wb { position: absolute; left: 72px; right: 72px; top: 500px; }
      #wb .sk { height: 58px; margin-bottom: 44px; opacity: 0; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #sting { position: absolute; left: 72px; right: 72px; top: 930px; font-size: ${rtl ? 54 : 58}px; line-height: ${rtl ? 1.5 : 1.25}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      .ul { position: relative; display: inline-block; white-space: nowrap; }
      .uline { position: absolute; left: 0; right: 0; bottom: ${rtl ? -2 : -6}px; height: 8px; border-radius: 4px; background: var(--c); transform-origin: ${rtl ? "100%" : "0"} 50%; transform: scaleX(0); display: block; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: 172px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 15 : 21}px; }
      #final > * { opacity: 0; }
      #h10 { font-size: ${rtl ? 54 : 60}px; line-height: ${rtl ? 1.36 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #h10 .ac { color: var(--c); } #h10 .pn { font-style: normal; color: var(--ink); }
      #h10 .gl { font-family: "Inter", sans-serif; font-size: 44px; font-weight: 600; color: var(--muted); letter-spacing: 0; }
      .sub { font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); text-wrap: balance; }
      .pic { display: flex; align-items: stretch; min-height: ${rtl ? 300 : 310}px; }
      .ft { border-radius: 22px; background: #15171c; border: 4px solid; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 16px 10px 12px; --u: 44px; }
      .ft.o { width: 256px; flex: none; }
      .ft.o.bad { border-color: var(--bad); } .ft.o.warn { border-color: var(--warn); }
      .ft.mid { flex: 1; min-width: 0; border-color: var(--c); padding: 16px 14px 14px; gap: 0; }
      .ft b.lb { font-size: ${rtl ? 34 : 40}px; font-weight: 800; white-space: nowrap; }
      .ft .tp { align-self: stretch; padding: 6px 4px 9px; font-size: ${rtl ? 31 : 31}px; line-height: 1.22; border-width: 3px; border-radius: 16px; }
      .lnk { width: 22px; height: 4px; background: var(--c); align-self: center; flex: none; display: block; }
      .neqf { font-family: "Inter", sans-serif; font-size: 44px; line-height: 0.9; font-weight: 800; color: var(--bad); }
      .msrc { align-self: stretch; border-radius: 16px; border: 3px solid #4a505b; background: var(--panel); padding: 10px 18px 14px; }
      .msrc .mrow { display: flex; align-items: center; gap: 12px; }
      .msrc small { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .msrc .qm { font-size: 34px; }
      .msrc .bars { flex: 1; } .msrc .bars .sk { height: 12px; margin: 7px 0; }
      .msrc b { display: block; font-size: ${rtl ? 42 : 44}px; line-height: ${rtl ? 1.3 : 1.15}; font-weight: 800; color: var(--bad); white-space: nowrap; }
      .strip { position: relative; height: 66px; border-radius: 14px; border: 3px dashed rgba(242,184,75,0.55); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 37 : 36}px; font-weight: 800; }
      .strip .sliver { position: absolute; ${S}: -3px; top: -3px; bottom: -3px; width: 20px; border-radius: 8px; background: var(--c); display: block; }
      .strip bdi { color: var(--c); }
      .strip i.aw { position: relative; display: inline-block; vertical-align: middle; width: 44px; height: 7px; border-radius: 4px; background: var(--c); margin: 0 30px 0 20px; margin-${E}: 30px; margin-${S}: 20px; }
      .strip i.aw::after { content: ""; position: absolute; ${E}: -12px; top: 50%; margin-top: -14px; border-top: 14px solid transparent; border-bottom: 14px solid transparent; border-${S}: 20px solid var(--c); }
      .rem { display: flex; flex-wrap: wrap; align-items: center; gap: ${rtl ? "8px 14px" : "10px 14px"}; }
      .rem .lead { font-size: ${rtl ? 35 : 35}px; font-weight: 800; color: var(--c); white-space: nowrap; }
      .rem .rp { display: flex; align-items: center; gap: 12px; padding: 5px 20px 8px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .lk { position: relative; width: 24px; height: 32px; color: var(--c); display: block; flex: none; }
      .lk .bd { position: absolute; left: 0; right: 0; bottom: 0; height: 18px; border-radius: 4px; background: currentColor; display: block; }
      .lk .shk { position: absolute; left: 4px; top: 0; width: 16px; height: 17px; border: 4px solid currentColor; border-bottom: 0; border-radius: 8px 8px 0 0; display: block; }
      .ask { text-align: center; padding: ${rtl ? "10px 18px 14px" : "16px 16px 18px"}; border-radius: 18px; background: var(--c); color: #17131f; font-size: ${rtl ? 39 : 38}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 600; text-wrap: balance; }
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

        <div id="hook"><div id="hookA">${esc(c.hookA)}</div><div id="hookB">${esc(c.hookB)}</div></div>
        ${heads}

        <div id="memo1">
          <div class="mtop"><span class="mpill" id="mp1">${esc(c.memo)}</span><span class="mcap">${esc(c.aiDraft)}</span></div>
          <i class="sk a" style="width:94%"></i>
          <i class="sk a" style="width:78%"></i>
          <div class="claim1"><i class="sk a" id="a2" style="width:88%"></i><span class="stamp" id="stamp1">${esc(c.stampB)}</span></div>
          <i class="sk a" style="width:62%"></i>
        </div>

        <div id="cols">
          <div class="pc" id="p1">${pers}<b>${iso(c.rm1)}</b></div>
          <div class="tp bad" id="pillM">${esc(c.much)}</div>
          <div id="memo2">
            <span class="mpill">${esc(c.memo)}</span>
            <i class="sk rb" style="width:94%"></i>
            <i class="sk rb" style="width:76%"></i>
            <i class="sk" id="b2" style="width:88%;background:var(--bad)"></i>
            <span class="stamp" id="stamp2">${esc(c.stampB)}</span>
            <i class="sk rb" style="width:62%"></i>
          </div>
          <div id="slot2"></div>
          <div class="pc" id="p2">${pers}<b>${iso(c.rm2)}</b></div>
          <div class="tp warn" id="pillL">${esc(c.little)}</div>
          <i id="paste"></i>
          ${draftIcon("draftI")}
          <div id="chipBM"><span id="bmC">${esc(c.better)}<i class="up"></i><i id="bmS"></i></span></div>
        </div>
        <div class="abs" id="bubble">${quote}</div>

        <div class="abs cchip" id="cc1"><i></i>${iso(c.rm1)}</div>
        <div class="abs cchip" id="cc2"><i></i>${iso(c.rm2)}</div>
        <div class="abs" id="memo3">
          <span class="mpill" id="mp3">${esc(c.memo)}</span>
          <i class="sk" style="width:92%"></i>
          <i class="sk" style="width:74%"></i>
          <div id="claim3"><i class="sk" id="c3bar"></i><span class="stk"><span class="stamp" id="st3B">${esc(c.stampB)}</span><span class="stamp" id="st3A">${esc(c.stampA)}</span></span></div>
          <i class="sk" style="width:58%"></i>
        </div>
        <i id="conn"></i>
        <div id="neq"><span id="neqA">≠</span><span id="neqB">${TICK}</span></div>
        <div class="abs" id="src">
          <span class="stk"><b id="nB">${esc(c.facB)}</b><b id="nA">${esc(c.facA)}</b></span>
          <small>${esc(c.srcCap)}</small>
          <div class="qrow">${QM}<div><i class="sk" style="width:92%"></i><i class="sk" style="width:64%"></i></div></div>
          <span id="act">${esc(c.replace)}</span>
        </div>
        <div class="abs" id="docs">${doc}${doc}${doc}</div>
        <i id="ddot"></i>
        <div class="abs blab" id="lab1">${iso(c.bar1)}</div>
        <i class="bar" id="bar1"></i>
        <i class="bar" id="bar2"></i>
        <div class="abs blab" id="lab2">${iso(c.bar2)}</div>
        <div class="abs sp" id="sp1">
          <div class="r1">${pers}<b>${iso(c.rm1)}</b></div>
          <div class="flipbox"><span class="bad" id="fm">${esc(c.much)}</span><span class="okp" id="fo1">${esc(c.out1)}</span></div>
        </div>
        <div class="abs sp" id="sp2">
          <div class="r1">${pers}<b>${iso(c.rm2)}</b>${draftIcon("draftS")}</div>
          <div class="flipbox"><span class="warn" id="fl">${esc(c.little)}</span><span class="okp" id="fo2">${esc(c.out2)}</span></div>
        </div>
        ${rows}
        <div class="abs" id="exp"><span class="lock"><i class="shk" id="shk"></i><i class="bd"></i></span><span>${esc(c.export)}</span><span id="blk">${esc(c.blocked)}</span></div>
        <svg id="wires" viewBox="0 0 ${W} ${H}">
          <path id="arc" d="M ${X(210)} 740 Q ${X(360)} 560 ${X(500)} 690" />
          <path class="wire" id="w1" pathLength="1" d="${path([[1010, 1094], [1042, 1094], [1042, 436], [1012, 436]])}" />
          <path class="wire" id="w2" pathLength="1" d="${path([[660, 796], [660, 812], [300, 812], [300, 828]])}" />
          <path class="wire" id="w3" pathLength="1" d="${path([[84, 1188], [84, 1214], [1042, 1214], [1042, 916], [1012, 916]])}" />
        </svg>
        <i id="cur"></i>

        <div id="big">${big}</div>
        <div id="wb"><i class="sk" style="width:94%"></i><i class="sk" style="width:78%"></i><i class="sk" style="width:88%;background:var(--bad)"></i><i class="sk" style="width:62%"></i></div>
        <div id="sting">${sting}</div>

        <div id="final">
          <h2 id="h10">${rich(c.h10, "w")}</h2>
          <div class="sub" id="f0">${esc(c.sub)}</div>
          <div class="pic" id="f1">
            <div class="ft o bad">${pers}<b class="lb">${iso(c.rm1)}</b><span class="tp bad">${esc(c.much)}</span></div>
            <i class="lnk"></i>
            <div class="ft mid">
              <span class="mpill">${esc(c.memo)}</span>
              <span class="neqf">≠</span>
              <div class="msrc">
                <div class="mrow"><small>${esc(c.srcCap)}</small>${QM}<div class="bars"><i class="sk"></i><i class="sk" style="width:70%"></i></div></div>
                <b>${esc(c.facB)}</b>
              </div>
            </div>
            <i class="lnk"></i>
            <div class="ft o warn">${pers}<b class="lb">${iso(c.rm2)}</b><span class="tp warn">${esc(c.little)}</span></div>
          </div>
          <div class="strip" id="f2"><i class="sliver"></i><span>${iso(c.stripA)}<i class="aw"></i>${esc(c.stripB)}</span></div>
          <div class="rem" id="f3"><span class="lead">${esc(c.remedy)}</span><span class="rp">${esc(c.r1)}</span><span class="rp"><i class="lk"><i class="shk"></i><i class="bd"></i></i>${esc(c.r2)}</span></div>
          <div class="ask" id="f4">${esc(c.ask)}</div>
          <div class="meta" id="f5">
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
      const GOOD = "#6cc4a0", WARN = "#f2b84b", BAD = "#ff6b5e", ACC = "${v.color}";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, dur = 0.35) => tl.fromTo(sel, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: dur, ease: "back.out(2.5)" }, t);
      const pulse = (sel, t, s = 1.1) => tl.to(sel, { scale: s, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      const shake = (sel, t, px = 10, n = 5) => tl.fromTo(sel, { x: 0 }, { x: px, duration: 0.06, yoyo: true, repeat: n, ease: "sine.inOut", immediateRender: false }, t);
      const flip = (a, b, t) => {
        tl.to(a, { rotationX: 90, duration: 0.15, ease: "power1.in" }, t);
        tl.set(a, { opacity: 0 }, t + 0.15);
        tl.fromTo(b, { opacity: 1, rotationX: -90 }, { opacity: 1, rotationX: 0, duration: 0.22, ease: "back.out(2)", immediateRender: false }, t + 0.15);
      };
      const draw = (sel, t, dur = 0.5) => tl.to(sel, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.2);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - it read perfectly; the covenant is another facility's. Line 1 and the card are there from frame 0.
      tl.fromTo("#memo1 .a", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power1.out", stagger: 0.2 }, 0.1);
      tl.fromTo("#hookB", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 1.2);
      tl.set("#stamp1", { rotation: -3 }, 0);
      tl.fromTo("#stamp1", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 1.8);
      tl.to("#a2", { backgroundColor: BAD, duration: 0.2 }, 1.9);
      shake("#memo1", 1.95);
      [2.6, 3.4, 4.2].forEach((t) => { pulse("#mp1", t, 1.08); pulse("#stamp1", t + 0.4, 1.06); });
      hide("#hook", 4.72);
      tl.to("#memo1", { opacity: 0, scale: 0.6, duration: 0.26, ease: out }, 4.72);
      // 2 - RM 1 pastes it unchecked: three columns from here to 18.5
      tl.fromTo("#memo2", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn }, 5.05);
      tl.fromTo("#slot2", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 5.3);
      show("#p1", 5.4, { x: -dir * 70 }, 0.4);
      tl.to("#arc", { opacity: 0.8, duration: 0.2 }, 5.9);
      tl.set("#paste", { opacity: 1, x: 0, y: 0 }, 6.0);
      tl.to("#paste", { x: dir * 221, duration: 0.7, ease: "power1.inOut" }, 6.0);
      tl.to("#paste", { y: -150, duration: 0.35, ease: "power1.out" }, 6.0);
      tl.to("#paste", { y: -40, duration: 0.35, ease: "power1.in" }, 6.35);
      tl.to("#paste", { opacity: 0, duration: 0.12 }, 6.7);
      tl.to("#arc", { opacity: 0, duration: 0.2 }, 6.7);
      tl.to("#b2", { boxShadow: "0 0 40px 10px rgba(255,107,94,0.9)", backgroundColor: "#ffd2cc", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 6.7);
      pulse("#stamp2", 6.72, 1.08);
      pop("#pillM", 7.0);
      // 3 - RM 2 will not use it: the quote is the headline
      tl.to(["#p1", "#pillM", "#memo2"], { opacity: 0.4, duration: 0.3 }, 9.0);
      hide("#slot2", 9.0, 0.2);
      show("#p2", 9.2, { x: dir * 70 }, 0.4);
      tl.fromTo("#draftI", { opacity: 0, x: -dir * 60 }, { opacity: 1, x: dir * 76, duration: 0.5, ease: "power2.out" }, 9.45);
      tl.to("#p2", { x: -dir * 14, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 9.95);
      tl.to("#draftI", { x: 0, duration: 0.35, ease: "back.out(2)" }, 10.0);
      tl.to("#draftI", { opacity: 0.5, duration: 0.25 }, 10.35);
      tl.fromTo("#draftIS", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: inn }, 10.35);
      tl.fromTo("#bubble", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, 9.6);
      [9.8, 10.8, 11.6].forEach((t, i) => tl.fromTo("#q" + i, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, t));
      pop("#pillL", 12.8);
      hide("#bubble", 14.2);
      // 4 - the surprise: a better model, and nothing else moves
      tl.to(["#p1", "#pillM", "#memo2"], { opacity: 1, duration: 0.3 }, 14.5);
      tl.fromTo("#chipBM", { opacity: 0, y: -460 }, { opacity: 1, y: 0, duration: 0.4, ease: "bounce.out" }, 15.2);
      tl.to("#memo2", { borderColor: ACC, boxShadow: "0 0 60px rgba(${rgb(v.color)}, 0.6)", duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 15.5);
      tl.fromTo("#memo2 .rb", { scaleX: 0 }, { scaleX: 1, backgroundColor: "#8a909b", duration: 0.4, ease: "power1.out", stagger: 0.05, immediateRender: false }, 15.5);
      shake("#pillM", 16.0, 7, 3);
      shake("#pillL", 16.3, 7, 3);
      tl.to("#bmC", { color: "#aab0ba", borderColor: "#5a606b", backgroundColor: "#15171c", duration: 0.3 }, 16.8);
      tl.fromTo("#bmS", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn }, 16.8);
      tl.fromTo("#h4sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 16.9);
      // 5 - the proof, part 1: checking one claim is a 5-minute search
      tl.to("#cols", { opacity: 0, scale: 0.92, duration: 0.22, ease: out }, 18.26);
      show("#cc1", 18.6, { x: -dir * 40, y: 60 }, 0.35);
      show("#cc2", 18.6, { x: dir * 40, y: 60 }, 0.35);
      show("#memo3", 18.7, { y: 30 }, 0.4);
      tl.fromTo("#claim3", { scale: 1 }, { scale: 1.03, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 19.15);
      show("#docs", 19.3, { y: 20 }, 0.3);
      show("#lab1", 19.4, { y: 10 }, 0.3);
      tl.set("#bar1", { opacity: 1 }, 19.4);
      tl.fromTo("#bar1", { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "none" }, 19.4);
      tl.set("#ddot", { opacity: 1, x: 0, y: 0 }, 19.45);
      [0, 1, 2].forEach((i) => {
        const t = 19.5 + i * 0.5;
        if (i) tl.to("#ddot", { x: dir * 250 * i, duration: 0.3, ease: "power1.inOut" }, t - 0.3);
        if (i) tl.to("#ddot", { y: -46, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.out" }, t - 0.3);
        tl.to("#docs .doc:nth-child(" + (i + 1) + ")", { borderColor: WARN, duration: 0.15 }, t);
      });
      draw("#w1", 21.2);
      pulse("#cc2", 21.7, 1.14);
      tl.to("#cc2", { borderColor: WARN, duration: 0.2 }, 21.7);
      // 6 - the proof, part 2: the source clause beside the claim
      hide(["#docs", "#ddot", "#w1"], 22.24, 0.2);
      tl.to("#memo3", { width: 470, duration: 0.5, ease: "power2.inOut" }, 22.6);
      show("#src", 23.4, { x: -dir * 140 }, 0.45);
      tl.fromTo("#conn", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn, immediateRender: false }, 23.75);
      pulse("#mp3", 24.8, 1.08);
      pulse("#nB", 24.8, 1.08);
      tl.to("#nB", { color: BAD, duration: 0.25 }, 24.8);
      tl.fromTo("#neqA", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 24.95);
      tl.set("#bar2", { opacity: 1, scaleX: 1 }, 25.6);
      tl.fromTo("#bar2", { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, 25.6);
      tl.to("#bar2", { scaleX: 24 / 936, duration: 0.6, ease: "power2.inOut" }, 25.8);
      show("#lab2", 26.4, { x: dir * 30, y: 0 }, 0.35);
      // 7 - one fix, both RMs
      hide(["#cc1", "#cc2"], 27.5, 0.2);
      show("#sp1", 27.75, { scale: 0.6 }, 0.35);
      show("#sp2", 27.9, { scale: 0.6 }, 0.35);
      tl.set("#draftS", { opacity: 0.5 }, 27.5);
      draw("#w2", 27.95);
      pulse("#sp1", 28.35, 1.03);
      flip("#fm", "#fo1", 28.4);
      draw("#w3", 29.3, 0.6);
      tl.to("#draftS", { opacity: 1, duration: 0.25 }, 29.85);
      tl.to("#draftSS", { scaleX: 0, duration: 0.25, ease: out }, 29.85);
      flip("#fl", "#fo2", 30.0);
      // 8 - containment: replace, confirm, and only then export unlocks
      hide(["#sp1", "#sp2", "#w2", "#w3", "#bar1", "#bar2", "#lab1", "#lab2"], 31.72, 0.22);
      tl.fromTo(".qr", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.08 }, 32.15);
      show("#exp", 32.3, { y: 24 }, 0.3);
      const cur = (t, x, y, d = 0.3) => tl.to("#cur", { x: dir * (x - 22), y: y - 22, duration: d, ease: "power2.inOut" }, t);
      const tap = (t) => tl.to("#cur", { scale: 0.7, duration: 0.08, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      const tick = (i, t) => {
        tl.to("#cb" + i, { borderColor: GOOD, duration: 0.15 }, t);
        tl.fromTo("#cb" + i + " i", { opacity: 0 }, { opacity: 1, duration: 0.15 }, t);
        tl.fromTo("#cb" + i, { scale: 1 }, { scale: 1.25, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      };
      tl.set("#cur", { x: dir * 700, y: 1220 }, 32.3);
      tl.to("#cur", { opacity: 1, duration: 0.15 }, 32.45);
      cur(32.45, 540, 1118);
      tap(32.8);
      shake("#exp", 32.85, 12, 5);
      cur(33.05, 965, 845); tap(33.38); tick(0, 33.4);
      cur(33.5, 965, 917, 0.25); tap(33.78); tick(1, 33.8);
      // The cursor taps the button's lower end corner, so the label stays readable.
      pop("#act", 33.95, 0.3);
      cur(34.25, 950, 752); tap(34.58);
      flip("#st3B", "#st3A", 34.6);
      tl.to("#c3bar", { backgroundColor: ACC, duration: 0.3 }, 34.6);
      tl.to("#cdot", { backgroundColor: ACC, duration: 0.3 }, 34.6);
      tl.to("#nB", { opacity: 0, duration: 0.12 }, 34.6);
      tl.fromTo("#nA", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 34.74);
      tl.to("#neqA", { opacity: 0, scale: 0.4, duration: 0.12 }, 34.6);
      tl.fromTo("#neqB", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 34.74);
      hide("#act", 35.1, 0.2);
      cur(35.0, 965, 989, 0.25); tap(35.23); tick(2, 35.25);
      cur(35.3, 760, 1120, 0.25);
      tl.to("#shk", { rotation: 38, y: -5, duration: 0.3, ease: "back.out(2)" }, 35.55);
      tl.to("#blk", { opacity: 0, scale: 0.5, duration: 0.25, ease: out }, 35.55);
      tl.to("#exp", { backgroundColor: ACC, borderColor: ACC, color: "#17131f", duration: 0.35 }, 35.6);
      hide("#cur", 35.85, 0.2);
      // 9 - the widening: fluency is not accuracy
      hide(["#memo3", "#src", "#conn", "#neq", ".qr", "#exp"], 36.72, 0.22);
      tl.set("#big", { opacity: 1 }, 37.0);
      tl.fromTo("#wb .sk", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "power1.out", stagger: 0.07 }, 37.0);
      tl.fromTo("#big .w", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.14 }, 37.2);
      tl.fromTo("#sting .w", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: inn, stagger: 0.03 }, 38.6);
      tl.fromTo("#uline", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, 39.1);
      // 10 - the final frame: the whole lesson, built by 42.9 and then still
      hide(["#big", "#wb", "#sting"], 40.26, 0.22);
      tl.set("#h10", { opacity: 1 }, 40.7);
      tl.fromTo("#h10 .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.04 }, 40.7);
      show("#f0", 40.95, { y: 20 }, 0.3);
      show("#f1", 41.3, { y: 20 }, 0.35);
      show("#f2", 41.7, { y: 20 }, 0.3);
      show("#f3", 42.0, { y: 20 }, 0.3);
      show("#f4", 42.3, { y: 20 }, 0.3);
      show("#f5", 42.6, { y: 16 }, 0.3);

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
  const arrow = lang === "ar" ? "←" : "→";
  const q = c.quote.join(" ");
  const cues = [
    [0.1, 1.2, c.hookA],
    [1.2, 1.8, `${c.hookA}\n${c.hookB}`],
    [1.8, 4.7, `${c.hookA} ${c.hookB}\n${c.memo} · ${c.stampB}`],
    [5.2, 7.0, c.h2],
    [7.0, 8.9, `${c.h2}\n${c.rm1}: ${c.much}`],
    [9.8, 12.8, `${c.rm2}: ${q}`],
    [12.8, 14.4, `${q}\n${c.rm2}: ${c.little}`],
    [14.7, 16.9, `${c.h4}\n${c.better}`],
    [16.9, 18.4, `${c.h4}\n${c.h4sub}`],
    [18.7, 22.4, `${c.h5}\n${c.bar1}`],
    [22.7, 24.9, `${c.h6}\n${c.srcCap}: ${c.facB}`],
    [24.9, 25.6, `${c.h6}\n${c.memo} ≠ ${c.srcCap}: ${c.facB}`],
    [25.6, 27.4, `${c.h6}\n${c.bar1} / ${c.bar2}`],
    [27.7, 28.5, c.h7],
    [28.5, 30.1, `${c.h7}\n${c.rm1}: ${c.out1}`],
    [30.1, 31.9, `${c.h7}\n${c.rm1}: ${c.out1} · ${c.rm2}: ${c.out2}`],
    [32.2, 34.0, `${c.h8}\n${c.export}: ${c.blocked}`],
    [34.0, 35.55, `${c.h8}\n${c.replace}: ${c.stampA}`],
    [35.55, 36.9, `${c.h8}\n${c.export} ${TICK}`],
    [37.2, 38.6, plain(c.big)],
    [38.6, 40.4, `${plain(c.big)}\n${plain(c.sting)}`],
    [40.7, 43.0, `${plain(c.h10)}\n${c.sub}`],
    [43.0, D - 0.2, `${c.stripA} ${arrow} ${c.stripB}\n${c.remedy} ${c.r1} · ${c.r2}\n${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: both hook lines over the draft, the wrong facility's stamp already on the third bar.
export const coverAt = 3.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5, 9, 14.5, 18.5, 22.5, 27.5, 32, 37, 40.5, 43.5, 49.5];
