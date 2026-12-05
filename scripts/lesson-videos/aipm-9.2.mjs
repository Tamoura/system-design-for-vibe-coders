// Lesson video: AI Product Management 9.2, "Date the learning, not quality nobody has measured."
// Copy lives in videos/lessons/aipm-9.2.json.
import { W, H, esc, rgb, words } from "./kit.mjs";

const D = 49.0;
// Headline beats: [key, start, end]. Beat 1 has no headline (the slide and its counter are the hook);
// beat 6 (the sting) uses its own large block; h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 5.05, 9.1], ["h3", 9.2, 14.3], ["h4", 14.4, 19.2], ["h5", 19.3, 22.2],
  ["h7", 26.0, 29.8], ["h8", 29.9, 33.4], ["h9", 33.5, 39.5], ["h10", 39.6, null],
];
const TICK = "✓", CROSS = "✗";
// The slide card and what hangs under it share one wrapper; these are its top edge and scale per beat.
const POS = {
  en: { b1: 440, b2: 400, s2: 0.85, b3: 372, b5: 500, b6: 190, b7: 450, b8: 372, b9: 290 },
  ar: { b1: 440, b2: 400, s2: 0.85, b3: 372, b5: 500, b6: 190, b7: 450, b8: 372, b9: 290 },
};
// The rewritten line: large while it is alone on the card, smaller once the scope rows join it.
const NEWFONT = { en: [76, 62], ar: [70, 52] };
// The spike: 8 rows of 10 squares = 80 historical corporate files.
const ROWS = 8, COLS = 10;

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => s.replace(/\[\[|\]\]/g, "");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", P = POS[lang], NF = NEWFONT[lang];
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const T = (s) => (rtl ? ltrIso(s) : esc(s));
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  // The dated line, word by word; [[30 April]] is one filled pill.
  const line = (cls) => c.newLine.split(/(\[\[.*?\]\])/).filter(Boolean).map((part) => {
    if (part.startsWith("[[")) return `<span class="${cls} pill">${T(part.slice(2, -2))}</span>`;
    return part.trim().split(/\s+/).filter(Boolean).map((w) => `<span class="${cls}">${T(w)}</span>`).join(" ");
  }).join(" ");
  const NW = (line("nw").match(/class="nw/g) || []).length;
  const squares = Array.from({ length: ROWS * COLS }, (_, i) => `<i class="sq" id="sq${i}"></i>`).join("");
  const months = c.months.map((m, i) => `<div class="mc" id="mc${i}">${esc(m)}</div>`).join("");
  const stamps = c.stamps.map((s, i) => `<span class="stp" id="stp${i}">${esc(s)}</span>`).join("");
  const scopeRows = (p) => `
            <div class="srow" id="${p}1"><span class="tickbox">${TICK}</span><span>${T(c.row1)}</span></div>
            <div class="srow" id="${p}2"><span class="diam"><b>?</b></span><span>${T(c.row2)}</span></div>
            <div class="sfall" id="${p}3">${T(c.fallback)}</div>`;
  const CX = [148, 468, 788]; // calendar cell centres (three cells of 296px, 24px gaps)
  const markerLeft = (rtl ? CX[2] : CX[0]) - 16;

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
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      .mono { font-family: ${rtl ? font : `"JetBrains Mono", monospace`}; }

      /* the slide card, on screen from frame 0 to the final frame */
      #sw { position: absolute; left: 72px; width: 936px; top: 0; transform-origin: 50% 0; display: flex; flex-direction: column; align-items: stretch; }
      #card { position: relative; border-radius: 28px; background: var(--panel); border: 4px solid #4a505b; padding: 26px 32px 60px; }
      #edge { position: absolute; left: 30px; right: 30px; top: -4px; height: 8px; border-radius: 4px; background: var(--c); opacity: 0.75; display: block; }
      .cap { display: inline-block; font-size: 30px; line-height: 1.35; font-weight: 600; color: var(--muted); padding: ${rtl ? "0 18px 6px" : "2px 16px"}; border-radius: 10px; border: 2px solid #3a3f49; background: #131519; }
      #capWrap { position: relative; display: block; }
      #cap2 { position: absolute; ${S}: 0; top: 0; white-space: nowrap; opacity: 0; color: var(--c); border-color: rgba(var(--c-rgb), 0.6); }
      #oldBlock { margin-top: 20px; transform-origin: ${rtl ? "100%" : "0"} 0; }
      #rowA { font-size: 42px; line-height: ${rtl ? 1.5 : 1.25}; font-weight: 600; opacity: 0; text-wrap: balance; }
      #rowB { position: relative; display: inline-block; margin-top: ${rtl ? 0 : 10}px; font-size: ${rtl ? 100 : 116}px; line-height: ${rtl ? 1.45 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--c); white-space: nowrap; opacity: 0; }
      #strk { position: absolute; left: -10px; right: -10px; top: 54%; height: 10px; border-radius: 5px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #oldSmall { display: none; margin-top: 12px; font-size: 30px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 600; color: #8a909b; text-decoration: line-through; text-decoration-color: var(--bad); text-decoration-thickness: 3px; opacity: 0; }
      #newLine { display: none; margin-top: 14px; font-size: ${NF[0]}px; line-height: ${rtl ? 1.5 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; color: var(--c); }
      .nw { display: inline-block; opacity: 0; }
      .pill { background: var(--c); color: #131519; border-radius: 0.24em; padding: ${rtl ? "0 0.24em 0.1em" : "0 0.22em"}; white-space: nowrap; display: inline-block; line-height: ${rtl ? 1.25 : 1.12}; }
      .ochip { display: inline-block; vertical-align: middle; margin-inline-start: 10px; padding: ${rtl ? "0 18px 6px" : "4px 18px"}; border-radius: 999px; border: 3px solid var(--c); color: var(--ink); background: #131519; font-size: 30px; line-height: 1.35; font-weight: 600; letter-spacing: 0; white-space: nowrap; }
      #spikeChip { display: none; opacity: 0; }
      /* 1 - the counter: evaluations on corporate files, 0 */
      #cnt { margin-top: 56px; align-self: flex-start; display: flex; align-items: center; gap: 26px; padding: 14px 34px; border-radius: 28px; border: 4px solid var(--bad); background: #24161a; opacity: 0; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #cntL { font-size: 42px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #digit { position: relative; flex: none; width: 110px; height: 170px; overflow: hidden; direction: ltr; }
      #reel { position: absolute; left: 14px; right: 14px; top: 0; height: 640px; background: repeating-linear-gradient(to bottom, rgba(255,107,94,0.75) 0 70px, transparent 70px 128px); filter: blur(10px); opacity: 0; display: block; }
      #zero { position: absolute; inset: 0; font-family: "Inter", sans-serif; font-size: 150px; line-height: 170px; font-weight: 800; color: var(--bad); text-align: center; opacity: 0; }
      /* 5 - three stamps and the tally */
      #stamps { position: absolute; left: -32px; right: -32px; bottom: -50px; display: flex; justify-content: center; gap: 26px; z-index: 4; }
      .stp { display: block; padding: ${rtl ? "0 24px 10px" : "8px 22px 10px"}; border: 6px solid var(--bad); border-radius: 14px; color: var(--bad); background: #24161a; font-size: ${rtl ? 54 : 44}px; line-height: 1.25; font-weight: 800; letter-spacing: ${rtl ? 0 : "0.06em"}; white-space: nowrap; opacity: 0; }
      #tally { display: none; margin-top: 92px; justify-content: center; gap: 22px; opacity: 0; }
      #tally i { display: block; width: 60px; height: 60px; border-radius: 12px; border: 4px solid #4a505b; }
      /* 8 - the spike: 80 squares */
      #gridBlock { display: none; margin-top: 30px; align-items: center; gap: 44px; opacity: 0; }
      #grid { flex: none; display: grid; grid-template-columns: repeat(${COLS}, 36px); gap: 8px; }
      .sq { display: block; width: 36px; height: 36px; border-radius: 8px; background: #2b2f37; }
      #gside { display: flex; flex-direction: column; align-items: flex-start; gap: 18px; min-width: 0; }
      #g80 { font-family: "Inter", sans-serif; font-size: 170px; line-height: 1; font-weight: 800; color: var(--c); direction: ltr; letter-spacing: -0.03em; }
      #spike { padding: ${rtl ? "4px 22px 12px" : "10px 22px"}; border-radius: 20px; border: 3px solid var(--c); font-size: ${rtl ? 34 : 36}px; line-height: 1.4; font-weight: 600; opacity: 0; }
      /* 9 - scope that flexes */
      #rowsBlock { display: none; flex-direction: column; gap: 12px; margin-top: 18px; }
      .srow { display: flex; align-items: center; gap: 18px; padding: ${rtl ? "8px 24px 14px" : "14px 24px"}; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); font-size: ${rtl ? 35 : 38}px; line-height: 1.3; font-weight: 600; }
      #rowsBlock .srow, #rowsBlock .sfall { opacity: 0; }
      .tickbox { flex: none; width: 48px; height: 48px; border-radius: 10px; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 34px; line-height: 1; font-weight: 800; }
      .diam { flex: none; width: 40px; height: 40px; margin: 4px; border: 4px solid var(--warn); border-radius: 6px; transform: rotate(45deg); display: flex; align-items: center; justify-content: center; }
      .diam b { transform: rotate(-45deg); color: var(--warn); font-family: "Inter", sans-serif; font-size: 28px; line-height: 1; font-weight: 800; }
      .sfall { font-size: 32px; line-height: 1.3; font-weight: 600; color: var(--muted); padding-inline-start: 92px; }
      /* 2 and 9 - the annual plan */
      #doc { left: 112px; right: 112px; bottom: 92px; padding: 16px 26px 20px; border-radius: 18px; background: #20242b; border: 3px solid #4a505b; }
      #docL { font-size: 32px; line-height: 1.35; font-weight: 600; }
      .db { display: block; height: 14px; border-radius: 7px; background: #3a3f49; margin-top: 12px; }
      #docRow { margin-top: 12px; border-radius: 12px; border: 3px dashed rgba(var(--c-rgb), 0.7); background-color: rgba(var(--c-rgb), 0.08); padding: ${rtl ? "4px 18px 10px" : "8px 18px"}; display: grid; min-height: 62px; align-items: center; }
      #docRow span { grid-area: 1 / 1; font-size: 30px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 600; opacity: 0; }
      /* 3 - March, the first error analysis */
      #cal { left: 72px; right: 72px; top: 700px; height: 110px; display: flex; gap: 24px; }
      .mc { flex: 1; border-radius: 18px; background: var(--panel); border: 3px solid var(--line); display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 600; ${rtl ? "padding-bottom: 8px;" : ""} }
      #marker { position: absolute; top: -16px; left: ${markerLeft}px; width: 32px; height: 32px; border-radius: 50%; background: var(--c); border: 4px solid #131519; display: block; }
      #find { left: 72px; right: 72px; top: 850px; padding: 20px 28px 28px; border-radius: 22px; background: var(--panel); border: 3px solid rgba(242,184,75,0.5); transform-origin: 50% 0; }
      .fcapn { font-size: 34px; line-height: 1.35; font-weight: 600; color: var(--muted); }
      .frow { position: relative; display: flex; justify-content: space-between; align-items: center; height: 100px; padding: 0 26px; border-radius: 16px; background: #15171c; border: 2px solid var(--line); font-size: ${rtl ? 38 : 40}px; font-weight: 600; margin-top: 14px; }
      .frow span { ${rtl ? "padding-bottom: 8px;" : ""} }
      .mk { font-size: 54px; line-height: 1; opacity: 0; }
      #und { position: absolute; ${S}: 26px; bottom: 12px; width: 250px; height: 5px; border-radius: 3px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      /* 4 - the vendor retires the model version */
      #findMini { ${S}: 72px; top: 846px; height: 80px; padding: 0 26px; display: flex; align-items: center; gap: 20px; border-radius: 16px; background: #15171c; border: 3px solid var(--bad); font-size: 36px; font-weight: 600; white-space: nowrap; }
      #findMini span { ${rtl ? "padding-bottom: 8px;" : ""} }
      #findMini .tk { font-size: 44px; color: var(--bad); }
      #card2 { left: 72px; right: 72px; top: 944px; padding: 20px 28px 22px; border-radius: 22px; background: var(--panel); border: 3px solid #4a505b; }
      #vpill { position: relative; width: 400px; height: 44px; border-radius: 22px; background: #8a909b; color: #131519; font-size: 26px; line-height: ${rtl ? 36 : 44}px; font-weight: 600; text-align: center; white-space: nowrap; }
      #vstrike { position: absolute; left: -16px; right: -16px; top: 20px; height: 4px; border-radius: 2px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #ncap { font-size: 34px; line-height: 1.35; font-weight: 600; color: var(--muted); margin-top: 8px; opacity: 0; }
      .nrow { display: flex; justify-content: space-between; align-items: center; height: 72px; padding: 0 24px; border-radius: 14px; background: #15171c; border: 2px solid var(--line); font-size: ${rtl ? 36 : 38}px; font-weight: 600; margin-top: 10px; opacity: 0; }
      .nrow span { ${rtl ? "padding-bottom: 8px;" : ""} }
      .up, .dn { display: block; width: 0; height: 0; border-left: 17px solid transparent; border-right: 17px solid transparent; }
      .up { border-bottom: 30px solid var(--good); } .dn { border-top: 30px solid var(--bad); }
      /* 6 - the sting */
      #sting { position: absolute; left: 72px; right: 72px; top: 620px; }
      #st1, #st2 { font-size: ${rtl ? 100 : 92}px; line-height: ${rtl ? 1.35 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; opacity: 0; }
      #st2 { color: var(--c); margin-top: ${rtl ? 16 : 30}px; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 386 : 366}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 20 : 12}px; }
      #fo, #foc, #fa, #fn, #fnr, #fq, #fm { opacity: 0; }
      #fo { position: relative; border: 3px dashed #5a606b; border-radius: 20px; padding: ${rtl ? "16px 22px 12px" : "22px 22px 14px"}; background: #15171c; }
      .fcap { position: absolute; ${S}: 22px; top: -24px; padding: ${rtl ? "0 14px 6px" : "0 14px"}; background: #131519; border-radius: 10px; font-size: 30px; line-height: 1.35; font-weight: 600; color: var(--muted); }
      .fline { font-size: 30px; line-height: ${rtl ? 1.45 : 1.3}; font-weight: 600; color: #8a909b; text-decoration: line-through; text-decoration-color: var(--bad); text-decoration-thickness: 3px; }
      #foc { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin-top: 8px; }
      .rc { padding: ${rtl ? "0 16px 6px" : "3px 16px"}; border-radius: 999px; border: 2px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); font-size: 30px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      .mst { display: flex; gap: 7px; align-items: center; margin-inline-start: 4px; }
      .mst i { display: block; width: 36px; height: 24px; border: 3px solid var(--bad); border-radius: 5px; }
      .mst i:nth-child(1) { transform: rotate(-8deg); } .mst i:nth-child(2) { transform: rotate(5deg); } .mst i:nth-child(3) { transform: rotate(-4deg); }
      #fa { align-self: center; position: relative; width: 6px; height: 22px; background: var(--c); border-radius: 3px; margin-bottom: 12px; }
      #fa::after { content: ""; position: absolute; left: -11px; top: 16px; border-left: 14px solid transparent; border-right: 14px solid transparent; border-top: 16px solid var(--c); }
      #fn { position: relative; border: 4px solid var(--c); border-radius: 22px; padding: ${rtl ? "16px 22px 14px" : "22px 22px 16px"}; background: rgba(var(--c-rgb), 0.07); }
      #fn .fcap { color: var(--c); }
      .fmain { font-size: ${rtl ? 44 : 44}px; line-height: ${rtl ? 1.55 : 1.28}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; color: var(--c); }
      #fnr { display: flex; flex-direction: column; gap: ${rtl ? 4 : 6}px; margin-top: ${rtl ? 4 : 10}px; }
      #fnr .srow { padding: 0; background: none; border: 0; border-radius: 0; gap: 14px; font-size: ${rtl ? 32 : 34}px; }
      #fnr .tickbox { width: 38px; height: 38px; font-size: 27px; border-radius: 8px; }
      #fnr .diam { width: 30px; height: 30px; margin: 4px; border-width: 3px; } #fnr .diam b { font-size: 22px; }
      #fnr .sfall { font-size: 30px; padding-inline-start: 52px; }
      .ask { text-align: center; padding: ${rtl ? "6px 20px 14px" : "12px 20px 14px"}; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 40 : 42}px; line-height: 1.3; font-weight: 800; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 8}px; padding-top: ${rtl ? 2 : 6}px; }
      .chip { padding: ${rtl ? "2px 24px 8px" : "8px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.35; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        ${heads}

        <div id="sw">
          <div id="card">
            <i id="edge"></i>
            <div id="capWrap"><div class="cap mono" id="cap1">${esc(c.cap)}</div><div class="cap mono" id="cap2">${esc(c.capNew)}</div></div>
            <div id="oldBlock">
              <div id="rowA">${T(c.rowA)}</div>
              <div id="rowB">${T(c.rowB)}<i id="strk"></i></div>
            </div>
            <div id="oldSmall">${T(c.oldLine)}</div>
            <div id="newLine">${line("nw")} <span class="ochip" id="spikeChip">${T(c.spikeChip)}</span></div>
            <div id="stamps">${stamps}</div>
          </div>
          <div id="cnt"><span id="cntL">${esc(c.counter)}</span><span id="digit"><i id="reel"></i><span id="zero">0</span></span></div>
          <div id="tally"><i id="ty0"></i><i id="ty1"></i><i id="ty2"></i></div>
          <div id="gridBlock">
            <div id="grid">${squares}</div>
            <div id="gside"><div id="g80">0</div><div id="spike">${T(c.spike)}</div></div>
          </div>
          <div id="rowsBlock">${scopeRows("sr")}
          </div>
        </div>

        <div class="abs" id="cal">${months}<i id="marker"></i></div>
        <div class="abs" id="find">
          <div class="fcapn">${esc(c.findCap)}</div>
          <div class="frow"><span>${esc(c.find1)}</span><i class="tk mk" id="mk1" style="color:var(--good)">${TICK}</i></div>
          <div class="frow"><span>${esc(c.find2)}</span><i class="tk mk" id="mk2" style="color:var(--bad)">${CROSS}</i><i id="und"></i></div>
        </div>
        <div class="abs" id="findMini"><span>${esc(c.findMini)}</span><i class="tk">${CROSS}</i></div>
        <div class="abs" id="card2">
          <div id="vpill">${esc(c.modelNow)}<i id="vstrike"></i></div>
          <div id="ncap">${esc(c.newerCap)}</div>
          <div class="nrow" id="nr1"><span>${esc(c.newer1)}</span><i class="up" id="tri1"></i></div>
          <div class="nrow" id="nr2"><span>${esc(c.newer2)}</span><i class="dn" id="tri2"></i></div>
        </div>

        <div id="sting"><div id="st1">${esc(c.sting1)}</div><div id="st2">${esc(c.sting2)}</div></div>

        <div class="abs" id="doc">
          <div id="docL">${esc(c.docLabel)}</div>
          <i class="db" style="width:88%"></i><i class="db" style="width:64%"></i>
          <div id="docRow"><span id="docOld">${T(c.oldLine)}</span><span id="docNew">${T(plain(c.newLine))}</span></div>
          <i class="db" style="width:76%"></i>
        </div>

        <div id="final">
          <div id="fo">
            <div class="fcap mono">${esc(c.cap)}</div>
            <div class="fline">${T(c.oldLine)}</div>
            <div id="foc"><span class="rc">${T(c.chipZero)}</span><span class="rc">${T(c.chipWrong)}</span><span class="mst"><i></i><i></i><i></i></span></div>
          </div>
          <div id="fa"></div>
          <div id="fn">
            <div class="fcap">${esc(c.capNew)}</div>
            <div class="fmain">${line("fw")} <span class="ochip">${T(c.spikeChip)}</span></div>
            <div id="fnr">${scopeRows("fr")}
            </div>
          </div>
          <div class="ask" id="fq">${esc(c.ask)}</div>
          <div class="meta" id="fm">
            <span class="chip">${T(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in", io = "power2.inOut";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // The background drifts until the final frame is built (42.4 s), then only the rail moves.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: 42.4, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: 42.4, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: k === "h2" ? 0.12 : 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - January: the slide is there from the first frame; the counter locks on 0 at 2.6 s.
      tl.fromTo("#sw", { opacity: 1, scale: 0.96, y: ${P.b1} }, { opacity: 1, scale: 1, y: ${P.b1}, duration: 0.4, ease: inn }, 0);
      tl.fromTo("#rowA", { opacity: 1, x: ${rtl ? 16 : -16} }, { opacity: 1, x: 0, duration: 0.2, ease: inn }, 0);
      tl.fromTo("#rowB", { opacity: 1, x: ${rtl ? 24 : -24} }, { opacity: 1, x: 0, duration: 0.4, ease: inn }, 0);
      tl.fromTo("#strk", { scaleX: 0 }, { scaleX: 0, duration: 0.01 }, 0);
      tl.fromTo("#cnt", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 2.0);
      tl.set("#reel", { opacity: 1 }, 2.05);
      tl.fromTo("#reel", { y: -460 }, { y: 0, duration: 0.5, ease: "none" }, 2.05);
      tl.to("#reel", { opacity: 0, duration: 0.08 }, 2.5);
      tl.fromTo("#zero", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.1, ease: "back.out(2)" }, 2.5);
      tl.to("#zero", { scale: 1.3, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 3.2);

      // 2 - the plan takes the line, not the caveat
      tl.to("#sw", { y: ${P.b2}, scale: ${P.s2}, duration: 0.5, ease: io }, 5.0);
      tl.fromTo("#doc", { opacity: 0, y: 360 }, { opacity: 1, y: 0, duration: 0.45, ease: inn }, 6.0);
      tl.fromTo("#docOld", { opacity: 0, y: -330, scale: 1.12 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: io }, 6.2);
      tl.to("#cnt", { opacity: 0.5, duration: 0.4 }, 6.3);
      tl.to("#docRow", { backgroundColor: "rgba(${rgb(v.color)}, 0.5)", duration: 0.2, yoyo: true, repeat: 1 }, 6.8);

      // 3 - March, event 1: the first error analysis
      tl.to("#doc", { opacity: 0, y: 360, duration: 0.4, ease: out }, 8.8);
      hide("#cnt", 8.8, 0.2);
      tl.set("#cnt", { display: "none" }, 9.02);
      tl.to("#sw", { y: ${P.b3}, scale: 0.72, duration: 0.45, ease: io }, 8.82);
      show("#cal", 9.2, { y: 20 }, 0.3);
      tl.to("#marker", { x: ${rtl ? -640 : 640}, duration: 1.0, ease: io }, 9.4);
      tl.to(["#mc0", "#mc1"], { opacity: 0.4, duration: 0.3 }, 10.4);
      tl.to("#mc2", { borderColor: "#f2b84b", backgroundColor: "rgba(242,184,75,0.16)", color: "#f2b84b", duration: 0.3 }, 10.4);
      tl.to("#marker", { backgroundColor: "#f2b84b", duration: 0.3 }, 10.4);
      show("#find", 10.8, { scaleY: 0.3, y: 0 }, 0.4);
      tl.fromTo("#find", { scaleY: 0.3 }, { scaleY: 1, duration: 0.4, ease: inn }, 10.8);
      tl.fromTo("#und", { scaleX: 0 }, { scaleX: 0, duration: 0.01 }, 10.8);
      tl.fromTo("#mk1", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 11.6);
      tl.fromTo("#mk2", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 12.4);
      tl.to("#und", { scaleX: 1, duration: 0.3, ease: inn }, 12.5);

      // 4 - March, event 2: the model version is withdrawn
      hide("#find", 14.2, 0.2);
      show("#findMini", 14.45, { y: 30 }, 0.3);
      show("#card2", 14.8, { y: 30 }, 0.35);
      tl.fromTo("#vstrike", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: io }, 15.2);
      tl.to("#vpill", { opacity: 0.75, duration: 0.3 }, 15.8);
      show("#ncap", 15.9, { y: 12 }, 0.3);
      show("#nr1", 16.3, { y: 16 }, 0.3);
      tl.fromTo("#tri1", { y: 12 }, { y: 0, duration: 0.4, ease: inn }, 16.4);
      show("#nr2", 17.0, { y: 16 }, 0.3);
      tl.fromTo("#tri2", { y: -12 }, { y: 0, duration: 0.4, ease: inn }, 17.1);

      // 5 - the proof: three stamps on the whole card
      tl.to(["#cal", "#findMini", "#card2"], { opacity: 0, scale: 0.9, duration: 0.35, ease: out }, 19.0);
      tl.to("#sw", { y: ${P.b5}, scale: 1, duration: 0.45, ease: io }, 19.05);
      tl.set("#tally", { display: "flex" }, 19.4);
      tl.to("#tally", { opacity: 1, duration: 0.3 }, 19.45);
      [[-6, 0], [4, 12], [-3, -4]].forEach(([r, y], i) => {
        const t = 19.7 + i * 0.4;
        tl.fromTo("#stp" + i, { opacity: 0, scale: 1.5, rotation: r, y: y }, { opacity: 1, scale: 1, rotation: r, y: y, duration: 0.2, ease: "power3.in" }, t);
        tl.fromTo("#card", { x: 0 }, { x: 6, duration: 0.04, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, t + 0.2);
        tl.to("#ty" + i, { backgroundColor: "#ff6b5e", borderColor: "#ff6b5e", duration: 0.15 }, t + 0.2);
      });

      // 6 - the sting: the firm line was never firm
      tl.to("#sw", { y: ${P.b6}, scale: 0.72, opacity: 0.4, duration: 0.4, ease: io }, 22.2);
      tl.set("#card", { borderStyle: "dashed" }, 22.3);
      show("#st1", 22.4, { y: 30 }, 0.4);
      show("#st2", 23.0, { y: 30 }, 0.4);

      // 7 - the flip: the same slot becomes a date for learning
      hide(["#st1", "#st2"], 25.6, 0.25);
      hide([".stp", "#tally"], 25.6, 0.4);
      tl.set("#tally", { display: "none" }, 26.02);
      tl.set("#card", { borderStyle: "solid" }, 25.7);
      tl.to("#sw", { y: ${P.b7}, scale: 1, opacity: 1, duration: 0.45, ease: io }, 25.65);
      tl.to("#strk", { scaleX: 1, duration: 0.6, ease: io }, 26.4);
      tl.to("#oldBlock", { opacity: 0, scale: 0.5, y: -40, duration: 0.3, ease: out }, 27.0);
      tl.set("#oldBlock", { display: "none" }, 27.32);
      tl.set(["#oldSmall", "#newLine"], { display: "block" }, 27.32);
      tl.set("#card", { paddingBottom: 30 }, 27.32);
      tl.to("#oldSmall", { opacity: 1, duration: 0.25 }, 27.33);
      tl.to("#card", { borderColor: "${v.color}", duration: 0.3 }, 27.33);
      tl.to("#edge", { opacity: 0, duration: 0.3 }, 27.33);
      tl.to("#cap1", { opacity: 0, duration: 0.25 }, 27.33);
      tl.to("#cap2", { opacity: 1, duration: 0.25 }, 27.33);
      tl.fromTo(".nw", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: ${(1.35 / (NW - 1)).toFixed(3)} }, 27.4);

      // 8 - how we will know: 80 historical corporate files
      tl.to("#sw", { y: ${P.b8}, duration: 0.4, ease: io }, 29.8);
      tl.set("#gridBlock", { display: "flex" }, 30.2);
      tl.to("#gridBlock", { opacity: 1, duration: 0.2 }, 30.2);
      for (let i = 0; i < ${ROWS * COLS}; i++) {
        tl.to("#sq" + i, { backgroundColor: "${v.color}", duration: 0.12 }, 30.4 + (i % ${COLS}) * 0.09 + Math.floor(i / ${COLS}) * 0.008);
      }
      const n80 = { v: 0 }, g80 = document.querySelector("#g80");
      tl.fromTo(n80, { v: 0 }, { v: 80, duration: 1.0, ease: "none", onUpdate: () => { g80.textContent = String(Math.round(n80.v)); } }, 30.4);
      show("#spike", 31.8, { y: 16 }, 0.3);

      // 9 - scope flexes, and the plan gets the new line
      hide("#gridBlock", 33.4, 0.22);
      tl.set("#gridBlock", { display: "none" }, 33.64);
      tl.to("#newLine", { opacity: 0, duration: 0.18, ease: out }, 33.4);
      tl.set("#newLine", { fontSize: ${NF[1]} }, 33.6);
      tl.to("#newLine", { opacity: 1, duration: 0.25, ease: inn }, 33.62);
      tl.to("#sw", { y: ${P.b9}, duration: 0.4, ease: io }, 33.4);
      tl.set("#spikeChip", { display: "inline-block" }, 33.65);
      tl.fromTo("#spikeChip", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 33.66);
      tl.set("#rowsBlock", { display: "flex" }, 33.9);
      show("#sr1", 34.0, { x: ${rtl ? 30 : -30}, y: 0 }, 0.35);
      show("#sr2", 34.8, { x: ${rtl ? 30 : -30}, y: 0 }, 0.35);
      show("#sr3", 35.6, { y: 12 }, 0.3);
      tl.fromTo("#doc", { opacity: 0, y: 360 }, { opacity: 1, y: 0, duration: 0.4, ease: inn, immediateRender: false }, 36.4);
      tl.set("#docOld", { textDecoration: "line-through", color: "#8a909b" }, 36.65);
      tl.to("#docOld", { opacity: 0, duration: 0.2 }, 36.8);
      tl.fromTo("#docNew", { opacity: 0, y: -240, scale: 1.12 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: io }, 36.7);
      tl.to("#docRow", { backgroundColor: "rgba(${rgb(v.color)}, 0.5)", duration: 0.2, yoyo: true, repeat: 1, immediateRender: false }, 37.2);

      // 10 - the final frame: built by 42.4 s, then still
      hide(["#sw", "#doc"], 39.6, 0.25);
      show("#fo", 40.0, { y: 20 }, 0.3);
      show("#foc", 40.4, { y: 10 }, 0.25);
      show("#fa", 40.7, { y: -10 }, 0.25);
      show("#fn", 41.0, { y: 20 }, 0.3);
      show("#fnr", 41.4, { y: 12 }, 0.3);
      show("#fq", 41.9, { y: 16 }, 0.25);
      show("#fm", 42.2, { y: 12 }, 0.2);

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
  const nl = plain(c.newLine);
  const extra = {
    h2: (t) => `${t}\n${c.docLabel} – ${c.oldLine}`,
    h3: (t) => `${t}\n${c.findCap}: ${c.find1} ${TICK} · ${c.find2} ${CROSS}`,
    h4: (t) => `${t}\n${c.newerCap} ${c.newer1} ▲ · ${c.newer2} ▼`,
    h5: (t) => `${t}\n${c.stamps.join(" · ")}`,
    h7: (t) => `${t}\n${nl}`,
    h8: (t) => `${t}\n${c.spike}`,
    h9: (t) => `${t}\n${c.row1}\n${c.row2}\n${c.fallback}`,
  };
  const cues = [[0.1, 4.9, `${c.cap} – ${c.rowA}\n${c.rowB}\n${c.chipZero}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h7") cues.push([22.4, 25.5, `${c.sting1}\n${c.sting2}`]);
    if (k === "h10") {
      cues.push([a + 0.05, 42.3, `${c[k]}\n${c.cap} – ${c.oldLine}\n${c.chipZero} · ${c.chipWrong}`]);
      cues.push([42.4, D - 0.2, `${c[k]}\n${c.capNew}: ${nl}\n${c.row1} · ${c.row2}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run
  // sits in a left-to-right isolate (U+2066 ... U+2069), so digits and glosses read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the January slide ("95% accurate") over the red counter locked on 0.
export const coverAt = 3.8;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 2, 5, 8.8, 14.2, 19, 22.2, 25.6, 29.8, 33.4, 39.6, 44.2, 49];
