// Lesson video: AI Product Management 7.3, "85% logged in. The funder asked a different question."
// Copy lives in videos/lessons/aipm-7.3.json.
import { W, H, esc, rgb, iso, isoNum } from "./kit.mjs";

const D = 48.0;
// Headline beats: [key, start, end]. The hook (h1) is on screen from frame 0 and built by hand; h9 is the final frame's rule.
const HEADS = [
  ["h3", 10, 15], ["h4", 15, 20], ["h5", 20, 24], ["h6", 24, 29], ["h7", 29, 33.0], ["h8", 33.0, 38.9], ["h9", 39.2, null],
];
const TICK = "✓";
// Fixed geometry, so the moves between beats need no measuring.
const CARD_TOP = 560, ROWS_TOP = 500, STRIP_TOP = 450, SEN_TOP = 596, TILES_TOP = 676, TILES_H = 570, PAN_DX = 226;
const plain = (s) => String(s).replace(/\[\[(?:[a-z]\|)?|\]\]/g, "");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  // Whole words only (never letters). Numbers sit in a left-to-right isolate. [[a|...]] colours a run amber.
  const wds = (s, cls = "w") => s.split(/\s+/).filter(Boolean).map((t) => `<span class="${cls}">${/\d/.test(t) ? isoNum(esc(t)) : esc(t)}</span>`).join(" ");
  const mark = (s, cls = "w") => s.split(/(\[\[[a-z]\|.+?\]\])/).map((seg) => {
    const m = seg.match(/^\[\[([a-z])\|(.+)\]\]$/);
    return m ? wds(m[2], `${cls} m-${m[1]}`) : seg.trim() ? wds(seg.trim(), cls) : "";
  }).filter(Boolean).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${mark(c[k])}</h2>`).join("\n        ");
  // The remedy line: [[...]] marks a term, picked out by colour only (no padding, so Arabic letters stay joined).
  const terms = (s) => s.split(/(\[\[.+?\]\])/).map((seg) => seg.startsWith("[[") ? `<em>${esc(seg.slice(2, -2))}</em>` : esc(seg)).join("");
  const person = (cls = "") => `<span class="pg ${cls}"><i></i><i></i></span>`;
  const lines = (n, cls = "") => Array.from({ length: n }, (_, i) => `<i class="ln ${cls}" style="width:${[100, 80, 92, 70, 96, 60][i % 6]}%"></i>`).join("");
  const wk6row = `<span id="r2a">${iso(c.wk6)}<i id="qm">${esc(c.qm)}</i></span><span id="r2b"> · ${esc(c.r2b)}</span>`;
  const jt = (n) => `<div class="jt" id="jt${n}">
            ${person("pm")}
            <div class="di"><i class="ln"></i><i class="ln"></i><i class="ln"></i><b class="dt">${TICK}</b></div>
            <div class="pan">
              <div class="pp"><span class="pc">${esc(c.pA)}</span><div class="pb">${lines(6, "la")}</div></div>
              <div class="pp"><span class="pc">${esc(c.pB)}</span><div class="pb">${lines(6, "lb")}<u class="am"></u></div></div>
            </div>
            <div class="ed">${esc(c.edits)}</div>
          </div>`;
  const br = (h) => h.replace(" · ", "<br>"); // final tiles: the separator becomes the line break
  const farrow = (id) => `<div class="far" id="${id}"><i class="al"></i><i class="ah"></i></div>`;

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #8a909b; --gg: #7f9a90; --edge: #4a505b;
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
      .w, .hw2 { display: inline-block; opacity: 0; }
      .hw { display: inline-block; }
      .m-a { color: var(--warn); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head .ln1 { display: block; } .head .ln2 { display: block; color: var(--warn); }
      #h1 { opacity: 1; }
      #h9 { text-align: center; color: var(--c); font-size: ${rtl ? 96 : 100}px; line-height: ${rtl ? 1.3 : 1.14}; white-space: nowrap; }
      .abs { position: absolute; opacity: 0; }
      i, b, u, em { font-style: normal; text-decoration: none; }
      /* a person: a circle over a rounded bar */
      .pg { display: inline-flex; flex-direction: column; align-items: center; gap: 8px; color: var(--good); }
      .pg i { display: block; background: currentColor; }
      .pg i:first-child { width: 90px; height: 90px; border-radius: 50%; }
      .pg i:last-child { width: 170px; height: 90px; border-radius: 80px 80px 18px 18px; }
      .pg.sm { gap: 3px; color: var(--warn); } .pg.sm i:first-child { width: 22px; height: 22px; } .pg.sm i:last-child { width: 42px; height: 24px; border-radius: 20px 20px 6px 6px; }
      .ln { display: block; height: 14px; border-radius: 7px; background: var(--edge); }
      /* 1-2 - Faisal's dashboard card */
      #card { position: absolute; left: 72px; right: 72px; top: ${CARD_TOP}px; padding: 34px 44px 38px; border-radius: 30px; background: var(--panel); border: 2px solid #3a3f48; transform-origin: 50% 0; }
      .ccap { font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #fig { font-family: "Inter", sans-serif; font-size: 250px; line-height: 1.22; margin: 0 0 -10px; font-weight: 800; letter-spacing: -0.04em; color: var(--good); direction: ltr; text-align: ${S}; }
      .csub { font-size: ${rtl ? 40 : 38}px; line-height: 1.4; font-weight: 600; }
      .trk { position: relative; margin-top: 34px; height: 60px; border-radius: 16px; background: #262a32; }
      #bar0 { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 85%; border-radius: 16px; background: var(--good); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #mk { position: absolute; ${E}: 44px; bottom: 114px; padding: ${rtl ? "0 18px 4px" : "4px 18px"}; border-radius: 14px; border: 3px solid var(--warn); background: #2a2416; color: var(--warn); font-size: ${rtl ? 34 : 32}px; line-height: 1.35; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; opacity: 0; }
      #mk::after { content: ""; position: absolute; ${E}: 46px; top: 100%; border-left: 10px solid transparent; border-right: 10px solid transparent; border-top: 13px solid var(--warn); }
      #bub { left: 72px; right: 72px; top: 928px; padding: ${rtl ? "14px 34px 26px" : "20px 34px 30px"}; border-radius: 26px; background: var(--panel); border: 2px solid #3a3f48; border-inline-start: 10px solid var(--c); }
      .snd { font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .ql { font-size: ${rtl ? 54 : 44}px; line-height: ${rtl ? 1.45 : 1.3}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; margin-top: ${rtl ? 2 : 10}px; opacity: 0; }
      /* 3 - two measures on one track */
      #rows { left: 72px; right: 72px; top: ${ROWS_TOP}px; padding: 40px 44px 50px; border-radius: 30px; background: var(--panel); border: 2px solid #3a3f48; transform-origin: 50% 0; }
      .rw + .rw { margin-top: 56px; }
      .lab { font-size: ${rtl ? 44 : 42}px; line-height: 1.4; font-weight: 600; white-space: nowrap; }
      #r2a { display: inline-block; } #qm { display: inline-block; overflow: hidden; vertical-align: bottom; } #r2b { opacity: 0; }
      .trk2 { position: relative; margin-top: 14px; height: 150px; border-radius: 20px; background: #23272e; }
      .rb { position: absolute; ${S}: 0; top: 0; bottom: 0; border-radius: 20px; display: flex; align-items: center; justify-content: flex-end; }
      #rb1 { width: 85%; background: var(--gg); }
      #rb1 b { padding: 0 26px; font-family: "Inter", sans-serif; font-size: 96px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; color: #131519; direction: ltr; }
      #gh { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 85%; border-radius: 20px; border: 4px dashed #5a606b; display: block; }
      #rb2 { width: 85%; background: var(--good); }
      #v2 { position: absolute; ${S}: calc(33.333% + 28px); top: 0; bottom: 0; display: flex; align-items: center; font-size: ${rtl ? 68 : 64}px; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; opacity: 0; }
      /* 4-7 - the compact strip under the headline */
      #strip { left: 72px; right: 72px; top: ${STRIP_TOP}px; padding: ${rtl ? "8px 22px 12px" : "12px 22px"}; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); display: grid; grid-template-columns: max-content 1fr max-content; gap: ${rtl ? 2 : 6}px 18px; align-items: center; font-size: 30px; line-height: 1.3; font-weight: 600; }
      .st2 { position: relative; height: 16px; border-radius: 8px; background: #262a32; }
      .st2 i { position: absolute; ${S}: 0; top: 0; bottom: 0; border-radius: 8px; display: block; }
      .sv { font-weight: ${rtl ? 600 : 800}; }
      /* 4 - the seniors' card */
      #sen { left: 72px; right: 72px; top: ${SEN_TOP}px; height: 620px; padding: 0 40px; border-radius: 28px; background: #15171c; border: 3px solid var(--edge); display: flex; align-items: center; gap: 24px; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .dcol { display: flex; flex-direction: column; gap: 12px; }
      #d1 { width: 440px; } #d2 { width: 262px; align-items: center; }
      .dcap { font-size: ${rtl ? 38 : 36}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .doc { border-radius: 18px; border: 3px solid var(--edge); background: var(--panel); padding: 40px 32px; display: flex; flex-direction: column; gap: 36px; }
      #doc1 { min-height: 400px; } #doc2 { width: 220px; background: transparent; border-color: var(--grey); padding: 34px 26px; gap: 30px; opacity: 0; }
      #flag { align-self: flex-start; margin: -22px 0 -14px; padding: ${rtl ? "0 16px 4px" : "4px 16px"}; border-radius: 12px; border: 3px solid var(--bad); background: #24161a; color: var(--bad); font-size: ${rtl ? 32 : 31}px; line-height: 1.35; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; opacity: 0; }
      #back { font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; text-align: center; text-wrap: balance; width: 290px; opacity: 0; }
      #sarr { flex: 1; display: flex; align-items: center; transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; }
      .al { flex: 1; height: 0; border-top: 5px solid var(--grey); display: block; }
      .ah { width: 0; height: 0; border-block: 11px solid transparent; border-inline-start: 16px solid var(--grey); display: block; }
      /* 5-7 - the parked document, the chip, the two juniors */
      #park { ${S}: 72px; top: 588px; width: 54px; height: 68px; border-radius: 9px; border: 3px solid var(--grey); background: var(--panel); padding: 13px 9px; display: flex; flex-direction: column; gap: 8px; }
      #park i { display: block; height: 5px; border-radius: 3px; background: var(--grey); } #park i:nth-child(2) { width: 70%; }
      #chipW { position: absolute; left: 72px; right: 72px; top: 590px; display: grid; justify-items: center; }
      .cp { grid-area: 1 / 1; padding: ${rtl ? "2px 28px 8px" : "7px 28px"}; border-radius: 999px; font-size: ${rtl ? 40 : 38}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; opacity: 0; }
      #chG { border: 3px solid var(--good); background: #17231f; color: var(--good); } #chA { border: 3px solid var(--warn); background: #2a2416; color: var(--warn); }
      #tiles { position: absolute; left: 72px; right: 72px; top: ${TILES_TOP}px; height: ${TILES_H}px; display: flex; justify-content: center; gap: 28px; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      .jt { position: relative; width: 410px; height: ${TILES_H}px; border-radius: 28px; border: 4px solid var(--good); background-color: rgba(108,196,160,0.08); opacity: 0; }
      .pm { position: absolute; left: 50%; margin-left: -85px; top: 84px; transform-origin: 50% 0; }
      .di { position: absolute; left: 50%; margin-left: -58px; top: 340px; width: 116px; height: 146px; border-radius: 14px; border: 5px solid var(--good); padding: 26px 18px; display: flex; flex-direction: column; gap: 16px; }
      .di .ln { background: rgba(108,196,160,0.45); height: 10px; } .di .ln:nth-child(2) { width: 70%; }
      .dt { position: absolute; ${E}: -24px; bottom: -22px; width: 62px; height: 62px; border-radius: 50%; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 40px; font-weight: 800; opacity: 0; }
      .pan { position: absolute; left: 22px; right: 22px; top: 156px; display: flex; justify-content: space-between; opacity: 0; }
      .pp { width: 176px; display: flex; flex-direction: column; gap: 8px; }
      .pc { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--ink); white-space: nowrap; }
      .pb { position: relative; border-radius: 12px; border: 3px solid var(--edge); background: #15171c; padding: 24px 18px; display: flex; flex-direction: column; gap: 20px; }
      .pb .ln { background: #7b818c; }
      .am { position: absolute; ${E}: 22px; bottom: 24px; width: 22px; height: 14px; border-radius: 7px; background: var(--warn); display: block; opacity: 0; }
      .ed { position: absolute; left: 0; right: 0; top: 480px; text-align: center; font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 600; white-space: nowrap; opacity: 0; }
      #nonuse { ${S}: 72px; width: 262px; top: 1034px; text-align: center; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 600; color: var(--grey); white-space: nowrap; }
      #chev { ${S}: 356px; top: 926px; width: 60px; height: 60px; border: 0 solid var(--ink); border-width: ${rtl ? "9px 9px 0 0" : "0 0 9px 9px"}; border-radius: 4px; transform: rotate(45deg); }
      #ring { ${E}: 72px; top: 784px; width: 580px; height: 353px; border-radius: 26px; border: 6px solid var(--warn); }
      /* 8 - the fork */
      #froot { left: 72px; right: 72px; top: 440px; display: flex; justify-content: center; }
      #froot span { padding: ${rtl ? "6px 32px 12px" : "12px 32px"}; border-radius: 999px; border: 3px solid var(--edge); background: var(--panel); font-size: ${rtl ? 42 : 40}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      .fl { position: absolute; background: #5a606b; border-radius: 3px; opacity: 0; display: block; }
      #stem { left: 538px; top: 520px; width: 5px; height: 64px; transform-origin: 50% 0; }
      #hb1 { ${S}: 274px; top: 580px; width: 268px; height: 5px; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      #hb2 { ${E}: 274px; top: 580px; width: 268px; height: 5px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #dr1 { ${S}: 274px; top: 580px; width: 5px; height: 82px; transform-origin: 50% 0; }
      #dr2 { ${E}: 274px; top: 580px; width: 5px; height: 82px; transform-origin: 50% 0; }
      .bx { top: 660px; width: 408px; height: 300px; padding: 20px; border-radius: 28px; background: #15171c; display: flex; align-items: center; justify-content: center; text-align: center; font-size: ${rtl ? 60 : 58}px; line-height: ${rtl ? 1.35 : 1.16}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      #bx1 { ${S}: 72px; border: 5px solid var(--good); } #bx2 { ${E}: 72px; border: 5px solid var(--warn); }
      #fq { left: 480px; width: 120px; top: 738px; text-align: center; font-family: ${font}; font-size: 120px; line-height: 1.2; font-weight: 800; color: var(--ink); }
      #lens { ${S}: 191px; top: 724px; width: 170px; height: 170px; border-radius: 50%; border: 10px solid var(--c); background: rgba(var(--c-rgb), 0.12); }
      #lens::after { content: ""; position: absolute; left: 136px; top: 138px; width: 14px; height: 66px; border-radius: 7px; background: var(--c); transform: rotate(-45deg); transform-origin: 50% 0; }
      #stampW { position: absolute; left: 72px; right: 72px; top: 1042px; display: flex; justify-content: center; }
      #stamp { padding: ${rtl ? "10px 50px 24px" : "22px 50px 26px"}; border-radius: 22px; background: var(--c); color: #131519; font-size: ${rtl ? 70 : 66}px; line-height: 1.2; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; transform: rotate(-3deg); opacity: 0; }
      /* 9-10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 346 : 334}px; bottom: 90px; display: flex; flex-direction: column; justify-content: space-between; align-items: stretch; }
      #final > * { opacity: 0; }
      #final > #f1 { opacity: 1; display: flex; align-items: stretch; }
      .ft { flex: 1; min-width: 0; padding: ${rtl ? "10px 18px 18px" : "14px 18px 18px"}; border-radius: 20px; background-color: #15171c; border: 3px solid var(--edge); display: flex; flex-direction: column; gap: 4px; opacity: 0; }
      .ft .big { height: 114px; display: flex; align-items: center; gap: 14px; font-family: "Inter", sans-serif; font-size: 98px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; }
      .ft .big.wd { font-family: ${font}; font-size: ${rtl ? 56 : 48}px; line-height: 1.12; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .ft .cap { flex: 1; font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 600; }
      .ft .tb { position: relative; height: 12px; border-radius: 6px; background: #262a32; margin-top: 8px; }
      .ft .tb i { position: absolute; ${S}: 0; top: 0; bottom: 0; border-radius: 6px; display: block; }
      #ft1 { border-color: var(--gg); } #ft1 .big { color: var(--gg); direction: ltr; justify-content: ${rtl ? "flex-end" : "flex-start"}; }
      #ft2 { border-color: var(--grey); }
      #ft3 { border-color: var(--warn); background-color: rgba(242,184,75,0.1); } #ft3 .big { color: var(--warn); }
      .far { flex: none; width: 44px; align-self: center; display: flex; align-items: center; padding: 0 5px; opacity: 0; }
      .far .al { border-top-width: 4px; } .far .ah { border-block-width: 8px; border-inline-start-width: 12px; }
      #f2 { padding: ${rtl ? "12px 28px 20px" : "18px 28px 22px"}; border-radius: 20px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); }
      #f2 .l1 { font-size: ${rtl ? 40 : 39}px; line-height: ${rtl ? 1.5 : 1.32}; font-weight: 600; text-wrap: balance; }
      #f2 em { color: var(--c); }
      #f2 .l2 { margin-top: ${rtl ? 0 : 6}px; font-size: ${rtl ? 48 : 46}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; }
      #f3 { padding: ${rtl ? "8px 24px 14px" : "14px 24px"}; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); text-align: center; font-size: ${rtl ? 45 : 43}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; text-wrap: balance; }
      #f3 b { color: var(--warn); font-weight: ${rtl ? 600 : 800}; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 6px; }
      .chip { padding: ${rtl ? "3px 24px 5px" : "5px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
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

        <h2 class="head" id="h1"><span class="ln1">${wds(c.h1a, "hw")}</span><span class="ln2">${wds(c.h1b, "hw2")}</span></h2>
        ${heads}

        <div id="card">
          <div class="ccap">${esc(c.cap)}</div>
          <div id="fig">${esc(c.fig)}</div>
          <div class="csub">${iso(c.sub)}</div>
          <div class="trk"><i id="bar0"></i></div>
          <span id="mk">${iso(c.wk6)}${esc(c.qm)}</span>
        </div>
        <div class="abs" id="bub"><div class="snd">${esc(c.sender)}</div><div class="ql" id="q1">${esc(c.q1)}</div><div class="ql" id="q2">${esc(c.q2)}</div></div>

        <div class="abs" id="rows">
          <div class="rw"><div class="lab">${iso(c.r1)}</div><div class="trk2"><i class="rb" id="rb1"><b>${esc(c.fig)}</b></i></div></div>
          <div class="rw"><div class="lab">${wk6row}</div><div class="trk2"><i id="gh"></i><i class="rb" id="rb2"></i><span id="v2">${esc(c.third)}</span></div></div>
        </div>

        <div class="abs" id="strip">
          <span>${iso(c.r1)}</span><span class="st2"><i style="width:85%;background:var(--gg)"></i></span><span class="sv"><bdi dir="ltr">${esc(c.fig)}</bdi></span>
          <span>${iso(c.wk6)} · ${esc(c.r2b)}</span><span class="st2"><i style="width:85%;border:2px dashed #5a606b"></i><i style="width:33.333%;background:var(--grey)"></i></span><span class="sv">${esc(c.third)}</span>
        </div>

        <div class="abs" id="sen">
          <div class="dcol" id="d1"><div class="dcap" id="dcap">${esc(c.docCap)}</div><div class="doc" id="doc1"><i class="ln dl"></i><i class="ln dl" style="width:86%"></i><i class="ln" id="l3" style="width:94%"></i><span id="flag">${esc(c.flag)}</span><i class="ln dl" style="width:70%"></i><i class="ln dl" style="width:90%"></i></div></div>
          <div id="sarr"><i class="al"></i><i class="ah"></i></div>
          <div class="dcol" id="d2"><div class="doc" id="doc2"><i class="ln" style="width:60%"></i><i class="ln"></i><i class="ln" style="width:84%"></i><i class="ln" style="width:92%"></i><i class="ln" style="width:50%"></i></div><div id="back">${esc(c.back)}</div></div>
        </div>

        <div class="abs" id="park"><i></i><i></i><i></i></div>
        <div id="chipW"><span class="cp" id="chG">${esc(c.chipG)}</span><span class="cp" id="chA">${esc(c.chipA)}</span></div>
        <div class="abs" id="ring"></div>
        <div id="tiles">
          ${jt(1)}
          ${jt(2)}
        </div>
        <div class="abs" id="nonuse">${esc(c.nonuse)}</div>
        <div class="abs" id="chev"></div>

        <div class="abs" id="froot"><span>${esc(c.edits)}</span></div>
        <i class="fl" id="stem"></i><i class="fl" id="hb1"></i><i class="fl" id="hb2"></i><i class="fl" id="dr1"></i><i class="fl" id="dr2"></i>
        <div class="abs bx" id="bx1">${esc(c.bx1)}</div>
        <div class="abs bx" id="bx2">${esc(c.bx2)}</div>
        <div class="abs" id="fq">${esc(c.qm)}</div>
        <div class="abs" id="lens"></div>
        <div id="stampW"><div id="stamp">${esc(c.stamp)}</div></div>

        <div id="final">
          <div id="f1">
            <div class="ft" id="ft1"><div class="big">${esc(c.fig)}</div><div class="cap">${br(iso(c.t1))}</div><div class="tb"><i style="width:85%;background:var(--gg)"></i></div></div>
            ${farrow("fa1")}
            <div class="ft" id="ft2"><div class="big wd">${esc(c.third)}</div><div class="cap">${br(iso(c.t2))}</div><div class="tb" style="background:transparent"><i style="width:100%;border:2px dashed #5a606b"></i><i style="width:33.333%;background:var(--grey)"></i></div></div>
            ${farrow("fa2")}
            <div class="ft" id="ft3"><div class="big"><bdi dir="ltr">2</bdi>${person("sm")}${person("sm")}</div><div class="cap">${esc(c.t3)}</div></div>
          </div>
          <div id="f2"><div class="l1">${terms(c.rem1)}</div><div class="l2">${esc(c.rem2)}</div></div>
          <div id="f3"><b>${esc(c.askL)}</b> ${esc(c.ask)}</div>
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
      const GOOD = "#6cc4a0", GG = "#7f9a90", GREY = "#8a909b", WARN = "#f2b84b", BAD = "#ff6b5e", INK = "#ece9e3", EDGE = "#4a505b";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const draw = (sel, t, prop = "scaleY", dur = 0.3) => tl.fromTo(sel, { opacity: 1, [prop]: 0 }, { opacity: 1, [prop]: 1, duration: dur, ease: inn, immediateRender: false }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the card and "85% logged in." are there at frame 0; the amber sentence follows at once
      tl.fromTo("#bar0", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power2.out" }, 0);
      tl.fromTo("#h1 .hw2", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.1 }, 0.2);
      tl.fromTo("#mk", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 1.6);
      tl.to("#mk", { scale: 1.14, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut" }, 2.1);
      // 2 - Khalid's question; the green number does not answer it
      tl.to("#card", { y: -130, scale: 0.85, duration: 0.5, ease: "power2.inOut" }, 4.0);
      tl.fromTo("#bub", { opacity: 0, x: DIR * 420 }, { opacity: 1, x: 0, duration: 0.45, ease: inn }, 4.1);
      tl.fromTo("#q1", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 4.8);
      tl.fromTo("#q2", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 6.2);
      tl.to("#fig", { color: GG, duration: 0.6, ease: "sine.inOut" }, 8.0);
      tl.to("#bar0", { backgroundColor: GG, duration: 0.6, ease: "sine.inOut" }, 8.0);
      hide(["#bub", "#h1", "#card"], 9.7, 0.28);
      // 3 - two measures on one track: week 1 logins, week 6 weekly use
      show("#rows", 10.05, { y: 40 }, 0.4);
      tl.fromTo("#r2a", { x: DIR * 610, y: -30, color: WARN }, { x: 0, y: 0, color: INK, duration: 0.6, ease: "power2.inOut" }, 10.2);
      tl.to("#qm", { opacity: 0, width: 0, duration: 0.25 }, 10.6);
      tl.fromTo("#r2b", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 10.8);
      tl.to("#rb2", { width: "33.333%", backgroundColor: GREY, duration: 1.4, ease: "power2.inOut" }, 11.0);
      tl.fromTo("#v2", { opacity: 0, x: DIR * 30 }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 12.4);
      // 4 - the seniors: one bad draft, then back to their templates
      tl.to("#rows", { scale: 0.5, y: ${STRIP_TOP - ROWS_TOP}, opacity: 0, duration: 0.35, ease: "power2.inOut" }, 14.8);
      show("#strip", 15.1, { y: 20 }, 0.3);
      show("#sen", 15.3, { y: 60 }, 0.4);
      tl.to("#l3", { backgroundColor: BAD, duration: 0.25 }, 16.4);
      tl.fromTo("#flag", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 16.5);
      tl.fromTo("#sarr", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 17.6);
      tl.to([".dl", "#dcap"], { opacity: 0.4, duration: 0.4 }, 17.6);
      tl.fromTo("#doc2", { opacity: 0, x: DIR * 30 }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 17.9);
      tl.fromTo("#back", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 18.2);
      // 5 - the two juniors: all green, and held so it reads as good news
      tl.to("#sen", { scale: 0.08, opacity: 0, duration: 0.35, ease: "power2.in" }, 19.7);
      show("#park", 20.05, { scale: 0.4 }, 0.3);
      tl.to("#park", { opacity: 0.35, duration: 0.3 }, 20.6); // parked quietly until the sting gives it a name
      tl.fromTo(".jt", { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.45, ease: inn, stagger: 0.25 }, 20.2);
      [20.9, 21.45].forEach((t) => tl.fromTo(".dt", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t));
      tl.fromTo(".dt", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(3)", immediateRender: false }, 21.95);
      tl.fromTo("#chG", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.5, ease: "bounce.out" }, 21.2);
      // 6 - the drafts cross over almost unchanged; green turns amber
      hide(".di", 24.0, 0.2);
      tl.to(".pm", { scale: 0.5, y: -58, duration: 0.4, ease: "power2.inOut" }, 24.05);
      tl.to(".jt", { width: 454, duration: 0.4, ease: "power2.inOut" }, 24.05);
      tl.set(".lb", { x: -DIR * ${PAN_DX} }, 0);
      tl.fromTo(".pan", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 24.3);
      for (let i = 0; i < 6; i++) {
        const sel = (cls) => ".pb ." + cls + ":nth-child(" + (i + 1) + ")";
        tl.to(sel("lb"), { x: 0, duration: 0.4, ease: "power2.inOut" }, 24.6 + i * 0.2);
        tl.to(sel("la"), { opacity: 0.35, duration: 0.2 }, 24.6 + i * 0.2);
      }
      tl.fromTo(".am", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 26.0);
      tl.fromTo(".ed", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 26.2);
      tl.to(".jt", { borderColor: WARN, backgroundColor: "rgba(242,184,75,0.1)", duration: 0.8, ease: "sine.inOut" }, 26.8);
      tl.to(".pm", { color: WARN, duration: 0.8, ease: "sine.inOut" }, 26.8);
      tl.to("#chG", { scaleY: 0, opacity: 0, duration: 0.25, ease: "power2.in" }, 26.8);
      tl.fromTo("#chA", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: "back.out(2)" }, 27.05);
      // 7 - the sting: this worries the credit risk team more than non-use
      hide([".pc", ".ed"], 28.75, 0.2);
      tl.to("#tiles", { scale: 0.62, duration: 0.5, ease: "power2.inOut" }, 29.1);
      tl.to("#chipW", { x: DIR * 178, y: 116, duration: 0.5, ease: "power2.inOut" }, 29.1);
      tl.to("#park", { x: DIR * 104, y: 312, scale: 2.3, opacity: 1, duration: 0.5, ease: "power2.inOut" }, 29.2);
      show("#nonuse", 29.7, { y: 14 }, 0.3);
      tl.fromTo("#chev", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 30.0);
      tl.fromTo("#ring", { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.16, duration: 0.8, ease: "power2.out", immediateRender: false }, 30.4);
      // 8 - the fork: excellent quality, or no review at all? Sample and check.
      hide(["#tiles", "#park", "#nonuse", "#chev", "#chA", "#strip"], 32.7, 0.26);
      show("#froot", 33.1, { y: 300, scale: 0.7 }, 0.45);
      draw("#stem", 33.5);
      draw("#hb1", 33.6, "scaleX");
      draw("#dr1", 33.75);
      show("#bx1", 33.8, { y: 30 }, 0.35);
      draw("#hb2", 34.4, "scaleX");
      draw("#dr2", 34.55);
      show("#bx2", 34.6, { y: 30 }, 0.35);
      show("#fq", 35, { scale: 0.4 }, 0.25);
      [-1, 1, -1, 1, 0].forEach((s, i) => tl.to("#fq", { x: DIR * s * 22, rotation: DIR * s * 12, duration: 0.18, ease: "sine.inOut" }, 35.25 + i * 0.2));
      tl.fromTo("#lens", { opacity: 0, x: 0 }, { opacity: 1, x: 0, duration: 0.18 }, 36.2);
      tl.to("#lens", { x: DIR * 528, duration: 0.5, ease: "sine.inOut" }, 36.4);
      tl.to("#lens", { x: DIR * 264, duration: 0.3, ease: "sine.inOut" }, 36.9); // rests over the question mark, on neither branch
      tl.fromTo("#stamp", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 36.6);
      hide("#lens", 37.2, 0.2);
      // 9 - build the final frame: the whole lesson, built by 41.5 s, then still
      hide(["#froot", ".fl", "#bx1", "#bx2", "#fq", "#stamp"], 38.9, 0.28);
      ["#ft1", "#ft2", "#ft3"].forEach((s, i) => {
        show(s, 39.6 + i * 0.3, { x: -DIR * 30 }, 0.3);
        if (i) tl.fromTo("#fa" + i, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 39.6 + i * 0.3 - 0.1);
      });
      show("#f2", 40.5, { y: 16 }, 0.3);
      show("#f3", 40.9, { y: 16 }, 0.3);
      show("#f4", 41.2, { y: 16 }, 0.3);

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
  const row2 = `${c.wk6} · ${c.r2b}: ${c.third}`;
  const extra = {
    h3: (t) => `${t}\n${c.r1}: ${c.fig}\n${row2}`,
    h4: (t) => `${t}\n${c.docCap}: ${c.flag} ${arrow} ${c.back}`,
    h5: (t) => `${t}\n${c.chipG}`,
    h6: (t) => `${t}\n${c.pA} ${arrow} ${c.pB} · ${c.edits}\n${c.chipA}`,
    h7: (t) => `${t}\n${c.nonuse}`,
    h8: (t) => `${t}\n${c.bx1} · ${c.bx2}\n${c.stamp}`,
  };
  const cues = [
    [0.1, 3.9, `${c.h1a} ${c.h1b}\n${c.cap}: ${c.fig} · ${c.sub}\n${c.wk6}${c.qm}`],
    [4.05, 9.7, `${c.sender}\n${c.q1}\n${c.q2}`],
  ];
  for (const [k, a, b] of HEADS) {
    if (k === "h9") {
      cues.push([a + 0.05, 42.4, `${c.h9}\n${c.fig} · ${c.t1} ${arrow} ${c.third} · ${c.t2} ${arrow} 2 · ${c.t3}`]);
      cues.push([42.5, D - 0.2, `${c.rem1} ${c.rem2}\n${c.askL} ${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it; Latin and numeric runs sit in a left-to-right isolate.
  const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.% \/_-]*[A-Za-z0-9%])?/g;
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the hook, the green 85% card and the amber "Week 6?" marker.
export const coverAt = 3.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4, 10, 15, 20, 24, 29, 33.0, 38.9, 42.5, 48];
