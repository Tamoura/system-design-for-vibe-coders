// Lesson video: Software Testing 5.2, "A quiet canary has proved nothing".
// Copy and the one code line live in videos/lessons/testing-5.2.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 49.4;
// Headline beats: [key, start, end]. Beat 3 has no headline (Maha's chat bubble takes the slot);
// "rule" is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 3.4, 8.4], ["h4", 14.6, 20.2], ["h5", 20.2, 25.8], ["h6", 25.8, 31], ["h7", 31, 36.0], ["h8", 36.0, 41], ["rule", 41.1, null],
];
const TICK = "✓", NB = " ";
// One shared scale for the two bars: 560 px per percentage point.
const PX = 560, STABLE_W = 0.1 * PX, FULL_W = 1.5 * PX; // 56 px and 840 px; 3 / 1,500 = 0.2% = 112 px
const SQ = 30, GAP = 6; // 200 squares, 20 x 10: one square = 200 requests

// Arabic: every Latin or numeric run (with its unit or operator) is one left-to-right isolate; punctuation stays outside.
const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.%×÷= \/_-]*[A-Za-z0-9%×])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => String(s).replace(/\[\[|\]\]/g, "");

export function composition(v, lang) {
  const rtl = lang === "ar";
  const c = v[lang];
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1;
  // Whole words only (never letters). [[...]] marks the emphasised run of a headline.
  // A figure is coloured; punctuation after it stays ink-coloured (in Arabic it would otherwise read as part of the number).
  const wds = (s, cls = "w") => s.split(" ").filter(Boolean).map((t) => {
    if (!/\d/.test(t)) return `<span class="${cls}">${L(t)}</span>`;
    const [, body, punct] = t.match(/^(.*?)([.,:;!?،؛؟]*)$/);
    return `<span class="${cls}"><span class="num">${L(body)}</span>${esc(punct)}</span>`;
  }).join(" ");
  const mark = (s) => s.replace(/\]\]([.,:;!?،؛؟]+)/g, "$1]]").split(/(\[\[.+?\]\])/).map((seg) => {
    const em = seg.startsWith("[["), t = em ? seg.slice(2, -2) : seg;
    const lead = /^ /.test(t) ? " " : "", trail = / $/.test(t) ? " " : "";
    return t.trim() ? lead + wds(t.trim(), em ? "w em" : "w") + trail : lead || trail;
  }).join("");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${mark(c[k])}</h2>`).join("\n        ");
  const squares = Array.from({ length: 200 }, () => `<i class="sq"></i>`).join("");
  const ghosts = Array.from({ length: 15 }, () => `<i></i>`).join("");
  const code = esc(v.code[0]).replace("1500", `<span class="n15">1500</span>`);
  const b2lab = (() => { const [a, b] = c.barCanary.split("1.5%"); return `${L(a)}<bdi dir="ltr" id="b2n">1.5%</bdi>${L(b || "")}`; })();
  const [picA, picArrow, picB] = c.picCap.split(/\s*([→←])\s*/);
  const picCap = `<span class="g">${L(picA)}</span> ${picArrow} ${L(picB).replace("1.5%", `<b class="wn">1.5%</b>`)}`;
  // "95%" never starts a line on its own: it stays with the word before it.
  const note = c.note.split(/(\S+ \d+%)/).map((t, i) => (i % 2 ? `<span class="nw">${L(t)}</span>` : L(t))).join("");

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #8a909b;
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
      #h5 .num, #h8 .num { color: var(--warn); }
      #rule { text-align: center; } #rule .em { color: var(--warn); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .g { color: var(--good); } .wn { color: var(--warn); }
      /* the small verdict pill, opposite the brand row: always the current state of the verdict */
      .pill { ${E}: 72px; top: 48px; padding: 7px 18px; border-radius: 999px; font-size: 30px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      #pillQ { border: 3px solid var(--good); color: var(--good); background: rgba(19,21,25,0.8); }
      /* the Promote button and the cursor ring: one of each, moved from beat to beat */
      #promote { position: absolute; ${E}: 72px; top: 0; width: 300px; height: 88px; border-radius: 999px; background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 44 : 42}px; font-weight: 800; }
      #cursor { position: absolute; ${E}: 72px; top: 0; width: 44px; height: 44px; border-radius: 50%; border: 5px solid var(--ink); background: rgba(236,233,227,0.14); box-shadow: 0 0 0 3px rgba(19,21,25,0.7); opacity: 0; }
      /* 1 - the canary tile and the hook */
      #tile { left: 72px; right: 72px; top: 320px; height: 540px; padding: 38px 48px; border-radius: 36px; border: 4px solid var(--good); background: #1f2a24; opacity: 1; }
      #tile .cap { font-size: ${rtl ? 38 : 38}px; font-weight: 600; color: var(--muted); margin-bottom: 14px; }
      .fig { font-size: ${rtl ? 96 : 100}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--good); white-space: nowrap; }
      #big2 { opacity: 0; transform-origin: ${rtl ? "100%" : "0"} 50%; } #big2 .tk { font-size: 0.7em; margin-inline-start: 14px; }
      #hook { left: 60px; right: 60px; top: 950px; text-align: center; font-size: ${rtl ? 76 : 80}px; line-height: 1.2; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; color: var(--warn); opacity: 1; white-space: nowrap; }
      /* 2 - the comparison card */
      #cmp { left: 72px; right: 72px; top: 420px; padding: 24px 36px 20px; border-radius: 30px; border: 3px solid var(--line); background: var(--panel); opacity: 1; }
      .crow { display: grid; grid-template-columns: 0.8fr 1.3fr 1.4fr; align-items: center; height: 150px; border-top: 2px solid var(--line); opacity: 0; }
      .crow.chead { height: 72px; border-top: none; font-size: ${rtl ? 34 : 34}px; font-weight: 800; color: var(--ink); }
      .crow .rl { font-size: ${rtl ? 40 : 40}px; font-weight: 600; color: var(--muted); }
      .crow b { font-family: "Inter", sans-serif; font-size: 62px; font-weight: 800; white-space: nowrap; direction: ltr; text-align: ${S}; display: flex; flex-direction: ${rtl ? "row-reverse" : "row"}; align-items: center; gap: 16px; }
      .crow b .tk { font-size: 52px; opacity: 0; }
      /* 3 - Maha's question; 200 squares and one square */
      #sender { ${S}: 72px; top: 186px; font-size: ${rtl ? 34 : 32}px; font-weight: 600; color: var(--muted); }
      #bubble { ${S}: 72px; top: 240px; max-width: 880px; padding: 30px 40px 34px; border-radius: 40px; border-start-start-radius: 8px; background: #1d2416; border: 4px solid var(--c); font-size: ${rtl ? 54 : 56}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; transform-origin: ${rtl ? "100%" : "0"} 0; }
      .slab { top: 498px; font-size: ${rtl ? 34 : 34}px; line-height: 1.25; font-weight: 600; white-space: nowrap; }
      #blkLab { ${S}: 72px; color: var(--ink); } #oneLab { ${E}: 72px; color: var(--good); }
      #block { ${S}: 72px; top: 556px; width: ${20 * SQ + 19 * GAP}px; display: grid; grid-template-columns: repeat(20, ${SQ}px); gap: ${GAP}px; opacity: 1; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .sq { width: ${SQ}px; height: ${SQ}px; border-radius: 5px; background: var(--grey); display: block; opacity: 0; }
      #one { ${E}: ${72 + 96}px; top: ${556 + 162}px; width: ${SQ}px; height: ${SQ}px; border-radius: 5px; background: var(--good); }
      #oneRing { ${E}: ${72 + 96 - 27}px; top: ${556 + 162 - 27}px; width: 84px; height: 84px; border-radius: 50%; border: 4px solid var(--good); }
      #leader { ${E}: ${72 + 96 + 14}px; top: 552px; width: 3px; height: 136px; background: var(--good); border-radius: 2px; transform-origin: 50% 0; }
      #key { left: 72px; right: 72px; top: 948px; display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 42 : 42}px; font-weight: 800; }
      #key i { width: ${SQ}px; height: ${SQ}px; border-radius: 5px; background: var(--grey); display: block; flex: none; }
      /* 4 - the rule of three */
      #ruleChip { left: 72px; right: 72px; top: 500px; display: flex; justify-content: center; }
      #ruleChip span { padding: 10px 24px; border-radius: 999px; border: 2px solid #5a606b; font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #fcard { left: 72px; right: 72px; top: 600px; height: 300px; border-radius: 30px; border: 3px solid var(--line); background: var(--panel); display: flex; align-items: center; justify-content: center; gap: 30px; font-size: 92px; color: var(--ink); white-space: nowrap; opacity: 1; visibility: hidden; }
      #fcard span { display: inline-block; opacity: 0; }
      #fq3 b { font-weight: 500; font-size: 112px; color: var(--warn); }
      /* 5 and 8 - the two bars on one scale; they wait, hidden, under beats 6 and 7 */
      #bars { position: absolute; inset: 0; transform-origin: ${rtl ? W - 72 : 72}px 0; }
      #cnt { ${S}: 72px; top: 436px; font-size: 64px; line-height: 1.2; color: var(--ink); white-space: nowrap; }
      #cntBar { left: 72px; right: 72px; top: 530px; height: 16px; border-radius: 8px; background: var(--line); overflow: hidden; }
      #cntFill { position: absolute; inset: 0; background: var(--good); border-radius: 8px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .blab { ${S}: 72px; font-size: ${rtl ? 37 : 36}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #b1lab { top: 600px; color: var(--ink); }
      #b1 { ${S}: 72px; top: 650px; width: ${STABLE_W}px; height: 72px; border-radius: 6px; background: var(--grey); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #dotLab { top: 778px; color: var(--good); font-size: ${rtl ? 35 : 34}px; }
      #b2 { ${S}: 72px; top: 836px; width: 0; height: 72px; border-radius: 6px; overflow: hidden; display: flex; outline: 4px dashed var(--warn); background: repeating-linear-gradient(135deg, rgba(242,184,75,0.6) 0 5px, rgba(242,184,75,0.1) 5px 16px); }
      #b2 i { flex: 0 0 ${STABLE_W}px; height: 100%; display: block; border-inline-end: 2px solid rgba(236,233,227,0.55); background: rgba(138,144,155,0.14); }
      #b2 i:nth-child(even) { background: transparent; }
      #dot { ${S}: 58px; top: ${836 + 22}px; width: 28px; height: 28px; border-radius: 50%; background: var(--good); border: 4px solid #131519; }
      #tip { position: absolute; ${S}: 72px; top: 928px; width: 0; height: 0; }
      #badge { position: absolute; left: 0; top: 0; padding: 4px 18px 6px; border-radius: 14px; border: 3px solid var(--warn); background: #131519; color: var(--warn); font-family: "Inter", sans-serif; font-size: 46px; line-height: 1.15; font-weight: 800; white-space: nowrap; direction: ltr; opacity: 0; }
      #b2lab { top: 934px; color: var(--warn); font-size: ${rtl ? 44 : 44}px; font-weight: 800; }
      .fchip { ${S}: 72px; top: 1130px; padding: 12px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); font-size: 34px; color: var(--ink); white-space: nowrap; }
      /* 6-7 - the check with a line missing, then the line put back */
      #check { left: 72px; right: 72px; top: 440px; padding: 24px; border-radius: 30px; border: 3px solid var(--line); background: #15171c; display: flex; flex-direction: column; gap: 16px; opacity: 1; visibility: hidden; }
      #slot1 { position: relative; height: 190px; border-radius: 18px; border: 4px dashed var(--warn); background: rgba(242,184,75,0.07); opacity: 0; }
      #slotQ { position: absolute; inset: 0; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 40 : 40}px; font-weight: 800; color: var(--warn); }
      #slotQ small { font-size: ${rtl ? 34 : 32}px; font-weight: 600; color: var(--muted); }
      #slotCode { position: absolute; inset: 0; padding: 10px 20px; opacity: 0; }
      #codeCap { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #codeLine { margin-top: 4px; padding: 8px 18px; border-radius: 10px; background: #0e1014; border-left: 8px solid var(--c); font-size: 34px; line-height: 1.45; color: #c9cdd4; white-space: nowrap; text-align: left; }
      #prog { margin-top: 12px; display: flex; align-items: center; gap: 20px; opacity: 0; }
      #progTrack { position: relative; flex: 1; height: 14px; border-radius: 7px; background: var(--line); overflow: hidden; }
      #progFill { position: absolute; inset: 0; background: var(--good); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #progN { font-size: 30px; line-height: 1.2; color: var(--ink); white-space: nowrap; }
      .crow2 { height: 104px; border-radius: 18px; border: 2px solid var(--line); background: var(--panel); padding: 0 28px; display: flex; align-items: center; justify-content: space-between; font-size: ${rtl ? 40 : 40}px; font-weight: 600; opacity: 0; }
      .crow2 .tk { font-size: 50px; }
      .big { ${S}: 72px; top: 946px; height: 96px; padding: 0 38px; border-radius: 999px; display: flex; align-items: center; font-size: ${rtl ? 46 : 46}px; font-weight: 800; color: #131519; white-space: nowrap; }
      #bigG { background: var(--good); } #bigW { background: var(--warn); }
      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 340 : 354}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 26 : 24}px; }
      #final > * { opacity: 0; }
      .pic { padding: ${rtl ? "20px 24px 22px" : "16px 24px 18px"}; border-radius: 22px; background: #15171c; border: 3px solid var(--line); display: flex; flex-direction: column; gap: 9px; }
      .pic .cap { font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .frow { display: flex; align-items: center; gap: 14px; font-size: 30px; line-height: 1.25; font-weight: 600; white-space: nowrap; }
      .fb1 { width: 40px; height: 40px; border-radius: 5px; background: var(--grey); display: block; flex: none; }
      .fb2 { position: relative; width: 600px; height: 40px; border-radius: 5px; display: flex; flex: none; margin-inline-start: 2px; outline: 3px dashed var(--warn); background: repeating-linear-gradient(135deg, rgba(242,184,75,0.6) 0 4px, rgba(242,184,75,0.1) 4px 13px); }
      .fb2 i { flex: 0 0 40px; height: 100%; display: block; border-inline-end: 2px solid rgba(236,233,227,0.5); }
      .fb2::before { content: ""; position: absolute; inset-inline-start: -11px; top: 9px; width: 22px; height: 22px; border-radius: 50%; background: var(--good); border: 3px solid #131519; }
      .fbadge { padding: 0 12px 2px; border-radius: 10px; border: 3px solid var(--warn); color: var(--warn); font-family: "Inter", sans-serif; font-size: 32px; line-height: 1.2; font-weight: 800; direction: ltr; margin-inline-start: 6px; }
      .flabs { display: flex; justify-content: space-between; width: 604px; font-size: 30px; line-height: 1.25; font-weight: 600; white-space: nowrap; }
      .nw { white-space: nowrap; }
      .pic .note { font-size: 30px; line-height: 1.3; color: var(--muted); text-wrap: balance; }
      .panel { padding: 14px 24px 18px; border-radius: 22px; background: rgba(var(--c-rgb), 0.06); border: 2px solid var(--line); border-inline-start: 10px solid var(--c); display: flex; flex-direction: column; gap: 10px; }
      .panel .lead { font-size: ${rtl ? 35 : 35}px; font-weight: 800; line-height: 1.25; }
      .rchips { display: flex; flex-wrap: wrap; gap: 12px; }
      .rchips span { padding: 6px 18px; border-radius: 999px; border: 2px solid #5a606b; color: var(--ink); font-size: 30px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .rchips span.wt { border: 3px solid var(--warn); color: var(--warn); background: rgba(242,184,75,0.12); font-weight: 800; }
      .ask { text-align: center; padding: 12px 24px 14px; border-radius: 18px; background: var(--c); color: #131519; font-size: ${rtl ? 50 : 44}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; text-wrap: balance; }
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
        <div class="abs pill" id="pillQ">${esc(c.pillAsk)}</div>

        ${heads}

        <div class="abs" id="tile">
          <div class="cap">${L(c.tileCap)}</div>
          <div class="fig" id="big1">${L(c.big1)}</div>
          <div class="fig" id="big2">${L(c.big2)}<i class="tk">${TICK}</i></div>
        </div>
        <div class="abs" id="hook">${wds(c.hook, "w hw")}</div>

        <div class="abs" id="cmp">
          <div class="crow chead" id="cr0"><span></span><span>${esc(c.colStable)}</span><span class="g">${esc(c.colCanary)}</span></div>
          <div class="crow" id="cr1"><span class="rl">${L(c.rowErr)}</span><b>0.10%</b><b class="g">0<i class="tk ctk">${TICK}</i></b></div>
          <div class="crow" id="cr2"><span class="rl">${L(c.rowP95)}</span><b>310${NB}ms</b><b class="g">300${NB}ms<i class="tk ctk">${TICK}</i></b></div>
        </div>

        <div class="abs" id="sender">${esc(c.sender)}</div>
        <div class="abs" id="bubble">${esc(c.bubble)}</div>
        <div class="abs slab" id="blkLab">${L(c.blockStable)}</div>
        <div class="abs" id="block">${squares}</div>
        <div class="abs slab" id="oneLab">${L(c.blockCanary)}</div>
        <div class="abs" id="leader"></div>
        <div class="abs" id="oneRing"></div>
        <div class="abs" id="one"></div>
        <div class="abs" id="key"><i></i><span>${L(c.blockKey)}</span></div>

        <div class="abs" id="ruleChip"><span>${L(c.ruleChip)}</span></div>
        <div class="abs mono" id="fcard" dir="ltr"><span id="fq1">3 ÷</span><span id="fq2">200</span><span id="fq3">= <b>1.5%</b></span></div>

        <div id="bars">
          <div class="abs mono" id="cnt" dir="ltr">200 / 1,500</div>
          <div class="abs" id="cntBar"><i id="cntFill"></i></div>
          <div class="abs blab" id="b1lab">${L(c.barStable)}</div>
          <div class="abs" id="b1"></div>
          <div class="abs blab" id="dotLab">${L(c.seen)}</div>
          <div class="abs" id="b2">${ghosts}</div>
          <div class="abs" id="dot"></div>
          <div id="tip"><span id="badge">1×</span></div>
          <div class="abs blab" id="b2lab">${b2lab}</div>
        </div>
        <div class="abs mono fchip" id="fchip1" dir="ltr">3 ÷ 200 = 1.5%</div>
        <div class="abs mono fchip" id="fchip2" dir="ltr">3 ÷ 1,500 = 0.2%</div>

        <div class="abs" id="check">
          <div id="slot1">
            <div id="slotQ"><span>${esc(c.slotQ)}</span><small>${esc(c.notChecked)}</small></div>
            <div id="slotCode">
              <div id="codeCap">${esc(c.codeCap)}</div>
              <div class="mono" id="codeLine" dir="ltr">${code}</div>
              <div id="prog"><div id="progTrack"><i id="progFill"></i></div><span class="mono" id="progN" dir="ltr">200 / <span class="n15">1,500</span></span></div>
            </div>
          </div>
          <div class="crow2" id="row2"><span>${L(c.passErr)}</span><i class="tk">${TICK}</i></div>
          <div class="crow2" id="row3"><span>${L(c.passP95)}</span><i class="tk">${TICK}</i></div>
        </div>
        <div class="abs big" id="bigG">${esc(c.pillPromote)}</div>
        <div class="abs big" id="bigW">${esc(c.pillWait)}</div>

        <div id="promote">${esc(c.promote)}</div>
        <div id="cursor"></div>

        <div id="final">
          <div class="pic" id="f1">
            <div class="cap">${picCap}</div>
            <div class="frow"><i class="fb1"></i><span>${L(c.fStable)}</span></div>
            <div class="frow"><div class="fb2">${ghosts}</div><span class="fbadge">15×</span></div>
            <div class="flabs"><span class="g">${L(c.seen)}</span><span class="wn">${L(c.fCanary)}</span></div>
            <div class="note">${note}</div>
          </div>
          <div class="panel" id="f2">
            <div class="lead">${L(c.remedy)}</div>
            <div class="rchips"><span>${L(c.r1)}</span><span class="wt">${L(c.r2)}</span></div>
          </div>
          <div class="ask" id="f3">${L(c.ask)}</div>
          <div class="meta" id="f4">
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
      const GOOD = "#6cc4a0", WARN = "#f2b84b", GREY = "#4a505b", DIR = ${dir};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pulse = (t, n) => tl.fromTo("#promote", { boxShadow: "0 0 0 0px rgba(${rgb(v.color)}, 0.65)" }, { boxShadow: "0 0 0 26px rgba(${rgb(v.color)}, 0)", duration: 0.8, ease: "power1.out", repeat: n - 1, immediateRender: false }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // The button and the cursor ring move together; the ring hovers over the button's end corner.
      const BTN1 = { x: -DIR * 40, y: 746 }, RING = (b) => ({ x: b.x - DIR * 20, y: b.y + 60 });
      // Greyed out is drawn with colours, not opacity, so the label stays readable.
      const ON = { backgroundColor: "${v.color}", color: "#131519" }, OFF = { backgroundColor: "#2f333b", color: "#a9aeb7" };
      gsap.set("#promote", BTN1);
      gsap.set("#bars", { y: -110 });
      gsap.set("#badge", { xPercent: -50 });

      // The hatched bar: one function draws it from the two things that drive it (the growth in
      // beat 5, the request count in beat 8), so a seek to any frame gives the same picture.
      const grow = { w: 0 }, req = { r: 200 };
      const b2 = document.getElementById("b2"), tip = document.getElementById("tip"), badge = document.getElementById("badge");
      const b2n = document.getElementById("b2n"), cnt = document.getElementById("cnt"), cntFill = document.getElementById("cntFill");
      const draw = () => {
        const w = req.r > 200 ? ${3 * PX * 100} / req.r : grow.w;   // 3 / n, as a percentage, at ${PX} px per point
        b2.style.width = w + "px";
        tip.style.${S} = (72 + w) + "px";
        badge.textContent = Math.max(1, Math.min(15, Math.floor(w / ${STABLE_W} + 0.02))) + "×";
        b2n.textContent = (300 / req.r).toFixed(1) + "%";
        cnt.textContent = Math.round(req.r).toLocaleString("en-US") + " / 1,500";
        cntFill.style.transform = "scaleX(" + (req.r / 1500) + ")";
      };
      draw();

      // 1 - the tile is there from the first frame, Promote waiting; then the hook
      tl.fromTo("#big2", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 0.4);
      pulse(0, 2);
      tl.fromTo("#cursor", { opacity: 0, x: RING(BTN1).x - DIR * 260, y: RING(BTN1).y + 240 }, { opacity: 1, ...RING(BTN1), duration: 0.8, ease: "power2.out" }, 0.2);
      tl.fromTo(".hw", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 1.4);
      tl.fromTo("#tile", { x: 0 }, { x: 4, duration: 0.06, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 1.6);
      tl.to("#tile", { borderColor: GREY, backgroundColor: "#1b1e24", duration: 0.4 }, 1.6);
      tl.to(".fig", { opacity: 0.7, duration: 0.4 }, 1.65);
      // 2 - the good news, played straight
      hide("#hook", 3.05, 0.2);
      hide("#tile", 3.1, 0.25);
      const BTN2 = { x: 0, y: 884 };
      tl.to("#promote", { ...BTN2, duration: 0.45, ease: "power2.inOut" }, 3.15);
      tl.to("#cursor", { ...RING(BTN2), duration: 0.45, ease: "power2.inOut" }, 3.15);
      show("#cmp", 3.45, { y: 30 }, 0.35);
      tl.fromTo("#cr0", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 3.6);
      tl.fromTo("#cr1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 4.0);
      tl.fromTo("#cr2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 4.7);
      pulse(4.2, 5);
      tl.fromTo(".ctk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)", stagger: 0.12 }, 5.3);
      show("#pillQ", 5.8, { scale: 0.6 }, 0.35);
      // 3 - one question, one square
      const BTN3 = { x: 0, y: 1094 };
      tl.to("#cmp", { opacity: 0.25, duration: 0.2 }, 8.6);
      tl.to("#cmp", { opacity: 0, y: 260, duration: 0.3, ease: out }, 8.8);
      tl.to("#promote", { ...BTN3, duration: 0.5, ease: "power2.inOut" }, 8.6);
      tl.to("#cursor", { ...RING(BTN3), duration: 0.5, ease: "power2.inOut" }, 8.6);
      show("#sender", 8.6, { y: 10 }, 0.3);
      tl.fromTo("#bubble", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 8.65);
      show("#blkLab", 9.8, { y: 10 }, 0.3);
      tl.fromTo(".sq", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.15, ease: inn, stagger: 1.05 / 199 }, 9.85);
      show("#oneLab", 11.4, { y: 10 }, 0.3);
      tl.fromTo("#leader", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 11.5);
      tl.fromTo("#one", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 11.4);
      tl.fromTo("#oneRing", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: inn }, 11.6);
      show("#key", 12.0, { y: 14 }, 0.35);
      tl.to("#promote", { ...OFF, duration: 0.3 }, 12.2);
      tl.to("#cursor", { x: RING(BTN3).x - DIR * 150, y: RING(BTN3).y - 110, opacity: 0, duration: 0.5, ease: "power2.in" }, 12.2);
      tl.fromTo("#one", { scale: 1 }, { scale: 1.9, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 12.6);
      tl.fromTo("#oneRing", { scale: 1 }, { scale: 1.25, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 12.6);
      // 4 - the rule of three
      hide(["#sender", "#bubble"], 14.3, 0.22);
      hide(["#blkLab", "#oneLab", "#leader", "#oneRing", "#key", "#promote"], 14.38, 0.2);
      tl.to("#block", { x: -DIR * 320, scale: 0.6, opacity: 0, duration: 0.4, ease: out }, 14.6);
      tl.to("#one", { x: -DIR * ${(936 - SQ) / 2 - 96}, scale: 5, opacity: 0, duration: 0.45, ease: "power2.in" }, 14.6);
      tl.set("#fcard", { visibility: "visible" }, 14.9);
      tl.fromTo("#fcard", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, 14.9);
      show("#ruleChip", 15.2, { y: 14 }, 0.3);
      tl.fromTo("#fq1", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 15.2);
      tl.fromTo("#fq2", { opacity: 0, x: ${dir * 280}, y: -150, scale: 0.4 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.5, ease: "power2.out" }, 15.6);
      tl.fromTo("#fq3", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 16.2);
      // 5 - the proof, drawn: a measured bar, and a possible range fifteen times as long
      hide("#ruleChip", 19.9, 0.22);
      tl.to("#fcard", { scale: 0.3, x: ${-dir * 300}, y: 440, opacity: 0, duration: 0.3, ease: out }, 20.2);
      show("#fchip1", 20.45, { scale: 0.7 }, 0.3);
      show("#b1lab", 20.7, { y: 10 }, 0.3);
      tl.fromTo("#b1", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 20.7);
      tl.fromTo("#dot", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 21.3);
      show("#dotLab", 21.35, { y: 10 }, 0.3);
      tl.set(["#b2", "#badge"], { opacity: 1 }, 21.6);
      tl.fromTo(grow, { w: 0 }, { w: ${FULL_W}, duration: 2, ease: "power2.out", onUpdate: draw }, 21.6);
      tl.fromTo("#badge", { scale: 1 }, { scale: 1.35, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 23.6);
      show("#b2lab", 23.8, { y: 10 }, 0.3);
      // 6 - the sting: delete one line and the check says promote
      hide(["#b1lab", "#dotLab", "#b2lab", "#badge", "#fchip1"], 25.82, 0.2);
      tl.to("#bars", { y: 772, scale: 0.5, opacity: 0, duration: 0.5, ease: "power2.inOut" }, 25.9);
      tl.set("#check", { visibility: "visible" }, 26.1);
      tl.fromTo("#check", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 26.1);
      tl.fromTo("#slot1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 26.3);
      tl.fromTo("#row2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 26.9);
      tl.fromTo("#row3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 27.4);
      tl.to("#pillQ", { y: 30, scale: 1.25, opacity: 0, duration: 0.3, ease: "power2.in" }, 28.2);
      tl.fromTo("#bigG", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 28.4);
      const BTN6 = { x: 0, y: 950 };
      tl.set("#promote", BTN6, 28.5);
      tl.to("#promote", { opacity: 1, ...ON, duration: 0.3 }, 28.55);
      pulse(28.9, 2);
      tl.fromTo("#cursor", { opacity: 0, x: RING(BTN6).x - DIR * 150, y: RING(BTN6).y + 150 }, { opacity: 1, ...RING(BTN6), duration: 0.6, ease: "power2.out", immediateRender: false }, 28.7);
      tl.fromTo("#slot1", { backgroundColor: "rgba(242,184,75,0.07)" }, { backgroundColor: "rgba(242,184,75,0.4)", duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 29.2);
      // 7 - the remedy: the first line goes back, and the verdict flips
      hide("#slotQ", 31.2, 0.2);
      tl.fromTo("#slotCode", { opacity: 0, x: ${-dir * 300} }, { opacity: 1, x: 0, duration: 0.5, ease: inn }, 31.5);
      tl.to("#slot1", { borderStyle: "solid", borderColor: "#5a606b", backgroundColor: "rgba(27,30,36,1)", duration: 0.2 }, 31.95);
      tl.fromTo("#prog", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 32.1);
      tl.fromTo("#progFill", { scaleX: 0 }, { scaleX: ${(200 / 1500).toFixed(4)}, duration: 0.5, ease: inn }, 32.15);
      tl.to(".n15", { color: WARN, duration: 0.3 }, 32.4);
      tl.to(["#row2", "#row3"], { opacity: 0.35, duration: 0.3 }, 32.7);
      tl.to("#bigG", { scaleY: 0, duration: 0.2, ease: "power1.in" }, 32.7);
      tl.fromTo("#bigW", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.2, ease: "back.out(2)", immediateRender: false }, 32.9);
      tl.set("#bigG", { opacity: 0 }, 32.9);
      tl.to("#promote", { ...OFF, duration: 0.3 }, 33.1);
      tl.to("#cursor", { x: ${rtl ? 606 : -552}, y: 946 + 68, duration: 0.4, ease: "power2.inOut" }, 33.3);   // the end corner of the verdict pill
      // 8 - why 1,500: the same bars, as the count rolls from 200 to 1,500. No verdict pill here:
      // at 1,500 the function no longer returns wait, and the lesson does not say 1,500 proves safety.
      hide(["#check", "#bigW", "#promote", "#cursor"], 36.0, 0.2);
      tl.to("#bars", { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: "power2.inOut" }, 36.15);
      show(["#cnt", "#cntBar"], 36.35, { y: 10 }, 0.25);
      tl.to(["#b1lab", "#dotLab", "#b2lab", "#badge"], { opacity: 1, duration: 0.2 }, 36.4);
      hide("#badge", 36.65, 0.25);
      tl.fromTo(req, { r: 200 }, { r: 1500, duration: 1.4, ease: "power1.inOut", onUpdate: draw, immediateRender: false }, 36.6);
      show("#fchip2", 38.0, { scale: 0.8 }, 0.25);
      // 9 - the final frame: the whole lesson, then still
      hide(["#bars", "#fchip2"], 40.95, 0.12);
      ["#f1", "#f2", "#f3", "#f4"].forEach((s, i) => show(s, 41.3 + i * 0.4, { y: 24 }, 0.4));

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
    h2: (t) => `${t}\n${c.rowErr}: ${c.colStable} 0.10% · ${c.colCanary} 0 ${TICK}\n${c.rowP95}: ${c.colStable} 310 ms · ${c.colCanary} 300 ms ${TICK}`,
    h4: (t) => `${t}\n3 ÷ 200 = 1.5%\n${c.ruleChip}`,
    h5: (t) => `${t}\n${c.barStable}\n${c.seen} · ${c.barCanary} · 15×`,
    h6: (t) => `${t}\n${c.slotQ} ${c.notChecked} · ${c.passErr} ${TICK} · ${c.passP95} ${TICK}\n${c.pillPromote}`,
    h7: (t) => `${t}\n${v.code[0]}\n200 / 1,500 · ${c.pillWait}`,
    h8: (t) => `${t}\n3 ÷ 1,500 = 0.2%\n${c.barStable} · ${c.barCanary2}`,
  };
  const cues = [
    [0.1, 3.3, `${c.tileCap}: ${c.big1} ${c.big2}\n${c.hook}`],
  ];
  for (const [k, a, b] of HEADS) {
    if (k === "h4") cues.push([8.65, 14.5, `${c.sender}: ${c.bubble}\n${c.blockStable} | ${c.blockCanary}\n${c.blockKey}`]);
    if (k === "rule") {
      cues.push([a + 0.05, 44.5, `${c[k]}\n${c.picCap}\n${c.note}`]);
      cues.push([44.6, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, so a line starting "p95:" still lays out right to left.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the canary tile ("200 requests. 0 errors."), Promote waiting, and the amber hook under it.
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.4, 8.4, 14.6, 20.2, 25.8, 31, 36.0, 41, 44.6, 49.4];
