// Lesson video: AI Product Management 1.1, "Approved. Then declined. Nothing changed."
// Copy and numbers live in videos/lessons/aipm-1.1.json. Every picture is schematic: grey bars, no amounts.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 50, STILL = 43; // nothing moves after STILL
// Headline beats: [key, start, end]. Beat 1 (#hook) is on screen from frame 0; h9 is the rule and stays.
const HEADS = [
  ["h2", 4.5, 8.3], ["h3", 8.3, 14.9], ["h4", 14.9, 19.3], ["h5", 19.3, 24.3],
  ["h6", 24.3, 29.5], ["h7", 29.5, 33.7], ["h8", 33.7, 37.7], ["h9", 37.7, null],
];
const TICK = "✓", CROSS = "✗";
const PICK = 5; // the idea chip that becomes the idea card

// Whole words, with one phrase in the accent colour.
function ruleWords(s, accent) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.split(/\s+/), a = (accent || "").split(/\s+/).filter(Boolean);
  let at = -1;
  for (let i = 0; a.length && i + a.length <= t.length; i++) if (a.every((w, j) => strip(t[i + j]) === w)) { at = i; break; }
  return t.map((w, i) => `<span class="w${at >= 0 && i >= at && i < at + a.length ? " acc" : ""}">${esc(w)}</span>`).join(" ");
}
const sk = (ws, cls = "") => ws.map((w) => `<i class="sk ${cls}" style="width:${w}%"></i>`).join("");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const O = rtl ? "100%" : "0";                                   // transform origin on the start side
  const AR = rtl ? "←" : "→";
  const pct = (x) => `${Math.round(x * 100)}%`;
  const [T1, T2] = v.ticks, SCORE = v.score;
  // Final-frame layout (px from the top). The rule and the seats sit here from beat 8 on.
  const L = rtl
    ? { rule: 176, app: 347, seat: 414, seatH: 176, under: 606, bar: 738, ask: 962, meta: 1070 }
    : { rule: 170, app: 316, seat: 396, seatH: 176, under: 590, bar: 730, ask: 948, meta: 1070 };
  const BAR6 = 770, BAR7 = 352;            // the bar's top in beats 6 and 7
  const pinX = rtl ? W - 72 - 936 * SCORE : 72 + 936 * SCORE;
  const heads = HEADS.map(([k]) => (k === "h9"
    ? `<h2 class="head" id="h9"><span class="l1">${ruleWords(c.rule1, c.rule1acc)}</span><span class="l2">${ruleWords(c.rule2, c.rule2acc)}</span></h2>`
    : `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`)).join("\n        ");
  const run = (n) => `${esc(c.run)} <bdi dir="ltr">${n}</bdi>`;
  const bubble = (id, n, ok) => `<div class="abs vb ${ok ? "ok" : "no"}" id="${id}"><span class="runL">${run(n)}</span><b>${esc(ok ? c.approve : c.decline)}</b><i class="tk${ok ? "" : " x"}">${ok ? TICK : CROSS}</i></div>`;
  const ideas = Array.from({ length: 12 }, (_, i) => `<div class="ic" id="ic${i}">${sk([82, 56])}<span class="gp" dir="ltr">${esc(c.pill)}</span></div>`).join("");
  const panel = (id, n, ok) => `<div class="ap" id="${id}"><span class="runL">${run(n)}</span><div class="vline"><b class="vw ${ok ? "ok" : "no"}">${esc(ok ? c.approve : c.decline)}</b><i class="tk${ok ? "" : " x"}">${ok ? TICK : CROSS}</i></div>${sk([100, 90, 96, 84, 58], "tl")}</div>`;
  const rows = [1, 2, 3].map((n) => `<div class="rr" id="rr${n}"><span>${run(n)}</span><i class="ar">${AR}</i><b class="rp">${esc(c.refer)}</b></div>`).join("");
  const lock = (id) => `<i class="lock" id="${id}"><b></b></i>`;
  const num = (x) => `<bdi dir="ltr" class="mono">${x}</bdi>`;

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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${O} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num, .acc { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 186px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h9 { top: ${L.rule}px; text-align: center; font-size: ${rtl ? 56 : 58}px; line-height: ${rtl ? 1.36 : 1.08}; }
      #h9 span.l1, #h9 span.l2 { display: block; text-wrap: balance; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .tk.x { color: var(--bad); }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .sk { display: block; height: 14px; border-radius: 7px; background: #4a505b; }
      .runL { font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .lock { position: relative; width: 44px; height: 54px; flex: none; display: block; }
      .lock::before { content: ""; position: absolute; left: 8px; top: 0; width: 28px; height: 30px; border: 6px solid var(--c); border-bottom: 0; border-radius: 14px 14px 0 0; }
      .lock b { position: absolute; left: 0; right: 0; bottom: 0; height: 30px; border-radius: 8px; background: var(--c); display: block; }
      /* 1 - the hook: one application, two verdicts */
      #app { left: 72px; right: 72px; top: 186px; height: 150px; border-radius: 24px; border: 3px solid #5a606b; background: var(--panel); display: flex; align-items: center; gap: 28px; padding: 0 32px; }
      .doc { width: 62px; height: 80px; flex: none; border-radius: 10px; border: 4px solid var(--ink); display: flex; flex-direction: column; justify-content: center; gap: 9px; padding: 0 9px; }
      .doc b { display: block; height: 5px; border-radius: 3px; background: var(--ink); }
      .doc b:last-child { width: 60%; }
      .appT { flex: 1; display: flex; flex-direction: column; gap: 12px; }
      .appT span { font-size: ${rtl ? 38 : 36}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      #lock { opacity: 0; }
      #sender { ${S}: 76px; top: ${rtl ? 350 : 354}px; font-size: ${rtl ? 34 : 34}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .vb { ${S}: 72px; width: 600px; height: 116px; border-radius: 34px; border-end-start-radius: 8px; border: 4px solid var(--good); background: #1b2420; display: flex; align-items: center; gap: 22px; padding: 0 32px; }
      .vb.no { border-color: var(--bad); background: #261a1b; }
      .vb b { font-size: ${rtl ? 60 : 62}px; font-weight: 800; color: var(--good); white-space: nowrap; }
      .vb.no b { color: var(--bad); }
      .vb .tk { font-size: 60px; margin-inline-start: auto; }
      #vb1 { top: 406px; } #vb2 { top: 538px; }
      .bk { background: #7d838e; }
      #bk0 { ${S}: 722px; top: 336px; width: 3px; height: 263px; }
      #bk1 { ${S}: 676px; top: 462px; width: 46px; height: 3px; }
      #bk2 { ${S}: 676px; top: 596px; width: 49px; height: 3px; }
      #illus { ${S}: 746px; top: ${rtl ? 506 : 510}px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #hook { position: absolute; ${S}: 72px; top: ${rtl ? 706 : 724}px; font-size: ${rtl ? 96 : 104}px; line-height: ${rtl ? 1.28 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      #hook span { display: block; opacity: 0; }
      #hook2 { color: var(--bad); }
      /* 2 - twelve ideas */
      #grid { position: absolute; left: 72px; top: 372px; width: 936px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
      .ic { height: 150px; border-radius: 16px; background: var(--panel); border: 2px solid #3a3f49; padding: 22px 20px; display: flex; flex-direction: column; gap: 12px; align-items: flex-start; opacity: 0; }
      .gp { margin-top: auto; padding: 2px 14px; border-radius: 999px; border: 2px solid var(--c); color: var(--c); font-family: "Inter", sans-serif; font-size: 30px; line-height: 38px; font-weight: 600; }
      #idea { left: 72px; right: 72px; top: 884px; padding: 28px 36px 34px; border-radius: 26px; border: 4px solid var(--c); background: #1d1b26; display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
      #idea .gp { margin-top: 0; font-size: 34px; line-height: 44px; }
      #idea b { font-size: ${rtl ? 54 : 58}px; line-height: ${rtl ? 1.36 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      /* 3 - Rania's question */
      #ideaStrip { ${S}: 72px; top: ${rtl ? 366 : 348}px; display: flex; align-items: center; gap: 14px; padding: 8px 20px; border-radius: 16px; border: 2px solid #4a505b; background: var(--panel); font-size: ${rtl ? 33 : 32}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      #ideaStrip .gp { margin-top: 0; }
      #quote { left: 72px; right: 72px; top: 520px; padding: 78px 48px 60px; border-radius: 30px; border: 3px solid #4a505b; border-inline-start: 16px solid var(--c); background: var(--panel); }
      #qName { position: absolute; ${S}: 32px; top: -30px; padding: 4px 26px; border-radius: 999px; background: var(--c); color: #131519; font-size: ${rtl ? 38 : 38}px; line-height: 52px; font-weight: 800; }
      #quote p { font-size: ${rtl ? 96 : 88}px; line-height: ${rtl ? 1.36 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #q2 { color: var(--warn); margin-top: 22px; }
      /* 4 - run it again */
      .wrapC { position: absolute; left: 72px; right: 72px; display: flex; justify-content: center; }
      #llmWrap { top: 522px; }
      #llmTile { padding: 0 40px; height: 76px; border-radius: 18px; border: 4px solid var(--c); background: #1d1b26; color: var(--c); font-size: ${rtl ? 44 : 46}px; line-height: 68px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #fork { left: 0; top: 598px; width: ${W}px; height: 60px; }
      #fork i { position: absolute; background: #7d838e; display: block; }
      #fork .f0 { left: 538px; top: 0; width: 4px; height: 26px; }
      #fork .f1 { left: 298px; top: 24px; width: 484px; height: 4px; }
      #fork .f2, #fork .f3 { top: 24px; width: 4px; height: 24px; }
      #fork .f2 { left: 298px; } #fork .f3 { left: 778px; }
      #fork .f2::after, #fork .f3::after, #arr5::after, .fa .d::after { content: ""; position: absolute; left: -8px; bottom: -12px; border: 10px solid transparent; border-bottom: 0; border-top: 14px solid #7d838e; }
      #panels { position: absolute; left: 72px; right: 72px; top: 664px; display: flex; gap: 24px; }
      .ap { flex: 1; height: 372px; border-radius: 24px; border: 3px solid #5a606b; background: var(--panel); padding: 22px 28px; display: flex; flex-direction: column; gap: 22px; opacity: 0; }
      .vline { display: flex; align-items: center; gap: 16px; margin-top: -8px; }
      .vw { font-size: ${rtl ? 54 : 56}px; line-height: 1.2; font-weight: 800; color: var(--good); opacity: 0; }
      .vw.no { color: var(--bad); }
      .vline .tk { font-size: 52px; opacity: 0; }
      .ap .sk { height: 16px; border-radius: 8px; transform-origin: ${O} 50%; }
      #neq { left: 498px; top: 808px; width: 84px; height: 84px; border-radius: 50%; border: 4px solid var(--warn); background: #131519; color: var(--warn); font-family: "Inter", sans-serif; font-size: 58px; line-height: 72px; font-weight: 800; text-align: center; }
      #sameCap { top: 1062px; }
      #sameCap span { padding: 8px 26px; border-radius: 999px; border: 2px solid #4a505b; background: var(--panel); color: var(--muted); font-size: ${rtl ? 34 : 32}px; line-height: 1.4; font-weight: 600; white-space: nowrap; }
      /* 5 - the score */
      #mlWrap { top: 522px; }
      #mlTile { padding: 14px 44px 18px; border-radius: 22px; border: 4px solid var(--c); background: #1d1b26; text-align: center; opacity: 0; }
      #mlTile b { display: block; color: var(--c); font-size: ${rtl ? 48 : 50}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      #mlTile span { display: block; color: var(--muted); font-size: ${rtl ? 34 : 33}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      #arr5 { left: 538px; top: ${rtl ? 692 : 680}px; width: 4px; height: 48px; background: #7d838e; transform-origin: 50% 0; }
      #score { left: 72px; right: 72px; top: ${rtl ? 764 : 752}px; text-align: center; font-family: "Inter", sans-serif; font-size: 220px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; color: var(--c); font-variant-numeric: tabular-nums; }
      #scoreL { left: 72px; right: 72px; top: ${rtl ? 996 : 990}px; text-align: center; font-size: ${rtl ? 46 : 44}px; font-weight: 600; }
      /* 6 - the threshold bar: pin and scale above, zones in the track, actions beneath */
      #bar { position: absolute; left: 72px; width: 936px; top: ${L.bar}px; height: 204px; }
      .endN { position: absolute; top: 12px; font-size: 30px; line-height: 38px; color: var(--muted); opacity: 0; }
      #end0 { ${S}: 2px; } #end1 { ${E}: 2px; }
      #track { position: absolute; left: 0; right: 0; top: 62px; height: 56px; border-radius: 14px; overflow: hidden; background: #171a1f; box-shadow: inset 0 0 0 2px #4a505b; transform-origin: ${O} 50%; opacity: 0; }
      .z { position: absolute; top: 0; bottom: 0; transform-origin: ${O} 50%; opacity: 0; }
      .zr { inset-inline-start: 0; width: ${pct(T1)}; background: rgba(255,107,94,0.5); }
      .za { inset-inline-start: ${pct(T1)}; width: ${pct(T2 - T1)}; background: rgba(242,184,75,0.5); }
      .zg { inset-inline-start: ${pct(T2)}; width: ${pct(1 - T2)}; background: rgba(108,196,160,0.5); }
      .tick { position: absolute; top: 0; bottom: 0; width: 4px; background: var(--ink); opacity: 0; transform-origin: 50% 0; }
      .tick bdi { font-style: normal; position: absolute; ${S}: 12px; top: 0; font-size: 30px; line-height: 56px; font-weight: 500; color: #fff; }
      #pin { position: absolute; inset-inline-start: ${pct(SCORE)}; top: 0; width: 0; height: 118px; opacity: 0; }
      #pin bdi { position: absolute; left: -62px; width: 124px; top: 0; text-align: center; font-size: 38px; line-height: 46px; font-weight: 500; color: #131519; background: var(--ink); border-radius: 12px; }
      #pin i { position: absolute; left: -11px; top: 45px; border: 11px solid transparent; border-bottom: 0; border-top: 15px solid var(--ink); }
      #pin u { position: absolute; left: -2px; top: 58px; width: 4px; height: 62px; background: var(--ink); }
      .zl { position: absolute; top: 128px; text-align: center; font-size: ${rtl ? 32 : 30}px; line-height: ${rtl ? 1.3 : 1.25}; font-weight: 600; opacity: 0; }
      #zlr { inset-inline-start: 0; width: ${pct(T1)}; color: #ff8d83; }
      #zla { inset-inline-start: ${pct(T1)}; width: ${pct(T2 - T1)}; color: var(--warn); }
      #zlg { inset-inline-end: -34px; color: var(--good); white-space: nowrap; }
      /* 7 - the same action on every run */
      #rows { position: absolute; left: 72px; right: 72px; top: 598px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
      .rr { width: 640px; height: 92px; border-radius: 18px; background: var(--panel); border: 2px solid #3a3f49; display: flex; align-items: center; justify-content: center; gap: 30px; font-size: ${rtl ? 44 : 44}px; font-weight: 600; opacity: 0; }
      .rr .ar { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--muted); }
      .rp { padding: 2px 30px; border-radius: 999px; border: 3px solid var(--warn); background: rgba(242,184,75,0.12); color: var(--warn); font-weight: 800; line-height: 1.4; }
      #eqB { ${E}: 156px; top: 644px; width: 24px; height: 216px; border: 4px solid var(--warn); border-inline-start: 0; }
      #eqS { ${E}: 96px; top: 712px; font-family: "Inter", sans-serif; font-size: 62px; line-height: 80px; font-weight: 800; color: var(--warn); }
      #cons { top: 950px; gap: 14px; }
      #cons span { padding: 9px 24px; border-radius: 999px; border: 2px solid var(--c); background: rgba(var(--c-rgb), 0.08); font-size: ${rtl ? 34 : 34}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      /* 8 - two seats */
      #seats { position: absolute; left: 72px; right: 72px; top: ${L.seat}px; height: ${L.seatH}px; display: flex; gap: 24px; }
      .seat { flex: 1; position: relative; border-radius: 22px; border: 3px dashed #6a707b; background: #15171c; padding: 0 18px; padding-inline-end: 92px; display: flex; align-items: center; opacity: 0; }
      .st { display: block; font-size: ${rtl ? 38 : 40}px; line-height: ${rtl ? 62 : 58}px; font-weight: 600; }
      .cp { display: inline-block; padding: 0 14px; margin-inline-end: 6px; border-radius: 12px; border: 3px solid var(--c); background: #1d1b26; color: var(--c); font-weight: 800; line-height: ${rtl ? 50 : 48}px; white-space: nowrap; }
      #seatD { z-index: 2; } /* the chip flies over the other seat, not under it */
      #llmFly { display: inline-block; }
      #llmWrong { border-color: var(--bad); color: var(--muted); background: #1b1e24; }
      #mlSeat { display: none; }
      #llmSeat { opacity: 0; }
      .seat .lock { position: absolute; inset-inline-end: 24px; top: 50%; margin-top: -27px; opacity: 0; }
      .seat .lock::before { border-color: var(--good); } .seat .lock b { background: var(--good); }
      #letter { position: absolute; inset-inline-end: 18px; top: 50%; margin-top: -42px; width: 62px; height: 84px; border-radius: 8px; border: 3px solid var(--ink); padding: 11px 8px 0; display: flex; flex-direction: column; gap: 8px; opacity: 0; }
      #letter .sk { height: 5px; background: var(--ink); }
      #letter .sig { width: 45%; margin-top: 5px; margin-inline-start: auto; background: var(--c); }
      .lk { top: ${L.seat - 58}px; width: 3px; height: 54px; background: var(--c); transform-origin: 50% 0; }
      #lk1 { ${S}: 298px; } #lk2 { ${E}: 298px; }
      /* 10 - the final frame assembles around the rule and the seats */
      #appS { top: ${L.app}px; }
      #appS span { min-width: 300px; text-align: center; padding: 0 24px; height: 48px; border-radius: 12px; border: 2px solid #6a707b; background: var(--panel); font-size: ${rtl ? 31 : 30}px; line-height: 44px; font-weight: 600; white-space: nowrap; }
      .fa { top: ${L.app + 23}px; height: ${L.seat - L.app - 23}px; width: 90px; }
      .fa .h { position: absolute; left: 0; right: 0; top: 0; height: 3px; background: #7d838e; }
      .fa .d { position: absolute; top: 0; bottom: 14px; width: 3px; background: #7d838e; }
      .fa .d::after { left: -8.5px; }
      #fa1 { ${S}: 298px; } #fa1 .d { ${S}: 0; }
      #fa2 { ${E}: 298px; } #fa2 .d { ${E}: 0; }
      #under { position: absolute; left: 72px; right: 72px; top: ${L.under}px; display: flex; gap: 24px; }
      #under > div { flex: 1; opacity: 0; }
      #resL { padding: ${rtl ? 12 : 14}px 6px; border-radius: 16px; border: 2px solid var(--warn); background: rgba(242,184,75,0.1); color: var(--warn); text-align: center; font-size: ${rtl ? 36 : 35}px; line-height: 1.35; font-weight: 800; white-space: nowrap; }
      #mini { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 2 : 4}px; }
      .mb { display: flex; gap: 12px; }
      .mb span { padding: 0 16px; border-radius: 14px; border: 2px solid #5a606b; background: var(--panel); color: var(--muted); font-size: 30px; line-height: 42px; font-weight: 600; white-space: nowrap; display: flex; gap: 10px; }
      #mini small { font-size: ${rtl ? 32 : 30}px; line-height: ${rtl ? 1.3 : 1.22}; font-weight: 600; color: var(--muted); text-align: center; text-wrap: balance; }
      #ask { left: 72px; right: 72px; top: ${L.ask}px; padding: ${rtl ? "8px 26px 10px" : "12px 26px 14px"}; border-radius: 16px; border: 2px solid #4a505b; border-inline-start: 12px solid var(--warn); background: var(--panel); font-size: ${rtl ? 38 : 34}px; line-height: ${rtl ? 1.42 : 1.24}; font-weight: 800; text-wrap: balance; }
      #meta { left: 72px; right: 72px; top: ${L.meta}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 6}px; }
      .chip { padding: 5px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; line-height: 1.3; white-space: nowrap; padding: 6px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: ${rtl ? 1.34 : 1.26}; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        ${heads}

        <div class="abs" id="app"><i class="doc"><b></b><b></b><b></b></i><div class="appT"><span>${esc(c.cardTitle)}</span>${sk([72, 46])}</div>${lock("lock")}</div>
        <div class="abs" id="sender">${esc(c.sender)}</div>
        ${bubble("vb1", 1, true)}
        ${bubble("vb2", 2, false)}
        <div class="abs bk" id="bk0"></div><div class="abs bk" id="bk1"></div><div class="abs bk" id="bk2"></div>
        <div class="abs" id="illus">${esc(c.illus)}</div>
        <div id="hook"><span id="hook1">${esc(c.hook1)}</span><span id="hook2">${esc(c.hook2)}</span><span id="hook3">${esc(c.hook3)}</span></div>

        <div id="grid">${ideas}</div>
        <div class="abs" id="idea"><span class="gp" dir="ltr">${esc(c.pill)}</span><b>${esc(c.idea)}</b></div>

        <div class="abs" id="ideaStrip"><span class="gp" dir="ltr">${esc(c.pill)}</span><span>${esc(c.idea)}</span></div>
        <div class="abs" id="quote"><span id="qName">${esc(c.rania)}</span><p id="q1">${esc(c.q1)}</p><p id="q2">${esc(c.q2)}</p></div>

        <div class="wrapC" id="llmWrap"><div id="llmTile">${esc(c.llm)}</div></div>
        <div class="abs" id="fork"><i class="f0"></i><i class="f1"></i><i class="f2"></i><i class="f3"></i></div>
        <div id="panels">${panel("ap1", 1, true)}${panel("ap2", 2, false)}</div>
        <div class="abs" id="neq">≠</div>
        <div class="abs wrapC" id="sameCap"><span>${esc(c.sameCap)}</span></div>

        <div class="wrapC" id="mlWrap"><div id="mlTile"><b>${esc(c.mlTile)}</b><span>${esc(c.mlSub)}</span></div></div>
        <div class="abs" id="arr5"></div>
        <div class="abs" id="score"><bdi dir="ltr" id="scoreN">${SCORE}</bdi></div>
        <div class="abs" id="scoreL">${esc(c.scoreLabel)}</div>

        <div id="bar">
          <span class="endN mono" id="end0">0</span><span class="endN mono" id="end1">1</span>
          <div id="track">
            <div class="z zr"></div><div class="z za"></div><div class="z zg"></div>
            <i class="tick" id="tick1" style="inset-inline-start:${pct(T1)}">${num(T1)}</i>
            <i class="tick" id="tick2" style="inset-inline-start:${pct(T2)}">${num(T2)}</i>
          </div>
          <div class="zl" id="zlr">${c.zDecline.map(esc).join("<br>")}</div>
          <div class="zl" id="zla">${c.zRefer.map(esc).join("<br>")}</div>
          <div class="zl" id="zlg">${c.zPre.map(esc).join("<br>")}</div>
          <div id="pin"><bdi dir="ltr" class="mono">${SCORE}</bdi><i></i><u></u></div>
        </div>

        <div id="rows">${rows}</div>
        <div class="abs" id="eqB"></div><div class="abs" id="eqS">=</div>
        <div class="abs wrapC" id="cons">${c.cons.map((t) => `<span>${esc(t)}</span>`).join("")}</div>

        <div id="seats">
          <div class="seat" id="seatD"><span class="st"><span id="llmFly"><b class="cp" id="llmWrong">${esc(c.llm)}</b></span><b class="cp" id="mlSeat">${esc(c.mlChip)}</b> ${esc(c.decides)}</span>${lock("seatLock")}</div>
          <div class="seat" id="seatW"><span class="st"><b class="cp" id="llmSeat">${esc(c.llm)}</b> ${esc(c.drafts)}</span><div id="letter">${sk([100, 100, 100, 70])}<i class="sk sig"></i></div></div>
        </div>
        <div class="abs lk" id="lk1"></div><div class="abs lk" id="lk2"></div>

        <div class="abs wrapC" id="appS"><span>${esc(c.sameApp)}</span></div>
        <div class="abs fa" id="fa1"><i class="h"></i><i class="d"></i></div>
        <div class="abs fa" id="fa2"><i class="h"></i><i class="d"></i></div>
        <div id="under">
          <div><div id="resL">${iso(c.result)}</div></div>
          <div id="mini"><div class="mb"><span>${esc(c.approve)} <i class="tk">${TICK}</i></span><span>${esc(c.decline)} <i class="tk x">${CROSS}</i></span></div><small>${esc(c.canChange)}</small></div>
        </div>
        <div class="abs" id="ask">${esc(c.ask)}</div>
        <div class="abs" id="meta">
          <span class="chip">${iso(c.course)}</span>
          <span class="url">${esc(v.url)}</span>
          <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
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
        if (k === "h9") {
          tl.fromTo("#h9 .l1 .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
          tl.fromTo("#h9 .l2 .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 38.9);
          continue;
        }
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the card, the first verdict and "Approved." are there from the first frame.
      gsap.set("#bar", { y: ${BAR6 - L.bar} });
      tl.set(["#app", "#sender", "#vb1", "#hook1"], { opacity: 1 }, 0);
      tl.fromTo("#vb1", { scale: 0.96 }, { scale: 1, duration: 0.3, ease: "back.out(2)", transformOrigin: "${O} 100%" }, 0);
      show("#vb2", 1.0, { x: ${sgn * 420} }, 0.4);
      show(["#bk0", "#bk1", "#bk2"], 1.25, { y: 0 }, 0.3);
      show("#illus", 1.35, { y: 0 }, 0.3);
      tl.fromTo("#hook2", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 1.0);
      tl.fromTo("#hook3", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 1.8);
      tl.fromTo("#app", { boxShadow: "0 0 0 0px rgba(${rgb(v.color)}, 0)", borderColor: "#5a606b" }, { boxShadow: "0 0 0 12px rgba(${rgb(v.color)}, 0.45)", borderColor: "${v.color}", duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 1.85);
      tl.to(["#app", "#sender", "#vb1", "#vb2", "#bk0", "#bk1", "#bk2", "#illus", "#hook"], { x: ${-sgn * 420}, scale: 0.7, opacity: 0, duration: 0.3, ease: out }, 4.2);
      // 2 - rewind: twelve ideas, one of them this one
      tl.fromTo(".ic", { opacity: 0, y: 20, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: inn, stagger: 0.04 }, 4.7);
      tl.to(".ic:not(#ic${PICK})", { opacity: 0.25, duration: 0.3 }, 5.5);
      tl.to("#ic${PICK}", { borderColor: "${v.color}", duration: 0.2 }, 5.5);
      show("#idea", 5.6, { y: -220, scale: 0.3 }, 0.5);
      tl.to([".ic", "#idea"], { opacity: 0, duration: 0.25, ease: out }, 8.0);
      // 3 - Rania's question, in two halves
      tl.fromTo("#ideaStrip", { opacity: 0, y: 240 }, { opacity: 0.75, y: 0, duration: 0.45, ease: inn }, 8.35);
      show("#quote", 9.6, { y: 90 }, 0.4);
      tl.fromTo("#q1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 9.9);
      tl.fromTo("#q2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 11.4);
      tl.to(["#quote", "#ideaStrip"], { y: 90, opacity: 0, duration: 0.28, ease: out }, 14.6);
      // 4 - the same application, two fluent answers
      tl.fromTo("#app", { opacity: 0, x: 0, y: 120, scale: 1 }, { opacity: 1, x: 0, y: 164, scale: 1, duration: 0.4, ease: inn, immediateRender: false }, 14.95);
      tl.fromTo("#lock", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 15.3);
      show("#llmTile", 15.1, { y: -20 }, 0.3);
      show("#fork", 15.3, { y: 0 }, 0.25);
      const type = (id, t) => {
        show(id, t - 0.1, { y: 0 }, 0.2);
        tl.fromTo(id + " .vw", { opacity: 0 }, { opacity: 1, duration: 0.15 }, t);
        tl.fromTo(id + " .tk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t + 0.15);
        tl.fromTo(id + " .sk", { scaleX: 0 }, { scaleX: 1, duration: 0.22, ease: "none", stagger: 0.13 }, t + 0.1);
      };
      type("#ap1", 15.5);
      show("#sameCap", 15.5, { y: 0 }, 0.3);
      type("#ap2", 16.7);
      show("#neq", 17.6, { scale: 0.3 }, 0.3);
      tl.fromTo(".vw", { scale: 1 }, { scale: 1.18, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", transformOrigin: "${O} 50%", immediateRender: false }, 17.8);
      tl.to(["#ap1", "#ap2"], { x: ${sgn * 420}, opacity: 0, duration: 0.28, ease: out }, 19.0);
      hide(["#fork", "#neq", "#sameCap"], 19.0);
      // 5 - what the decision needs: a score from a classic ML model
      tl.to("#llmTile", { x: ${rtl ? -354 : 392}, y: 178, scale: 0.72, color: "#9aa0aa", borderColor: "#4a505b", backgroundColor: "#1b1e24", duration: 0.45, ease: "power2.inOut" }, 19.3);
      show("#mlTile", 19.7, { x: ${-sgn * 240} }, 0.45);
      tl.fromTo("#arr5", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 20.3);
      // The score appears as 0.82 at once: no count-up, so no frame ever shows a number that is not in the lesson.
      show("#score", 20.3, { y: 0, scale: 0.9 }, 0.3);
      show("#scoreL", 20.8, { y: 16 }, 0.35);
      tl.to("#app", { y: 110, opacity: 0, duration: 0.28, ease: out }, 24.0);
      hide(["#arr5", "#scoreL", "#llmTile"], 24.0);
      // 6 - the proof: thresholds on a 0-to-1 bar, and where 0.82 lands
      tl.to("#mlTile", { y: -146, duration: 0.4, ease: "power2.inOut" }, 24.3);
      tl.to("#score", { x: ${Math.round(pinX - W / 2)}, y: ${BAR6 - 110 + 23 - (rtl ? 874 : 862)}, scale: 0.18, duration: 0.45, ease: "power2.inOut" }, 24.35);
      tl.to("#score", { opacity: 0, duration: 0.12 }, 24.78);
      tl.fromTo("#pin", { opacity: 0, y: -110 }, { opacity: 1, y: -110, duration: 0.15 }, 24.75);
      tl.fromTo("#track", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: inn }, 24.4);
      tl.to(".endN", { opacity: 1, duration: 0.25 }, 24.6);
      tl.fromTo(".tick", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: inn, stagger: 0.08 }, 24.7);
      [[".zr", "#zlr"], [".za", "#zla"], [".zg", "#zlg"]].forEach(([z, l], i) => {
        tl.fromTo(z, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power1.inOut" }, 24.9 + i * 0.4);
        tl.fromTo(l, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 25.0 + i * 0.4);
      });
      tl.to("#pin", { y: 0, duration: 0.55, ease: "bounce.out" }, 26.8);
      tl.to(".za", { backgroundColor: "rgba(242,184,75,0.95)", duration: 0.3 }, 27.3);
      tl.to("#tick1 bdi", { color: "#131519", duration: 0.3 }, 27.3);
      tl.to([".zr", ".zg"], { opacity: 0.45, duration: 0.3 }, 27.3);
      tl.to(["#zlr", "#zlg"], { opacity: 0.6, duration: 0.3 }, 27.3);
      tl.to("#mlTile", { opacity: 0, duration: 0.25, ease: out }, 29.2);
      // 7 - the same action, run after run
      tl.to("#bar", { y: ${BAR7 - L.bar}, duration: 0.4, ease: "power2.inOut" }, 29.5);
      [29.8, 30.1, 30.4].forEach((t, i) => {
        show("#rr" + (i + 1), t, { y: 0, scale: 1.12 }, 0.25);
        tl.fromTo("#pin", { y: 0 }, { y: -14, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      });
      show(["#eqB", "#eqS"], 30.7, { x: ${sgn * -16} }, 0.3);
      show("#cons", 31.0, { y: 20 }, 0.35);
      hide([".rr", "#eqB", "#eqS", "#cons"], 33.4);
      // 8 - the LLM changes seats
      tl.to("#bar", { y: 0, opacity: 0.6, duration: 0.45, ease: "power2.inOut" }, 33.7);
      tl.fromTo(".seat", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 34.0);
      tl.set("#seatD", { borderColor: "#ff6b5e" }, 34.0);
      tl.fromTo("#llmWrong", { scale: 1.25 }, { scale: 1, duration: 0.25, ease: "back.out(2)" }, 34.1);
      tl.to("#llmFly", { x: ${sgn * 480}, duration: 0.55, ease: "power2.inOut" }, 34.8);
      tl.to("#llmWrong", { y: -74, duration: 0.275, yoyo: true, repeat: 1, ease: "sine.out" }, 34.8);
      tl.to("#seatD", { borderColor: "#6a707b", duration: 0.2 }, 34.8);
      tl.to("#llmWrong", { opacity: 0, duration: 0.1 }, 35.3);
      tl.fromTo("#llmSeat", { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)" }, 35.3);
      tl.to("#seatW", { borderColor: "#6cc4a0", borderStyle: "solid", duration: 0.2 }, 35.35);
      tl.to("#letter", { opacity: 1, duration: 0.3 }, 35.4);
      tl.set("#llmFly", { display: "none" }, 35.58);
      tl.set("#mlSeat", { display: "inline-block" }, 35.58);
      tl.fromTo("#mlSeat", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.4, ease: "bounce.out" }, 35.6);
      tl.to("#seatD", { borderColor: "#6cc4a0", borderStyle: "solid", duration: 0.2 }, 35.95);
      tl.fromTo("#seatLock", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 36.0);
      // 9 - the rule: each line points at its seat
      tl.fromTo("#lk1", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 38.2);
      tl.fromTo("#lk2", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 39.4);
      hide([".lk"], 40.6);
      // 10 - the final frame: everything else assembles around the rule and the seats, then still
      show("#appS", 41.0, { y: -16 }, 0.35);
      show(["#fa1", "#fa2"], 41.15, { y: 0 }, 0.3);
      tl.fromTo("#under > div", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.35, ease: inn, stagger: 0.12 }, 41.5);
      tl.to("#bar", { opacity: 1, duration: 0.4, ease: inn }, 42.0);
      show("#ask", 42.3, { y: 20 }, 0.35);
      show("#meta", 42.6, { y: 12 }, 0.35);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], AR = lang === "ar" ? "←" : "→";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const seatsLine = `${c.mlChip} ${c.decides} · ${c.llm} ${c.drafts}`;
  const zones = `${c.zDecline.join(" ")} · ${v.ticks[0]} · ${c.zReferFull} · ${v.ticks[1]} · ${c.zPre.join(" ")}`;
  const extra = {
    h2: (t) => `${t}\n${c.pill}: ${c.idea}`,
    h3: (t) => `${t}\n${c.q1} ${c.q2}`,
    h4: (t) => `${t}\n${c.run} 1: ${c.approve} ${TICK} ≠ ${c.run} 2: ${c.decline} ${CROSS}\n${c.sameCap}`,
    h5: (t) => `${t}\n${c.mlTile}: ${c.mlSub}\n${v.score} · ${c.scoreLabel}`,
    h6: (t) => `${t}\n${zones}\n${v.score}`,
    h7: (t) => `${t}\n${[1, 2, 3].map((n) => `${c.run} ${n} ${AR} ${c.refer}`).join(" · ")}\n${c.cons.join(" · ")}`,
    h8: (t) => `${t}\n${seatsLine}`,
  };
  const rule = `${c.rule1} ${c.rule2}`;
  const cues = [[0.1, 4.4, `${c.cardTitle}\n${c.sender}: ${c.run} 1 ${c.approve} ${TICK} · ${c.run} 2 ${c.decline} ${CROSS} (${c.illus})\n${c.hook1} ${c.hook2} ${c.hook3}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h9") {
      cues.push([a + 0.05, 40.9, `${rule}\n${seatsLine}`]);
      cues.push([41.0, D - 0.2, `${rule}\n${c.result} · ${c.canChange}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the one application, "Approve." then "Decline.", and "Nothing changed."
export const coverAt = 3.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.5, 8.3, 14.9, 19.3, 24.3, 29.5, 33.7, 37.7, 41, 50];
