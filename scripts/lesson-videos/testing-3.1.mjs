// Lesson video: Software Testing 3.1, "The retry test was green. The account was debited twice."
// Copy and numbers live in videos/lessons/testing-3.1.json.
import { W, H, esc, rgb, isoNum, iso } from "./kit.mjs";

const D = 50, STILL = 43; // nothing at all moves after STILL (no rail, no background drift)
// Headline beats: [key, start, end]. h1 (the hook) is on screen from frame 0 and is handled
// apart; h11 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4, 7], ["h3", 7, 11.5], ["h4", 11.5, 16], ["h5", 16, 18.5], ["h6", 18.5, 24], ["h7", 24, 29],
  ["h8", 29, 34], ["h9", 34, 38.5], ["h10", 38.5, 42], ["h11", 42, null],
];
// Headlines that build phrase by phrase: the time each phrase lands.
const PHRASES = { h3: [7.1, 9.2], h9: [34.2, 34.8, 35.4] };
// Word stagger where the script asks for a slower or faster build than the default 0.06 s.
const STAG = { h2: 0.05, h5: 0.05, h11: 0.02 };
const TICK = "✓", MINUS = "−";
const TW = 760; // lane track width: 936 minus the 176 px label column

const L = (s, cls = "") => `<bdi dir="ltr"${cls ? ` class="${cls}"` : ""}>${esc(s)}</bdi>`;
// Whole words (never letters). A parenthesised Latin phrase (an English gloss, or the code
// "(user, key)") stays one left-to-right token. marks: [[phrase, class]] gives a phrase its own class.
function hw(s, cls, marks = []) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.match(/\([A-Za-z][^)]*\)[.,،؟?!:]*|\S+/g), extra = t.map(() => "");
  for (const [phrase, k] of marks) {
    const a = phrase.split(/\s+/).filter(Boolean);
    for (let i = 0; a.length && i + a.length <= t.length; i++) {
      if (a.every((w, j) => strip(t[i + j]) === w)) { a.forEach((_, j) => { extra[i + j] += " " + k; }); break; }
    }
  }
  return t.map((w, i) => {
    const par = w.match(/^(\([A-Za-z][^)]*\))(.*)$/);
    if (par) return `<span class="${cls}${extra[i]}"><bdi dir="ltr"${par[1] === "(user, key)" ? ' class="mono code"' : ""}>${esc(par[1])}</bdi>${esc(par[2])}</span>`;
    const num = /\d/.test(w);
    return `<span class="${cls}${num ? " num" : ""}${extra[i]}">${num ? isoNum(esc(w)) : esc(w)}</span>`;
  }).join(" ");
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const O = rtl ? "100%" : "0%"; // transform origin on the start side
  const AMT = `${MINUS}250.00 QAR`;
  const icons = [`<span class="ic icOv"><u></u><u></u></span>`, `<span class="ic icLoop"><u></u><i></i></span>`, `<span class="ic icBal"><u></u><i></i></span>`];
  const headMarks = { h8: [["1", "one"]], h11: [[c.h11green, "acc"]] };
  const heads = HEADS.map(([k]) => {
    let inner;
    if (k === "h3") inner = `<span class="hl">${hw(c.h3[0], "w p0")}</span><span class="hl">${hw(c.h3[1], "w p1 acc")}</span>`;
    else if (k === "h8") { const cut = c.h8.indexOf(":") + 1; inner = `<span class="hl">${hw(c.h8.slice(0, cut), "w")}</span><span class="hl">${hw(c.h8.slice(cut).trim(), "w", headMarks.h8)}</span>`; }
    else if (k === "h9") inner = c.h9.map((p, i) => `<span class="h9r"><span class="w p${i}">${icons[i]}</span><span>${hw(p, `w p${i}`)}</span></span>`).join("");
    else inner = hw(c[k], "w", headMarks[k] || []);
    return `<h2 class="head" id="${k}">${inner}</h2>`;
  }).join("\n        ");
  const chip = `<span>${esc(c.chip)}</span> <i class="tk">${TICK}</i>`;
  const segs = `<i class="seg s0"></i><i class="seg s1"></i><i class="seg s2"></i>`;
  const dots = Array.from({ length: 900 }, (_, i) => `<i class="d9"${i === 274 ? ' id="dred"' : ""}></i>`).join("");
  const cells = Array.from({ length: 100 }, (_, i) => `<i class="c1" id="ce${i}"></i>`).join("");
  // Before, then after: right to left in Arabic with a mirrored arrow; each figure stays left to right.
  const balPair = `<bdi dir="ltr" class="mono">100,000.00</bdi> <span class="mono arr">${rtl ? "←" : "→"}</span> <bdi dir="ltr" class="mono"><span id="balN">100,000.00</span> QAR</bdi>`;
  const fcard = (id, cls, title, codes, n, bal) => `<div class="fcard ${cls}" id="${id}"><div class="fmini ${cls}"><u></u><u></u>${cls === "b" ? "<em></em>" : ""}</div><b>${esc(title)}</b><span class="mono">${L(codes)}</span><span>${iso(n)}</span><strong class="mono">${L(bal)}</strong></div>`;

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
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .bad { color: var(--bad); } .good { color: var(--good); }
      .acc { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head .code { font-size: 0.86em; font-weight: 500; letter-spacing: 0; color: var(--c); }
      .hl { display: block; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; font-weight: 500; }
      .gchip { border-radius: 999px; border: 3px solid var(--good); background: rgba(108,196,160,0.12); color: var(--good); font-weight: 800; white-space: nowrap; }
      /* 1 - the hook: headline, green chip, the test account with two debits */
      #hook { position: absolute; left: 72px; right: 72px; top: 190px; display: flex; flex-direction: column; align-items: flex-start; }
      #h1 { position: static; opacity: 1; }
      #chipBig { margin-top: 40px; padding: 12px 28px; font-size: ${rtl ? 38 : 40}px; }
      .led { align-self: stretch; border-radius: 28px; border: 3px solid var(--line); background: var(--panel); padding: 28px 34px 34px; }
      .led small { display: block; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); }
      .lrow { margin-top: 24px; height: 226px; border-radius: 20px; border: 3px solid #4a505b; background: #131519; display: flex; align-items: center; justify-content: center; font-size: 76px; white-space: nowrap; }
      .lrow.r { border-color: var(--bad); color: var(--bad); background: #1d1517; }
      #led1 { margin-top: 52px; }
      /* 2 - the person */
      #h2 { top: 470px; font-size: ${rtl ? 78 : 88}px; line-height: ${rtl ? 1.4 : 1.12}; }
      /* 3 - the guess */
      #route { ${S}: 72px; top: 474px; font-size: 36px; color: var(--muted); }
      .tok { top: 540px; width: 452px; height: 140px; border-radius: 28px; border: 3px solid var(--ink); background: var(--panel); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 46 : 46}px; font-weight: 800; }
      #tok1 { ${S}: 72px; } #tok2 { ${E}: 72px; }
      #conn { left: 298px; right: 298px; top: 680px; height: 62px; border: 3px solid var(--warn); border-top: 0; border-radius: 0 0 16px 16px; }
      #keyWrap { left: 72px; right: 72px; top: 704px; display: flex; flex-direction: column; align-items: center; gap: 14px; opacity: 1; }
      #keyChip { padding: 12px 28px; border-radius: 16px; border: 3px solid var(--warn); background: #1f1b12; color: var(--warn); font-size: 36px; white-space: nowrap; opacity: 0; }
      #keyCap { font-size: 31px; font-weight: 600; color: var(--muted); opacity: 0; }
      #qmark { left: 72px; right: 72px; top: ${rtl ? 924 : 840}px; text-align: center; font-family: ${rtl ? '"Plex Arabic"' : '"Inter"'}, sans-serif; font-size: ${rtl ? 236 : 300}px; line-height: ${rtl ? 1 : 1.1}; font-weight: ${rtl ? 600 : 800}; color: var(--c); }
      /* 4-6 - the two lanes */
      #lanes { left: 72px; right: 72px; top: 480px; height: 560px; }
      #lanes > * { position: absolute; }
      #colh { inset-inline-start: 176px; inset-inline-end: 0; top: 0; height: 88px; display: flex; gap: 6px; align-items: flex-end; }
      #colh span { flex: 1; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 1.25; font-weight: 600; opacity: 0; text-wrap: balance; }
      .llab { inset-inline-start: 0; height: 116px; line-height: 116px; font-size: ${rtl ? 34 : 32}px; font-weight: 600; white-space: nowrap; }
      .track { inset-inline-start: 176px; inset-inline-end: 0; height: 116px; border-radius: 16px; background: rgba(27,30,36,0.7); border: 2px solid var(--line); }
      .bar { position: absolute; inset-inline-start: 0; top: 0; bottom: 0; width: 300px; display: flex; gap: 0; border-radius: 14px; overflow: hidden; background: var(--c); }
      .seg { flex: 1; display: block; background: var(--c); }
      .rc { height: 56px; line-height: 50px; padding: 0 18px; border-radius: 14px; border: 3px solid var(--good); background: #14201c; color: var(--ink); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      #rc1 { top: 230px; inset-inline-start: 176px; } #rc2 { top: 450px; inset-inline-start: 556px; }
      .r201 { height: 60px; line-height: 54px; padding: 0 22px; border-radius: 14px; border: 3px solid var(--bad); background: #24161a; color: var(--bad); font-size: 36px; opacity: 0; inset-inline-end: 0; }
      #ra { top: 228px; } #rb { top: 448px; }
      #dash { inset-inline-start: 173px; top: 78px; height: 380px; width: 0; border-inline-start: 4px dashed var(--warn); opacity: 0; }
      #mkBox { inset-inline-start: 170px; top: 92px; width: 261px; height: 352px; border-radius: 18px; border: 4px solid var(--warn); opacity: 0; }
      #mkWrap { inset-inline-start: 176px; top: 240px; width: 249px; display: flex; justify-content: center; }
      #mk { padding: 6px 16px 8px; border-radius: 12px; border: 3px solid var(--warn); background: #1f1b12; color: var(--warn); font-size: ${rtl ? 32 : 30}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #band { inset-inline-start: 428px; top: 92px; width: 255px; height: 352px; background: rgba(242,184,75,0.1); border-inline: 4px solid var(--warn); opacity: 0; }
      #brk { inset-inline-start: 428px; top: 452px; width: 255px; height: 24px; border: 4px solid var(--warn); border-top: 0; border-radius: 0 0 12px 12px; opacity: 0; }
      #gapWrap { inset-inline-start: 428px; top: 480px; width: 255px; display: flex; justify-content: center; }
      #gapL { font-size: ${rtl ? 36 : 36}px; font-weight: 800; color: var(--warn); white-space: nowrap; opacity: 0; }
      #axis { inset-inline-start: 176px; inset-inline-end: 0; top: 548px; height: 4px; background: #6b7280; transform-origin: ${O} 50%; }
      #axis i { position: absolute; inset-inline-end: 0; top: -9px; width: 22px; height: 22px; border-top: 4px solid #6b7280; border-inline-end: 4px solid #6b7280; transform: rotate(${rtl ? -45 : 45}deg); display: block; }
      #bal4 { left: 72px; right: 72px; top: 1058px; height: 104px; border-radius: 20px; border: 3px solid var(--line); background: var(--panel); display: flex; align-items: center; justify-content: space-between; padding: 0 26px; font-size: 36px; white-space: nowrap; }
      #deb4 { padding: 6px 18px; border-radius: 12px; border: 3px solid #4a505b; background: #131519; opacity: 0; }
      #tick4 { left: 72px; right: 72px; top: 1186px; display: flex; justify-content: center; }
      #tick4 .gchip { padding: 8px 26px; font-size: ${rtl ? 36 : 38}px; }
      /* 5 - the question */
      #h5 { font-size: ${rtl ? 72 : 80}px; }
      /* 7 - the result: compact lanes, the test account again, the balance */
      #mini { left: 72px; right: 72px; top: 452px; }
      .mrow { display: flex; align-items: center; gap: 16px; height: 62px; margin-bottom: 10px; }
      .mbar { flex: 1; display: flex; gap: 6px; height: 40px; }
      .mbar i { flex: 1; display: block; border-radius: 10px; background: var(--c); }
      .mbar i:last-child { background: rgba(108,196,160,0.15); box-shadow: inset 0 0 0 4px var(--good); }
      .r201s { height: 56px; line-height: 50px; padding: 0 20px; border-radius: 14px; border: 3px solid var(--bad); background: #24161a; color: var(--bad); font-size: 34px; }
      #led7 { left: 72px; right: 72px; top: 620px; padding: 18px 28px 24px; }
      #led7 .lrow { height: 92px; margin-top: 14px; font-size: 46px; }
      #row7b { opacity: 0; }
      #bal7 { left: 72px; right: 72px; top: 952px; border-radius: 28px; border: 3px solid var(--bad); background: #1d1517; padding: 16px 30px 20px; opacity: 1; visibility: hidden; }
      .brow { display: flex; align-items: center; justify-content: space-between; opacity: 0; white-space: nowrap; }
      .brow small { font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); }
      #exp7 b { position: relative; font-size: 58px; line-height: 84px; color: var(--muted); }
      #strike { position: absolute; left: -10px; right: -10px; top: 50%; height: 6px; margin-top: -3px; border-radius: 3px; background: var(--bad); transform-origin: 0% 50%; display: block; }
      #act7 b { font-size: 92px; line-height: 128px; color: var(--bad); }
      /* 8 - 900 trials */
      #grid9 { left: 180px; top: 452px; width: 720px; display: grid; grid-template-columns: repeat(30, 24px); opacity: 1; }
      .d9 { width: 14px; height: 14px; margin: 5px; border-radius: 50%; background: var(--c); display: block; opacity: 0; }
      #callout { position: absolute; height: 0; transform-origin: 0 0; }
      #callout i { display: block; height: 4px; margin-top: -2px; border-radius: 2px; background: var(--bad); transform-origin: 0% 50%; opacity: 0; }
      #h8 .one { color: var(--bad); }
      #sub { left: 72px; right: 72px; top: 1190px; text-align: center; font-size: ${rtl ? 36 : 35}px; line-height: 1.35; font-weight: 600; text-wrap: balance; }
      /* 9 - the test that can see it */
      #h9 { top: 210px; }
      .h9r { display: flex; align-items: center; gap: 26px; height: 124px; }
      .ic { position: relative; width: 84px; height: 64px; display: block; }
      .ic u, .ic i { position: absolute; display: block; }
      .icOv u { width: 54px; height: 18px; border-radius: 6px; background: var(--c); }
      .icOv u:first-child { inset-inline-start: 2px; top: 10px; } .icOv u:last-child { inset-inline-start: 28px; top: 36px; }
      .icLoop u { left: 16px; top: 6px; width: 52px; height: 52px; border-radius: 50%; border: 7px solid var(--c); border-right-color: transparent; }
      .icLoop i { left: 47px; top: 6px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-top: 16px solid var(--c); transform: rotate(-45deg); }
      .icBal u { left: 6px; top: 10px; width: 72px; height: 44px; border-radius: 10px; border: 6px solid var(--c); }
      .icBal i { left: 22px; top: 29px; width: 40px; height: 6px; border-radius: 3px; background: var(--c); }
      #strip { left: 72px; right: 72px; top: 700px; display: grid; grid-template-columns: repeat(50, 1fr); gap: 12px 4px; }
      .c1 { height: 76px; border-radius: 5px; border: 2px solid #4a505b; display: block; }
      #fail { left: 72px; right: 72px; top: 940px; padding: 40px 40px 44px; border-radius: 22px; border: 4px solid var(--bad); background: #0e1014; color: var(--bad); font-size: 64px; white-space: nowrap; text-align: ${S}; }
      #note { left: 72px; right: 72px; top: 1150px; font-size: ${rtl ? 34 : 33}px; font-weight: 600; color: var(--muted); }
      /* 10 - the real fix */
      #boxes { left: 72px; right: 72px; top: 590px; display: flex; gap: 33px; opacity: 1; }
      .pbox { position: relative; flex: 1; height: 230px; border-radius: 24px; border: 3px solid #6b7280; background: var(--panel); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 46 : 44}px; font-weight: 800; opacity: 0; }
      #pb0 { border-color: var(--good); }
      #lockTab { position: absolute; inset-inline-start: 26px; top: -57px; height: 57px; line-height: 50px; padding: 0 24px; border-radius: 14px 14px 0 0; border: 3px solid var(--good); border-bottom: 0; background: #14201c; color: var(--good); font-size: ${rtl ? 34 : 34}px; font-weight: 800; opacity: 0; }
      #pconn { left: 72px; right: 72px; top: 823px; height: 100px; display: flex; gap: 33px; }
      #pconn i { flex: 1; display: block; background: linear-gradient(#4a505b, #4a505b) center / 4px 100% no-repeat; }
      #dbbar { left: 72px; right: 72px; top: 923px; height: 230px; border-radius: 26px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.1); display: flex; align-items: center; justify-content: space-between; padding: 0 40px; }
      #dbbar > span { font-size: ${rtl ? 46 : 46}px; font-weight: 800; }
      #uniq { padding: 14px 26px; border-radius: 16px; border: 3px solid var(--c); background: #131519; color: var(--c); font-size: 38px; white-space: nowrap; opacity: 0; }
      /* 11 - the final frame: the whole lesson */
      #h11 { top: 172px; text-align: center; font-size: ${rtl ? 54 : 60}px; }
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 350 : 334}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 24 : 18}px; }
      #final > * { opacity: 0; }
      #f1 { opacity: 1; display: flex; gap: 24px; align-self: stretch; }
      .fcard { flex: 1; opacity: 0; padding: 18px 26px 16px; border-radius: 22px; background: #15171c; border: 3px solid #4a505b; border-inline-start-width: 12px; }
      .fcard.g { border-color: var(--good); } .fcard.b { border-color: var(--bad); }
      .fcard b { display: block; margin-top: 12px; font-size: ${rtl ? 38 : 38}px; line-height: 1.25; font-weight: 800; }
      .fcard span { display: block; font-size: ${rtl ? 34 : 34}px; line-height: 1.32; font-weight: 600; text-align: ${S}; }
      .fcard strong { display: block; font-size: 46px; line-height: 1.25; text-align: ${S}; }
      .fcard.g strong { color: var(--good); } .fcard.b strong { color: var(--bad); }
      .fmini { position: relative; height: 58px; }
      .fmini u { position: absolute; display: block; height: 20px; border-radius: 6px; background: var(--c); }
      .fmini.g u:nth-of-type(1) { inset-inline-start: 0; top: 4px; width: 38%; } .fmini.g u:nth-of-type(2) { inset-inline-start: 48%; top: 34px; width: 38%; }
      .fmini.b u:nth-of-type(1) { inset-inline-start: 0; top: 4px; width: 66%; } .fmini.b u:nth-of-type(2) { inset-inline-start: 0; top: 34px; width: 66%; }
      .fmini em { position: absolute; inset-inline-start: 21%; top: -3px; width: 24%; height: 64px; border: 4px solid var(--warn); border-radius: 8px; background: rgba(242,184,75,0.14); display: block; }
      #f2 { padding: 8px 26px 10px; border-radius: 999px; border: 3px solid var(--warn); background: rgba(242,184,75,0.1); color: var(--warn); font-size: ${rtl ? 33 : 33}px; font-weight: 800; white-space: nowrap; }
      #f2 .num { color: var(--warn); }
      #f3 { display: flex; align-items: center; justify-content: center; gap: 12px; white-space: nowrap; font-size: ${rtl ? 34 : 34}px; }
      #f3 b, #f4 b { font-weight: 800; color: var(--c); }
      #f3 span { padding: 7px 18px 9px; border-radius: 999px; border: 2px solid var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      #f4 { font-size: ${rtl ? 33 : 32}px; line-height: 1.36; font-weight: 600; text-align: center; text-wrap: balance; }
      #f4 .mono { color: var(--c); white-space: nowrap; }
      .ask { align-self: stretch; text-align: center; padding: 16px 24px 18px; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 42 : 42}px; line-height: 1.25; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 9px; }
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

        <div id="hook">
          <h2 class="head" id="h1"><span class="hl">${esc(c.h1a)}</span><span class="hl bad">${esc(c.h1b)}</span></h2>
          <div class="gchip" id="chipBig">${chip}</div>
          <div class="led" id="led1">
            <small>${esc(c.acct)}</small>
            <div class="lrow mono" id="row1">${AMT} · 201</div>
            <div class="lrow mono r" id="row2">${AMT} · 201</div>
          </div>
        </div>
        ${heads}

        <div class="abs mono" id="route">${esc(v.route)}</div>
        <div class="abs tok" id="tok1"><span>${esc(c.req)} ${L("1")}</span></div>
        <div class="abs tok" id="tok2"><span>${esc(c.req)} ${L("2")}</span></div>
        <div class="abs" id="conn"></div>
        <div class="abs" id="keyWrap"><span class="mono" id="keyChip">${esc(v.keyChip)}</span>${c.keyCap ? `<span id="keyCap">${esc(c.keyCap)}</span>` : ""}</div>
        <div class="abs" id="qmark">${rtl ? "؟" : "?"}</div>

        <div class="abs" id="lanes">
          <div id="colh">${c.cols.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <div class="llab" style="top:100px">${esc(c.req)} ${L("1")}</div>
          <div class="llab" style="top:320px">${esc(c.req)} ${L("2")}</div>
          <div class="track" style="top:100px"><div class="bar" id="bar1">${segs}</div></div>
          <div class="track" style="top:320px"><div class="bar" id="bar2">${segs}</div></div>
          <div class="rc" id="rc1">${L("201", "mono")} · ${esc(c.res1)}</div>
          <div class="rc" id="rc2">${L("200", "mono")} · ${esc(c.res2)}</div>
          <div class="r201 mono" id="ra">201</div>
          <div class="r201 mono" id="rb">201</div>
          <div id="dash"></div>
          <div id="band"></div>
          <div id="mkBox"></div>
          <div id="mkWrap"><span id="mk">${esc(c.notYet)}</span></div>
          <div id="brk"></div>
          <div id="gapWrap"><span id="gapL">${esc(c.gap)}</span></div>
          <div id="axis"><i></i></div>
        </div>
        <div class="abs" id="bal4"><span class="mono" id="deb4">${AMT}</span><span>${balPair}</span></div>
        <div class="abs" id="tick4"><div class="gchip">${chip}</div></div>

        <div class="abs" id="mini">
          <div class="mrow"><div class="mbar"><i></i><i></i><i></i></div><span class="r201s mono">201</span></div>
          <div class="mrow"><div class="mbar"><i></i><i></i><i></i></div><span class="r201s mono">201</span></div>
        </div>
        <div class="abs led" id="led7">
          <small>${esc(c.acct)}</small>
          <div class="lrow mono">${AMT}</div>
          <div class="lrow mono r" id="row7b">${AMT}</div>
        </div>
        <div class="abs" id="bal7">
          <div class="brow" id="exp7"><small>${esc(c.exp)}</small><b class="mono">99,750.00<i id="strike"></i></b></div>
          <div class="brow" id="act7"><small>${esc(c.act)}</small><b class="mono">99,500.00 QAR</b></div>
        </div>

        <div class="abs" id="grid9">${dots}</div>
        <div id="callout"><i id="calloutL"></i></div>
        <div class="abs" id="sub">${rtl ? esc(c.sub).replace(": ", ":<br>") : esc(c.sub)}</div>

        <div class="abs" id="strip">${cells}</div>
        <div class="abs mono" id="fail">${esc(v.fail)}</div>
        <div class="abs" id="note">${esc(c.note)}</div>

        <div class="abs" id="boxes">
          <div class="pbox" id="pb0"><span id="lockTab">${esc(c.lock)}</span><span>${esc(c.proc)}</span></div>
          <div class="pbox" id="pb1"><span>${esc(c.proc)}</span></div>
          <div class="pbox" id="pb2"><span>${esc(c.proc)}</span></div>
        </div>
        <div class="abs" id="pconn"><i></i><i></i><i></i></div>
        <div class="abs" id="dbbar"><span>${esc(c.db)}</span><span class="mono" id="uniq">${esc(v.uniq)}</span></div>

        <div id="final">
          <div id="f1">
            ${fcard("fc1", "g", c.cA, "201 + 200", c.cAn, "99,750.00")}
            ${fcard("fc2", "b", c.cB, "201 + 201", c.cBn, "99,500.00")}
          </div>
          <div id="f2">${iso(c.fNum)}</div>
          <div id="f3"><b>${esc(c.fTestCap)}</b>${c.fT.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <div id="f4"><b>${esc(c.fFixCap)}</b> ${esc(c.fFixA)} ${L("(user, key)", "mono")}. ${esc(c.fFixB)}</div>
          <div class="ask" id="f5">${esc(c.ask)}</div>
          <div class="meta" id="f6">
            <span class="chip">${iso(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>
      </div>
    </div>
    <script>
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)}, PHRASES = ${JSON.stringify(PHRASES)}, STAG = ${JSON.stringify(STAG)}, sgn = ${sgn};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, dur = 0.3) => tl.fromTo(sel, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: dur, ease: "back.out(2.4)" }, t);
      const C = "${v.color}", GOOD = "#6cc4a0", BAD = "#ff6b5e", OFF = "#262a32";

      // The callout from the red dot to the "1" in the headline: layout positions, so the
      // words' entrance transforms do not move it; placed again once the fonts are in.
      const at = (el) => { let x = 0, y = 0, e = el; while (e && e.id !== "stage") { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
      function place() {
        const a = at(document.getElementById("dred")), b = at(document.querySelector("#h8 .one"));
        const x1 = a.x + a.w / 2, y1 = a.y + a.h / 2, x2 = b.x + b.w / 2, y2 = b.y + b.h + 2;
        const s = document.getElementById("callout").style;
        s.left = x1 + "px"; s.top = y1 + "px"; s.width = Math.hypot(x2 - x1, y2 - y1) + "px";
        s.transform = "rotate(" + Math.atan2(y2 - y1, x2 - x1) + "rad)";
      }
      place();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

      // The background settles with the final frame: no drift after STILL, and no progress rail.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        const st = STAG[k] || 0.06;
        tl.set("#" + k, { opacity: 1 }, a);
        if (PHRASES[k]) PHRASES[k].forEach((t, i) => tl.fromTo("#" + k + " .p" + i, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, t));
        else tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: k === "h11" ? 0.2 : 0.28, ease: inn, stagger: st }, a + (k === "h11" ? 0 : 0.1));
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: headline, green chip and the first debit are there from the first frame.
      tl.fromTo("#hook", { y: 14 }, { y: 0, duration: 0.25, ease: inn }, 0);
      tl.fromTo("#row2", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.8)" }, 0.5);
      tl.fromTo("#row2", { boxShadow: "0 0 0 0px rgba(255,107,94,0.5)" }, { boxShadow: "0 0 0 16px rgba(255,107,94,0)", duration: 0.5, ease: "power1.out", immediateRender: false }, 0.8);
      tl.to(["#row1", "#row2"], { scale: 1.035, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.inOut" }, 3.0);
      tl.to("#led1", { scale: 0.5, y: -260, opacity: 0, transformOrigin: "50% 0%", duration: 0.28, ease: out }, 3.7);
      hide(["#h1", "#chipBig"], 3.72, 0.22);
      // 2 - the person: one headline (the HEADS loop), nothing else.
      // 3 - the guess: two identical requests, one key
      show("#tok1", 7.2, { scale: 0.8 }, 0.35);
      show("#route", 7.3, { y: 14 }, 0.3);
      show("#tok2", 7.5, { scale: 0.8 }, 0.35);
      tl.fromTo("#conn", { opacity: 0, scaleY: 0, transformOrigin: "50% 0%" }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 8.2);
      pop("#keyChip", 8.35);
      ${c.keyCap ? `show("#keyCap", 8.6, { y: 10 }, 0.3);` : ""}
      pop("#qmark", 9.3, 0.4);
      tl.to("#qmark", { scale: 1.18, duration: 0.22, yoyo: true, repeat: 1, ease: "power1.inOut" }, 10.1);
      hide("#qmark", 11.2);
      // 4 - in sequence: one bar, a gap, then the other
      hide(["#route", "#conn", "#keyWrap"], 11.5, 0.2);
      tl.to("#tok1", { y: 60, scale: 0.6, opacity: 0, duration: 0.2, ease: out }, 11.5);
      tl.to("#tok2", { y: 270, scale: 0.6, opacity: 0, duration: 0.2, ease: out }, 11.5);
      show("#lanes", 11.72, { y: 20 }, 0.25);
      tl.fromTo("#axis", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: inn }, 11.6);
      tl.set("#bar2", { x: 380 * sgn }, 0);
      tl.fromTo("#bar1", { scaleX: 0, transformOrigin: "${O} 50%" }, { scaleX: 1, duration: 0.6, ease: "power1.inOut" }, 11.8);
      pop("#rc1", 12.4, 0.25);
      tl.fromTo("#bar2", { scaleX: 0, transformOrigin: "${O} 50%" }, { scaleX: 1, duration: 0.55, ease: "power1.inOut" }, 12.55);
      pop("#rc2", 13.1, 0.25);
      show("#bal4", 13.3, { y: 20 }, 0.3);
      const bal = { v: 100000 }, balN = document.getElementById("balN");
      tl.to(bal, { v: 99750, duration: 0.5, ease: "power1.inOut", onUpdate: () => { balN.textContent = Math.round(bal.v).toLocaleString("en-US") + ".00"; } }, 13.5);
      show("#deb4", 13.4, { x: -80 * sgn }, 0.35);
      pop("#tick4", 14.0);
      hide(["#rc1", "#rc2", "#bal4", "#tick4"], 15.8, 0.18);
      // 5 - the question; behind it Request 2 slides back under Request 1
      tl.to("#lanes", { opacity: 0.4, duration: 0.3 }, 16.0);
      tl.to("#bar2", { x: 0, duration: 1.45, ease: "power2.inOut" }, 16.75);
      tl.to("#dash", { opacity: 1, duration: 0.25 }, 17.9);
      // 6 - the mechanism: look, transfer, record
      tl.to("#lanes", { opacity: 1, duration: 0.25 }, 18.5);
      tl.to("#dash", { opacity: 0, duration: 0.2 }, 18.75);
      tl.to(".bar", { width: ${TW}, gap: 6, backgroundColor: "rgba(0,0,0,0)", duration: 0.5, ease: "power2.inOut" }, 18.8);
      tl.fromTo(".seg", { backgroundColor: C, borderRadius: 0, boxShadow: "inset 0 0 0 0px #4a505b" }, { backgroundColor: OFF, borderRadius: 12, boxShadow: "inset 0 0 0 3px #4a505b", duration: 0.4, immediateRender: false }, 18.85);
      tl.to("#colh span", { opacity: 1, duration: 0.3, stagger: 0.12 }, 18.95);
      tl.to(".s0", { backgroundColor: C, boxShadow: "inset 0 0 0 0px #4a505b", duration: 0.3 }, 19.8);
      tl.fromTo("#mkBox", { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 19.9);
      pop("#mk", 20.0);
      tl.to(".s1", { backgroundColor: C, boxShadow: "inset 0 0 0 0px #4a505b", duration: 0.3 }, 21.0);
      tl.to("#mkBox", { opacity: 0, duration: 0.2 }, 20.95);
      tl.to("#band", { opacity: 1, duration: 0.3 }, 21.05);
      tl.fromTo("#brk", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: inn }, 21.1);
      pop("#gapL", 21.3);
      tl.to(["#brk", "#gapL"], { scale: 1.12, duration: 0.2, yoyo: true, repeat: 3, ease: "power1.inOut" }, 21.7);
      tl.to("#band", { backgroundColor: "rgba(242,184,75,0.26)", duration: 0.2, yoyo: true, repeat: 3, ease: "power1.inOut" }, 21.7);
      tl.to(".s2", { backgroundColor: "rgba(108,196,160,0.15)", boxShadow: "inset 0 0 0 4px " + GOOD, duration: 0.3 }, 22.6);
      hide(["#mk", "#band", "#brk", "#gapL"], 23.8, 0.18);
      // 7 - the result: 201 and 201, the test account again, the balance
      pop("#ra", 24.2);
      pop("#rb", 24.2);
      tl.to("#lanes", { y: -70, opacity: 0, duration: 0.2, ease: out }, 24.62);
      show("#mini", 24.85, { y: 50 }, 0.3);
      show("#led7", 25.0, { y: -40, scale: 0.8 }, 0.35);
      tl.fromTo("#row7b", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.8)" }, 25.4);
      tl.set("#bal7", { visibility: "visible" }, 26.2);
      tl.fromTo("#bal7", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 26.2);
      tl.to("#exp7", { opacity: 1, duration: 0.25 }, 26.25);
      tl.fromTo("#strike", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 26.6);
      tl.fromTo("#act7", { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 27.0);
      hide(["#mini", "#led7", "#bal7"], 28.8, 0.18);
      // 8 - the sting: 900 trials, one red
      tl.fromTo(".d9", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: inn, stagger: { grid: [30, 30], from: 0, amount: 0.8 } }, 29.2);
      tl.to("#dred", { backgroundColor: BAD, scale: 1.6, boxShadow: "0 0 0 5px rgba(255,107,94,0.35)", duration: 0.3, ease: "back.out(3)" }, 30.5);
      tl.set("#calloutL", { opacity: 1 }, 30.7);
      tl.fromTo("#calloutL", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, 30.7);
      tl.to("#h8 .one", { scale: 1.35, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.inOut" }, 31.1);
      show("#sub", 31.0, { y: 16 }, 0.3);
      hide(["#sub", "#calloutL"], 33.75, 0.15);
      tl.to("#grid9", { scaleY: 0.12, opacity: 0, transformOrigin: "50% 26%", duration: 0.24, ease: out }, 33.75);
      // 9 - the test that can see it: 100 attempts, the seventh fails
      show("#strip", 34.1, { scaleY: 0.3 }, 0.35);
      for (let i = 0; i < 6; i++) tl.to("#ce" + i, { backgroundColor: GOOD, borderColor: GOOD, duration: 0.08 }, 35.2 + i * 0.1);
      tl.to("#ce6", { backgroundColor: BAD, borderColor: BAD, scaleY: 1.3, duration: 0.2, ease: "back.out(3)" }, 35.9);
      show("#fail", 36.1, { y: -20 }, 0.3);
      show("#note", 36.4, { y: 12 }, 0.3);
      hide(["#strip", "#fail", "#note"], 38.3, 0.18);
      // 10 - the real fix: a lock covers one process; the constraint sits under all of them
      ["#pb0", "#pb1", "#pb2"].forEach((s, i) => show(s, 38.7 + i * 0.15, { y: 24 }, 0.3));
      show("#lockTab", 39.2, { y: 16 }, 0.3);
      show("#dbbar", 39.6, { y: 90 }, 0.45);
      tl.fromTo("#pconn", { opacity: 0, scaleY: 0, transformOrigin: "50% 100%" }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 39.85);
      pop("#uniq", 40.0);
      hide(["#boxes", "#pconn", "#dbbar"], 41.76, 0.2);
      // 11 - the final frame: built by 43.0, then completely still
      [["#fc1", 42.15], ["#fc2", 42.3], ["#f2", 42.45], ["#f3", 42.55], ["#f4", 42.65], ["#f5", 42.72], ["#f6", 42.78]].forEach(([s, t]) => show(s, t, { y: 16 }, 0.2));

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
  const head = (k) => (Array.isArray(c[k]) ? c[k].join(" ") : c[k]);
  const lr = (s) => (ar ? `⁦${s}⁩` : s); // code and amounts stay left to right in an Arabic line
  const arrow = ar ? "←" : "→"; // "→" is not mirrored in a right-to-left caption line
  const amt = lr(`${MINUS}250.00 QAR`);
  const fix = (s) => s.replace("(user, key)", lr("(user, key)"));
  const chip = `${c.chip} ${TICK}`;
  const extra = {
    h3: (t) => `${t}\n${lr(v.route)} · ${lr(v.keyChip)}${c.keyCap ? `\n${c.keyCap}` : ""}`,
    h4: (t) => `${t}\n${lr("201")} · ${c.res1} · ${lr("200")} · ${c.res2}`,
    h4b: (t) => `${t}\n${lr("201")} · ${c.res1} · ${lr("200")} · ${c.res2}\n${amt} · ${lr("100,000.00")} ${arrow} ${lr("99,750.00 QAR")} · ${chip}`,
    h6: (t) => `${t}\n${c.cols.join(" · ")}\n${c.notYet} · ${c.gap}`,
    h7: (t) => `${t}\n${lr("201")} / ${lr("201")} · ${c.acct}: ${amt} / ${amt}\n${c.exp}: ${lr("99,750.00")} · ${c.act}: ${lr("99,500.00 QAR")}`,
    h8: (t) => `${t}\n${c.sub}`,
    h9b: (t) => `${t}\n${lr(v.fail)}\n${c.note}`,
    h10: (t) => `${fix(t)}\n${c.proc} (${c.lock}) · ${c.proc} · ${c.proc}\n${c.db}: ${lr(v.uniq)}`,
  };
  // Cues that grow in two steps: the time the second part comes on screen.
  const SPLIT = { h4: 13.3, h9: 36.1 };
  const cues = [[0.1, 3.9, `${c.h1a}\n${c.h1b}\n${chip} · ${c.acct}: ${amt} · ${lr("201")} / ${amt} · ${lr("201")}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h11") {
      cues.push([a + 0.05, 45.9, `${c.h11}\n${c.cA}: ${lr("201 + 200")} · ${c.cAn} · ${lr("99,750.00")}\n${c.cB}: ${lr("201 + 201")} · ${c.cBn} · ${lr("99,500.00")}\n${c.fNum}`]);
      cues.push([46.0, D - 0.2, `${c.fTestCap} ${c.fT.join(" · ")}\n${c.fFixCap} ${c.fFixA} ${lr("(user, key)")}. ${c.fFixB}\n${c.ask}`]);
      continue;
    }
    const one = extra[k] || ((t) => t);
    if (SPLIT[k]) { cues.push([a + 0.05, SPLIT[k], one(head(k))]); cues.push([SPLIT[k], b - 0.1, extra[k + "b"](head(k))]); }
    else cues.push([a + 0.05, b - 0.1, one(head(k))]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the hook, complete: green retry test, "debited twice" in red, the two debits.
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
// The final frame is two segments: the rule (built by 43.0), then the question to ask.
export const SEGMENTS = [0, 4, 7, 11.5, 16, 18.5, 24, 29, 34, 38.5, 42, 44.5, D];
