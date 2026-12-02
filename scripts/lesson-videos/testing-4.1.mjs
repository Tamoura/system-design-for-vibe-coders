// Lesson video 3: Software Testing 4.1, "The average hid the customers who waited".
// Copy, the formula and the two code lines live in videos/lessons/testing-4.1.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 49.8;
// Headline beats: [key, start, end]. h5 is built by hand (two halves); h10 is the final frame's rule.
const HEADS = [
  ["h2", 3.1, 7.2], ["h3", 7.2, 9.15], ["h4", 9.2, 14.6], ["h6", 20.6, 25.7], ["h7", 25.8, 30.2],
  ["h8", 30.5, 35.4], ["h9", 35.4, 41.6], ["h10", 41.8, null],
];
const TICK = "✓", CROSS = "✗", NB = " ";
const AVG = `198${NB}ms`, P99 = `5,000${NB}ms`;
const PITCH = 93.6; // one zoomed column: 936 px / 10

// A number and its unit never split ("198 ms", "95 %"), and neither does a two-word English gloss.
const nb = (s) => String(s).replace(/(\d) (ms|s|%|seconds)(?![A-Za-z])/g, `$1${NB}$2`).replace(/error rate/g, `error${NB}rate`);
// Arabic: every Latin or numeric run (with its unit) is one left-to-right isolate; punctuation stays outside.
const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.% \/_-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => String(s).replace(/\[\[|\]\]/g, "").replace(/ /g, " ");

