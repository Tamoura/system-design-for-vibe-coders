// Lesson video: AI Product Management 6.3, "Resolved. She came back."
// Copy lives in videos/lessons/aipm-6.3.json.
import { W, H, esc, rgb, isoNum, iso } from "./kit.mjs";

const D = 49.5;
const STILL = 43; // the final frame is fully built here; nothing moves after it, the background included
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4.5, 9], ["h3", 9, 13], ["h4", 13, 17.5], ["h5", 17.5, 22], ["h6", 22, 27.5],
  ["h7", 27.5, 32], ["h8", 32, 36.5], ["h9", 36.5, 41], ["h10", 41, null],
];
// Geometry, measured from the start side (left in English, right in Arabic).
const DOT = { park: [126, 1150], bar: [126, 1020], stop: [648, 1020], strip: [648, 1170] };
const BAR = { x: 90, y: 1008, w: 900 };           // the 7-day bar; it carries no ticks and no day numbers
const STOP = DOT.stop[0] - BAR.x;                 // 558px of 900: an unlabelled point before the end
const TICK1 = [936, 556];                         // the tick in tile 1 at full size
// The tick's flight from the customer dot to tile 1: a quadratic curve through CTRL.
const FROM = [152, 1124], CTRL = [1016, 1128];
const bez = (t) => [0, 1].map((i) => (1 - t) ** 2 * FROM[i] + 2 * (1 - t) * t * CTRL[i] + t ** 2 * TICK1[i]);

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  // Whole words only; an English gloss in parentheses stays one left-to-right unit.
  const hw = (s) => esc(s).match(/\([A-Za-z][^)]*\)|\S+/g).map((w) => {
    if (w[0] === "(" && /[A-Za-z]/.test(w)) return `<span class="w"><bdi dir="ltr" class="lat">${w}</bdi></span>`;
    const num = /\d/.test(w);
    return `<span class="w${num ? " num" : ""}">${num ? isoNum(w) : w}</span>`;
  }).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${hw(c[k])}</h2>`).join("\n        ");
  const lat = (s) => iso(s).replace(/\([A-Za-z][^)]*\)/g, (m) => `<bdi dir="ltr" class="lat">${m}</bdi>`);
  const plus12 = `<bdi dir="ltr">+12%</bdi>`;
  const path = Array.from({ length: 15 }, (_, i) => bez((i + 1) / 16)).map(([x, y]) => `<i class="pd" style="${S}: ${(x - 5).toFixed(1)}px; top: ${(y - 5).toFixed(1)}px"></i>`).join("");
  const pills = (cls) => [c.ship, c.hold, c.roll].map((t) => `<span class="${cls}">${esc(t)}</span>`).join("");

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
      #h10 { text-align: center; font-size: 58px; line-height: ${rtl ? 1.36 : 1.12}; top: 182px; }
      .abs { position: absolute; opacity: 0; }
      .lat { font-family: "Inter", sans-serif; }
      /* a tick drawn in CSS: a filled circle with a rotated corner */
      .ck { --s: 56px; --k: #131519; display: block; position: relative; flex: none; width: var(--s); height: var(--s); border-radius: 50%; background: var(--good); border: 4px solid var(--good); }
      .ck::after { content: ""; position: absolute; left: 50%; top: 44%; width: calc(var(--s) * 0.22); height: calc(var(--s) * 0.42); border: solid var(--k); border-width: 0 calc(var(--s) * 0.11) calc(var(--s) * 0.11) 0; transform: translate(-50%, -50%) rotate(45deg); }
      .ck.o { background: #131519; border-color: var(--warn); --k: var(--warn); }
      .sk { display: block; height: 22px; border-radius: 11px; background: #5b616c; }
      .sk + .sk { margin-top: 20px; }
      /* 1 - the hook and the chat card, there from the first frame */
      #hk { position: absolute; left: 72px; right: 72px; top: 190px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; font-size: ${rtl ? 72 : 82}px; line-height: ${rtl ? 1.35 : 1.12}; }
      #hk2 { color: var(--warn); opacity: 0; }
      #chat { left: 150px; top: 440px; width: 780px; height: 770px; opacity: 1; border-radius: 40px; border: 3px solid #4a505b; background: var(--panel); overflow: hidden; display: flex; flex-direction: column; }
      #chatHead { height: 96px; padding: 0 34px; display: flex; align-items: center; gap: 18px; border-bottom: 2px solid var(--line); font-size: ${rtl ? 36 : 35}px; font-weight: 600; color: var(--muted); flex: none; }
      #chatHead i { width: 44px; height: 44px; border-radius: 50%; background: rgba(var(--c-rgb), 0.5); display: block; }
      #chatBody { flex: 1; padding: 44px 34px; display: flex; flex-direction: column; gap: 36px; }
      .bub { padding: 40px 36px; border-radius: 34px; }
      #bubC { align-self: flex-start; width: 420px; background: #2a2e36; border: 3px solid #4a505b; border-end-start-radius: 8px; }
      #bubA { align-self: flex-end; width: 520px; background: rgba(var(--c-rgb), 0.14); border: 3px solid rgba(var(--c-rgb), 0.5); border-end-end-radius: 8px; }
      #bubA .sk { background: rgba(var(--c-rgb), 0.55); }
      #status { position: absolute; left: 0; right: 0; bottom: 0; height: 150px; padding: 0 34px; display: flex; align-items: center; gap: 24px; background: #1f2a24; border-top: 3px solid var(--good); font-size: ${rtl ? 44 : 42}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #status .ck { --s: 84px; }
      /* the customer: one dot */
      .cdot { position: absolute; top: -36px; ${S}: -36px; width: 72px; height: 72px; border-radius: 50%; border: 6px solid var(--ink); background: #131519; opacity: 0; }
      .cdot .ck { --s: 36px; position: absolute; top: -16px; ${E}: -16px; border-width: 3px; }
      #dot2 { border-color: var(--warn); width: 56px; height: 56px; top: -28px; ${S}: -28px; border-width: 5px; z-index: 3; }
      #dot2 .ck { --s: 30px; top: -14px; ${E}: -14px; }
      .pd { position: absolute; width: 10px; height: 10px; border-radius: 50%; background: var(--good); opacity: 0; display: block; }
      #fly { position: absolute; top: -24px; ${S}: -24px; --s: 48px; opacity: 0; z-index: 3; }
      /* 2-3 - the dashboard */
      #dash { left: 72px; top: 420px; width: 936px; padding: 26px; border-radius: 30px; border: 2px solid var(--line); background: var(--panel); overflow: hidden; transform-origin: 50% 0; }
      #dTitle { height: 50px; line-height: 50px; margin-bottom: 14px; font-size: ${rtl ? 38 : 38}px; font-weight: 600; color: var(--muted); }
      .tile { position: relative; border-radius: 22px; border: 4px solid #4a505b; background: #15171c; }
      #t1 { height: 270px; display: flex; align-items: center; gap: 30px; padding: 0 36px; }
      #t1n { font-family: "Inter", sans-serif; font-size: 150px; line-height: 1; font-weight: 800; letter-spacing: -0.04em; color: var(--good); opacity: 0; min-width: 372px; text-align: ${S}; }
      #t1txt { flex: 1; padding-${E}: 76px; opacity: 0; }
      #t1l { font-size: ${rtl ? 42 : 38}px; line-height: 1.22; font-weight: 800; text-wrap: balance; }
      #t1s { font-size: ${rtl ? 38 : 37}px; line-height: 1.3; font-weight: 600; color: var(--muted); margin-top: 8px; }
      #t1ck { position: absolute; top: 18px; ${E}: 18px; opacity: 0; }
      #trow { display: flex; gap: 18px; margin-top: 18px; }
      .sm { flex: 1; height: 224px; padding: 30px 32px; }
      .sm > * { opacity: 0; }
      .tl { display: block; font-size: ${rtl ? 42 : 40}px; line-height: 1.25; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .tv { display: flex; align-items: center; gap: 22px; margin-top: 14px; }
      .tv b { font-size: ${rtl ? 66 : 68}px; line-height: 1.2; font-weight: 800; color: var(--good); }
      .dn { display: block; position: relative; width: 44px; height: 56px; flex: none; }
      .dn::before { content: ""; position: absolute; left: 17px; top: 0; width: 10px; height: 32px; border-radius: 5px 5px 0 0; background: var(--good); }
      .dn::after { content: ""; position: absolute; left: 0; top: 28px; border-left: 22px solid transparent; border-right: 22px solid transparent; border-top: 28px solid var(--good); }
      #sweep { position: absolute; left: 0; top: 0; bottom: 0; width: 320px; background: linear-gradient(90deg, rgba(108,196,160,0), rgba(108,196,160,0.28), rgba(108,196,160,0)); opacity: 0; display: block; }
      /* 4-5 - the 7-day bar */
      #track { ${S}: ${BAR.x}px; top: ${BAR.y}px; width: ${BAR.w}px; height: 24px; border-radius: 12px; background: #2f343d; overflow: hidden; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 0; background: #7d838e; display: block; }
      .bl { top: 1062px; font-size: ${rtl ? 36 : 35}px; line-height: 44px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #barA { ${S}: ${BAR.x}px; } #barB { ${E}: ${BAR.x}px; }
      #rb { ${S}: ${DOT.stop[0] - 160}px; top: 826px; width: 320px; padding: 32px 34px; border-radius: 34px; border-end-start-radius: 8px; border: 4px solid var(--warn); background: #2a2519; transform-origin: 50% 100%; }
      #rb .sk { background: rgba(242,184,75,0.6); }
      #brk { ${S}: ${BAR.x}px; top: 1122px; width: ${STOP}px; height: 20px; border: 4px solid var(--warn); border-top: none; border-radius: 0 0 8px 8px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #brkL { ${S}: ${BAR.x}px; top: 1154px; font-size: ${rtl ? 37 : 36}px; line-height: 46px; font-weight: 800; color: var(--warn); white-space: nowrap; }
      /* 6 - the proof */
      #still { ${E}: 170px; top: 430px; padding: ${rtl ? "1px 20px 5px" : "4px 20px"}; border-radius: 999px; border: 3px solid var(--good); background: #131519; font-size: ${rtl ? 31 : 30}px; line-height: 40px; font-weight: 800; white-space: nowrap; z-index: 2; }
      #stillLn { ${S}: 863px; top: 480px; width: 4px; height: 30px; border-radius: 2px; background: var(--good); transform-origin: 50% 0; z-index: 2; }
      #gt { ${S}: 72px; top: 965px; width: 826px; height: 120px; border-radius: 24px; border: 4px dashed #7d838e; background: #15171c; }
      #gbox { ${S}: 72px; top: 838px; width: 936px; height: 360px; border-radius: 24px; border: 4px solid var(--warn); background: #15171c; transform-origin: ${rtl ? "100%" : "0"} 0; }
      #gLabel { position: absolute; ${S}: 32px; top: 31px; font-size: ${rtl ? 37 : 35}px; line-height: 50px; font-weight: 800; color: var(--muted); white-space: nowrap; }
      #tog { position: absolute; ${E}: 28px; top: 31px; width: 96px; height: 50px; border-radius: 25px; background: #3a3f49; display: block; }
      #knob { position: absolute; ${S}: 6px; top: 6px; width: 38px; height: 38px; border-radius: 50%; background: #9aa0aa; display: block; }
      #gBadge { position: absolute; ${S}: 32px; top: 106px; padding: ${rtl ? "2px 22px 6px" : "5px 22px"}; border-radius: 999px; border: 3px solid var(--warn); background: rgba(242,184,75,0.14); color: var(--warn); font-size: ${rtl ? 35 : 34}px; line-height: 44px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #gauge { position: absolute; ${S}: 32px; top: 196px; width: 700px; height: 130px; opacity: 1; }
      #gTrack { position: absolute; left: 0; right: 0; top: 88px; height: 22px; border-radius: 11px; background: #2f343d; opacity: 0; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #gLim { position: absolute; ${S}: 464px; top: 58px; width: 6px; height: 72px; border-radius: 3px; background: var(--warn); opacity: 0; transform-origin: 50% 100%; display: block; }
      #gLimL { position: absolute; ${S}: 482px; top: 20px; font-size: ${rtl ? 36 : 36}px; line-height: 44px; font-weight: 800; color: var(--warn); opacity: 0; white-space: nowrap; }
      #gNeedle { position: absolute; ${S}: 0; top: 68px; width: 12px; height: 62px; border-radius: 6px; background: var(--ink); opacity: 0; display: block; }
      /* 7 - the question */
      #spk { ${E}: 72px; top: 1150px; width: 84px; height: 84px; border-radius: 50%; border: 5px solid var(--muted); background: var(--panel); }
      #qb { ${S}: 72px; top: 1112px; width: 836px; height: 132px; border-radius: 40px; border-end-end-radius: 8px; border: 4px solid var(--warn); background: #2a2519; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 60 : 56}px; font-weight: 800; white-space: nowrap; transform-origin: ${rtl ? "0" : "100%"} 100%; }
      /* 9 - the rule before the results */
      #mini { left: 72px; right: 72px; top: 420px; display: flex; gap: 20px; }
      .mt { flex: 1; height: 100px; border-radius: 18px; border: 4px solid var(--good); background: #15171c; display: flex; align-items: center; justify-content: center; gap: 14px; }
      .mt .ck { --s: 40px; border-width: 3px; }
      .mt .dn { transform: scale(0.7); }
      .mt.a { border-color: var(--warn); }
      .mt.a u { display: block; width: 110px; height: 12px; border-radius: 6px; background: #2f343d; position: relative; text-decoration: none; }
      .mt.a u::after { content: ""; position: absolute; ${S}: 66%; top: -14px; width: 5px; height: 40px; border-radius: 3px; background: var(--warn); }
      #rcard { ${S}: 72px; top: 570px; width: 510px; height: 640px; padding: 44px 40px; border-radius: 26px; background: #ece9e3; box-shadow: 14px 14px 0 rgba(0,0,0,0.35); }
      #rcard .sk { background: #b9b4a8; height: 20px; }
      #rpills { margin-top: 44px; display: flex; flex-direction: column; gap: 26px; }
      .rp { display: flex; align-items: center; justify-content: center; height: 126px; border-radius: 63px; border: 5px solid #131519; color: #131519; font-size: ${rtl ? 60 : 58}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #shut { ${E}: 72px; top: 570px; width: 400px; height: 640px; border-radius: 26px; border: 4px solid #5b616c; background: repeating-linear-gradient(180deg, #3a3f49 0 40px, #1b1e24 40px 48px); display: flex; align-items: center; justify-content: center; overflow: hidden; }
      #shut span { padding: ${rtl ? "8px 34px 14px" : "12px 34px"}; border-radius: 18px; border: 3px solid #7d838e; background: #131519; font-size: ${rtl ? 52 : 50}px; font-weight: 800; color: var(--muted); }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 376 : 400}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 30 : 27}px; }
      #final > * { opacity: 0; }
      #f1 { align-self: stretch; display: flex; align-items: stretch; }
      .ft { flex: 1; position: relative; padding: ${rtl ? "22px 24px 28px" : "18px 24px 22px"}; border-radius: 22px; background: #15171c; min-width: 0; }
      .ft.g { border: 4px solid var(--good); }
      .ft.a { border: 4px solid var(--warn); }
      .ft.g b { display: block; font-family: "Inter", sans-serif; font-size: 96px; line-height: 1.05; font-weight: 800; letter-spacing: -0.03em; color: var(--good); text-align: ${S}; }
      .ft span { display: block; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      .ft .sub { color: var(--muted); }
      .ft.g .ck { --s: 46px; position: absolute; top: 18px; ${E}: 18px; }
      .ft.a .bd { display: inline-block; padding: ${rtl ? "0 18px 4px" : "3px 18px"}; border-radius: 999px; border: 3px solid var(--warn); background: rgba(242,184,75,0.14); color: var(--warn); font-size: ${rtl ? 31 : 30}px; line-height: 38px; font-weight: 800; white-space: nowrap; }
      .ft.a .ql { margin-top: 10px; font-weight: 800; text-wrap: balance; }
      .fg { position: relative; height: 60px; margin-top: 8px; }
      .fg u { position: absolute; left: 0; right: 0; top: 40px; height: 14px; border-radius: 7px; background: #2f343d; display: block; }
      .fg i { position: absolute; ${S}: 0; top: 26px; width: 9px; height: 34px; border-radius: 5px; background: var(--ink); display: block; }
      .fg em { position: absolute; ${S}: 62%; top: 20px; width: 5px; height: 40px; border-radius: 3px; background: var(--warn); display: block; }
      .fg span { position: absolute; ${S}: calc(62% + 14px); top: -4px; color: var(--warn); font-weight: 800; line-height: 40px; }
      .fdot { position: absolute; top: 16px; ${E}: 22px; width: 44px; height: 44px; border-radius: 50%; border: 5px solid var(--warn); background: #131519; }
      .fdot .ck { --s: 24px; position: absolute; top: -12px; ${E}: -12px; border-width: 3px; }
      .join { flex: 0 0 48px; align-self: center; border-top: 4px dashed var(--muted); height: 0; }
      #f2 { font-size: ${rtl ? 32 : 31}px; line-height: 1.25; font-weight: 800; color: var(--warn); text-align: center; }
      #f3 { align-self: stretch; padding: ${rtl ? "12px 18px 16px" : "14px 18px"}; border-radius: 20px; border: 2px solid var(--line); background: var(--panel); display: flex; flex-direction: column; gap: 8px; }
      .rl { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      .rl > i { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; flex: none; }
      .rl > .t { flex: 1; min-width: 0; text-wrap: balance; }
      .rl > .nf { flex: none; }
      .fc { flex: none; padding: ${rtl ? "0 16px 4px" : "2px 12px"}; border-radius: 999px; border: 2px solid var(--ink); font-size: 30px; line-height: 38px; font-weight: 600; white-space: nowrap; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "8px 24px 14px" : "14px 24px"}; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 46 : 42}px; line-height: 1.2; font-weight: 800; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: ${rtl ? "4px 24px 8px" : "6px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 8px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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

        ${heads}

        <div id="hk"><div id="hk1">${esc(c.hk1)}</div><div id="hk2">${esc(c.hk2)}</div></div>
        <div class="abs" id="chat">
          <div id="chatHead"><i></i><span>${esc(c.chatHead)}</span></div>
          <div id="chatBody">
            <div class="bub" id="bubC"><i class="sk"></i><i class="sk" style="width: 62%"></i></div>
            <div class="bub" id="bubA"><i class="sk"></i><i class="sk"></i><i class="sk" style="width: 48%"></i></div>
          </div>
          <div id="status"><i class="ck" id="stCk"></i><span>${esc(c.status)}</span></div>
        </div>

        <div class="abs" id="dash">
          <div id="dTitle">${esc(c.panel)}</div>
          <div class="tile" id="t1">
            <b id="t1n"><bdi dir="ltr" id="t1v">+0%</bdi></b>
            <div id="t1txt"><div id="t1l">${esc(c.t1l)}</div><div id="t1s">${iso(c.t1s)}</div></div>
            <i class="ck" id="t1ck"></i>
          </div>
          <div id="trow">
            <div class="tile sm" id="t2"><span class="tl">${esc(c.t2l)}</span><div class="tv"><b>${esc(c.t2v)}</b></div></div>
            <div class="tile sm" id="t3"><span class="tl">${esc(c.t3l)}</span><div class="tv"><b>${esc(c.t3v)}</b><i class="dn"></i></div></div>
          </div>
          <i id="sweep"></i>
        </div>
        ${path}

        <div class="abs" id="track"><i id="fill"></i></div>
        <div class="abs bl" id="barA">${esc(c.barA)}</div>
        <div class="abs bl" id="barB">${iso(c.barB)}</div>
        <div class="abs" id="rb"><i class="sk"></i><i class="sk" style="width: 62%"></i></div>
        <div class="abs" id="brk"></div>
        <div class="abs" id="brkL">${iso(c.bracket)}</div>

        <div class="abs" id="still">${esc(c.still)}</div>
        <div class="abs" id="stillLn"></div>
        <div class="abs" id="gbox"></div>
        <div class="abs" id="gt">
          <div id="gLabel"><span id="gMain">${iso(c.dLabel)}</span><span id="gNot"> · ${esc(c.dNot)}</span></div>
          <i id="tog" data-layout-allow-overflow><i id="knob"></i></i>
          <div id="gBadge" data-layout-allow-overflow>${esc(c.badge)}</div>
          <div id="gauge" data-layout-allow-overflow><i id="gTrack"></i><i id="gLim"></i><div id="gLimL">${esc(c.limit)}</div><i id="gNeedle"></i></div>
        </div>

        <div class="abs" id="spk"></div>
        <div class="abs" id="qb">${esc(c.q)}</div>

        <div class="abs" id="mini">
          <div class="mt"><i class="ck"></i></div><div class="mt"><i class="ck"></i></div><div class="mt"><i class="dn"></i></div><div class="mt a"><u></u></div>
        </div>
        <div class="abs" id="rcard"><i class="sk"></i><i class="sk" style="width: 70%"></i><div id="rpills">${pills("rp")}</div></div>
        <div class="abs" id="shut"><span>${esc(c.results)}</span></div>

        <div class="cdot" id="dot"><i class="ck" id="dotCk"></i></div>
        <div class="cdot" id="dot2"><i class="ck o"></i></div>
        <i class="ck" id="fly"></i>

        <div id="final">
          <div id="f1">
            <div class="ft g"><b>${plus12}</b><span>${esc(c.fLabel)}</span><span class="sub">${iso(c.fSub)}</span><i class="ck"></i></div>
            <div class="join"></div>
            <div class="ft a"><div class="bd">${esc(c.badge)}</div><span class="ql">${iso(c.fQ)}</span>
              <div class="fg"><u></u><em></em><span>${esc(c.limit)}</span><i></i></div>
              <div class="fdot"><i class="ck o"></i></div>
            </div>
          </div>
          <div id="f2">${iso(c.cap)}</div>
          <div id="f3">
            <div class="rl"><i></i><span class="t">${lat(c.r1)}</span></div>
            <div class="rl"><i></i><span class="nf">${esc(c.r2)}</span>${pills("fc")}</div>
          </div>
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
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir};
      const FROM = ${JSON.stringify(FROM)}, CTRL = ${JSON.stringify(CTRL)}, TICK1 = ${JSON.stringify(TICK1)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      // A point measured from the start side (mirrored in Arabic).
      const P = (sx, y, more = {}) => ({ x: DIR * sx, y, ...more });
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      // The rail is full when the final frame is built (43.0 s); after that nothing moves.
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the chat card is there from the first frame; "She came back." lands at 0.9 s, the tick at 1.8 s
      tl.fromTo("#chat", { scale: 0.97 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.set("#hk2", { opacity: 1 }, 0.9);
      tl.fromTo("#status", { opacity: 0, y: 150 }, { opacity: 1, y: 0, duration: 0.4, ease: inn }, 1.8);
      tl.fromTo("#stCk", { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, 2.0);
      tl.to(["#chatHead", "#chatBody"], { opacity: 0.5, duration: 0.4 }, 3.6);
      tl.to("#stCk", { scale: 1.25, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, 3.7);
      hide("#hk", 4.25, 0.22);
      // 2 - the card becomes one customer dot; her tick flies into the first tile and is counted
      tl.to("#chat", { scale: 0.09, x: -DIR * 414, y: 330, opacity: 0, duration: 0.7, ease: "power2.inOut" }, 4.6);
      tl.set("#dot", P(126, 1150), 0);
      tl.fromTo("#dot", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 5.1);
      show("#dash", 5.4, { y: 30 }, 0.6);
      tl.fromTo(".pd", { opacity: 0 }, { opacity: 0.7, duration: 0.1, stagger: 0.045 }, 5.9);
      const fp = { t: 0 };
      const place = () => { const u = fp.t, k = (i) => (1 - u) * (1 - u) * FROM[i] + 2 * (1 - u) * u * CTRL[i] + u * u * TICK1[i]; gsap.set("#fly", { x: DIR * k(0), y: k(1) }); };
      tl.set("#fly", { opacity: 1 }, 5.9);
      tl.fromTo(fp, { t: 0 }, { t: 1, duration: 0.8, ease: "power1.inOut", onUpdate: place }, 5.9);
      tl.set("#fly", { opacity: 0 }, 6.72);
      tl.set("#t1ck", { opacity: 1 }, 6.7);
      hide(".pd", 6.7, 0.3);
      tl.to("#t1", { borderColor: "#6cc4a0", duration: 0.25 }, 6.7);
      tl.set("#t1n", { opacity: 1 }, 6.7);
      const cnt = { v: 0 }, t1v = document.getElementById("t1v");
      tl.fromTo(cnt, { v: 0 }, { v: 12, duration: 0.5, ease: "power1.out", onUpdate: () => { t1v.textContent = "+" + Math.round(cnt.v) + "%"; } }, 6.7);
      tl.fromTo("#t1txt", { opacity: 0, x: DIR * 20 }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 7.25);
      // 3 - the other two tiles fill: all good news
      [["#t2", 9.6], ["#t3", 10.3]].forEach(([s, t]) => {
        tl.to(s, { borderColor: "#6cc4a0", duration: 0.2 }, t);
        tl.fromTo(s, { backgroundColor: "#1f3a31" }, { backgroundColor: "#15171c", duration: 0.5, immediateRender: false }, t);
        tl.fromTo(s + " > *", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.12 }, t + 0.05);
      });
      tl.set("#sweep", { opacity: 1 }, 11.2);
      tl.fromTo("#sweep", { x: ${rtl ? 936 : -320} }, { x: ${rtl ? -320 : 936}, duration: 0.9, ease: "sine.inOut" }, 11.2);
      tl.set("#sweep", { opacity: 0 }, 12.15);
      // 4 - follow her: the dashboard steps back, a 7-day bar draws, the dot glides along it
      tl.to("#dash", { scale: 0.6, duration: 0.5, ease: "power2.inOut" }, 13.1);
      tl.fromTo("#track", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 13.4);
      show("#barA", 13.6, { y: 12 }, 0.3);
      show("#barB", 14.1, { y: 12 }, 0.3);
      tl.to("#dot", { y: 1020, duration: 0.4, ease: "power2.inOut" }, 14.4);
      tl.to("#dot", { x: DIR * 648, duration: 2.4, ease: "none" }, 14.9);
      tl.to("#fill", { width: ${STOP}, duration: 2.4, ease: "none" }, 14.9);
      // 5 - same issue: she is back, inside the window
      tl.fromTo("#dot", { y: 1020 }, { y: 1010, duration: 0.07, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 17.8);
      tl.to("#dot", { borderColor: "#f2b84b", duration: 0.3 }, 17.9);
      tl.to("#dotCk", { backgroundColor: "#131519", borderColor: "#f2b84b", "--k": "#f2b84b", duration: 0.3 }, 17.9);
      tl.fromTo("#rb", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 18.4);
      tl.fromTo("#brk", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.5, ease: inn }, 19.2);
      show("#brkL", 19.55, { y: 12 }, 0.3);
      // 6 - the proof: she bumps off every tile, is still inside tile 1 as a success, and has no tile of her own
      hide(["#rb", "#brk", "#brkL", "#barA", "#barB"], 21.75);
      tl.to("#dash", { scale: 0.82, duration: 0.5, ease: "power2.inOut" }, 22.2);
      tl.to("#track", { y: 150, scaleY: 0.5, opacity: 0.6, duration: 0.5, ease: "power2.inOut" }, 22.2);
      tl.to("#dot", { y: 1170, scale: 0.6, duration: 0.5, ease: "power2.inOut" }, 22.2);
      tl.set("#dot2", P(648, 1170), 0);
      tl.fromTo("#dot2", { opacity: 0 }, { opacity: 1, duration: 0.15 }, 22.75);
      tl.to("#dot2", P(355, 946, { duration: 0.3, ease: "power2.inOut" }), 22.8);
      tl.to("#dot2", { y: 932, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 23.12);
      tl.to("#dot2", P(725, 946, { duration: 0.28, ease: "power2.inOut" }), 23.4);
      tl.to("#dot2", { y: 932, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 23.7);
      tl.to("#dot2", P(962, 946, { duration: 0.2, ease: "power2.inOut" }), 23.92);
      tl.to("#dot2", { y: 532, duration: 0.3, ease: "power2.inOut" }, 24.12);
      tl.fromTo("#stillLn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: inn }, 24.4);
      show("#still", 24.5, { y: 10 }, 0.3);
      tl.to("#t1ck", { scale: 1.35, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 24.6);
      show("#gt", 25.2, { y: 20 }, 0.4);
      tl.to("#dot2", { y: 1025, x: DIR * 954, duration: 0.4, ease: "power2.inOut" }, 26.0);
      // 7 - the turn: the missing question
      hide(["#track", "#dot", "#still", "#stillLn"], 27.25);
      tl.to("#dash", { opacity: 0.55, duration: 0.3 }, 27.6);
      show("#spk", 28.4, { scale: 0.4 }, 0.3);
      tl.fromTo("#qb", { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 28.55);
      tl.to("#gt", { scale: 1.04, borderColor: "#f2b84b", duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 30.4);
      // 8 - the remedy: switch it on. The tile becomes a guardrail metric with a limit; the needle never moves
      tl.to(["#spk", "#qb"], { opacity: 0, scale: 0.4, duration: 0.25, ease: out }, 31.7);
      tl.to("#dash", { scale: 0.6, opacity: 1, duration: 0.45, ease: "power2.inOut" }, 32.05);
      tl.to("#knob", { x: DIR * 46, backgroundColor: "#131519", duration: 0.25, ease: "power2.inOut" }, 32.4);
      tl.to("#tog", { backgroundColor: "#f2b84b", duration: 0.25 }, 32.4);
      tl.to("#gt", { borderColor: "#f2b84b", duration: 0.5 }, 32.6);
      tl.set("#gt", { borderStyle: "solid" }, 32.9);
      tl.to("#gNot", { opacity: 0, duration: 0.2 }, 32.9);
      tl.to("#gLabel", { color: "#ece9e3", duration: 0.3 }, 32.9);
      tl.to("#gt", { y: -127, borderColor: "rgba(242,184,75,0)", backgroundColor: "rgba(21,23,28,0)", duration: 0.4, ease: "power2.inOut" }, 33.1);
      tl.fromTo("#gbox", { opacity: 0, scaleX: ${826 / 936}, scaleY: ${120 / 360} }, { opacity: 1, scaleX: ${826 / 936}, scaleY: 1, duration: 0.4, ease: "power2.inOut" }, 33.1);
      tl.to("#dot2", { y: 1010, duration: 0.4, ease: "power2.inOut" }, 33.1);
      tl.fromTo("#gBadge", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 33.35);
      tl.fromTo("#gTrack", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.5, ease: inn }, 33.6);
      tl.fromTo("#gNeedle", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 33.7);
      tl.fromTo("#gLim", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 34.0);
      tl.fromTo("#gLimL", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 34.15);
      tl.to("#gbox", { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 34.6);
      tl.to("#tog", { x: DIR * 110, duration: 0.4, ease: "power2.inOut" }, 34.6);
      tl.to("#dot2", { x: DIR * 930, duration: 0.4, ease: "power2.inOut" }, 34.6);
      tl.to("#dot2", { scale: 1.3, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 35.05);
      // 9 - the rule is written while the results stay shut
      hide(["#dash", "#gt", "#gbox", "#dot2"], 36.25);
      show("#mini", 36.8, { y: -20 }, 0.35);
      show("#rcard", 37.0, { y: 80 }, 0.45);
      [".rp:nth-child(1)", ".rp:nth-child(2)", ".rp:nth-child(3)"].forEach((s, i) => tl.fromTo(s, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 37.6 + i * 0.4));
      show("#shut", 38.8, { y: 30 }, 0.4);
      // 10 - the final frame: built by 43.0 s, then still
      hide(["#mini", "#rcard", "#shut"], 40.72);
      show("#f1", 41.4, { y: 20 }, 0.35);
      show("#f2", 41.7, { y: 12 }, 0.25);
      show("#f3", 42.0, { y: 14 }, 0.3);
      show("#f4", 42.4, { y: 14 }, 0.25);
      show("#f5", 42.7, { y: 10 }, 0.25);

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
    h2: (t) => `${t}\n${c.panel}: ${c.t1l} · +12% · ${c.t1s}`,
    h3: (t) => `${t}\n${c.t2l}: ${c.t2v} · ${c.t3l}: ${c.t3v}`,
    h4: (t) => `${t}\n${c.barA} · ${c.barB}`,
    h5: (t) => `${t}\n${c.bracket}`,
    h6: (t) => `${t}\n${c.still}\n${c.dLabel} · ${c.dNot}`,
    h7: (t) => `${t}\n${c.q}`,
    h8: (t) => `${t}\n${c.dLabel} · ${c.badge} · ${c.limit}`,
    h9: (t) => `${t}\n${c.ship} · ${c.hold} · ${c.roll}\n${c.results}`,
  };
  const cues = [[0.1, 4.3, `${c.chatHead}: ${c.status}\n${c.hk1} ${c.hk2}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h10") {
      cues.push([a + 0.05, 45.0, `${c[k]}\n+12% · ${c.fLabel} · ${c.fSub}\n${c.cap}\n${c.badge}: ${c.fQ}`]);
      cues.push([45.1, D - 0.2, `${c.r1}\n${c.r2} ${c.ship} · ${c.hold} · ${c.roll}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the chat card with its green "Resolved without a human" tick under "Resolved. She came back."
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
// One per beat; the final frame takes two lines (the rule, then the question).
export const SEGMENTS = [0, 4.5, 9, 13, 17.5, 22, 27.5, 32, 36.5, 41, 43.5, 49.5];
