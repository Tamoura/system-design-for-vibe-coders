// Lesson video: AI Product Management 7.2, "A good product. One headline would make it look broken."
// Copy lives in videos/lessons/aipm-7.2.json.
import { W, H, esc, rgb, iso } from "./kit.mjs";

const D = 50.0;
// Headline beats: [key, start, end]. The hook (h1) is on screen from frame 0 and built by hand; h10 is the final frame's rule.
const HEADS = [
  ["h2", 5, 9], ["h3", 9, 13.6], ["h4", 13.6, 17.8], ["h5", 17.8, 22.6], ["h6", 22.6, 27.2],
  ["h7", 27.2, 32.6], ["h8", 32.6, 38], ["h9", 38, 42], ["h10", 42.05, null],
];
const TICK = "✓", CROSS = "✗";
// The draft card: fixed geometry, so the connectors need no measuring.
const CARD_TOP = 510, PADV = 50, TH = 100, RG = 28, CARD_H = 4 + 2 * PADV + 2 * TH + RG; // 332
const ST_TOP = 886, APPR_TOP = 500;                                        // status cards (beats 3-5)
const CN2 = ST_TOP - (CARD_TOP + CARD_H - 2 - PADV) + 3;   // connector from a line-2 tile
const CN1 = CN2 + TH + RG;                                 // connector from a line-1 tile (passes behind line 2)
const PANEL_TOP = 680, AP2_TOP = 356, AP2_H = 232;
const plain = (s) => String(s).replace(/\[\[(?:[a-z]\|)?|\]\]/g, "");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  // Whole words only (never letters). [[g|...]] colours a run: g good, a amber, r red, c accent.
  const wds = (s, cls = "w") => s.split(/\s+/).filter(Boolean).map((t) => `<span class="${cls}">${esc(t)}</span>`).join(" ");
  const mark = (s, cls = "w") => s.split(/(\[\[[a-z]\|.+?\]\])/).map((seg) => {
    const m = seg.match(/^\[\[([a-z])\|(.+)\]\]$/);
    return m ? wds(m[2], `${cls} m-${m[1]}`) : seg.trim() ? wds(seg.trim(), cls) : "";
  }).filter(Boolean).join(" ");
  const heads = HEADS.map(([k]) => {
    if (k === "h2") return `<h2 class="head" id="h2">${mark(c.h2)}<span class="sub" id="sub">${esc(c.sub)}</span></h2>`;
    if (k === "h6") return `<h2 class="head" id="h6"><span class="ln">${wds(c.h6a)}</span><span class="ln r">${wds(c.h6b, "w2")}</span></h2>`;
    return `<h2 class="head" id="${k}">${mark(c[k])}</h2>`;
  }).join("\n        ");
  // The approved headline: [[...]] marks the underlined runs. With a class, every word is its own span (built word by word).
  const appr = (cls) => c.appr.split(/(\[\[.+?\]\])/).map((seg) => {
    const ul = seg.startsWith("[["), t = ul ? seg.slice(2, -2) : seg;
    const inner = cls ? t.split(/(\s+)/).map((x) => !x.trim() ? x : `<span class="${/^[.,،”»]+$/.test(x) ? "ap" : cls}">${esc(x)}</span>`).join("") : esc(t);
    return ul ? `<u class="ul">${inner}</u>` : inner;
  }).join("");
  // The draft as one small line: "AI approves" and "instantly" struck, the middle left alone.
  const draftLine = `${esc(c.qo)}<s>${esc(c.t1)} ${esc(c.t2)}</s> ${esc(c.t3)} <s>${esc(c.t4)}</s>${esc(c.qc)}`;
  const person = (cls = "") => `<span class="pg ${cls}"><i></i><i></i></span>`;
  const tile = (id, t) => `<span class="tile" id="${id}">${esc(t)}<i class="du"></i><i class="sk"></i><i class="cn"></i></span>`;
  const slot = (n) => `<div class="slot" id="sl${n}">${person()}<bdi dir="ltr">${n}</bdi><i class="sx">${CROSS}</i></div>`;
  const tkb = (id = "") => `<span class="tkb"${id ? ` id="${id}"` : ""}><i class="tk">${TICK}</i><i class="rc"></i></span>`;
  const erow = (n) => `<div class="er"><i class="bar" id="eb${n}"></i>${tkb("et" + n)}</div>`;
  const regIcon = `<span class="ri"><i></i><i></i><i></i></span>`;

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
      .w, .w2 { display: inline-block; opacity: 0; }
      .hw { display: inline-block; }
      .m-g { color: var(--good); } .m-a { color: var(--warn); } .m-r { color: var(--bad); } .m-c { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head .ln { display: block; } .head .ln.r { color: var(--bad); }
      #h1 { opacity: 1; font-size: ${rtl ? 66 : 70}px; line-height: ${rtl ? 1.3 : 1.14}; }
      #h5 { font-size: ${rtl ? 56 : 58}px; }
      #h10 { text-align: center; font-size: ${rtl ? 52 : 54}px; line-height: ${rtl ? 1.35 : 1.14}; }
      .sub { display: block; margin-top: ${rtl ? 2 : 12}px; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 600; letter-spacing: 0; color: var(--c); opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; display: inline-block; }
      /* a person: a circle and a rounded rectangle */
      .pg { display: inline-flex; flex-direction: column; align-items: center; gap: 5px; color: #6f7580; }
      .pg i { display: block; background: currentColor; }
      .pg i:first-child { width: 34px; height: 34px; border-radius: 50%; }
      .pg i:last-child { width: 64px; height: 34px; border-radius: 30px 30px 8px 8px; }
      .pg.sm i:first-child { width: 22px; height: 22px; } .pg.sm i:last-child { width: 42px; height: 22px; border-radius: 20px 20px 6px 6px; } .pg.sm { gap: 3px; color: var(--good); }
      /* 1-6 - the draft card: four tiles on two lines */
      #cap { ${S}: 76px; top: ${CARD_TOP - 54}px; font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #card { position: absolute; left: 72px; right: 72px; top: ${CARD_TOP}px; height: ${CARD_H}px; padding: ${PADV}px 26px; border-radius: 26px; background: var(--panel); border: 2px solid #4a505b; border-inline-start: 6px solid var(--c); isolation: isolate; display: flex; flex-direction: column; gap: ${RG}px; transform-origin: 50% 0; }
      .trow { display: flex; align-items: center; gap: ${rtl ? 10 : 6}px; height: ${TH}px; font-size: ${rtl ? 66 : 54}px; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.025em"}; white-space: nowrap; }
      .phr { position: relative; display: flex; gap: ${rtl ? 10 : 6}px; }
      .tile { position: relative; height: ${TH}px; padding: 0 ${rtl ? 14 : 10}px ${rtl ? 8 : 0}px; display: flex; align-items: center; border: 3px solid transparent; border-radius: 14px; background: var(--panel); color: var(--ink); }
      .qm { color: var(--muted); }
      .du { position: absolute; left: 10px; right: 10px; bottom: 9px; height: 0; border-bottom: 5px dotted var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .sk { position: absolute; left: 2px; right: 2px; top: 50%; height: 7px; margin-top: -3px; border-radius: 4px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .cn { position: absolute; left: 50%; top: 100%; width: 5px; margin-left: -2px; border-radius: 3px; background: var(--warn); transform-origin: 50% 100%; z-index: -1; display: block; }
      #t4 .cn { height: ${CN2}px; } #t2 .cn { height: ${CN1}px; } #t1 .cn, #t3 .cn, #t3 .du, #t3 .sk { display: none; }
      #brk { position: absolute; left: -6px; right: -6px; top: -20px; height: 20px; border: 5px solid var(--bad); border-bottom: none; border-radius: 10px 10px 0 0; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      /* 2-5 - three customers: slots and their status cards */
      #slots { position: absolute; left: 72px; right: 72px; top: 1128px; display: flex; gap: 24px; }
      .slot { position: relative; flex: 1; height: 126px; border-radius: 22px; border: 3px solid #4a505b; background: #15171c; display: flex; align-items: center; justify-content: center; gap: 22px; opacity: 0; color: #6f7580; }
      .slot bdi { font-family: "Inter", sans-serif; font-size: 66px; font-weight: 800; line-height: 1; }
      .sx { position: absolute; ${E}: -12px; top: -16px; width: 50px; height: 50px; border-radius: 50%; background: #24161a; border: 3px solid var(--bad); color: var(--bad); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 30px; font-weight: 800; font-style: normal; opacity: 0; }
      .st { left: 72px; right: 72px; top: ${ST_TOP}px; height: 214px; border-radius: 24px; background: #15171c; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rtl ? 12 : 18}px; text-align: center; }
      .st .l1 { font-size: ${rtl ? 40 : 38}px; line-height: 1.3; font-weight: 600; display: flex; align-items: center; gap: 16px; }
      .pill { display: inline-block; padding: ${rtl ? "4px 26px 8px" : "8px 26px"}; border-radius: 999px; font-size: ${rtl ? 38 : 36}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      #st1 { border: 4px solid var(--warn); } #st1 .pill { border: 3px solid var(--warn); background: #2a2416; color: var(--warn); }
      #st2 { border: 4px solid var(--bad); } #st2 .pill { border: 3px solid var(--bad); background: #24161a; color: var(--bad); }
      #st2b { display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; opacity: 0; }
      #st3 { border: 4px solid var(--c); border-radius: 40px; border-end-end-radius: 0; background: var(--panel); gap: ${rtl ? 0 : 8}px; }
      #st3 small { font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #st3 div { font-size: ${rtl ? 70 : 62}px; line-height: 1.25; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      /* 6 - the sting: product and promise */
      .vt { top: 800px; width: 456px; height: 390px; border-radius: 28px; background: #15171c; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rtl ? 4 : 12}px; }
      #tG { ${S}: 72px; border: 4px solid var(--good); } #tR { ${E}: 72px; border: 4px solid var(--bad); }
      .vt .gl { width: 108px; height: 108px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 66px; font-weight: 800; font-style: normal; color: #131519; }
      #tG .gl { background: var(--good); } #tR .gl { background: var(--bad); }
      .vt b { font-size: ${rtl ? 76 : 72}px; line-height: 1.2; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      #tG b { color: var(--good); } #tR b { color: var(--bad); }
      .vt small { font-size: ${rtl ? 38 : 36}px; line-height: 1.3; font-weight: 600; color: var(--ink); }
      #tRl { position: absolute; left: 50%; bottom: 100%; width: 5px; margin-left: -2px; height: 92px; background: var(--bad); border-radius: 3px; transform-origin: 50% 100%; display: block; }
      /* 7 - the rebuild */
      #small { left: 72px; right: 72px; top: 350px; font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 600; color: #7f8590; white-space: nowrap; }
      s { text-decoration: line-through; text-decoration-color: var(--bad); text-decoration-thickness: 3px; }
      #arw { ${S}: 110px; top: 400px; width: 5px; height: 62px; background: var(--muted); border-radius: 3px; transform-origin: 50% 0; }
      #arw i { position: absolute; left: -9px; bottom: -4px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-top: 16px solid var(--muted); display: block; }
      #appr { left: 72px; right: 72px; top: ${APPR_TOP}px; padding: ${rtl ? "26px 40px 44px" : "32px 40px 46px"}; border-radius: 28px; border: 4px solid var(--good); background: #15201c; transform-origin: 50% 0; }
      .albl { display: block; font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; color: var(--good); margin-bottom: ${rtl ? 4 : 14}px; }
      #apprT { font-size: ${rtl ? 96 : 88}px; line-height: ${rtl ? 1.5 : 1.16}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      .aw, .ap { opacity: 0; }
      u.ul { text-decoration: underline; text-decoration-color: var(--good); text-decoration-thickness: 6px; text-underline-offset: ${rtl ? 16 : 10}px; text-decoration-skip-ink: none; }
      #apprT u.ul { text-decoration-color: rgba(108,196,160,0); }
      .bt { position: absolute; ${E}: -18px; top: -30px; width: 76px; height: 76px; border-radius: 50%; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 48px; font-weight: 800; font-style: normal; opacity: 0; }
      /* 8-9 - the claims register */
      #ap2 { left: 72px; right: 72px; top: ${AP2_TOP}px; height: ${AP2_H}px; padding: ${rtl ? "12px 30px 0" : "18px 30px 0"}; border-radius: 22px; border: 4px solid var(--good); background: #15201c; }
      #ap2 .albl { font-size: 30px; margin-bottom: ${rtl ? 0 : 8}px; }
      #ap2T { font-size: ${rtl ? 48 : 47}px; line-height: ${rtl ? 1.5 : 1.22}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      #ap2T u.ul { text-decoration-thickness: 5px; text-underline-offset: ${rtl ? 12 : 8}px; }
      #cn2 { position: absolute; ${S}: ${rtl ? 104 : 150}px; top: 100%; width: 5px; height: ${PANEL_TOP - AP2_TOP - AP2_H + 2}px; background: var(--good); border-radius: 3px; transform-origin: 50% 0; display: block; }
      #cn2 i { position: absolute; left: -10px; bottom: -6px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-top: 16px solid var(--good); display: block; }
      #panel { left: 72px; right: 72px; top: ${PANEL_TOP}px; padding: 0 26px 26px; border-radius: 24px; background: var(--panel); border: 2px solid #4a505b; }
      .pt { height: 74px; display: flex; align-items: center; gap: 16px; font-size: ${rtl ? 36 : 36}px; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      .ri { display: inline-flex; flex-direction: column; gap: 5px; } .ri i { display: block; width: 36px; height: 7px; border-radius: 3px; background: var(--c); }
      #row1 { position: relative; display: grid; grid-template-columns: 300px 70px 1fr; align-items: stretch; min-height: 236px; border-radius: 16px; border: 3px solid #4a505b; background: #15171c; }
      #clm { display: flex; align-items: center; padding: 16px 20px; font-size: ${rtl ? 44 : 42}px; line-height: ${rtl ? 1.45 : 1.2}; font-weight: ${rtl ? 600 : 800}; color: var(--good); border-radius: 12px; }
      #rarr { display: flex; align-items: center; align-self: center; transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; }
      #rarr .ln { flex: 1; height: 0; border-top: 5px solid var(--good); display: block; }
      #rarr .hd { width: 0; height: 0; border-block: 11px solid transparent; border-inline-start: 16px solid var(--good); display: block; }
      #evd { padding: 16px 30px 18px 18px; padding-inline: 18px 34px; }
      #evd small { display: block; font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #evT { font-size: ${rtl ? 34 : 33}px; line-height: ${rtl ? 1.5 : 1.3}; font-weight: 600; opacity: 0; }
      .tkb { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--good); color: #131519; opacity: 0; }
      .tkb .tk { font-size: 28px; line-height: 1; }
      .rc { position: absolute; inset: -2px; border-radius: 50%; background: #2a2416; border: 5px solid var(--warn); border-left-color: transparent; border-right-color: transparent; opacity: 0; display: block; }
      .rc::before, .rc::after { content: ""; position: absolute; width: 0; height: 0; border: 7px solid transparent; }
      .rc::before { ${rtl ? "left" : "right"}: -3px; top: 1px; border-top-color: var(--warn); border-${rtl ? "right" : "left"}-color: var(--warn); border-width: 6px; }
      .rc::after { ${rtl ? "right" : "left"}: -3px; bottom: 1px; border-bottom-color: var(--warn); border-${rtl ? "left" : "right"}-color: var(--warn); border-width: 6px; }
      #rt { position: absolute; ${E}: -22px; top: 50%; margin-top: -22px; }
      .er { position: relative; height: 44px; margin-top: 10px; border-radius: 12px; border: 2px dashed #3a3f48; }
      .er .bar { position: absolute; ${S}: 16px; top: 14px; width: 62%; height: 12px; border-radius: 6px; background: #4a505b; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .er .tkb { position: absolute; ${E}: 8px; top: 2px; width: 36px; height: 36px; } .er .tkb .tk { font-size: 23px; }
      #chipsRow { position: absolute; ${S}: 72px; top: 598px; display: flex; gap: 14px; }
      .ch { padding: ${rtl ? "2px 22px 6px" : "5px 22px"}; border-radius: 16px; font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; opacity: 0; }
      .ch b { font-family: "Inter", sans-serif; font-weight: 800; }
      #cA { border: 3px solid var(--good); color: var(--good); background: #17231f; } #cB { border: 3px solid var(--bad); color: var(--bad); background: transparent; }
      #cAl { opacity: 0; }
      #cNew { ${E}: 100px; top: ${PANEL_TOP - 30}px; padding: ${rtl ? "2px 24px 6px" : "5px 24px"}; border-radius: 16px; border: 3px solid var(--warn); background: #2a2416; color: var(--warn); font-size: 36px; line-height: 1.3; font-weight: ${rtl ? 600 : 800}; white-space: nowrap; }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 356 : 330}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 20 : 15}px; }
      #final > * { opacity: 0; }
      #f1 { display: flex; flex-direction: column; }
      .fd { display: flex; align-items: center; gap: 12px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .fd i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--bad); }
      .fa { position: relative; align-self: center; width: 4px; height: 26px; margin: 4px 0 14px; background: var(--muted); border-radius: 2px; display: block; }
      .fa::after { content: ""; position: absolute; left: -8px; bottom: -8px; border-left: 10px solid transparent; border-right: 10px solid transparent; border-top: 13px solid var(--muted); }
      .fp { position: relative; display: flex; align-items: center; gap: 18px; padding: ${rtl ? "20px 22px 14px" : "26px 22px 16px"}; border-radius: 20px; border: 3px solid var(--good); background: #15201c; }
      .fp .lbl { position: absolute; ${S}: 86px; top: -22px; padding: 0 12px; background: #131519; border-radius: 8px; font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--good); white-space: nowrap; }
      .fp .ck { flex: none; width: 50px; height: 50px; border-radius: 50%; background: var(--good); color: #131519; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 32px; font-weight: 800; font-style: normal; }
      .fp .tx { font-size: ${rtl ? 43 : 41}px; line-height: ${rtl ? 1.45 : 1.2}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .fp u.ul { text-decoration-thickness: 4px; text-underline-offset: ${rtl ? 11 : 7}px; }
      #f2 { display: flex; gap: 20px; }
      .ft { flex: 1; min-width: 0; padding: ${rtl ? "8px 20px 14px" : "12px 20px 16px"}; border-radius: 20px; background: #15171c; display: flex; flex-direction: column; gap: 8px; }
      .ft.g { border: 3px solid var(--good); } .ft.b { border: 3px solid var(--bad); }
      .ft .top { display: flex; align-items: center; gap: 16px; }
      .ft b { font-family: "Inter", sans-serif; font-size: 92px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; }
      .ft.g b { color: var(--good); } .ft.b b { color: var(--bad); }
      .ft .top span { font-size: ${rtl ? 31 : 30}px; line-height: ${rtl ? 1.35 : 1.25}; font-weight: 600; text-wrap: balance; }
      .frs { display: flex; flex-direction: column; gap: 7px; margin-top: 2px; }
      .fr { display: flex; align-items: center; gap: 10px; height: 14px; }
      .fr i:first-child { flex: 1; height: 8px; border-radius: 4px; background: #3a3f48; display: block; }
      .fr i:last-child { width: 8px; height: 14px; margin: -4px 6px 0; border: solid var(--good); border-width: 0 3px 3px 0; transform: rotate(45deg); display: block; }
      .fbs { display: flex; flex-wrap: wrap; gap: 6px 8px; }
      .fbs span { padding: ${rtl ? "0 12px 3px" : "1px 12px"}; border-radius: 12px; border: 2px solid var(--bad); font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--ink); white-space: nowrap; }
      #f3 { display: flex; align-items: center; gap: 18px; padding: ${rtl ? "6px 22px 10px" : "10px 22px"}; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 8px solid var(--c); font-size: ${rtl ? 32 : 30}px; line-height: ${rtl ? 1.4 : 1.3}; font-weight: 600; text-wrap: balance; }
      #f3 .ri { flex: none; }
      .ask { text-align: center; padding: ${rtl ? "4px 24px 10px" : "10px 24px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 41 : 38}px; line-height: ${rtl ? 1.35 : 1.2}; font-weight: ${rtl ? 600 : 800}; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 6px; }
      .chip { padding: ${rtl ? "3px 24px 5px" : "5px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; line-height: 1.2; white-space: nowrap; padding: 7px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: 1.25; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        <h2 class="head" id="h1"><span class="ln">${wds(c.hook1, "hw")}</span><span class="ln r">${wds(c.hook2, "hw")}</span></h2>
        ${heads}

        <div class="abs" id="cap">${esc(c.cap)}</div>
        <div id="card">
          <div class="trow"><span class="qm">${esc(c.qo)}</span><span class="phr">${tile("t1", c.t1)}${tile("t2", c.t2)}<i id="brk"></i></span></div>
          <div class="trow">${tile("t3", c.t3)}${tile("t4", c.t4)}<span class="qm">${esc(c.qc)}</span></div>
        </div>

        <div class="abs st" id="st1"><div class="l1">${iso(c.s1)}</div><span class="pill" id="p1">${esc(c.s1pill)}</span></div>
        <div class="abs st" id="st2"><div class="l1"><span>${iso(c.s2)} ·</span><span class="pill">${esc(c.s2pill)}</span></div><div id="st2b">${person("sm")}<span>${esc(c.s2b)}</span></div></div>
        <div class="abs st" id="st3"><small>${iso(c.s3)}</small><div>${esc(c.s3q)}</div></div>
        <div id="slots">${slot(1)}${slot(2)}${slot(3)}</div>

        <div class="abs vt" id="tG"><i class="gl">${TICK}</i><b>${esc(c.good)}</b><small>${esc(c.goodSub)}</small></div>
        <div class="abs vt" id="tR"><i class="gl">${CROSS}</i><b>${esc(c.bad)}</b><i id="tRl"></i></div>

        <div class="abs" id="small">${draftLine}</div>
        <div class="abs" id="arw"><i></i></div>
        <div class="abs" id="appr"><span class="albl">${esc(c.apprLabel)}</span><div id="apprT">${appr("aw")}</div><i class="bt" id="apprTick">${TICK}</i></div>

        <div class="abs" id="ap2"><span class="albl">${esc(c.apprLabel)}</span><div id="ap2T">${appr("")}</div><i id="cn2"><i></i></i></div>
        <div id="chipsRow"><span class="ch" id="cA"><b id="cnt">1</b> <span id="cAl">${esc(c.chip5)}</span></span><span class="ch" id="cB"><b>3</b> ${esc(c.chip3)}</span></div>
        <div class="abs" id="panel">
          <div class="pt">${regIcon}<span>${esc(c.regTitle)}</span></div>
          <div id="row1">
            <div id="clm">${esc(c.claim)}</div>
            <div id="rarr"><i class="ln"></i><i class="hd"></i></div>
            <div id="evd"><small>${esc(c.evLabel)}</small><div id="evT">${esc(c.ev)}</div></div>
            ${tkb("rt")}
          </div>
          ${erow(1)}${erow(2)}${erow(3)}${erow(4)}
        </div>
        <div class="abs" id="cNew">${esc(c.chipNew)}</div>

        <div id="final">
          <div id="f1">
            <div class="fd"><i>${CROSS}</i><span>${draftLine}</span></div>
            <i class="fa"></i>
            <div class="fp"><span class="lbl">${esc(c.apprLabel)}</span><i class="ck">${TICK}</i><div class="tx">${appr("")}</div></div>
          </div>
          <div id="f2">
            <div class="ft g"><div class="top"><b>5</b><span>${esc(c.fA)}</span></div><div class="frs">${`<div class="fr"><i></i><i></i></div>`.repeat(5)}</div></div>
            <div class="ft b"><div class="top"><b>3</b><span>${esc(c.fB)}</span></div><div class="fbs"><span>${esc(c.b1)}</span><span>${esc(c.b2)}</span><span>${esc(c.b3)}</span></div></div>
          </div>
          <div id="f3">${regIcon}<span>${esc(c.remedy)}</span></div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir};
      const GOOD = "#6cc4a0", BAD = "#ff6b5e", WARN = "#f2b84b", INK = "#ece9e3", ACC = "${v.color}", PANEL = "#1b1e24", EDGE = "#4a505b", DIM = "rgba(236,233,227,0.45)";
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

      // Draws used on the tiles: a dotted underline, an amber box, the red strike.
      tl.set([".du", ".sk", ".cn", "#brk", "#tRl", "#cn2"], { opacity: 0 }, 0);
      const amber = (id, t) => {
        tl.to(id + " .du", { opacity: 0, duration: 0.2 }, t);
        tl.to(id, { borderColor: WARN, backgroundColor: "#2e281a", duration: 0.3, ease: inn }, t);
      };
      const strike = (id, t) => {
        tl.to(id, { borderColor: BAD, backgroundColor: "#2b1a1b", duration: 0.2 }, t);
        tl.fromTo(id + " .sk", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power2.inOut", immediateRender: false }, t);
        tl.to(id, { color: DIM, duration: 0.35 }, t + 0.25);
        tl.to(id, { borderColor: "rgba(255,107,94,0)", backgroundColor: PANEL, duration: 0.3 }, t + 0.55);
      };
      const light = (n, col, t) => {
        tl.to("#sl" + n, { borderColor: col, color: col, duration: 0.25 }, t);
        tl.to("#sl" + n + " .pg", { color: col, duration: 0.25 }, t);
      };
      const open = (n, t) => tl.fromTo("#st" + n, { opacity: 0, scale: 0.3, x: DIR * (n - 2) * 320, y: 200 }, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.45, ease: inn }, t);
      const close = (n, t) => {
        tl.to("#st" + n, { opacity: 0, scale: 0.3, x: DIR * (n - 2) * 320, y: 200, duration: 0.3, ease: out }, t);
        tl.to("#sl" + n, { borderColor: EDGE, color: "#6f7580", duration: 0.25 }, t + 0.2);
        tl.to("#sl" + n + " .pg", { color: "#6f7580", duration: 0.25 }, t + 0.2);
        tl.fromTo("#sl" + n + " .sx", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, t + 0.3);
      };

      // 1 - the hook and Faisal's draft, readable from the first frame
      tl.fromTo("#h1 .hw", { y: 20 }, { y: 0, duration: 0.4, ease: inn }, 0);
      tl.to("#card", { borderColor: WARN, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 3.0);
      ["#t4", "#t2", "#t1"].forEach((id, i) => tl.fromTo(id + " .du", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: inn, immediateRender: false }, 3.3 + i * 0.2));
      hide("#h1", 4.72, 0.22);
      // 2 - Khalid likes it, Rania does not; three customers
      show("#cap", 5.4, { y: 10 }, 0.3);
      tl.fromTo("#sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 6.2);
      tl.set("#slots", { y: -150 }, 0);
      tl.fromTo(".slot", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.2 }, 3.6);
      tl.to("#slots", { y: 0, duration: 0.4, ease: "power2.inOut" }, 8.5);
      // 3 - "instantly": a new buyer's invoice usually goes to review
      amber("#t4", 9.3);
      light(1, WARN, 9.5);
      open(1, 9.7);
      tl.fromTo("#p1", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, 10.2);
      tl.fromTo("#t4 .cn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn, immediateRender: false }, 10.6);
      strike("#t4", 12.3);
      hide("#t4 .cn", 12.9, 0.15);
      close(1, 13.0);
      // 4 - "approves": some customers are declined, and a person reviews every decline
      amber("#t2", 13.9);
      light(2, BAD, 14.1);
      open(2, 14.3);
      tl.fromTo("#st2b", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 15.0);
      tl.to("#t2 .cn", { backgroundColor: BAD, duration: 0.01 }, 13.9);
      tl.fromTo("#t2 .cn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn, immediateRender: false }, 15.4);
      strike("#t2", 16.2);
      hide("#t2 .cn", 17.4, 0.15);
      close(2, 17.48);
      // 5 - "AI approves": an automated credit decision in the headline
      tl.to("#t1 .du", { opacity: 0, duration: 0.2 }, 18.2);
      tl.fromTo("#brk", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn, immediateRender: false }, 18.2);
      light(3, ACC, 18.6);
      open(3, 19.0);
      strike("#t1", 20.6);
      tl.fromTo("#sl3 .sx", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 21.4); // the bubble stays until the beat ends, so the narration can say its question
      // 6 - the sting: the product is good, the promise would make it look bad
      hide(["#slots", "#cap", "#brk", "#st3"], 22.3);
      tl.to("#card", { scale: 0.8, y: -70, rotation: ${dir * -2}, duration: 0.5, ease: "power2.inOut" }, 22.65);
      tl.fromTo("#h6 .w2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, 24.0);
      tl.fromTo("#tG", { opacity: 0, x: DIR * -300 }, { opacity: 1, x: 0, duration: 0.45, ease: inn }, 23.2);
      tl.fromTo("#tR", { opacity: 0, x: DIR * 300 }, { opacity: 1, x: 0, duration: 0.45, ease: inn }, 24.4);
      tl.fromTo("#tRl", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn, immediateRender: false }, 25.4);
      tl.fromTo("#tR", { scale: 1 }, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 25.4);
      // 7 - the rebuild: the same promise, rewritten
      hide(["#tG", "#tR"], 26.92);
      tl.to("#card", { scale: 0.3, y: -150, rotation: 0, opacity: 0, duration: 0.35, ease: "power2.inOut" }, 27.2);
      show("#small", 27.4, { y: 30 }, 0.35);
      tl.to("#small", { opacity: 0.999, duration: 0.01 }, 27.8);
      tl.fromTo("#arw", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 27.75);
      tl.fromTo("#appr", { opacity: 0, scaleY: 0.3 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn }, 27.85);
      const AW = document.querySelectorAll("#apprT .aw"), ULS = document.querySelectorAll("#apprT u.ul");
      AW.forEach((el, i) => tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, 28.2 + i * 0.2));
      const lastAt = 28.2 + (AW.length - 1) * 0.2;
      tl.fromTo("#apprT .ap", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, lastAt);
      ULS.forEach((u) => {
        const ws = u.querySelectorAll(".aw"), idx = Array.prototype.indexOf.call(AW, ws[ws.length - 1]);
        tl.to(u, { textDecorationColor: "rgba(108,196,160,1)", duration: 0.3 }, 28.2 + idx * 0.2 + 0.2);
      });
      tl.fromTo("#apprTick", { opacity: 0, scale: 0, rotation: -60 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.5)" }, 31.2);
      // 8 - the proof: the claim and its evidence row in the register
      hide(["#small", "#arw"], 32.3);
      tl.to("#appr", { scale: 0.6, y: ${AP2_TOP - APPR_TOP}, opacity: 0, duration: 0.35, ease: "power2.inOut" }, 32.6);
      show("#ap2", 32.75, { y: 60 }, 0.35);
      show("#panel", 32.9, { y: 160 }, 0.5);
      tl.fromTo("#cn2", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.4, ease: inn, immediateRender: false }, 33.8);
      tl.to("#clm", { backgroundColor: "rgba(108,196,160,0.16)", duration: 0.3 }, 34.1);
      tl.fromTo("#rarr", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 34.6);
      tl.fromTo("#evT", { opacity: 0 }, { opacity: 1, duration: 0.5 }, 34.9);
      tl.fromTo("#rt", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 36.4);
      tl.to("#row1", { borderColor: GOOD, duration: 0.3 }, 36.4);
      // 9 - the widening: five claims, three banned phrases, and a new model
      hide("#cn2", 37.75, 0.2);
      tl.set(".er .bar", { scaleX: 0 }, 0);
      show("#cA", 38.1, { scale: 0.6 }, 0.25);
      [1, 2, 3, 4].forEach((n, i) => {
        const t = 38.2 + i * 0.15;
        tl.to("#eb" + n, { scaleX: 1, duration: 0.25, ease: inn }, t);
        tl.fromTo("#et" + n, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, t + 0.05);
        tl.set("#cnt", { textContent: String(n + 1) }, t + 0.05);
      });
      tl.fromTo("#cAl", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 38.75);
      show("#cB", 39.0, { scale: 0.6 }, 0.3);
      tl.fromTo("#cNew", { opacity: 0, x: DIR * 320 }, { opacity: 1, x: 0, duration: 0.45, ease: "back.out(1.4)" }, 39.8);
      tl.to(".tkb .tk", { opacity: 0, duration: 0.15 }, 40.4);
      tl.to("#panel .tkb", { backgroundColor: "#2a2416", duration: 0.15 }, 40.4);
      tl.fromTo("#panel .rc", { opacity: 0, rotation: 0 }, { opacity: 1, rotation: DIR * 180, duration: 0.5, ease: "power2.inOut" }, 40.4);
      tl.to("#rarr .ln", { borderTopStyle: "dashed", borderTopColor: WARN, duration: 0.2 }, 40.4);
      tl.to("#rarr .hd", { borderInlineStartColor: WARN, duration: 0.2 }, 40.4);
      tl.to("#row1", { borderColor: WARN, duration: 0.3 }, 40.5);
      // 10 - the final frame: the whole lesson, built by 43.0 s, then still
      hide(["#ap2", "#panel", "#cA", "#cB", "#cNew"], 41.72, 0.26);
      ["#f1", "#f2", "#f3", "#f4", "#f5"].forEach((s, i) => show(s, 42.05 + i * 0.15, { y: 16 }, 0.3));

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
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (x, w = 2) => String(x).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const draft = `${c.qo}${c.t1} ${c.t2} ${c.t3} ${c.t4}${c.qc}`;
  const extra = {
    h2: (t) => `${t}\n${c.cap}: ${draft}\n${c.sub}`,
    h3: (t) => `${t}\n${c.s1}: ${c.s1pill}`,
    h4: (t) => `${t}\n${c.s2} · ${c.s2pill}\n${c.s2b}`,
    h5: (t) => `${t}\n${c.s3} ${c.s3q}`,
    h7: (t) => `${t}\n${c.apprLabel}: ${c.appr}`,
    h8: (t) => `${t}\n${c.regTitle}\n${c.claim} · ${c.evLabel}: ${c.ev} ${TICK}`,
    h9: (t) => `${t}\n5 ${c.chip5} · 3 ${c.chip3}\n${c.chipNew}`,
  };
  const cues = [[0.1, 4.9, `${c.hook1} ${c.hook2}\n${draft}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h6") { cues.push([a + 0.05, b - 0.1, `${c.h6a} ${c.h6b}\n${c.good} ${TICK} (${c.goodSub}) · ${c.bad} ${CROSS}`]); continue; }
    if (k === "h10") {
      cues.push([a + 0.05, 45.9, `${c.h10}\n${c.apprLabel}: ${c.appr}\n5 ${c.fA}\n3 ${c.fB}: ${c.b1} · ${c.b2} · ${c.b3}`]);
      cues.push([46.0, D - 0.2, `${c.remedy}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it; Latin and numeric runs sit in a left-to-right isolate.
  const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.% \/_-]*[A-Za-z0-9%])?/g;
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the hook over the draft headline, with the three risky pieces underlined in red and the three customers below.
export const coverAt = 4.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5, 9, 13.6, 17.8, 22.6, 27.2, 32.6, 38, 42, 46, 50];
