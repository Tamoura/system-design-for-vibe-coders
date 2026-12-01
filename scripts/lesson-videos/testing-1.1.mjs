// Lesson video: Software Testing 1.1, "Tested. Works." and the three checks.
// Copy and numbers live in videos/lessons/testing-1.1.json.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 49.4, STILL = 42.8; // nothing but the rail moves after STILL
// Headline beats: [key, start, end]. The final frame's rule sits inside #final.
const HEADS = [
  ["h3", 7.4, 11], ["h4", 11, 14], ["h5", 14, 18.2], ["h6", 18.2, 21.2], ["h7", 21.2, 25],
  ["h8", 25, 28.4], ["h9", 28.4, 32.2], ["h10", 32.2, 35.2], ["h11", 35.2, 40.8],
];
const TICK = "✓", CROSS = "✗";
// The three rows: tops, height, and how far a row slides down to make room under the one above.
const ROWS = [524, 660, 796], RH = 120, SHIFT = 230, SPREAD = 60;
// The travelling value token (px, measured from the start side).
const TW = 180, TH = 76;
const HOVER = [450, 432], D1 = [72, 752], D2 = [100, 800], D3 = [570, 978], SWT = [828, 424];
// The agent diagram.
const BT = 480, BH = 300, BW = 380;

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const o0 = rtl ? "100%" : "0"; // transform origin on the start side
  const EQW = rtl ? 126 : 146, VALW = 130;
  const VX = 72 + 3 + 24 + 60 + 18 + EQW + VALW / 2; // centre of row 3's value, from the start side
  const head = (k) => words(c[k], "w").replaceAll(`<bdi dir="ltr">${v.bad}</bdi>`, `<bdi dir="ltr" class="badn">${v.bad}</bdi>`);
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${head(k)}</h2>`).join("\n        ");
  const strip = (w) => w.replace(/[.,،؟?!:«»“”"]+/g, "");
  const qWords = c.question.split(/\s+/).map((w) => `<span class="qw${strip(w) === c.qRed ? " red" : ""}">${esc(w)}</span>`).join(" ");
  const nQ = c.question.split(/\s+/).length;
  const mono = (s) => `<bdi dir="ltr" class="mono">${esc(s)}</bdi>`;
  const lamp = (i) => `<i class="lamp" id="lamp${i}"><b class="q">?</b><b class="ok">${TICK}</b><b class="no">${CROSS}</b></i><span class="vd" id="vd${i}"><b class="vp">${esc(c.pass)}</b><b class="vf">${esc(c.fail)}</b></span>`;
  const rowText = [iso(c.row1), iso(c.row2), `<span class="eq">${esc(c.row3)}</span><bdi dir="ltr" class="val" id="val3">${esc(v.fee)}</bdi>`];
  const rows = ROWS.map((top, i) => `<div class="row" id="row${i + 1}" style="top:${top}px"><i class="bd">${i + 1}</i><span class="rt">${rowText[i]}</span>${lamp(i + 1)}</div>`).join("\n        ");
  const frow = (i, cls, text, tag, ok) => `<div class="fr ${cls}"><i class="bd">${i}</i><div class="fb"><div class="f1"><b>${text}</b><span class="fv"><i class="lamp ${ok ? "g" : "r"}">${ok ? TICK : CROSS}</i>${esc(ok ? c.pass : c.fail)}</span></div><div class="f2">${tag}</div></div></div>`;
  const asrt = v.assert.split(" ").map((w, i) => `<span class="cw" id="cw${i}">${esc(w)}</span>`).join(" ");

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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${o0} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .badn { color: var(--bad); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      b { font-weight: inherit; }
      /* corner chips, opposite the tag */
      .sc { position: absolute; ${E}: 72px; top: 56px; padding: 10px 20px; border-radius: 14px; font-size: ${rtl ? 31 : 30}px; font-weight: 800; opacity: 0; white-space: nowrap; }
      .sc i { font-style: normal; font-family: "Inter", sans-serif; }
      #chipNote { border: 3px solid var(--good); color: var(--good); background: #1f2a24; border-end-start-radius: 3px; }
      #chipBug { border: 3px solid var(--bad); color: var(--bad); background: #24161a; }
      /* 1 - Nada's note and the hook */
      #noteCap { left: 72px; right: 72px; top: 400px; text-align: center; font-size: ${rtl ? 40 : 38}px; font-weight: 600; color: var(--muted); }
      #note { left: 72px; right: 72px; top: 476px; height: 250px; border-radius: 44px; border-end-start-radius: 8px; background: #1f2a24; border: 4px solid var(--good); display: flex; align-items: center; justify-content: center; gap: 26px; font-size: ${rtl ? 84 : 92}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      #noteTick { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      #hook { left: 72px; right: 72px; top: 810px; text-align: center; font-size: ${rtl ? 80 : 88}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; color: var(--bad); text-wrap: balance; }
      /* 2 - Rashid's question */
      #asker { ${E}: 100px; top: 372px; font-size: ${rtl ? 40 : 38}px; font-weight: 600; color: var(--c); }
      #bubble { left: 72px; right: 72px; top: 446px; padding: ${rtl ? "44px 50px 54px" : "52px 50px 58px"}; border-radius: 44px; border-end-end-radius: 8px; background: rgba(var(--c-rgb), 0.07); border: 4px solid var(--c); font-size: ${rtl ? 96 : 84}px; line-height: ${rtl ? 1.45 : 1.16}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      .qw { display: inline-block; opacity: 0; }
      .qw.red { color: var(--bad); }
      /* 3 - the policy sum */
      #pol { position: absolute; left: 72px; right: 72px; top: 400px; height: 640px; border-radius: 26px; background: var(--panel); border: 3px solid var(--line); opacity: 0; }
      #pol > * { position: absolute; }
      #polCap { ${S}: 40px; top: 30px; font-size: ${rtl ? 40 : 38}px; font-weight: 600; color: var(--c); }
      #sum { left: 0; right: 0; top: 116px; text-align: center; font-size: 60px; line-height: 80px; white-space: nowrap; direction: ltr; }
      #sum span { opacity: 0; display: inline-block; }
      #rArrow { left: 50%; top: 232px; width: 8px; height: 96px; margin-left: -4px; background: var(--muted); border-radius: 4px; transform-origin: 50% 0; opacity: 0; }
      #rArrow::after { content: ""; position: absolute; left: -12px; bottom: -22px; border: 16px solid transparent; border-bottom: 0; border-top: 24px solid var(--muted); }
      #rLabel { ${S}: 50%; margin-${S}: ${rtl ? 30 : 44}px; top: ${rtl ? 232 : 256}px; font-size: 38px; line-height: 1.25; font-weight: 600; color: var(--muted); ${rtl ? "white-space: normal; width: 400px" : "white-space: nowrap"}; opacity: 0; }
      #rFee { left: 0; right: 0; top: 380px; text-align: center; font-family: "Inter", sans-serif; font-size: 200px; line-height: 1.1; font-weight: 800; letter-spacing: -0.03em; color: var(--c); direction: ltr; opacity: 0; }
      /* 4 - policy against code */
      .vbox { top: 420px; width: 456px; height: 400px; padding: 44px 20px 0; border-radius: 26px; background: var(--panel); border: 4px solid #4a505b; text-align: center; }
      .vbox small { display: block; font-size: ${rtl ? 46 : 44}px; font-weight: 600; color: var(--muted); }
      .vbox .bn { display: block; margin-top: 44px; font-family: "Inter", sans-serif; font-size: 136px; line-height: 1.2; font-weight: 800; letter-spacing: -0.03em; direction: ltr; }
      #bxP { ${S}: 72px; border-color: var(--c); } #bxP .bn { color: var(--c); }
      #bxC { ${E}: 72px; }
      .dg { display: inline-block; position: relative; }
      .dg b { display: inline-block; } #dgB { position: absolute; left: 0; top: 0; opacity: 0; }
      #diff { left: 72px; right: 72px; top: 890px; display: flex; justify-content: center; }
      #diff span { padding: 20px 44px; border-radius: 22px; border: 4px solid var(--bad); background: #24161a; color: var(--bad); font-size: ${rtl ? 72 : 76}px; font-weight: 800; white-space: nowrap; }
      /* 5-10 - the three checks */
      .row { position: absolute; left: 72px; right: 72px; height: ${RH}px; padding: 0 24px; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; display: flex; align-items: center; gap: 18px; opacity: 0; }
      .bd { width: 60px; height: 60px; flex: none; border-radius: 50%; background: #2b2f37; color: var(--ink); font-style: normal; font-family: "Inter", sans-serif; font-size: 34px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      .rt { flex: 1; font-size: ${rtl ? 42 : 40}px; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      .eq { display: inline-block; width: ${EQW}px; }
      .val { display: inline-block; width: ${VALW}px; text-align: center; font-family: "Inter", sans-serif; font-weight: 800; border-bottom: 5px solid rgba(0,0,0,0); line-height: 1.25; }
      .lamp { width: 60px; height: 60px; flex: none; border-radius: 50%; border: 3px solid #5a606b; background: #2b2f37; position: relative; display: block; font-style: normal; font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; }
      .lamp b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
      .lamp .q { color: var(--muted); } .lamp .ok, .lamp .no { color: #131519; opacity: 0; }
      .vd { position: relative; width: ${rtl ? 100 : 104}px; height: 50px; flex: none; font-size: ${rtl ? 38 : 36}px; font-weight: 800; }
      .vd b { position: absolute; inset: 0; display: flex; align-items: center; opacity: 0; }
      .vp { color: var(--good); } .vf { color: var(--bad); }
      #tok { position: absolute; ${S}: 0; top: 0; width: ${TW}px; height: ${TH}px; opacity: 0; }
      #tok b { position: absolute; inset: 0; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-family: "JetBrains Mono", monospace; font-size: 46px; direction: ltr; }
      #tokB { border: 3px solid var(--bad); background: #24161a; color: var(--bad); }
      #tokG { border: 3px solid var(--ink); background: var(--panel); color: var(--ink); opacity: 0; }
      .ud { border-bottom: 5px solid rgba(0,0,0,0); }
      #polChip { ${S}: ${VX - 150}px; top: 1180px; width: 300px; height: 62px; border-radius: 999px; border: 3px solid var(--c); background: #1a1d17; color: var(--c); font-size: ${rtl ? 33 : 32}px; font-weight: 800; display: flex; align-items: center; justify-content: center; white-space: nowrap; }
      /* 6 - check 1: the assert line and the empty "expected" */
      #codeLine { position: absolute; left: 72px; top: 664px; font-size: 32px; line-height: 60px; color: #c9cdd4; white-space: nowrap; text-align: left; }
      .cw { opacity: 0; display: inline-block; }
      #dash { ${S}: ${D1[0] + TW + 24}px; top: ${D1[1]}px; height: ${TH}px; padding: 0 28px; border-radius: 16px; border: 3px dashed #6a707b; display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      /* 7 - check 2: the number line */
      #nl { position: absolute; left: 72px; right: 72px; top: 880px; height: 130px; }
      #nl > * { position: absolute; opacity: 0; }
      #nlBase { inset-inline: 0; top: 18px; height: 4px; background: #5a606b; border-radius: 2px; transform-origin: ${o0} 50%; }
      #nlBand { inset-inline-start: 78px; width: 780px; top: 6px; height: 28px; background: rgba(108,196,160,0.22); border-inline: 5px solid var(--good); transform-origin: ${o0} 50%; }
      #nlDot { inset-inline-start: 107px; top: 9px; width: 22px; height: 22px; border-radius: 50%; background: var(--bad); }
      #nlRing { inset-inline-start: 92px; top: -6px; width: 52px; height: 52px; border-radius: 50%; border: 4px solid var(--bad); }
      #nl .nll { font-family: "JetBrains Mono", monospace; top: 40px; font-size: 34px; line-height: 44px; color: var(--ink); text-align: center; }
      #nlLo { inset-inline-start: 18px; width: 120px; } #nlHi { inset-inline-start: 788px; width: 140px; }
      #nlCap { inset-inline: 0; top: ${rtl ? 80 : 86}px; text-align: center; font-size: ${rtl ? 42 : 40}px; line-height: ${rtl ? 56 : 48}px; font-weight: 600; color: var(--ink); white-space: nowrap; }
      /* 8 - check 3: expected beside actual */
      .lb { top: 934px; width: ${TW}px; text-align: center; font-size: ${rtl ? 32 : 30}px; line-height: 40px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #lbE { ${S}: 330px; } #lbA { ${S}: ${D3[0]}px; }
      #exp { ${S}: 330px; top: ${D3[1]}px; width: ${TW}px; height: ${TH}px; border-radius: 16px; border: 3px solid var(--c); background: #1a1d17; color: var(--c); display: flex; align-items: center; justify-content: center; font-size: 46px; }
      #neq { ${S}: ${330 + TW}px; top: ${D3[1]}px; width: ${D3[0] - 330 - TW}px; height: ${TH}px; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 50px; font-weight: 800; color: var(--bad); }
      /* 9 - the switch */
      #sw { ${S}: 72px; top: ${SWT[1]}px; width: 700px; height: ${TH}px; border-radius: 999px; background: #0e1014; border: 3px solid #4a505b; display: flex; }
      #sw span { flex: 1; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 35 : 34}px; font-weight: 800; white-space: nowrap; position: relative; z-index: 1; color: var(--muted); }
      #knob { position: absolute; ${S}: 3px; top: 3px; width: 344px; height: ${TH - 12}px; border-radius: 999px; background: #3a1f1f; border: 3px solid var(--bad); display: block; }
      /* 10 - where "expected" comes from */
      .stub { width: 4px; margin-${S}: -2px; ${S}: ${VX}px; background: var(--c); transform-origin: 50% 0; }
      .circ { width: 30px; height: 30px; ${S}: ${VX - 15}px; border-radius: 50%; border: 3px dashed #7a808b; }
      #gloss { ${S}: 72px; top: 372px; font-size: 38px; font-weight: 600; color: var(--ink); padding: 4px 22px; border-radius: 999px; border: 2px solid var(--c); background: rgba(19,21,25,0.8); }
      /* 11 - the agent: code and test together */
      .abox { top: ${BT}px; width: ${BW}px; height: ${BH}px; border-radius: 26px; background: var(--panel); border: 4px solid #5a606b; }
      #aCode { ${S}: 72px; } #aTest { ${E}: 72px; }
      .abox .at { position: absolute; inset-inline: 0; top: 34px; text-align: center; font-size: ${rtl ? 50 : 52}px; line-height: 1.3; font-weight: 800; }
      .abox .at i { font-style: normal; font-family: "Inter", sans-serif; display: inline-block; }
      #aTick { color: var(--good); } #aCross { color: var(--bad); opacity: 0; }
      .bars { position: absolute; inset-inline: 44px; top: 164px; }
      .bars u { display: block; height: 14px; border-radius: 7px; background: #3a3f49; margin-bottom: 20px; }
      #slot { position: absolute; inset-inline: 34px; top: 160px; height: 90px; border-radius: 16px; border: 3px dashed #7a808b; display: flex; align-items: center; padding: 0 20px; font-size: ${rtl ? 34 : 32}px; font-weight: 600; color: var(--muted); }
      #tile { position: absolute; ${S}: 0; top: 0; width: 96px; height: 52px; border-radius: 12px; background: #8b919b; border: 3px solid var(--ink); opacity: 0; }
      #arr1 { ${S}: ${72 + BW + 10}px; top: ${BT + 160 + 45 - 4}px; width: ${W - 144 - 2 * BW - 34}px; height: 8px; background: var(--ink); border-radius: 4px; transform-origin: ${o0} 50%; }
      #arr1::after { content: ""; position: absolute; ${E}: -22px; top: -12px; border: 16px solid transparent; border-${E}: 0; border-${S}: 24px solid var(--ink); }
      #arr2 { ${S}: ${72 + BW / 2}px; top: ${BT + BH + 8}px; width: ${W - 144 - BW}px; height: 84px; border: 8px solid var(--ink); border-top: 0; border-radius: 0 0 44px 44px; }
      #arr2h { ${S}: ${72 + BW / 2 - 12}px; top: ${BT + BH + 2}px; border: 16px solid transparent; border-top: 0; border-bottom: 24px solid var(--ink); }
      #stampWrap { position: absolute; left: 40px; right: 40px; top: ${BT + BH + 66}px; display: flex; justify-content: center; }
      #stamp { padding: 18px 40px 22px; border: 8px double var(--warn); border-radius: 20px; color: var(--warn); background: #241d12; font-size: ${rtl ? 54 : 64}px; white-space: nowrap; font-weight: 800; line-height: 1.2; transform: rotate(-5deg); opacity: 0; }
      #sting { left: 72px; right: 72px; top: ${BT + BH + 270}px; text-align: center; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: 800; color: var(--bad); text-wrap: balance; }
      /* 12 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: 176px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 24 : 20}px; }
      #final > * { opacity: 0; }
      .rule { text-align: center; }
      .rule h2 { font-size: ${rtl ? 82 : 78}px; line-height: ${rtl ? 1.3 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      .rule span { display: block; font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .panel { align-self: stretch; padding: 12px; border-radius: 24px; background: #15171c; border: 2px solid var(--line); display: flex; flex-direction: column; gap: 10px; }
      .fchip { align-self: flex-start; padding: ${rtl ? "4px 18px" : "6px 18px"}; border-radius: 12px; border: 3px solid var(--bad); background: #24161a; color: var(--bad); font-size: ${rtl ? 31 : 30}px; font-weight: 800; white-space: nowrap; }
      .fr { display: flex; align-items: center; gap: 14px; padding: ${rtl ? "6px 14px 8px" : "8px 14px"}; border-radius: 16px; background: var(--panel); border: 3px solid var(--good); }
      .fr.bad { border-color: var(--bad); }
      .fr .bd { width: 50px; height: 50px; font-size: 30px; }
      .fb { flex: 1; min-width: 0; }
      .f1 { display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      .fv { display: flex; align-items: center; gap: 10px; color: var(--good); font-weight: 800; font-size: ${rtl ? 33 : 32}px; }
      .fr.bad .fv { color: var(--bad); }
      .fv .lamp { width: 40px; height: 40px; font-size: 26px; display: flex; align-items: center; justify-content: center; color: #131519; border: 0; }
      .lamp.g { background: var(--good); } .lamp.r { background: var(--bad); }
      .f2 { font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .f2 .mono { font-size: 30px; color: var(--c); }
      .remedy { align-self: stretch; text-align: center; padding: ${rtl ? "12px 22px 16px" : "14px 22px 16px"}; border-radius: 18px; border: 3px solid var(--c); font-size: ${rtl ? 34 : 33}px; line-height: ${rtl ? 1.4 : 1.3}; font-weight: 600; text-wrap: balance; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "12px 20px 16px" : "16px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 44 : 48}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 8 : 10}px; }
      .chip { padding: ${rtl ? "6px 24px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: ${rtl ? "8px 22px" : "10px 22px"}; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: ${rtl ? 1.3 : 1.3}; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div class="sc" id="chipNote">${esc(c.quote)} <i>${TICK}</i></div>
        <div class="sc" id="chipBug">${iso(c.chipBug)}</div>

        ${heads}

        <div class="abs" id="noteCap">${esc(c.noteCap)}</div>
        <div class="abs" id="note"><span>${esc(c.quote)}</span><i id="noteTick">${TICK}</i></div>
        <div class="abs" id="hook">${esc(c.hook)}</div>

        <div class="abs" id="asker">${esc(c.asker)}</div>
        <div class="abs" id="bubble">${qWords}</div>

        <div id="pol">
          <div id="polCap">${esc(c.polCap)}</div>
          <div id="sum" class="mono"><span id="sumA">${esc(v.sumA)}</span> <span id="sumB">${esc(v.sumB)}</span></div>
          <div id="rArrow"></div>
          <div id="rLabel">${esc(c.roundLabel)}</div>
          <div id="rFee">${esc(v.fee)}</div>
        </div>

        <div class="abs vbox" id="bxP"><small>${esc(c.boxP)}</small><bdi dir="ltr" class="bn">${esc(v.fee)}</bdi></div>
        <div class="abs vbox" id="bxC"><small>${esc(c.boxC)}</small><bdi dir="ltr" class="bn" id="cNum">${esc(v.fee.slice(0, -1))}<span class="dg"><b id="dgA">${esc(v.fee.slice(-1))}</b><b id="dgB">${esc(v.bad.slice(-1))}</b></span></bdi></div>
        <div class="abs" id="diff"><span>${iso(c.diff)}</span></div>

        ${rows}
        <div class="mono" id="codeLine" dir="ltr">${asrt}</div>
        <div class="abs" id="dash"><span>${esc(c.expected)}:</span><span>—</span></div>
        <div id="nl">
          <div id="nlBase"></div><div id="nlBand"></div>
          <div id="nlRing"></div><div id="nlDot"></div>
          <div class="nll" id="nlLo"><bdi dir="ltr">${esc(v.lo)}</bdi></div>
          <div class="nll" id="nlHi"><bdi dir="ltr">${esc(v.hi)}</bdi></div>
          <div id="nlCap">${esc(c.cheap)}</div>
        </div>
        <div class="abs lb" id="lbE">${esc(c.expected)}</div>
        <div class="abs lb" id="lbA">${esc(c.actual)}</div>
        <div class="abs mono" id="exp"><bdi dir="ltr">${esc(v.fee.slice(0, -1))}<span class="ud" id="udE">${esc(v.fee.slice(-1))}</span></bdi></div>
        <div class="abs" id="neq">≠</div>
        <div class="abs" id="sw"><i id="knob"></i><span id="swOk"><b>${iso(c.swOk)}</b></span><span id="swBad"><b>${iso(c.swBad)}</b></span></div>
        <div id="tok"><b id="tokG">${esc(v.fee)}</b><b id="tokB">${esc(v.bad.slice(0, -1))}<span class="ud" id="udA">${esc(v.bad.slice(-1))}</span></b></div>
        <div class="abs stub" id="stub1" style="top:${ROWS[0] + RH}px;height:26px"></div>
        <div class="abs circ" id="circ1" style="top:${ROWS[0] + RH + 26}px"></div>
        <div class="abs stub" id="stub2" style="top:${ROWS[1] + SPREAD + RH}px;height:26px"></div>
        <div class="abs circ" id="circ2" style="top:${ROWS[1] + SPREAD + RH + 26}px"></div>
        <div class="abs stub" id="conn" style="top:${ROWS[2] + 2 * SPREAD + RH}px;height:${1180 - (ROWS[2] + 2 * SPREAD + RH)}px"></div>
        <div class="abs" id="polChip"><span>${iso(c.polChip)}</span></div>
        ${c.gloss ? `<div class="abs" id="gloss">${esc(c.gloss)}</div>` : ""}

        <div class="abs abox" id="aCode"><div class="at">${esc(c.code)} <i id="aCross">${CROSS}</i></div><div class="bars"><u></u><u style="width:70%"></u><u style="width:85%"></u></div></div>
        <div class="abs abox" id="aTest"><div class="at">${esc(c.test)} <i id="aTick">${TICK}</i></div><div id="slot">${esc(c.expected)}</div></div>
        <div class="abs" id="arr1"></div>
        <div class="abs" id="arr2"></div>
        <div class="abs" id="arr2h"></div>
        <div id="tile"></div>
        <div id="stampWrap"><div id="stamp">${esc(c.stamp)}</div></div>
        <div class="abs" id="sting">${esc(c.sting)}</div>

        <div id="final">
          <div class="rule" id="f1"><h2>${esc(c.rule)}</h2><span>${esc(c.ruleSub)}</span></div>
          <div class="panel" id="f2">
            <span class="fchip">${iso(c.fChip)}</span>
            ${frow(1, "", iso(c.row1), esc(c.t1), true)}
            ${frow(2, "", iso(c.row2), esc(c.t2), true)}
            ${frow(3, "bad", `${esc(c.row3)} <bdi dir="ltr">${esc(v.fee)}</bdi>`, `${esc(c.t3)} ${mono(v.sumFull)}`, false)}
          </div>
          <div class="remedy" id="f3">${esc(c.remedy)}</div>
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
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", GREY = "#4a505b", ACC = "${v.color}";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // Background comes to rest with the final frame; only the rail runs to the end.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }
      // A lamp's verdict: tick or cross, the word beside it and the row's border.
      const lampTo = (i, ok, t) => {
        const col = ok ? GOOD : BAD;
        tl.to("#lamp" + i + " .q, #lamp" + i + (ok ? " .no" : " .ok"), { opacity: 0, duration: 0.1 }, t);
        tl.to("#lamp" + i + (ok ? " .ok" : " .no"), { opacity: 1, duration: 0.15 }, t + 0.05);
        tl.to("#lamp" + i, { backgroundColor: col, borderColor: col, duration: 0.2 }, t);
        tl.fromTo("#lamp" + i, { scale: 1.4 }, { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, t);
        tl.to("#vd" + i + (ok ? " .vf" : " .vp"), { opacity: 0, duration: 0.1 }, t);
        tl.to("#vd" + i + (ok ? " .vp" : " .vf"), { opacity: 1, duration: 0.2 }, t + 0.1);
        tl.to("#row" + i, { borderColor: col, duration: 0.2 }, t);
      };
      const tokTo = (p, t, dur = 0.45) => tl.to("#tok", { x: ${sgn} * p[0], y: p[1], duration: dur, ease: "power2.inOut" }, t);
      gsap.set("#tok", { x: ${sgn * HOVER[0]}, y: ${HOVER[1]} });
      gsap.set("#tile", { x: ${sgn * (72 + (BW - 96) / 2)}, y: ${BT + 160 + 19} });

      // 1 - the note is there from the first frame; the hook slams in under it
      tl.set(["#noteCap", "#note"], { opacity: 1 }, 0);
      tl.fromTo("#noteTick", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 0.25);
      tl.fromTo("#hook", { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.in" }, 0.7);
      tl.fromTo("#note", { x: 0 }, { x: 2, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 1.0);
      hide(["#noteCap", "#hook"], 3.5);
      tl.to("#note", { x: ${sgn * 300}, y: -420, scale: 0.3, opacity: 0, duration: 0.28, ease: out }, 3.5);
      // 2 - Rashid's one question, word by word
      show("#chipNote", 3.9, { scale: 0.5 });
      show("#asker", 3.95, { y: 0 }, 0.3);
      show("#bubble", 4.0, { x: ${sgn * 140}, y: 0 }, 0.4);
      tl.fromTo(".qw", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: ${(0.9 / (nQ - 1)).toFixed(3)} }, 4.3);
      tl.to("#bubble", { scale: 1.03, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 6.0);
      tl.to(["#bubble", "#asker"], { x: ${sgn * 140}, opacity: 0, duration: 0.25, ease: out }, 7.1);
      // 3 - the policy sum, in two steps, then the rounded result
      show("#pol", 7.6, { y: 40 });
      show("#sumA", 7.85, { y: 12 }, 0.3);
      show("#sumB", 8.25, { y: 12 }, 0.3);
      tl.fromTo("#rArrow", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 8.7);
      show("#rLabel", 8.75, { y: 0 }, 0.3);
      tl.fromTo("#rFee", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, 8.9);
      hide("#pol", 10.72);
      // 4 - the bug goes on: the code's last digit flips
      show("#bxP", 11.05, { scale: 0.85, y: 0 }, 0.35);
      show("#bxC", 11.4, { x: ${sgn * 80}, y: 0 }, 0.4);
      tl.to("#dgA", { y: -50, opacity: 0, duration: 0.18, ease: out }, 11.8);
      tl.fromTo("#dgB", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, ease: "back.out(2)" }, 11.9);
      tl.to("#cNum", { color: BAD, duration: 0.2 }, 11.9);
      tl.to("#bxC", { borderColor: BAD, duration: 0.2 }, 11.9);
      tl.fromTo("#bxC", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 11.95);
      show("#diff", 12.35, { scale: 0.5, y: 0 }, 0.35);
      hide(["#bxP", "#bxC", "#diff"], 13.7);
      hide("#chipNote", 13.72);
      // 5 - three checks, and the guess
      show("#chipBug", 14.05, { scale: 0.5 });
      tl.fromTo("#polChip", { opacity: 0, y: 20 }, { opacity: 0.75, y: 0, duration: 0.4, ease: inn }, 14.2);
      [14.6, 15.1, 15.6].forEach((t, i) => show("#row" + (i + 1), t));
      tl.fromTo("#tok", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 16.1);
      for (let n = 0; n < 6; n++) tl.to("#lamp" + (n % 3 + 1), { scale: 1.3, borderColor: "#ece9e3", duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, 16.4 + n * 0.26);
      // 6 - check 1: nothing expected, so it passes
      tl.to(["#row2", "#row3"], { opacity: 0.5, y: ${SHIFT}, duration: 0.4, ease: "power2.inOut" }, 18.2);
      tokTo(${JSON.stringify(D1)}, 18.5);
      tl.to(".cw", { opacity: 1, duration: 0.2, stagger: 0.14 }, 18.85);
      show("#dash", 19.3, { y: 0, scale: 0.9 }, 0.3);
      lampTo(1, true, 20.1);
      hide(["#codeLine", "#dash"], 20.9);
      // 7 - check 2: 10.81 is inside the range
      tl.to("#row1", { opacity: 0.5, duration: 0.3 }, 21.2);
      tl.to("#row2", { opacity: 1, y: 0, duration: 0.4, ease: "power2.inOut" }, 21.2);
      tl.fromTo("#nlBase", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 21.6);
      tl.fromTo("#nlBand", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 21.8);
      tl.to("#nlLo", { opacity: 1, duration: 0.25 }, 21.75);
      tl.to("#nlHi", { opacity: 1, duration: 0.25 }, 22.1);
      tokTo(${JSON.stringify(D2)}, 21.75, 0.5);
      tl.fromTo("#nlDot", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 22.25);
      tl.fromTo("#nlRing", { opacity: 1, scale: 0.4 }, { opacity: 0, scale: 2.2, duration: 0.5, ease: "power2.out", immediateRender: false }, 22.35);
      lampTo(2, true, 22.9);
      tl.to("#nlCap", { opacity: 1, duration: 0.3 }, 22.95);
      hide("#nl > *", 24.7);
      // 8 - check 3: expected 10.82, actual 10.81
      tl.to("#row2", { opacity: 0.5, duration: 0.3 }, 25.0);
      tl.to("#row3", { opacity: 1, y: 0, duration: 0.4, ease: "power2.inOut" }, 25.0);
      tl.to("#tok", { opacity: 0, duration: 0.12 }, 25.2);
      tokTo(${JSON.stringify(D3)}, 25.32, 0.1);
      tl.to("#tok", { opacity: 1, duration: 0.2 }, 25.45);
      show("#exp", 25.45, { scale: 0.8, y: 0 }, 0.3);
      show(["#lbE", "#lbA"], 25.6, { y: 0 }, 0.3);
      tl.to("#udE", { borderBottomColor: ACC, duration: 0.2 }, 25.9);
      tl.to("#udA", { borderBottomColor: BAD, duration: 0.2 }, 25.9);
      show("#neq", 26.1, { scale: 0.4, y: 0 }, 0.25);
      lampTo(3, false, 26.3);
      tl.fromTo("#row3", { x: 0 }, { x: 10, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 26.3);
      hide(["#exp", "#lbE", "#lbA", "#neq"], 28.1);
      // 9 - the switch: only lamp 3 moves
      tl.to(["#row1", "#row2"], { opacity: 1, duration: 0.3 }, 28.4);
      tl.to("#udA", { borderBottomColor: "rgba(0,0,0,0)", duration: 0.2 }, 28.4);
      tl.set("#knob", { x: ${sgn * 350} }, 28.4);
      tl.set("#swBad", { color: BAD }, 28.4);
      show("#sw", 28.5, { y: -20 }, 0.35);
      tokTo(${JSON.stringify(SWT)}, 28.45, 0.4);
      const flip = (ok, t) => {
        tl.to("#knob", { x: ok ? 0 : ${sgn * 350}, backgroundColor: ok ? "#1f2a24" : "#3a1f1f", borderColor: ok ? GOOD : BAD, duration: 0.3, ease: "power2.inOut" }, t);
        tl.to("#swOk", { color: ok ? GOOD : "#9aa0aa", duration: 0.2 }, t + 0.1);
        tl.to("#swBad", { color: ok ? "#9aa0aa" : BAD, duration: 0.2 }, t + 0.1);
        tl.to("#tokB", { opacity: ok ? 0 : 1, duration: 0.15 }, t + 0.25);
        tl.to("#tokG", { opacity: ok ? 1 : 0, duration: 0.15 }, t + 0.25);
        lampTo(3, ok, t + 0.4);
      };
      flip(true, 29.2);
      flip(false, 30.4);
      tl.to(["#row1", "#row2"], { boxShadow: "0 0 0 6px #f2b84b", duration: 0.3 }, 31.0);
      hide(["#sw", "#tok"], 31.9);
      tl.to(["#row1", "#row2"], { boxShadow: "0 0 0 0px rgba(242,184,75,0)", duration: 0.25 }, 31.9);
      // 10 - the difference: where "expected" comes from
      tl.to("#row2", { y: ${SPREAD}, duration: 0.4, ease: "power2.inOut" }, 32.25);
      tl.to("#row3", { y: ${2 * SPREAD}, duration: 0.4, ease: "power2.inOut" }, 32.25);
      ${c.gloss ? `show("#gloss", 32.5, { y: 12 }, 0.3);` : ""}
      tl.to("#val3", { borderBottomColor: ACC, color: ACC, duration: 0.25 }, 32.8);
      tl.fromTo(["#stub1", "#stub2"], { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 32.8);
      tl.fromTo("#conn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.5, ease: "power2.inOut" }, 32.8);
      show(["#circ1", "#circ2"], 33.05, { scale: 0.3, y: 0 }, 0.25);
      tl.to("#polChip", { opacity: 1, backgroundColor: ACC, color: "#131519", duration: 0.25 }, 33.3);
      tl.fromTo("#polChip", { scale: 1 }, { scale: 1.1, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, 33.3);
      hide([".row", ".stub", ".circ", "#chipBug", "#polChip"${c.gloss ? `, "#gloss"` : ""}], 34.9);
      // 11 - the widening: an agent writes code and test together
      show("#aCode", 35.5, { y: 30 });
      show("#aTest", 35.7, { y: 30 });
      tl.fromTo("#arr1", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: inn }, 36.2);
      tl.to("#tile", { opacity: 1, duration: 0.15 }, 36.2);
      tl.to("#tile", { x: ${sgn * (W - 72 - 34 - 20 - 96)}, duration: 0.55, ease: "power2.inOut" }, 36.25);
      tl.fromTo("#arr2", { opacity: 1, clipPath: "inset(0 ${rtl ? "100% 0 0" : "0 0 100%"})" }, { opacity: 1, clipPath: "inset(0 0% 0 0%)", duration: 0.4, ease: "power2.inOut" }, 36.8);
      show("#arr2h", 37.15, { y: 10 }, 0.15);
      tl.to(["#arr1", "#arr2", "#arr2h"], { opacity: 0.45, duration: 0.12, yoyo: true, repeat: 1 }, 37.3);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 37.3);
      tl.to("#aCode", { borderColor: BAD, duration: 0.25 }, 37.9);
      tl.fromTo("#aCross", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 37.9);
      show("#sting", 37.9);
      hide(["#aCode", "#aTest", "#arr1", "#arr2", "#arr2h", "#tile", "#stamp", "#sting"], 40.5);
      // 12 - the final frame: the whole lesson on one screen, then still
      ["#f1", "#f2", "#f3", "#f4", "#f5"].forEach((s, i) => show(s, 41.0 + i * 0.35, { y: 24 }, 0.4));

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
  // Arabic captions: keep each sum left to right (U+2066 ... U+2069), or the bidi algorithm reverses it.
  const L = (s) => (lang === "ar" ? `\u2066${s}\u2069` : s);
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const r3 = `${c.row3} ${v.fee}`;
  const extra = {
    h3: (t) => `${t}\n${c.polCap}: ${L(`${v.sumA} ${v.sumB}`)}\n${c.roundLabel}: ${v.fee}`,
    h4: (t) => `${t}\n${c.boxP} ${v.fee} · ${c.boxC} ${v.bad}\n${c.diff}`,
    h5: (t) => `${t}\n1. ${c.row1}\n2. ${c.row2}\n3. ${r3}`,
    h6: (t) => `${t}\n${v.assert}\n${c.expected}: — · ${TICK} ${c.pass}`,
    h7: (t) => `${t}\n${v.lo} · ${v.bad} · ${v.hi} · ${TICK} ${c.pass}\n${c.cheap}`,
    h8: (t) => `${t}\n${c.expected} ${v.fee} · ${c.actual} ${v.bad} · ${CROSS} ${c.fail}`,
    h9: (t) => `${t}\n${c.swOk}: ${TICK} ${TICK} ${TICK}\n${c.swBad}: ${TICK} ${TICK} ${CROSS}`,
    h10: (t) => `${t}${c.gloss ? `\n${c.gloss}` : ""}\n${c.polChip}`,
    h11: (t) => `${t}\n${c.stamp}\n${c.sting}`,
  };
  const cues = [
    [0.1, 3.7, `${c.noteCap}: ${c.quote} ${TICK}\n${c.hook}`],
    [3.9, 7.3, `${c.asker} ${c.question}`],
  ];
  for (const [k, a, b] of HEADS) cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  cues.push([40.9, 44.5, `${c.rule}\n${c.ruleSub}\n${c.fChip}\n1. ${c.row1} · ${c.t1} · ${TICK} ${c.pass}\n2. ${c.row2} · ${c.t2} · ${TICK} ${c.pass}\n3. ${r3} · ${c.t3} ${L(v.sumFull)} · ${CROSS} ${c.fail}`]);
  cues.push([44.6, D - 0.2, `${c.remedy}\n${c.ask}`]);
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: Nada's note with its tick and the red hook line under it.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.8, 7.4, 11, 14, 18.2, 21.2, 25, 28.4, 32.2, 35.2, 40.8, 44.6, 49.4];
