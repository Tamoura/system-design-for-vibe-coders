// Lesson video: Software Testing 0.1, "A test that cannot fail is not evidence".
// Copy and code lines live in videos/lessons/testing-0.1.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.6;
// The final frame is completely built by STILL; from there only the progress rail moves.
const STILL = 42.6;
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 5.1, 10.2], ["h4", 15.4, 19.2], ["h5", 19.2, 22.6], ["h6", 22.6, 25.4], ["h7", 25.4, 29.4],
  ["h8a", 29.4, 32.8], ["h8b", 32.8, 35.4], ["h9", 35.4, 38.6], ["h10", 38.6, null],
];
const TICK = "✓";
// Gate strip geometry (px, inside a 936px row): three gates, the dashed frame, the token's resting zone.
const GW = 200, GAP = 10, DW = 92, ZW = 204, DOOR = 600;
const CX = [0, 1, 2].map((i) => GW / 2 + i * (GW + GAP)), REST = 3 * (GW + GAP) + DW + GAP + ZW / 2;

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  // Headline words; a parenthesised English gloss stays one left-to-right token so its words keep their order.
  const hw = (s) => s.split(/(\([A-Za-z][A-Za-z ]*\)[.,،؟:]*)/).map((part, i) => {
    if (i % 2 === 0) return part.trim() ? words(part.trim(), "w") : "";
    const m = part.match(/^(\(.*\))(.*)$/);
    return `<span class="w"><bdi dir="ltr">${esc(m[1])}</bdi>${esc(m[2])}</span>`;
  }).filter(Boolean).join(" ");
  const heads = HEADS.map(([k]) => k === "h10"
    ? `<h2 class="head" id="h10">${words(c.ruleA, "w")} <span class="amb">${words(c.ruleB, "w")}</span><br>${words(c.ruleC, "w")}</h2>`
    : `<h2 class="head" id="${k}">${hw(c[k])}</h2>`).join("\n        ");
  const two = (s) => s.split(" · ").map((x) => `<span>${iso(x)}</span>`).join("");
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const tiles = (cls) => rep(10, () => `<i class="tile ${cls}">${TICK}</i>`);
  const minis = rep(10, () => `<i class="mt">${TICK}</i>`);
  // The question: whole words; the second part is underlined, its closing punctuation is not.
  const qWords = words(c.qa, "w") + " " + esc(c.qb).split(/\s+/).map((w) => {
    const m = w.match(/^(.*?)([?؟”»]*)$/);
    return `<span class="w"><span class="u">${m[1]}</span>${m[2]}</span>`;
  }).join(" ");
  const switches = rep(5, (i) => `<div class="swc" id="sw${i + 1}"><b>${i + 1}</b><span class="trk"><i class="knob"></i></span><em class="dot"></em></div>`);
  const gate = (i, p) => `<div class="gate" id="${p}g${i}"><div class="gq">${esc(c["g" + (i + 1)])}</div><div class="door"></div><div class="gf"><i class="tk gt">${TICK}</i><span class="mono">${esc(v.gateCode[i])}</span></div></div>`;
  const gx = (p) => `<div class="gx" id="${p}gx"><div class="gq">?</div></div>`;
  const code = v.code.map((l, i) => `<div class="kl" id="kl${i}"><span>${esc(l)}</span><b class="bdg">${i + 1}</b></div>`).join("");
  const covRows = v.code.map((l, i) => `<div class="cc mono" dir="ltr" id="cc${i}">${esc(l)}</div><div class="cm"><i class="tk" id="ct${i}">${TICK}</i></div><div class="cm cd">–</div>`).join("");
  const X = (cx) => (rtl ? 936 - cx : cx);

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
      #h10 { font-size: ${rtl ? 62 : 70}px; } #h10 .amb { color: var(--warn); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .tile { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 60px; color: var(--good); border: 3px solid var(--good); background: rgba(108,196,160,0.14); border-radius: 16px; display: flex; align-items: center; justify-content: center; }
      .pillG { padding: 8px 22px; border-radius: 999px; border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.12); font-size: ${rtl ? 32 : 31}px; font-weight: 800; white-space: nowrap; }
      /* 1-2 - the review card */
      #card { position: absolute; left: 72px; right: 72px; top: 180px; height: 392px; border-radius: 26px; background: var(--panel); border: 3px solid var(--line); }
      #card > * { position: absolute; }
      #cCap { ${S}: 30px; top: 26px; font-size: ${rtl ? 34 : 34}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #pillGrp { ${E}: 26px; top: 18px; display: flex; gap: 12px; align-items: center; opacity: 0; }
      #chip6 { padding: 8px 18px; border-radius: 999px; border: 2px solid #4a505b; font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; }
      #pill2 { ${E}: 26px; top: 18px; opacity: 0; }
      #cTitle { ${S}: 30px; top: 100px; font-size: ${rtl ? 42 : 42}px; font-weight: 800; opacity: 0; white-space: nowrap; }
      #cPlus { ${E}: 30px; top: 104px; font-size: ${rtl ? 36 : 36}px; font-weight: 800; color: var(--c); opacity: 0; white-space: nowrap; }
      #grid { left: 28px; right: 28px; top: 98px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }
      #grid .tile { height: 126px; }
      .st { left: 30px; right: 30px; opacity: 0; }
      .st > span { display: block; font-size: ${rtl ? 32 : 36}px; font-weight: 600; white-space: nowrap; line-height: 1.4; }
      #st1 { top: 470px; } #st2 { top: 594px; }
      .barRow { display: flex; align-items: center; gap: 18px; margin-top: 8px; }
      .bar { flex: 1; height: 16px; border-radius: 8px; background: #2b2f37; overflow: hidden; }
      .bar i { display: block; width: 100%; height: 100%; background: var(--good); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .barRow .tk { font-size: 44px; line-height: 1; opacity: 0; }
      .lines { display: flex; flex-direction: column; gap: 9px; margin-top: 12px; }
      .lines i { display: block; height: 12px; border-radius: 6px; background: #4a505b; }
      /* 1 - the hook lines */
      #hooks { position: absolute; left: 72px; right: 72px; top: 596px; bottom: 100px; display: flex; flex-direction: column; justify-content: center; gap: ${rtl ? 22 : 34}px; }
      .hk { font-size: ${rtl ? 68 : 74}px; line-height: ${rtl ? 1.35 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #hk2, #hk3 { opacity: 0; } #hk3 { color: var(--warn); }
      /* 3 - the question */
      .strip { left: 72px; right: 72px; height: 92px; padding: 0 22px; border-radius: 20px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; justify-content: space-between; }
      #stripA { top: 184px; } #stripB { top: ${rtl ? 396 : 384}px; }
      .minis { display: flex; gap: 6px; }
      .mt { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 26px; color: var(--good); width: 44px; height: 44px; border-radius: 9px; border: 2px solid var(--good); background: rgba(108,196,160,0.14); display: flex; align-items: center; justify-content: center; }
      .zero { font-size: ${rtl ? 32 : 32}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .zero b { font-family: "Inter", sans-serif; font-size: 48px; font-weight: 800; color: var(--bad); }
      .zero span { color: var(--ink); font-weight: 800; }
      #sender { ${E}: 72px; top: 318px; padding: 10px 24px; border-radius: 999px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.1); color: var(--c); font-size: ${rtl ? 36 : 34}px; font-weight: 600; }
      #bubble { left: 72px; right: 72px; top: 404px; padding: 50px 48px 56px; border-radius: 44px; border-start-end-radius: 8px; background: #20232b; border: 4px solid #4a505b; font-size: ${rtl ? 96 : 88}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #bubble .u { border-bottom: 7px solid var(--warn); }
      #know { left: 72px; right: 72px; top: ${rtl ? 960 : 1010}px; font-size: ${rtl ? 92 : 80}px; font-weight: 800; color: var(--warn); }
      /* 4-6 - the proof: five switches, ten ticks, a counter */
      #sw { position: absolute; left: 72px; right: 72px; top: 386px; display: flex; opacity: 0; }
      .swc { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 10px; }
      .swc b { font-family: "Inter", sans-serif; font-size: 34px; font-weight: 800; color: var(--muted); line-height: 1; }
      .trk { position: relative; display: block; width: 126px; height: 64px; border-radius: 32px; border: 3px solid #4a505b; background: #1b1e24; }
      .knob { position: absolute; top: 5px; ${S}: 5px; width: 48px; height: 48px; border-radius: 50%; background: #6b717c; display: block; }
      .dot { display: block; width: 16px; height: 16px; border-radius: 50%; background: var(--warn); opacity: 0; }
      #swLab { position: absolute; left: 72px; right: 72px; top: 558px; display: flex; justify-content: space-between; align-items: center; }
      #sw1lab { min-width: 187px; text-align: center; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--warn); opacity: 0; white-space: nowrap; }
      #oneAt { padding: 6px 22px; border-radius: 999px; border: 2px solid #4a505b; font-size: ${rtl ? 32 : 31}px; font-weight: 600; color: var(--ink); opacity: 0; margin-inline-end: 40px; }
      #pticks { position: absolute; left: 84px; right: 84px; top: 644px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; opacity: 0; outline: 3px solid rgba(255,107,94,0); outline-offset: 10px; border-radius: 18px; }
      #pticks .tile { height: 126px; }
      #result { left: 72px; right: 72px; top: 936px; text-align: center; font-size: ${rtl ? 46 : 46}px; font-weight: 800; color: var(--good); }
      #caught { left: 72px; right: 72px; top: 1030px; text-align: center; font-size: ${rtl ? 84 : 88}px; font-weight: 800; white-space: nowrap; }
      #caught b { font-family: "Inter", sans-serif; color: var(--bad); display: inline-block; font-size: 100px; }
      #of5 { display: none; }
      #bigfig { left: 72px; right: 72px; top: 560px; text-align: center; }
      #bigfig .row { display: flex; justify-content: center; align-items: baseline; gap: 30px; }
      #bigfig b { font-family: "Inter", sans-serif; font-size: 280px; line-height: 1; font-weight: 800; color: var(--bad); }
      #bigfig span { font-size: ${rtl ? 100 : 104}px; font-weight: 800; }
      #bigfig small { display: block; font-size: ${rtl ? 46 : 46}px; font-weight: 600; color: var(--muted); margin-top: 8px; }
      /* 7 - the code card */
      #flip { left: 440px; top: 640px; width: 200px; height: 140px; font-size: 80px; }
      #code { left: 72px; right: 72px; top: 540px; border-radius: 22px; background: #0e1014; border: 2px solid var(--line); padding: 26px 26px; font-size: 38px; color: #d5d9df; text-align: left; }
      .kl { height: 150px; display: flex; align-items: center; justify-content: space-between; opacity: 0; white-space: nowrap; }
      .kl + .kl { border-top: 2px solid #23262d; }
      .bdg { font-family: "Inter", sans-serif; font-size: 30px; font-weight: 800; width: 54px; height: 54px; border-radius: 50%; background: rgba(242,184,75,0.16); border: 3px solid var(--warn); color: var(--warn); display: flex; align-items: center; justify-content: center; flex: none; }
      #codeCap { left: 72px; right: 72px; top: 1084px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); }
      #codeCap .mono { color: var(--ink); font-size: 31px; }
      /* 8 - three gates, a dashed fourth frame, the token */
      .gates { display: flex; gap: ${GAP}px; align-items: stretch; }
      #gates { position: absolute; left: 72px; right: 72px; top: 440px; }
      .gate { width: ${GW}px; flex: none; border: 4px solid #4a505b; border-radius: 20px; background: #171a20; display: flex; flex-direction: column; opacity: 0; }
      .gq { height: 88px; display: flex; align-items: center; justify-content: center; text-align: center; font-size: ${rtl ? 33 : 32}px; line-height: 1.15; font-weight: 800; padding: 0 6px; }
      .door { height: 0; }
      #gates .door { height: ${DOOR}px; }
      .gf { height: 50px; display: flex; align-items: center; justify-content: center; gap: 6px; direction: ltr; font-size: 30px; color: #7d838e; white-space: nowrap; }
      .gt { font-size: 27px; opacity: 0; }
      .gx { width: ${DW}px; flex: none; border: 4px dashed var(--warn); border-radius: 20px; opacity: 0; }
      .gx .gq { font-family: "Inter", sans-serif; font-size: 60px; color: var(--warn); }
      .token { padding: 9px 18px; border-radius: 999px; background: var(--warn); color: #131519; font-size: ${rtl ? 31 : 30}px; font-weight: 800; white-space: nowrap; line-height: 1.25; }
      .ptag { padding: 2px 14px; border-radius: 10px; background: #12241d; border: 3px solid var(--good); color: var(--good); font-size: 30px; font-weight: 800; line-height: 1.2; white-space: nowrap; }
      #token { position: absolute; left: 0; top: 0; opacity: 0; }
      #ptag { position: absolute; left: 50%; bottom: calc(100% + 6px); opacity: 0; }
      .fin .gate, .fin .gx { opacity: 1; }
      .fin .gate { border-color: var(--good); background: rgba(108,196,160,0.1); }
      .fin .gf { color: var(--ink); } .fin .gt { opacity: 1; }
      .fin .zone { width: ${ZW}px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
      /* 9 - coverage: lines run, not things checked */
      #cov { left: 72px; right: 72px; top: ${rtl ? 424 : 410}px; display: grid; grid-template-columns: 1fr 134px 134px; gap: 10px; align-items: stretch; }
      .ch { height: 108px; padding: 0 10px; display: flex; align-items: center; justify-content: center; text-align: center; font-size: ${rtl ? 27 : 30}px; line-height: 1.2; font-weight: 600; color: var(--muted); }
      .cc { height: 120px; display: flex; align-items: center; padding: 0 12px; border-radius: 14px; background: #0e1014; border: 2px solid var(--line); font-size: 30px; color: #d5d9df; white-space: nowrap; }
      .cm { display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 54px; font-weight: 800; }
      .cm .tk { opacity: 0; } .cd { color: var(--warn); }
      #colBox { position: absolute; ${E}: -4px; top: -4px; bottom: -8px; width: 142px; border: 4px dashed var(--warn); border-radius: 18px; opacity: 0; }
      /* 10 - the rule: outlined ticks and the stamp */
      #oticks { left: 72px; right: 72px; top: ${rtl ? 400 : 392}px; display: grid; grid-template-columns: repeat(10, 1fr); gap: 12px; }
      #oticks .tile { height: 76px; font-size: 42px; border-radius: 12px; }
      #stampWrap { position: absolute; left: 40px; right: 40px; top: ${rtl ? 620 : 610}px; display: flex; justify-content: center; }
      #stamp { padding: 22px 44px 26px; border: 8px double var(--bad); border-radius: 22px; color: var(--bad); background: #24161a; font-size: ${rtl ? 84 : 76}px; white-space: nowrap; font-weight: 800; line-height: 1.15; transform: rotate(-6deg); opacity: 0; }
      #deco { ${E}: 72px; top: 96px; padding: 8px 20px; border-radius: 999px; border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.08); font-size: ${rtl ? 32 : 30}px; font-weight: 800; white-space: nowrap; }
      /* 11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 372 : 366}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 11 : 16}px; }
      #final > * { opacity: 0; }
      .ftiles { display: flex; gap: 14px; align-self: stretch; }
      .ft { flex: 1; padding: 12px 10px 12px; border-radius: 20px; background: #15171c; border: 3px solid #4a505b; text-align: center; }
      .ft .fv { height: 78px; display: flex; align-items: center; justify-content: center; }
      .ft > span { display: block; font-size: 30px; line-height: ${rtl ? 1.3 : 1.22}; font-weight: 600; white-space: nowrap; }
      .ft > .fv + span { margin-top: 4px; }
      .ft.g { border-color: var(--good); } .ft.b { border-color: var(--bad); }
      .mg { display: grid; grid-template-columns: repeat(5, 34px); gap: 5px; }
      .mg i { font-style: normal; font-family: "Inter", sans-serif; font-size: 20px; font-weight: 800; color: var(--good); height: 34px; border-radius: 7px; border: 2px solid var(--good); background: rgba(108,196,160,0.14); display: flex; align-items: center; justify-content: center; }
      .ms { display: flex; gap: 8px; }
      .ms span { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .ms i { display: block; position: relative; width: 44px; height: 24px; border-radius: 12px; border: 2px solid #6b717c; }
      .ms i::after { content: ""; position: absolute; top: 3px; ${S}: 3px; width: 14px; height: 14px; border-radius: 50%; background: #6b717c; }
      .ms em { display: block; width: 10px; height: 10px; border-radius: 50%; background: var(--warn); }
      .ft b.z { font-family: "Inter", sans-serif; font-size: 94px; line-height: 78px; font-weight: 800; color: var(--bad); }
      .fin { align-self: stretch; }
      .fcap { text-align: center; }
      .fcap b { display: block; font-size: ${rtl ? 35 : 35}px; line-height: 1.25; font-weight: 800; color: var(--warn); }
      .fcap span { display: block; font-size: 30px; line-height: 1.25; color: var(--muted); }
      .rem { align-self: stretch; padding: ${rtl ? 6 : 9}px 24px ${rtl ? 9 : 11}px; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 10px solid var(--good); }
      .rem small { display: block; font-size: 30px; line-height: 1.25; font-weight: 800; color: var(--good); }
      .rem div { font-size: ${rtl ? 32 : 32}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? 9 : 12}px 24px; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 41 : 42}px; font-weight: 800; text-wrap: balance; }
      .meta { align-self: stretch; display: flex; flex-direction: column; align-items: center; gap: 6px; padding-top: ${rtl ? 8 : 10}px; border-top: 2px solid var(--line); }
      .chip { padding: 5px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 7px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div class="abs" id="deco">${esc(c.stamp)}</div>

        ${heads}

        <div id="card">
          <div id="cCap">${esc(c.cardCap)}</div>
          <div id="pillGrp"><span class="pillG" id="pill">${esc(c.pill)}</span><span id="chip6">${iso(c.chip6)}</span></div>
          <div class="pillG" id="pill2">${iso(c.pill2)}</div>
          <div id="cTitle">${esc(c.cardTitle)}</div>
          <div id="cPlus"><bdi dir="ltr">+<span id="cnt">10</span></bdi> ${esc(c.plusUnit)}</div>
          <div id="grid">${tiles("ct")}</div>
          <div class="st" id="st1"><span>${esc(c.row1)}</span><div class="barRow"><div class="bar"><i id="bar1"></i></div><i class="tk" id="bar1t">${TICK}</i></div></div>
          <div class="st" id="st2"><span>${esc(c.row2)}</span><div class="lines">${[62, 84, 48, 74, 56, 36].map((w) => `<i class="ln" style="width:${w}%"></i>`).join("")}</div></div>
        </div>
        <div id="hooks">
          <div class="hk" id="hk1">${iso(c.hook1)}</div>
          <div class="hk" id="hk2">${iso(c.hook2)}</div>
          <div class="hk" id="hk3">${iso(c.hook3)}</div>
        </div>

        <div class="abs strip" id="stripA"><span class="minis">${minis}</span><span class="pillG">${iso(c.pill2)}</span></div>
        <div class="abs" id="sender">${esc(c.sender)}</div>
        <div class="abs" id="bubble">${qWords}</div>
        <div class="abs" id="know">${esc(c.know)}</div>

        <div id="sw">${switches}</div>
        <div id="swLab"><span id="sw1lab">${esc(c.sw1)}</span><span id="oneAt">${esc(c.oneAt)}</span></div>
        <div id="pticks">${tiles("pt")}</div>
        <div class="abs" id="result">${iso(c.result)}</div>
        <div class="abs" id="caught">${esc(c.caught)} <b id="zero">0</b><span id="of5"> ${iso(c.of5)}</span></div>
        <div class="abs" id="bigfig"><div class="row"><b>0</b><span>${iso(c.of5)}</span></div><small>${esc(c.bigLabel)}</small></div>

        <div class="abs strip" id="stripB"><span class="minis">${minis}</span><span class="zero"><b>0</b> <span>${iso(c.of5)}</span> · ${esc(c.bigLabel)}</span></div>
        <i class="abs tile" id="flip">${TICK}</i>
        <div class="abs mono" id="code" dir="ltr">${code}</div>
        <div class="abs" id="codeCap"><span class="mono">result</span> = ${esc(c.codeCap)}</div>

        <div class="gates" id="gates">
          ${[0, 1, 2].map((i) => gate(i, "")).join("")}${gx("")}
          <div class="token" id="token">${esc(c.token)}<span class="ptag" id="ptag">${esc(c.pass)}</span></div>
        </div>

        <div class="abs" id="cov">
          <div></div><div class="ch">${esc(c.colA)}</div><div class="ch">${esc(c.colB)}</div>
          ${covRows}
          <div id="colBox"></div>
        </div>

        <div class="abs" id="oticks">${tiles("ot")}</div>
        <div id="stampWrap"><div id="stamp">${esc(c.stamp)}</div></div>

        <div id="final">
          <div class="ftiles" id="f1">
            <div class="ft g"><div class="fv"><div class="mg">${rep(10, () => `<i>${TICK}</i>`)}</div></div>${two(c.t1)}</div>
            <div class="ft"><div class="fv"><div class="ms">${rep(5, () => `<span><i></i><em></em></span>`)}</div></div>${two(c.t2)}</div>
            <div class="ft b"><div class="fv"><b class="z">0</b></div><span>${esc(c.t3)}</span></div>
          </div>
          <div class="gates fin" id="f2">
            ${[0, 1, 2].map((i) => gate(i, "f")).join("")}${gx("f")}
            <div class="zone"><span class="ptag">${esc(c.pass)}</span><span class="token">${esc(c.token)}</span></div>
          </div>
          <div class="fcap" id="f3"><b>${esc(c.gateCap)}</b><span>${esc(c.covLine)}</span></div>
          <div class="rem" id="f4"><small>${esc(c.remedyCap)}</small><div>${esc(c.remedy)}</div></div>
          <div class="ask" id="f5">${esc(c.ask)}</div>
          <div class="meta" id="f6">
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
      const G = "#6cc4a0", GBG = "rgba(108,196,160,0.14)", WARN = "#f2b84b", GREY = "#4a505b";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the card and line 1 are there from the first frame
      tl.fromTo("#pillGrp", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 0.9);
      show("#hk2", 0.9, { y: 30 }, 0.4);
      show("#hk3", 2.0, { y: 30 }, 0.45);
      tl.fromTo(".ct", { scale: 1 }, { scale: 1.1, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2.0);
      // 2 - her second week: the card opens up
      tl.to("#hooks", { x: ${rtl ? 1100 : -1100}, opacity: 0, duration: 0.2, ease: out }, 4.6);
      hide("#pillGrp", 4.6, 0.15);
      tl.to("#pill2", { opacity: 0.3, duration: 0.2 }, 4.75);
      tl.to("#card", { y: ${rtl ? 256 : 210}, height: 790, duration: 0.35, ease: "power2.inOut" }, 4.75);
      tl.to("#grid", { y: 82, duration: 0.35, ease: "power2.inOut" }, 4.75);
      tl.to(".ct", { opacity: 0.3, duration: 0.3 }, 4.7);
      show("#cTitle", 6.2, { y: 14 }, 0.3);
      show("#cPlus", 6.2, { y: 14 }, 0.2);
      const cnt = document.getElementById("cnt"), co = { v: 0 };
      tl.fromTo(co, { v: 0 }, { v: 10, duration: 0.4, ease: "none", onUpdate: () => { cnt.textContent = String(Math.round(co.v)); } }, 6.25);
      tl.to(".ct", { opacity: 1, duration: 0.12, stagger: 0.04 }, 6.25);
      show("#st1", 7.4, { y: 14 }, 0.25);
      tl.fromTo("#bar1", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power1.inOut" }, 7.5);
      tl.fromTo("#bar1t", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 8.0);
      show("#st2", 8.3, { y: 14 }, 0.25);
      tl.to(".ln", { backgroundColor: G, duration: 0.1, stagger: 0.1 }, 8.55);
      tl.to("#pill2", { opacity: 1, duration: 0.15 }, 9.3);
      tl.to("#pill2", { scale: 1.16, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut" }, 9.3);
      tl.fromTo("#pill2", { boxShadow: "0 0 0 0 rgba(108,196,160,0.6)" }, { boxShadow: "0 0 0 28px rgba(108,196,160,0)", duration: 0.6, ease: "power1.out" }, 9.3);
      // 3 - the question
      tl.to("#card", { opacity: 0, scale: 0.94, duration: 0.2, ease: out }, 10.2);
      show("#stripA", 10.4, { y: 40 }, 0.3);
      show("#sender", 10.5, { x: ${rtl ? -80 : 80} }, 0.3);
      show("#bubble", 10.5, { x: ${rtl ? -200 : 200} }, 0.4);
      tl.fromTo("#bubble .w", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.25 }, 10.8);
      show("#know", 13.6, { y: 24 }, 0.5);
      tl.to("#stripA .mt", { opacity: 0.6, duration: 0.4 }, 13.6);
      // 4 - a fee bug is switched on; the ten tests run again
      hide(["#stripA", "#sender", "#bubble", "#know"], 15.1);
      const flipSw = (i, on, t) => {
        tl.to("#sw" + i + " .knob", { x: on ? ${rtl ? -62 : 62} : 0, backgroundColor: on ? WARN : "#6b717c", duration: 0.15, ease: "power2.out" }, t);
        tl.to("#sw" + i + " .trk", { borderColor: on ? WARN : GREY, backgroundColor: on ? "rgba(242,184,75,0.18)" : "#1b1e24", duration: 0.15 }, t);
        if (!on) tl.fromTo("#sw" + i + " .dot", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, t);
      };
      const pt = gsap.utils.toArray(".pt");
      const scan = (t, total) => pt.forEach((el, i) => {
        const s = t + i * (total / 10);
        tl.to(el, { backgroundColor: "rgba(108,196,160,0)", borderColor: "#5a606b", color: "#5a606b", duration: 0.03 }, s);
        tl.to(el, { backgroundColor: GBG, borderColor: G, color: G, duration: 0.05 }, s + 0.08);
      });
      show("#sw", 15.6, { y: 24 }, 0.35);
      show("#sw1lab", 15.75, { y: 14 }, 0.3);
      show("#pticks", 15.7, { y: 24 }, 0.35);
      flipSw(1, true, 16.2);
      scan(16.8, 0.6);
      show("#result", 17.6, { y: 16 }, 0.3);
      show("#caught", 17.75, { scale: 0.8 }, 0.35);
      flipSw(1, false, 18.6);
      // 5 - the other four, one at a time
      show("#oneAt", 19.3, { y: 14 }, 0.3);
      [2, 3, 4, 5].forEach((i, k) => {
        const t = 19.5 + k * 0.7;
        flipSw(i, true, t);
        scan(t + 0.15, 0.3);
        tl.fromTo("#zero", { x: 0 }, { x: 7, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut" }, t + 0.5);
        flipSw(i, false, t + 0.55);
      });
      tl.set("#of5", { display: "inline" }, 22.0);
      tl.fromTo("#of5", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 22.0);
      // 6 - none of five caught; every tick still green
      hide(["#swLab", "#result", "#caught"], 22.6, 0.2);
      tl.to("#pticks", { y: 326, duration: 0.45, ease: "power2.inOut" }, 22.6);
      show("#bigfig", 22.9, { scale: 0.5 }, 0.4);
      tl.to("#pticks", { outlineColor: "rgba(255,107,94,1)", duration: 0.3 }, 23.25);
      // 7 - why: nine of the ten check only this
      hide(["#sw", "#bigfig", "#pticks"], 25.1);
      show("#stripB", 25.5, { y: 40 }, 0.3);
      tl.fromTo("#flip", { opacity: 0, scale: 0.4, scaleX: 0.4 }, { opacity: 1, scale: 1.5, scaleX: 1.5, duration: 0.3, ease: inn }, 25.55);
      tl.to("#flip", { scaleX: 0, duration: 0.14, ease: "power1.in" }, 25.88);
      tl.set("#flip", { opacity: 0 }, 26.03);
      tl.fromTo("#code", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.22, ease: "power1.out" }, 26.03);
      [0, 1, 2].forEach((i) => tl.fromTo("#kl" + i, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 26.3 + i * 0.4));
      show("#codeCap", 26.2, { y: 14 }, 0.3);
      // 8 - a wrong fee passes all three gates; no gate asks about the amount
      hide(["#stripB", "#code", "#codeCap"], 29.1);
      tl.fromTo("#gates .gate", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.35, ease: inn, stagger: 0.1 }, 29.5);
      tl.fromTo("#gx", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 29.95);
      const TY = ${88 + 4 + DOOR / 2 - 28};
      tl.set("#token", { xPercent: -50, y: TY, x: ${X(CX[0])} }, 0);
      tl.set("#ptag", { xPercent: -50 }, 0);
      tl.fromTo("#token", { x: ${X(-170)}, opacity: 1 }, { x: ${X(CX[0])}, opacity: 1, duration: 0.6, ease: "power2.out", immediateRender: false }, 30.2);
      const light = (i, t) => {
        tl.to("#g" + i, { borderColor: G, backgroundColor: "rgba(108,196,160,0.1)", duration: 0.2 }, t);
        tl.to("#g" + i + " .gf", { color: "#ece9e3", duration: 0.2 }, t);
        tl.fromTo("#g" + i + " .gt", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t);
      };
      light(0, 30.8);
      tl.to("#token", { x: ${X(CX[1])}, duration: 0.5, ease: "power2.inOut" }, 31.0);
      light(1, 31.5);
      tl.to("#token", { x: ${X(CX[2])}, duration: 0.5, ease: "power2.inOut" }, 31.7);
      light(2, 32.2);
      tl.to("#token", { x: ${X(REST)}, duration: 0.6, ease: "power1.inOut" }, 32.8);
      tl.fromTo("#ptag", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, 33.4);
      // 9 - coverage: the gates fold to a strip; lines run against value checked
      tl.to("#gates .door", { height: 0, duration: 0.45, ease: "power2.inOut" }, 35.4);
      tl.to("#token", { y: 69, duration: 0.45, ease: "power2.inOut" }, 35.4);
      tl.to("#gates", { y: 530, duration: 0.45, ease: "power2.inOut" }, 35.4);
      show("#cov", 35.9, { y: 20 }, 0.3);
      [0, 1, 2].forEach((i) => {
        tl.to("#cc" + i, { backgroundColor: "rgba(108,196,160,0.16)", borderColor: G, duration: 0.2 }, 36.1 + i * 0.15);
        tl.fromTo("#ct" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(3)" }, 36.15 + i * 0.15);
      });
      tl.fromTo("#colBox", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 36.7);
      // 10 - the rule; ticks lose their fill; the stamp
      hide("#cov", 38.3);
      show("#oticks", 38.9, { y: 16 }, 0.3);
      tl.to(".ot", { backgroundColor: "rgba(108,196,160,0)", borderWidth: 2, duration: 0.4, stagger: 0.03 }, 39.2);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 39.8);
      // 11 - the final frame: built by STILL, then nothing moves but the rail
      tl.to("#stamp", { opacity: 0, scale: 0.5, rotation: 0, duration: 0.2, ease: out }, 41.6);
      hide(["#oticks", "#gates"], 41.6, 0.2);
      show("#deco", 41.65, { scale: 1.4 }, 0.25);
      show("#f1", 41.8, { y: 16 }, 0.2);
      show(["#f2", "#f3"], 42.0, { y: 16 }, 0.2);
      show("#f4", 42.2, { y: 16 }, 0.2);
      show(["#f5", "#f6"], 42.4, { y: 16 }, 0.2);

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
    h2: (t) => `${t}\n${c.cardTitle} · +10 ${c.plusUnit}\n${c.row1} · ${c.row2} · ${c.pill2}`,
    h4: (t) => `${t}\n${c.sw1}: ${c.result} · ${c.caught} 0`,
    h5: (t) => `${t}\n${c.oneAt}: ${c.result} · ${c.caught} 0 ${c.of5}`,
    h6: (t) => `${t}\n0 ${c.of5} · ${c.bigLabel}`,
    h7: (t) => `${t}\n${v.code.join("\n")}`,
    h9: (t) => `${t}\n${c.colA}: ${TICK} ${TICK} ${TICK} · ${c.colB}: – – –`,
  };
  const cues = [
    [0.1, 4.5, `${c.hook1}\n${c.hook2}\n${c.hook3}`],
  ];
  for (const [k, a, b] of HEADS) {
    if (k === "h4") cues.push([10.8, 15.1, `${c.sender}: ${c.qa} ${c.qb}\n${c.know}`]);
    if (k === "h10") {
      cues.push([a + 0.05, 41.5, `${c.h10}\n${c.stamp}`]);
      cues.push([41.6, 44.5, `${c.h10} ${c.stamp}\n${c.t1} · ${c.t2} · ${lang === "ar" ? c.t3 : "0 " + c.t3}\n${c.gateCap}`]);
      cues.push([44.6, D - 0.2, `${c.remedyCap}: ${c.remedy}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the review card with ten green ticks and all three hook lines.
export const coverAt = 3.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.6, 10.2, 15.4, 19.2, 22.6, 25.4, 29.4, 32.8, 35.4, 38.6, 41.6, 44.6, 49.6];
