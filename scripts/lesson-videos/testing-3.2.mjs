// Lesson video: Software Testing 3.2, "She sent 250. Her account lost 500."
// Copy and numbers live in videos/lessons/testing-3.2.json.
import { W, H, esc, rgb, isoNum, iso } from "./kit.mjs";

const D = 49, STILL = 42.4; // nothing moves after STILL except the progress rail
// Headline beats: [key, start, end]. h1 (the hook) is on screen from frame 0 and is handled
// apart; h12 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 3.6, 7.2], ["h3", 7.2, 10.6], ["h4", 10.6, 14.8], ["h5", 14.8, 18.4], ["h6", 18.4, 21.8], ["h7", 21.8, 25.4],
  ["h8", 25.4, 29.2], ["h9", 29.2, 32.4], ["h10", 32.4, 35.6], ["h11", 35.6, 39.4], ["h12", 39.4, null],
];
// Headlines that build phrase by phrase: the time each phrase lands.
const PHRASES = { h3: [7.4, 8.2, 9.0], h11: [35.8, 36.5, 37.2] };
const TICK = "✓", CROSS = "✗", MINUS = "−";
const AMBER = "#f2b84b", VIOLET = "#b79cf5";

const L = (s, cls = "") => `<bdi dir="ltr"${cls ? ` class="${cls}"` : ""}>${esc(s)}</bdi>`;
// Amounts stay whole and left to right ("500 QAR" never splits around Arabic text).
const money = (s) => esc(s).replace(/\d[\d,]*(?:\s*QAR)?/g, (m) => `<bdi dir="ltr">${m}</bdi>`);
// Whole words (never letters). marks: [[phrase, class]] gives a phrase its own class.
function hw(s, cls, marks = []) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.split(/\s+/), extra = t.map(() => "");
  for (const [phrase, k] of marks) {
    const a = phrase.split(/\s+/).filter(Boolean);
    for (let i = 0; a.length && i + a.length <= t.length; i++) {
      if (a.every((w, j) => strip(t[i + j]) === w)) { a.forEach((_, j) => { extra[i + j] += " " + k; }); break; }
    }
  }
  return t.map((w, i) => {
    const num = /\d/.test(w);
    return `<span class="${cls}${num ? " num" : ""}${extra[i]}">${num ? isoNum(esc(w)) : esc(w)}</span>`;
  }).join(" ");
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const ARROW = rtl ? "←" : "→";
  const headMarks = { h9: [["2", "bad"]], h12: [[c.h12green, "good"], [c.h12red, "und"]] };
  const heads = HEADS.map(([k]) => {
    const inner = Array.isArray(c[k])
      ? c[k].map((p, i) => hw(p, `w p${i}${k === "h3" && i === c[k].length - 1 ? " acc" : ""}`)).join(" ")
      : hw(c[k], "w", headMarks[k] || []);
    const gloss = k === "h11" && c.e2e ? `<small class="gloss">${esc(c.e2e)}</small>` : "";
    return `<h2 class="head" id="${k}">${inner}${gloss}</h2>`;
  }).join("\n        ");
  const h1 = esc(c.h1).replace("250", `<bdi dir="ltr" class="num">250</bdi>`).replace("500", `<bdi dir="ltr" class="bad" id="n500">500</bdi>`);
  const chip = `<span>${esc(c.chip)}</span> <i class="tk">${TICK}</i>`;
  // The hook's big chip carries the term's gloss where the language needs one (first use only).
  const chipBig = `<span>${esc(c.chipFirst || c.chip)}</span> <i class="tk">${TICK}</i>`;
  const rips = (id) => `<i class="rip" id="${id}a"></i><i class="rip" id="${id}b"></i>`;
  const reqCard = (n, k, cls) => `<div class="abs rq" id="rq${n}"><span class="rqt">${esc(c.req)} ${L(n)} · ${L("250 QAR")} ·</span><span class="kchip ${cls}" id="kc${n}">${esc(c.key)} ${L(k)}</span><span class="valid" id="vd${n}"><i class="tk">${TICK}</i> ${esc(c.valid)}</span></div>`;
  const trRow = (n) => `<div class="trow" id="tr${n}"><span>${esc(c.transfer)} ${L(n)} · ${L("250")}</span><i class="tk">${TICK}</i></div>`;
  const keyShape = (k, cls, id) => `<div class="keyshape ${cls}" id="${id}"><b>${k}</b><i></i></div>`;
  // Before, then after: right to left in Arabic with a mirrored arrow; each number stays left to right.
  const balPair = rtl
    ? `<bdi dir="ltr" class="mono">12,000</bdi> <span class="mono">←</span> <bdi dir="ltr" class="mono bad">11,500</bdi>`
    : `<bdi dir="ltr" class="mono">12,000 → <span class="bad">11,500</span></bdi>`;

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --ka: ${AMBER}; --kb: ${VIOLET};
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
      .bad { color: var(--bad); } .good { color: var(--good); }
      .acc { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 236px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head .num.bad { color: var(--bad); }
      #h1 { opacity: 1; } #n500 { display: inline-block; }
      #h12 { top: 172px; text-align: center; font-size: ${rtl ? 54 : 60}px; }
      .und { text-decoration: underline; text-decoration-color: var(--bad); text-decoration-thickness: 5px; text-underline-offset: ${rtl ? 14 : 9}px; }
      .gloss { display: block; margin-top: 4px; font-size: 30px; line-height: 1.4; font-weight: 600; color: var(--muted); letter-spacing: 0; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .rip { position: absolute; left: 50%; top: 50%; width: 110px; height: 110px; margin: -55px 0 0 -55px; border-radius: 50%; border: 6px solid #ffffff; opacity: 0; display: block; }
      /* the API-tests chip: large in the hook, then parked under the tag to the end */
      .gchip { border-radius: 999px; border: 3px solid var(--good); background: rgba(108,196,160,0.12); color: var(--good); font-weight: 800; white-space: nowrap; }
      #chipBig { ${S}: 72px; top: 414px; padding: 12px 28px; font-size: ${rtl ? 38 : 40}px; }
      #park { position: absolute; ${S}: 72px; top: 160px; display: flex; align-items: center; gap: 18px; }
      #chipP { position: static; padding: 5px 18px; font-size: 30px; }
      .stamp { padding: 4px 20px 6px; border-radius: 12px; border: 4px solid var(--good); color: var(--good); background: #14201c; font-size: ${rtl ? 36 : 34}px; font-weight: 800; white-space: nowrap; }
      .stamp.r { border-color: var(--bad); color: var(--bad); background: #24161a; }
      #stChip { position: static; }
      /* 1 - the phone */
      #phone { left: 240px; top: 510px; width: 600px; height: 690px; opacity: 1; border-radius: 60px; border: 4px solid #4a505b; background: var(--panel); padding: 30px 44px 44px; display: flex; flex-direction: column; justify-content: space-between; }
      .notch { align-self: center; width: 150px; height: 14px; border-radius: 7px; background: #3a3f49; }
      .pname { display: flex; align-items: center; gap: 20px; font-size: ${rtl ? 46 : 46}px; font-weight: 800; }
      .pname i { width: 72px; height: 72px; border-radius: 50%; background: rgba(var(--c-rgb), 0.25); border: 3px solid var(--c); display: block; }
      .pbars i { display: block; height: 14px; border-radius: 7px; background: #323742; margin-top: 14px; }
      .pamt { height: 176px; border-radius: 22px; border: 3px solid var(--line); background: #131519; display: flex; align-items: center; justify-content: center; font-size: 94px; }
      .pbtn { position: relative; height: 120px; border-radius: 26px; background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; gap: 22px; font-family: "Inter", sans-serif; font-size: 46px; font-weight: 800; }
      .spin { width: 46px; height: 46px; border-radius: 50%; border: 7px solid rgba(19,21,25,0.25); border-top-color: #131519; display: block; }
      #badge { position: absolute; ${E}: -22px; top: -30px; padding: 2px 18px; border-radius: 999px; background: var(--bad); color: #131519; font-family: "Inter", sans-serif; font-size: 44px; font-weight: 800; opacity: 0; }
      .dup { left: 0; top: 0; padding: 2px 22px; border-radius: 16px; border: 3px solid var(--c); background: #131519; color: var(--c); font-size: 64px; }
      /* 2 - the balance */
      #bal { ${E}: 72px; top: 540px; width: 480px; height: 497px; border-radius: 30px; border: 3px solid var(--line); background: var(--panel); padding: 40px 36px; }
      #bal small { display: block; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); }
      #balNum { position: relative; height: 150px; margin-top: 26px; direction: ltr; }
      #balNum span { position: absolute; inset: 0; font-size: 106px; line-height: 150px; text-align: center; }
      #bal1 { opacity: 0; color: var(--bad); }
      #mcs { display: flex; justify-content: center; gap: 22px; margin-top: 46px; direction: ltr; }
      .mc { padding: 6px 20px; border-radius: 16px; border: 3px solid var(--bad); background: rgba(255,107,94,0.12); color: var(--bad); font-size: 50px; opacity: 0; }
      #balLine { left: 72px; right: 72px; top: 1066px; display: flex; flex-direction: column; align-items: center; }
      #balLine .pair { font-size: 56px; line-height: 70px; }
      #brk { width: 520px; height: 22px; border: 4px solid var(--bad); border-top: 0; border-radius: 0 0 12px 12px; margin-top: 4px; }
      #brkN { font-size: 56px; line-height: 70px; color: var(--bad); }
      /* 3 - Nada's green bar over Alice's loss */
      #nada { left: 72px; right: 72px; top: 520px; height: 412px; border-radius: 30px; border: 3px solid var(--good); background: #15201c; padding: 44px 44px; }
      .nhead { display: flex; align-items: center; gap: 24px; font-size: ${rtl ? 46 : 46}px; font-weight: 800; }
      .nhead i { width: 96px; height: 96px; border-radius: 50%; background: rgba(108,196,160,0.2); border: 4px solid var(--good); color: var(--good); font-style: normal; font-size: 50px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      .nbar { position: relative; height: 150px; margin-top: 50px; border-radius: 28px; background: #0f1512; border: 3px solid #2f4a40; overflow: hidden; }
      #nfill { position: absolute; inset: 0; background: var(--good); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .nlbl { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 40px; color: #10231c; font-size: ${rtl ? 56 : 58}px; font-weight: 800; }
      .nlbl span, .nlbl i { opacity: 0; } .nlbl i { font-size: 100px; color: #10231c; }
      #loss { left: 72px; right: 72px; top: 990px; height: 180px; border-radius: 26px; border: 4px solid var(--bad); background: rgba(255,107,94,0.1); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 52 : 52}px; font-weight: 800; }
      /* 4-7 - the flow: phone, page, server */
      #flow { left: 72px; right: 72px; top: 490px; height: 250px; display: flex; align-items: stretch; }
      .conn { flex: 1; display: flex; align-items: center; } .conn i { display: block; width: 100%; height: 3px; background: #4a505b; }
      #fPhone { position: relative; width: 140px; border-radius: 28px; border: 3px solid #6b7280; background: var(--panel); padding: 22px 16px; }
      #fPhone .pbars i { height: 10px; margin-top: 12px; }
      .mbtn { position: absolute; left: 16px; right: 16px; bottom: 26px; height: 44px; border-radius: 14px; background: var(--c); }
      #fPage { position: relative; width: 340px; border-radius: 22px; border: 3px dashed #4a505b; background: rgba(27,30,36,0.6); }
      #pgIn { opacity: 0; }
      .tbar { height: 54px; border-bottom: 3px solid #4a505b; display: flex; align-items: center; gap: 9px; padding: 0 18px; font-size: 30px; font-weight: 600; }
      .tbar i { width: 13px; height: 13px; border-radius: 50%; background: #6b7280; display: block; } .tbar span { margin-inline-start: 10px; }
      #pgBtn { position: relative; margin: 34px auto 0; width: 270px; height: 76px; border-radius: 18px; background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 31px; font-weight: 800; direction: ltr; }
      #fServer { position: relative; width: 356px; border-radius: 22px; border: 3px dashed #4a505b; background: rgba(27,30,36,0.6); padding: 14px 16px; }
      .shead { display: flex; align-items: center; gap: 8px; height: 50px; font-size: ${rtl ? 34 : 32}px; font-weight: 800; }
      .shead i { width: 12px; height: 12px; border-radius: 50%; background: #6b7280; display: block; } .shead span { margin-inline-start: 8px; opacity: 0; }
      .trow { height: 66px; margin-top: 12px; border-radius: 12px; border: 2px solid #3a3f49; background: #131519; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; font-size: ${rtl ? 32 : 30}px; font-weight: 600; white-space: nowrap; }
      .trow span, .trow i { opacity: 0; } .trow .tk { font-size: 34px; }
      .dot { width: 26px; height: 26px; border-radius: 50%; background: var(--c); ${S}: 129px; top: 668px; }
      .rq { left: 72px; right: 72px; height: 110px; border-radius: 22px; border: 3px solid #4a505b; background: var(--panel); display: flex; align-items: center; gap: 18px; padding: 0 28px; font-size: ${rtl ? 38 : 38}px; font-weight: 600; white-space: nowrap; }
      #rq1 { top: 830px; } #rq2 { top: 960px; }
      .kchip { padding: 4px 18px; border-radius: 14px; border: 3px solid var(--ka); color: var(--ka); background: rgba(242,184,75,0.12); font-weight: 800; opacity: 0; }
      .kchip.b { border-color: var(--kb); color: var(--kb); background: rgba(183,156,245,0.12); }
      .valid { margin-inline-start: auto; color: var(--good); font-weight: 800; opacity: 0; }
      #idem { left: 72px; right: 72px; top: 1104px; text-align: center; font-size: ${rtl ? 31 : 32}px; font-weight: 600; color: var(--muted); }
      #sum { left: 72px; right: 72px; top: 1092px; text-align: center; font-size: 62px; }
      #stSrv { ${E}: 72px; top: 754px; width: 356px; display: flex; justify-content: center; }
      #stPage { ${S}: 262px; top: 754px; width: 340px; display: flex; justify-content: center; }
      #stSrv .stamp { transform: rotate(-3deg); } #stPage .stamp { transform: rotate(-3deg); }
      /* 7 - two keys */
      #keys { ${S}: 152px; top: 824px; width: 560px; height: 84px; display: flex; align-items: center; justify-content: center; gap: 30px; opacity: 1; direction: ltr; }
      .keyshape { display: flex; align-items: center; opacity: 0; color: var(--ka); }
      .keyshape b { width: 76px; height: 76px; border-radius: 50%; border: 8px solid currentColor; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; }
      .keyshape i { position: relative; display: block; width: 70px; height: 12px; background: currentColor; border-radius: 0 6px 6px 0; }
      .keyshape i::after { content: ""; position: absolute; right: 8px; top: 12px; width: 12px; height: 16px; background: currentColor; box-shadow: -22px 0 0 currentColor; }
      .keyshape.b { color: var(--kb); }
      #neq { font-family: "Inter", sans-serif; font-size: 50px; font-weight: 800; color: var(--bad); opacity: 0; white-space: nowrap; }
      #never { ${S}: 228px; top: 688px; width: 408px; display: flex; flex-direction: column; align-items: center; }
      #never i { display: block; width: 5px; height: 22px; background: var(--bad); }
      #never span { padding: 5px 16px 7px; border-radius: 12px; border: 3px solid var(--bad); background: #24161a; color: var(--bad); font-size: ${rtl ? 32 : 30}px; font-weight: 800; white-space: nowrap; }
      /* 8-11 - the flow as a strip, the browser test, the journey row */
      #strip { left: 72px; right: 72px; top: 490px; height: 150px; border-radius: 24px; border: 2px solid var(--line); background: rgba(27,30,36,0.7); display: flex; align-items: center; padding: 0 30px; }
      .iPhone { position: relative; width: 62px; height: 106px; border-radius: 14px; border: 3px solid #6b7280; }
      .iPhone::after { content: ""; position: absolute; left: 9px; right: 9px; bottom: 12px; height: 16px; border-radius: 5px; background: var(--c); }
      .iPage { position: relative; width: 210px; height: 106px; border-radius: 14px; border: 3px solid var(--ink); }
      .iPage::before { content: ""; position: absolute; left: 0; right: 0; top: 22px; height: 3px; background: var(--ink); }
      .iBtn { position: absolute; left: 40px; right: 40px; top: 48px; height: 34px; border-radius: 10px; background: var(--c); }
      .iBtn .rip { width: 60px; height: 60px; margin: -30px 0 0 -30px; border-width: 5px; }
      #pgOut { position: absolute; inset: -16px; border-radius: 22px; border: 5px solid var(--bad); opacity: 0; }
      #cur { position: absolute; left: 96px; top: 62px; width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-bottom: 36px solid #ffffff; opacity: 0; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.6)); }
      .iSrv { width: 130px; height: 106px; border-radius: 14px; border: 3px solid #6b7280; padding: 16px 14px; }
      .iSrv i { display: block; height: 14px; border-radius: 5px; background: #3a3f49; margin-bottom: 12px; }
      .conn2 { position: relative; }
      .sd { position: absolute; ${S}: 0; top: 50%; width: 22px; height: 22px; margin-top: -11px; border-radius: 50%; background: var(--c); opacity: 0; display: block; }
      #tp { left: 72px; right: 72px; top: 664px; height: 560px; border-radius: 28px; border: 4px solid #4a505b; background: #0e1014; padding: 30px 36px; }
      .tcap { position: relative; height: 46px; } .tcap span { position: absolute; inset: 0; font-size: ${rtl ? 34 : 32}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #capB { opacity: 0; }
      .ttitle { margin-top: 10px; font-size: 35px; line-height: 54px; white-space: nowrap; direction: ltr; text-align: left; color: var(--ink); }
      #tx { font-style: normal; color: var(--bad); font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; opacity: 0; margin-right: 14px; }
      .step { margin-top: 16px; height: 76px; border-radius: 16px; border: 2px solid var(--line); background: var(--panel); display: flex; align-items: center; gap: 18px; padding: 0 22px; font-size: ${rtl ? 38 : 38}px; font-weight: 600; opacity: 0; white-space: nowrap; }
      .step .tk { font-size: 42px; }
      #counter { margin-top: 22px; display: flex; align-items: center; justify-content: center; gap: 26px; font-size: ${rtl ? 46 : 46}px; font-weight: 800; opacity: 0; }
      #cnt { position: relative; width: 90px; height: 150px; direction: ltr; } #cnt span { position: absolute; inset: 0; font-size: 124px; line-height: 150px; text-align: center; opacity: 0; }
      #c2 { color: var(--bad); }
      #res { position: absolute; left: 36px; right: 36px; top: 176px; }
      #res div { opacity: 0; font-weight: 800; }
      #res1 { font-size: ${rtl ? 76 : 80}px; line-height: 1.5; color: var(--muted); }
      #res2 { font-size: ${rtl ? 92 : 96}px; line-height: 1.5; color: var(--bad); }
      #res .mono { display: inline-block; }
      #tstrip { left: 72px; right: 72px; top: 684px; height: 116px; border-radius: 22px; border: 4px solid var(--bad); background: #0e1014; display: flex; align-items: center; justify-content: center; font-size: 34px; white-space: nowrap; direction: ltr; }
      #tstrip i { font-style: normal; color: var(--bad); font-family: "Inter", sans-serif; font-weight: 800; margin-right: 16px; }
      #j2 { left: 72px; right: 72px; top: 868px; height: 280px; border-radius: 26px; border: 4px solid #4a505b; background: var(--panel); display: flex; align-items: center; gap: 28px; padding: 0 32px; }
      #j2 b { font-family: "JetBrains Mono", monospace; font-size: 84px; font-weight: 500; color: var(--muted); direction: ltr; }
      #j2 span { flex: 1; font-size: ${rtl ? 48 : 47}px; line-height: 1.25; font-weight: 800; text-wrap: balance; }
      #j2 em { font-style: normal; padding: 10px 22px; border-radius: 999px; border: 3px solid var(--bad); background: rgba(255,107,94,0.14); color: var(--bad); font-size: ${rtl ? 34 : 33}px; font-weight: 800; white-space: nowrap; }
      /* 12 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 344 : 332}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 14 : 18}px; }
      #final > * { opacity: 0; }
      #f1 { opacity: 1; display: flex; align-items: center; align-self: stretch; gap: 8px; }
      .tile { flex: 1; opacity: 0; padding: 12px 18px 14px; border-radius: 20px; border: 3px solid #4a505b; background: #15171c; }
      .tile.r { border-color: var(--bad); }
      .tile .top { display: flex; align-items: center; justify-content: space-between; height: 92px; }
      .tile b { font-family: "Inter", sans-serif; font-size: 96px; line-height: 92px; font-weight: 800; }
      .tile.r b { color: var(--bad); }
      .tile span { display: block; margin-top: 4px; font-size: ${rtl ? 32 : 32}px; font-weight: 600; white-space: nowrap; }
      .tarrow { opacity: 0; font-family: "Inter", sans-serif; font-size: 44px; font-weight: 800; color: var(--ink); }
      .ic { position: relative; width: 150px; height: 80px; direction: ltr; }
      .ic1 u { position: absolute; left: 15px; top: 22px; width: 120px; height: 36px; border-radius: 10px; background: var(--c); }
      .ic1 i { position: absolute; left: 75px; top: 40px; border-radius: 50%; border: 4px solid #ffffff; display: block; }
      .ic1 i:nth-of-type(1) { width: 40px; height: 40px; margin: -20px 0 0 -20px; } .ic1 i:nth-of-type(2) { width: 74px; height: 74px; margin: -37px 0 0 -37px; opacity: 0.6; }
      .ic2 { display: flex; align-items: center; justify-content: space-between; }
      .mk { display: flex; align-items: center; color: var(--ka); } .mk.b { color: var(--kb); }
      .mk u { width: 34px; height: 34px; border-radius: 50%; border: 6px solid currentColor; display: block; } .mk i { width: 22px; height: 7px; background: currentColor; display: block; }
      .ic2 em { font-style: normal; font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; color: var(--bad); }
      .ic3 i { display: block; height: 26px; border-radius: 8px; background: var(--bad); margin-top: 9px; opacity: 0.85; }
      #f2 { font-size: ${rtl ? 40 : 42}px; line-height: 1.34; font-weight: 600; text-align: center; }
      #f2 .mono { font-size: 44px; }
      #f3 { align-self: stretch; display: flex; align-items: center; gap: 14px; }
      .tsF { flex: 1; padding: 10px 18px 12px; border-radius: 16px; border: 3px solid var(--bad); background: rgba(255,107,94,0.08); font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; text-wrap: balance; }
      .tsF span { white-space: nowrap; }
      .tsF i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--bad); }
      .chipF { padding: 6px 16px; font-size: 30px; }
      #f4 { align-self: stretch; padding: 12px 22px 14px; border-radius: 18px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.06); font-size: ${rtl ? 32 : 32}px; line-height: 1.35; font-weight: 600; text-wrap: pretty; }
      #f4 small { font-size: 30px; font-weight: 800; color: var(--c); margin-inline-end: 12px; }
      .ask { align-self: stretch; text-align: center; padding: 16px 24px; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 42 : 42}px; font-weight: 800; text-wrap: balance; }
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
        <div id="park"><div class="abs gchip" id="chipP">${chip}</div><div class="abs stamp" id="stChip">${esc(c.okTests)}</div></div>

        <h2 class="head" id="h1">${h1}</h2>
        ${heads}

        <div class="abs gchip" id="chipBig">${chipBig}</div>
        <div class="abs" id="phone">
          <div class="notch"></div>
          <div class="pname"><i></i><span>${esc(c.alice)}</span></div>
          <div class="pbars"><i style="width:70%"></i><i style="width:46%"></i></div>
          <div class="pamt mono"><span id="pamtN">250 QAR</span></div>
          <div class="pbtn"><span dir="ltr">${esc(v.btn)}</span><i class="spin"></i>${rips("pr")}<b id="badge" dir="ltr">×2</b></div>
        </div>
        <div class="abs dup mono" id="d1">250</div>
        <div class="abs dup mono" id="d2">250</div>

        <div class="abs" id="bal">
          <small>${esc(c.balLabel)}</small>
          <div id="balNum" class="mono"><span id="bal0">12,000</span><span id="bal1">11,500</span></div>
          <div id="mcs"><span class="mc mono" id="mc1">${MINUS}250</span><span class="mc mono" id="mc2">${MINUS}250</span></div>
        </div>
        <div class="abs" id="balLine"><div class="pair">${balPair}</div><div id="brk"></div><div id="brkN" class="mono">${MINUS}500</div></div>

        <div class="abs" id="nada">
          <div class="nhead"><i>${esc(c.nadaInit)}</i><span>${esc(c.nada)}</span></div>
          <div class="nbar"><span id="nfill"></span><div class="nlbl"><span id="nlblT">${esc(c.allGreen)}</span><i class="tk" id="nlblK">${TICK}</i></div></div>
        </div>
        <div class="abs" id="loss"><span>${money(c.loss)}</span></div>

        <div class="abs" id="flow">
          <div id="fPhone"><div class="pbars"><i style="width:80%"></i><i style="width:55%"></i><i style="width:68%"></i></div><div class="mbtn">${rips("fr")}</div></div>
          <div class="conn"><i></i></div>
          <div id="fPage"><div id="pgIn"><div class="tbar"><i></i><i></i><i></i><span>${esc(c.page)}</span></div><div id="pgBtn">${esc(v.btn)}${rips("gr")}</div></div></div>
          <div class="conn"><i></i></div>
          <div id="fServer"><div class="shead"><i></i><i></i><i></i><span id="srvLbl">${esc(c.server)}</span></div>${trRow(1)}${trRow(2)}</div>
        </div>
        <div class="abs dot" id="dot1"></div>
        <div class="abs dot" id="dot2"></div>
        ${reqCard(1, "A", "a")}
        ${reqCard(2, "B", "b")}
        <div class="abs" id="idem">${esc(c.idem)}</div>
        <div class="abs mono" id="sum"><bdi dir="ltr">250 + 250 = <span class="bad">500</span> QAR</bdi></div>
        <div class="abs" id="stSrv"><span class="stamp">${esc(c.okServer)}</span></div>
        <div class="abs" id="stPage"><span class="stamp r">${esc(c.defect)}</span></div>
        <div class="abs" id="keys">${keyShape("A", "a", "kA")}<span id="neq">A ≠ B</span>${keyShape("B", "b", "kB")}</div>
        <div class="abs" id="never"><i></i><span>${esc(c.never)}</span></div>

        <div class="abs" id="strip">
          <div class="iPhone"></div>
          <div class="conn"><i></i></div>
          <div class="iPage"><div class="iBtn">${rips("sr")}</div><div id="pgOut"></div><div id="cur"></div></div>
          <div class="conn conn2"><i></i><b class="sd" id="sd1"></b><b class="sd" id="sd2"></b></div>
          <div class="iSrv"><i></i><i></i><i></i></div>
        </div>
        <div class="abs" id="tp">
          <div class="tcap"><span id="capA">${esc(c.tcap)}</span><span id="capB">${esc(c.rcap)}</span></div>
          <div class="ttitle mono"><i id="tx">${CROSS}</i><span>${esc(v.testName)}</span></div>
          <div id="steps">
            <div class="step" id="s2"><i class="tk">${TICK}</i><span>${esc(c.step2)}</span></div>
            <div id="counter"><span>${esc(c.sent)}</span><div id="cnt" class="mono"><span id="c1">1</span><span id="c2">2</span></div></div>
          </div>
          <div id="res"><div id="res1">${esc(c.exp)} ${L("1", "mono")}</div><div id="res2">${esc(c.rec)} <bdi dir="ltr" class="mono" id="two">2</bdi></div></div>
        </div>
        <div class="abs mono" id="tstrip"><i>${CROSS}</i><span>${esc(v.testName)}</span></div>
        <div class="abs" id="j2"><b>J2</b><span>${esc(c.j2name)}</span><em id="j2pill">${esc(c.j2status)}</em></div>

        <div id="final">
          <div id="f1">
            <div class="tile" id="t1"><div class="top"><b>2</b><div class="ic ic1"><u></u><i></i><i></i></div></div><span>${esc(c.t1)}</span></div>
            <div class="tarrow" id="ta1">${ARROW}</div>
            <div class="tile" id="t2"><div class="top"><b>2</b><div class="ic ic2"><div class="mk"><u></u><i></i></div><em>≠</em><div class="mk b"><u></u><i></i></div></div></div><span>${esc(c.t2)}</span></div>
            <div class="tarrow" id="ta2">${ARROW}</div>
            <div class="tile r" id="t3"><div class="top"><b>2</b><div class="ic ic3"><i></i><i></i></div></div><span>${esc(c.t3)}</span></div>
          </div>
          <div id="f2">
            <div>${esc(c.fSent)} ${L("250", "mono num")} · ${esc(c.fLost)} <bdi dir="ltr"><span class="mono bad">500</span> QAR</bdi></div>
            <div>${esc(c.fBal)} ${balPair}</div>
          </div>
          <div id="f3">
            <div class="tsF"><span><i>${CROSS}</i> ${esc(c.fTest)} ·</span> <span>${iso(c.fExp)} ·</span> <span>${esc(c.fRec)} ${L("2", "bad")}</span></div>
            <div class="gchip chipF">${chip}</div>
          </div>
          <div id="f4"><small>${esc(c.remedyCap)}</small>${esc(c.remedy)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, PHRASES = ${JSON.stringify(PHRASES)}, sgn = ${sgn};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, dur = 0.3) => tl.fromTo(sel, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: dur, ease: "back.out(2.4)" }, t);
      // A tap: an expanding ring on a button.
      const rip = (sel, t) => tl.fromTo(sel, { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 2.3, duration: 0.55, ease: "power2.out", immediateRender: false }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        if (PHRASES[k]) PHRASES[k].forEach((t, i) => tl.fromTo("#" + k + " .p" + i, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, t));
        else tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the headline and the phone are there from the first frame.
      tl.fromTo("#h1", { y: 18 }, { y: 0, duration: 0.25, ease: inn }, 0);
      tl.fromTo("#phone", { scale: 0.96 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo(".spin", { rotation: 0 }, { rotation: 360 * 4.5, duration: 7.2, ease: "none" }, 0);
      rip("#pra", 0.8);
      tl.to(".pbtn", { scale: 0.97, duration: 0.08, yoyo: true, repeat: 1 }, 0.8);
      rip("#prb", 1.5);
      tl.to(".pbtn", { scale: 0.97, duration: 0.08, yoyo: true, repeat: 1 }, 1.5);
      pop("#badge", 1.55);
      // the 250 throws off a twin; the pair rises into the red 500
      tl.set(["#d1", "#d2"], { xPercent: -50, yPercent: -50, x: 540, y: 868 }, 0);
      tl.to(["#d1", "#d2"], { opacity: 1, duration: 0.1 }, 1.8);
      tl.to("#d1", { x: 430, y: 500, duration: 0.3, ease: inn }, 1.8);
      tl.to("#d2", { x: 650, y: 500, duration: 0.3, ease: inn }, 1.8);
      tl.to(["#d1", "#d2"], { x: 540, y: 452, scale: 0.6, opacity: 0, duration: 0.25, ease: out }, 2.1);
      tl.to("#n500", { scale: 1.3, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.inOut" }, 2.3);
      show("#chipBig", 2.4, { x: 220 * sgn }, 0.35);
      // 2 - two taps, two debits, one new balance
      hide("#h1", 3.36, 0.22);
      hide("#chipBig", 3.3);
      show("#chipP", 3.65, { y: -14 }, 0.3);
      tl.to("#phone", { scale: 0.72, x: -252 * sgn, y: 30, transformOrigin: "50% 0%", duration: 0.5, ease: "power2.inOut" }, 3.6);
      show("#bal", 3.9, { x: 60 * sgn });
      rip("#pra", 4.5);
      tl.fromTo("#mc1", { opacity: 0, x: -400 * sgn, y: 120 }, { opacity: 1, x: 0, y: 0, duration: 0.45, ease: inn }, 4.55);
      rip("#prb", 5.3);
      tl.fromTo("#mc2", { opacity: 0, x: -560 * sgn, y: 120 }, { opacity: 1, x: 0, y: 0, duration: 0.45, ease: inn }, 5.35);
      tl.to("#bal0", { opacity: 0, duration: 0.12 }, 6.05);
      tl.fromTo("#bal1", { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 6.15);
      tl.to("#bal", { borderColor: "#ff6b5e", duration: 0.2 }, 6.15);
      show("#balLine", 6.45);
      tl.fromTo("#brk", { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: inn }, 6.55);
      // 3 - the surprise: green above, red below
      tl.to(["#phone", "#bal", "#balLine"], { opacity: 0, y: "+=50", duration: 0.25, ease: out }, 6.9);
      show("#nada", 7.25, { y: -40 });
      show("#loss", 7.3, { y: -80, scaleY: 0.5 });
      tl.to("#loss", { scaleY: 1, duration: 0.4, ease: inn }, 7.3);
      tl.fromTo("#nfill", { scaleX: 0 }, { scaleX: 1, duration: 1.0, ease: "power1.inOut" }, 7.5);
      tl.to("#nlblT", { opacity: 1, duration: 0.25 }, 7.9);
      tl.fromTo("#nlblK", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 8.5);
      // 4 - two taps, two valid requests, two keys
      hide(["#nada", "#loss"], 10.3);
      show("#flow", 10.7);
      rip("#fra", 11.0);
      tl.fromTo("#dot1", { opacity: 1, x: 0, y: 0 }, { opacity: 0, x: 400 * sgn, y: 205, duration: 0.28, ease: "power1.in", immediateRender: false }, 11.0);
      show("#rq1", 11.22, { scale: 0.6 }, 0.35);
      pop("#kc1", 11.6);
      show("#idem", 11.6);
      rip("#frb", 12.0);
      tl.fromTo("#dot2", { opacity: 1, x: 0, y: 0 }, { opacity: 0, x: 400 * sgn, y: 335, duration: 0.24, ease: "power1.in", immediateRender: false }, 12.0);
      show("#rq2", 12.12, { scale: 0.6 }, 0.3);
      pop("#kc2", 12.35, 0.25);
      pop("#vd1", 12.6);
      pop("#vd2", 13.0);
      // 5 - the server records two transfers, correctly
      hide("#idem", 14.5);
      tl.to("#fServer", { borderStyle: "solid", borderColor: "#ece9e3", duration: 0.3 }, 14.9);
      tl.to("#srvLbl", { opacity: 1, duration: 0.3 }, 14.9);
      [[1, 15.2], [2, 16.0]].forEach(([n, t]) => {
        tl.to("#rq" + n, { x: 290 * sgn, y: n === 1 ? -270 : -400, scale: 0.3, opacity: 0, duration: 0.3, ease: "power2.in" }, t - 0.3);
        tl.to("#tr" + n + " span, #tr" + n + " i", { opacity: 1, duration: 0.25 }, t);
        tl.fromTo("#tr" + n, { scale: 1.1 }, { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, t);
        tl.to("#rq" + n, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.35, ease: inn }, t + 0.25);
      });
      show("#sum", 16.8, { y: -30 });
      // 6 - the verdict, in words
      hide("#sum", 18.1);
      pop("#stSrv", 18.8);
      pop("#stChip", 19.5);
      tl.to("#chipP", { scale: 1.08, duration: 0.16, yoyo: true, repeat: 1 }, 19.5);
      tl.to("#fPage", { borderStyle: "solid", borderColor: "#ece9e3", duration: 0.25 }, 20.2);
      tl.to("#pgIn", { opacity: 1, duration: 0.3 }, 20.2);
      pop("#stPage", 20.45);
      tl.to("#fPage", { borderColor: "#ff6b5e", boxShadow: "0 0 0 10px rgba(255,107,94,0.25)", duration: 0.25, yoyo: true, repeat: 1 }, 20.6);
      tl.to("#fPage", { borderColor: "#ff6b5e", duration: 0.2 }, 21.1);
      // 7 - the mechanism: a new key per click, and a button that never greys out
      hide("#stPage", 21.5);
      tl.to(["#fServer", "#stSrv"], { opacity: 0.35, duration: 0.3 }, 21.85);
      tl.to("#fPage", { scale: 1.2, transformOrigin: "50% 0%", duration: 0.4, ease: "power2.inOut" }, 21.85);
      tl.to(["#rq1", "#rq2"], { y: 100, duration: 0.4, ease: "power2.inOut" }, 21.85);
      rip("#gra", 22.2);
      tl.fromTo("#kA", { opacity: 0, y: -150, scale: 0.4 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, 22.25);
      rip("#grb", 23.0);
      tl.fromTo("#kB", { opacity: 0, y: -150, scale: 0.4 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, 23.05);
      tl.fromTo("#neq", { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 23.6);
      show("#never", 24.0, { y: -14 }, 0.3);
      // 8 - the proof: a browser test that double-clicks and counts
      hide(["#flow", "#rq1", "#rq2", "#keys", "#never", "#stSrv", "#stChip"], 25.1);
      show("#strip", 25.5, { y: -20 });
      show("#tp", 25.6, { y: 120 }, 0.45);
      tl.to("#cur", { opacity: 1, duration: 0.2 }, 25.7);
      tl.fromTo("#cur", { x: 60 * sgn, y: 40, rotation: -28 }, { x: 0, y: 0, rotation: -28, duration: 0.3, ease: inn }, 25.7);
      rip("#sra", 26.0);
      rip("#srb", 26.15);
      show("#s2", 26.3, { x: -20 * sgn }, 0.3);
      show("#counter", 26.35, { y: 16 }, 0.3);
      tl.fromTo("#sd1", { opacity: 1, x: 0 }, { opacity: 0, x: 210 * sgn, duration: 0.45, ease: "power1.in", immediateRender: false }, 26.6);
      pop("#c1", 26.7, 0.25);
      tl.fromTo("#sd2", { opacity: 1, x: 0 }, { opacity: 0, x: 210 * sgn, duration: 0.45, ease: "power1.in", immediateRender: false }, 27.3);
      tl.to("#c1", { opacity: 0, duration: 0.08 }, 27.4);
      pop("#c2", 27.45, 0.3);
      // 9 - Expected 1, Received 2
      hide(["#steps", "#cur"], 28.9);
      tl.to("#tp", { borderColor: "#ff6b5e", duration: 0.25 }, 29.25);
      tl.to("#capA", { opacity: 0, duration: 0.12 }, 29.25);
      tl.to("#capB", { opacity: 1, duration: 0.25 }, 29.4);
      tl.fromTo("#tx", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 29.5);
      show("#res1", 29.8, { y: 20 }, 0.3);
      show("#res2", 30.1, { y: 20 }, 0.3);
      tl.fromTo("#two", { x: 0 }, { x: 10, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 30.4);
      // 10 - the widening: the stretch no API test touches, and its row in the journey list
      hide("#tp", 32.1);
      show("#tstrip", 32.5, { y: 40 });
      tl.fromTo("#pgOut", { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.4, ease: inn }, 32.8);
      show("#j2", 33.6, { x: 240 * sgn }, 0.45);
      tl.to("#j2pill", { scale: 1.1, duration: 0.18, yoyo: true, repeat: 1 }, 34.15);
      // 11 - keep a few; keep this one
      tl.to("#j2", { borderColor: "${v.color}", boxShadow: "0 0 0 8px rgba(${rgb(v.color)}, 0.18)", duration: 0.3 }, 37.2);
      // 12 - the final frame: the whole lesson, then still
      hide(["#strip", "#tstrip", "#j2", "#chipP"], 39.1);
      ["#t1", "#ta1", "#t2", "#ta2", "#t3"].forEach((s, i) => pop(s, 40.0 + i * 0.1, 0.28));
      show("#f2", 40.6, { y: 20 }, 0.3);
      show("#f3", 41.1, { y: 20 }, 0.3);
      show("#f4", 41.5, { y: 20 }, 0.3);
      show("#f5", 41.8, { y: 20 }, 0.3);
      show("#f6", 42.1, { y: 20 }, 0.3);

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
  const chip = `${c.chip} ${TICK}`;
  const arrow = ar ? "←" : "→"; // "→" is not mirrored in a right-to-left caption line
  const RLM = ar ? "\u200F" : ""; // keeps a line that opens with a Latin letter right to left
  const bal = `12,000 ${arrow} 11,500`;
  const card = (n, k) => `${c.req} ${n} · 250 QAR · ${c.key} ${k} · ${TICK} ${c.valid}`;
  const extra = {
    h2: (t) => `${t}\n${c.balLabel}: ${bal} (${ar ? "نقص 500" : `${MINUS}500`})`,
    h3: (t) => `${t}\n${c.nada}: ${c.allGreen} ${TICK}\n${c.loss}`,
    h4: (t) => `${t}\n${card(1, "A")}\n${card(2, "B")}\n${c.idem}`,
    h5: (t) => `${t}\n250 + 250 = 500 QAR`,
    h6: (t) => `${t}\n${c.server}: ${c.okServer} · ${c.chip.split(":")[0]}: ${c.okTests} · ${c.page}: ${c.defect}`,
    h7: (t) => `${t}\n${RLM}A ≠ B · ${c.never}`,
    h8: (t) => `${t}\n${c.tcap}: ${v.testName}\n${c.step2}`,
    h9: (t) => `${t}\n${CROSS} ${v.testName}\n${c.rcap}`,
    h10: (t) => `${t}\n${RLM}J2 · ${c.j2name} · ${c.j2status}`,
    h11: (t) => `${t}${c.e2e ? `\n${c.e2e}` : ""}`,
  };
  // The green chip enters at 2.4 s, so its caption line does too.
  const cues = [[0.1, 2.4, c.h1], [2.4, 3.5, `${c.h1}\n${c.chipFirst || c.chip} ${TICK}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h12") {
      cues.push([a + 0.05, STILL, `${c.h12}\n${ar ? `${c.t1} ← ${c.t2} ← ${c.t3}` : `2 ${c.t1} → 2 ${c.t2} → 2 ${c.t3}`}\n${c.fSent} 250 · ${c.fLost} 500 QAR · ${c.fBal} ${bal}`]);
      cues.push([STILL + 0.1, D - 0.2, `${CROSS} ${c.fTest} · ${c.fExp} · ${c.fRec} 2 · ${chip}\n${c.remedyCap}: ${c.remedy}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(head(k))]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: Alice's phone after the second tap, "sent 250, lost 500", and the green chip beside the loss.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.6, 7.2, 10.6, 14.8, 18.4, 21.8, 25.4, 29.2, 32.4, 35.6, 39.4, STILL, D];
