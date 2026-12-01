// Lesson video: Software Testing 3.3, "The name on the receipt is wrong."
// Copy and numbers live in videos/lessons/testing-3.3.json.
//
// The demo is itself bidirectional text, so nothing here relies on the browser's ordering:
// every name is drawn as separate token boxes at fixed physical positions (the same in English
// and Arabic), and each Arabic segment is one box with its own dir="rtl".
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 49.5, STILL = 43; // nothing moves after STILL
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h1", 0, 4.2], ["h2", 6.3, 9], ["h3", 9.1, 13.2], ["h4", 13.3, 16.8], ["h5a", 16.9, 21.14], ["h5b", 21.1, 23.6],
  ["h6", 23.7, 28], ["h7", 28.1, 32.8], ["h8", 32.9, 37.2], ["h9", 37.3, 41], ["h10", 41, null],
];
// Headlines that build part by part: the time each part lands.
const PHRASES = { h4: [13.35, 13.95], h5a: [16.95, 18.5], h9: [37.35, 38.15] };
const TICK = "✓", CROSS = "✗";
const RED = "#ff6b5e", GOOD = "#6cc4a0", GREY = "#8b919b";

// The receipt group (card + pill), in px on the frame.
const RCX = 72, RCY = 480, RCW = 936, RSCALE = 0.7;
// The mechanism panel: the sentence row's slot starts at X0; token widths and the two layouts.
const X0 = 240, ROW = 900, FLOAT = -284, SHIFT = -130;
const TW = { n7: 70, sp: 44, S: 126, T: 186 }, GAP = 8;
// fixed (and waiting) order: 7, space, Seas, Trading; broken order: Seas, Trading, space, 7
const FIX = { n7: 0, sp: TW.n7 + GAP, S: TW.n7 + TW.sp + 2 * GAP, T: TW.n7 + TW.sp + TW.S + 3 * GAP };
const BRK = { S: 0, T: TW.S + GAP, sp: TW.S + TW.T + 2 * GAP, n7: TW.S + TW.T + TW.sp + 3 * GAP };
const SLOTW = FIX.T + TW.T; // 450
const AXIS = 928;           // the x-axis line, on the frame

