// Lesson video: Software Testing 0.2, "One cent short. For five weeks. Tests: green."
// Copy, the sum, the stored digits and the test rows live in videos/lessons/testing-0.2.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 50;
// The final frame is completely built by STILL; from there nothing moves, not even the rail.
const STILL = 43;
// Headline beats: [key, start, end]. h11 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4, 8.5], ["h3", 8.5, 12.5], ["h4", 12.5, 16], ["h5", 16, 21], ["h6", 21, 24.5], ["h7", 24.5, 30],
  ["h8", 30, 34], ["h9", 34, 37.5], ["h10", 37.5, 41.5], ["h11", 41.5, null],
];
const TICK = "✓";
const GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b", GREY = "#4a505b";

// ---- The lesson's arithmetic, recomputed at build time ------------------------------------------
// Whole-riyal amounts 1..25,000. The buggy line is round(max(10.0, min(100.0, a * 0.0035)), 2):
// a binary float rounded to cents (exactly, ties to even, as Python's round does). The rule is
// 0.35% rounded half up, clamped to 10.00..100.00, computed here in exact integers.
const N = 25000, COLS = 250, ROWS = 100;
function floatCents(x) {
  const dv = new DataView(new ArrayBuffer(8));
  dv.setFloat64(0, x);
  const bits = dv.getBigUint64(0);
  const e = Number((bits >> 52n) & 0x7ffn) - 1075;
  const m = (bits & ((1n << 52n) - 1n)) | (1n << 52n); // x = m * 2^e exactly
  if (e >= 0) throw new Error("floatCents: unexpected magnitude");
  const num = m * 100n, den = 1n << BigInt(-e);
  let q = num / den;
  const r = num % den;
  if (2n * r > den || (2n * r === den && (q & 1n))) q += 1n;
  return Number(q);
}
const buggyCents = (a) => floatCents(Math.max(10.0, Math.min(100.0, a * 0.0035)));
const ruleCents = (a) => Math.max(1000, Math.min(10000, Math.floor((7 * a + 10) / 20)));
const WRONG = [];
for (let a = 1; a <= N; a++) if (buggyCents(a) !== ruleCents(a)) WRONG.push(a);
if (WRONG.length !== 407 || WRONG[0] !== 2870 || WRONG[WRONG.length - 1] !== 24970) {
  throw new Error(`testing-0.2: expected 407 wrong fees from 2,870 to 24,970, got ${WRONG.length} from ${WRONG[0]} to ${WRONG[WRONG.length - 1]}`);
}
if (!WRONG.every((a) => ruleCents(a) - buggyCents(a) === 1)) throw new Error("testing-0.2: a wrong fee is not exactly one cent under");
if (Math.round(N / WRONG.length) !== 61) throw new Error("testing-0.2: 'about 1 in 61' no longer holds");
if (Math.floor((WRONG[0] - 1) / COLS) !== 11) throw new Error("testing-0.2: the first wrong amount is not in grid row 12");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const toS = rtl ? 1 : -1; // x direction towards the start side
  const ltr = (s) => `<bdi dir="ltr">${esc(s)}</bdi>`;
  // A gloss of several English words, "(regression test).", is revealed as one left-to-right unit,
  // so its words keep their order inside the right-to-left headline.
  const headWords = (s) => s.match(/\([A-Za-z][A-Za-z ]*\)[^\s]*|\S+/g).map((t) => {
    const g = t.match(/^\(([A-Za-z ]+ [A-Za-z ]+)\)(.*)$/);
    return g ? `<span class="w">(<bdi dir="ltr">${esc(g[1])}</bdi>)${esc(g[2])}</span>` : words(t, "w");
  }).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${headWords(c[k])}</h2>`).join("\n        ");

  // The JSON's numbers must be the lesson's numbers.
  if ((3090 * 0.0035).toFixed(20) !== v.stored || String(3090 * 0.0035) !== "10.815") throw new Error("testing-0.2: stored digits do not match 3090 * 0.0035");
  if (v.stored.slice(5, 6) !== "4" || v.stored.slice(6, 18) !== "9".repeat(12)) throw new Error("testing-0.2: stored digits are not 4 then twelve 9s");
  if (buggyCents(3090) !== 1081 || ruleCents(3090) !== 1082) throw new Error("testing-0.2: 3,090 should give 10.81 with the bug and 10.82 by the rule");
  const TESTS = v.tests.map(([a, f]) => {
    const n = Number(a.replace(/,/g, ""));
    if ((ruleCents(n) / 100).toFixed(2) !== f || !WRONG.includes(n)) throw new Error(`testing-0.2: test row ${a} -> ${f} does not hold`);
    return n;
  });

  const digits = (id) => [...v.stored].map((ch, i) => `<span class="sd${i === 5 ? " r4" : i > 5 && i < 18 ? " n9" : ""}${id && i < 5 ? " t0" : ""}${id && i >= 5 ? " t1" : ""}">${ch}</span>`).join("");
  const sum = v.sum.map((t, i) => `<span class="tok">${i === v.sum.length - 1 ? `${esc(t.slice(0, -1))}<span id="five">${esc(t.slice(-1))}</span>` : esc(t)}</span>`).join(" ");
  const tile = (id, n) => `<div class="tile" id="${id}">${ltr(n)}</div>`;
  const badge = [[c.bShown, "10.815"], [c.bStored, "10.81499…"], [c.bCharged, "10.81"]]
    .map(([w, n]) => (rtl ? `${esc(w)} ${ltr(n)}` : `${ltr(n)} ${esc(w)}`)).join(` <i>·</i> `);
  const okChip = (t) => `<span class="ok">${rtl ? `<i class="tk">${TICK}</i> ${esc(t)}` : `${esc(t)} <i class="tk">${TICK}</i>`}</span>`;
  const weeks = [1, 2, 3, 4, 5].map((n) => `<div class="wk"><span>${esc(c.week)}</span><b>${n}</b><i class="tk">${TICK}</i></div>`).join("");
  const trow = ([a, f], i) => `<div class="tr${i === 0 ? " first" : ""}"><bdi dir="ltr">${esc(a)} → ${esc(f)}</bdi><i class="sdot"></i></div>`;
  const cellX = (a) => { const col = (a - 1) % COLS; return (rtl ? COLS - 1 - col : col) * 4; };
  const cellY = (a) => Math.floor((a - 1) / COLS) * 4;
  const rings = TESTS.map((a) => `<i class="ring" style="left:${cellX(a) + 1.5}px;top:${cellY(a) + 1.5}px"></i>`).join("");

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
        --good: ${GOOD}; --bad: ${BAD}; --warn: ${WARN};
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
      #h4 .num { color: var(--bad); }
      #h11 { text-align: center; color: var(--c); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      bdi { white-space: nowrap; }
      /* the top band: one thing at a time */
      .band { left: 72px; right: 72px; top: 380px; display: flex; justify-content: center; }
      .band span { padding: 10px 26px; border-radius: 999px; border: 2px solid var(--line); background: var(--panel); font-size: ${rtl ? 33 : 32}px; font-weight: 600; white-space: nowrap; }
      .band i { font-style: normal; color: var(--muted); }
      #badge span { border-color: rgba(var(--c-rgb), 0.5); }
      /* 1 - the statement and the hook, complete on the first frame */
      #stmt { left: 72px; right: 72px; top: 204px; height: 400px; border-radius: 26px; background: var(--panel); border: 2px solid var(--line); }
      #stmt .cap { position: absolute; top: -24px; ${S}: 34px; padding: 4px 18px; border-radius: 10px; background: #131519; border: 2px solid var(--line); font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); }
      .srow { position: absolute; left: 40px; right: 40px; height: 150px; display: flex; align-items: center; justify-content: space-between; padding-inline-end: ${rtl ? 0 : 196}px; font-size: ${rtl ? 42 : 40}px; font-weight: 600; }
      .srow b { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 116px; direction: ltr; white-space: nowrap; }
      #red1 { display: inline-block; color: var(--bad); }
      #brk { position: absolute; left: ${rtl ? 402 : 714}px; top: 122px; width: 24px; height: 172px; border: 4px solid var(--bad); border-left: none; border-radius: 0 10px 10px 0; }
      #brkL { position: absolute; left: ${rtl ? 440 : 752}px; top: 176px; font-family: "JetBrains Mono", monospace; font-size: 50px; line-height: 64px; color: var(--bad); direction: ltr; white-space: nowrap; }
      #hook { left: 72px; right: 72px; top: 730px; font-size: ${rtl ? 96 : 108}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      #hook .l1 { color: var(--bad); }
      #hook .l3 { color: var(--good); display: flex; align-items: center; gap: 22px; }
      #hook svg { width: 96px; height: 96px; flex: none; }
      /* 2 - the rule and the two answers */
      #rule { left: 72px; right: 72px; top: 476px; padding: 30px 40px 38px; border-radius: 26px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.08); }
      #rule small { display: block; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--c); margin-bottom: 10px; }
      #rule div { font-size: ${rtl ? 60 : 70}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #tiles { left: 72px; right: 72px; top: 810px; height: 260px; display: flex; gap: 28px; transform-origin: 50% 0; }
      .tile { flex: 1; border-radius: 28px; border: 5px solid ${GREY}; background: #15171c; display: flex; align-items: center; justify-content: center; font-family: "JetBrains Mono", monospace; font-size: 112px; }
      #dots { left: 0; right: 0; top: 1124px; display: flex; justify-content: center; gap: 22px; }
      #dots i { width: 24px; height: 24px; border-radius: 50%; background: ${GREY}; display: block; }
      /* 3 - the sum and the number line */
      #sum { left: 0; right: 0; top: 680px; display: flex; justify-content: center; }
      .sumIn { position: relative; font-family: "JetBrains Mono", monospace; font-size: 64px; line-height: 84px; direction: ltr; white-space: pre; }
      .tok { display: inline-block; opacity: 0; }
      #five { display: inline-block; border-bottom: 6px solid transparent; }
      #halfL { position: absolute; right: 0; top: 92px; font-family: ${font}; font-size: ${rtl ? 38 : 36}px; line-height: 50px; font-weight: 600; color: var(--warn); opacity: 0; direction: ${rtl ? "rtl" : "ltr"}; white-space: nowrap; }
      #nl { left: 72px; right: 72px; top: 950px; height: 170px; }
      .nlLine { position: absolute; left: 100px; right: 100px; top: 70px; height: 4px; background: ${GREY}; }
      .ntick { position: absolute; top: 50px; width: 6px; height: 44px; border-radius: 3px; background: var(--ink); }
      #t81 { ${S}: 97px; } #t82 { ${E}: 97px; }
      .nlab { position: absolute; top: 104px; width: 200px; text-align: center; font-family: "JetBrains Mono", monospace; font-size: 48px; line-height: 60px; direction: ltr; }
      #l81 { ${S}: 0; } #l82 { ${E}: 0; }
      #nlRule { position: absolute; top: 0; ${E}: 0; width: 200px; text-align: center; font-size: ${rtl ? 36 : 34}px; line-height: 44px; font-weight: 800; color: var(--good); opacity: 0; }
      #dot { position: absolute; left: 50%; margin-left: -17px; top: 55px; width: 34px; height: 34px; border-radius: 50%; background: var(--warn); box-shadow: 0 0 0 6px rgba(242,184,75,0.25); }
      #sweepG { position: absolute; top: 68px; height: 8px; border-radius: 4px; background: var(--good); ${S}: 50%; width: 368px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #sweepR { position: absolute; top: 68px; height: 8px; border-radius: 4px; background: var(--bad); ${S}: 100px; width: 322px; transform-origin: ${rtl ? "0" : "100%"} 50%; }
      #nlNote { position: absolute; top: 112px; left: 210px; right: 210px; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 44px; font-weight: 600; color: var(--muted); opacity: 0; }
      /* 4-5 - what the screen shows, what is stored */
      #panels { left: 72px; right: 72px; top: 600px; height: 430px; opacity: 1; }
      .pn { position: absolute; left: 0; right: 0; border-radius: 18px; border: 3px solid ${GREY}; background: #0e1014; opacity: 0; }
      #pn1 { top: 0; height: 180px; } #pn2 { top: 204px; height: 226px; border-style: dashed; border-color: #3a3f49; }
      .pbar { height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 22px; border-bottom: 2px solid var(--line); direction: ltr; }
      .pbar .pd { display: flex; gap: 10px; } .pbar .pd i { width: 14px; height: 14px; border-radius: 50%; background: ${GREY}; display: block; }
      .pbar .ttl { font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); white-space: nowrap; direction: ${rtl ? "rtl" : "ltr"}; }
      #suffix { opacity: 0; }
      .pval { position: relative; padding: 18px 24px 0; font-family: "JetBrains Mono", monospace; font-size: 62px; line-height: 80px; direction: ltr; text-align: left; white-space: nowrap; }
      .sd.r4 { color: var(--bad); display: inline-block; } .sd.n9 { color: var(--warn); }
      #pn2 .sd { opacity: 0; }
      #cur { position: absolute; left: calc(24px + 5ch + 6px); top: 28px; width: 8px; height: 60px; background: var(--ink); opacity: 0; }
      .pcap { padding: 2px 24px 0; font-size: ${rtl ? 33 : 32}px; line-height: 44px; font-weight: 600; color: var(--muted); text-align: ${S}; opacity: 0; }
      #guide { position: absolute; left: 230px; top: 148px; width: 4px; height: 136px; border-radius: 2px; background: var(--bad); opacity: 0; transform-origin: 50% 0; }
      /* 6 - the line of code */
      #codeCard { left: 72px; right: 72px; top: 580px; border-radius: 22px; background: #0e1014; border: 2px solid var(--line); padding: 62px 38px 54px; }
      #codeCard .cap { position: absolute; top: -26px; ${S}: 30px; padding: 4px 18px; border-radius: 10px; background: #131519; border: 2px solid var(--line); font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); }
      #codeLine { font-family: "JetBrains Mono", monospace; font-size: 44px; line-height: 64px; direction: ltr; text-align: left; white-space: pre; color: #c9cdd4; }
      #frag { display: inline-block; border-bottom: 6px solid transparent; }
      #okChips { left: 72px; right: 72px; top: 880px; display: flex; flex-direction: column; align-items: center; gap: 26px; opacity: 1; }
      .ok { padding: 18px 40px; border-radius: 22px; border: 4px solid var(--good); background: rgba(108,196,160,0.1); color: var(--good); font-size: ${rtl ? 50 : 52}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      /* 7 - 25,000 amounts on one canvas */
      #gridWrap { position: absolute; left: 40px; top: 500px; width: 1000px; height: 400px; opacity: 0; transform-origin: 50% 0; }
      #gridWrap canvas { display: block; width: 1000px; height: 400px; }
      .ring { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%; border: 6px solid var(--good); opacity: 0; display: block; }
      .glab { font-family: "JetBrains Mono", monospace; font-size: 32px; line-height: 40px; color: var(--muted); direction: ltr; white-space: nowrap; }
      #gl1 { ${S}: 40px; top: 454px; } #gl2 { ${E}: 40px; top: 908px; }
      #cnt { left: 72px; right: 72px; top: 962px; text-align: center; }
      .cbig { display: flex; justify-content: center; align-items: baseline; gap: 26px; font-size: ${rtl ? 60 : 60}px; font-weight: 800; line-height: 130px; }
      #cnum { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 128px; color: var(--warn); direction: ltr; min-width: 240px; text-align: center; display: inline-block; }
      .csub { font-size: ${rtl ? 37 : 36}px; line-height: 50px; font-weight: 600; color: var(--muted); }
      #oneIn { font-size: ${rtl ? 50 : 52}px; line-height: 72px; font-weight: 800; color: var(--c); opacity: 0; }
      /* 8 - what the tests covered */
      #gcorner { ${E}: 165px; top: 768px; font-size: ${rtl ? 33 : 32}px; line-height: 40px; font-weight: 600; color: var(--warn); white-space: nowrap; }
      #brkA { left: 538px; top: 772px; width: 4px; height: 50px; background: var(--bad); border-radius: 2px; }
      #brkT { left: 300px; right: 300px; top: 826px; text-align: center; font-size: ${rtl ? 38 : 38}px; line-height: 50px; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #brkB { left: 538px; top: 880px; width: 4px; height: 26px; background: var(--bad); border-radius: 2px; }
      #bar { left: 72px; right: 72px; top: 910px; height: 170px; display: flex; gap: 10px; opacity: 1; }
      .seg { flex: 0 0 250px; border-radius: 16px; border: 3px solid ${GREY}; background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: ${rtl ? 33 : 32}px; line-height: 1.25; font-weight: 600; text-align: center; opacity: 0; padding: 0 8px; }
      .seg.mid { flex: 1; }
      .seg .tk { font-size: 54px; line-height: 60px; opacity: 0; }
      #never { font-weight: 800; color: var(--bad); opacity: 0; font-size: ${rtl ? 37 : 36}px; }
      .sub { top: 1090px; width: 250px; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 40px; font-weight: 600; color: var(--muted); }
      #sub1 { ${S}: 72px; } #sub3 { ${E}: 72px; }
      /* 9 - five green weeks, then Finance */
      #wkL { left: 72px; right: 72px; top: 610px; font-size: ${rtl ? 42 : 42}px; line-height: 56px; font-weight: 800; color: var(--good); text-align: ${S}; }
      #weeks { left: 72px; right: 72px; top: 686px; height: 216px; display: flex; gap: 10px; opacity: 1; }
      .wk { flex: 0 0 132px; border-radius: 18px; border: 3px solid ${GREY}; background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: ${rtl ? 31 : 30}px; line-height: 40px; font-weight: 600; opacity: 0; }
      .wk b { font-family: "Inter", sans-serif; font-size: 46px; line-height: 52px; font-weight: 800; }
      .wk .tk { font-size: 52px; line-height: 58px; }
      .wk.fin { flex: 1; border-color: var(--bad); background: rgba(255,107,94,0.1); font-size: ${rtl ? 33 : 34}px; gap: 14px; }
      .wk.fin b { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 60px; line-height: 70px; color: var(--bad); direction: ltr; }
      /* 10 - the regression tests */
      #tests { left: 72px; right: 72px; top: 610px; display: flex; flex-direction: column; gap: 12px; }
      .tgroup { display: flex; flex-direction: column; gap: 12px; padding-inline-start: 18px; border-inline-start: 5px solid ${GREY}; border-radius: 10px; }
      .tr { height: 94px; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; justify-content: space-between; padding: 0 30px; font-family: "JetBrains Mono", monospace; font-size: 52px; opacity: 0; }
      .tr.first { border: 3px solid var(--c); }
      .sdot { width: 38px; height: 38px; border-radius: 50%; border: 4px solid ${GREY}; display: block; flex: none; }
      .status { left: 72px; right: 72px; top: 1046px; text-align: center; font-size: ${rtl ? 44 : 46}px; line-height: 60px; font-weight: 800; }
      #stA { color: var(--bad); } #stB { color: var(--good); } #stA .num, #stB .num { color: inherit; }
      /* 11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 366 : 352}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 16 : 20}px; }
      #final > * { opacity: 0; }
      .pic { align-self: stretch; }
      .picCard { border-radius: 20px; background: #0e1014; border: 2px solid var(--line); padding: 14px 24px 16px; display: grid; grid-template-columns: auto 1fr; column-gap: 22px; align-items: center; }
      .picCard .lb { font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .picCard .vl { position: relative; font-family: "JetBrains Mono", monospace; font-size: 50px; line-height: 62px; direction: ltr; text-align: left; white-space: nowrap; }
      .picCard .g { position: absolute; left: calc(5.5ch - 2px); top: 52px; width: 4px; height: 20px; border-radius: 2px; background: var(--bad); display: block; }
      .res { margin-top: ${rtl ? 6 : 10}px; text-align: center; font-size: ${rtl ? 40 : 40}px; line-height: 52px; font-weight: 800; }
      .res b { font-family: "JetBrains Mono", monospace; font-weight: 500; }
      .res .arr { font-family: "Inter", sans-serif; color: var(--muted); }
      .nrow { align-self: stretch; display: flex; align-items: center; gap: 24px; }
      .nrow canvas { flex: none; width: 350px; height: 140px; border-radius: 6px; display: block; }
      .nrow span { font-size: ${rtl ? 35 : 35}px; line-height: 1.3; font-weight: 600; text-wrap: balance; }
      .rem { align-self: stretch; display: flex; align-items: center; gap: 18px; padding: 14px 24px; border-radius: 18px; border: 3px solid var(--good); background: rgba(108,196,160,0.1); font-size: ${rtl ? 34 : 35}px; line-height: 1.3; font-weight: 600; }
      .rem .tk { font-size: 46px; }
      .rem span { text-wrap: balance; }
      .ask { align-self: stretch; text-align: center; padding: 18px 24px; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 41 : 42}px; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 10px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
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

        <div class="abs band" id="chip"><span>${esc(c.chip)} <i>·</i> ${ltr(v.amount)}</span></div>
        <div class="abs band" id="badge"><span>${badge}</span></div>

        <div class="abs" id="stmt">
          <div class="cap">${esc(c.stmtCap)}</div>
          <div class="srow" style="top:46px"><span>${esc(c.published)}</span><b>10.82</b></div>
          <div class="srow" style="top:222px"><span>${esc(c.chargedFee)}</span><b>10.8<span id="red1">1</span></b></div>
          <div id="brk"></div>
          <div id="brkL">-0.01</div>
        </div>
        <div class="abs" id="hook">
          <div class="l1">${esc(c.hook1)}</div>
          <div>${esc(c.hook2)}</div>
          <div class="l3"><span>${esc(c.hook3)}</span><svg viewBox="0 0 24 24"><path id="hookTick" d="M4 12.8l5.2 5.2L20 6.5" fill="none" stroke="${GOOD}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/></svg></div>
        </div>

        <div class="abs" id="rule"><small>${esc(c.ruleLabel)}</small><div>${iso(c.rule)}</div></div>
        <div class="abs" id="tiles">${tile("tA", "10.81")}${tile("tB", "10.82")}</div>
        <div class="abs" id="dots"><i></i><i></i><i></i></div>

        <div class="abs" id="sum" style="opacity:1"><div class="sumIn">${sum}<span id="halfL">${esc(c.half)}</span></div></div>
        <div class="abs" id="nl">
          <div class="nlLine"></div>
          <div id="sweepG"></div><div id="sweepR"></div>
          <div class="ntick" id="t81"></div><div class="ntick" id="t82"></div>
          <div class="nlab" id="l81">10.81</div><div class="nlab" id="l82">10.82</div>
          <div id="nlRule">${esc(c.theRule)}</div>
          <div id="dot"></div>
          <div id="nlNote">${esc(c.note)}</div>
        </div>

        <div class="abs" id="panels">
          <div class="pn" id="pn1">
            <div class="pbar"><span class="pd"><i></i><i></i><i></i></span><span class="ttl">${esc(c.p1)}</span></div>
            <div class="pval">10.815</div>
          </div>
          <div class="pn" id="pn2">
            <div class="pbar"><span class="pd"><i></i><i></i><i></i></span><span class="ttl">${esc(c.p2)}<span id="suffix"> · ${esc(c.p2b)}</span></span></div>
            <div class="pval">${digits(true)}<i id="cur"></i></div>
            <div class="pcap" id="pcap">${iso(c.pcap)}</div>
          </div>
          <div id="guide"></div>
        </div>

        <div class="abs" id="codeCard"><div class="cap">${esc(c.codeCap)}</div><div id="codeLine">${esc(v.code[0])}<span id="frag">${esc(v.code[1])}</span>${esc(v.code[2])}</div></div>
        <div class="abs" id="okChips">${okChip(c.ok1)}${okChip(c.ok2)}</div>

        <div id="gridWrap"><canvas id="grid" width="1000" height="400"></canvas>${rings}</div>
        <div class="abs glab" id="gl1">1 QAR</div>
        <div class="abs glab" id="gl2">25,000 QAR</div>
        <div class="abs" id="cnt">
          <div class="cbig"><span id="cnum">0</span><span>${iso(c.ofTotal)}</span></div>
          <div class="csub">${esc(c.counterSub)}</div>
          <div id="oneIn">${iso(c.oneIn)}</div>
        </div>

        <div class="abs" id="gcorner">${iso(c.gridCorner)}</div>
        <div class="abs" id="brkA"></div>
        <div class="abs" id="brkT">${iso(c.bracket)}</div>
        <div class="abs" id="brkB"></div>
        <div class="abs" id="bar">
          <div class="seg"><i class="tk" id="sk1">${TICK}</i><span>${esc(c.seg1)}</span></div>
          <div class="seg mid" id="segMid"><span>${iso(c.seg2)}</span><span id="never">${esc(c.seg2b)}</span></div>
          <div class="seg"><i class="tk" id="sk3">${TICK}</i><span>${esc(c.seg3)}</span></div>
        </div>
        <div class="abs sub" id="sub1">${iso(c.seg1sub)}</div>
        <div class="abs sub" id="sub3">${iso(c.seg3sub)}</div>

        <div class="abs" id="wkL">${esc(c.weekLabel)}</div>
        <div class="abs" id="weeks">${weeks}<div class="wk fin" id="wkFin"><span>${esc(c.finance)}</span><b>-0.01</b></div></div>

        <div class="abs" id="tests">${trow(v.tests[0], 0)}<div class="tgroup">${v.tests.slice(1).map((t, i) => trow(t, i + 1)).join("")}</div></div>
        <div class="abs status" id="stA">${iso(c.statusA)}</div>
        <div class="abs status" id="stB">${iso(c.statusB)}</div>

        <div id="final">
          <div class="pic" id="f1">
            <div class="picCard">
              <span class="lb">${esc(c.fShown)}</span><span class="vl">10.815<i class="g"></i></span>
              <span class="lb">${esc(c.fStored)}</span><span class="vl">${digits(false)}</span>
            </div>
            <div class="res"><span class="arr">${rtl ? "←" : "→"}</span> ${esc(c.fCharged)} <b style="color:${BAD}">10.81</b>${esc(c.fNot)} <b style="color:${GOOD}">10.82</b></div>
          </div>
          <div class="nrow" id="f2"><canvas id="gridF" width="1000" height="400"></canvas><span>${rtl ? c.fNumbers.split(" · ").map(iso).join("<br>") : iso(c.fNumbers)}</span></div>
          <div class="rem" id="f3"><i class="tk">${TICK}</i><span>${esc(c.remedy)}</span></div>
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
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);

      // The grid: 25,000 cells, one per whole-riyal amount, on one canvas. Wrong-fee cells are
      // computed at build time (${WRONG.length} of them, first ${WRONG[0]}, last ${WRONG[WRONG.length - 1]}).
      const WRONG = ${JSON.stringify(WRONG)}, N = ${N}, COLS = ${COLS}, RTL = ${rtl};
      const cx = (i) => { const col = i % COLS; return (RTL ? COLS - 1 - col : col) * 4; };
      const cy = (i) => Math.floor(i / COLS) * 4;
      function paint(cv, upto, scanning) {
        const g = cv.getContext("2d");
        g.clearRect(0, 0, 1000, 400);
        g.shadowBlur = 0;
        g.fillStyle = "#2c3038";
        for (let i = 0; i < N; i++) g.fillRect(cx(i), cy(i), 3, 3);
        if (scanning && upto > 0 && upto < N) {
          const row = Math.floor((upto - 1) / COLS);
          g.fillStyle = "rgba(236,233,227,0.5)";
          for (let i = row * COLS; i < upto; i++) g.fillRect(cx(i), cy(i), 3, 3);
        }
        g.shadowColor = "rgba(242,184,75,0.9)";
        g.shadowBlur = 2;
        g.fillStyle = "${WARN}";
        let n = 0;
        for (const a of WRONG) { if (a > upto) break; g.fillRect(cx(a - 1), cy(a - 1), 3, 3); n++; }
        g.shadowBlur = 0;
        return n;
      }
      const gridCv = document.getElementById("grid"), cnum = document.getElementById("cnum");
      // A property with a setter, so the picture follows the playhead however it is moved.
      const scan = { _p: 0 };
      Object.defineProperty(scan, "p", { get() { return this._p; }, set(p) { this._p = p; cnum.textContent = String(paint(gridCv, Math.round(p * N), true)); } });
      scan.p = 0;
      paint(document.getElementById("gridF"), N, false);

      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: STILL, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the statement and the hook: complete on the first frame, only the cent and the tick move
      tl.set(["#stmt", "#hook"], { opacity: 1 }, 0);
      tl.to("#red1", { scale: 1.25, duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.5);
      tl.to("#red1", { scale: 1.25, duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 1.3);
      tl.set("#hookTick", { attr: { "stroke-dashoffset": 1 } }, 1.8);
      tl.to("#hookTick", { attr: { "stroke-dashoffset": 0 }, duration: 0.4, ease: "power2.out" }, 1.81);
      hide("#hook", 3.7);
      tl.to("#stmt", { opacity: 0, scale: 0.6, y: -60, duration: 0.25, ease: out }, 3.72);
      // 2 - your turn: the transfer, the rule, two answers
      show("#chip", 4.05, { scale: 0.7 }, 0.35);
      show("#rule", 4.8, { y: 60 }, 0.45);
      show("#tiles", 5.8, { y: 40 }, 0.4);
      tl.to("#tA", { rotation: 3, duration: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" }, 6.2);
      tl.to("#tB", { rotation: -3, duration: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" }, 6.6);
      tl.set("#dots", { opacity: 1 }, 6.8);
      [0, 1, 2].forEach((i) => tl.to("#dots i:nth-child(" + (i + 1) + ")", { backgroundColor: "${v.color}", scale: 1.25, duration: 0.2 }, 6.85 + i * 0.5));
      hide("#dots", 8.15);
      tl.to("#rule", { opacity: 0, x: ${toS * 120}, duration: 0.25, ease: out }, 8.2);
      // 3 - exactly half a cent: the rule says 10.82
      tl.to("#tiles", { scale: 0.42, y: -350, duration: 0.4, ease: "power2.inOut" }, 8.5);
      tl.fromTo(".tok", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.2, ease: inn, stagger: 0.14 }, 8.7);
      tl.to("#five", { borderBottomColor: "${WARN}", color: "${WARN}", duration: 0.25 }, 9.7);
      tl.fromTo("#halfL", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 9.8);
      tl.set(["#sweepG", "#sweepR"], { scaleX: 0 }, 0);
      show("#nl", 10.3, { y: 20 }, 0.4);
      tl.fromTo("#dot", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 10.5);
      tl.to("#dot", { x: ${-toS * 368}, duration: 0.4, ease: "power2.inOut" }, 11.0);
      tl.to("#sweepG", { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 11.0);
      tl.to(["#t82", "#dot"], { backgroundColor: "${GOOD}", duration: 0.2 }, 11.3);
      tl.to("#dot", { boxShadow: "0 0 0 6px rgba(108,196,160,0.25)", duration: 0.2 }, 11.3);
      tl.to("#l82", { color: "${GOOD}", duration: 0.2 }, 11.3);
      tl.fromTo("#nlRule", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, ease: inn }, 11.3);
      tl.to("#tB", { backgroundColor: "rgba(108,196,160,0.28)", borderColor: "${GOOD}", color: "${GOOD}", duration: 0.3 }, 11.4);
      tl.to("#tA", { opacity: 0.3, duration: 0.3 }, 11.4);
      // 4 - the surprise: the code charged 10.81
      tl.to("#tB", { backgroundColor: "#15171c", borderColor: "${GREY}", color: "#ece9e3", duration: 0.35 }, 12.6);
      tl.to("#tA", { opacity: 1, borderColor: "${BAD}", color: "${BAD}", duration: 0.2 }, 12.6);
      tl.to("#tA", { x: 8, duration: 0.05, yoyo: true, repeat: 7, ease: "sine.inOut" }, 12.8);
      hide("#sum", 12.6);
      tl.to("#nl", { opacity: 0.25, y: 110, duration: 0.4, ease: "power2.inOut" }, 12.7);
      tl.set("#panels", { opacity: 1 }, 13.3);
      show("#pn1", 13.4, { y: 20 }, 0.4);
      show("#pn2", 14.6, { y: 20 }, 0.4);
      tl.fromTo("#pn2 .t0", { opacity: 0 }, { opacity: 1, duration: 0.05, stagger: 0.09 }, 14.95);
      [15.45, 15.7, 15.95].forEach((t, i) => tl.set("#cur", { opacity: i % 2 ? 0 : 1 }, t));
      tl.set("#cur", { opacity: 1 }, 15.98);
      // 5 - what is stored: a 4 under the 5
      hide(["#tiles", "#chip"], 16.0);
      hide("#nl", 16.0);
      tl.to("#panels", { y: -130, duration: 0.4, ease: "power2.inOut" }, 16.0);
      tl.set("#cur", { opacity: 0 }, 16.18);
      tl.fromTo("#pn2 .t1", { opacity: 0 }, { opacity: 1, duration: 0.06, stagger: 0.1 }, 16.2);
      tl.to("#pn2 .r4", { x: 5, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut" }, 16.28);
      tl.fromTo("#guide", { opacity: 0, scaleY: 0 }, { opacity: 0.85, scaleY: 1, duration: 0.3, ease: inn }, 16.4);
      tl.to("#pcap", { opacity: 1, duration: 0.3 }, 18.2);
      tl.to("#suffix", { opacity: 1, duration: 0.3 }, 18.2);
      // the number line again, reset while hidden: the dot now sits just short of the midpoint
      tl.set("#nl", { y: 30 }, 16.4);
      tl.set("#dot", { x: ${toS * 46}, backgroundColor: "${WARN}", boxShadow: "0 0 0 6px rgba(242,184,75,0.25)" }, 16.4);
      tl.set("#sweepG", { scaleX: 0 }, 16.4);
      tl.set("#t82", { backgroundColor: "#ece9e3" }, 16.4);
      tl.set("#l82", { color: "#ece9e3" }, 16.4);
      tl.set("#nlRule", { opacity: 0 }, 16.4);
      tl.to("#nl", { opacity: 1, duration: 0.35, ease: inn }, 18.8);
      tl.to("#nlNote", { opacity: 1, duration: 0.3 }, 19.0);
      tl.to("#nlNote", { opacity: 0, duration: 0.15 }, 19.3);
      tl.to("#dot", { x: ${toS * 368}, duration: 0.4, ease: "power2.in" }, 19.4);
      tl.to("#sweepR", { scaleX: 1, duration: 0.4, ease: "power2.in" }, 19.4);
      tl.to(["#t81", "#dot"], { backgroundColor: "${BAD}", duration: 0.2 }, 19.75);
      tl.to("#dot", { boxShadow: "0 0 0 6px rgba(255,107,94,0.25)", duration: 0.2 }, 19.75);
      tl.to("#l81", { color: "${BAD}", duration: 0.2 }, 19.75);
      tl.to("#nlNote", { opacity: 1, duration: 0.2 }, 19.85);
      // 6 - one line, and it passed review
      tl.to("#panels", { opacity: 0, scale: 0.7, y: -260, duration: 0.25, ease: out }, 20.7);
      hide("#nl", 20.7);
      show("#badge", 21.0, { scale: 0.7 }, 0.35);
      show("#codeCard", 21.3, { y: 60 }, 0.45);
      tl.fromTo(".ok", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)", stagger: 0.4 }, 22.3);
      tl.to("#frag", { borderBottomColor: "${BAD}", color: "${BAD}", duration: 0.3 }, 23.4);
      // 7 - the proof: 25,000 amounts, 407 wrong fees
      tl.to("#codeCard", { opacity: 0, scale: 0.8, duration: 0.25, ease: out }, 24.2);
      hide(".ok", 24.2);
      tl.to("#gridWrap", { opacity: 1, duration: 0.4, ease: inn }, 24.7);
      show(["#gl1", "#gl2"], 24.9, { y: 0 }, 0.3);
      show("#cnt", 25.1, { y: 20 }, 0.3);
      tl.fromTo(scan, { p: 0 }, { p: 1, duration: 2.4, ease: "none" }, 25.4);
      tl.fromTo("#cnum", { scale: 1 }, { scale: 1.12, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 27.8);
      tl.fromTo("#oneIn", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: inn }, 28.3);
      // 8 - what the tests covered: the two ends, never the band between
      hide(["#gl1", "#gl2", "#cnt"], 29.7);
      tl.to("#gridWrap", { scale: 0.75, y: -40, duration: 0.4, ease: "power2.inOut" }, 30.0);
      show("#gcorner", 30.35, { y: 0 }, 0.3);
      tl.set("#bar", { opacity: 1 }, 30.2);
      tl.fromTo(".seg", { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn, stagger: 0.12, transformOrigin: "${rtl ? "100%" : "0%"} 50%" }, 30.3);
      tl.fromTo("#sk1", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.3, ease: "bounce.out" }, 30.7);
      show("#sub1", 30.8, { y: 0 }, 0.25);
      tl.fromTo("#sk3", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.3, ease: "bounce.out" }, 30.9);
      show("#sub3", 31.0, { y: 0 }, 0.25);
      tl.to("#segMid", { borderColor: "${BAD}", borderStyle: "dashed", backgroundColor: "rgba(255,107,94,0.08)", duration: 0.25 }, 31.2);
      tl.to("#never", { opacity: 1, duration: 0.25 }, 31.25);
      tl.fromTo(["#brkB", "#brkA"], { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn, stagger: 0.1, transformOrigin: "50% 100%" }, 31.7);
      show("#brkT", 31.8, { y: 0 }, 0.3);
      // 9 - the sting: five green weeks, then Finance
      hide(["#bar", "#sub1", "#sub3", "#brkA", "#brkT", "#brkB", "#gcorner"], 33.7);
      tl.to("#gridWrap", { opacity: 0, duration: 0.3 }, 34.0);
      tl.set("#weeks", { opacity: 1 }, 34.1);
      show("#wkL", 34.15, { y: 0 }, 0.3);
      tl.fromTo("#weeks .wk:not(.fin)", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.2 }, 34.3);
      tl.fromTo("#wkFin", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 35.6);
      // 10 - the remedy: a regression test for the class of input
      hide(["#wkL", "#weeks", "#badge"], 37.2);
      tl.to("#gridWrap", { opacity: 1, scale: 0.5, y: -120, duration: 0.4, ease: "power2.inOut" }, 37.5);
      tl.set("#tests", { opacity: 1 }, 37.7);
      tl.fromTo(".tr", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.12 }, 37.8);
      tl.to(".sdot", { backgroundColor: "${BAD}", borderColor: "${BAD}", duration: 0.2 }, 38.5);
      show("#stA", 38.5, { y: 0 }, 0.25);
      hide("#stA", 39.6, 0.18);
      tl.to(".sdot", { backgroundColor: "${GOOD}", borderColor: "${GOOD}", duration: 0.2 }, 39.8);
      show("#stB", 39.8, { y: 0 }, 0.25);
      tl.fromTo(".ring", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn, stagger: 0.06 }, 40.1);
      // 11 - the final frame: built by ${STILL} s, then nothing moves
      hide(["#tests", "#stB", "#gridWrap"], 41.2);
      ["#f1", "#f2", "#f3", ["#f4", "#f5"]].forEach((s, i) => show(s, 41.9 + i * 0.25, { y: 20 }, 0.3));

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
  // In a right-to-left caption player a bare "-0.01" or "3,090 → 10.82" reorders, so the Arabic
  // file wraps those left-to-right runs in an isolate (U+2066 … U+2069), as TRANSLATING.md prescribes.
  const lri = (s) => (lang === "ar" ? `\u2066${s}\u2069` : s);
  const tests = v.tests.map(([a, f]) => lri(`${a} → ${f}`)).join(" · ");
  const extra = {
    h2: (t) => `${t}\n${c.chip} · ${v.amount}\n${c.ruleLabel}: ${c.rule}`,
    h3: (t) => `${t}\n${v.sum.join(" ")}`,
    h4: (t) => `${t}\n${c.p1}: 10.815`,
    h5: (t) => `${t}\n${c.p2} · ${c.p2b}: ${v.stored}`,
    h6: (t) => `${t}\n${c.codeCap}: ${v.code.join("")}\n${c.ok1} ${TICK} · ${c.ok2} ${TICK}`,
    h7: (t) => `${t}\n407 ${c.ofTotal} ${c.counterSub} · ${c.oneIn}`,
    h8: (t) => `${t}\n${c.seg1} ${TICK} · ${c.seg2}: ${c.seg2b} · ${c.seg3} ${TICK}\n${c.bracket}`,
    h9: (t) => `${t}\n${c.weekLabel}: ${c.week} 1-5 ${TICK} · ${c.finance} ${lri("-0.01")}`,
    h10: (t) => `${t}\n${tests}\n${c.statusA} · ${c.statusB}`,
  };
  const cues = [[0.1, 3.9, `${c.stmtCap}: ${c.published} 10.82 · ${c.chargedFee} 10.81\n${c.hook1} ${c.hook2} ${c.hook3}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h11") {
      cues.push([a + 0.05, 44.4, `${c[k]}\n${c.fShown} 10.815 · ${c.fStored} ${v.stored}\n${c.fNumbers}`]);
      cues.push([44.5, D - 0.2, `${c.remedy}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the one-cent gap on the statement with the hook and its green tick beneath.
export const coverAt = 2.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4, 8.5, 12.5, 16, 21, 24.5, 30, 34, 37.5, 41.5, 44.5, 50];
