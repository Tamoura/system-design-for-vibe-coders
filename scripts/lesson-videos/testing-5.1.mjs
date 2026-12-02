// Lesson video: Software Testing 5.1, "Multiplication hides rare disasters".
// Copy, the nine scored areas and the two code lines live in videos/lessons/testing-5.1.json.
import { W, H, esc, rgb, words } from "./kit.mjs";

const D = 49.8, STILL = 43.6; // the final frame is built at 43.6 s and does not move after that
// Headline beats: [key, start, end]. Beat 1's headline (h1) is on screen from frame 0 and is
// handled on its own; "rule" is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4.8, 9.2], ["h3", 9.2, 13.2], ["h4", 13.2, 17.8], ["h5", 17.8, 22.2], ["h6", 22.2, 26.8],
  ["h7", 26.8, 29.8], ["h8", 29.8, 34.4], ["h9", 34.4, 38.2], ["h10", 38.2, 42], ["rule", 42.2, null],
];
const LIST_TOP = 416, LIST_STEP = 85;          // nine rows, 73 px high, 12 px apart
const LIST_PX = 700 / 15, TRIO_PX = 70, FIN_PX = 280 / 6, HOOK_PX = 100; // bar scales, px per score point
const CHAR = 26.4;                             // JetBrains Mono advance at 44 px

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.%×÷=+ \/_-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1;
  const px = (x) => (rtl ? W - x : x);         // mirror a page x
  const org = rtl ? "100%" : "0";

  const scores = v.risks.map(([l, i]) => l * i);            // 15, 12, 12, 10, 9, 9, 6, 5, 2
  const sorted = scores.every((s, i) => i === 0 || scores[i - 1] >= s);
  if (!sorted || scores.length !== 9) throw new Error("testing-5.1: risks must be the lesson's nine areas, sorted by score");
  const [nL, nI] = v.risks[6], [cL, cI] = v.risks[7], [pL, pI] = v.risks[8];
  const S7 = scores[6], S8 = scores[7], S9 = scores[8];
  const deepByScore = scores.filter((s) => s >= 10).length;  // 4
  const lw = (s) => Math.round(s * LIST_PX);
  // The rank badge: "8 / 9" in mono; in Arabic «8 من 9», read right to left, digits in mono.
  const badge = (cls, id = "") => rtl
    ? `<span class="${cls} rk"${id ? ` id="${id}"` : ""} dir="rtl">${esc(c.rank).replace(/\d+/g, (d) => `<bdi dir="ltr" class="mono">${d}</bdi>`)}</span>`
    : `<span class="mono ${cls}"${id ? ` id="${id}"` : ""} dir="ltr">${esc(c.rank)}</span>`;

  const heads = HEADS.map(([k]) => k === "rule"
    ? `<h2 class="head" id="rule">${words(c.ruleA, "w")}<br>${words(c.ruleB, "w em")}</h2>`
    : `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");

  // The nine-row list (beats 2 and 10)
  const names = [c.d1, c.d2, c.d3, c.d4];
  const list = scores.map((s, i) => {
    const n = i + 1;
    const inBar = n <= 4 ? `<span class="ln" id="ln${n}">${esc(names[i])}</span>` : "";
    const lab = n === 7 ? c.nNotif : n === 8 ? c.nCrash : n === 9 ? c.nPdf : "";
    const after = (lab ? `<span class="ll" id="ll${n}">${esc(lab)}</span>` : "")
      + (n === 8 ? badge("lbadge", "lbadge") : "")
      + (n <= 4 || n === 8 ? `<span class="sm deep lst" id="lst${n}">${esc(c.deep)}</span>` : "");
    return `<div class="lr${n <= 6 ? " top6" : ""}" id="l${n}" style="top:${i * LIST_STEP}px"><b class="mono ls" dir="ltr">${s}</b><i class="lb" id="lb${n}" style="width:${lw(s)}px">${inBar}</i>${after}</div>`;
  }).join("");

  // The three bottom rows as tall rows (beats 3 to 9)
  const pips = (n, cls, extra = "") => `<span class="pp ${extra}">${[0, 1, 2, 3, 4].map((k) => `<i class="${k < n ? cls : ""}"></i>`).join("")}</span>`;
  const stamp = (id, cls, text, tag = "") => `<div class="stp" id="${id}"><span class="sm ${cls}">${esc(text)}</span>${tag}</div>`;
  const trow = (n, score, name, stamps, extra = "") => `<div class="tr" id="t${n}"><div class="tm"><b class="tc" id="tc${n}" dir="ltr">${score}</b><div class="tb"><div class="tl">${esc(name)}</div><div class="tbl"><i class="tbar" id="tbar${n}" style="width:${score * TRIO_PX}px"></i>${n === 8 ? badge("tbadge", "tbadge") : ""}</div></div><div class="ts">${stamps}</div></div>${extra}</div>`;
  const cell = (cls, col, row, html, id = "") => `<span class="sx ${cls}"${id ? ` id="${id}"` : ""} style="grid-column:${col};grid-row:${row}">${html}</span>`;
  const sg7 = `<div class="sg" id="sg7" dir="ltr">`
    + cell("cap", 1, 1, esc(c.capL)) + cell("cap", 3, 1, esc(c.capI))
    + cell("d", 1, 2, nL) + cell("op", 2, 2, "×") + cell("d", 3, 2, nI) + cell("op", 4, 2, "=") + cell("res", 5, 2, S7)
    + cell("", 1, 3, pips(nL, "on")) + cell("", 3, 3, pips(nI, "on")) + `</div>`;
  const sg8 = `<div class="sg" id="sg8" dir="ltr">`
    + cell("d", 1, 1, cL) + cell("op", 2, 1, "×") + cell("d", 3, 1, cI, "big5") + cell("op", 4, 1, "=") + cell("res", 5, 1, S8)
    + cell("", 1, 2, pips(cL, "on")) + cell("", 3, 2, pips(cI, "rp"), "ipips")
    + cell("wt", 1, 3, esc(c.rare), "wRare") + cell("wt bad", 3, 3, esc(c.cat), "wCat") + `</div>`;
  const mini = `<div class="mono" id="mini8" dir="ltr"><span>${cL} × <b id="m5">${cI}</b> = ${S8}</span>${pips(cI, "red", "s")}</div>`;
  const say = `<div id="say"><small>${esc(c.squad)}</small><span class="sm light dash">${esc(c.lightQ)}</span></div>`;
  const trio = trow(7, S7, c.nNotif, stamp("st7l", "light", c.light), sg7)
    + trow(8, S8, c.nCrash,
      stamp("st8q", "light dash", c.lightQ) + stamp("st8l", "light", c.light, `<span class="stag">${esc(c.byScore)}</span>`) + stamp("st8d", "deep", c.deep),
      sg8 + mini + say + `<i id="rlink"></i><i class="tick" id="tk8a"></i><i class="tick" id="tk8b"></i>`)
    + trow(9, S9, c.nPdf, stamp("st9s", "smoke", c.smoke));

  // The band strip (beat 4): highest band first, from the start side
  const seg = (id, thr, name) => `<div class="seg" id="${id}"><b>${thr}</b><span>${esc(name)}</span></div>`;
  const strip = seg("sgD", `<bdi dir="ltr" class="mono">10+</bdi>`, c.deep) + seg("sgS", `<bdi dir="ltr" class="mono">7+</bdi>`, c.standard)
    + seg("sgL", `<bdi dir="ltr" class="mono">3+</bdi>`, c.light) + seg("sgK", L(c.below), c.smoke);

  // The code card (beat 8): the lesson's two lines, left to right in both cuts
  if (!v.code[0].includes(v.clause)) throw new Error("testing-5.1: the clause must be part of the first code line");
  const clauseAt = v.code[0].indexOf(v.clause);
  const code = `<div class="cl">${esc(v.code[0]).replace(esc(v.clause), `<span id="clause">${esc(v.clause)}</span>`)}</div><div class="cl">${esc(v.code[1])}</div>`;
  const clauseCx = 72 + 2 + 30 + (clauseAt + v.clause.length / 2) * CHAR;   // page x of the clause's centre
  // The small sum in row 8 sits under the clause in English; in Arabic the mirrored row has its label there, so it sits in the free gap.
  const miniCx = rtl ? 400 : clauseCx;

  // The final frame's three rows
  const frow = (cls, score, name, sum, stampCls, stampText, extra = "") => `<div class="frow ${cls}"><b class="fc" dir="ltr">${score}</b><div class="fbody"><div class="fname">${esc(name)}</div><div class="fbl"><i class="fbar" style="width:${Math.round(score * FIN_PX)}px"></i>${extra}</div></div><div class="mono fsum" dir="ltr">${sum}</div><span class="sm fs ${stampCls}">${esc(stampText)}</span></div>`;
  const [askLead, askRest] = c.ask.split(/(?<=[:：])\s*/);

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #6b717c;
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
      #h1 { opacity: 1; } #h1 .w { opacity: 0.6; }
      #h4 .num { color: var(--warn); } #h5 { color: var(--warn); }
      #h6 .num { color: var(--muted); }
      #h7 { color: var(--bad); font-size: ${rtl ? 70 : 76}px; }
      #rule { text-align: center; font-size: ${rtl ? 54 : 52}px; } #rule .em { color: var(--c); }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; font-variant-ligatures: none; font-feature-settings: "liga" 0, "calt" 0; }
      /* depth stamps, used on every row */
      .sm { display: inline-block; padding: 4px 22px 6px; border-radius: 12px; border: 3px solid var(--muted); font-size: 38px; line-height: 1.2; font-weight: 800; white-space: nowrap; text-align: center; }
      .sm.light { border-color: var(--warn); color: var(--warn); background: rgba(242,184,75,0.14); }
      .sm.dash { border-style: dashed; background: transparent; }
      .sm.deep { border-color: var(--c); color: #131519; background: var(--c); }
      .sm.smoke { border-color: #5a606b; color: var(--muted); background: rgba(138,144,155,0.1); }
      .pp { display: flex; gap: 6px; direction: ltr; }
      .pp i { width: 24px; height: 24px; border-radius: 5px; background: #2b2f37; border: 2px solid #3a3f49; display: block; }
      .pp i.on { background: #8a909b; border-color: #8a909b; }
      .pp i.red { background: var(--bad); border-color: var(--bad); }
      .pp.s { gap: 4px; } .pp.s i { width: 18px; height: 18px; border-radius: 4px; }
      /* 1 - the hook: two bars on one scale */
      .hk { left: 72px; right: 72px; opacity: 1; transform-origin: ${org} 0; }
      #hk1 { top: 500px; } #hk2 { top: 880px; }
      .hkLab { font-size: ${rtl ? 44 : 42}px; line-height: 1.3; font-weight: 600; margin-bottom: 14px; }
      .hkLine { display: flex; align-items: center; gap: 24px; }
      .hkChip { width: 160px; height: 160px; flex: none; border-radius: 28px; background: #0e1014; border: 3px solid #3a3f49; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 112px; font-weight: 800; }
      .hkBar { height: 160px; flex: none; border-radius: 16px; display: block; background: var(--grey); }
      #hkBar2 { background: rgba(255,107,94,0.2); border: 5px solid var(--bad); }
      #hk2 .hkChip { border-color: var(--bad); color: var(--bad); }
      #hkBr { ${S}: ${72 + 184 + 5 * HOOK_PX}px; top: 740px; width: ${HOOK_PX}px; height: 30px; border: 5px solid var(--bad); border-top: none; border-radius: 0 0 8px 8px; }
      #hkGuide { ${S}: ${72 + 184 + 5 * HOOK_PX}px; top: 770px; width: 0; height: 179px; border-inline-start: 4px dashed var(--bad); }
      /* 2 and 10 - the sorted list */
      #listCap { ${S}: 72px; top: 356px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #list { position: absolute; left: 72px; right: 72px; top: ${LIST_TOP}px; height: ${8 * LIST_STEP + 73}px; }
      .lr { position: absolute; left: 0; right: 0; height: 73px; display: flex; align-items: center; gap: 16px; opacity: 0; }
      .ls { width: 70px; flex: none; text-align: center; font-size: 38px; font-weight: 500; color: var(--ink); }
      .lb { font-style: normal; height: 54px; flex: none; border-radius: 8px; display: flex; align-items: center; padding: 0 18px; background: rgba(var(--c-rgb), 0.45); transform-origin: ${org} 50%; overflow: hidden; }
      #lb7 { background: var(--grey); } #lb9 { background: #4a505b; }
      #lb8 { background: rgba(255,107,94,0.2); border: 3px solid var(--bad); }
      .ln { font-size: ${rtl ? 32 : 32}px; line-height: 1.3; font-weight: 800; color: #131519; white-space: nowrap; opacity: 0; }
      .ll { font-size: ${rtl ? 34 : 34}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #ll9 { color: var(--muted); }
      .lbadge { margin-inline-start: auto; font-size: 32px; line-height: 1.3; padding: 2px 16px; border-radius: 10px; border: 3px solid var(--bad); background: #0e1014; white-space: nowrap; opacity: 0; }
      .lst { margin-inline-start: auto; font-size: 32px; padding: 3px 18px 5px; opacity: 0; }
      #lst8 { margin-inline-start: 0; display: none; }
      #lbr { position: absolute; ${E}: -36px; top: ${6 * LIST_STEP - 6}px; height: ${2 * LIST_STEP + 73 + 12}px; width: 20px; border: 3px solid #5a606b; border-inline-start: none; opacity: 0; transform-origin: 50% 0; }
      #cnt { ${E}: 72px; top: 350px; padding: 3px 18px; border-radius: 12px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: 36px; line-height: 1.3; white-space: nowrap; }
      /* 3 to 9 - the three bottom rows, tall */
      #trio { position: absolute; left: 72px; right: 72px; top: 0; height: 0; }
      .tr { position: absolute; left: 0; right: 0; top: 0; border-radius: 20px; background: var(--panel); border: 2px solid var(--line); opacity: 0; }
      #t8 { border-color: var(--bad); }
      .tm { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 22px; padding: 0 22px; }
      .tc { width: 92px; height: 92px; flex: none; border-radius: 18px; background: #0e1014; border: 2px solid #3a3f49; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 60px; font-weight: 800; }
      .tb { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
      .tl { font-size: ${rtl ? 38 : 38}px; line-height: 1.25; font-weight: 600; white-space: nowrap; }
      .tbl { display: flex; align-items: center; gap: 14px; height: 40px; }
      .tbar { height: 40px; flex: none; border-radius: 8px; display: block; background: var(--grey); transform-origin: ${org} 50%; }
      #tbar8 { background: rgba(255,107,94,0.2); border: 3px solid var(--bad); }
      #tbar9 { background: #4a505b; }
      .tbadge { font-size: 30px; line-height: 1.25; padding: 0 12px; border-radius: 10px; border: 2px solid #5a606b; background: #0e1014; color: var(--ink); white-space: nowrap; }
      .rk { font-weight: 600; }
      .ts { width: 230px; height: 104px; flex: none; position: relative; }
      .stp { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; opacity: 0; }
      .stag { font-size: 30px; line-height: 1.2; font-weight: 600; color: var(--warn); white-space: nowrap; }
      #say { position: absolute; ${E}: 12px; top: 10px; width: 250px; height: 176px; border-radius: 28px; border: 3px solid var(--warn); background: #23201a; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; opacity: 0; }
      #say::before { content: ""; position: absolute; ${S}: -14px; top: 76px; width: 22px; height: 22px; background: #23201a; border: 3px solid var(--warn); border-${E}: none; border-top: none; transform: rotate(${rtl ? -45 : 45}deg); }
      #say small { font-size: ${rtl ? 32 : 30}px; line-height: 1.25; font-weight: 600; color: var(--muted); }
      #say .sm { font-size: 44px; }
      /* 6 and 7 - the sums, with a five-pip meter under each factor */
      .sg { position: absolute; ${E}: 22px; top: 124px; display: grid; grid-template-columns: 200px 64px 200px 64px 110px; justify-items: center; align-items: center; row-gap: 6px; direction: ltr; }
      .sx { opacity: 0; display: block; }
      .sg .cap { font-size: ${rtl ? 32 : 30}px; line-height: 1.25; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .sg .d { font-family: "JetBrains Mono", monospace; font-size: 72px; line-height: 84px; color: var(--ink); }
      .sg .op { font-family: "JetBrains Mono", monospace; font-size: 54px; line-height: 84px; color: var(--muted); }
      .sg .res { font-family: "JetBrains Mono", monospace; font-size: 50px; line-height: 84px; color: var(--muted); }
      .sg .wt { font-size: ${rtl ? 36 : 34}px; line-height: 1.25; font-weight: 600; color: var(--muted); white-space: nowrap; margin-top: 2px; }
      .sg .wt.bad { color: var(--bad); font-weight: 800; }
      #rlink { position: absolute; top: 88px; height: 46px; ${rtl ? `left: 388px; width: ${444 - 388}px; border-left: 3px solid var(--bad);` : `left: 498px; width: ${632 - 498}px; border-right: 3px solid var(--bad);`} border-top: 3px solid var(--bad); opacity: 0; display: block; }
      /* 8 - the rule as code; the row keeps a small copy of its sum */
      #mini8 { position: absolute; left: ${(miniCx - 74 - 4.5 * 21.6).toFixed(1)}px; bottom: 8px; display: flex; align-items: center; gap: 16px; font-size: 36px; line-height: 1.2; white-space: nowrap; color: var(--ink); opacity: 0; }
      #m5 { font-weight: 500; color: var(--bad); display: inline-block; border-radius: 8px; }
      #cardCap { ${S}: 72px; top: 368px; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #code { left: 72px; right: 72px; top: 424px; padding: 72px 30px 26px; border-radius: 20px; background: #0e1014; border: 2px solid var(--line); font-size: 44px; line-height: 72px; color: #e6e3dc; text-align: left; transform-origin: 50% 0; }
      .cl { white-space: pre; }
      #clause { opacity: 0.35; border-radius: 8px; outline: 3px solid rgba(var(--c-rgb), 0); outline-offset: 5px; }
      #clauseLab { position: absolute; left: ${(30 + clauseAt * CHAR).toFixed(1)}px; width: ${(v.clause.length * CHAR).toFixed(1)}px; top: 18px; text-align: center; font-family: ${font}; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; color: var(--c); opacity: 0; direction: ${rtl ? "rtl" : "ltr"}; }
      #conn { left: ${(clauseCx - 1.5).toFixed(1)}px; top: 576px; width: 3px; height: ${rtl ? 150 : 434}px; background: var(--c); border-radius: 2px; transform-origin: 50% 0; }
      #conn2 { left: ${miniCx - 1.5}px; top: 723px; width: ${(clauseCx - miniCx + 3).toFixed(1)}px; height: 3px; background: var(--c); border-radius: 2px; transform-origin: 100% 50%; }
      #conn3 { left: ${miniCx - 1.5}px; top: 723px; width: 3px; height: 287px; background: var(--c); border-radius: 2px; transform-origin: 50% 0; }
      #plain { left: 72px; right: 72px; top: 692px; text-align: start; font-size: ${rtl ? 40 : 38}px; line-height: 1.3; font-weight: 800; color: var(--ink); white-space: nowrap; }
      /* 4 - the band strip */
      #stripCap { ${S}: 72px; top: 396px; font-size: ${rtl ? 32 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #strip { left: 72px; right: 72px; top: 450px; height: 100px; display: flex; gap: 6px; opacity: 1; }
      .seg { flex: 1; border-radius: 14px; border: 2px solid var(--line); background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: ${rtl ? 32 : 32}px; line-height: 1.25; white-space: nowrap; opacity: 0; }
      .seg b { font-weight: 600; color: var(--muted); } .seg b .mono { font-weight: 500; }
      .seg span { font-weight: 800; }
      #mk { left: 0; top: 0; width: 64px; height: 64px; border-radius: 50%; background: var(--bad); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 40px; font-weight: 800; direction: ltr; box-shadow: 0 0 0 4px #131519; }
      #mline { left: ${(px(657.75) - 2).toFixed(1)}px; top: 608px; width: 0; height: 250px; border-left: 4px dashed var(--warn); transform-origin: 50% 0; }
      /* 5 - same depth */
      #brk5 { ${E}: 34px; top: 575px; height: 170px; width: 24px; border: 4px solid var(--warn); border-inline-start: none; border-radius: ${rtl ? "10px 0 0 10px" : "0 10px 10px 0"}; transform-origin: 50% 0; }
      #lightDef { left: 72px; right: 72px; top: 862px; padding: 20px 28px 22px; border-radius: 18px; border: 2px solid rgba(242,184,75,0.5); background: rgba(242,184,75,0.08); text-align: center; font-size: ${rtl ? 36 : 36}px; line-height: 1.35; font-weight: 600; text-wrap: balance; }
      /* 9 - the clause as a chip; the row is pinned */
      #cchip { left: 72px; right: 72px; top: 386px; display: flex; justify-content: center; }
      #cchip span { padding: 4px 22px; border-radius: 12px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: 36px; line-height: 1.35; white-space: nowrap; }
      .tick { position: absolute; ${S}: 56px; width: 76px; height: 8px; border-radius: 4px; background: var(--c); opacity: 0; display: block; }
      #tk8a { top: -6px; } #tk8b { bottom: -6px; }
      /* 11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 372 : 362}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 20 : 22}px; }
      #final > * { opacity: 0; }
      .pic { padding: 12px 14px; border-radius: 22px; background: #15171c; border: 3px solid var(--line); display: flex; flex-direction: column; gap: 10px; }
      .frow { height: 124px; border-radius: 16px; border: 2px solid var(--line); background: var(--panel); display: flex; align-items: center; gap: 14px; padding: 0 16px; }
      .frow.hot { border: 3px solid var(--c); background: #1d2416; }
      .frow.mut .fname, .frow.mut .fsum, .frow.mut .fc { color: #c3c1bc; }
      .frow.dim .fname, .frow.dim .fsum, .frow.dim .fc { color: var(--muted); }
      .fc { width: 72px; height: 72px; flex: none; border-radius: 14px; background: #0e1014; border: 2px solid #3a3f49; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 44px; font-weight: 800; }
      .fbody { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
      .fname { font-size: ${rtl ? 32 : 30}px; line-height: 1.25; font-weight: 600; white-space: nowrap; }
      .fbl { display: flex; align-items: center; gap: 12px; height: 32px; }
      .fbar { height: 30px; flex: none; border-radius: 6px; display: block; background: var(--grey); }
      .frow.hot .fbar { background: var(--c); } .frow.dim .fbar { background: #4a505b; }
      .fbadge { font-size: 30px; line-height: 32px; padding: 0 10px; border-radius: 8px; border: 2px solid var(--c); color: var(--c); white-space: nowrap; }
      .fsum { flex: none; display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 34px; line-height: 1.2; white-space: nowrap; }
      .fsum b { font-weight: 500; color: var(--bad); }
      .sm.fs { font-size: 32px; padding: 3px 16px 5px; min-width: 124px; flex: none; }
      .remedy { padding: 12px 20px 14px; border-radius: 18px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.1); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 18px; }
      .remedy .rt { font-size: ${rtl ? 40 : 44}px; line-height: 1.25; font-weight: 800; white-space: nowrap; }
      .remedy .rc { font-size: 30px; line-height: 1.3; padding: 3px 16px; border-radius: 10px; background: #0e1014; border: 2px solid rgba(var(--c-rgb), 0.6); color: var(--c); white-space: nowrap; }
      .ask { text-align: center; font-size: ${rtl ? 44 : 46}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; text-wrap: balance; }
      .ask b { color: var(--c); font-weight: 800; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; line-height: 1.2; font-weight: 600; display: flex; align-items: center; gap: 12px; }
      .chip i { width: 12px; height: 12px; border-radius: 50%; background: var(--c); display: block; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: 1.3; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        <h2 class="head" id="h1">${words(c.h1, "w")}</h2>
        ${heads}

        <div class="abs hk" id="hk1"><div class="hkLab">${esc(c.nNotif)}</div><div class="hkLine"><b class="hkChip" dir="ltr">${S7}</b><i class="hkBar" id="hkBar1" style="width:${S7 * HOOK_PX}px"></i></div></div>
        <div class="abs hk" id="hk2"><div class="hkLab">${esc(c.nCrash)}</div><div class="hkLine"><b class="hkChip" dir="ltr">${S8}</b><i class="hkBar" id="hkBar2" style="width:${S8 * HOOK_PX}px"></i></div></div>
        <div class="abs" id="hkBr"></div>
        <div class="abs" id="hkGuide"></div>

        <div class="abs" id="listCap">${L(c.listCap)}</div>
        <div id="list">${list}<i id="lbr"></i></div>
        <div class="abs mono" id="cnt" dir="ltr">1</div>

        <div class="abs" id="stripCap">${L(c.stripCap)}</div>
        <div class="abs" id="strip">${strip}</div>
        <div class="abs" id="mline"></div>

        <div class="abs" id="cardCap">${esc(c.cardCap)}</div>
        <div class="abs mono" id="code" dir="ltr"><span id="clauseLab">${esc(c.clauseLab)}</span>${code}</div>
        <div class="abs" id="plain">${esc(c.plain)}</div>
        <div class="abs" id="cchip"><span class="mono" dir="ltr">${esc(v.clause)}</span></div>

        <div id="trio">${trio}</div>
        <div class="abs" id="mk" data-layout-allow-overlap>${S8}</div>
        <div class="abs" id="conn"></div>${rtl ? `<div class="abs" id="conn2"></div><div class="abs" id="conn3"></div>` : ""}
        <div class="abs" id="brk5"></div>
        <div class="abs" id="lightDef">${L(c.lightDef)}</div>

        <div id="final">
          <div class="pic" id="f1">
            ${frow("mut", S7, c.nNotif, `<span>${nL} × ${nI}</span>`, "light", c.light)}
            ${frow("hot", S8, c.nCrashFull, `<span>${cL} × <b>${cI}</b></span>${pips(cI, "red", "s")}`, "deep", c.deep, badge("fbadge"))}
            ${frow("dim", S9, c.nPdf, `<span>${pL} × ${pI}</span>`, "smoke", c.smoke)}
          </div>
          <div class="remedy" id="f2"><span class="rt">${L(c.remedy)}</span><span class="mono rc" dir="ltr">${esc(v.clause)}</span></div>
          <div class="ask" id="f3"><b>${esc(askLead)}</b> ${esc(askRest)}</div>
          <div class="meta" id="f4">
            <span class="chip"><i></i><span>${L(c.course)}</span></span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const C = "${v.color}", CRGB = "${rgb(v.color)}", BAD = "#ff6b5e", WARN = "#f2b84b", DIR = ${dir};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in", io = "power2.inOut";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, s = 1.2) => tl.fromTo(sel, { scale: 1 }, { scale: s, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      // Everything stops at STILL: the background drift and the rail included.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // The three tall rows: [top, height, height of the main line] for rows 7, 8 and 9.
      const ROWS = ["#t7", "#t8", "#t9"];
      const geo = (t, g, dur = 0.5) => ROWS.forEach((r, i) => {
        tl.to(r, { y: g[i][0], height: g[i][1], duration: dur, ease: io }, t);
        tl.to(r + " .tm", { height: g[i][2], duration: dur, ease: io }, t);
      });
      const G3 = [[440, 200, 200], [670, 200, 200], [900, 200, 200]];
      ROWS.forEach((r, i) => { gsap.set(r, { y: G3[i][0], height: G3[i][1] }); gsap.set(r + " .tm", { height: G3[i][2] }); });
      gsap.set(["#st8l", "#st8d"], { transformPerspective: 600 });

      // 1 - the hook: headline and both bars are there from the first frame
      tl.fromTo("#h1 .w", { opacity: 0.6 }, { opacity: 1, duration: 0.3, ease: "none", stagger: ${(0.9 / Math.max(1, c.h1.split(/\s+/).length - 1)).toFixed(3)} }, 0.2);
      tl.fromTo(".hk", { opacity: 1, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: inn }, 0);
      tl.fromTo(["#hkBr", "#hkGuide"], { opacity: 0 }, { opacity: 1, duration: 0.2 }, 1.7);
      tl.fromTo("#hkBr", { scaleY: 1 }, { scaleY: 1.9, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", transformOrigin: "50% 0", immediateRender: false }, 1.8);
      tl.fromTo("#hkBar2", { boxShadow: "0 0 0 0px rgba(255,107,94,0.7)" }, { boxShadow: "0 0 0 26px rgba(255,107,94,0)", duration: 0.8, ease: "power1.out", immediateRender: false }, 2.6);
      tl.set("#hkBar2", { boxShadow: "none" }, 3.42);
      tl.to("#h1", { opacity: 0, y: -16, duration: 0.3, ease: out }, 4.5);
      // 2 - pull back: the two bars become rows 7 and 8 of nine
      hide(["#hkBr", "#hkGuide"], 4.5, 0.2);
      tl.to("#hk1", { y: ${LIST_TOP + 6 * LIST_STEP - 31 - 500}, scale: 0.45, duration: 0.45, ease: io }, 4.8);
      tl.to("#hk2", { y: ${LIST_TOP + 7 * LIST_STEP - 31 - 880}, scale: 0.45, duration: 0.45, ease: io }, 4.8);
      tl.to(".hk", { opacity: 0, duration: 0.2 }, 5.05);
      show("#listCap", 5.0, { y: 10 }, 0.3);
      tl.fromTo(["#l7", "#l8"], { opacity: 0 }, { opacity: 1, duration: 0.25 }, 5.05);
      for (let i = 1; i <= 6; i++) {
        tl.fromTo("#l" + i, { opacity: 0, y: 0 }, { opacity: 1, y: 0, duration: 0.15 }, 5.3 + (i - 1) * 0.12);
        tl.fromTo("#lb" + i, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn }, 5.3 + (i - 1) * 0.12);
      }
      tl.fromTo("#l9", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 6.3);
      tl.fromTo("#lb9", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn }, 6.3);
      tl.fromTo("#lbadge", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 7.2);
      tl.fromTo("#lbr", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn }, 7.3);
      // 3 - the bottom three, and the squad's ask
      hide(["#listCap", "#lbr"], 8.95, 0.2);
      tl.to(".top6", { y: -140, opacity: 0, duration: 0.5, ease: out, stagger: 0.02 }, 9.2);
      hide(["#l7", "#l8", "#l9"], 9.4, 0.2);
      tl.fromTo("#t7", { opacity: 0, y: G3[0][0] + 220 }, { opacity: 1, y: G3[0][0], duration: 0.5, ease: inn }, 9.4);
      tl.fromTo("#t8", { opacity: 0, y: G3[1][0] + 130 }, { opacity: 1, y: G3[1][0], duration: 0.5, ease: inn }, 9.45);
      tl.fromTo("#t9", { opacity: 0, y: G3[2][0] + 60 }, { opacity: 0.5, y: G3[2][0], duration: 0.5, ease: inn }, 9.5);
      tl.fromTo("#say", { opacity: 0, y: -70, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(2)" }, 10.4);
      // 4 - by score alone, the bands agree
      tl.to("#say", { opacity: 0, scale: 0.55, duration: 0.3, ease: out }, 13.2);
      hide("#tbadge", 13.2, 0.2);
      tl.fromTo("#st8q", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 13.35);
      const G4 = [[720, 124, 124], [858, 124, 124], [996, 124, 124]];
      geo(13.3, G4);
      show("#stripCap", 13.5, { y: 10 }, 0.3);
      tl.fromTo(".seg", { opacity: 0, x: ${-dir * 30} }, { opacity: 1, x: 0, duration: 0.3, ease: inn, stagger: 0.1 }, 13.55);
      const MK = { chip: { x: ${px(142) - 32}, y: ${858 + 64 - 32} }, smoke: { x: ${(px(893.25) - 32).toFixed(1)}, y: 540 }, light: { x: ${(px(657.75) - 32).toFixed(1)}, y: 540 } };
      tl.fromTo("#mk", { opacity: 0, scale: 0.4, ...MK.chip }, { opacity: 1, scale: 1, ...MK.chip, duration: 0.2, ease: "back.out(2)" }, 14.2);
      tl.to("#mk", { ...MK.smoke, duration: 0.4, ease: io }, 14.4);
      tl.to("#mk", { ...MK.light, duration: 0.3, ease: io }, 14.82);
      tl.to("#sgL", { borderColor: WARN, backgroundColor: "rgba(242,184,75,0.2)", color: WARN, duration: 0.25 }, 15.05);
      tl.to("#sgL b", { color: WARN, duration: 0.25 }, 15.05);
      tl.fromTo("#mline", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 15.2);
      tl.to("#st8q", { opacity: 0, duration: 0.15 }, 15.4);
      tl.fromTo("#st8l", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 15.45);
      tl.fromTo("#st7l", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 16.4);
      tl.fromTo("#st9s", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 16.55);
      // 5 - sting: the same depth as a notification's wording
      tl.to(["#strip", "#stripCap", "#mk", "#mline"], { opacity: 0, y: "-=20", duration: 0.25, ease: out }, 17.5);
      geo(17.8, [[494, 150, 150], [676, 150, 150], [1012, 124, 124]]);
      tl.to("#t9", { opacity: 0.25, duration: 0.4 }, 17.8);
      tl.to("#t7", { y: 500, duration: 0.3, ease: io }, 18.3);
      tl.to("#t8", { y: 670, duration: 0.3, ease: io }, 18.3);
      tl.fromTo("#brk5", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn }, 18.4);
      tl.fromTo(["#st7l .sm", "#st8l .sm"], { scale: 1 }, { scale: 1.18, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 18.75);
      show("#lightDef", 19.0, { y: 20 }, 0.4);
      // 6 - why the bar is short: the sum
      hide(["#brk5", "#lightDef"], 21.95, 0.2);
      geo(22.2, [[420, 290, 124], [726, 304, 124], [1046, 116, 116]]);
      tl.fromTo("#sg7 .cap", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25, ease: inn }, 22.6);
      tl.fromTo("#sg7 .sx:not(.cap)", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.22, ease: inn, stagger: 0.07 }, 22.8);
      tl.fromTo("#sg8 .sx:not(.wt)", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.22, ease: inn, stagger: 0.07 }, 23.6);
      tl.to("#ipips i", { backgroundColor: BAD, borderColor: BAD, duration: 0.08, stagger: 0.1 }, 24.4);
      tl.to("#big5", { color: BAD, duration: 0.2 }, 24.4);
      tl.fromTo("#wRare", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, 25.0);
      tl.fromTo("#wCat", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, 25.15);
      pop("#big5", 25.2, 1.2);
      tl.fromTo("#tbar8", { backgroundColor: "rgba(255,107,94,0.2)" }, { backgroundColor: "rgba(255,107,94,0.9)", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 25.5);
      tl.to("#sg7", { opacity: 0.5, duration: 0.3 }, 25.9);
      // 7 - sting: multiplication hides rare disasters. Nothing new is drawn but the link.
      tl.to("#t7", { opacity: 0.3, duration: 0.3 }, 26.8);
      tl.to("#ipips i", { boxShadow: "0 0 14px 2px rgba(255,107,94,0.8)", duration: 0.3 }, 26.9);
      tl.fromTo("#rlink", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 27.05);
      tl.fromTo("#tbar8", { scaleY: 1 }, { scaleY: 1.15, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 27.4);
      tl.fromTo("#tbar8", { backgroundColor: "rgba(255,107,94,0.2)" }, { backgroundColor: "rgba(255,107,94,0.9)", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 27.4);
      // 8 - one clause, already in the rule
      hide(["#sg7", "#sg8", "#rlink"], 29.55, 0.2);
      geo(29.8, [[780, 110, 110], [896, 168, 116], [1070, 110, 110]]);
      tl.to("#t7", { opacity: 1, duration: 0.3 }, 29.8);
      tl.to("#t9", { opacity: 0.6, duration: 0.3 }, 29.8);
      show("#cardCap", 30.0, { y: 10 }, 0.3);
      show("#code", 30.0, { y: -40 }, 0.45);
      show("#mini8", 30.25, { y: 10 }, 0.3);
      tl.to("#clause", { opacity: 1, color: C, outlineColor: "rgba(" + CRGB + ", 1)", duration: 0.3 }, 30.5);
      show("#clauseLab", 30.65, { y: 8 }, 0.25);
      ${rtl ? `tl.fromTo("#conn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.12, ease: "none" }, 31.1);
      tl.fromTo("#conn2", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.12, ease: "none" }, 31.22);
      tl.fromTo("#conn3", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.14, ease: "none" }, 31.34);` : `tl.fromTo("#conn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: io }, 31.1);`}
      tl.to("#m5", { boxShadow: "0 0 0 3px " + C, duration: 0.2 }, 31.45);
      pop("#m5", 31.45, 1.35);
      hide(${rtl ? `["#conn", "#conn2", "#conn3"]` : `"#conn"`}, 31.65, 0.2);
      show("#plain", 31.85, { y: 14 }, 0.35);
      // 9 - the flip: the stamp changes, the row does not move
      hide(["#plain", "#cardCap", "#clauseLab", "#mini8"], 34.15, 0.2);
      tl.to("#code", { scale: 0.4, y: -30, opacity: 0, duration: 0.3, ease: out }, 34.4);
      geo(34.4, [[480, 180, 180], [690, 180, 180], [900, 180, 180]]);
      show("#cchip", 34.6, { scale: 0.7 }, 0.3);
      tl.to("#st8l", { rotationX: 90, duration: 0.25, ease: "power1.in" }, 35.0);
      tl.set("#st8l", { opacity: 0 }, 35.25);
      tl.fromTo("#st8d", { opacity: 1, rotationX: -90 }, { opacity: 1, rotationX: 0, duration: 0.25, ease: "power1.out", immediateRender: false }, 35.25);
      tl.to("#t8", { borderColor: C, borderWidth: 3, duration: 0.25 }, 35.25);
      tl.to("#tbar8", { borderColor: C, backgroundColor: "rgba(" + CRGB + ", 0.25)", duration: 0.25 }, 35.25);
      tl.fromTo(".tick", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: inn }, 35.5);
      pop("#tc8", 35.7, 1.15);
      tl.set("#tbadge", { borderColor: C, color: C }, 35.9);
      tl.fromTo("#tbadge", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, 36.0);
      // 10 - widening: the Deep set is four by score and one by override
      hide("#cchip", 37.95, 0.2);
      hide(ROWS, 38.2, 0.25);
      tl.set("#lst8", { display: "inline-block" }, 38.2);
      tl.set("#lb8", { borderColor: C, backgroundColor: "rgba(" + CRGB + ", 0.25)" }, 38.2);
      tl.set("#lbadge", { borderColor: C, color: C }, 38.2);
      tl.set(["#ll7", "#ll9"], { opacity: 0 }, 38.2);
      tl.to("#l8", { opacity: 1, duration: 0.3 }, 38.3);
      tl.to(["#l7", "#l9"], { opacity: 0.3, duration: 0.3 }, 38.3);
      tl.fromTo(".top6", { y: -140, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: inn, immediateRender: false }, 38.25);
      tl.to(["#lb5", "#lb6"], { backgroundColor: "rgba(" + CRGB + ", 0.3)", duration: 0.3 }, 38.7);
      show("#cnt", 38.7, { scale: 0.6 }, 0.25);
      const COUNT = ["1", "2", "3", "${deepByScore}"];
      for (let i = 1; i <= ${deepByScore}; i++) {
        const t = 38.8 + (i - 1) * 0.15;
        tl.to("#lb" + i, { backgroundColor: C, duration: 0.2 }, t);
        tl.to("#ln" + i, { opacity: 1, duration: 0.2 }, t);
        tl.fromTo("#lst" + i, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, t);
        tl.set("#cnt", { textContent: COUNT[i - 1] }, t);
      }
      tl.fromTo("#lst8", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, 38.5);
      tl.set("#cnt", { textContent: "${deepByScore} + 1" }, 39.7);
      tl.fromTo("#l8", { x: 0 }, { x: ${dir * 14}, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 39.7);
      tl.fromTo("#lb8", { boxShadow: "0 0 0 0px rgba(" + CRGB + ", 0.8)" }, { boxShadow: "0 0 0 22px rgba(" + CRGB + ", 0)", duration: 0.7, ease: "power1.out", immediateRender: false }, 39.7);
      tl.set("#lb8", { boxShadow: "none" }, 40.42);
      tl.set("#cnt", { textContent: "${deepByScore} + 1 = ${deepByScore + 1}" }, 40.1);
      pop("#cnt", 40.1, 1.15);
      // 11 - the final frame: built by 43.6 s, then completely still
      hide([".top6", "#cnt"], 41.95, 0.2);
      tl.to(["#l7", "#l8", "#l9"], { y: -330, opacity: 0, duration: 0.4, ease: io }, 42.0);
      show("#f1", 42.15, { y: 120 }, 0.45);
      show("#f2", 43.0, { y: 20 }, 0.3);
      show("#f3", 43.2, { y: 20 }, 0.25);
      show("#f4", 43.4, { y: 12 }, 0.2);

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
  const sc = v.risks.map(([l, i]) => l * i);
  const sum = ([l, i]) => `${l} × ${i} = ${l * i}`;
  const extra = {
    h2: (t) => `${t}\n${c.listCap}\n${sc.join(", ")} · ${c.nCrash}: ${c.rank}`,
    h3: (t) => `${t}\n${sc[6]} ${c.nNotif} · ${sc[7]} ${c.nCrash} · ${sc[8]} ${c.nPdf}\n${c.squad}: ${c.lightQ}`,
    h4: (t) => `${t}\n${c.stripCap}: ${lang === "ar"
      ? `10 ${c.orMore}: ${c.deep} · 7 ${c.orMore}: ${c.standard} · 3 ${c.orMore}: ${c.light} · ${c.below}: ${c.smoke}`
      : `10+ ${c.deep} · 7+ ${c.standard} · 3+ ${c.light} · ${c.below}: ${c.smoke}`}\n${c.nCrash}: ${c.light} (${c.byScore})`,
    h5: (t) => `${t}\n${c.lightDef}`,
    h6: (t) => `${t}\n${c.nNotif}: ${sum(v.risks[6])}\n${c.nCrash}: ${sum(v.risks[7])} (${c.rare} × ${c.cat})`,
    h7: (t) => `${t}\n${sum(v.risks[7])}`,
    h8: (t) => `${t}\n${v.code[0]} ${v.code[1].trim()}\n${c.plain}`,
    h9: (t) => `${t}\n${v.clause}`,
    h10: (t) => `${t}\n4 + 1 = 5: ${c.d1} · ${c.d2} · ${c.d3} · ${c.d4} · ${c.nCrash}`,
  };
  const cues = [[0.1, 4.7, `${c.h1}\n${sc[6]} · ${c.nNotif}\n${sc[7]} · ${c.nCrash}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "rule") {
      cues.push([a + 0.05, 45.5, `${c.ruleA} ${c.ruleB}\n${sc[6]} ${c.nNotif}: ${c.light} · ${sc[7]} ${c.nCrashFull}: ${c.deep} · ${sc[8]} ${c.nPdf}: ${c.smoke}`]);
      cues.push([45.6, D - 0.2, `${c.remedy} (${v.clause})\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, so a line starting with a digit still lays out right to left.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the hook headline over the two bars, 6 above 5, with the red bracket marking the gap.
export const coverAt = 3.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.8, 9.2, 13.2, 17.8, 22.2, 26.8, 29.8, 34.4, 38.2, 42, 45.6, 49.8];
