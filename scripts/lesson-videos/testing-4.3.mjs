// Lesson video: Software Testing 4.3, "The backup was empty".
// Copy and the error line live in videos/lessons/testing-4.3.json.
import { W, H, esc, rgb, isoNum } from "./kit.mjs";

const D = 49.6;
// Headline beats: [key, start, end]. The final frame's rule (h10) fades up whole and is built by hand.
const HEADS = [
  ["h2", 3.4, 8.4], ["h3", 9.4, 13.2], ["h4", 13.2, 17], ["h5", 17, 19.4], ["h6", 19.4, 25.4],
  ["h7", 25.4, 30.4], ["h8", 30.4, 36], ["h9", 36, 40],
];
const TICK = "✓", CROSS = "✗";

// Arabic: every Latin or numeric run ("0 / 500", "restore drill") is one left-to-right isolate; punctuation stays outside.
const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.% \/_-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
// Whole words only (never letters). Numbers take the accent colour; an English gloss "(commits)" is set small;
// `last` gives the final word its own class.
const wds = (s, cls = "w", last = "") => {
  const t = String(s).split(/\s+/).filter(Boolean);
  return t.map((w, i) => {
    const num = /\d/.test(w), gl = /^\([A-Za-z]/.test(w);
    const body = gl ? `(<bdi dir="ltr">${esc(w.replace(/^\(|\)$/g, ""))}</bdi>)` : num ? isoNum(esc(w)) : esc(w);
    return `<span class="${cls}${num ? " num" : ""}${gl ? " gl" : ""}${last && i === t.length - 1 ? " " + last : ""}">${body}</span>`;
  }).join(" ");
};

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1;
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${wds(c[k], "w", k === "h8" ? "em" : "")}</h2>`).join("\n        ");
  const bars = (cls) => `<div class="bars">${Array.from({ length: 10 }, () => `<i class="bar ${cls}"></i>`).join("")}</div>`;
  const tk = (cls = "") => `<i class="tk ${cls}">${TICK}</i>`;
  const tk3 = `<span dir="ltr">${tk()} ${tk()} ${tk()}</span>`;
  const term = v.error.split(" ").map((w) => `<span class="tw">${esc(w)}</span>`).join(" ");
  // the folded corner sits at the end side of every file shape
  const cut = rtl
    ? "polygon(var(--f) 0, 100% 0, 100% 100%, 0 100%, 0 var(--f))"
    : "polygon(0 0, calc(100% - var(--f)) 0, 100% var(--f), 100% 100%, 0 100%)";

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
      .gl { font-size: 0.72em; font-weight: 600; color: var(--muted); font-family: "Inter", sans-serif; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h4 { color: var(--bad); font-size: ${rtl ? 88 : 96}px; line-height: 1.2; }
      #h5 { top: 400px; text-align: center; font-size: ${rtl ? 76 : 84}px; }
      #h8 .em { color: var(--c); }
      #h10 { text-align: center; font-size: ${rtl ? 56 : 60}px; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* file shape: rounded rectangle with a folded corner at the end side */
      .file { position: relative; border: 4px solid var(--fc); border-radius: 14px; background: #15171c; --f: 44px; --fc: #4a505b; clip-path: ${cut}; }
      .file::after { content: ""; position: absolute; top: -4px; ${E}: -4px; width: var(--f); height: var(--f); background: linear-gradient(to bottom ${S}, transparent 50%, var(--fc) 50%); }
      .abs.file { position: absolute; }
      .ft { font-size: ${rtl ? 34 : 34}px; font-weight: 800; white-space: nowrap; }
      .ln { display: block; height: 10px; border-radius: 5px; background: #333842; margin-top: 22px; }
      .bars { position: absolute; left: 22px; right: 22px; bottom: 18px; display: flex; flex-direction: column-reverse; gap: 5px; }
      .bar { display: block; height: 9px; border-radius: 4px; background: var(--warn); opacity: 0; }
      /* scoreboard chips, opposite the tag */
      #chips { position: absolute; ${E}: 72px; top: 58px; display: flex; gap: 12px; }
      .sc .tk { color: inherit; }
      .sc { padding: 10px 20px; border-radius: 14px; font-size: 30px; font-weight: 800; opacity: 0; white-space: nowrap; font-family: ${font}; }
      .sc.g { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      .sc.b { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); }
      /* 1 - the status tile and the hook */
      #bank { position: absolute; left: 72px; right: 72px; top: 352px; text-align: center; font-size: ${rtl ? 40 : 38}px; font-weight: 600; color: var(--muted); }
      #tile { position: absolute; left: 72px; right: 72px; top: 424px; height: 170px; padding: 0 44px; border-radius: 26px; background: #1f2a24; border: 5px solid var(--good); display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 52 : 54}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; white-space: nowrap; }
      #tile .tk { font-size: 92px; opacity: 0; }
      #hook { position: absolute; left: 60px; right: 60px; top: 690px; text-align: center; font-size: ${rtl ? 112 : 128}px; line-height: ${rtl ? 1.35 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      .hw { display: inline-block; opacity: 0; }
      .hw.red { color: var(--bad); }
      /* 2 - three green checks */
      #strip { ${S}: 72px; top: 300px; padding: 8px 20px; border-radius: 12px; border: 2px solid var(--line); background: var(--panel); font-size: 30px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #strip .tk { color: var(--muted); }
      #bcard { left: 72px; right: 72px; top: 390px; height: 796px; padding: 36px 40px; --f: 76px; transform-origin: ${rtl ? "0" : "100%"} 0; }
      #bcard .ft { font-size: ${rtl ? 50 : 50}px; margin-bottom: 30px; }
      .crow { height: 176px; margin-top: 26px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; justify-content: space-between; padding: 0 34px; font-size: ${rtl ? 42 : 46}px; font-weight: 600; opacity: 0; }
      .crow .tk { font-size: 84px; opacity: 0; }
      .crow .lab { display: flex; align-items: center; gap: 18px; white-space: nowrap; }
      .pill { padding: 6px 22px 8px; border-radius: 12px; background: #0e1014; border: 2px solid var(--line); font-size: 44px; color: var(--good); }
      /* 3-4 - the source, the question, the reveal */
      #src { left: 72px; right: 72px; top: 386px; height: 210px; padding: 0 40px; border-radius: 24px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; align-items: center; justify-content: space-between; }
      #src .lb { font-size: ${rtl ? 42 : 44}px; font-weight: 600; color: var(--c); }
      #src .big { display: flex; align-items: baseline; gap: 18px; font-size: ${rtl ? 50 : 52}px; font-weight: 600; }
      #src .big b { font-family: "Inter", sans-serif; font-size: 150px; line-height: 1; font-weight: 800; }
      #drill { left: 72px; right: 72px; top: 632px; height: 580px; border-radius: 26px; border: 4px solid #4a505b; background: #15171c; }
      #drill .dt { position: absolute; left: 36px; right: 36px; top: 24px; line-height: 1.3; font-size: ${rtl ? 42 : 44}px; font-weight: 800; }
      #count { position: absolute; left: 0; right: 0; top: 112px; text-align: center; font-family: "Inter", sans-serif; font-size: 200px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; direction: ltr; white-space: nowrap; }
      #qm { display: inline-block; color: var(--c); min-width: 120px; ${rtl ? `font-family: "Plex Arabic", sans-serif; font-weight: 600;` : ""} }
      #termCap { position: absolute; left: 36px; right: 36px; top: 318px; font-size: ${rtl ? 34 : 34}px; font-weight: 600; color: var(--muted); opacity: 0; }
      #term { position: absolute; left: 30px; right: 30px; top: 378px; height: 170px; border-radius: 16px; background: #0e1014; border: 2px solid var(--line); padding: 20px 28px; text-align: left; opacity: 0; transform-origin: 50% 0; }
      #term .dots { display: flex; gap: 10px; margin-bottom: 18px; }
      #term .dots i { width: 16px; height: 16px; border-radius: 50%; background: #3a3f49; display: block; }
      #term .line { font-size: 46px; color: var(--bad); white-space: nowrap; }
      .tw { display: inline-block; opacity: 0; }
      /* 5-7 - two files, and the copy that took one of them */
      #live { position: absolute; left: 72px; right: 72px; top: 430px; transform-origin: 50% 0; }
      #glabel { display: flex; align-items: center; justify-content: center; gap: 14px; height: 50px; font-size: ${rtl ? 34 : 34}px; font-weight: 600; color: var(--muted); opacity: 0; }
      #gdot { width: 16px; height: 16px; border-radius: 50%; background: var(--good); display: block; }
      #brk { width: 780px; height: 22px; margin: 4px auto 10px; border: 3px solid #4a505b; border-bottom: 0; border-radius: 12px 12px 0 0; opacity: 0; }
      #files { display: flex; justify-content: center; gap: 100px; opacity: 0; }
      #files .file { width: 340px; height: 320px; padding: 18px 22px; }
      #files .ft, #files .ln, #sideCnt { opacity: 0; }
      #sideCnt { font-size: ${rtl ? 40 : 42}px; font-weight: 800; color: var(--warn); margin-top: 6px; white-space: nowrap; }
      #arrowDn { ${S}: 290px; top: 842px; width: 60px; height: 106px; display: flex; flex-direction: column; align-items: center; transform-origin: 50% 0; }
      #arrowDn .sh { display: block; width: 24px; flex: 1; background: var(--ink); }
      #arrowDn .hd { display: block; width: 0; height: 0; border-left: 30px solid transparent; border-right: 30px solid transparent; border-top: 38px solid var(--ink); border-bottom: 0; }
      #copied { ${S}: 366px; top: 866px; font-size: ${rtl ? 36 : 36}px; font-weight: 800; }
      #stub { ${E}: 317px; top: 842px; width: 0; height: 64px; border-left: 6px dashed var(--muted); transform-origin: 50% 0; }
      #leftLbl { ${E}: 80px; width: 480px; top: 862px; text-align: center; font-size: ${rtl ? 34 : 33}px; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #lane { left: 72px; right: 72px; top: 954px; height: 286px; border-radius: 22px; border: 3px dashed #4a505b; }
      #copy { position: absolute; ${S}: 75px; top: 16px; width: 340px; height: 248px; padding: 18px 22px; opacity: 0; }
      #verdict { position: absolute; ${E}: 40px; top: 20px; width: 430px; text-align: center; }
      #vTicks { font-size: 76px; line-height: 1.1; letter-spacing: 10px; opacity: 0; }
      #vCount { font-family: "Inter", sans-serif; font-size: 112px; line-height: 1.15; font-weight: 800; color: var(--bad); direction: ltr; white-space: nowrap; opacity: 0; }
      /* 8 - the sting */
      #copyBig { left: 310px; width: 460px; top: 616px; height: 250px; padding: 24px 30px; --f: 56px; }
      #copyBig .ft { font-size: ${rtl ? 42 : 42}px; }
      .vrow { left: 72px; right: 72px; height: 108px; border-radius: 18px; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; font-size: ${rtl ? 40 : 40}px; font-weight: 800; white-space: nowrap; }
      .vrow i { font-style: normal; font-family: "Inter", sans-serif; font-size: 64px; font-weight: 800; }
      #vr1 { top: 896px; border: 3px solid var(--good); background: rgba(108,196,160,0.1); color: var(--good); }
      #vr2 { top: 1018px; border: 3px solid var(--bad); background: rgba(255,107,94,0.1); color: var(--bad); }
      #vr2 i { display: inline-block; }
      #amber { left: 72px; right: 72px; top: 1150px; text-align: center; font-size: ${rtl ? 42 : 42}px; font-weight: 800; color: var(--warn); }
      /* 9 - the remedy, working */
      #arrowH { ${S}: 628px; top: 508px; width: 92px; display: flex; align-items: center; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .sh { display: block; height: 20px; flex: 1; background: var(--c); }
      .hd { display: block; width: 0; height: 0; border-top: 26px solid transparent; border-bottom: 26px solid transparent; border-${S}: 38px solid var(--c); }
      #copyNew { ${E}: 72px; top: 410px; width: 280px; height: 250px; padding: 40px 20px 16px; --fc: var(--c); --f: 36px; }
      #copyNew .ft { font-size: ${rtl ? 32 : 32}px; }
      #blocks { left: 72px; right: 72px; top: 740px; display: flex; align-items: center; gap: 0; opacity: 1; }
      .blk { position: relative; flex: 1; height: 420px; border-radius: 26px; border: 4px solid #4a505b; background: #15171c; padding: 40px 34px; display: flex; flex-direction: column; justify-content: space-between; opacity: 0; }
      .blk small { display: block; font-size: ${rtl ? 44 : 44}px; font-weight: 600; color: var(--muted); }
      .blk b { display: block; font-family: "Inter", sans-serif; font-size: 170px; line-height: 1; font-weight: 800; direction: ltr; text-align: center; letter-spacing: -0.03em; }
      #resTk { position: absolute; top: 22px; ${E}: 30px; font-size: 76px; opacity: 0; }
      #eq { width: 96px; text-align: center; font-family: "Inter", sans-serif; font-size: 110px; font-weight: 800; color: var(--good); opacity: 0; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 374 : 362}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 17 : 28}px; }
      #final > * { opacity: 0; }
      .pic { display: flex; align-items: stretch; align-self: stretch; }
      .fbox { flex: 1; padding: ${rtl ? "16px 24px 18px" : "24px 24px 26px"}; border-radius: 22px; background: #15171c; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 2px; }
      .fbox.g { border: 4px solid var(--good); } .fbox.b { border: 4px solid var(--bad); }
      .fbox span { font-size: ${rtl ? 38 : 38}px; font-weight: 800; white-space: nowrap; }
      .fbox.g .tks { font-size: 60px; line-height: 1.1; letter-spacing: 8px; }
      .fbox.b b { font-family: "Inter", sans-serif; font-size: 80px; line-height: 1.05; font-weight: 800; color: var(--bad); direction: ltr; white-space: nowrap; }
      .fbox.b span { color: var(--bad); } .fbox.b i { font-style: normal; font-family: "Inter", sans-serif; }
      .parrow { width: 190px; display: flex; flex-direction: column; justify-content: center; align-items: stretch; gap: 8px; padding: 0 12px; }
      .parrow span { text-align: center; font-size: ${rtl ? 32 : 31}px; font-weight: 600; color: var(--muted); }
      .parrow div { display: flex; align-items: center; }
      .parrow .sh { height: 12px; background: var(--ink); }
      .parrow .hd { border-top-width: 18px; border-bottom-width: 18px; border-${S}: 26px solid var(--ink); }
      .cause { display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); }
      .cause .mini { display: flex; gap: 6px; }
      .cause .file { width: 26px; height: 34px; border-width: 3px; border-radius: 5px; --f: 9px; }
      .cause .file::after { top: -3px; ${E}: -3px; }
      .cause .file.full { --fc: var(--warn); background: repeating-linear-gradient(to bottom, #15171c 0 4px, var(--warn) 4px 7px); }
      .rbox { align-self: stretch; padding: ${rtl ? "14px 26px 16px" : "22px 28px 28px"}; border-radius: 22px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.06); }
      .rbox h3 { font-size: ${rtl ? 33 : 34}px; line-height: 1.35; font-weight: 800; color: var(--c); margin-bottom: ${rtl ? 6 : 10}px; }
      .rl { display: flex; align-items: flex-start; gap: 16px; margin-top: ${rtl ? 6 : 14}px; font-size: ${rtl ? 31 : 33}px; line-height: ${rtl ? 1.4 : 1.3}; font-weight: 600; opacity: 0; }
      .rl em { flex: none; width: 44px; height: 44px; border-radius: 50%; background: var(--c); color: #131519; font-style: normal; font-family: "Inter", sans-serif; font-size: 30px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "12px 24px" : "18px 24px"}; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 42 : 44}px; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 6 : 10}px; }
      .mrow { display: flex; align-items: center; gap: 20px; }
      .chip { padding: ${rtl ? "6px 22px" : "9px 22px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; }
      .free { font-size: ${rtl ? 30 : 30}px; color: var(--muted); white-space: nowrap; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: ${rtl ? "8px 22px" : "11px 22px"}; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div id="chips"><span class="sc g" id="chipA" dir="ltr">3 / 3 ${tk()}</span><span class="sc b" id="chipB" style="display:none">${esc(c.chipB)} <i class="tk" id="chipBx">${CROSS}</i></span></div>

        ${heads}
        <h2 class="head" id="h10">${L(c.h10)}</h2>

        <div id="bank">${esc(c.bank)}</div>
        <div id="tile"><span>${esc(c.tile)}</span>${tk()}</div>
        <div id="hook">${wds(c.hook, "hw", "red")}</div>

        <div class="abs" id="strip">${esc(c.tile)} ${tk()}</div>
        <div class="abs file" id="bcard">
          <div class="ft">${esc(c.cardTitle)}</div>
          <div class="crow" id="cr1"><span class="lab">${L(c.c1)}</span>${tk()}</div>
          <div class="crow" id="cr2"><span class="lab">${L(c.c2)}</span>${tk()}</div>
          <div class="crow" id="cr3"><span class="lab"><span>${L(c.c3)}</span><span class="pill mono">ok</span></span>${tk()}</div>
        </div>

        <div class="abs" id="src"><span class="lb">${esc(c.srcLabel)}</span><span class="big"><b dir="ltr">500</b><span>${esc(c.rows)}</span></span></div>
        <div class="abs" id="drill">
          <div class="dt">${L(c.drill)}</div>
          <div id="count"><span id="qm">${esc(c.qm)}</span> / 500</div>
          <div id="termCap">${esc(c.termCap)}</div>
          <div id="term" class="mono" dir="ltr"><div class="dots"><i></i><i></i><i></i></div><div class="line">${term}</div></div>
        </div>

        <div id="live">
          <div id="glabel"><i id="gdot"></i><span>${esc(c.group)}</span></div>
          <div id="brk"></div>
          <div id="files">
            <div class="file" id="fMain"><div class="ft">${esc(c.main)}</div><i class="ln" style="width:70%"></i><i class="ln" style="width:48%"></i></div>
            <div class="file" id="fSide"><div class="ft">${esc(c.side)}</div><div id="sideCnt"><bdi dir="ltr" id="sideN">0</bdi> ${esc(c.rows)}</div>${bars("sb")}</div>
          </div>
        </div>
        <div class="abs" id="arrowDn"><i class="sh"></i><i class="hd"></i></div>
        <div class="abs" id="copied">${esc(c.copied)}</div>
        <div class="abs" id="stub"></div>
        <div class="abs" id="leftLbl">${L(c.left)}</div>
        <div class="abs" id="lane">
          <div class="file" id="copy"><div class="ft">${esc(c.cardTitle)}</div><i class="ln" style="width:70%; opacity:1"></i><i class="ln" style="width:48%; opacity:1"></i></div>
          <div id="verdict"><div id="vTicks">${tk3}</div><div id="vCount">0 / 500</div></div>
        </div>

        <div class="abs file" id="copyBig"><div class="ft">${esc(c.cardTitle)}</div><i class="ln" style="width:70%"></i><i class="ln" style="width:48%"></i></div>
        <div class="abs vrow" id="vr1"><span>${L(c.v1)}</span><i>${TICK}</i></div>
        <div class="abs vrow" id="vr2"><span>${L(c.v2)}</span><i id="vr2x">${CROSS}</i></div>
        <div class="abs" id="amber">${esc(c.amber)}</div>

        <div class="abs" id="arrowH"><i class="sh"></i><i class="hd"></i></div>
        <div class="abs file" id="copyNew"><div class="ft">${esc(c.cardTitle)}</div>${bars("nb")}</div>
        <div class="abs" id="blocks">
          <div class="blk" id="bExp"><small>${esc(c.exp)}</small><b>500</b></div>
          <div id="eq">=</div>
          <div class="blk" id="bRes"><small>${esc(c.res)}</small><b id="resN">0</b>${tk('" id="resTk')}</div>
        </div>

        <div id="final">
          <div class="pic" id="f1">
            <div class="fbox g"><span>${L(c.fChecks)}</span><span class="tks">${tk3}</span></div>
            <div class="parrow"><span>${esc(c.fArrow)}</span><div><i class="sh"></i><i class="hd"></i></div></div>
            <div class="fbox b"><b>0 / 500</b><span>${esc(c.rows)} <i>${CROSS}</i></span></div>
          </div>
          <div class="cause" id="f2"><span class="mini"><i class="file"></i><i class="file full"></i></span><span>${esc(c.cause)}</span></div>
          <div class="rbox" id="f3">
            <h3>${esc(c.remedy)}</h3>
            <div class="rl" id="rl1"><em>1</em><span>${L(c.r1)}</span></div>
            <div class="rl" id="rl2"><em>2</em><span>${L(c.r2)}</span></div>
            <div class="rl" id="rl3"><em>3</em><span>${L(c.r3)}</span></div>
          </div>
          <div class="ask" id="f4">${esc(c.ask)}</div>
          <div class="meta" id="f5">
            <div class="mrow"><span class="chip">${L(c.course)}</span><span class="free">${esc(c.free)}</span></div>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", GREY = "#4a505b", C = "${v.color}";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, dur = 0.3) => tl.fromTo(sel, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: dur, ease: "back.out(3)" }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - "Nightly backup: success" is on screen from the first frame; the hook lands at 0.9 s
      pop("#tile .tk", 0.3);
      tl.fromTo(".hw", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.26, ease: inn, stagger: 0.1 }, 0.9);
      // 2 - yet every check was green
      tl.to("#hook", { opacity: 0, scale: 0.7, duration: 0.25, ease: out }, 3.12);
      tl.to(["#tile", "#bank"], { opacity: 0, y: -70, duration: 0.25, ease: out }, 3.12);
      show("#strip", 3.45, { y: 40 });
      show("#bcard", 3.6, { y: 40 });
      [4.1, 4.9, 5.7].forEach((t, i) => {
        show("#cr" + (i + 1), t, { x: ${-70 * dir} }, 0.35);
        pop("#cr" + (i + 1) + " .tk", t + 0.3);
      });
      show("#chipA", 7.2, { scale: 0.5 });
      tl.to("#bcard", { borderColor: GOOD, "--fc": GOOD, duration: 0.4 }, 7.2);
      // 3 - 500 rows in the source; how many came back?
      hide("#strip", 8.1);
      tl.to("#bcard", { opacity: 0, scale: 0.25, duration: 0.28, ease: out }, 8.1);
      show("#src", 8.5, { y: 60 }, 0.45);
      tl.set("#count", { y: 80 }, 0);
      show("#drill", 10.4, { y: 60 }, 0.45);
      tl.fromTo("#qm", { scale: 1 }, { scale: 1.3, duration: 0.17, yoyo: true, repeat: 3, ease: "sine.inOut" }, 10.9);
      // 4 - the reveal: none
      tl.to("#qm", { rotationX: 90, duration: 0.12, ease: "power1.in" }, 13.2);
      tl.set("#qm", { textContent: "0", color: BAD, fontFamily: "Inter, sans-serif", fontWeight: 800 }, 13.32);
      tl.to("#qm", { rotationX: 0, duration: 0.16, ease: "power1.out" }, 13.32);
      tl.to("#count", { color: BAD, duration: 0.2 }, 13.32);
      tl.to("#drill", { borderColor: BAD, duration: 0.2 }, 13.32);
      tl.fromTo("#drill", { x: 0 }, { x: 12, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 13.5);
      tl.to("#src", { opacity: 0.6, duration: 0.3 }, 13.4);
      tl.to("#count", { y: 0, duration: 0.3, ease: "power2.inOut" }, 13.95);
      tl.fromTo("#termCap", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 14.3);
      tl.fromTo("#term", { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 14.2);
      tl.fromTo(".tw", { opacity: 0 }, { opacity: 1, duration: 0.05, stagger: 0.16 }, 14.5);
      tl.set("#chipB", { display: "inline-block" }, 15.2);
      show("#chipB", 15.2, { scale: 0.5 });
      // 5 - so where were the 500 rows?
      hide(["#drill", "#src"], 16.7, 0.28);
      tl.set("#live", { scale: 1.2, y: 150 }, 0);
      show("#files", 18.2, { y: 30 }, 0.5);
      // 6 - the open database is two files; the recent commits wait in the side file
      show("#glabel", 19.6, { y: 10 }, 0.3);
      tl.fromTo("#brk", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.45, ease: inn }, 19.6);
      tl.fromTo("#gdot", { scale: 1 }, { scale: 1.7, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 20);
      tl.to("#files .ft", { opacity: 1, duration: 0.3 }, 19.9);
      tl.to("#files .ln", { opacity: 1, duration: 0.3 }, 20.3);
      tl.to("#fSide", { borderColor: C, "--fc": C, duration: 0.3 }, 20.3);
      tl.to("#sideCnt", { opacity: 1, duration: 0.2 }, 21.4);
      tl.fromTo(".sb", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.in", stagger: 0.06 }, 21.4);
      const sideN = document.getElementById("sideN"), sc = { v: 0 };
      tl.fromTo(sc, { v: 0 }, { v: 500, duration: 1.6, ease: "power1.out", onUpdate: () => { sideN.textContent = String(Math.round(sc.v)); } }, 21.4);
      tl.fromTo("#sideCnt", { scale: 1 }, { scale: 1.15, duration: 0.15, yoyo: true, repeat: 1 }, 23);
      // 7 - the copy took only the main file
      tl.to("#live", { scale: 1, y: 0, duration: 0.5, ease: "power2.inOut" }, 25.4);
      show("#lane", 25.8, { y: 30 });
      tl.fromTo("#arrowDn", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.4, ease: inn }, 26);
      show("#copied", 26.2, { y: 0 }, 0.3);
      tl.fromTo("#copy", { opacity: 0, y: -150 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 26.2);
      tl.fromTo("#stub", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: "none" }, 26.9);
      hide("#stub", 27.25, 0.2);
      tl.set("#fSide", { borderStyle: "dashed" }, 27.4);
      tl.to("#fSide", { borderColor: BAD, "--fc": BAD, duration: 0.25 }, 27.4);
      show("#leftLbl", 27.4, { y: -10 }, 0.3);
      // the three ticks of the "3 / 3" chip land in the lane, in place (nothing flies across the label)
      tl.fromTo("#chipA", { scale: 1 }, { scale: 1.2, duration: 0.15, yoyo: true, repeat: 1, immediateRender: false }, 27.85);
      tl.fromTo("#vTicks", { opacity: 0, y: -40, scale: 0.7 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: inn }, 27.85);
      tl.fromTo("#vCount", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 28.45);
      // 8 - the sting: integrity is not completeness
      hide(["#lane", "#arrowDn", "#copied", "#leftLbl"], 30.12);
      tl.to("#live", { opacity: 0.3, scale: 0.5, y: -50, duration: 0.4, ease: "power2.inOut" }, 30.4);
      show("#copyBig", 30.6, { scale: 0.7 }, 0.45);
      tl.to("#copyBig .ln", { opacity: 1, duration: 0.2 }, 30.6);
      show("#vr1", 31.6, { y: 30 });
      show("#vr2", 32.6, { y: 30 });
      tl.fromTo("#vr2x", { scale: 2.4 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 32.75);
      tl.to(["#vr1", "#vr2"], { opacity: 0.5, duration: 0.3 }, 33.8);
      show("#amber", 33.8, { y: 16 }, 0.4);
      // 9 - the remedy, shown working
      hide(["#copyBig", "#vr1", "#vr2", "#amber"], 35.72);
      tl.set("#leftLbl", { opacity: 0 }, 36);
      tl.set("#fSide", { borderStyle: "solid" }, 36);
      tl.to("#fSide", { borderColor: C, "--fc": C, duration: 0.3 }, 36);
      tl.to("#live", { opacity: 1, scale: 0.7, x: ${-195 * dir}, y: -40, duration: 0.4, ease: "power2.inOut" }, 36);
      tl.fromTo("#arrowH", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 36.25);
      show("#copyNew", 36.4, { x: ${-40 * dir}, y: 0 }, 0.3);
      tl.fromTo(".nb", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.in", stagger: 0.04 }, 36.55);
      show("#bExp", 36.9, { y: 30 }, 0.3);
      show("#bRes", 36.9, { y: 30 }, 0.3);
      const resN = document.getElementById("resN"), rc = { v: 0 };
      tl.fromTo(rc, { v: 0 }, { v: 500, duration: 0.8, ease: "power1.out", onUpdate: () => { resN.textContent = String(Math.round(rc.v)); } }, 37);
      tl.to("#resN", { color: GOOD, duration: 0.2 }, 37.8);
      tl.to("#bRes", { borderColor: GOOD, duration: 0.2 }, 37.8);
      pop("#eq", 38, 0.25);
      pop("#resTk", 38.1, 0.25);
      tl.set("#chipBx", { textContent: "${TICK}" }, 38.2);
      tl.to("#chipB", { borderColor: GOOD, color: GOOD, backgroundColor: "rgba(108,196,160,0.1)", duration: 0.2 }, 38.2);
      tl.fromTo("#chipB", { scale: 1 }, { scale: 1.2, duration: 0.15, yoyo: true, repeat: 1, immediateRender: false }, 38.2);
      // 10 - the final frame: the whole lesson, then still from 42.4 s
      hide(["#live", "#arrowH", "#copyNew", "#bExp", "#bRes", "#eq"], 39.7);
      tl.to(["#chipA", "#chipB"], { opacity: 0, y: 120, duration: 0.3, ease: out }, 40);
      show("#h10", 40.3, { y: 24 }, 0.4);
      show("#f1", 41, { y: 24 }, 0.3);
      show("#f2", 41.3, { y: 16 }, 0.3);
      show("#f3", 41.6, { y: 16 }, 0.25);
      show("#rl1", 41.7, { y: 10 }, 0.2);
      show("#rl2", 41.85, { y: 10 }, 0.2);
      show("#rl3", 42, { y: 10 }, 0.2);
      show(["#f4", "#f5"], 42.1, { y: 16 }, 0.3);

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
  const chk = `${c.cardTitle}: ${c.c1} ${TICK} · ${c.c2} ${TICK}`;
  const extra = {
    h4: (t) => `${t} 0 / 500\n${c.termCap}: ${v.error}`,
    h6: (t) => `${t}\n${c.main} · ${c.side}: 500 ${c.rows}`,
    h7: (t) => `${t}\n${c.left}`,
    h9: (t) => `${t}\n${c.exp} 500 = ${c.res} 500 ${TICK}`,
  };
  const cues = [[0.1, 3.3, `${c.bank} · ${c.tile} ${TICK}\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h2") { // the third check joins the caption when its row lands on screen (5.7 s)
      cues.push([a + 0.05, 5.6, `${c[k]}\n${chk}`]);
      cues.push([5.7, b - 0.1, `${chk} · ${c.c3} ok ${TICK}`]);
      continue;
    }
    if (k === "h3") { // the source card (from 8.5 s) and the question share one cue
      cues.push([8.5, b - 0.1, `${c.srcLabel} · 500 ${c.rows}\n${c[k]}\n${c.drill}: ${c.qm} / 500`]);
      continue;
    }
    if (k === "h8") {
      cues.push([a + 0.05, 33.7, `${c[k]}\n${c.v1} ${TICK}\n${c.v2} ${CROSS}`]);
      cues.push([33.8, b - 0.1, c.amber]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // the still final frame, in three readable cues
  cues.push([40.3, 42.3, c.h10]);
  cues.push([42.4, 44.6, `${c.fChecks} ${TICK} ${TICK} ${TICK} ${lang === "ar" ? "←" : "→"} 0 / 500 ${c.rows} ${CROSS}\n${c.cause}`]);
  cues.push([44.7, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]);
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and each fraction
  // ("0 / 500") is a left-to-right isolate (U+2066 ... U+2069) so players do not reorder it.
  const rlm = (t) => lang === "ar" ? t.replace(/(\d+|؟) \/ \d+/g, "\u2066$&\u2069").split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the "Nightly backup: success" tile with the red hook under it.
export const coverAt = 2.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.4, 8.4, 13.2, 17, 19.4, 25.4, 30.4, 33.8, 36, 40, 42.6, 49.6];
