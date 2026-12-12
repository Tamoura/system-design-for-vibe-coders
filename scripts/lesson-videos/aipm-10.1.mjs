// Lesson video: AI Product Management 10.1, "Miss the bar? Narrow the scope. Never lower it quietly."
// Copy lives in videos/lessons/aipm-10.1.json.
import { W, H, esc, rgb, words } from "./kit.mjs";

const D = 49.1;
const BUILT = 42.3; // the final frame is complete here and still until D
// Headline beats: [key, start, end]. Beat 9 (the sting) has no headline: its two cards carry the
// sentences. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h1", 1.6, 5.4], ["h2", 6.4, 10.4], ["h3", 10.45, 14.7], ["h4", 14.75, 16.7], ["h5", 16.75, 20.5],
  ["h6", 20.55, 24.9], ["h7", 24.95, 30.7], ["h8", 30.75, 35.7], ["h10", 40.0, null],
];
const TICK = "✓", CROSS = "✗";

// The meter: a truncated scale, 80 to 100, so one point is 31px and the 3-point gap is 93px.
const MX = 72, MT = 470, MW = 300, MH = 620, PT = MH / 20;
const yOf = (v) => (100 - v) * PT;          // inside the track
const Y95 = yOf(95), Y92 = yOf(92), Y90 = yOf(90);
const EX = 400;                              // start edge of the end-side area (distance from the start side)
// Final frame: top of the picture band, and of the block under it (remedy, question, footer).
const POS = { en: { pb: 345, ft: 724, gap: 20 }, ar: { pb: 372, ft: 758, gap: 26 } };

