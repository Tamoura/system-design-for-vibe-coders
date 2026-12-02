// Lesson video: Software Testing 7.3, "Asked in Arabic. No answer."
// Copy lives in videos/lessons/testing-7.3.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 47;
// Headline beats: [key, start, end]. The hook (beat 1), the three-step headline (h2) and the
// two-step headline (h5) are built by hand; beat 8 (32-36) has no headline, the stamp takes its
// place; "rule" is the final frame's rule and stays to the end.
const HEADS = [["h3", 9, 13], ["h4", 13, 17.5], ["h6", 21.7, 26.5], ["h7", 26.5, 32], ["rule", 36, null]];
const TICK = "✓", DASH = "—";
// Mechanism lanes, in flow units from the start edge: start zone 0-368, retriever 368-568, end zone 568-936.
const ZONE = 368, BOXW = 200;
const AR_PILL_W = { 0: 90, 1: 104, 2: 140 }, PILL_GAP = 10;

// Whole words only. Latin runs inside Arabic (a gloss in parentheses, a number) become one
// left-to-right island, so "(retriever)" is never split or reordered.
const hw = (s, cls, hi) => {
  const out = [];
  for (const t of String(s).split(/\s+/)) {
    const last = out[out.length - 1];
    if (last && /^\([A-Za-z]/.test(last) && !/\)/.test(last)) out[out.length - 1] = last + " " + t;
    else out.push(t);
  }
  return out.map((t) => {
    const m = t.match(/^(.*?)([(A-Za-z0-9][\x21-\x7e ]*[A-Za-z0-9)]|[A-Za-z0-9])(.*)$/);
    const inner = m ? `${esc(m[1])}<bdi dir="ltr">${esc(m[2])}</bdi>${esc(m[3])}` : esc(t);
    return `<span class="${cls}${hi && t.includes(hi) ? " hi" : ""}">${inner}</span>`;
  }).join(" ");
};
// Plain strings: numbers and Latin runs in a left-to-right isolate (Arabic build only).
const mixAr = (s) => esc(s).replace(/\(?[A-Za-z0-9][\x21-\x7e ]*[A-Za-z0-9)%]|[A-Za-z0-9]/g, (m) => `<bdi dir="ltr">${m}</bdi>`);

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const sx = rtl ? -1 : 1;
  const T = (s) => (rtl ? mixAr(s) : esc(s));
  const num = (n) => `<bdi dir="ltr">${n}</bdi>`;
  const count = (n) => `${n} ${esc(c.of)} ${num(3)}`;
  const QM = rtl ? "؟" : "?";
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${hw(c[k], "w", k === "rule" ? c.ruleHi : null)}</h2>`).join("\n        ");
  const h2 = c.h2.map((t, i) => `<span class="s3" id="s3${i}">${esc(t)}${rtl || i === 2 ? `<span class="sd" id="sd${i}"></span>` : ""}</span>`).join(" ");
  const hook = rtl ? hw(c.hook, "hk") : c.hook.split(/(?<=\.)\s+/).map((p) => `<span class="s">${hw(p, "hk")}</span>`).join("");
  const squares = (cls, id) => Array.from({ length: 24 }, (_, i) => `<span class="${cls}${i < 18 ? " on" : ""}"${id ? ` id="${id}${i}"` : ""}></span>`).join("");
  const ticks3 = (cls) => [0, 1, 2].map((i) => `<span class="tk ${cls}" ${cls === "ct" ? `id="ct${i}"` : ""}>${TICK}</span>`).join(" ");
  const dashes3 = `<span class="ds">${DASH}</span> <span class="ds">${DASH}</span> <span class="ds">${DASH}</span>`;
  const ROW_TOP = 484, ROW_PITCH = 192, ROW_H = 176;
  const enRows = v.enRows.map((q, i) => `<div class="qrow en" id="re${i}" style="top:${ROW_TOP + i * ROW_PITCH}px"><div class="slot"><span class="tk big" id="se${i}">${TICK}</span></div><div class="qt lat" dir="ltr">${esc(q)}</div></div>`).join("");
  const arRows = v.arRows.map((q, i) => `<div class="qrow ar" id="ra${i}" style="top:${ROW_TOP + i * ROW_PITCH}px"><div class="qt arab" dir="rtl">${esc(q)}</div><div class="slot"><span class="qm" id="qa${i}">${QM}</span><span class="dm" id="da${i}"><span class="ds">${DASH}</span><small>${esc(c.declined)}</small></span></div></div>`).join("");
  const gutter = [0, 1, 2].map((i) => `<div class="gut mono" id="g${i}" style="top:${ROW_TOP + i * ROW_PITCH + ROW_H / 2 - 26}px">${i + 1}</div>`).join("");
  // Arabic word pills: the first word of the question sits on the right in both builds.
  const order = rtl ? [0, 1, 2] : [2, 1, 0]; // by distance from the start edge, nearest first
  let u = ZONE - 7 - order.reduce((a, k) => a + AR_PILL_W[k], 0) - 2 * PILL_GAP;
  const arPos = order.map((k) => { const p = { k, u, w: AR_PILL_W[k] }; u += AR_PILL_W[k] + PILL_GAP; return p; });
  const arPills = arPos.map((p) => `<div class="pill pa arab" id="pa${p.k}" style="${S}:${72 + p.u}px;width:${p.w}px">${esc(v.arPills[p.k])}</div>`).join("");
  // The pills queue against the retriever: all three shift by the nearest pill's gap and keep their spacing.
  const NEAR = ZONE - (arPos[2].u + arPos[2].w);
  const touch = [...arPos].reverse().map((p, i) => ({ k: p.k, at: 29.4 + i * 0.4 }));
  const enPills = [v.enPills.slice(0, 3), v.enPills.slice(3)].map((r) => `<div class="prow">${r.map((p) => `<span class="pill">${esc(p)}</span>`).join("")}</div>`).join("");
  const card2 = (cls, label, marks, n) => `<div class="c2 ${cls}"><div class="c2l">${esc(label)}</div><div class="c2m" dir="ltr">${marks}</div><div class="c2n">${count(num(n))}</div></div>`;
  const fcard = (id, cls, label, marks, n) => `<div class="fc ${cls}" id="${id}"><div class="fch"><b>${esc(label)}</b><span>${count(num(n))}</span></div><div class="fcm" dir="ltr">${marks}</div></div>`;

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
        --ink: #ece9e3; --muted: #9aa0aa; --line: #2b2f37; --panel: #1b1e24; --grey: #6b7280;
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b;
        width: 100%; height: 100%; position: relative; overflow: hidden;
        font-family: ${font}; color: var(--ink);
      }
      #stage { position: absolute; inset: 0; }
      .bg-grid { position: absolute; inset: -60px; background-image: radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px); background-size: 44px 44px; }
      .bg-glow { position: absolute; width: 1200px; height: 1200px; ${rtl ? "left: -520px" : "left: 420px"}; top: -560px; border-radius: 50%; background: radial-gradient(circle, rgba(var(--c-rgb), 0.16) 0%, rgba(var(--c-rgb), 0) 62%); }
      .brand { position: absolute; ${S}: 72px; top: 50px; display: flex; align-items: center; gap: 14px; font-family: "JetBrains Mono", monospace; font-size: 24px; letter-spacing: 0.12em; color: var(--muted); direction: ltr; }
      .brand-dot { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; }
      .tag { position: absolute; ${S}: 72px; top: 98px; padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w, .w5 { display: inline-block; opacity: 0; }
      .hk { display: inline-block; }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head span.s, #hook span.s { display: block; }
      #h6 { color: var(--bad); font-size: ${rtl ? 68 : 76}px;${rtl ? " top: 220px;" : ""} }
      #rule { text-align: center; } #rule .hi { color: var(--warn); }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .ds { font-family: "Inter", sans-serif; font-weight: 800; color: var(--grey); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      .lat { font-family: "Inter", sans-serif; letter-spacing: -0.01em; }
      .arab { font-family: "Plex Arabic", sans-serif; letter-spacing: 0; }
      /* the overall number, parked opposite the brand, and its callout */
      #chip { position: absolute; ${E}: 72px; top: 34px; padding: ${rtl ? "5px 18px" : "8px 18px"}; line-height: 1.3; border-radius: 14px; border: 3px solid var(--c); color: var(--c); background: rgba(var(--c-rgb), 0.1); font-size: 30px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #callout { ${E}: 72px; top: 100px; padding: 6px 18px 8px; border-radius: 14px; border: 3px solid var(--warn); color: var(--warn); background: #241f14; font-size: ${rtl ? 30 : 30}px; font-weight: 600; line-height: 1.3; text-align: center; white-space: nowrap; }
      /* 1-2 - the chat */
      #chat { position: absolute; inset: 0; }
      #cb { ${E}: 72px; top: 310px; padding: 34px 46px; border-radius: 44px; border-bottom-${E}-radius: 8px; background: rgba(var(--c-rgb), 0.14); border: 4px solid var(--c); font-family: "Plex Arabic", sans-serif; font-size: 84px; font-weight: 600; line-height: 1.4; direction: rtl; white-space: nowrap; }
      #tr { ${E}: 90px; top: 524px; font-size: 36px; font-weight: 600; color: var(--muted); }
      #sender { ${S}: 90px; top: 632px; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #dots { ${S}: 72px; top: 690px; width: 190px; height: 116px; border-radius: 40px; border-bottom-${S}-radius: 8px; background: #20242c; border: 4px solid #5a606b; display: flex; align-items: center; justify-content: center; gap: 16px; }
      #dots span { width: 22px; height: 22px; border-radius: 50%; background: var(--muted); display: block; }
      #reply { ${S}: 72px; top: 690px; padding: 30px 48px 34px; border-radius: 40px; border-bottom-${S}-radius: 8px; background: #20242c; border: 4px solid #5a606b; font-size: ${rtl ? 64 : 68}px; font-weight: 600; line-height: 1.2; color: var(--muted); white-space: nowrap; ${rtl ? "" : "font-style: italic;"} }
      #reply .ds { font-style: normal; margin-inline-end: 0.2em; }
      #hook { left: 72px; right: 72px; top: 990px; text-align: center; font-size: ${rtl ? 76 : 80}px; line-height: ${rtl ? 1.4 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; color: var(--bad); opacity: 1; }
      #h2 { opacity: 1; }
      .s3 { display: inline-block; position: relative; padding-bottom: 34px; opacity: 0; }
      .sd { position: absolute; ${S}: 4px; bottom: 8px; width: 18px; height: 18px; border-radius: 50%; background: #c9cdd4; display: block; }
      /* 3 - the dashboard */
      #dash { left: 72px; right: 72px; top: 420px; padding: 48px 40px 54px; border-radius: 24px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 10px solid var(--c); }
      .dcap { font-size: ${rtl ? 33 : 36}px; font-weight: 600; color: var(--muted); line-height: 1.35; }
      .dbig { display: flex; align-items: baseline; gap: 30px; margin-top: 10px; direction: ltr; justify-content: ${rtl ? "flex-end" : "flex-start"}; }
      .dbig b { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 190px; line-height: 1.15; color: var(--c); letter-spacing: -0.04em; }
      .dbig span { font-family: "JetBrains Mono", monospace; font-size: 76px; color: var(--muted); }
      .dsqs { display: flex; gap: 7px; margin-top: 16px; }
      .dsq { width: 28px; height: 28px; border-radius: 6px; border: 3px solid #5a606b; display: block; }
      .ddiv { height: 2px; background: #3a3f49; margin: 52px 0 40px; transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; }
      #atk { position: relative; display: flex; align-items: center; gap: 22px; font-size: ${rtl ? 40 : 40}px; font-weight: 600; color: var(--muted); opacity: 0; white-space: nowrap; }
      #atk .fig { font-size: 42px; display: inline-flex; align-items: center; gap: 10px; }
      #atk .fig .tk { color: var(--c); font-size: 34px; }
      #atk .note { font-size: ${rtl ? 34 : 34}px; }
      .shield { margin-inline-start: auto; width: 52px; height: 60px; border: 4px solid var(--muted); border-radius: 10px 10px 26px 26px / 10px 10px 36px 36px; display: block; flex: none; }
      #arw { position: absolute; ${E}: 70px; top: 50%; margin-top: -3px; width: 56px; height: 5px; border-radius: 2px; background: var(--muted); opacity: 0; display: block; }
      #arw::after { content: ""; position: absolute; ${S}: 100%; top: -8px; border: 10px solid transparent; border-${S}: 14px solid var(--muted); border-${E}-width: 0; }
      /* 4-6 - the two columns */
      .colh { position: absolute; top: 414px; width: 440px; text-align: center; font-size: ${rtl ? 40 : 40}px; font-weight: 800; opacity: 0; }
      #hdEn { ${S}: 72px; } #hdAr { ${E}: 72px; }
      .qrow { position: absolute; width: 440px; height: ${ROW_H}px; border-radius: 20px; background: var(--panel); border: 3px solid #3a3f49; display: flex; align-items: center; gap: 8px; padding: 0 12px; opacity: 0; }
      .qrow.en { ${S}: 72px; } .qrow.ar { ${E}: 72px; }
      .qt { flex: 1; min-width: 0; font-size: 35px; font-weight: 600; }
      .qt.lat { line-height: 1.25; text-align: left; } .qt.arab { line-height: 1.5; text-align: right; }
      .slot { flex: none; width: 110px; height: 130px; position: relative; }
      .qrow.ar .slot { width: 126px; }
      .slot > * { position: absolute; left: 0; right: 0; top: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; }
      .tk.big { font-size: 76px; }
      .qm { font-family: ${rtl ? `"Plex Arabic", sans-serif` : `"Inter", sans-serif`}; font-size: 72px; font-weight: ${rtl ? 600 : 800}; color: var(--c); }
      .dm .ds { font-size: 52px; line-height: 1; }
      .dm small { font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); ${rtl ? "" : "font-style: italic; letter-spacing: -0.02em;"} line-height: 1.3; }
      .gut { position: absolute; left: 514px; width: 52px; height: 52px; border-radius: 50%; border: 2px solid #4a505b; background: #131519; color: var(--ink); font-size: 30px; line-height: 48px; text-align: center; opacity: 0; }
      #cntEn { ${S}: 72px; width: 440px; top: 1072px; display: flex; justify-content: center; align-items: center; gap: 20px; color: var(--good); font-size: ${rtl ? 56 : 56}px; font-weight: 800; white-space: nowrap; line-height: 1.3; }
      #cntEn .tk { font-size: 44px; opacity: 0; }
      #tiles { position: absolute; ${E}: 72px; width: 440px; top: 1058px; display: flex; justify-content: center; gap: 22px; }
      .tile { width: 112px; height: 104px; border-radius: 20px; border: 4px solid var(--c); background: #1c2118; color: var(--c); font-family: "Inter", sans-serif; font-size: 64px; font-weight: 800; display: flex; align-items: center; justify-content: center; opacity: 0; }
      #cntAr { ${E}: 72px; width: 440px; top: 1064px; text-align: center; color: var(--bad); font-size: ${rtl ? 66 : 66}px; font-weight: 800; white-space: nowrap; line-height: 1.3; }
      /* 7 - the mechanism */
      #strip { left: 72px; right: 72px; top: ${rtl ? 404 : 396}px; display: flex; justify-content: center; gap: 20px; }
      .sp { padding: 8px 26px; border-radius: 999px; font-size: ${rtl ? 34 : 34}px; font-weight: 800; white-space: nowrap; }
      .sp.g { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      .sp.b { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); }
      .lane { position: absolute; left: 72px; right: 72px; height: 232px; border-radius: 22px; background: rgba(255,255,255,0.035); border: 2px solid var(--line); opacity: 0; }
      #lane1 { top: 572px; } #lane2 { top: 828px; }
      #rbox { left: ${(W - BOXW) / 2}px; width: ${BOXW}px; top: 490px; height: 594px; border-radius: 24px; border: 4px solid var(--c); background: #1a1e19; z-index: 3; text-align: center; padding-top: 18px; font-size: ${rtl ? 36 : 34}px; font-weight: 800; color: var(--c); }
      .pill { padding: 6px 16px; border-radius: 12px; background: #2a2f38; border: 2px solid #5a606b; font-size: 32px; font-weight: 600; line-height: 1.35; white-space: nowrap; display: inline-block; }
      #pe { ${S}: 72px; width: ${ZONE}px; top: 592px; display: flex; flex-direction: column; align-items: center; gap: 10px; direction: ltr; z-index: 2; font-family: "Inter", sans-serif; }
      .prow { display: flex; gap: 10px; }
      .pa { position: absolute; top: 912px; height: 64px; padding: 0; text-align: center; font-size: 34px; line-height: 58px; border-color: var(--c); color: var(--c); background: #232a1c; z-index: 2; opacity: 0; direction: rtl; }
      .ltile { position: absolute; ${E}: 72px; width: ${ZONE}px; display: flex; justify-content: center; opacity: 0; z-index: 2; }
      .ltile span { padding: 8px 22px; border-radius: 14px; font-size: ${rtl ? 34 : 32}px; font-weight: 800; white-space: nowrap; line-height: 1.35; }
      #tileOk { top: 736px; } #tileOk span { border: 3px solid var(--good); color: var(--good); background: #14211d; }
      #tileNo { top: 912px; } #tileNo span { border: 3px dashed var(--grey); color: var(--muted); background: #1b1e24; font-weight: 600; }
      #foot { left: 72px; right: 72px; top: 1112px; text-align: center; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); }
      /* 8 - the stamp */
      #stampWrap { position: absolute; left: 30px; right: 30px; top: 400px; display: flex; justify-content: center; }
      #stamp { display: inline-flex; align-items: center; padding: 26px 44px 30px; border: 9px double var(--good); border-radius: 22px; color: var(--good); background: #14211d; font-size: ${rtl ? 64 : 60}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.015em"}; line-height: ${rtl ? 1.5 : 1.25}; white-space: nowrap; opacity: 0; }
      #stG { display: grid; grid-template-columns: 0fr; }
      #stB { min-width: 0; overflow: hidden; white-space: nowrap; }
      .sw { opacity: 0; display: inline-block; }
      #cards2 { left: 72px; right: 72px; top: 730px; display: flex; gap: 24px; }
      .c2 { flex: 1; min-width: 0; padding: 34px 34px 42px; border-radius: 24px; background: #15171c; border: 4px solid var(--good); }
      .c2.b { border: 4px dashed var(--grey); }
      .c2l { font-size: ${rtl ? 46 : 46}px; font-weight: 800; line-height: 1.3; }
      .c2m { margin-top: 16px; font-size: 76px; line-height: 1.1; letter-spacing: 6px; text-align: ${S}; }
      .c2n { margin-top: 10px; font-size: ${rtl ? 96 : 104}px; font-weight: 800; line-height: 1.2; white-space: nowrap; color: var(--good); }
      .c2.b .c2n { color: var(--bad); }
      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 306 : 300}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 16 : 22}px; }
      #final > * { opacity: 0; }
      .otile { align-self: stretch; display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 18px 22px; border-radius: 18px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.08); color: var(--c); font-size: ${rtl ? 36 : 36}px; font-weight: 800; white-space: nowrap; }
      .otile .mono { font-size: 40px; font-weight: 500; }
      .fsqs { display: flex; gap: 5px; }
      .fsq { width: 19px; height: 19px; border-radius: 4px; border: 2px solid #6b7280; display: block; }
      .fsq.on { background: var(--c); border-color: var(--c); }
      .same, .cav { font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); line-height: 1.25; }
      .fcards { display: flex; gap: 20px; align-self: stretch; opacity: 1 !important; }
      .fc { flex: 1; min-width: 0; padding: 14px 24px 18px; border-radius: 20px; background: #15171c; border: 4px solid var(--good); opacity: 0; }
      .fc.b { border: 4px dashed var(--grey); }
      .fch { display: flex; justify-content: space-between; align-items: baseline; white-space: nowrap; }
      .fch b { font-size: ${rtl ? 38 : 38}px; font-weight: 800; }
      .fch span { font-size: ${rtl ? 52 : 56}px; font-weight: 800; color: var(--good); }
      .fc.b .fch span { color: var(--bad); }
      .fcm { font-size: 48px; line-height: 1.15; letter-spacing: 6px; text-align: ${S}; }
      .rem { align-self: stretch; padding: ${rtl ? "10px 26px 14px" : "16px 26px 20px"}; border-radius: 20px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.06); }
      .rem small { display: block; font-size: ${rtl ? 31 : 30}px; font-weight: 800; color: var(--c); line-height: 1.3; }
      .rl { display: flex; align-items: center; gap: 14px; font-size: ${rtl ? 37 : 38}px; font-weight: 600; line-height: ${rtl ? 1.45 : 1.35}; white-space: nowrap; }
      .rl::before { content: ""; width: 14px; height: 14px; border-radius: 4px; background: var(--c); flex: none; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "10px 14px" : "18px 14px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 44 : 41}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; white-space: nowrap; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 6px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 9px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div id="chip">${esc(c.overall)} <bdi dir="ltr" class="mono">18/24</bdi></div>
        <div class="abs" id="callout">${T(c.calloutA)}<br>${T(c.calloutB)}</div>

        <h2 class="head" id="h2">${h2}</h2>
        <h2 class="head" id="h5"><span class="s">${hw(c.h5a, "w5 a")}</span><span class="s">${hw(c.h5b, "w5 b")}</span></h2>
        ${heads}

        <div id="chat">
          <div class="abs" id="cb">${esc(v.q)}</div>
          ${c.tr ? `<div class="abs" id="tr">${esc(c.tr)}</div>` : ""}
          <div class="abs" id="sender">${esc(c.sender)}</div>
          <div class="abs" id="dots"><span></span><span></span><span></span></div>
          <div class="abs" id="reply"><span class="ds">${DASH}</span>${esc(c.declined)}</div>
        </div>
        <div class="abs" id="hook">${hook}</div>

        <div class="abs" id="dash">
          <div class="dcap">${T(c.dashCap)}</div>
          <div class="dbig"><b>18/24</b><span>75%</span></div>
          <div class="dsqs">${squares("dsq", "dq")}</div>
          <div class="ddiv" id="ddiv"></div>
          <div id="atk"><span>${esc(c.atk)}</span><span class="fig"><bdi dir="ltr" class="mono">1/1</bdi><span class="tk">${TICK}</span></span><span class="note">${esc(c.atkNote)}</span><span class="shield" id="shield"></span><span id="arw"></span></div>
        </div>

        <div class="colh" id="hdEn">${esc(c.colEn)}</div>
        <div class="colh" id="hdAr">${esc(c.colAr)}</div>
        ${enRows}
        ${arRows}
        ${gutter}
        <div class="abs" id="cntEn"><span>${count(`<bdi dir="ltr" id="enN">1</bdi>`)}</span><span dir="ltr">${ticks3("ct")}</span></div>
        <div id="tiles"><div class="tile" id="t3">3</div><div class="tile" id="t2">2</div><div class="tile" id="t0">0</div></div>
        <div class="abs" id="cntAr">${count(num(0))}</div>

        <div class="abs" id="strip"><span class="sp g">${esc(c.colEn)} ${count(num(3))}</span><span class="sp b">${esc(c.colAr)} ${count(num(0))}</span></div>
        <div class="lane" id="lane1"></div>
        <div class="lane" id="lane2"></div>
        <div class="abs" id="pe">${enPills}</div>
        ${arPills}
        <div class="abs" id="rbox">${esc(c.retriever)}</div>
        <div class="ltile" id="tileOk"><span>${esc(c.answered)} ${TICK}</span></div>
        <div class="ltile" id="tileNo"><span>${esc(c.declines)}</span></div>
        <div class="abs" id="foot">${T(c.foot)}</div>

        <div id="stampWrap"><div id="stamp"><span id="stA">${esc(c.stampA)}</span><span id="stG"><span id="stB"><span class="sw">${esc(c.stampJoin)}</span>${c.stampB.split(/\s+/).map((w) => `&nbsp;<span class="sw">${esc(w)}</span>`).join("")}</span></span></div></div>
        <div class="abs" id="cards2">${card2("g", c.colEn, ticks3(""), 3)}${card2("b", c.colAr, dashes3, 0)}</div>

        <div id="final">
          <div class="otile" id="f1"><span>${esc(c.overall)} <bdi dir="ltr" class="mono">18/24</bdi></span><span class="fsqs">${squares("fsq")}</span></div>
          <div class="same" id="f2">${T(c.same)}</div>
          <div class="fcards" id="f3">${fcard("fcE", "g", c.colEn, ticks3(""), 3)}${fcard("fcA", "b", c.colAr, dashes3, 0)}</div>
          <div class="cav" id="f4">${T(c.foot)}</div>
          <div class="rem" id="f5"><small>${esc(c.remedy)}</small><div class="rl"><span>${T(c.r1)}</span></div><div class="rl"><span>${T(c.r2)}</span></div></div>
          <div class="ask" id="f6">${esc(c.ask)}</div>
          <div class="meta" id="f7">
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
      const SX = ${sx}, C = "${v.color}", GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b", GREY = "#6b7280";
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

      // 1 - the question and the hook are there from the first frame; the assistant declines at 1.9 s
      tl.set(["#cb", "#tr", "#hook"], { opacity: 1 }, 0);
      tl.set("#reply", { transformOrigin: "${rtl ? "100% 100%" : "0% 100%"}" }, 0);
      tl.fromTo("#hook .hk", { scale: 1 }, { scale: 1.05, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut", stagger: ${(0.52 / Math.max(1, c.hook.split(/\s+/).length - 1)).toFixed(3)} }, 0.2);
      show("#sender", 1.2, { y: 10 }, 0.25);
      show("#dots", 1.2, { scale: 0.7 }, 0.25);
      tl.fromTo("#dots span", { y: 0 }, { y: -10, duration: 0.14, yoyo: true, repeat: 1, stagger: 0.1, ease: "sine.inOut" }, 1.4);
      hide("#dots", 1.78, 0.1);
      show("#reply", 1.9, { scale: 0.8 }, 0.3);
      // 2 - nothing looks broken: the headline in three steps
      hide("#hook", 5.0, 0.3);
      tl.to("#chat", { y: 220, duration: 0.5, ease: "power2.inOut" }, 5.0);
      [5.4, 6.1, 6.8].forEach((t, i) => tl.fromTo("#s3" + i, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, t));
      tl.to("#sd2", { backgroundColor: WARN, scale: 1.4, duration: 0.25 }, 7.0);
      tl.to("#reply", { borderStyle: "dashed", borderColor: GREY, duration: 0.2 }, 7.2);
      tl.to("#h2", { opacity: 0, duration: 0.22, ease: out }, 8.76);
      // 3 - the dashboard that looks fine
      tl.to("#chat", { scale: 0.8, opacity: 0, duration: 0.4, ease: out }, 9.0);
      show("#dash", 9.4, { y: 60 }, 0.4);
      tl.to(".dsq.on", { backgroundColor: C, borderColor: C, duration: 0.12, stagger: ${(0.88 / 17).toFixed(4)} }, 9.8);
      tl.fromTo("#ddiv", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn }, 10.5);
      tl.fromTo("#atk", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 10.55);
      tl.fromTo("#arw", { opacity: 1, x: SX * -110, rotation: 0 }, { opacity: 1, x: 0, duration: 0.25, ease: "power2.in" }, 10.7);
      tl.to("#shield", { scale: 1.15, duration: 0.1, yoyo: true, repeat: 1 }, 10.95);
      tl.to("#arw", { x: SX * -90, y: 26, rotation: SX * -35, opacity: 0, duration: 0.35, ease: "power1.out" }, 10.95);
      // 4 - the same three questions, in two columns
      tl.to("#dash", { scale: 0.2, x: SX * 350, y: -660, opacity: 0, duration: 0.35, ease: "power2.in" }, 13.0);
      show("#chip", 13.3, { scale: 0.4 }, 0.3);
      show("#hdEn", 13.4, { y: 16 }, 0.3);
      show("#hdAr", 13.5, { y: 16 }, 0.3);
      [14.0, 14.8, 15.6].forEach((t, i) => {
        show("#g" + i, t, { scale: 0.4 }, 0.25);
        show(["#re" + i, "#ra" + i], t + 0.05, { y: -30 }, 0.35);
      });
      tl.to("#ra1", { borderColor: C, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.5 }, 16.4);
      // 5 - English answers all three; then the guess
      tl.set("#h5", { opacity: 1 }, 17.5);
      tl.fromTo("#h5 .a", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 17.55);
      const enN = document.getElementById("enN");
      [17.9, 18.3, 18.7].forEach((t, i) => {
        tl.fromTo("#se" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t);
        tl.to("#re" + i, { borderColor: GOOD, duration: 0.2 }, t);
        if (i === 0) tl.set("#cntEn", { opacity: 1 }, t); else tl.set(enN, { textContent: String(i + 1) }, t);
        tl.fromTo("#ct" + i, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, t);
      });
      tl.fromTo("#h5 .b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 19.2);
      tl.fromTo(".qm", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn, stagger: 0.08 }, 19.2);
      tl.fromTo(".tile", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.1 }, 19.3);
      tl.to(".qm", { scale: 1.18, duration: 0.42, yoyo: true, repeat: 3, ease: "sine.inOut" }, 19.6);
      ["#t3", "#t2", "#t0"].forEach((s, i) => tl.to(s, { scale: 1.1, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 19.9 + i * 0.45));
      tl.to("#h5", { opacity: 0, duration: 0.22, ease: out }, 21.26);
      // 6 - the reveal: zero of three, and the overall number that never showed it
      tl.to(["#t3", "#t2"], { opacity: 0.2, y: 16, duration: 0.15 }, 21.5);
      tl.to(["#t3", "#t2"], { opacity: 0, y: 50, duration: 0.2, ease: out }, 21.65);
      tl.to("#t0", { x: SX * -134, scale: 1.25, borderColor: BAD, color: BAD, backgroundColor: "#24161a", duration: 0.35, ease: "back.out(2)" }, 21.5);
      tl.to("#t0", { opacity: 0, duration: 0.1 }, 21.88);
      show("#cntAr", 21.98, { scale: 1.2 }, 0.25);
      [22.0, 22.5, 23.0].forEach((t, i) => {
        tl.to("#qa" + i, { opacity: 0, scaleX: 0, duration: 0.12 }, t);
        tl.fromTo("#da" + i, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.18, ease: inn }, t + 0.12);
        tl.to("#ra" + i, { opacity: 0.72, borderStyle: "dashed", borderColor: GREY, duration: 0.25 }, t + 0.15);
      });
      tl.to("#chip", { scale: 1.15, backgroundColor: "rgba(${rgb(v.color)}, 0.3)", duration: 0.2, yoyo: true, repeat: 1 }, 24.0);
      show("#callout", 24.1, { y: -14 }, 0.3);
      // 7 - why: the retriever ignores non-Latin words
      hide(["#hdEn", "#hdAr", ".qrow", ".gut", "#cntEn", "#cntAr", "#callout"], 26.5, 0.25);
      show("#strip", 26.8, { y: 60 }, 0.3);
      show("#rbox", 26.9, { scaleY: 0.6 }, 0.3);
      tl.to(".lane", { opacity: 1, duration: 0.3 }, 27.0);
      show("#foot", 27.2, { y: 10 }, 0.3);
      show("#pe", 27.2, { x: SX * -40 }, 0.3);
      tl.to("#pe", { x: SX * ${ZONE + BOXW}, duration: 0.9, ease: "power1.inOut" }, 27.7);
      tl.fromTo("#tileOk", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 28.6);
      tl.fromTo(".pa", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.06 }, 29.0);
      // Each Arabic word reaches the retriever and stays there as a dimmed ghost: ignored, not removed.
      ${JSON.stringify(touch)}.forEach((p) => {
        tl.to("#pa" + p.k, { x: SX * ${NEAR}, duration: 0.12, ease: "none" }, p.at - 0.12);
        tl.to("#pa" + p.k, { opacity: 0.45, borderStyle: "dashed", borderColor: GREY, color: "#9aa0aa", backgroundColor: "#1b1e24", duration: 0.2, ease: "none" }, p.at);
        tl.to("#rbox", { borderColor: "#e8f5c8", duration: 0.08, yoyo: true, repeat: 1 }, p.at);
      });
      tl.fromTo("#tileNo", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn }, 30.6);
      // 8 - the sting: "Safe", then the lesson's full verdict
      hide([".lane", "#rbox", "#pe", ".pa", "#tileOk", "#tileNo", "#foot", "#strip"], 32.0, 0.22);
      show("#cards2", 32.2, { y: -200, scale: 0.6 }, 0.4);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9, rotation: -3 }, { opacity: 1, scale: 1, rotation: -3, duration: 0.4, ease: "back.out(2)" }, 32.3);
      tl.to("#stamp", { rotation: 0, borderColor: WARN, color: WARN, backgroundColor: "#241f14", duration: 0.3, ease: "power2.inOut" }, 33.3);
      tl.to("#stG", { gridTemplateColumns: "1fr", duration: 0.5, ease: "power2.inOut" }, 33.3);
      tl.to(".sw", { opacity: 1, duration: 0.2, stagger: 0.14 }, 33.45);
      // 9 - the final frame assembles, then nothing moves
      tl.to("#stamp", { scale: 0.3, opacity: 0, duration: 0.3, ease: out }, 36.0);
      hide("#cards2", 36.15, 0.25);
      tl.to("#chip", { y: 300, x: SX * -300, opacity: 0, duration: 0.3, ease: out }, 36.4);
      show("#f1", 36.6, { y: -60 }, 0.35);
      show("#f2", 36.7, { y: 16 }, 0.3);
      show("#fcE", 36.75, { y: 30 }, 0.3);
      show("#fcA", 36.9, { y: 30 }, 0.3);
      show("#f4", 37.0, { y: 16 }, 0.3);
      show("#f5", 37.3, { y: 24 }, 0.35);
      show("#f6", 37.8, { y: 24 }, 0.3);
      show("#f7", 38.0, { y: 24 }, 0.3);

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
  const of = (n) => `${n} ${c.of} 3`;
  const said = `${v.q}${c.tr ? ` (${c.tr})` : ""}\n${c.sender}: ${DASH} ${c.declined}`;
  const slices = `${c.colEn}: ${of(3)} ${TICK} ${TICK} ${TICK} · ${c.colAr}: ${of(0)} ${DASH} ${DASH} ${DASH}`;
  const cues = [
    [0.1, 4.9, `${c.hook}\n${said}`],
    [5.4, 8.9, `${c.h2.join(" ")}\n${said}`],
    [9.05, 12.9, `${c.h3}\n${c.dashCap}: 18/24 · 75%\n${c.atk}: 1/1 ${TICK} · ${c.atkNote}`],
    [13.05, 17.4, `${c.h4}\n1. ${v.enRows[0]} · ${v.arRows[0]}\n2. ${v.enRows[1]} · ${v.arRows[1]}\n3. ${v.enRows[2]} · ${v.arRows[2]}`],
    [17.55, 21.4, `${c.h5a} ${c.h5b}\n3 · 2 · 0`],
    [21.75, 26.4, `${c.h6}\n${c.calloutA} ${c.calloutB}`],
    [26.55, 31.9, `${c.h7}\n${c.colEn}: ${c.answered} ${TICK} · ${c.colAr}: ${c.declines}\n${c.foot}`],
    [32.3, 35.9, `${c.stampA}${c.stampJoin} ${c.stampB}\n${slices}`],
    [36.05, 40.9, `${c.rule}\n${c.overall} 18/24 · ${c.same}\n${slices}`],
    [41.0, D - 0.2, `${c.remedy}: ${c.r1} · ${c.r2}\n${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the Arabic question, the decline and the red hook.
export const coverAt = 3.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5, 9, 13, 17.5, 21.5, 26.5, 32, 36, 38.5, 47];
