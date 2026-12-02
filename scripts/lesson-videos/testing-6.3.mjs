// Lesson video: Software Testing 6.3, "Count catches, not tests".
// Copy and the catch matrix live in videos/lessons/testing-6.3.json.
import { W, H, esc, rgb, words, iso, isoNum } from "./kit.mjs";

const D = 47.6;
// Headline beats: [key, start, end]. h11 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4, 7.4], ["h3", 7.4, 11.2], ["h4", 11.2, 14.6], ["h5", 14.6, 18.2], ["h6", 18.2, 21.4], ["h7", 21.4, 26],
  ["h8", 26, 30.7], ["h9", 30.7, 34], ["h10", 34, 39.4], ["h11", 39.4, null],
];
const TICK = "✓", DASH = "–";
// The proof: one row every 0.8 s. Beat 5 runs rows 1-4, beat 6 rows 5-8 (all missed);
// row 9, the third catch, lands under h7 so the "still all green" headline never sits on a red band.
const RUN = [15.0, 15.8, 16.6, 17.4, 18.2, 19.0, 19.8, 20.6, 21.4];
const STILL = 41.2; // the final frame is fully built here; only the rail moves after it

// Whole words only. A Latin gloss in parentheses inside Arabic, "(seeded bugs)", becomes one
// left-to-right island so it is never split or reordered; numbers take the accent colour.
const hw = (s, cls) => {
  const out = [];
  for (const t of String(s).split(/\s+/)) {
    const last = out[out.length - 1];
    if (last && /^\([A-Za-z]/.test(last) && !/\)/.test(last)) out[out.length - 1] = last + " " + t;
    else out.push(t);
  }
  return out.map((t) => {
    const g = t.match(/^(\([A-Za-z][\x20-\x7e]*\))(.*)$/);
    if (g) return `<span class="${cls}"><bdi dir="ltr">${esc(g[1])}</bdi>${esc(g[2])}</span>`;
    return words(t, cls);
  }).join(" ");
};

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const e = rtl ? -1 : 1; // +x points to the end side
  const A = v.caught.assistant, B = v.caught.starter;
  const N = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const NONE = N.filter((n) => !A.includes(n) && !B.includes(n)); // missed by both: read off the matrix
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${hw(c[k], "w")}</h2>`).join("\n        ");
  const ticks = (cls, n) => Array.from({ length: n }, () => `<i class="tk ${cls}">${TICK}</i>`).join("");
  const num = (n) => `<bdi dir="ltr">${n}</bdi>`;
  const cell = (id) => `<div class="cell" id="${id}"><span class="dash">${DASH}</span><span class="fill"><i>${TICK}</i></span></div>`;
  const rows = N.map((n) => `<div class="grow" id="g${n}">
            <div class="bar" id="bar${n}"><span class="lbl">${esc(c.bug)} ${num(n)}</span><span class="sw" id="sw${n}"><i class="knob"></i></span><span class="on" id="on${n}">${esc(c.on)}</span>${NONE.includes(n) ? `<span class="both" id="both${n}">${esc(c.both)}</span>` : ""}</div>
            <div class="cellw ca" id="ca${n}">${cell("ia" + n)}</div>
            <div class="cellw cb" id="cb${n}">${cell("ib" + n)}</div>
            ${NONE.includes(n) ? `<i class="ring" id="ring${n}"></i>` : ""}
          </div>`).join("\n          ");
  const mini = N.map((n) => `<div class="mrow${NONE.includes(n) ? " none" : ""}"><i class="${A.includes(n) ? "hit" : ""}">${A.includes(n) ? TICK : ""}</i><i class="${B.includes(n) ? "hit" : ""}">${B.includes(n) ? TICK : ""}</i></div>`).join("");
  const frac = (a, cls) => `<span class="of"><bdi dir="ltr" class="${cls}">${a}</bdi> <small>${esc(c.of)}</small> <bdi dir="ltr" class="n9">9</bdi></span>`;
  const [quoteA, ...quoteRest] = c.quote.split(". ");
  const quote = `${iso(quoteA)}.<br>${esc(quoteRest.join(". "))}`;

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
      #h11 { text-align: center; font-size: ${rtl ? 74 : 92}px; line-height: ${rtl ? 1.32 : 1.06}; top: ${rtl ? 178 : 184}px; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      /* 1 - the assistant's message */
      #card { left: 72px; right: 72px; top: 196px; padding: 34px 44px 44px; border-radius: 40px; background: var(--panel); border: 4px solid var(--good); text-align: center; }
      #card small { display: block; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); margin-bottom: 14px; }
      #quote { font-size: ${rtl ? 108 : 100}px; line-height: ${rtl ? 1.3 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; }
      #ticks14 { margin: 34px auto 0; display: grid; grid-template-columns: repeat(7, 84px); justify-content: center; row-gap: 6px; }
      #ticks14 .tk { font-size: 70px; line-height: 1.1; opacity: 0; }
      #hook { left: ${rtl ? 150 : 72}px; right: ${rtl ? 150 : 72}px; top: ${rtl ? 890 : 930}px; text-align: center; font-size: ${rtl ? 84 : 72}px; line-height: 1.3; font-weight: 800; color: var(--bad); text-wrap: balance; }
      #hook bdi { font-family: "Inter", sans-serif; font-size: 124px; line-height: 1; font-weight: 800; }
      /* 2 - the band: the suite as one strip of ticks */
      .band { left: 72px; right: 72px; top: 372px; height: 120px; padding: 12px 24px 0; border-radius: 20px; background: var(--panel); border: 3px solid var(--good); }
      .band .l1 { display: flex; justify-content: space-between; align-items: center; height: 50px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; white-space: nowrap; }
      .band .l2 { position: relative; display: flex; justify-content: space-between; align-items: center; height: 48px; }
      .band .l2 .tk { font-size: 36px; line-height: 1; }
      #bandB { border-color: #4a505b; }
      #bandB .l1 { color: var(--muted); }
      #bandB .l2 .tk { font-size: 30px; color: #7b828e; }
      .st { padding: 3px 16px; border-radius: 12px; border: 3px solid #4a505b; color: var(--muted); font-size: ${rtl ? 31 : 30}px; font-weight: 800; white-space: nowrap; }
      #stAll { display: none; border-color: var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      #scan { position: absolute; ${S}: -6px; top: 2px; bottom: 2px; width: 5px; border-radius: 3px; background: var(--warn); box-shadow: 0 0 18px 4px rgba(242,184,75,0.55); opacity: 0; }
      #bigPass { left: 72px; right: 72px; top: 640px; text-align: center; color: var(--muted); }
      #bigPass b { display: block; font-family: "Inter", sans-serif; font-size: 230px; line-height: 1.05; font-weight: 800; letter-spacing: -0.04em; }
      #bigPass span { display: block; font-size: ${rtl ? 84 : 88}px; font-weight: ${rtl ? 600 : 800}; }
      /* 3 - Bilal's question */
      #who { ${E}: 100px; top: 566px; font-size: ${rtl ? 40 : 38}px; font-weight: 600; color: var(--c); }
      #bubble { left: 72px; right: 72px; top: 630px; padding: 46px 50px 54px; border-radius: 44px; border-start-end-radius: 8px; border: 5px solid var(--c); background: rgba(var(--c-rgb), 0.08); text-align: center; font-size: ${rtl ? 150 : 112}px; line-height: ${rtl ? 1.3 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #cannot { left: 72px; right: 72px; top: ${rtl ? 1010 : 1010}px; text-align: center; font-size: ${rtl ? 62 : 58}px; font-weight: 600; color: var(--muted); }
      /* 4-10 - the catch grid */
      #cols { position: absolute; left: 72px; right: 72px; top: 520px; display: flex; gap: 12px; align-items: flex-end; height: 142px; }
      #cols .sp { width: 380px; }
      .col { width: 266px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .cnt { padding: 2px 22px; border-radius: 12px; border: 3px solid var(--c); color: var(--c); background: rgba(var(--c-rgb), 0.1); font-family: "Inter", sans-serif; font-size: 36px; line-height: 42px; font-weight: 800; opacity: 0; }
      .colh { width: 100%; padding: 6px 8px 8px; border-radius: 14px; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 1.18; opacity: 0; }
      .colh b { display: block; font-weight: ${rtl ? 600 : 800}; }
      .colh span { position: relative; display: inline-block; font-weight: 600; }
      .colh span i { position: absolute; left: -6px; right: -6px; top: 54%; height: 3px; background: var(--ink); transform-origin: ${rtl ? "100%" : "0"} 50%; transform: scaleX(0); display: block; }
      #colhA { border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.14); color: var(--c); }
      #colhB { border: 3px solid #4a505b; background: var(--panel); color: var(--muted); }
      #grid { position: absolute; left: 72px; right: 72px; top: 672px; display: flex; flex-direction: column; gap: 9px; }
      .grow { position: relative; display: flex; gap: 12px; height: 56px; opacity: 0; }
      .bar { width: 380px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; gap: 16px; padding: 0 20px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; white-space: nowrap; }
      .lbl { min-width: ${rtl ? 108 : 92}px; }
      .sw { width: 62px; height: 32px; border-radius: 16px; background: #3a3f49; position: relative; flex: none; display: block; }
      .knob { position: absolute; ${S}: 4px; top: 4px; width: 24px; height: 24px; border-radius: 50%; background: #8b919c; display: block; }
      .on { color: var(--warn); font-size: ${rtl ? 31 : 30}px; font-weight: 800; opacity: 0; }
      .both { display: none; color: var(--bad); font-size: ${rtl ? 31 : 30}px; font-weight: 800; opacity: 0; }
      .cellw { width: 266px; }
      .cb { opacity: 0; }
      .cell { position: relative; width: 100%; height: 100%; border-radius: 14px; border: 3px solid #4a505b; display: flex; align-items: center; justify-content: center; }
      .dash { font-family: "Inter", sans-serif; font-size: 36px; font-weight: 800; color: var(--muted); opacity: 0; }
      .fill { position: absolute; inset: -3px; border-radius: 14px; background: var(--c); display: flex; align-items: center; justify-content: center; opacity: 0; }
      .fill i { font-style: normal; font-family: "Inter", sans-serif; font-size: 38px; font-weight: 800; color: #131519; }
      .ring { position: absolute; inset: -5px -6px; border-radius: 18px; border: 4px solid var(--bad); opacity: 0; display: block; }
      /* the counter: large beside the grid while the assistant's suite is on trial */
      #big { ${E}: 72px; top: 672px; width: 266px; height: 576px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: var(--c); }
      #big span { font-size: ${rtl ? 46 : 44}px; font-weight: 600; }
      #big b { font-family: "Inter", sans-serif; font-size: 132px; line-height: 1.05; font-weight: 800; letter-spacing: -0.04em; }
      /* 11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 386 : 400}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 7 : 14}px; }
      #final > * { opacity: 0; }
      #f1 { align-self: stretch; display: flex; justify-content: space-between; align-items: center; gap: 30px; }
      .lines { display: flex; flex-direction: column; gap: 16px; flex: 1; }
      .ln { padding: 12px 26px 16px; border-radius: 22px; background: #15171c; border: 3px solid var(--line); }
      .ln > span { display: block; font-size: ${rtl ? 40 : 40}px; font-weight: 600; white-space: nowrap; }
      .ln .ar { font-family: "Inter", sans-serif; font-weight: 800; color: var(--muted); }
      .ln .of { font-size: ${rtl ? 90 : 100}px; line-height: 1.04; font-weight: 800; }
      .ln .of bdi { font-family: "Inter", sans-serif; color: var(--c); }
      .ln .of bdi.red { color: var(--bad); }
      .ln .of small { font-size: ${rtl ? 54 : 52}px; font-weight: 600; color: var(--ink); }
      .mini { width: 344px; flex: none; padding: 12px 16px 12px; border-radius: 22px; background: #15171c; border: 3px solid var(--line); }
      .mhead { display: flex; gap: 12px; font-size: ${rtl ? 31 : 30}px; font-weight: 600; text-align: center; margin-bottom: 6px; }
      .mhead span { flex: 1; } .mhead span:first-child { color: var(--c); } .mhead span:last-child { color: var(--muted); }
      .mrow { display: flex; gap: 12px; padding: 2px 0; margin: 0 -7px; padding-inline: 7px; border-radius: 9px; border: 2px solid transparent; }
      .mrow + .mrow { margin-top: 1px; }
      .mrow.none { border-color: var(--bad); }
      .mrow i { flex: 1; height: ${rtl ? 17 : 21}px; border-radius: 6px; background: #2b2f37; display: flex; align-items: center; justify-content: center; font-style: normal; font-family: "Inter", sans-serif; font-size: 18px; line-height: 1; font-weight: 800; color: #131519; }
      .mrow i.hit { background: var(--c); }
      .mcap { margin-top: 6px; text-align: center; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); }
      .mcap.none { margin-top: 0; color: var(--bad); }
      .remrow { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 12px; }
      .remedy { font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); width: 100%; text-align: center; }
      .rc { padding: 7px 22px; border-radius: 999px; border: 2px solid var(--good); color: var(--ink); font-size: ${rtl ? 33 : 34}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .rc i { font-style: normal; color: var(--good); font-weight: 800; font-family: "Inter", sans-serif; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? 8 : 14}px 24px; border-radius: 32px; border-start-end-radius: 8px; background: rgba(var(--c-rgb), 0.12); border: 4px solid var(--c); color: var(--c); font-size: ${rtl ? 50 : 52}px; font-weight: ${rtl ? 600 : 800}; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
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

        ${heads}

        <div class="abs" id="card"><small>${esc(c.sender)}</small><div id="quote">${quote}</div><div id="ticks14">${ticks("t14", 14)}</div></div>
        <div class="abs" id="hook">${iso(c.hook)}</div>

        <div class="abs band" id="bandA">
          <div class="l1"><span>${iso(c.bandA)}</span><span class="st" id="stCount" style="opacity:0"><bdi dir="ltr" id="stN">0 / 14</bdi> ${esc(c.pass)}</span><span class="st" id="stAll">${esc(c.allPass)}</span></div>
          <div class="l2">${ticks("ta", 14)}<i id="scan"></i></div>
        </div>
        <div class="abs band" id="bandB">
          <div class="l1"><span>${iso(c.bandB)}</span></div>
          <div class="l2">${ticks("tb", 24)}</div>
        </div>

        <div class="abs" id="bigPass"><b dir="ltr" id="bpN">0 / 14</b><span>${esc(c.pass)}</span></div>

        <div class="abs" id="who">${esc(c.bilal)}</div>
        <div class="abs" id="bubble">${esc(c.question)}</div>
        <div class="abs" id="cannot">${esc(c.cannot)}</div>

        <div id="cols">
          <div class="sp"></div>
          <div class="col"><span class="cnt" id="cntA" dir="ltr">3/9</span><div class="colh" id="colhA"><b>${esc(c.colA)}</b><span>${iso(c.colAn)}<i id="strA"></i></span></div></div>
          <div class="col"><span class="cnt" id="cntB" dir="ltr"><span id="qm" style="display:inline-block">?</span>/9</span><div class="colh" id="colhB"><b>${esc(c.colB)}</b><span>${iso(c.colBn)}<i id="strB"></i></span></div></div>
        </div>
        <div id="grid">
          ${rows}
        </div>
        <div class="abs" id="big"><span>${esc(c.caughtLabel)}</span><b dir="ltr" id="bigN">0/9</b></div>

        <div id="final">
          <div id="f1">
            <div class="lines">
              <div class="ln"><span>${iso(c.colAn)} <i class="ar">${c.arrow}</i></span>${frac(A.length, "red")}</div>
              <div class="ln"><span>${iso(c.colBn)} <i class="ar">${c.arrow}</i></span>${frac(B.length, "")}</div>
            </div>
            <div class="mini">
              <div class="mhead"><span>${esc(c.colA)}</span><span>${esc(c.colB)}</span></div>
              ${mini}
              <div class="mcap">${iso(c.gridCap)}</div>
              <div class="mcap none">${iso(NONE.length + " " + c.noneCap)}</div>
            </div>
          </div>
          <div class="remrow" id="f2"><div class="remedy">${esc(c.remedy)}</div>${[c.r1, c.r2, c.r3, c.r4].map((r, i) => `<span class="rc"><i>${i + 1}</i> ${esc(r)}</span>`).join("")}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b", ACC = "${v.color}", GREY = "#6f7682";
      // The background drifts until the final frame is built, then rests; only the rail keeps moving.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: ${STILL}, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: ${STILL}, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - "14 tests. Comprehensive coverage." The card is there from the first frame.
      tl.fromTo("#card", { opacity: 1, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo(".t14", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(3)", stagger: 0.052 }, 0.2);
      show("#hook", 1.4, { scale: 0.85 }, 0.35);
      tl.fromTo("#card", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 1.42);
      // 2 - the card becomes a band: 14 ticks, 14 / 14 pass
      hide("#hook", 3.7);
      tl.to("#card", { opacity: 0, y: -150, scale: 0.6, duration: 0.3, ease: out, immediateRender: false }, 3.72);
      show("#bandA", 4.15, { y: 90, scale: 1.08 }, 0.45);
      show("#stCount", 5.45, { scale: 0.7 }, 0.15);
      show("#bigPass", 5.3, { scale: 0.85 }, 0.25);
      [2, 4, 6, 8, 10, 12, 14].forEach((n, i) => tl.set(["#stN", "#bpN"], { textContent: n + " / 14" }, 5.6 + (i + 1) * 0.07));
      tl.to("#bigPass", { color: GOOD, duration: 0.15 }, 6.1);
      hide("#bigPass", 7.12);
      tl.to("#stCount", { borderColor: GOOD, color: GOOD, backgroundColor: "rgba(108,196,160,0.1)", duration: 0.15 }, 6.1);
      tl.fromTo(".ta", { scale: 1 }, { scale: 1.35, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 6.15);
      // 3 - Bilal's question; nobody knows what the ticks are worth
      tl.to("#bandA", { opacity: 0.4, duration: 0.3 }, 7.4);
      show("#who", 7.7, { x: ${e * 120} }, 0.4);
      show("#bubble", 7.7, { x: ${e * 220} }, 0.5);
      show("#cannot", 9.4, { y: 16 }, 0.4);
      tl.to(".ta", { color: GREY, duration: 0.2, stagger: 0.04 }, 9.4);
      tl.to("#stCount", { borderColor: "#4a505b", color: "#9aa0aa", backgroundColor: "rgba(0,0,0,0)", duration: 0.3 }, 9.4);
      // 4 - nine planted bugs: the grid builds
      tl.to(["#who", "#bubble"], { opacity: 0, x: ${e * 220}, duration: 0.25, ease: out }, 10.9);
      hide("#cannot", 10.9);
      tl.to("#bandA", { opacity: 1, duration: 0.3 }, 11.2);
      tl.to(".ta", { color: GOOD, duration: 0.25 }, 11.2);
      tl.set("#stCount", { display: "none" }, 11.2);
      tl.set("#stAll", { display: "inline-block" }, 11.2);
      show("#colhA", 11.5, { y: -16 }, 0.35);
      tl.fromTo(".grow", { opacity: 0, y: -22 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.1 }, 11.6);
      show("#big", 12.7, { scale: 0.8 }, 0.4);
      // 5-6 - the proof: switch a bug on, sweep the suite, see whether anything turns red
      const A = ${JSON.stringify(A)}, RUN = ${JSON.stringify(RUN)};
      const fails = (t) => {
        tl.set(".ta", { color: BAD }, t);
        tl.set("#bandA", { borderColor: BAD }, t);
        tl.set("#stAll", { textContent: ${JSON.stringify(c.suiteFails)}, color: BAD, borderColor: BAD, backgroundColor: "rgba(255,107,94,0.12)" }, t);
        tl.set(".ta", { color: GOOD }, t + 0.34);
        tl.set("#bandA", { borderColor: GOOD }, t + 0.34);
        tl.set("#stAll", { textContent: ${JSON.stringify(c.allPass)}, color: GOOD, borderColor: GOOD, backgroundColor: "rgba(108,196,160,0.1)" }, t + 0.34);
      };
      let got = 0;
      RUN.forEach((t, i) => {
        const n = i + 1, hit = A.includes(n);
        tl.to("#bar" + n, { borderColor: WARN, backgroundColor: "#262a33", duration: 0.12 }, t);
        tl.to("#sw" + n, { backgroundColor: WARN, duration: 0.15 }, t);
        tl.to("#sw" + n + " .knob", { x: ${e * 30}, backgroundColor: "#131519", duration: 0.15, ease: "power2.out" }, t);
        tl.to("#on" + n, { opacity: 1, duration: 0.12 }, t);
        tl.fromTo("#scan", { opacity: 1, x: 0 }, { opacity: 1, x: ${e * 900}, duration: 0.25, ease: "none", immediateRender: false }, t + 0.15);
        tl.set("#scan", { opacity: 0 }, t + 0.4);
        if (hit) {
          got += 1;
          fails(t + 0.4);
          tl.fromTo("#ia" + n + " .fill", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2.5)" }, t + 0.4);
          tl.set("#bigN", { textContent: got + "/9" }, t + 0.45);
          tl.fromTo("#bigN", { scale: 1 }, { scale: 1.25, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t + 0.45);
        } else {
          tl.to("#ia" + n + " .dash", { opacity: 1, duration: 0.2 }, t + 0.4);
          tl.to(["#bar" + n, "#ca" + n], { opacity: 0.45, duration: 0.2 }, t + 0.5);
          // the counter fails to move: a small tremble (beat 6 only)
          if (t >= 18.2) tl.fromTo("#bigN", { x: 0 }, { x: 5, duration: 0.04, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, t + 0.4);
        }
        tl.to("#bar" + n, { borderColor: "#2b2f37", backgroundColor: "#1b1e24", duration: 0.15 }, t + 0.62);
        tl.to("#sw" + n, { backgroundColor: "#3a3f49", duration: 0.15 }, t + 0.62);
        tl.to("#sw" + n + " .knob", { x: 0, backgroundColor: "#8b919c", duration: 0.15 }, t + 0.62);
        tl.to("#on" + n, { opacity: 0, duration: 0.12 }, t + 0.62);
      });
      // 7 - the verdict: all green, 3 of 9
      tl.to("#big", { color: BAD, duration: 0.2 }, 22.7);
      tl.fromTo("#bigN", { scale: 1 }, { scale: 1.3, duration: 0.5, ease: "back.out(4)", immediateRender: false }, 22.7);
      // 8 - the starter suite: a second, plainer column
      tl.to("#big", { opacity: 0, scale: 0.4, x: ${e * -270}, y: -330, duration: 0.3, ease: out }, 26);
      show("#cntA", 26.25, { scale: 0.5 }, 0.3);
      tl.to([".bar", ".ca"], { opacity: 1, duration: 0.3 }, 26.1);
      hide("#bandA", 26);
      show("#bandB", 26.3, { y: 16 }, 0.35);
      show("#colhB", 26.5, { x: ${e * 80} }, 0.4);
      tl.fromTo(".cb", { opacity: 0, x: ${e * 80} }, { opacity: 1, x: 0, duration: 0.35, ease: inn, stagger: 0.03 }, 26.5);
      show("#cntB", 26.9, { scale: 0.5 }, 0.3);
      tl.fromTo("#qm", { opacity: 1 }, { opacity: 0.25, duration: 0.45, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 27.3);
      // 9 - the starter column resolves, top to bottom
      const B = ${JSON.stringify(B)};
      let gotB = 0;
      for (let n = 1; n <= 9; n++) {
        const t = 28.4 + (n - 1) * 0.25;
        if (B.includes(n)) {
          gotB += 1;
          tl.fromTo("#ib" + n + " .fill", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2.5)" }, t);
          tl.set("#qm", { textContent: String(gotB) }, t);
          tl.fromTo("#qm", { scale: 1 }, { scale: 1.3, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
        } else tl.to("#ib" + n + " .dash", { opacity: 1, duration: 0.2 }, t);
      }
      // 10 - the sting, on the grid: who caught what, and what nobody caught
      hide("#bandB", 34);
      const glow = (rows, col, t) => rows.forEach((n) => {
        tl.to("#bar" + n, { borderColor: ACC, backgroundColor: "rgba(${rgb(v.color)}, 0.14)", duration: 0.25 }, t);
        tl.fromTo("#i" + col + n, { scale: 1 }, { scale: 1.1, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      });
      glow(A.filter((n) => !B.includes(n)), "a", 34.3);
      glow(B.filter((n) => !A.includes(n)), "b", 35.3);
      const NONE = ${JSON.stringify(NONE)};
      const rest = ${JSON.stringify(N.filter((n) => !NONE.includes(n)))}.map((n) => "#g" + n);
      tl.to(rest, { opacity: 0.4, duration: 0.3 }, 36.6);
      tl.to(".sw", { opacity: 0, duration: 0.2 }, 36.6);
      tl.set(".sw, .on", { display: "none" }, 36.8);
      tl.set(".both", { display: "inline" }, 36.8);
      NONE.forEach((n, i) => {
        tl.fromTo("#ring" + n, { opacity: 1, clipPath: "${rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)"}" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.3, ease: "power2.out", immediateRender: false }, 36.8 + i * 0.3);
        tl.to("#both" + n, { opacity: 1, duration: 0.25 }, 36.9 + i * 0.3);
      });
      tl.to(["#strA", "#strB"], { scaleX: 1, duration: 0.3, ease: "power2.out" }, 38);
      tl.to("#colhA", { color: "#9aa0aa", borderColor: "#4a505b", backgroundColor: "#1b1e24", duration: 0.3 }, 38);
      tl.to(".cnt", { backgroundColor: ACC, color: "#131519", scale: 1.18, duration: 0.3, ease: "back.out(3)" }, 38.1);
      // 11 - the final frame: the whole lesson, built by ${STILL} s, then still
      hide(["#grid", "#cols"], 39.4, 0.25);
      show("#f1", 39.9, { scale: 1.12 }, 0.4);
      show("#f2", 40.4, { y: 0 }, 0.2);
      tl.fromTo(".rc", { opacity: 0, x: ${e * -60} }, { opacity: 1, x: 0, duration: 0.3, ease: inn, stagger: 0.08 }, 40.4);
      show("#f4", 40.8, { scale: 0.92 }, 0.35);
      show("#f5", 41.0, { y: 10 }, 0.2);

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
  const A = v.caught.assistant.length, B = v.caught.starter.length;
  const extra = {
    h2: (t) => `${t}\n${c.bandA}: 14 / 14 ${c.pass}`,
    h3: (t) => `${t}\n${c.bilal}: ${c.question}\n${c.cannot}`,
    h7: (t) => `${t}\n${c.allPass} · ${A}/9`,
    h9: (t) => `${t}\n${c.colA}: ${A}/9 · ${c.colB}: ${B}/9`,
    h10: (t) => `${t}\n${c.both}`,
  };
  const cues = [[0.1, 3.9, `${c.sender}: ${c.quote}\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h11") {
      cues.push([a + 0.05, 42.3, `${c[k]}\n${c.colAn} ${c.arrow} ${A} ${c.of} 9 · ${c.colBn} ${c.arrow} ${B} ${c.of} 9`]);
      cues.push([42.4, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3} · ${c.r4}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the assistant's message, its 14 green ticks, and the hook in red beneath.
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4, 7.4, 11.2, 14.6, 18.2, 21.4, 26, 28.2, 30.7, 34, 39.4, 42.4, 47.6];