export function composition(v, lang) {
  const rtl = lang === "ar";
  const c = Object.fromEntries(Object.entries(v[lang]).map(([k, s]) => [k, nb(s)]));
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1;
  // Whole words only (never letters). [[...]] marks the emphasised run of a headline.
  const wds = (s, cls = "w") => s.split(" ").filter(Boolean).map((t) => `<span class="${cls}${/\d/.test(t) ? " num" : ""}">${L(t)}</span>`).join(" ");
  const mark = (s) => s.replace(/\]\]([.,:;!?،؛؟]+)/g, "$1]]").split(/(\[\[.+?\]\])/).map((seg) => {
    const em = seg.startsWith("[["), t = em ? seg.slice(2, -2) : seg;
    const lead = /^ /.test(t) ? " " : "", trail = / $/.test(t) ? " " : "";
    return t.trim() ? lead + wds(t.trim(), em ? "w em" : "w") + trail : lead || trail;
  }).join("");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${mark(c[k])}</h2>`).join("\n        ");
  const cols = Array.from({ length: 100 }, (_, i) => `<i class="col${i >= 98 ? " slow" : " fast"}"></i>`).join("");
  const colnums = Array.from({ length: 10 }, (_, i) => `<span>${91 + i}</span>`).join("");
  const custs = Array.from({ length: 10 }, (_, i) => `<i class="cust" id="cu${i}"></i>`).join("");
  const fcls = ["", "g", "", "b", "", "g"];
  const formula = v.formula.map((p, i) => `<span class="fp ${fcls[i]}" id="fp${i}">${esc(nb(p))}</span>`).join(" ");
  const toks = (s, cls) => s.split(" ").map((t) => `<span class="ct ${cls}">${esc(t)}</span>`).join(" ");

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
      .tag { position: absolute; ${S}: 72px; top: 98px; padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h3 { color: var(--bad); font-size: ${rtl ? 84 : 92}px; transform-origin: ${rtl ? "100%" : "0"} 50%; } #h3 .num { color: var(--bad); }
      #h5b { display: block; } #h5b .w { color: var(--c); }
      #h7 .em { color: var(--bad); font-size: 1.4em; line-height: 1; }
      #h8 .em { color: var(--bad); }
      #h10 { text-align: center; } #h10 .em { color: var(--c); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .g { color: var(--good); } .b { color: var(--bad); }
      /* scoreboard chips, opposite the tag */
      #chips { position: absolute; ${E}: 72px; top: 44px; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
      .sc { padding: 7px 16px; border-radius: 14px; font-size: 30px; line-height: 1.2; font-weight: 800; opacity: 0; white-space: nowrap; font-family: ${font}; }
      .sc.g { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      .sc.b { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); }
      /* the 1,000 requests as a thin strip (beats 8-9) */
      #strip { left: 72px; right: 72px; top: 171px; height: 10px; border-radius: 6px; background: linear-gradient(to ${E}, var(--good) 0 98%, var(--bad) 98% 100%); }
      /* 1 - the dashboard tile and the hook */
      #tile { left: 72px; right: 72px; top: 250px; height: 370px; padding: 34px 44px; border-radius: 36px; border: 4px solid var(--good); background: #1f2a24; opacity: 1; }
      #tile .cap { font-size: ${rtl ? 40 : 38}px; font-weight: 600; color: var(--muted); }
      #tile .cap small { font-size: 30px; font-weight: 400; }
      #tile .big { display: flex; align-items: center; justify-content: center; gap: 30px; margin-top: 8px; }
      #tileNum { font-family: "Inter", sans-serif; font-size: 172px; line-height: 1.25; font-weight: 800; letter-spacing: -0.03em; color: var(--ink); white-space: nowrap; }
      #tileTick { font-size: 150px; color: var(--good); }
      #hook { left: 72px; right: 72px; top: 670px; font-size: ${rtl ? 76 : 80}px; line-height: ${rtl ? 1.35 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; color: var(--bad); text-wrap: balance; opacity: 1; }
      /* 1-3 - the stopwatch */
      #sw { left: 300px; top: 410px; width: 480px; height: 480px; }
      #ring { position: absolute; inset: 0; border-radius: 50%; border: 16px solid #5a606b; background: #15171c; }
      #hand { position: absolute; inset: 0; }
      #hand i { position: absolute; left: 50%; top: -10px; width: 36px; height: 36px; margin-left: -18px; border-radius: 50%; background: var(--ink); border: 6px solid #131519; display: block; }
      #readout { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-weight: 800; font-variant-numeric: tabular-nums; direction: ltr; font-size: 124px; color: var(--ink); white-space: nowrap; }
      #swX { position: absolute; ${E}: 0; top: 0; width: 110px; height: 110px; border-radius: 50%; background: var(--bad); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-weight: 800; font-size: 72px; opacity: 0; }
      #answers { left: 72px; right: 72px; top: 965px; display: flex; justify-content: center; gap: 24px; opacity: 1; }
      .ans { position: relative; padding: 22px 34px; border-radius: 22px; border: 4px solid #5a606b; background: #15171c; font-size: ${rtl ? 54 : 52}px; line-height: 1.2; font-weight: 800; white-space: nowrap; opacity: 0; }
      .ans .st { position: absolute; left: 14px; right: 14px; top: 50%; height: 7px; margin-top: -3px; border-radius: 4px; background: var(--bad); display: block; opacity: 0; }
      #both { left: 72px; right: 72px; top: 1100px; text-align: center; font-size: ${rtl ? 58 : 60}px; font-weight: 800; }
      /* 4-7 - the grid: 100 columns of 10 requests */
      .axis { top: 456px; font-size: ${rtl ? 34 : 32}px; font-weight: 600; color: var(--muted); }
      #axF { ${S}: 72px; } #axS { ${E}: 72px; }
      #grid { left: 72px; top: 520px; width: 936px; height: 460px; overflow: hidden; opacity: 1; }
      #gridIn { display: flex; width: 936px; height: 460px; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      .col { flex: 0 0 9.36px; height: 460px; display: block; opacity: 0; color: #6cc4a0; background: repeating-linear-gradient(to bottom, currentColor 0 42px, transparent 42px 46px) center / 7px 100% no-repeat; }
      .col.slow { color: #ff6b5e; }
      #halo { ${E}: 72px; top: 520px; width: 19px; height: 460px; box-shadow: 0 0 46px 10px rgba(255,107,94,0.75); border-radius: 4px; }
      .br { top: 990px; height: 16px; border: 4px solid var(--good); border-top: none; border-radius: 0 0 8px 8px; }
      #brG { ${S}: 72px; width: 917.3px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #brR { ${E}: 72px; width: 18.7px; border-color: var(--bad); transform-origin: ${rtl ? "0" : "100%"} 50%; }
      .lb { top: 1018px; font-size: ${rtl ? 38 : 38}px; font-weight: 600; white-space: nowrap; }
      #lbG { ${S}: 72px; color: var(--good); } #lbR { ${E}: 72px; color: var(--bad); }
      #formula { left: 40px; right: 40px; top: 1140px; text-align: center; font-size: 36px; color: var(--ink); white-space: nowrap; opacity: 1; }
      .fp { opacity: 0; display: inline-block; }
      #colnums { left: 72px; top: 996px; width: 936px; display: flex; font-family: "JetBrains Mono", monospace; font-size: 32px; color: var(--muted); }
      #colnums span { flex: 0 0 ${PITCH}px; text-align: center; direction: ltr; }
      #zoom { left: 72px; right: 72px; top: 1050px; text-align: center; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); }
      #mk { ${S}: 72px; top: 508px; width: ${PITCH}px; height: 484px; border: 6px solid #6cc4a0; border-radius: 14px; }
      #flag { position: absolute; bottom: calc(100% + 14px); ${E}: -70px; padding: 9px 18px; border-radius: 12px; border: 3px solid #6cc4a0; background: #15171c; color: #6cc4a0; font-family: "Inter", sans-serif; font-size: 36px; line-height: 1.2; font-weight: 800; white-space: nowrap; direction: ltr; }
      #def { left: 72px; right: 72px; top: 1122px; padding: 20px 26px; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); text-align: center; font-size: ${rtl ? 38 : 38}px; line-height: 1.35; font-weight: 600; text-wrap: balance; }
      /* 8 - two customers every second, in real time */
      #share { left: 72px; right: 72px; top: 470px; font-size: ${rtl ? 40 : 40}px; font-weight: 600; color: var(--muted); }
      #clock { left: 72px; right: 72px; top: 540px; text-align: center; font-family: "Inter", sans-serif; font-weight: 800; font-variant-numeric: tabular-nums; font-size: 170px; line-height: 1.2; color: var(--ink); }
      #wait { left: 72px; top: 800px; width: 936px; display: grid; grid-template-rows: 164px 164px; grid-template-columns: repeat(5, 164px); grid-auto-flow: column; justify-content: space-between; row-gap: 30px; opacity: 1; }
      .cust { --p: 0; width: 164px; height: 164px; border-radius: 50%; display: flex; align-items: center; justify-content: center; opacity: 0; background: conic-gradient(#ff6b5e calc(var(--p) * 1%), rgba(255,107,94,0.22) 0); }
      .cust::after { content: ""; width: 114px; height: 114px; border-radius: 50%; background: #3a1d1f; }
      /* 9 - same data, two tests */
      .card { left: 72px; right: 72px; padding: 34px 30px 38px; border-radius: 22px; background: #0e1014; border: 4px solid var(--line); }
      #card1 { top: 330px; } #card2 { top: 680px; }
      .ctop { display: flex; align-items: center; gap: 18px; min-height: 96px; margin-bottom: 28px; }
      .lab { padding: 8px 22px; border-radius: 999px; border: 2px solid #5a606b; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--ink); }
      .val { padding: 8px 20px; border-radius: 14px; font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; white-space: nowrap; opacity: 0; }
      .val.g { border: 3px solid var(--good); background: rgba(108,196,160,0.1); } .val.b { border: 3px solid var(--bad); background: rgba(255,107,94,0.1); }
      .stp { margin-inline-start: auto; padding: 8px 22px 10px; border: 6px double currentColor; border-radius: 14px; background: #15171c; font-size: ${rtl ? 50 : 44}px; line-height: 1.2; font-weight: 800; letter-spacing: ${rtl ? 0 : "0.02em"}; text-transform: uppercase; white-space: nowrap; opacity: 0; }
      .cline { font-size: 50px; line-height: 1.4; color: #c9cdd4; text-align: left; white-space: nowrap; }
      .ct { display: inline-block; opacity: 0; } .ct.dim { color: #6f7682; }
      #should { margin-top: 14px; text-align: end; font-size: ${rtl ? 46 : 46}px; font-weight: 600; color: var(--ink); opacity: 0; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 306 : 352}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 17 : 21}px; }
      #final > * { opacity: 0; }
      .ftiles { display: flex; gap: 24px; }
      .ftile { flex: 1; padding: 10px 18px 12px; border-radius: 18px; background: #15171c; border: 4px solid var(--good); color: var(--good); }
      .ftile.b { border-color: var(--bad); }
      .ftile small { display: flex; justify-content: space-between; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--ink); }
      .ftile small .tk { color: var(--good); } .ftile.b small .tk { color: var(--bad); }
      .ftile b { display: block; font-family: "Inter", sans-serif; font-size: 48px; line-height: 1.15; font-weight: 800; letter-spacing: -0.02em; direction: ltr; text-align: ${S}; white-space: nowrap; }
      .ftile.b b { font-size: 52px; }
      .flabs { display: flex; justify-content: space-between; font-size: 30px; font-weight: 600; line-height: 1.25; margin-bottom: 10px; }
      .fbar { position: relative; height: 44px; border-radius: 8px; background: linear-gradient(to ${E}, var(--good) 0 98%, var(--bad) 98% 100%); }
      .pin { position: absolute; top: -8px; bottom: -8px; width: 6px; border-radius: 3px; outline: 2px solid #131519; display: block; }
      .pin.g { inset-inline-start: calc(94.5% - 3px); background: var(--good); } .pin.b { inset-inline-start: calc(98.5% - 3px); background: var(--bad); }
      .fpins { position: relative; height: 44px; font-family: "JetBrains Mono", monospace; font-size: 30px; }
      .fpins span { position: absolute; top: 8px; direction: ltr; }
      .fpins .g { ${E}: 7.5%; } .fpins .b { ${E}: 0; }
      .sting { text-align: center; font-size: ${rtl ? 34 : 30}px; line-height: 1.3; font-weight: 600; color: var(--bad); white-space: nowrap; }
      .panel { padding: 14px 24px 16px; border-radius: 18px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.06); display: flex; flex-direction: column; gap: 8px; }
      .panel .lead { font-size: ${rtl ? 36 : 38}px; font-weight: 600; line-height: 1.25; }
      .rchips { display: flex; flex-wrap: wrap; gap: 12px; }
      .rchips span { padding: 6px 20px; border-radius: 999px; border: 2px solid var(--good); color: var(--ink); font-size: 30px; font-weight: 600; white-space: nowrap; }
      .panel .beside { font-size: 30px; line-height: 1.35; color: var(--ink); text-wrap: balance; }
      .ask { text-align: center; padding: 12px 24px; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 46 : 50}px; line-height: 1.25; font-weight: 800; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; line-height: 1.2; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>
        <div id="chips"><span class="sc g" id="chipA">${esc(c.chipAvg)} <bdi dir="ltr">${AVG}</bdi> <i class="tk">${TICK}</i></span><span class="sc b" id="chipB" dir="ltr"><span id="chipBt">5.0${NB}s</span> <i class="tk">${CROSS}</i></span></div>
        <div class="abs" id="strip"></div>

        ${heads}
        <h2 class="head" id="h5"><span id="h5a">${wds(c.h5a)}</span> <span id="h5b">${wds(c.h5b)}</span></h2>

        <div class="abs" id="tile">
          <div class="cap">${esc(c.tileCap)}${c.tileGloss ? ` <small>${L(c.tileGloss)}</small>` : ""}</div>
          <div class="big"><bdi dir="ltr" id="tileNum">${AVG}</bdi><i class="tk" id="tileTick">${TICK}</i></div>
        </div>
        <div class="abs" id="hook">${wds(c.hook, "w hw")}</div>

        <div class="abs" id="sw">
          <div id="ring"></div>
          <div id="hand"><i></i></div>
          <div id="readout">0.0${NB}s</div>
          <div id="swX">${CROSS}</div>
        </div>
        <div class="abs" id="answers">
          <span class="ans" id="an1"><bdi dir="ltr">200${NB}ms</bdi><i class="st"></i></span>
          <span class="ans" id="an2"><bdi dir="ltr">800${NB}ms</bdi><i class="st"></i></span>
          <span class="ans" id="an3">${esc(c.a3)}<span id="anQ">${esc(c.q)}</span></span>
        </div>
        <div class="abs" id="both">${esc(c.both)}</div>

        <div class="abs axis" id="axF">${esc(c.fastest)}</div>
        <div class="abs axis" id="axS">${esc(c.slowest)}</div>
        <div class="abs" id="halo"></div>
        <div class="abs" id="grid"><div id="gridIn">${cols}</div></div>
        <div class="abs br" id="brG"></div>
        <div class="abs br" id="brR"></div>
        <div class="abs lb" id="lbG">${L(c.gLabel)}</div>
        <div class="abs lb" id="lbR">${L(c.rLabel)}</div>
        <div class="abs mono" id="formula" dir="ltr">${formula}</div>
        <div class="abs" id="colnums">${colnums}</div>
        <div class="abs" id="zoom">${L(c.zoom)}</div>
        <div class="abs" id="mk"><div id="flag">p95 · 100${NB}ms ${TICK}</div></div>
        <div class="abs" id="def">${L(c.def)}</div>

        <div class="abs" id="share">${L(c.share)}</div>
        <div class="abs" id="clock" dir="ltr">1${NB}s</div>
        <div class="abs" id="wait">${custs}</div>

        <div class="abs card" id="card1">
          <div class="ctop"><span class="lab">${esc(c.weak)}</span><span class="val g" id="val1" dir="ltr">${AVG}</span><span class="stp g" id="stp1">${esc(c.passes)} <i class="tk">${TICK}</i></span></div>
          <div class="cline mono" dir="ltr" id="code1">${toks(nb(v.weakCode), "")}</div>
        </div>
        <div class="abs card" id="card2">
          <div class="ctop"><span class="lab">${esc(c.strong)}</span><span class="val b" id="val2" dir="ltr">${P99}</span><span class="stp b" id="stp2">${esc(c.fails)} <i class="tk">${CROSS}</i></span></div>
          <div class="cline mono" dir="ltr" id="code2">${toks(nb(v.strongCode[0]), "")}<br>${toks(nb(v.strongCode[1]), "dim")}</div>
          <div id="should">${esc(c.should)}</div>
        </div>

        <div id="final">
          <div class="ftiles" id="f1">
            <div class="ftile"><small><span>${esc(c.chipAvg)}</span><i class="tk">${TICK}</i></small><b>${AVG}</b></div>
            <div class="ftile"><small><span dir="ltr">p95</span><i class="tk">${TICK}</i></small><b>100${NB}ms</b></div>
            <div class="ftile b"><small><span dir="ltr">p99</span><i class="tk">${CROSS}</i></small><b class="b">${P99}</b></div>
          </div>
          <div id="f2">
            <div class="flabs"><span class="g">${L(c.gLabel)}</span><span class="b">${L(c.rLabel)}</span></div>
            <div class="fbar"><i class="pin g"></i><i class="pin b"></i></div>
            <div class="fpins"><span class="g">p95</span><span class="b">p99</span></div>
          </div>
          <div class="sting" id="f3">${L(c.sting)}</div>
          <div class="panel" id="f4">
            <div class="lead">${L(c.remedy)}</div>
            <div class="rchips"><span>${L(c.r1)}</span><span>${L(c.r2)}</span></div>
            <div class="beside">${L(c.readBeside)}</div>
          </div>
          <div class="ask" id="f5">${L(c.ask)}</div>
          <div class="meta" id="f6">
            <span class="chip">${L(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b", NBSP = "\\u00a0";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the green tile is there from the first frame; then the hook; then the stopwatch starts
      tl.fromTo("#tileTick", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 0.4);
      tl.fromTo("#tile", { boxShadow: "0 0 0 0 rgba(108,196,160,0.7)" }, { boxShadow: "0 0 0 26px rgba(108,196,160,0)", duration: 0.6, ease: "power1.out" }, 0.4);
      tl.fromTo(".hw", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.08 }, 1.0);
      // the stopwatch: 5.0 real seconds, 2.2 s to 7.2 s; the dot goes once round, clockwise
      const sw = { v: 0 }, readout = document.getElementById("readout");
      tl.fromTo(sw, { v: 0 }, { v: 5, duration: 5, ease: "none", onUpdate: () => { readout.textContent = sw.v.toFixed(1) + NBSP + "s"; } }, 2.2);
      tl.fromTo("#hand", { rotation: 0 }, { rotation: 360, duration: 5, ease: "none" }, 2.2);
      tl.fromTo("#sw", { opacity: 0, scale: 0.5, x: ${dir * 620}, y: 380 }, { opacity: 1, scale: 0.5, x: ${dir * 290}, y: 380, duration: 0.4, ease: inn }, 2.2);
      // 2 - the guess, over the running stopwatch
      hide("#hook", 2.78, 0.2);
      tl.to("#tile", { scale: 0.3, x: ${dir * 310}, y: -340, opacity: 0, duration: 0.35, ease: "power2.in" }, 3.0);
      show("#chipA", 3.25, { scale: 0.5 }, 0.3);
      tl.to("#sw", { scale: 1, x: 0, y: 0, duration: 0.5, ease: "power2.inOut" }, 3.0);
      tl.fromTo(".ans", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.2 }, 3.5);
      tl.to("#ring", { borderColor: WARN, duration: 0.3 }, 4.2);
      tl.fromTo(["#an1 .st", "#an2 .st"], { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: inn, stagger: 0.12, immediateRender: false }, 5.0);
      tl.to(["#an1", "#an2"], { opacity: 0.3, duration: 0.3, stagger: 0.12 }, 5.15);
      tl.to("#ring", { borderColor: BAD, duration: 0.3 }, 6.2);
      // 3 - the reveal: 5 seconds
      tl.set("#anQ", { textContent: " ${TICK}" }, 7.2);
      tl.to("#an3", { backgroundColor: BAD, borderColor: BAD, color: "#131519", scale: 1.08, duration: 0.25, ease: "back.out(3)" }, 7.2);
      tl.fromTo("#h3", { scale: 1.15 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, 7.25);
      tl.fromTo("#ring", { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, 7.25);
      tl.fromTo("#swX", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 7.35);
      show("#both", 7.6);
      hide("#answers", 8.6, 0.22);
      tl.to("#sw", { scale: 0.14, x: ${dir * 390}, y: -520, opacity: 0, duration: 0.35, ease: "power2.in" }, 8.55);
      show("#chipB", 8.8, { scale: 0.5 }, 0.3);
      hide("#both", 8.9, 0.22);
      // 4 - all 1,000 requests: 98 green columns, then the last two in red
      tl.fromTo(".col.fast", { opacity: 0, scaleY: 0.3 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn, stagger: 1.7 / 97 }, 9.6);
      tl.fromTo(".col.slow", { opacity: 0, y: -120 }, { opacity: 1, y: 0, duration: 0.3, ease: "bounce.out", stagger: 0.08 }, 11.8);
      tl.fromTo("#grid", { x: 0 }, { x: 8, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 12.05);
      show("#halo", 11.95, {}, 0.3);
      show(".axis", 12.0, { y: 10 }, 0.3);
      tl.fromTo("#brG", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.5, ease: inn }, 12.4);
      show("#lbG", 12.6, { y: 14 }, 0.3);
      tl.fromTo("#brR", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 13.2);
      show("#lbR", 13.3, { y: 14 }, 0.3);
      // 5 - why the average cannot see it
      tl.set("#h5", { opacity: 1 }, 14.8);
      tl.fromTo("#h5a .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 14.85);
      [0, 1, 2, 3, 4].forEach((i) => tl.fromTo("#fp" + i, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.22, ease: inn }, 15.2 + i * 0.17));
      tl.fromTo("#fp5", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 16.2);
      tl.fromTo("#chipA", { scale: 1 }, { scale: 1.15, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 16.25);
      tl.to(".col", { color: "#a9dcc6", duration: 0.8, ease: "sine.inOut" }, 16.6);
      tl.to("#halo", { opacity: 0, duration: 0.5 }, 16.6);
      tl.to([".lb", ".br"], { opacity: 0.3, duration: 0.5 }, 16.6);
      tl.fromTo("#h5b .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 17.4);
      tl.to(".col.fast", { color: GOOD, duration: 0.2 }, 18.2);
      tl.to(".col.slow", { color: BAD, duration: 0.12 }, 18.2);
      tl.to([".lb", ".br", "#halo"], { opacity: 1, duration: 0.2 }, 18.2);
      // 6 - p95: zoom into the slowest 10 %
      hide(["#h5", "#formula", ".lb", ".br", ".axis", "#halo"], 19.1, 0.22);
      tl.to("#gridIn", { scaleX: 10, duration: 1, ease: "power2.inOut" }, 19.4);
      show("#colnums", 20.2, { y: 10 }, 0.3);
      show("#zoom", 20.4, { y: 10 }, 0.3);
      tl.fromTo("#mk", { opacity: 0, x: ${dir * PITCH * 4}, y: -90 }, { opacity: 1, x: ${dir * PITCH * 4}, y: 0, duration: 0.4, ease: "bounce.out" }, 21.2);
      tl.fromTo("#flag", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 21.5);
      // 7 - p99: the marker steps p96, p97, p98 (still green), then lands on the first red column
      [[24.45, 5, "p96"], [24.8, 6, "p97"], [25.15, 7, "p98"]].forEach(([t, k, p]) => {
        tl.to("#mk", { x: ${dir * PITCH} * k, duration: 0.22, ease: "power2.inOut" }, t);
        tl.set("#flag", { textContent: p + " · 100" + NBSP + "ms ${TICK}" }, t + 0.11);
      });
      tl.to("#mk", { x: ${dir * PITCH * 8}, duration: 0.22, ease: "power2.inOut" }, 25.5);
      tl.set("#flag", { textContent: "p99 · 5,000" + NBSP + "ms ${CROSS}" }, 25.61);
      tl.to("#mk", { borderColor: BAD, duration: 0.1 }, 25.61);
      tl.to("#flag", { borderColor: BAD, color: BAD, duration: 0.1 }, 25.61);
      tl.fromTo(".col.slow", { opacity: 0.35 }, { opacity: 1, duration: 0.14, repeat: 2, ease: "none", immediateRender: false }, 25.62);
      tl.fromTo("#stage", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 25.62);
      tl.to("#chipB", { scaleY: 0, duration: 0.15, ease: "power1.in" }, 26.6);
      tl.set("#chipBt", { textContent: "p99 5,000" + NBSP + "ms" }, 26.75);
      tl.to("#chipB", { scaleY: 1, duration: 0.2, ease: "back.out(2)" }, 26.76);
      show("#def", 26.5);
      // 8 - the sting: two more customers every real second, each waiting 5 seconds
      hide(["#mk", "#def", "#colnums", "#zoom"], 29.9, 0.22);
      tl.to("#gridIn", { scaleX: 1, duration: 0.25, ease: "power2.inOut" }, 30.2);
      tl.to("#grid", { y: -574, scaleY: 0.025, duration: 0.22, ease: "power2.in" }, 30.4);
      hide("#grid", 30.56, 0.08);
      show("#strip", 30.56, {}, 0.15);
      show("#share", 30.9, { y: 14 }, 0.3);
      [0, 1, 2, 3, 4].forEach((i) => {
        const t = 30.6 + i;
        if (i) tl.set("#clock", { textContent: (i + 1) + NBSP + "s" }, t);
        tl.fromTo("#clock", { opacity: i ? 1 : 0, scale: 1.18 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn, immediateRender: !i }, t);
        [0, 1].forEach((j) => {
          const el = "#cu" + (i * 2 + j), t0 = t + 0.05 + j * 0.1;
          tl.fromTo(el, { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: 0.35, ease: "bounce.out" }, t0);
          // the ring would be full 5 s after the drop; the beat ends first, so nobody leaves
          tl.fromTo(el, { "--p": 0 }, { "--p": ((35.2 - t0) / 5) * 100, duration: 35.2 - t0, ease: "none" }, t0);
        });
      });
      // 9 - same data, two tests
      hide(["#share", "#clock", "#wait"], 35.2, 0.16);
      show("#card1", 35.7, { y: 30 }, 0.3);
      tl.fromTo("#code1 .ct", { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.1 }, 36.0);
      tl.fromTo("#val1", { opacity: 0, x: ${dir * 380}, y: -330, scale: 0.8 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.45, ease: "power2.inOut" }, 36.8);
      tl.to("#card1", { borderColor: GOOD, duration: 0.2 }, 37.2);
      tl.fromTo("#stp1", { opacity: 0, scale: 1.8, rotation: -24 }, { opacity: 1, scale: 1, rotation: -5, duration: 0.35, ease: "back.out(2)" }, 37.25);
      show("#card2", 37.1, { y: 30 }, 0.3);
      tl.fromTo("#code2 .ct", { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.07 }, 37.4);
      tl.fromTo("#val2", { opacity: 0, x: ${dir * 380}, y: -610, scale: 0.8 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.45, ease: "power2.inOut" }, 38.4);
      tl.to("#card2", { borderColor: BAD, duration: 0.15 }, 38.8);
      tl.fromTo("#card2", { x: 0 }, { x: 10, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 38.8);
      tl.fromTo("#stp2", { opacity: 0, scale: 2.2, rotation: 5 }, { opacity: 1, scale: 1, rotation: -5, duration: 0.3, ease: "back.out(2)" }, 38.85);
      tl.fromTo("#should", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 39.2);
      // 10 - the final frame: the whole lesson, then still
      hide(["#card1", "#card2"], 41.35, 0.22);
      hide(["#chipA", "#chipB"], 41.95, 0.2);
      show("#f1", 42.1, { y: -40, scale: 0.9 }, 0.4);
      hide("#strip", 42.45, 0.15);
      show("#f2", 42.5, { y: -30 }, 0.4);
      show("#f3", 42.8, { y: 20 }, 0.3);
      show("#f4", 42.95, { y: 20 }, 0.3);
      show(["#f5", "#f6"], 43.1, { y: 20 }, 0.3);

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
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const extra = {
    h2: (t) => `${t}\n200 ms · 800 ms · ${c.a3}${c.q}`,
    h3: (t) => `${t}\n${c.both}`,
    h4: (t) => `${t}\n${c.gLabel} | ${c.rLabel}`,
    h6: (t) => `${t}\np95 · 100 ms ${TICK}`,
    h7: (t) => `${t}\n${c.def}`,
    h8: (t) => `${t}\n${c.share}`,
    h9: (t) => `${t}\n${c.weak}: ${v.weakCode} → ${c.passes} ${TICK}\n${c.strong}: ${v.strongCode.join(" ")} → ${c.fails} ${CROSS} (${c.should})`,
  };
  const cues = [[0.1, 2.9, `${c.tileCap}${c.tileGloss ? " " + c.tileGloss : ""}: 198 ms ${TICK}\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h6") cues.push([14.85, 19.1, `${c.h5a} ${c.h5b}\n${v.formula.join(" ")}`]);
    if (k === "h10") {
      cues.push([a + 0.05, 44.5, `${c[k]}\n${c.chipAvg} 198 ms ${TICK} · p95 100 ms ${TICK} · p99 5,000 ms ${CROSS}\n${c.sting}`]);
      cues.push([44.6, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2}\n${c.readBeside}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, so a line starting "p95:" still lays out right to left.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[\u0600-\u06FF]/.test(l) ? "\u200F" + l : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the green "198 ms" tile, the red hook under it and the stopwatch already running.
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3, 7.2, 9.2, 14.6, 20.4, 24.2, 30.2, 35.4, 41.6, 44.6, 49.8];
