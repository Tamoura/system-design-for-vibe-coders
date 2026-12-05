// Lesson video: AI Product Management 10.2, "Start with the user and the job, not the model."
// Copy lives in videos/lessons/aipm-10.2.json.
import { W, H, esc, rgb, words } from "./kit.mjs";

const D = 48.8;
const BUILT = 41.8; // the final frame is complete here and still until D
// Headline beats: [key, start, end]. h1 (the hook, on screen at frame 0) and h5 (two timed
// sentences) are driven by hand. h8 is the final frame's rule and stays to the end.
const HEADS = [
  ["h3", 9.8, 13.8], ["h4", 14, 20.8], ["h6", 26.3, 31.3], ["h7a", 31.3, 34.3], ["h7b", 34.3, 37.8], ["h8", 38, null],
];
const TICK = "✓";
const FRAC = (2 / 30) * 100; // the first 2 of 30 minutes: 6.667% of any bar

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => s.replace(/\[\[|\]\]/g, "");
// Headline words; [[...]] marks the words that take the coral colour.
const headWords = (s) => s.split(/(\[\[.*?\]\])/).filter((p) => p.trim()).map((p) =>
  p.startsWith("[[") ? words(p.slice(2, -2).trim(), "w hot") : words(p.trim(), "w")).join(" ");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const sg = rtl ? -1 : 1;
  const tx = (s) => (rtl ? ltrIso(s) : esc(s));
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${headWords(c[k])}</h2>`).join("\n        ");

  // Scorecard rows: 1 and 2 show their names from the start; 5 opens later; the rest stay blank.
  const pills = { 3: ["pg", c.p3], 4: ["pa", c.p4], 5: ["pgs", c.p5], 6: ["pa", c.p6], 7: ["pb", c.p7], 8: ["pg", c.p8] };
  const row = (n) => {
    const bd = `<b class="bd" id="bd${n}">${n}</b>`;
    if (n === 1) return `<div class="sr" id="sr1">${bd}<span class="nm">${tx(c.r1)}</span><i class="slot" id="sl1"></i><span class="pill pbs" id="pl1">${tx(c.p1)}</span><span class="psub" id="ps1">${tx(c.p1sub)}</span></div>`;
    if (n === 2) return `<div class="sr" id="sr2">${bd}<span class="nm">${tx(c.r2)}</span><i class="slot" id="sl2"></i><span class="pill pn" id="pl2">${tx(c.p2)}</span></div>`;
    const name = n === 5 ? `<span class="nmw"><span class="nm" id="nm5">${tx(c.r5)}</span><i class="gb" id="gb5"></i></span>` : `<i class="gb"></i>`;
    return `<div class="sr lo" id="sr${n}">${bd}${name}<span class="pill ${pills[n][0]}" id="pl${n}">${tx(pills[n][1])}</span></div>`;
  };
  const mrow = (n, name, cls, pill) => `<div class="mr"><b class="bd">${n}</b><span class="nm">${tx(name)}</span><span class="mp ${cls}">${tx(pill)}</span></div>`;
  const sline = (i, t) => `<div class="sl" id="sl-${i}"><i class="cb"></i><span class="t">${tx(t)}<i class="u" id="u${i}"></i></span></div>`;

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
      .hot, .hot.num, .hot .num { color: var(--bad); }
      .head { position: absolute; left: 72px; right: 72px; top: 236px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head .ln { display: block; }
      #h1 { opacity: 1; font-size: ${rtl ? 70 : 74}px; line-height: ${rtl ? 1.35 : 1.1}; }
      #h1 .w { opacity: 1; }
      #h3 { top: 352px; }
      #h8 { top: 172px; text-align: center; font-size: ${rtl ? 64 : 58}px; line-height: ${rtl ? 1.3 : 1.14}; }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      i { font-style: normal; display: block; }

      /* 1 - the 30-minute bar */
      #name { ${S}: 72px; top: 168px; font-size: ${rtl ? 34 : 32}px; font-weight: 600; color: var(--muted); opacity: 1; }
      #big { left: 72px; right: 72px; top: 740px; height: 420px; opacity: 1; }
      #bigT { position: absolute; left: 0; right: 0; top: 50px; height: 140px; border: 4px solid #5a606b; border-radius: 30px; background: rgba(27,30,36,0.7); }
      #bigF { position: absolute; inset-inline-start: 0; top: 0; bottom: 0; width: ${FRAC}%; background: var(--bad); border-start-start-radius: 24px; border-end-start-radius: 24px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #bigM { position: absolute; inset-inline-start: calc(${FRAC}% - 6px); top: -50px; bottom: -50px; width: 12px; border-radius: 6px; background: var(--ink); opacity: 0; }
      .bl { position: absolute; top: 262px; font-size: ${rtl ? 44 : 44}px; font-weight: 600; color: var(--muted); }
      #bl0 { inset-inline-start: 4px; top: 0; line-height: 44px; } #bl30 { inset-inline-end: 4px; top: 0; line-height: 44px; }
      #bl2 { position: absolute; inset-inline-start: 2px; width: 120px; top: 256px; text-align: center; font-family: "Inter", sans-serif; font-size: 120px; line-height: 1; font-weight: 800; color: var(--bad); opacity: 0; }
      /* the slim bar and the timer */
      #slim { ${S}: 72px; top: 174px; width: 640px; height: 20px; border: 2px solid #5a606b; border-radius: 10px; background: rgba(27,30,36,0.7); }
      #slF { position: absolute; inset-inline-start: 0; top: 0; bottom: 0; width: ${FRAC}%; background: var(--bad); border-start-start-radius: 8px; border-end-start-radius: 8px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #slM { position: absolute; inset-inline-start: calc(${FRAC}% - 3px); top: -15px; bottom: -15px; width: 7px; border-radius: 3px; background: var(--ink); }
      #timer { ${E}: 72px; top: 156px; padding: 8px 16px; border-radius: 12px; border: 2px solid var(--line); background: var(--panel); font-size: 30px; line-height: 38px; color: var(--ink); white-space: nowrap; }

      /* 2 - the question */
      #cap2 { left: 72px; right: 72px; top: 252px; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--c); }
      .bubble { border-radius: 40px; border-end-start-radius: 8px; background: var(--panel); border: 4px solid var(--c); }
      #qcard { ${S}: 72px; ${E}: 112px; top: 350px; padding: ${rtl ? "40px 48px 54px" : "52px 48px 58px"}; font-size: ${rtl ? 78 : 82}px; line-height: ${rtl ? 1.45 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .ph { opacity: 0; }
      #qs { left: 72px; right: 72px; top: 222px; padding: ${rtl ? "6px 20px 12px" : "10px 20px 12px"}; border-radius: 16px; border: 2px solid var(--line); background: var(--panel); font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; color: #7f8590; }

      /* 3 - he opens with the technology */
      #sub3 { left: 72px; right: 72px; top: 530px; font-size: ${rtl ? 40 : 40}px; font-weight: 600; color: var(--muted); }
      .tch { ${E}: 72px; padding: ${rtl ? "18px 40px 28px" : "26px 40px 28px"}; border-radius: 28px; border: 4px solid #6a707b; background: var(--panel); font-size: ${rtl ? 46 : 56}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      #tch1 { top: 630px; } #tch2 { top: 800px; }
      #void { left: 72px; right: 72px; top: 990px; height: 150px; border: 4px dashed #3a3f49; border-radius: 28px; display: flex; align-items: center; justify-content: center; font-size: 36px; font-weight: 600; color: #7f8590; }
      #void span { ${rtl ? "position: relative; top: -4px;" : ""} }
      #tcs { ${E}: 72px; top: 1190px; display: flex; gap: 12px; opacity: 1; }
      .tcm { padding: ${rtl ? "2px 16px 8px" : "6px 16px 8px"}; border-radius: 14px; border: 2px solid #3a3f49; background: var(--panel); font-size: 31px; line-height: 1.4; font-weight: 600; color: #7f8590; white-space: nowrap; opacity: 0; }

      /* 4 - she stops him */
      #say { left: 72px; right: 72px; top: ${rtl ? 420 : 404}px; opacity: 1; }
      #sayC { padding: ${rtl ? "34px 46px 50px" : "44px 46px 52px"}; opacity: 0; }
      .lead { font-size: ${rtl ? 50 : 50}px; font-weight: 600; color: var(--ink); line-height: 1.3; }
      .sl { display: flex; align-items: flex-start; gap: 24px; margin-top: ${rtl ? 30 : 40}px; font-size: ${rtl ? 54 : 54}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; opacity: 0; }
      .cb { flex: none; width: 54px; height: 54px; margin-top: ${rtl ? 12 : 5}px; border: 4px solid var(--muted); border-radius: 12px; }
      .sl .t { position: relative; padding-bottom: ${rtl ? 6 : 10}px; }
      .u { position: absolute; left: 0; right: 0; bottom: 0; height: 6px; border-radius: 3px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #note { margin-top: 20px; font-size: 32px; font-weight: 600; color: var(--muted); opacity: 0; }

      /* 5-7 - the scorecard */
      #sc { ${S}: 72px; top: 420px; width: 640px; padding: 16px; border-radius: 26px; background: #181b20; border: 3px solid #3a3f49; display: flex; flex-direction: column; gap: 6px; transform-origin: 50% 0; }
      .sct { height: 52px; padding-inline: 8px; font-size: ${rtl ? 34 : 33}px; line-height: ${rtl ? 46 : 50}px; font-weight: 600; color: var(--c); white-space: nowrap; }
      .grp { position: relative; display: flex; flex-direction: column; gap: 6px; }
      .sr { position: relative; height: 60px; border-radius: 14px; background: #20242b; border: 2px solid var(--line); display: flex; align-items: center; gap: 14px; padding-inline: 10px; opacity: 0; }
      #sr1 { height: 110px; } #sr2 { height: 76px; }
      .bd { flex: none; width: 44px; height: 44px; border-radius: 12px; background: #2f343d; color: var(--ink); font-family: "Inter", sans-serif; font-size: 30px; line-height: 44px; font-weight: 800; text-align: center; display: block; }
      .nm { font-size: ${rtl ? 32 : 33}px; font-weight: 600; white-space: nowrap; ${rtl ? "position: relative; top: -4px;" : ""} }
      .nmw { position: relative; display: block; }
      #nm5 { opacity: 0; }
      .gb { width: 220px; height: 16px; border-radius: 8px; background: #343943; }
      #gb5 { position: absolute; inset-inline-start: 0; top: 50%; margin-top: -8px; }
      .slot { position: absolute; inset-inline-end: 12px; top: 50%; margin-top: -24px; width: 84px; height: 48px; border: 3px dashed #4a505b; border-radius: 24px; }
      .pill { position: absolute; inset-inline-end: 10px; top: 6px; height: 46px; padding: 0 18px; border-radius: 23px; border: 3px solid var(--muted); font-size: 30px; line-height: ${rtl ? 32 : 39}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .pg { border-color: var(--good); color: var(--good); } .pa { border-color: var(--warn); color: var(--warn); } .pb { border-color: var(--bad); color: var(--bad); }
      .pn { border-color: #8a909b; color: var(--ink); }
      .pgs { border-color: var(--good); background: var(--good); color: #131519; font-weight: 800; }
      .pbs { border-color: var(--bad); background: var(--bad); color: #131519; font-weight: 800; }
      #pl1 { top: 9px; height: 52px; border-radius: 26px; font-size: 34px; line-height: ${rtl ? 36 : 45}px; padding: 0 24px; }
      #pl2 { top: 11px; height: 52px; border-radius: 26px; font-size: 34px; line-height: ${rtl ? 36 : 45}px; padding: 0 24px; }
      .psub { position: absolute; inset-inline-end: 14px; bottom: ${rtl ? 8 : 6}px; font-size: 30px; line-height: 38px; font-weight: 600; color: var(--bad); white-space: nowrap; opacity: 0; }
      #brk { position: absolute; inset-inline-start: -32px; top: -4px; bottom: -4px; width: 16px; border: 6px solid var(--bad); border-inline-end: none; border-start-start-radius: 12px; border-end-start-radius: 12px; opacity: 0; transform-origin: 50% 0; }
      #cap5 { left: 72px; right: 72px; top: ${rtl ? 1108 : 1114}px; font-size: 30px; line-height: 1.35; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #ghost { ${E}: 72px; top: 520px; width: 264px; height: 64px; border: 3px dashed #8a909b; border-radius: 16px; background: rgba(19,21,25,0.7); display: flex; align-items: center; justify-content: center; font-size: 34px; font-weight: 600; color: #c4c8d0; white-space: nowrap; }
      #ghost span { ${rtl ? "position: relative; top: -4px;" : ""} }
      #strike { position: absolute; left: 14px; right: 14px; top: 50%; margin-top: -3px; height: 6px; border-radius: 3px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; }

      /* 8 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 294 : 322}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 28 : 21}px; }
      #final > * { opacity: 0; }
      #fm { padding: 12px 14px 8px; border-radius: 22px; background: #181b20; border: 3px solid #3a3f49; display: flex; flex-direction: column; gap: 6px; }
      .mr { height: 60px; border-radius: 12px; background: #20242b; border: 2px solid var(--line); display: flex; align-items: center; gap: 14px; padding-inline: 8px 8px; }
      .mr .bd { width: 42px; height: 42px; line-height: 42px; }
      .mr .nm { flex: 1; }
      .mp { height: 44px; padding: 0 18px; border-radius: 22px; border: 3px solid var(--muted); font-size: 30px; line-height: ${rtl ? 30 : 37}px; font-weight: 800; white-space: nowrap; }
      .dots { height: 14px; margin-inline-start: 28px; width: 0; border-inline-start: 5px dotted #6a707b; }
      .fcap { font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--muted); padding-inline: 6px; white-space: nowrap; }
      #fb { display: flex; flex-direction: column; }
      #fb > * { opacity: 0; }
      .segL { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 800; color: var(--c); padding-inline-start: 34px; }
      .brow { display: flex; align-items: center; gap: 12px; margin-top: 2px; font-size: 30px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .btr { position: relative; flex: 1; height: 26px; border: 3px solid #5a606b; border-radius: 13px; }
      #fbF { position: absolute; inset-inline-start: -3px; top: -3px; bottom: -3px; width: calc(${FRAC}% + 3px); background: var(--c); border: 3px solid var(--ink); border-start-start-radius: 13px; border-end-start-radius: 13px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .leader { width: 4px; height: 14px; margin-inline-start: 58px; background: var(--c); transform-origin: 50% 0; }
      .rchips { display: flex; gap: 10px; }
      .rchips span { padding: ${rtl ? "0 18px 6px" : "5px 18px 7px"}; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.14); color: var(--ink); font-size: ${rtl ? 30 : 31}px; line-height: 1.35; font-weight: 800; white-space: nowrap; opacity: 0; }
      .fline { margin-top: ${rtl ? 2 : 8}px; font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 800; color: var(--ink); }
      .ask { display: flex; align-items: center; gap: 26px; padding: ${rtl ? "6px 26px 14px" : "12px 26px 14px"}; border-radius: 20px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.14); }
      .ask > b { font-size: ${rtl ? 46 : 46}px; font-weight: 800; color: var(--c); white-space: nowrap; }
      .aqs { display: flex; flex-direction: column; gap: ${rtl ? 2 : 6}px; }
      .aq { display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 800; color: var(--ink); white-space: nowrap; }
      .aq i { flex: none; width: 36px; height: 36px; border-radius: 9px; background: var(--c); color: #131519; font-family: "Inter", sans-serif; font-size: 28px; line-height: 36px; font-weight: 800; text-align: center; ${rtl ? "position: relative; top: 4px;" : ""} }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 8}px; }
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

        <h2 class="head" id="h1"><span class="ln">${words(c.h1a, "w")}</span><span class="ln hot">${words(c.h1b, "w w1b")}</span></h2>
        <h2 class="head" id="h5"><span class="ln">${words(c.h5a, "w wa")}</span><span class="ln hot">${words(c.h5b, "w wb")}</span></h2>
        ${heads}

        <div class="abs" id="name">${tx(c.name)}</div>
        <div class="abs" id="big">
          <span class="bl" id="bl0"><bdi dir="ltr">${esc(c.b0)}</bdi></span><span class="bl" id="bl30">${tx(c.b30)}</span>
          <div id="bigT"><i id="bigF"></i><i id="bigM"></i></div>
          <span id="bl2"><bdi dir="ltr">${esc(c.b2)}</bdi></span>
        </div>
        <div class="abs" id="slim"><i id="slF"></i><i id="slM"></i></div>
        <div class="abs mono" id="timer"><bdi dir="ltr" id="tmT">00:00 / 30:00</bdi></div>

        <div class="abs" id="cap2">${tx(c.cap2)}</div>
        <div class="abs bubble" id="qcard">${c.q.map((p) => `<span class="ph">${tx(p)}</span>`).join(" ")}</div>
        <div class="abs" id="qs">${tx(c.q.join(" "))}</div>

        <div class="abs" id="sub3">${tx(c.sub3)}</div>
        <div class="abs tch" id="tch1">${tx(c.chip1)}</div>
        <div class="abs tch" id="tch2">${tx(c.chip2)}</div>
        <div class="abs" id="void"><span>${tx(c.void)}</span></div>
        <div class="abs" id="tcs"><span class="tcm" id="tcm1">${tx(c.chip1)}</span><span class="tcm" id="tcm2">${tx(c.chip2s)}</span></div>

        <div class="abs" id="say">
          <div class="bubble" id="sayC">
            <div class="lead">${tx(c.lead)}</div>
            ${sline(1, c.l1)}
            ${sline(2, c.l2)}
            ${sline(3, c.l3)}
          </div>
          ${c.note ? `<div id="note">${tx(c.note)}</div>` : ""}
        </div>

        <div class="abs" id="sc">
          <div class="sct">${tx(c.scTitle)}</div>
          <div class="grp"><i id="brk"></i>${row(1)}${row(2)}</div>
          ${[3, 4, 5, 6, 7, 8].map(row).join("")}
        </div>
        <div class="abs" id="cap5">${tx(c.cap5)}</div>
        <div class="abs" id="ghost"><span>${tx(c.ghost)}</span><i id="strike"></i></div>

        <div id="final">
          <div id="fm">
            ${mrow(1, c.r1, "pbs", c.p1)}
            ${mrow(2, c.r2f, "pn", c.p2)}
            <i class="dots"></i>
            ${mrow(5, c.r5f, "pgs", c.p5)}
            <div class="fcap">${tx(c.capF)}</div>
          </div>
          <div id="fb">
            <div class="segL" id="fbL">${tx(c.seg)}</div>
            <div class="brow" id="fbR"><span><bdi dir="ltr">${esc(c.b0)}</bdi></span><div class="btr"><i id="fbF"></i></div><span>${tx(c.b30)}</span></div>
            <i class="leader" id="fbLd"></i>
            <div class="rchips" id="fbC" style="opacity:1"><span id="rc1">${tx(c.c1)}</span><span id="rc2">${tx(c.c2)}</span><span id="rc3">${tx(c.c3)}</span></div>
            <div class="fline" id="fbT">${tx(c.line)}</div>
          </div>
          <div class="ask" id="fq"><b>${tx(c.askLabel)}</b><div class="aqs">
            <div class="aq"><i>${TICK}</i><span>${tx(c.a1)}</span></div>
            <div class="aq"><i>${TICK}</i><span>${tx(c.a2)}</span></div>
            <div class="aq"><i>${TICK}</i><span>${tx(c.a3)}</span></div>
          </div></div>
          <div class="meta" id="fmeta">
            <span class="chip">${tx(c.course)}</span>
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
      const pop = (sel, t) => tl.fromTo(sel, { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)" }, t);
      const shake = (sel, t) => tl.fromTo(sel, { x: 0 }, { x: 9, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook is on screen at frame 0; the bar fills to 2 of 30 minutes and is stopped
      tl.fromTo(".w1b", { y: 14 }, { y: 0, duration: 0.3, ease: inn, stagger: 0.04 }, 0.02);
      tl.fromTo("#bigF", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "none" }, 1.2);
      tl.fromTo("#bigM", { opacity: 0, y: -120 }, { opacity: 1, y: 0, duration: 0.22, ease: "power3.in" }, 1.9);
      shake("#big", 2.12);
      tl.fromTo("#bl2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 2.0);
      hide("#name", 4.18, 0.14);
      tl.to("#big", { opacity: 0, y: -380, scale: 0.6, duration: 0.26, ease: io }, 4.2);
      tl.to("#h1", { opacity: 0, duration: 0.22, ease: out }, 4.2);
      show("#slim", 4.3, { y: 30 }, 0.2);

      // 2 - rewind, then the question
      tl.to("#slF", { scaleX: 0, duration: 0.4, ease: io }, 4.5);
      tl.to("#slM", { opacity: 0, y: -40, duration: 0.4, ease: io }, 4.5);
      show("#timer", 4.6, { y: 16 }, 0.3);
      show("#cap2", 4.6, { y: 16 }, 0.3);
      show("#qcard", 4.85, { x: ${sg * -70}, y: 0 }, 0.4);
      tl.to("#ph0", { opacity: 1, duration: 0.3, ease: inn }, 5.0);
      tl.to("#ph1", { opacity: 1, duration: 0.3, ease: inn }, 5.6);
      tl.to("#ph2", { opacity: 1, duration: 0.3, ease: inn }, 6.3);
      tl.to("#qcard", { opacity: 0, scale: 0.7, y: -120, duration: 0.24, ease: out }, 9.5);
      hide("#cap2", 9.5, 0.2);
      show("#qs", 9.7, { y: 20 }, 0.1);

      // 3 - he opens with the technology; the bar fills in one motion while the timer counts
      show("#sub3", 10.3, { y: 14 }, 0.3);
      tl.fromTo("#tch1", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 10.6);
      tl.fromTo("#tch2", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 11.4);
      tl.to("#slF", { scaleX: 1, duration: 2.4, ease: "none" }, 10.4);
      const tm = { v: 0 }, tmT = document.getElementById("tmT");
      tl.fromTo(tm, { v: 0 }, { v: 120, duration: 2.4, ease: "none", onUpdate: () => { const s = Math.round(tm.v); tmT.textContent = "0" + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + " / 30:00"; } }, 10.4);
      show("#void", 12, { y: 0 }, 0.5);

      // 4 - she stops him: three things he has not said
      hide(["#sub3", "#qs", "#void"], 13.54, 0.22);
      tl.to(".tch", { opacity: 0, scale: 0.6, duration: 0.24, ease: out }, 13.8);
      tl.fromTo("#slM", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.18, ease: "power3.in", immediateRender: false }, 13.8);
      shake("#slim", 13.98);
      tl.to("#timer", { color: "#ff6b5e", borderColor: "#ff6b5e", duration: 0.2 }, 13.9);
      tl.fromTo(".tcm", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.08 }, 14.1);
      show("#sayC", 14.8, { x: ${sg * -70}, y: 0 }, 0.4);
      [15.4, 16.7, 18].forEach((t, i) => {
        tl.fromTo("#sl-" + (i + 1), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, t);
        tl.fromTo("#u" + (i + 1), { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn }, t + 0.25);
      });
      ${c.note ? `show("#note", 18.8, { y: 10 }, 0.3);` : ""}
      hide(["#say", "#slim", "#timer"], 20.5, 0.24);

      // 5 - the scorecard: eight rows, and no row for architecture
      show("#sc", 20.8, { y: 60 }, 0.4);
      tl.fromTo(".sr", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.08 }, 20.9);
      tl.set("#h5", { opacity: 1 }, 21.1);
      tl.fromTo(".wa", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 21.1);
      show("#cap5", 21.4, { y: 12 }, 0.3);
      tl.to("#tcm1", { x: ${sg * 60}, opacity: 0, scale: 0.8, duration: 0.25, ease: out }, 22.0);
      tl.to("#tcm2", { x: ${sg * -60}, opacity: 0, scale: 0.8, duration: 0.25, ease: out }, 22.0);
      tl.fromTo("#ghost", { opacity: 0, scale: 0.7, y: 668 }, { opacity: 1, scale: 1, y: 668, duration: 0.25, ease: "back.out(2)" }, 22.1);
      tl.to("#ghost", { y: 0, duration: 0.35, ease: io }, 22.4);
      tl.to("#ghost", { y: 504, duration: 0.72, ease: "sine.inOut" }, 22.82);
      tl.fromTo("#strike", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: inn }, 23.6);
      tl.to("#ghost", { color: "#7f8590", duration: 0.25 }, 23.6);
      tl.fromTo(".wb", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 23.6);
      hide("#ghost", 25.8, 0.26);
      tl.to("#h5", { opacity: 0, duration: 0.22, ease: out }, 26.06);

      // 6 - the proof: the first two rows
      tl.to("#sc", { width: 936, duration: 0.4, ease: io }, 26.3);
      tl.to(".lo", { opacity: 0.45, duration: 0.3 }, 26.3);
      tl.to(["#sr1", "#sr2"], { borderColor: "#6a707b", backgroundColor: "#262b33", duration: 0.3 }, 26.4);
      hide("#sl1", 26.95, 0.1);
      pop("#pl1", 27);
      shake("#sr1", 27.22);
      show("#ps1", 27.3, { y: 8 }, 0.25);
      hide("#sl2", 28.55, 0.1);
      pop("#pl2", 28.6);
      shake("#sr2", 28.82);
      tl.fromTo("#brk", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn }, 29.4);

      // 7 - the sting: his Strong row sat fifth
      tl.to(".lo", { opacity: 1, duration: 0.25 }, 31.3);
      ["#pl3", "#pl4", "#pl6", "#pl7", "#pl8"].forEach((s, i) => tl.fromTo(s, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 31.6 + i * 0.2));
      hide("#gb5", 32.8, 0.12);
      tl.fromTo("#nm5", { opacity: 0, x: ${sg * -14} }, { opacity: 1, x: 0, duration: 0.25, ease: inn }, 32.8);
      pop("#pl5", 32.88);
      tl.to("#sr5", { borderColor: "#6cc4a0", backgroundColor: "#1f2a26", boxShadow: "0 0 26px rgba(108,196,160,0.45)", duration: 0.3 }, 32.9);
      tl.to("#bd5", { scale: 1.2, backgroundColor: "#6cc4a0", color: "#131519", duration: 0.25, ease: "back.out(2)" }, 32.9);
      tl.to("#sc", { opacity: 0, scaleY: 0.5, duration: 0.26, ease: out }, 37.5);
      hide("#cap5", 37.5, 0.22);

      // 8 - the final frame: built by ${BUILT} s, then still
      show("#fm", 38.3, { y: -30 }, 0.4);
      tl.set("#fb", { opacity: 1 }, 39.4);
      show(["#fbR", "#fbL"], 39.4, { y: 14 }, 0.3);
      tl.fromTo("#fbF", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn }, 39.5);
      tl.fromTo("#fbLd", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: inn }, 39.7);
      ["#rc1", "#rc2", "#rc3"].forEach((s, i) => tl.fromTo(s, { opacity: 0, y: -22 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, 39.8 + i * 0.4));
      show("#fbT", 40.9, { y: 12 }, 0.25);
      show("#fq", 41.2, { y: 14 }, 0.3);
      show("#fmeta", 41.55, { y: 10 }, 0.22);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`.replace(/<span class="ph">/g, (() => { let i = 0; return () => `<span class="ph" id="ph${i++}">`; })());
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang];
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const cues = [
    [0.1, 4.2, `${c.name}\n${c.h1a} ${c.h1b}\n${c.b0} · ${c.b2} · ${c.b30}`],
    [4.6, 9.5, `${c.cap2}\n${c.q.join(" ")}`],
    [9.85, 13.7, `${c.h3}\n${c.sub3}\n${c.chip1} · ${c.chip2}`],
    [14.05, 20.5, `${c.h4}\n${c.lead} ${c.l1} ${c.l2} ${c.l3}${c.note ? `\n${c.note}` : ""}`],
    [21.1, 23.5, `${c.h5a}\n${c.scTitle}: 1 ${c.r1} · 2 ${c.r2}`],
    [23.6, 26.0, `${c.h5a} ${c.h5b}\n${c.cap5}`],
    [26.35, 31.2, `${c.h6}\n1 ${c.r1}: ${c.p1}${lang === "ar" ? "،" : ","} ${c.p1sub}\n2 ${c.r2} — ${c.p2}`],
    [31.35, 34.2, `${c.h7a}\n5 ${c.r5}: ${c.p5}`],
    [34.35, 37.7, plain(c.h7b)],
    [38.05, 39.8, `${plain(c.h8)}\n1 ${c.r1}: ${c.p1} · 2 ${c.r2f} — ${c.p2} · 5 ${c.r5f}: ${c.p5}`],
    [39.8, BUILT, `${plain(c.h8)}\n${c.seg}: ${c.c1} · ${c.c2} · ${c.c3}\n${c.line}`],
    [BUILT, D - 0.2, `${plain(c.h8)}\n${c.askLabel} ${c.a1} ${c.a2} ${c.a3}`],
  ];
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run
  // sits in a left-to-right isolate (U+2066 ... U+2069), so digits and glosses read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the hook over the 30-minute bar, stopped at minute 2 with 28 minutes empty.
export const coverAt = 3.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.5, 9.8, 13.8, 20.8, 26.3, 31.3, 34.3, 37.8, 41.8, 48.8];