// Whole words (never letters). marks: phrases that take the accent colour.
function hw(s, cls, marks = []) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.split(/\s+/), acc = t.map(() => false);
  for (const phrase of marks) {
    const a = phrase.split(/\s+/).filter(Boolean);
    for (let i = 0; a.length && i + a.length <= t.length; i++) {
      if (a.every((w, j) => strip(t[i + j]) === w)) { a.forEach((_, j) => { acc[i + j] = true; }); break; }
    }
  }
  return t.map((w, i) => {
    const num = /\d/.test(w);
    return `<span class="${cls}${num ? " num" : ""}${acc[i] ? " acc" : ""}">${num ? isoNum(esc(w)) : esc(w)}</span>`;
  }).join(" ");
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const [N7, NS, NT] = v.name;
  const tk = (t, extra = "") => `<span class="nt${t === N7 ? " n7" : ""}${extra}">${esc(t)}</span>`;
  // A name as three boxes in a fixed left-to-right row: the browser cannot reorder it.
  const wrongRow = `${tk(NS)}${tk(NT)}${tk(N7)}`, rightRow = `${tk(N7)}${tk(NS)}${tk(NT)}`;
  const heads = HEADS.map(([k]) => {
    let inner;
    if (k === "h4") inner = c[k].map((p, i) => `<span class="ln"><span class="w p${i} gtk">${TICK}</span> ${words(p, `w p${i}`)}</span>`).join("");
    else if (k === "h9") inner = c[k].map((p, i) => `<span class="ln">${words(p, `w p${i}${i ? " acc" : ""}`)}</span>`).join("");
    else if (Array.isArray(c[k])) inner = c[k].map((p, i) => words(p, `w p${i}`)).join(" ");
    else inner = hw(c[k], "w", k === "h10" ? c.h10accent : []);
    return `<h2 class="head" id="${k}">${inner}</h2>`;
  }).join("\n        ");
  const disc = (ok, extra = "") => `<i class="disc ${ok ? "ok" : "no"}${extra}">${ok ? TICK : CROSS}</i>`;
  const row = (id, r, ok, sub) => `<div class="srow${ok ? "" : " bad"}" id="${id}"><div class="rt"><span><span class="rl">${esc(r[0])}</span> <span class="sep">·</span> <b>${iso(r[1])}</b></span>${sub ? `<small>${esc(sub)}</small>` : ""}</div>${disc(ok)}</div>`;

  // The link from the 7 she paid (in the pill) up to the 7 on the receipt, in receipt-group px.
  const p7 = rtl ? 102 : 474, link = { x: p7, y: 516, dx: 538 - p7, dy: 284 - 516 };
  const linkLen = Math.hypot(link.dx, link.dy).toFixed(1), linkRot = (Math.atan2(link.dy, link.dx) * 180 / Math.PI).toFixed(2);
  // Where the scaled receipt sits in beats 2-3, and the connector that points at its 7.
  const rcX = rtl ? W - 72 - RCW * RSCALE - RCX : 0, rcY = 320;
  const connX = RCX + rcX + 538 * RSCALE;
  const TERMY = 988;
  const FT = rtl ? 352 : 340; // top of the final frame's content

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
        --good: ${GOOD}; --bad: ${RED}; --warn: #f2b84b;
        width: 100%; height: 100%; position: relative; overflow: hidden;
        font-family: ${font}; color: var(--ink);
      }
      #stage { position: absolute; inset: 0; }
      .bg-grid { position: absolute; inset: -60px; background-image: radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px); background-size: 44px 44px; }
      .bg-glow { position: absolute; width: 1200px; height: 1200px; ${rtl ? "left: -520px" : "left: 420px"}; top: -560px; border-radius: 50%; background: radial-gradient(circle, rgba(var(--c-rgb), 0.16) 0%, rgba(var(--c-rgb), 0) 62%); }
      .brand { position: absolute; ${S}: 72px; top: 56px; display: flex; align-items: center; gap: 14px; font-family: "JetBrains Mono", monospace; font-size: 24px; letter-spacing: 0.12em; color: var(--muted); direction: ltr; }
      .brand-dot { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; }
      .tag { position: absolute; ${S}: 72px; top: 98px; padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; font-weight: 600; line-height: ${rtl ? 1.2 : "normal"}; color: var(--muted); }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num, .acc { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 226px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head .ln { display: block; }
      #h4 { font-size: ${rtl ? 56 : 58}px; text-wrap: nowrap; }
      #h4 .gtk { color: ${GREY}; font-family: "Inter", sans-serif; font-weight: 800; margin-inline-end: 6px; }
      #h5a { font-size: ${rtl ? 54 : 58}px; }
      #h10 { text-align: center; top: 180px; font-size: ${rtl ? 54 : 60}px; }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .arb { font-family: "Plex Arabic", sans-serif; }
      .disc { width: 58px; height: 58px; flex: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 36px; line-height: 1; color: #131519; background: var(--good); }
      .disc.no { background: var(--bad); }
      .disc.sm { width: 46px; height: 46px; font-size: 30px; }
      /* name tokens: separate boxes in a fixed left-to-right row */
      .ntoks { display: flex; flex-direction: row; direction: ltr; }
      .nt { display: flex; align-items: center; justify-content: center; flex: none; border-radius: 16px; border: 3px solid #4a505b; background: #20242b; font-family: "Inter", sans-serif; font-weight: 600; white-space: nowrap; direction: ltr; color: var(--ink); }
      .nt.n7 { color: var(--c); border-color: var(--c); background: rgba(var(--c-rgb), 0.12); font-weight: 800; }
      /* 1 - the hook: Hessa's receipt and what she paid */
      #rc { position: absolute; left: ${RCX}px; top: ${RCY}px; width: ${RCW}px; height: 630px; transform-origin: 0 0; }
      #card { position: absolute; left: 0; top: 0; width: ${RCW}px; height: 380px; border-radius: 28px 28px 0 0; background: var(--panel); border: 3px solid #3a3f49; border-bottom: 5px dashed #5a606b; }
      .capchip { position: absolute; ${S}: 34px; top: -28px; padding: 6px 20px; border-radius: 14px; background: #131519; border: 2px solid #3a3f49; font-size: ${rtl ? 36 : 35}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .bar { position: absolute; height: 14px; border-radius: 7px; background: #2b2f37; display: block; }
      #rName { position: absolute; left: 40px; top: 130px; gap: 14px; transform-origin: 50% 50%; }
      #rName .nt { height: 120px; font-size: 56px; border-color: var(--bad); background: rgba(255,107,94,0.12); }
      #rName .nt:nth-child(1) { width: 170px; } #rName .nt:nth-child(2) { width: 250px; } #rName .nt:nth-child(3) { width: 100px; }
      #uline { position: absolute; left: 40px; top: 264px; width: 548px; height: 7px; border-radius: 4px; background: var(--bad); display: block; transform-origin: 100% 50%; }
      #fLabel { position: absolute; left: 628px; top: 130px; width: 268px; height: 120px; border-radius: 16px; border: 3px solid #4a505b; background: #15171c; display: flex; align-items: center; justify-content: center; font-size: 50px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #fGloss { position: absolute; left: 628px; top: 262px; width: 268px; text-align: center; font-size: 30px; line-height: 1.3; color: ${GREY}; }
      #link { position: absolute; left: ${link.x}px; top: ${link.y - 2}px; width: ${linkLen}px; height: 5px; transform-origin: 0 50%; transform: rotate(${linkRot}deg); background-image: radial-gradient(circle, ${GREY} 2.4px, transparent 2.6px); background-size: 14px 5px; clip-path: inset(-2px 100% -2px 0); }
      #pill { position: absolute; left: 38px; top: 500px; width: 860px; height: 130px; border-radius: 65px; border: 3px solid #4a505b; background: #15171c; }
      #pLabel { position: absolute; ${S}: 38px; top: 0; height: 124px; display: flex; align-items: center; font-size: ${rtl ? 44 : 44}px; font-weight: 600; white-space: nowrap; }
      #pName { position: absolute; ${E}: 24px; top: 18px; gap: 10px; }
      #pName .nt { height: 88px; font-size: 46px; }
      #pName .nt:nth-child(1) { width: 80px; } #pName .nt:nth-child(2) { width: 140px; } #pName .nt:nth-child(3) { width: 200px; }
      /* 2-3 - the two green rows, the timer, the third row */
      #rows { position: absolute; inset: 0; z-index: 2; }
      .srow { position: absolute; left: 72px; right: 72px; display: flex; align-items: center; gap: 16px; padding: 0 26px; border-radius: 22px; background: #17201e; border: 3px solid rgba(108,196,160,0.6); font-size: ${rtl ? 37 : 38}px; line-height: 1.3; font-weight: 600; opacity: 0; transform-origin: ${E === "right" ? "100%" : "0"} 0; }
      .srow.bad { background: #24161a; border-color: var(--bad); }
      .srow .rt { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; white-space: nowrap; }
      .srow .rl { color: var(--muted); } .srow .sep { color: #5a606b; }
      .srow b { font-weight: 800; color: var(--good); } .srow.bad b { color: var(--bad); }
      .srow small { font-size: 30px; font-weight: 400; color: var(--muted); }
      #row1 { top: 410px; height: 90px; } #row2 { top: 512px; height: 120px; } #row3 { top: 644px; height: 90px; }
      #conn { left: ${connX - 2}px; top: 632px; width: 4px; height: 112px; background: #5a606b; border-radius: 2px; transform-origin: 50% 0; }
      #qm { left: ${connX - 28}px; top: 740px; width: 56px; height: 56px; border-radius: 50%; background: #131519; border: 3px solid ${GREY}; color: ${GREY}; font-family: "Inter", sans-serif; font-weight: 800; font-size: 34px; z-index: 3; }
      #qm b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; line-height: 1; }
      #qmX { opacity: 0; }
      #timer { ${E}: 76px; top: 822px; width: 220px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
      #ring { position: relative; width: 210px; height: 210px; }
      #ringFill { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(var(--c) 0%, #2b2f37 0); -webkit-mask: radial-gradient(circle, transparent 88px, #000 89px); mask: radial-gradient(circle, transparent 88px, #000 89px); display: block;${rtl ? " transform: scaleX(-1);" : ""} }
      #ringIn { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
      #tnum { font-size: 96px; line-height: 1; font-weight: 500; color: var(--c); }
      #ringIn span { font-size: 30px; line-height: 1.2; font-weight: 600; color: var(--muted); }
      #tlabel { font-size: ${rtl ? 32 : 30}px; line-height: 1.25; font-weight: 600; text-align: center; white-space: nowrap; }
      #strip { position: absolute; ${E}: 72px; top: 100px; display: flex; gap: 10px; }
      #strip .disc { opacity: 0; }
      /* 4 - the one technical term */
      #term { ${S}: 72px; top: 162px; padding: 4px 20px; border-radius: 999px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.1); color: var(--c); font-size: ${rtl ? 32 : 30}px; line-height: 1.34; font-weight: 600; white-space: nowrap; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #bidi { ${E}: 96px; top: ${162 + TERMY + 20}px; width: 250px; height: 6px; background: #5a606b; border-radius: 3px; }
      #bidi i { position: absolute; top: -13px; border: 16px solid transparent; display: block; opacity: 0.35; }
      #ahL { left: -30px; border-left: 0 !important; border-right: 24px solid var(--c) !important; }
      #ahR { right: -30px; border-right: 0 !important; border-left: 24px solid var(--c) !important; }
      /* 5-8 - the mechanism: one sentence, three tokens, a space */
      #mech { position: absolute; inset: 0; opacity: 0; direction: ltr; }
      #panel { left: 48px; top: 484px; width: 984px; height: 640px; border-radius: 28px; background: #171a1f; border: 3px solid #3a3f49; }
      #G { position: absolute; inset: 0; }
      .ab { top: ${ROW}px; height: 80px; border-radius: 16px; border: 3px solid #4a505b; background: #15171c; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 600; white-space: nowrap; }
      #abL { left: 90px; width: 140px; } #abR { left: ${X0 + SLOTW + 10}px; width: 290px; }
      #slot { left: ${X0}px; top: ${ROW}px; width: ${SLOTW}px; height: 80px; border-radius: 16px; border: 3px dashed #5a606b; }
      #gloss { left: 90px; width: 900px; top: ${ROW + 98}px; text-align: center; font-size: 32px; line-height: 1.3; color: ${GREY}; }
      .aarr { top: ${ROW - 30}px; height: 5px; background: var(--muted); border-radius: 3px; transform-origin: 100% 50%; }
      .aarr::before { content: ""; position: absolute; left: -4px; top: -9.5px; border: 12px solid transparent; border-left: 0; border-right: 18px solid var(--muted); }
      #aaL { left: 96px; width: 128px; } #aaR { left: ${X0 + SLOTW + 16}px; width: 278px; }
      .tok { position: absolute; left: ${X0}px; top: ${ROW}px; height: 80px; opacity: 0; font-size: 44px; }
      #t7 { width: ${TW.n7}px; z-index: 3; } #tsp { width: ${TW.sp}px; z-index: 2; } #tS { width: ${TW.S}px; } #tT { width: ${TW.T}px; }
      #tsp { border: 3px dashed ${GREY}; background: repeating-linear-gradient(45deg, #2b2f37 0 5px, #171a1f 5px 10px); color: ${GREY}; }
      #sarr { position: relative; width: 22px; height: 4px; background: currentColor; display: block; border-radius: 2px; }
      #sarr::after { content: ""; position: absolute; right: -7px; top: -6px; border: 8px solid transparent; border-right: 0; border-left: 11px solid currentColor; }
      #spLbl { position: absolute; left: 50%; top: 88px; width: 200px; margin-left: -100px; text-align: center; font-size: ${rtl ? 32 : 30}px; line-height: 1.2; font-weight: 600; color: var(--bad); opacity: 0;${rtl ? ` font-family: "Plex Arabic", sans-serif;` : ""} }
      .tarr { position: absolute; left: 4px; top: -30px; height: 5px; background: var(--c); border-radius: 3px; display: block; opacity: 0; transform-origin: 0 50%; }
      .tarr::after { content: ""; position: absolute; right: -4px; top: -9.5px; border: 12px solid transparent; border-right: 0; border-left: 18px solid var(--c); }
      #ta7 { width: ${TW.n7 - 14}px; } #taS { width: ${TW.S + TW.T + GAP - 14}px; background: var(--ink); } #taS::after { border-left-color: var(--ink); }
      .gh { top: ${ROW}px; width: ${TW.n7}px; height: 80px; border-radius: 16px; border: 3px dashed var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; align-items: center; justify-content: center; font-size: 44px; font-weight: 800; color: var(--c); }
      #ghL { left: ${X0}px; } #ghR { left: ${X0 + BRK.n7}px; }
      #brk { left: ${X0}px; top: ${ROW - 74}px; width: ${SLOTW}px; height: 18px; border: 4px solid var(--bad); border-bottom: 0; border-radius: 8px 8px 0 0; }
      .blbl { left: ${X0 - 60}px; width: ${SLOTW + 120}px; top: ${ROW - 138}px; display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 42px; line-height: 1.3; white-space: nowrap; }
      #brkLbl { color: var(--bad); } #okLbl { color: var(--good); }
      #iso { left: ${X0 - 7}px; top: ${ROW - 9}px; width: ${SLOTW + 14}px; height: 98px; border-radius: 20px; border: 4px solid var(--c); }
      #chipsRow { position: absolute; left: ${X0 + 156}px; top: ${ROW + 66}px; display: flex; gap: 8px; direction: ltr; }
      .cchip { padding: 2px 14px; border-radius: 12px; border: 2px solid var(--c); background: #131519; color: var(--c); font-size: 30px; line-height: 1.36; font-weight: 600; white-space: nowrap; opacity: 0; }
      #axis { left: 110px; top: ${AXIS - 2}px; width: 850px; height: 4px; background: var(--muted); border-radius: 2px; }
      #axis::after { content: ""; position: absolute; right: -6px; top: -8px; border: 10px solid transparent; border-right: 0; border-left: 16px solid var(--muted); }
      #axisX { left: 976px; top: ${AXIS - 24}px; font-size: 34px; line-height: 1.2; color: var(--muted); }
      .mk { position: absolute; left: ${X0}px; top: ${ROW + SHIFT + 86}px; width: 0; height: ${AXIS - (ROW + SHIFT + 86)}px; opacity: 0; }
      .mline { position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--ink); display: block; transform-origin: 50% 0; }
      .mdot { position: absolute; left: -7px; bottom: -9px; width: 17px; height: 17px; border-radius: 50%; background: var(--ink); display: block; opacity: 0; }
      .mname { position: absolute; left: 1px; top: 100%; margin-top: 16px; transform: translateX(-50%); font-size: 34px; line-height: 1.2; white-space: nowrap; opacity: 0; }
      #m7 .mname { color: var(--c); }
      #outCap { ${S}: 114px; top: 996px; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #outCard { left: 110px; top: 1044px; width: 860px; height: 172px; border-radius: 20px; background: #0d0f12; border: 3px solid #3a3f49; direction: ltr; }
      .ol { position: absolute; left: 34px; right: 34px; height: 60px; display: flex; align-items: center; gap: 16px; font-size: 44px; line-height: 1; white-space: nowrap; opacity: 0; }
      #out1 { top: 22px; color: #7faf9a; } #out2 { top: 88px; color: var(--bad); }
      #out2ok { top: 88px; color: var(--good); font-weight: 600;${rtl ? ` direction: rtl; justify-content: flex-end; font-family: "Plex Arabic", sans-serif;` : ` font-family: "Inter", sans-serif;`} }
      /* 9 - the sting */
      #stampWrap { position: absolute; ${E}: 96px; top: 846px; }
      #stamp { padding: 10px 28px 12px; border: 6px double var(--warn); border-radius: 16px; color: var(--warn); background: #241d12; font-size: ${rtl ? 42 : 42}px; line-height: 1.25; white-space: nowrap; font-weight: 800; transform: rotate(-5deg); opacity: 0; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${FT}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 40 : 36}px; }
      #final > * { opacity: 0; }
      #f1 { display: flex; flex-direction: ${rtl ? "row-reverse" : "row"}; align-items: center; justify-content: center; gap: 10px; direction: ltr; padding-top: 22px; }
      .fp { position: relative; display: flex; gap: 8px; padding: 12px; border-radius: 22px; border: 3px solid var(--bad); background: rgba(255,107,94,0.08); direction: ltr; }
      .fp.good { border-color: var(--good); background: rgba(108,196,160,0.08); }
      .fp .nt { height: 66px; padding: 0 10px; font-size: 36px; border-radius: 12px; }
      .fp .strike { position: absolute; left: 6px; right: 6px; top: 50%; height: 4px; margin-top: -2px; background: var(--bad); border-radius: 2px; display: block; }
      .fp .bdic { position: absolute; ${E}: 14px; top: -27px; padding: 0 12px; border-radius: 10px; border: 2px solid var(--good); background: #131519; color: var(--good); font-size: 30px; line-height: 1.36; }
      .farr { font-family: "Inter", sans-serif; font-size: 44px; font-weight: 800; color: var(--muted); width: 50px; text-align: center; }
      #f2 { align-self: stretch; display: flex; justify-content: center; gap: 12px; }
      #f2 span { padding: 10px 18px; border-radius: 16px; border: 3px solid rgba(108,196,160,0.7); background: rgba(108,196,160,0.08); color: var(--good); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #f2 span.c3 { border-color: var(--c); background: rgba(var(--c-rgb), 0.08); color: var(--c); }
      .remedyP { align-self: stretch; padding: 16px 18px 18px; border-radius: 20px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; flex-direction: column; align-items: center; gap: 12px; }
      .remedyP b { font-size: ${rtl ? 36 : 36}px; line-height: 1.25; font-weight: 800; }
      .remedyP em { font-style: normal; font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; }
      .rchips { display: flex; justify-content: center; align-items: center; gap: 12px; }
      .rchips span { padding: 7px 20px; border-radius: 999px; border: 2px solid var(--c); background: #15171c; font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .rchips span.mono { border-radius: 12px; color: var(--c); font-size: 30px; }
      .rchips i { font-style: normal; font-size: 32px; font-weight: 800; color: var(--muted); }
      .ask { align-self: stretch; text-align: center; color: var(--c); font-size: ${rtl ? 52 : 50}px; line-height: ${rtl ? 1.38 : 1.18}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 8 : 10}px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: 1.3; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div id="strip">${disc(true, " sm")}${disc(true, " sm")}${disc(false, " sm")}</div>
        <div class="abs" id="term">${esc(c.term)}</div>

        ${heads}

        <div id="rc" dir="ltr">
          <div id="card">
            <div class="capchip" id="rcCap" dir="${dir}">${esc(c.cap)}</div>
            <i class="bar" style="left:40px;top:62px;width:210px"></i><i class="bar" style="left:628px;top:62px;width:268px"></i>
            <div class="ntoks" id="rName">${wrongRow}</div>
            <i id="uline"></i>
            <div id="fLabel" class="arb" lang="ar" dir="rtl">${esc(v.field)}</div>
            ${c.gloss ? `<div id="fGloss">${esc(c.gloss)}</div>` : ""}
            <i class="bar" style="left:40px;top:322px;width:150px"></i><i class="bar" style="left:716px;top:322px;width:180px"></i>
          </div>
          <i id="link"></i>
          <div id="pill">
            <span id="pLabel" dir="${dir}">${esc(c.paid)}</span>
            <div class="ntoks" id="pName">${rightRow}</div>
          </div>
        </div>

        <div id="rows">
          ${row("row1", c.row1, true)}
          ${row("row2", c.row2, true, c.row2sub)}
          ${row("row3", c.row3, false)}
        </div>
        <div class="abs" id="conn"></div>
        <div class="abs" id="qm"><b id="qmQ">${esc(c.ghost)}</b><b id="qmX">${CROSS}</b></div>
        <div class="abs" id="timer">
          <div id="ring"><i id="ringFill"></i><div id="ringIn"><bdi dir="ltr" class="mono" id="tnum">0</bdi><span>${esc(c.timerUnit)}</span></div></div>
          <div id="tlabel">${esc(c.timerLabel)}</div>
        </div>
        <div class="abs" id="bidi"><i id="ahL"></i><i id="ahR"></i></div>
        <div id="stampWrap"><div id="stamp">${esc(c.stamp)}</div></div>

        <div id="mech" dir="ltr">
          <div class="abs" id="panel"><div class="capchip" dir="${dir}">${esc(c.panelCap)}</div></div>
          <div id="G">
            <div class="abs ab arb" id="abL" lang="ar" dir="rtl">${esc(v.sentence[1])}</div>
            <div class="abs" id="slot"></div>
            <div class="abs ab arb" id="abR" lang="ar" dir="rtl">${esc(v.sentence[0])}</div>
            ${c.sentGloss ? `<div class="abs" id="gloss">${esc(c.sentGloss)}</div>` : ""}
            <div class="abs aarr" id="aaR"></div><div class="abs aarr" id="aaL"></div>
            <div class="abs gh" id="ghL"><span class="gq">${esc(c.ghost)}</span></div>
            <div class="abs gh" id="ghR"><span class="gq">${esc(c.ghost)}</span></div>
            <div class="abs" id="brk"></div>
            <div class="abs blbl mono" id="brkLbl">${esc(`${NS} ${NT} ${N7}`)}</div>
            <div class="abs blbl mono" id="okLbl">${esc(`${N7} ${NS} ${NT}`)}</div>
            <div class="abs" id="iso"></div>
            <span class="nt tok" id="tS">${esc(NS)}<i class="tarr" id="taS"></i></span>
            <span class="nt tok" id="tT">${esc(NT)}</span>
            <span class="nt tok" id="tsp"><i id="sarr"></i><span id="spLbl" data-layout-allow-overflow dir="${dir}">${esc(c.space)}</span></span>
            <span class="nt n7 tok" id="t7">${esc(N7)}<i class="tarr" id="ta7"></i></span>
            <div id="chipsRow"><span class="cchip mono" id="codeChip">${esc(v.code)}</span><span class="cchip${rtl ? " arb" : ""}" id="cntChip" dir="${dir}">${iso(c.count)}</span></div>
          </div>
          <div class="abs" id="axis"></div>
          <div class="abs mono" id="axisX">x</div>
          <div class="mk" id="mS"><i class="mline"></i><i class="mdot"></i><span class="mname mono">${esc(NS)}</span></div>
          <div class="mk" id="m7"><i class="mline"></i><i class="mdot"></i><span class="mname mono">${esc(N7)}</span></div>
          <div class="abs" id="outCap" dir="${dir}">${esc(c.outCap)}</div>
          <div class="abs" id="outCard">
            <div class="ol mono" id="out1">${esc(v.out[0])}</div>
            <div class="ol mono" id="out2">${esc(v.out[1])}</div>
            <div class="ol" id="out2ok"><span>${esc(c.pass)}</span>${disc(true, " sm")}</div>
          </div>
        </div>

        <div id="final">
          <div id="f1">
            <div class="fp">${wrongRow}<i class="strike" data-layout-allow-occlusion></i></div>${disc(false, " sm")}
            <span class="farr">${rtl ? "←" : "→"}</span>
            <div class="fp good">${rightRow}<span class="bdic mono">${esc(v.code)}</span></div>${disc(true, " sm")}
          </div>
          <div id="f2"><span>${iso(c.n1)}</span><span>${iso(c.n2)}</span><span class="c3">${iso(c.n3)}</span></div>
          <div class="remedyP" id="f3"><b>${esc(c.remedy)}</b><div class="rchips"><span>${esc(c.r1)}</span><span>${esc(c.r2)}</span><span>${esc(c.r3)}</span><i>+</i><span class="mono">${esc(v.code)}</span></div><em>${esc(c.remedy2)}</em></div>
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
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)}, PHRASES = ${JSON.stringify(PHRASES)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // Background and rail come to rest with the final frame: nothing moves after STILL.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        const st = k === "h1" ? 0.04 : 0.06, du = k === "h1" ? 0.2 : 0.28;
        if (PHRASES[k]) PHRASES[k].forEach((t, i) => tl.fromTo("#" + k + " .p" + i, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: du, ease: inn, stagger: st }, t));
        else tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: du, ease: inn, stagger: st }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // Starting places.
      gsap.set(".tok", { y: ${FLOAT} });
      gsap.set("#tsp", { x: ${FIX.sp} }); gsap.set("#tS", { x: ${FIX.S} }); gsap.set("#tT", { x: ${FIX.T} });
      gsap.set("#m7", { x: ${BRK.n7} });
      gsap.set("#mech", { transformOrigin: "50% 1240px" });
      gsap.set("#term", { y: ${TERMY} });

      // 1 - the hook: the receipt, the red name and what she paid are there from frame 0.
      tl.fromTo("#uline", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: inn }, 0.4);
      tl.to("#link", { clipPath: "inset(-2px 0% -2px 0)", duration: 0.6, ease: "power1.inOut" }, 1.4);
      tl.to("#rName", { scale: 1.04, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2.6);
      // 2 - pull back: two green rows above the receipt, and neither points at the name
      hide("#link", 4.2, 0.2);
      ${c.gloss ? `hide("#fGloss", 4.2, 0.2);` : ""}
      tl.to("#rc", { x: ${rcX}, y: ${rcY}, scale: ${RSCALE}, duration: 0.5, ease: "power2.inOut" }, 4.2);
      [["#row1", 4.5], ["#row2", 5.1]].forEach(([r, t]) => {
        tl.fromTo(r, { opacity: 0, x: ${-sgn * 140} }, { opacity: 1, x: 0, duration: 0.4, ease: inn }, t);
        tl.fromTo(r + " .disc", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, t + 0.3);
      });
      tl.fromTo("#conn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.45, ease: "power2.inOut" }, 7.6);
      show("#qm", 8.0, { scale: 0.3 }, 0.3);
      // 3 - a person, looking: ten minutes, and a third row that is red
      show("#timer", 9.3, { scale: 0.8 }, 0.3);
      const tnum = document.getElementById("tnum"), ringFill = document.getElementById("ringFill"), tv = { v: 0 };
      tl.to(tv, { v: 10, duration: 1.2, ease: "none", onUpdate: () => {
        tnum.textContent = String(Math.round(tv.v));
        ringFill.style.background = "conic-gradient(${v.color} " + (tv.v * 10).toFixed(1) + "%, #2b2f37 0)";
      } }, 9.4);
      tl.fromTo("#row3", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.25, ease: out }, 10.8);
      tl.fromTo("#row3 .disc", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 11.0);
      tl.fromTo("#row3", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 11.05);
      tl.to("#rName", { scale: 1.06, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 11.3);
      tl.set("#qmQ", { opacity: 0 }, 11.3);
      tl.set("#qmX", { opacity: 1 }, 11.3);
      tl.to("#qm", { backgroundColor: "${RED}", borderColor: "${RED}", color: "#131519", scale: 1.15, duration: 0.2, ease: "back.out(3)" }, 11.3);
      tl.to(".srow", { y: -30, scale: 0.9, opacity: 0, duration: 0.2, ease: out }, 12.7);
      hide(["#conn", "#qm", "#timer"], 12.8, 0.25);
      tl.fromTo("#strip .disc", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(3)", stagger: 0.04 }, 12.92);
      // 4 - the surprise: nothing was wrong with the words or the rules
      tl.to("#rc", { x: 0, y: 0, scale: 1, duration: 0.5, ease: "power2.inOut" }, 13.2);
      ${c.gloss ? `tl.to("#fGloss", { opacity: 1, duration: 0.25 }, 13.7);` : ""}
      tl.fromTo("#term", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 15.0);
      show("#bidi", 15.1, { scaleX: 0.3 }, 0.3);
      tl.to("#ahR", { opacity: 1, duration: 0.2, yoyo: true, repeat: 1 }, 15.4);
      tl.to("#ahL", { opacity: 1, duration: 0.2, yoyo: true, repeat: 1 }, 15.8);
      tl.to("#ahR", { opacity: 1, duration: 0.18 }, 16.15);
      hide(["#term", "#bidi"], 16.33, 0.15);
      hide("#rc", 16.5, 0.25);
      tl.set("#term", { y: 0 }, 16.52);
      tl.to("#term", { opacity: 1, duration: 0.2, ease: inn }, 16.56);
      // 5 - the stage: the test sentence, a slot, and the name waiting above it
      tl.set("#mech", { opacity: 1 }, 16.8);
      show("#panel", 16.8, { y: 20 }, 0.35);
      show(["#abR", "#slot", "#abL"], 17.0, { y: 12 }, 0.3);
      tl.fromTo(".tok", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: inn, stagger: 0.04 }, 17.05);
      ${c.sentGloss ? `show("#gloss", 17.2, { y: 0 }, 0.3);` : ""}
      tl.fromTo("#aaR", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.45, ease: "power2.inOut" }, 17.3);
      tl.fromTo("#aaL", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "power2.inOut" }, 17.7);
      tl.fromTo(".tarr", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power2.inOut", stagger: 0.15 }, 18.6);
      // "Where will the 7 land?": two ghosts blink in turn, the 7 hesitates
      tl.fromTo("#ghL", { opacity: 0 }, { opacity: 1, duration: 0.25, yoyo: true, repeat: 3, repeatDelay: 0.25, ease: "sine.inOut" }, 21.3);
      tl.fromTo("#ghR", { opacity: 0 }, { opacity: 1, duration: 0.25, yoyo: true, repeat: 3, repeatDelay: 0.25, ease: "sine.inOut" }, 21.55);
      tl.to("#t7", { y: ${FLOAT - 14}, duration: 0.2, ease: "power2.out" }, 21.4);
      tl.to("#t7", { rotation: 7, duration: 0.3, ease: "sine.inOut" }, 21.6);
      tl.to("#t7", { rotation: -7, duration: 0.48, ease: "sine.inOut" }, 21.91);
      tl.to("#t7", { rotation: 0, duration: 0.3, ease: "sine.inOut" }, 22.4);
      tl.to("#t7", { y: ${FLOAT}, duration: 0.2, ease: "power2.in" }, 22.7);
      hide(".gq", 23.3, 0.12);
      tl.to(["#ghL", "#ghR"], { opacity: 0.75, duration: 0.15 }, 23.42);
      // 6 - the landing, as a browser orders it: the space takes the Arabic direction
      ${c.sentGloss ? `hide("#gloss", 23.6, 0.2);` : ""}
      tl.to("#tsp", { borderColor: "${RED}", duration: 0.25 }, 23.7);
      tl.to("#sarr", { rotation: 180, color: "${RED}", duration: 0.4, ease: "back.out(2)" }, 23.7);
      show("#spLbl", 23.9, { y: -8 }, 0.25);
      tl.to("#t7", { y: -150, duration: 0.15, ease: "power2.in" }, 24.2);
      tl.to("#t7", { x: ${BRK.n7}, y: 0, duration: 0.32, ease: "back.out(1.3)" }, 24.35);
      hide("#ghR", 24.3, 0.12);
      tl.to("#tsp", { y: -150, duration: 0.15, ease: "power2.in" }, 24.62);
      tl.to("#tsp", { x: ${BRK.sp}, y: 0, duration: 0.32, ease: "back.out(1.3)" }, 24.77);
      hide("#ghL", 24.9, 0.12);
      tl.to("#tS", { x: ${BRK.S}, y: 0, duration: 0.4, ease: "back.out(1.2)" }, 25.0);
      tl.to("#tT", { x: ${BRK.T}, y: 0, duration: 0.4, ease: "back.out(1.2)" }, 25.0);
      hide("#slot", 25.1, 0.2);
      tl.to("#t7", { boxShadow: "0 0 0 5px ${RED}", borderColor: "${RED}", duration: 0.2 }, 25.4);
      tl.fromTo("#brk", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: "power2.inOut" }, 25.5);
      show("#brkLbl", 25.8, { y: 10 }, 0.3);
      hide("#term", 27.72, 0.25);
      // 7 - the proof as a measurement: which side of Seas is the 7 on?
      tl.to("#G", { y: ${SHIFT}, duration: 0.35, ease: "power2.inOut" }, 28.0);
      tl.to("#panel", { height: 756, duration: 0.35, ease: "power2.inOut" }, 28.0);
      hide("#spLbl", 28.0, 0.2);
      show("#axis", 28.4, { y: 0 }, 0.3);
      show("#axisX", 28.5, { y: 0 }, 0.3);
      tl.set(".mk", { opacity: 1 }, 28.5);
      tl.fromTo(".mline", { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: "power2.in", stagger: 0.2 }, 28.5);
      tl.to([".mdot", ".mname"], { opacity: 1, duration: 0.25, ease: inn }, 29.05);
      show("#outCap", 29.6, { y: 10 }, 0.3);
      show("#outCard", 29.6, { y: 40 }, 0.35);
      show("#out1", 29.8, { y: 0 }, 0.25);
      show("#out2", 30.5, { y: 0 }, 0.2);
      tl.fromTo("#outCard", { x: 0 }, { x: 8, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 30.6);
      tl.to(["#m7 .mline", "#m7 .mdot"], { backgroundColor: "${RED}", duration: 0.2 }, 30.6);
      tl.to("#outCard", { borderColor: "${RED}", duration: 0.2 }, 30.6);
      // 8 - the fix on the same picture: one tag isolates the name
      hide(".tarr", 32.85, 0.2);
      show("#iso", 33.1, { scale: 0.92 }, 0.4);
      show("#codeChip", 33.3, { y: 8 }, 0.25);
      hide("#brkLbl", 33.45, 0.2);
      hide("#brk", 33.45, 0.2);
      tl.to("#t7", { boxShadow: "0 0 0 0px ${RED}", borderColor: "${v.color}", duration: 0.2 }, 33.55);
      hide(".mname", 33.6, 0.15);
      hide("#out2", 33.6, 0.2);
      tl.to("#outCard", { borderColor: "#3a3f49", duration: 0.2 }, 33.6);
      tl.to("#t7", { y: -190, duration: 0.15, ease: "power2.out" }, 33.8);
      tl.to("#tsp", { y: -96, duration: 0.15, ease: "power2.out" }, 33.85);
      tl.to("#t7", { x: 0, duration: 0.4, ease: "power2.inOut" }, 33.95);
      tl.to("#tsp", { x: ${FIX.sp}, duration: 0.35, ease: "power2.inOut" }, 34.0);
      tl.to("#tS", { x: ${FIX.S}, duration: 0.4, ease: "power2.inOut" }, 33.95);
      tl.to("#tT", { x: ${FIX.T}, duration: 0.4, ease: "power2.inOut" }, 33.95);
      tl.to("#t7", { y: 0, duration: 0.2, ease: "power2.in" }, 34.35);
      tl.to("#tsp", { y: 0, duration: 0.15, ease: "power2.in" }, 34.38);
      tl.to("#m7", { x: 0, duration: 0.4, ease: "power2.inOut" }, 33.95);
      tl.to("#mS", { x: ${FIX.S}, duration: 0.4, ease: "power2.inOut" }, 33.95);
      tl.to(["#m7 .mline", "#m7 .mdot"], { backgroundColor: "${v.color}", duration: 0.2 }, 34.4);
      tl.to("#sarr", { rotation: 0, color: "${GREY}", duration: 0.35, ease: "back.out(2)" }, 34.5);
      tl.to("#tsp", { borderColor: "${GREY}", duration: 0.25 }, 34.5);
      tl.to(".mname", { opacity: 1, duration: 0.2 }, 34.55);
      tl.set("#brk", { borderColor: "${GOOD}" }, 34.5);
      tl.fromTo("#brk", { scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "power2.inOut", immediateRender: false }, 34.6);
      show("#okLbl", 34.8, { y: 10 }, 0.3);
      show("#cntChip", 34.65, { y: 8 }, 0.25);
      tl.to("#outCard", { borderColor: "${GOOD}", duration: 0.25 }, 34.55);
      show("#out2ok", 34.6, { y: 0 }, 0.25);
      tl.fromTo("#out2ok .disc", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 34.75);
      // 9 - the sting: the two green rows come back, and the scan row is stamped
      tl.to("#mech", { scale: 0.6, opacity: 0, duration: 0.4, ease: "power2.inOut" }, 37.2);
      hide("#strip .disc", 37.25, 0.2);
      tl.set("#rows", { y: 220 }, 37.25);
      tl.fromTo(["#row1", "#row2"], { opacity: 0, y: -40, x: 0, scale: 1 }, { opacity: 1, y: 0, x: 0, scale: 1, duration: 0.4, ease: inn, stagger: 0.1, immediateRender: false }, 37.4);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 38.3);
      hide(["#row1", "#row2", "#stamp"], 40.7, 0.25);
      // 10 - the final frame: the whole lesson on one screen, then still
      show("#f1", 41.5, { y: 16 }, 0.25);
      show("#f2", 41.9, { y: 16 }, 0.25);
      show("#f3", 42.2, { y: 16 }, 0.25);
      show("#f4", 42.5, { y: 16 }, 0.25);
      show("#f5", 42.75, { y: 16 }, 0.25);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], ar = lang === "ar";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  // Arabic captions are right-to-left lines: each name and the tag sit in a left-to-right isolate
  // (U+2066 … U+2069) so the digit cannot split from the name, and a line that would otherwise open
  // with Latin text starts with a right-to-left mark (U+200F) so the player lays it out right to left.
  const li = (s) => (ar ? `\u2066${s}\u2069` : s), rl = (s) => (ar ? `\u200F${s}` : s);
  const [N7, NS, NT] = v.name, good = li(`${N7} ${NS} ${NT}`), bad = li(`${NS} ${NT} ${N7}`), code = li(v.code);
  const one = (x) => (Array.isArray(x) ? x.join(" ") : x);
  const r = (x) => x.join(" · ");
  const extra = {
    h1: (t) => `${t}\n${c.cap}: ${bad}\n${c.paid} ${good}`,
    h2: (t) => `${r(c.row1)} ${TICK}\n${r(c.row2)} ${TICK} (${c.row2sub})\n${t}`,
    h3: (t) => `${t}\n10 ${c.timerUnit} · ${c.timerLabel}\n${r(c.row3)} ${CROSS}`,
    h4: (t) => `${t}\n${c.term}`,
    h5a: (t) => `${c.panelCap}: ${v.sentence[0]} … ${v.sentence[1]}${c.sentGloss ? ` (${c.sentGloss})` : ""}\n${t}`,
    h5b: (t) => t,
    h6: (t) => `${t}\n${bad}`,
    h7: (t) => `${t}\n${c.outCap}: ${v.out.join(" · ")}`,
    h8: (t) => `${rl(code)} · ${c.count}\n${t}\n${good} · ${c.pass} ${TICK}`,
    h9: (t) => `${t}\n${c.stamp}`,
  };
  const cues = [];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      cues.push([a + 0.05, STILL, `${c[k]}\n${rl(bad)} ${CROSS} ${ar ? "←" : "→"} ${good} ${TICK} ${code}`]);
      // The rule stays on screen to the end, so the last cue repeats it above the numbers, remedy and ask.
      cues.push([STILL + 0.1, D - 0.2, `${c[k]}\n${c.n1} · ${c.n2} · ${c.n3}\n${c.remedy} ${c.r1} · ${c.r2} · ${c.r3} + ${code} · ${c.remedy2}\n${c.ask}`]);
      continue;
    }
    const from = k === "h2" ? 4.5 : a + 0.05, to = k === "h5a" ? 20.9 : b - 0.1;
    cues.push([from, to, extra[k](one(c[k]))]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the hook over Hessa's receipt, with the red name and the pill showing what she paid.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.2, 9, 13.2, 16.8, 23.6, 28, 32.8, 37.2, 41, STILL, D];