// The 12 misses. Distances are from the start side (left in English, right in Arabic), so the
// whole picture mirrors. band: inside the empty part of the track; sc: the loose scatter.
const TS = 60;
const JX = [-8, 6, -3, 10, -6, 4, 7, -10, 2, -5, 9, -2], JY = [4, -8, 10, -2, 8, -6, -9, 6, -3, 10, -6, 3];
const ROT = [-9, 6, -4, 11, -7, 5, 8, -12, 3, -6, 10, -3];
const TILES = Array.from({ length: 12 }, (_, i) => ({
  band: [MX + 12 + (i % 4) * 72, MT + 20 + Math.floor(i / 4) * 74],
  sc: [EX + 30 + (i % 6) * 92 + JX[i], 764 + Math.floor(i / 6) * 118 + JY[i], ROT[i]],
}));
const NARROW = [3, 7, 10];                               // the three that stay outside the big column
const ORDER = [0, 1, 3, 2, 4, 5, 7, 6, 8, 10, 9, 11];    // reading order of the sort; the ninth wide tile lands last
const CW = { s: 408, top: 990, w: 440, h: 244 }, CN = { s: 862, top: 990, w: 138, h: 244 };
const LIFT = [160, -304];                                // the wide column leaves the frame: toward the end side, and up
const NSLOT = [[867, 1088, -7], [935, 1092, 6], [901, 1160, 5]];
const NFINAL = [[798, 1140, -5], [864, 1144, 4], [930, 1139, -3]];
{
  let w = 0, n = 0;
  for (const i of ORDER) {
    if (NARROW.includes(i)) { TILES[i].col = NSLOT[n]; TILES[i].fin = NFINAL[n]; TILES[i].wide = false; n++; }
    else { TILES[i].col = [CW.s + 46 + (w % 5) * 72, 1090 + Math.floor(w / 5) * 70, 0]; TILES[i].wide = true; w++; }
  }
}
const SORT0 = 21.05, SORTSTEP = 0.22;

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
const plain = (s) => s.replace(/\[\[|\]\]/g, "");
// Headline words; [[...]] marks the words that take the course colour.
const headWords = (s) => s.split(/(\[\[.*?\]\])/).filter((p) => p.trim()).map((p) =>
  p.startsWith("[[") ? words(p.slice(2, -2).trim(), "w acc") : words(p.trim(), "w")).join(" ");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", P = POS[lang];
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const sg = rtl ? -1 : 1;                                          // x transforms mirror in Arabic
  const O0 = rtl ? "100%" : "0";                                    // transform origin on the start side
  const T = (s) => (rtl ? ltrIso(s) : esc(s));
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${headWords(c[k])}</h2>`).join("\n        ");
  const tiles = TILES.map((_, i) => `<i class="mt" id="mt${i}"></i>`).join("");
  const zig = (() => { // the break mark at the base of the truncated scale
    const top = [], bot = [];
    for (let x = 0, k = 0; x <= MW; x += 15, k++) { const y = k % 2 ? 0 : 10; top.push(`${x}px ${y}px`); bot.unshift(`${x}px ${y + 8}px`); }
    return `polygon(${[...top, ...bot].join(", ")})`;
  })();
  const labelSwap = c.meterLabel1 !== c.meterLabel;
  // The meter caption breaks at its separator: the measure on one line, what it covers on the next.
  const lab = (s) => s.split(" · ").map((p) => `<span class="lb">${T(p)}</span>`).join("");
  const steps = c.steps.map((s, i) => `<div class="st"><span class="sn">${i + 1}</span><span>${T(s)}</span></div>`).join("");
  const minis = (n, cls) => Array.from({ length: n }, () => `<i class="${cls}"></i>`).join("");

  // Tile tweens, written out with absolute positions so every seek lands on the same picture.
  const sel = (i) => `"#mt${i}"`;
  let tj = "";
  TILES.forEach((t, i) => {
    tj += `      tl.fromTo(${sel(i)}, { opacity: 0, x: ${sg * t.band[0]}, y: ${t.band[1]}, rotation: 0, scale: 1 }, { opacity: 1, x: ${sg * t.band[0]}, y: ${t.band[1]}, duration: 0.12 }, 17.42);\n`;
    tj += `      tl.to(${sel(i)}, { x: ${sg * t.sc[0]}, y: ${t.sc[1]}, rotation: ${sg * t.sc[2]}, duration: 0.6, ease: io }, ${(17.56 + i * 0.03).toFixed(2)});\n`;
  });
  [0, 8, 5].forEach((i, k) => {
    const t = 18.3 + k * 0.6, [s, y] = TILES[i].sc;
    tj += k === 0
      ? `      tl.fromTo("#ring", { opacity: 0, scale: 1.6, x: ${sg * (s - 12)}, y: ${y - 12} }, { opacity: 1, scale: 1, x: ${sg * (s - 12)}, y: ${y - 12}, duration: 0.25, ease: inn }, ${t.toFixed(2)});\n`
      : `      tl.to("#ring", { x: ${sg * (s - 12)}, y: ${y - 12}, duration: 0.3, ease: io }, ${(t - 0.3).toFixed(2)});\n`;
    tj += `      tl.to(${sel(i)}, { scale: 1.3, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, ${(t + 0.05).toFixed(2)});\n`;
  });
  ORDER.forEach((i, k) => {
    const t = SORT0 + k * SORTSTEP, [s, y] = TILES[i].sc, [cs, cy, cr] = TILES[i].col;
    tj += `      tl.to("#ring", { x: ${sg * (s - 12)}, y: ${y - 12}, duration: 0.14, ease: io }, ${(t - 0.16).toFixed(2)});\n`;
    tj += `      tl.to(${sel(i)}, { x: ${sg * cs}, y: ${cy}, rotation: ${sg * cr}, duration: 0.3, ease: io }, ${t.toFixed(2)});\n`;
  });
  const wideSel = JSON.stringify(TILES.map((t, i) => (t.wide ? `#mt${i}` : null)).filter(Boolean));
  TILES.forEach((t, i) => {
    if (t.wide) tj += `      tl.to(${sel(i)}, { x: ${sg * (t.col[0] + LIFT[0])}, y: ${t.col[1] + LIFT[1]}, duration: 1.0, ease: io }, 25.7);\n`;
    else tj += `      tl.to(${sel(i)}, { x: ${sg * t.fin[0]}, y: ${t.fin[1]}, rotation: ${sg * t.fin[2]}, duration: 0.45, ease: io }, 26.7);\n`;
  });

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
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${O0} 50%; display: block; }
      .w { display: inline-block; opacity: 0; }
      .num { color: var(--c); }
      .acc { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 64}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1, #h1 .num { color: var(--bad); }
      #h1, #h2, #h4 { font-size: ${rtl ? 76 : 82}px; }
      #h10 { font-size: 58px; ${rtl ? "" : "text-wrap: wrap;"} }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      .mono { font-family: ${rtl ? font : `"JetBrains Mono", monospace`}; }

      /* the meter: on screen from frame 0 to the last frame */
      #barG { z-index: 3; }
      #meter, #barG { position: absolute; ${S}: ${MX}px; top: ${MT}px; width: ${MW}px; height: ${MH}px; transform-origin: ${O0} 0; }
      #track { position: absolute; inset: 0; border-radius: 30px; background: var(--panel); border: 4px solid #4a505b; overflow: hidden; }
      #fill { position: absolute; left: 0; right: 0; bottom: 0; height: ${MH - Y92}px; background: var(--c); }
      #brk { position: absolute; left: 0; top: ${MH - Y92 - 104}px; width: ${MW}px; height: 18px; background: var(--panel); clip-path: ${zig}; display: block; }
      #bandRed { position: absolute; left: 0; right: 0; top: 0; height: ${Y92}px; background: rgba(255,107,94,0.55); opacity: 0; display: block; }
      #strip { position: absolute; left: 0; right: 0; top: ${Y95}px; height: ${Y92 - Y95}px; background: var(--bad); opacity: 0; display: block; }
      #num { position: absolute; left: 0; right: 0; top: ${Y92 + 92}px; text-align: center; direction: ltr; font-family: "Inter", sans-serif; font-size: 112px; line-height: 1; font-weight: 800; letter-spacing: -0.04em; color: #131519; }
      .tick { position: absolute; ${S}: 18px; direction: ltr; font-family: "JetBrains Mono", monospace; font-size: 30px; line-height: 1; font-weight: 500; }
      #tk100 { top: 14px; color: var(--muted); transform-origin: ${O0} 0; }
      #tk80 { bottom: 14px; color: #131519; transform-origin: ${O0} 100%; }
      #barLine { position: absolute; ${S}: -10px; top: ${Y95 - 3}px; width: ${MW + 70}px; height: 6px; border-radius: 3px; background: var(--bad); box-shadow: 0 0 18px rgba(255,107,94,0.7); transform-origin: ${O0} 50%; display: block; }
      #ghost { position: absolute; ${S}: -10px; top: ${Y95 - 3}px; width: ${MW + 70}px; height: 0; border-top: 6px dashed var(--bad); opacity: 0; display: block; }
      #pin { position: absolute; ${S}: ${MW + 22}px; top: ${Y95 - 13}px; width: 26px; height: 26px; border-radius: 50%; background: var(--ink); border: 5px solid var(--bad); opacity: 0; display: block; }
      #barPill { ${S}: ${MX + MW + 64}px; top: ${MT + Y95 - 27}px; padding: ${rtl ? "0 18px 6px" : "5px 18px"}; border-radius: 999px; border: 2px solid var(--bad); background: #24161a; color: var(--ink); font-size: 30px; line-height: 1.35; font-weight: 600; white-space: nowrap; z-index: 3; }
      #unch { display: none; opacity: 0; }
      #mLab { ${S}: ${MX}px; top: ${MT + MH + 14}px; width: ${MW}px; display: grid; text-align: center; text-wrap: balance; font-size: 30px; line-height: ${rtl ? 1.45 : 1.3}; font-weight: 600; color: var(--muted); }
      #mLab > span { grid-area: 1 / 1; }
      #mLab .lb { display: block; }
      #mLabB { opacity: 0; }
      #ghostL { ${S}: ${MX + MW + 68}px; top: ${MT + Y90 - 20}px; direction: ltr; font-family: "JetBrains Mono", monospace; font-size: 30px; line-height: 40px; font-weight: 500; color: var(--bad); }
      #br { ${S}: ${MX + MW + 8}px; top: ${MT + Y95 + 5}px; width: 14px; height: ${Y92 - Y95 - 9}px; border: 4px solid var(--bad); border-${S}: 0; border-radius: ${rtl ? "8px 0 0 8px" : "0 8px 8px 0"}; transform-origin: 50% 0; }
      #brL { ${S}: ${MX + MW + 32}px; top: ${MT + Y95 + 30}px; font-size: 34px; line-height: 1.3; font-weight: 800; color: var(--bad); white-space: nowrap; }

      /* 1 - Faisal's message */
      #qcard { position: absolute; ${S}: ${EX}px; width: 608px; top: 760px; padding: ${rtl ? "24px 32px 34px" : "28px 32px 34px"}; border-radius: 28px ${rtl ? "28px 28px 6px" : "28px 6px 28px"}; background: var(--panel); border: 4px solid #4a505b; }
      #qname { display: inline-block; padding: ${rtl ? "0 18px 6px" : "3px 18px"}; border-radius: 999px; background: #131519; border: 2px solid #3a3f49; font-size: ${rtl ? 32 : 30}px; line-height: 1.35; font-weight: 600; color: var(--muted); }
      #quote { margin-top: 16px; font-size: ${rtl ? 70 : 78}px; line-height: ${rtl ? 1.45 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      /* 2 and 3 - two tempting ways out, then the broken link */
      .tile { ${S}: ${EX}px; width: 608px; height: 130px; padding: ${rtl ? "0 30px 8px" : "0 30px"}; display: flex; align-items: center; justify-content: space-between; gap: 16px; border-radius: 24px; background: var(--panel); border: 4px solid #4a505b; font-size: ${rtl ? 42 : 40}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      #t1 { top: 830px; } #t2 { top: 980px; }
      .tx { font-size: 76px; line-height: 1; color: var(--bad); opacity: 0; }
      #chain { ${S}: ${EX}px; top: 1132px; width: 608px; display: flex; align-items: center; }
      .cp { padding: ${rtl ? "2px 26px 10px" : "8px 26px"}; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.12); font-size: ${rtl ? 36 : 38}px; line-height: 1.35; font-weight: 600; white-space: nowrap; opacity: 0; }
      .lk { display: block; width: 46px; height: 8px; background: var(--c); opacity: 0; }
      #lkA { transform-origin: ${O0} 50%; border-radius: ${rtl ? "4px 0 0 4px" : "0 4px 4px 0"}; } #lkB { transform-origin: ${rtl ? "0" : "100%"} 50%; border-radius: ${rtl ? "0 4px 4px 0" : "4px 0 0 4px"}; }
      /* 4 to 8 - the two struck options and the third slot */
      #opts { position: absolute; ${E}: 72px; top: 430px; display: flex; flex-direction: column; align-items: flex-end; gap: 5px; }
      .sp { padding: ${rtl ? "0 18px 5px" : "2px 18px"}; border-radius: 999px; border: 2px solid #3a3f49; background: #15171c; font-size: 30px; line-height: 1.3; font-weight: 600; color: #8a909b; white-space: nowrap; text-decoration: line-through; text-decoration-color: var(--bad); text-decoration-thickness: 3px; opacity: 0; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      #slot { min-width: 300px; padding: ${rtl ? "0 18px 5px" : "2px 18px"}; border-radius: 999px; border: 3px dashed var(--c); font-size: 30px; line-height: 1.3; font-weight: 800; color: #131519; white-space: nowrap; text-align: center; opacity: 0; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      #slotT { opacity: 0; }
      /* 5 and 6 - the misses, read and sorted */
      #step { ${S}: ${EX}px; top: 684px; padding: ${rtl ? "0 20px 7px" : "4px 20px"}; border-radius: 12px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: 32px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      .mt { position: absolute; ${S}: 0; top: 0; width: ${TS}px; height: ${TS}px; border-radius: 12px; background: var(--bad); border: 4px solid var(--bad); opacity: 0; display: block; z-index: 2; }
      #ring { position: absolute; ${S}: 0; top: 0; width: 84px; height: 84px; border-radius: 50%; border: 5px solid var(--ink); opacity: 0; display: block; z-index: 3; }
      #missL { ${S}: ${EX + 24}px; top: 972px; font-size: 34px; line-height: 1.3; font-weight: 600; color: var(--bad); }
      .col { border-radius: 20px; border: 3px solid #4a505b; background: rgba(27,30,36,0.6); }
      #colW { ${S}: ${CW.s}px; top: ${CW.top}px; width: ${CW.w}px; height: ${CW.h}px; }
      #colN { ${S}: ${CN.s}px; top: ${CN.top}px; width: ${CN.w}px; height: ${CN.h}px; }
      .colH { height: 92px; padding: ${rtl ? "0 12px 6px" : "0 12px"}; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 30px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; text-wrap: balance; }
      /* 7 and 8 - the scope narrows; the handoff */
      #scope { ${S}: 396px; top: 978px; width: 616px; height: 268px; border: 4px solid var(--c); border-radius: 26px; }
      #scopeL { position: absolute; ${S}: 20px; top: -24px; padding: ${rtl ? "0 12px 6px" : "0 12px"}; background: #131519; border-radius: 10px; font-size: 30px; line-height: 1.35; font-weight: 600; color: var(--c); white-space: nowrap; }
      #conn { ${S}: 640px; top: 930px; width: 4px; height: 56px; background: #6a707b; transform-origin: 50% 0; }
      #asst { ${S}: ${EX}px; top: 940px; font-size: 30px; line-height: 1.35; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #hand { position: absolute; ${S}: ${EX}px; top: 986px; width: 608px; display: flex; align-items: center; gap: 12px; }
      .bub { padding: ${rtl ? "4px 20px 12px" : "11px 20px"}; border-radius: ${rtl ? "6px 22px 22px 22px" : "22px 6px 22px 22px"}; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.1); font-size: ${rtl ? 32 : 30}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      .arr { flex: 1; min-width: 34px; height: 6px; border-radius: 3px; background: var(--ink); position: relative; margin-${E}: 14px; transform-origin: ${O0} 50%; }
      .arr::after { content: ""; position: absolute; ${E}: -14px; top: -10px; border-top: 13px solid transparent; border-bottom: 13px solid transparent; border-${S}: 18px solid var(--ink); }
      .per { padding: ${rtl ? "4px 22px 12px" : "11px 22px"}; border-radius: 999px; border: 3px solid #7a808b; background: #15171c; font-size: ${rtl ? 32 : 30}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      #hand .bub, #hand .arr, #hand .per { opacity: 0; }
      #launch { ${S}: ${EX}px; top: 1090px; width: 364px; height: 142px; padding: ${rtl ? "0 18px 8px" : "0 18px"}; display: flex; align-items: center; justify-content: center; text-align: center; border-radius: 20px; border: 4px solid var(--good); background: rgba(108,196,160,0.1); font-size: ${rtl ? 32 : 30}px; line-height: ${rtl ? 1.45 : 1.3}; font-weight: 600; text-wrap: balance; }
      /* 9 - the sting: two cards */
      .sc { display: flex; align-items: center; gap: 26px; border-radius: 28px; background: var(--panel); }
      .scT { flex: 1; min-width: 0; font-size: ${rtl ? 54 : 56}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; text-wrap: balance; }
      .scM { flex: none; font-size: 84px; line-height: 1; }
      #c1 { left: 72px; right: 72px; top: 196px; min-height: 240px; padding: ${rtl ? "18px 34px 28px" : "24px 34px"}; border: 5px solid var(--good); }
      #ic1 { flex: none; position: relative; width: 168px; height: 104px; }
      #ic1 i { position: absolute; display: block; }
      #ic1a { ${S}: 0; top: 0; width: 112px; height: 104px; border: 5px solid var(--c); border-radius: 16px; }
      #ic1b { ${S}: 18px; top: 34px; width: 34px; height: 34px; border-radius: 8px; background: var(--bad); }
      #ic1c { ${S}: 130px; top: 34px; width: 34px; height: 34px; border-radius: 8px; border: 4px solid #7a808b; }
      #c2 { ${S}: ${EX}px; width: 608px; top: 690px; height: 548px; padding: ${rtl ? "22px 34px 30px" : "30px 34px"}; border: 5px solid var(--bad); flex-direction: column; align-items: stretch; gap: 18px; }
      #c2r { display: flex; align-items: center; gap: 26px; }
      #ic2 { position: relative; flex: 1; }
      #ic2 i { position: absolute; left: 6%; width: 88%; display: block; }
      #ic2a { top: 24%; height: 10px; border-radius: 5px; background: var(--bad); box-shadow: 0 0 16px rgba(255,107,94,0.6); }
      #ic2b { top: 24%; height: 0; border-top: 10px dashed var(--bad); opacity: 0; }
      /* 10 - the final frame: the picture band */
      #pBr { ${S}: ${MX + MW / 2 + 6}px; top: ${P.pb + Y95 / 2 + 5}px; width: 10px; height: ${(Y92 - Y95) / 2 - 9}px; border: 3px solid var(--bad); border-${S}: 0; border-radius: ${rtl ? "6px 0 0 6px" : "0 6px 6px 0"}; }
      #pBrL { ${S}: ${MX + MW / 2 + 26}px; top: ${P.pb + Y95 / 2 + 32}px; font-size: 30px; line-height: 1.3; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #pLab { ${S}: ${MX}px; top: ${P.pb + MH / 2 + (rtl ? 2 : 8)}px; font-size: 30px; line-height: 1.35; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #pScope { ${E}: 72px; top: ${P.pb}px; height: 66px; padding: ${rtl ? "0 16px 6px" : "0 16px"}; display: flex; align-items: center; gap: 12px; border: 3px solid var(--c); border-radius: 18px; font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--c); white-space: nowrap; }
      .pr { display: block; width: 30px; height: 30px; border-radius: 7px; background: var(--bad); }
      .pr:nth-of-type(1) { transform: rotate(-6deg); } .pr:nth-of-type(2) { transform: rotate(5deg); } .pr:nth-of-type(3) { transform: rotate(-3deg); }
      #pCol { ${E}: 72px; top: ${P.pb + 122}px; padding: ${rtl ? "4px 18px 14px" : "10px 18px 14px"}; border: 3px solid #6a707b; border-radius: 18px; background: #15171c; display: flex; flex-direction: column; align-items: flex-start; gap: ${rtl ? 4 : 8}px; font-size: 30px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #pColT { display: flex; gap: 7px; }
      .pn { display: block; width: 28px; height: 28px; border-radius: 7px; border: 3px solid #7a808b; }
      #pConn { ${E}: 330px; top: ${P.pb + 222}px; width: 4px; height: 24px; background: #6a707b; }
      #pHand { ${E}: 72px; top: ${P.pb + 244}px; width: max-content; display: flex; align-items: center; gap: 10px; }
      #pHand .arr { flex: none; width: 44px; }
      #pHand .bub, #pHand .per { font-size: 30px; padding: ${rtl ? "2px 18px 10px" : "9px 18px"}; }
      /* 10 - the final frame: remedy, question, footer */
      #final { position: absolute; left: 72px; right: 72px; top: ${P.ft}px; display: flex; flex-direction: column; align-items: stretch; gap: ${P.gap}px; }
      #fr, #fq, #fm { opacity: 0; }
      #frRow { display: grid; grid-template-columns: auto 1fr auto; gap: 12px; align-items: stretch; }
      .st { display: flex; align-items: center; gap: 10px; padding: ${rtl ? "2px 14px 10px" : "8px 14px"}; border-radius: 18px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); font-size: 30px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; }
      .st:nth-child(1), .st:nth-child(3) { white-space: nowrap; }
      .sn { flex: none; width: 40px; height: 40px; border-radius: 50%; background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 28px; line-height: 1; font-weight: 800; ${rtl ? "margin-top: 8px;" : ""} }
      #fcond { margin-top: ${rtl ? 0 : 4}px; text-align: end; font-size: 30px; line-height: 1.3; font-weight: 400; color: var(--muted); }
      .ask { text-align: center; padding: ${rtl ? "4px 20px 12px" : "10px 20px 12px"}; border-radius: 18px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.14); color: var(--ink); font-size: ${rtl ? 42 : 38}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 8}px; padding-top: ${rtl ? 0 : 2}px; }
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

        <div id="meter">
          <div id="track">
            <i id="bandRed"></i><i id="strip"></i>
            <div id="fill"><i id="brk"></i></div>
            <div id="num">${esc(c.num)}</div>
            <span class="tick" id="tk100">${esc(c.t100)}</span>
            <span class="tick" id="tk80">${esc(c.t80)}</span>
          </div>
        </div>
        ${tiles}
        <i id="ring"></i>
        <div id="barG"><i id="ghost"></i><i id="barLine"></i><i id="pin"></i></div>
        <div class="abs" id="barPill">${T(c.bar)}<span id="unch"> · ${esc(c.unch)}</span></div>
        <div class="abs" id="mLab" style="opacity:1"><span id="mLabA">${lab(c.meterLabel1)}</span>${labelSwap ? `<span id="mLabB">${lab(c.meterLabel)}</span>` : ""}</div>
        <div class="abs" id="ghostL">${esc(c.ghost)}</div>
        <div class="abs" id="br"></div>
        <div class="abs" id="brL">${T(c.gap)}</div>

        <div id="qcard"><span id="qname">${esc(c.name)}</span><div id="quote">${esc(c.quote)}</div></div>

        <div class="abs tile" id="t1"><span id="t1t">${T(c.tile1)}</span><i class="tk tx" id="x1">${CROSS}</i></div>
        <div class="abs tile" id="t2"><span id="t2t">${T(c.tile2)}</span><i class="tk tx" id="x2">${CROSS}</i></div>
        <div class="abs" id="chain"><span class="cp" id="cp1">${esc(c.spec)}</span><i class="lk" id="lkA"></i><i class="lk" id="lkB"></i><span class="cp" id="cp2">${esc(c.gate)}</span></div>

        <div id="opts">
          <span class="sp" id="sp1">${T(c.tile1)}</span>
          <span class="sp" id="sp2">${T(c.tile2)}</span>
          <span id="slot"><span id="slotT"><i class="tk">${TICK}</i> ${esc(c.slot)}</span></span>
        </div>

        <div class="abs" id="step">${esc(c.step)}</div>
        <div class="abs" id="missL">${esc(c.misses)}</div>
        <div class="abs col" id="colW"><div class="colH" id="colWH">${esc(c.colW)}</div></div>
        <div class="abs col" id="colN"><div class="colH" id="colNH" style="height:66px">${esc(c.colN)}</div></div>
        <div class="abs" id="scope"><span id="scopeL">${esc(c.scope)}</span></div>
        <div class="abs" id="conn"></div>
        <div class="abs" id="asst">${esc(c.asst)}</div>
        <div id="hand"><span class="bub" id="bub">${esc(c.bubble)}</span><i class="arr" id="arr"></i><span class="per" id="per">${esc(c.person)}</span></div>
        <div class="abs" id="launch">${esc(c.launch)}</div>

        <div class="abs sc" id="c1"><i class="tk scM" style="color:var(--good)">${TICK}</i><div class="scT">${esc(c.s1)}</div><div id="ic1"><i id="ic1a"></i><i id="ic1b"></i><i id="ic1c"></i></div></div>
        <div class="abs sc" id="c2"><div id="c2r"><i class="tk scM" style="color:var(--bad)">${CROSS}</i><div class="scT">${esc(c.s2)}</div></div><div id="ic2"><i id="ic2b"></i><i id="ic2a"></i></div></div>

        <div class="abs" id="pBr"></div>
        <div class="abs" id="pBrL">${T(c.gap)}</div>
        <div class="abs" id="pLab">${T(c.meterLabel)}</div>
        <div class="abs" id="pScope"><span>${esc(c.scope)}</span><i class="pr"></i><i class="pr"></i><i class="pr"></i></div>
        <div class="abs" id="pCol"><span>${esc(c.oneType)}</span><div id="pColT">${minis(9, "pn")}</div></div>
        <div class="abs" id="pConn"></div>
        <div class="abs" id="pHand"><span class="bub">${esc(c.bubble)}</span><i class="arr"></i><span class="per">${esc(c.person)}</span></div>

        <div id="final">
          <div id="fr"><div id="frRow">${steps}</div><div id="fcond">${esc(c.cond)}</div></div>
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
      // The background drifts until the final frame is built (${BUILT} s), then only the rail moves.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: ${BUILT}, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: ${BUILT}, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: k === "h1" ? 0.14 : 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the moment: 92% and Faisal's message are there from the first frame; the bar draws in above
      tl.fromTo(["#meter", "#barG"], { scale: 1, y: 0 }, { scale: 1, y: 0, duration: 0.01 }, 0);
      tl.fromTo("#qcard", { opacity: 1, x: 0, y: 14 }, { opacity: 1, x: 0, y: 0, duration: 0.4, ease: inn }, 0);
      tl.fromTo("#fill", { filter: "brightness(1)" }, { filter: "brightness(1.25)", duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.fromTo("#barLine", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: io }, 0.8);
      tl.fromTo("#barPill", { opacity: 0, scale: 0.6, x: 0, y: 0 }, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.3, ease: "back.out(2.5)" }, 1.35);
      tl.fromTo("#strip", { opacity: 0 }, { opacity: 0.85, duration: 0.2, ease: inn }, 1.4);
      tl.to("#strip", { opacity: 0.28, duration: 0.5, ease: out }, 1.6);

      // 2 - the question: 3 points short, and two tempting ways out
      tl.to("#qcard", { opacity: 0, x: ${sg * 220}, duration: 0.35, ease: out }, 5.4);
      ${labelSwap ? `tl.to("#mLabA", { opacity: 0, duration: 0.25 }, 5.4);
      tl.to("#mLabB", { opacity: 1, duration: 0.25 }, 5.65);` : ""}
      tl.fromTo("#br", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn }, 5.6);
      show("#brL", 5.8, { x: ${sg * -16}, y: 0 }, 0.3);
      show("#t1", 7.6, { y: -40 }, 0.4);
      show("#t2", 8.4, { y: -40 }, 0.4);
      tl.fromTo("#ghost", { opacity: 0, y: 0 }, { opacity: 1, y: 0, duration: 0.15 }, 8.4);
      tl.to("#ghost", { y: ${Y90 - Y95}, duration: 0.8, ease: io }, 8.56);
      tl.fromTo("#pin", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 8.5);
      show("#ghostL", 9.2, { y: -10 }, 0.25);

      // 3 - both are struck; the link between spec and launch gate snaps
      tl.fromTo("#x1", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power3.in" }, 10.6);
      tl.to("#t1t", { opacity: 0.4, duration: 0.3 }, 10.8);
      tl.fromTo("#x2", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power3.in" }, 11.0);
      tl.to("#t2t", { opacity: 0.4, duration: 0.3 }, 11.2);
      tl.to("#ghost", { opacity: 0, scaleX: 1.12, duration: 0.5, ease: out }, 11.2);
      hide("#ghostL", 11.2, 0.3);
      tl.set("#chain", { opacity: 1 }, 11.4);
      show("#cp1", 11.4, { y: 16 }, 0.3);
      tl.fromTo(["#lkA", "#lkB"], { opacity: 1, scaleX: 0, rotation: 0, backgroundColor: "${v.color}" }, { opacity: 1, scaleX: 1, duration: 0.2, ease: "none", stagger: 0.1 }, 11.6);
      show("#cp2", 11.8, { y: 16 }, 0.3);
      tl.to("#lkA", { rotation: ${sg * 32}, backgroundColor: "#ff6b5e", duration: 0.3, ease: "back.out(3)" }, 13.0);
      tl.to("#lkB", { rotation: ${sg * 32}, backgroundColor: "#ff6b5e", duration: 0.3, ease: "back.out(3)" }, 13.0);
      tl.to("#cp2", { x: ${sg * 10}, duration: 0.3, ease: inn }, 13.0);

      // 4 - the turn: the two options shrink to struck pills; a third slot waits
      hide("#chain", 14.7, 0.25);
      tl.to(["#t1", "#t2"], { opacity: 0, scale: 0.7, duration: 0.3, ease: out }, 14.7);
      tl.fromTo("#sp1", { opacity: 0, y: 380, scale: 1.3 }, { opacity: 0.75, y: 0, scale: 1, duration: 0.5, ease: io }, 14.8);
      tl.fromTo("#sp2", { opacity: 0, y: 480, scale: 1.3 }, { opacity: 0.75, y: 0, scale: 1, duration: 0.5, ease: io }, 14.85);
      tl.fromTo("#slot", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 15.4);
      tl.to("#slot", { scale: 1.08, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 15.7);

      // 5 - read the misses by hand: the band above the fill breaks into tiles
      hide(["#br", "#brL"], 16.7, 0.25);
      tl.to("#strip", { opacity: 0, duration: 0.3 }, 17.0);
      show("#step", 16.9, { y: 16 }, 0.3);
      tl.fromTo("#bandRed", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: inn }, 17.0);
      tl.to("#bandRed", { opacity: 0, duration: 0.25, ease: out }, 17.45);
      show("#missL", 18.1, { y: 12 }, 0.3);
${tj}
      // 6 - most of them sit in one column
      hide("#missL", 20.5, 0.2);
      show("#colW", 20.65, { y: 20 }, 0.3);
      show("#colN", 20.8, { y: 20 }, 0.3);
      hide("#ring", ${(SORT0 + 11 * SORTSTEP + 0.2).toFixed(2)}, 0.2);
      tl.to("#colW", { borderColor: "#ff6b5e", borderWidth: 6, duration: 0.2, ease: inn }, 23.75);
      tl.to("#colW", { borderWidth: 3, duration: 0.3, ease: out }, 24.0);

      // 7 - that fee type leaves the scope and goes to a person
      hide("#step", 24.9, 0.2);
      tl.fromTo("#scope", { opacity: 0, scale: 1.05, x: 0, y: 0, width: 616, height: 268 }, { opacity: 1, scale: 1, duration: 0.4, ease: inn }, 25.2);
      tl.to("#colW", { x: ${sg * LIFT[0]}, y: ${LIFT[1]}, duration: 1.0, ease: io }, 25.7);
      tl.to(${wideSel}, { backgroundColor: "rgba(255,107,94,0)", borderColor: "#7a808b", duration: 0.5 }, 26.2);
      tl.to("#colW", { borderColor: "#6a707b", duration: 0.5 }, 26.2);
      tl.to("#scope", { x: ${sg * 384}, y: 112, width: 228, height: 142, duration: 0.45, ease: io }, 26.7);
      hide("#colN", 26.7, 0.3);
      show("#asst", 27.1, { y: 10 }, 0.25);
      tl.fromTo("#conn", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 27.1);
      show("#bub", 27.2, { y: 14 }, 0.3);
      tl.fromTo("#arr", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: io }, 27.6);
      show("#per", 27.9, { x: ${sg * -14}, y: 0 }, 0.3);
      tl.to("#slot", { backgroundColor: "${v.color}", borderStyle: "solid", duration: 0.25 }, 28.7);
      tl.fromTo("#slotT", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 28.75);
      tl.to("#slot", { scale: 1.1, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, 28.8);

      // 8 - the scope moved, the bar did not: no score is shown for the rest, so the fill, the number,
      // the ticks and the caption go and the track dims; only the unchanged bar stays at full strength
      tl.to(["#fill", "#num"], { opacity: 0, duration: 0.5, ease: out }, 30.9);
      tl.to(["#mLab", ".tick"], { opacity: 0, duration: 0.4 }, 30.9);
      tl.to("#track", { borderColor: "rgba(74,80,91,0.3)", backgroundColor: "rgba(27,30,36,0.3)", duration: 0.4 }, 30.9);
      tl.to("#pin", { scale: 1.8, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, 31.5);
      tl.set("#unch", { display: "inline" }, 31.6);
      tl.to("#unch", { opacity: 1, duration: 0.3 }, 31.62);
      show("#launch", 33.1, { y: 40 }, 0.4);

      // 9 - the sting
      hide(["#scope", "#colW", ".mt", "#conn", "#asst", "#hand", "#launch", "#opts"], 35.7, 0.22);
      tl.fromTo("#c1", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, 35.95);
      tl.fromTo("#c2", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, 37.5);
      tl.fromTo("#ic2b", { opacity: 0, y: 0 }, { opacity: 1, y: 0, duration: 0.1 }, 37.7);
      tl.to("#ic2b", { y: 110, duration: 0.7, ease: io }, 37.8);

      // 10 - the final frame: built by ${BUILT} s, then still
      hide(["#c1", "#c2"], 39.9, 0.25);
      tl.to(["#meter", "#barG"], { scale: 0.5, y: ${P.pb - MT}, duration: 0.3, ease: io }, 40.5);
      tl.to(".tick", { scale: 2, duration: 0.3, ease: io }, 40.5);
      tl.to(["#fill", "#num"], { opacity: 1, duration: 0.3 }, 40.5);
      tl.to(".tick", { opacity: 1, duration: 0.3 }, 40.5);
      tl.to("#track", { borderColor: "#4a505b", backgroundColor: "#1b1e24", duration: 0.3 }, 40.5);
      tl.to("#barPill", { x: ${sg * -(MW / 2 + 30)}, y: ${P.pb + Y95 / 2 - (MT + Y95)}, duration: 0.3, ease: io }, 40.5);
      show(["#pBr", "#pBrL", "#pLab"], 40.85, { y: 10 }, 0.3);
      show(["#pScope", "#pCol", "#pConn", "#pHand"], 40.8, { y: 14 }, 0.3);
      show("#fr", 41.1, { y: 16 }, 0.3);
      show("#fq", 41.6, { y: 16 }, 0.3);
      show("#fm", 42.0, { y: 12 }, 0.3);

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
    h1: (t) => `${t}\n${c.meterLabel1}: ${c.num} · ${c.bar}\n${c.name}: ${c.quote}`,
    h2: (t) => `${c.gap}. ${t}\n${c.tile1} · ${c.tile2}`,
    h3: (t) => `${t}\n${CROSS} ${c.tile1} · ${CROSS} ${c.tile2}`,
    h5: (t) => `${t}\n${c.step}`,
    h6: (t) => `${t}\n${c.colW}`,
    h8: (t) => `${t}\n${c.bar} · ${c.unch}\n${c.launch}`,
  };
  const cues = [[0.1, 1.5, `${c.meterLabel1}: ${c.num}\n${c.name}: ${c.quote}`]];
  for (const [k, a, b] of HEADS) {
    const t = plain(c[k]);
    if (k === "h2") cues.push([5.8, 6.4, `${c.gap}.`]);
    if (k === "h7") { // the handoff and the filled slot are captioned when they appear; the arrow follows the reading direction
      const hand = `${c.asst}: ${c.bubble} ${lang === "ar" ? "←" : "→"} ${c.person}`;
      cues.push([a + 0.05, 27.1, t], [27.1, 28.7, `${t}\n${hand}`], [28.75, b - 0.1, `${t}\n${hand}\n${TICK} ${c.slot}`]);
      continue;
    }
    if (k === "h10") {
      cues.push([35.95, 37.45, `${TICK} ${c.s1}`], [37.5, 39.8, `${TICK} ${c.s1}\n${CROSS} ${c.s2}`]);
      cues.push([a + 0.05, BUILT - 0.1, `${t}\n${c.meterLabel}: ${c.num} · ${c.bar} · ${c.unch}`]);
      cues.push([BUILT, D - 0.2, `${t}\n${c.steps.map((s, i) => `${i + 1} ${s}`).join(" · ")} (${c.cond})\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((x) => x))(t)]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run
  // sits in a left-to-right isolate (U+2066 ... U+2069), so digits and glosses read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: 92% in the meter under the red 95% bar, Faisal's "We'll fix it later." and the red hook.
export const coverAt = 4.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5.4, 10.4, 14.7, 16.7, 20.5, 24.9, 30.7, 35.7, 39.9, 44.3, 49.1];
