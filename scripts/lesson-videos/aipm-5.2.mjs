// Lesson video: AI Product Management 5.2, "The product manager chose all ten".
// Copy lives in videos/lessons/aipm-5.2.json.
// No result of the 100-question run is ever shown: every grid dot stays grey and every tray slot stays empty.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 48.4;
// Headline beats: [key, start, end]. h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 5.4, 8.6], ["h3", 8.6, 12.6], ["h5", 15.6, 20.4], ["h6", 20.4, 23.2], ["h7", 23.2, 32.8], ["h9", 32.8, 39], ["h10", 39, null],
];
// Dot geometry (natural size): 10 dots of 54px with 14px gaps = 666px. The grid is 10 x 10 = 100 dots.
const DOT = 54, GAP = 14, GW = 10 * DOT + 9 * GAP;
// Small fixed offsets so the dots arrive looking unsorted (fixed, so every render is identical).
const OFF = Array.from({ length: 100 }, (_, i) => [((i * 37) % 23) - 11, ((i * 53) % 19) - 9]);

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left"; // start side
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  // Positions are written for English (x from the left) and mirrored for Arabic.
  const st = (x, y, s = 1, w = GW) => ({ x: rtl ? W - x - w * s : x, y, scale: s });
  // Final frame: the picture band is a little larger in English, where the block beneath it is shorter.
  const GS = rtl ? 0.4 : 0.46, GY = rtl ? 362 : 360, FT = rtl ? 652 : 700, GM = GY + (GW * GS) / 2, LX = 456 + GW * GS + 24;
  const P1 = st(90.5, 560, 1.35), P2 = st(90.5, 620, 1.35);
  const PA = st(302, 380), PB = st(373, 372, 0.5), PC = st(300, 368, 0.76), PF = st(76, GY + (GW * GS) / 2 - 12, 0.44);
  const GA = st(302, 480), GB = st(373, 415, 0.5), GC = st(300, 446, 0.76), GF = st(456, GY, GS);
  const LW = 220, lp = (x, y) => ({ x: rtl ? W - x - LW : x, y });
  const LA = { pick: lp(64, 387), real: lp(64, 487) };
  const LB = { pick: lp(135, 365), real: lp(135, 408) };
  const LC = { pick: lp(48, 368), real: lp(48, 446), worst: lp(48, 895) };
  const mx = (x, w) => (rtl ? W - x - w : x);
  const dir = rtl ? -1 : 1;
  const kcText = (big) => c.kc.map((p, i) => `<span id="${big ? "kp" : "kq"}${i}">${esc(p).replace(/\d+/, (n) => `<b class="five"><bdi dir="ltr">${n}</bdi></b>`)}</span>`).join(" ");
  const slots = (cls) => [1, 2, 3, 4, 5].map((n) => `<span class="sl ${cls}"><bdi dir="ltr">${n}</bdi></span>`).join("") +
    `<i class="mk ${cls}m"></i><span class="c6"><em class="stop ${cls}s">${esc(c.stop)}</em><span class="sl s6 ${cls}"><bdi dir="ltr">6</bdi></span></span>`;
  const drawFrom = rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --dot: #737a86;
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
      #h10 { text-align: center; font-size: ${rtl ? 54 : 58}px; line-height: ${rtl ? 1.35 : 1.14}; top: ${rtl ? 180 : 190}px; }
      .abs { position: absolute; opacity: 0; }
      /* 1 - the calendar note, the ten ticks, the hook */
      #note { left: 72px; right: 72px; top: 330px; padding: 34px 36px; border-radius: 20px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 12px solid var(--c); font-size: ${rtl ? 46 : 56}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; line-height: 1.25; }
      #picked { position: absolute; left: 0; top: 0; width: ${GW}px; height: ${DOT}px; display: flex; gap: ${GAP}px; transform-origin: 0 0; }
      .pk { width: ${DOT}px; height: ${DOT}px; flex: none; border-radius: 50%; background: var(--good); position: relative; display: block; }
      .pk::after { content: ""; position: absolute; left: 19px; top: 9px; width: 14px; height: 26px; border: solid #fff; border-width: 0 6px 6px 0; transform: rotate(45deg); }
      #bracket { position: absolute; inset: -16px; border: 5px dashed var(--c); border-radius: 22px; opacity: 0; }
      #count { left: 72px; right: 72px; top: 680px; text-align: center; font-size: ${rtl ? 50 : 50}px; font-weight: 600; }
      #hook { left: 72px; right: 72px; top: 810px; text-align: center; font-size: ${rtl ? 96 : 100}px; line-height: ${rtl ? 1.35 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      /* 2-3 - the hand-picked bracket and the one question */
      #brLabel { ${S}: 74px; top: 538px; font-size: ${rtl ? 38 : 36}px; font-weight: 800; color: var(--c); }
      #qcard { left: 72px; right: 72px; top: 760px; padding: 44px 30px 50px; border-radius: 26px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.08); text-align: center; font-size: ${rtl ? 70 : 84}px; line-height: 1.2; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #nobody { left: 72px; right: 72px; top: ${rtl ? 990 : 1100}px; text-align: center; font-size: ${rtl ? 48 : 48}px; font-weight: 600; color: var(--muted); }
      /* 4 - the colleague's message */
      #sender { left: 72px; right: 72px; top: 740px; text-align: center; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); }
      #bubble { left: 90px; right: 90px; top: 800px; padding: 50px 44px 56px; border-radius: 44px; border-end-start-radius: 8px; background: #211f2b; border: 4px solid var(--c); text-align: center; font-size: ${rtl ? 74 : 84}px; line-height: ${rtl ? 1.3 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      /* 5-9 - the 100 unjudged dots */
      #grid { position: absolute; left: 0; top: 0; width: ${GW}px; height: ${GW}px; display: grid; grid-template-columns: repeat(10, ${DOT}px); gap: ${GAP}px; transform-origin: 0 0; }
      .gd { width: ${DOT}px; height: ${DOT}px; border-radius: 50%; border: 5px solid var(--dot); display: block; opacity: 0; }
      #frame { position: absolute; inset: -20px; border: 4px solid #c9cdd4; border-radius: 24px; opacity: 0; }
      #amber { position: absolute; left: -10px; right: -10px; bottom: -10px; height: ${DOT + 20}px; border: 5px dashed var(--warn); border-radius: 40px; opacity: 0; }
      .lbl { position: absolute; left: 0; top: 0; width: ${LW}px; text-align: end; font-size: ${rtl ? 34 : 34}px; line-height: 1.18; font-weight: ${rtl ? 600 : 800}; opacity: 0; }
      #lblWorst, #fWorst { color: var(--warn); font-size: ${rtl ? 32 : 31}px; text-wrap: balance; }
      #sub { left: 72px; right: 72px; top: 1172px; text-align: center; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #pill { left: 0; right: 0; top: 1164px; display: flex; justify-content: center; }
      #pill span { padding: 9px 26px; border-radius: 999px; border: 3px solid var(--dot); background: var(--panel); font-size: ${rtl ? 34 : 33}px; font-weight: 600; color: var(--ink); }
      /* 7-8 - the stop rule */
      #rule { left: 72px; right: 72px; top: 962px; padding: 20px 36px 24px; border-radius: 22px; border: 4px dashed rgba(var(--c-rgb), 0.75); opacity: 1; clip-path: ${drawFrom}; }
      #ruleBar { position: absolute; inset-block: -4px; inset-inline-start: -4px; width: 14px; background: var(--bad); border-start-start-radius: 22px; border-end-start-radius: 22px; opacity: 0; }
      #cursor { position: absolute; inset-inline-start: 36px; top: 34px; width: 6px; height: 62px; background: var(--c); border-radius: 2px; opacity: 0; }
      #rule small { display: block; font-size: ${rtl ? 32 : 31}px; font-weight: 600; color: var(--bad); opacity: 0; }
      #rule .rt { font-size: ${rtl ? 43 : 45}px; line-height: ${rtl ? 1.34 : 1.25}; font-weight: ${rtl ? 600 : 800}; letter-spacing: ${rtl ? 0 : "-0.015em"}; }
      #rule .rt span { opacity: 0; }
      #rule .five { font-family: "Inter", sans-serif; font-weight: 800; font-size: 92px; line-height: 0.9; color: var(--bad); padding: 0 4px; }
      #rule em { display: block; font-style: normal; font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); margin-top: 4px; opacity: 0; }
      #tray { position: absolute; left: 72px; right: 72px; top: 838px; display: flex; justify-content: center; align-items: flex-end; gap: 12px; }
      .sl { position: relative; width: 70px; height: 70px; flex: none; border-radius: 14px; border: 4px solid var(--dot); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 32px; font-weight: 600; color: var(--muted); }
      .mk { width: 6px; height: 92px; flex: none; margin: 0 6px -11px; border-radius: 3px; background: var(--bad); display: block; transform-origin: 50% 0; }
      .c6 { display: flex; flex-direction: column; align-items: center; gap: 6px; flex: none; }
      .stop { display: block; line-height: 1.15; font-style: normal; font-family: ${font}; font-size: ${rtl ? 34 : 33}px; font-weight: 800; color: var(--bad); white-space: nowrap; }
      #tray .sl, #tray .mk, #tray .stop { opacity: 0; }
      /* 9 - the committee's slide */
      #c9 { left: 72px; right: 72px; top: 976px; display: flex; justify-content: center; gap: 16px; opacity: 1; }
      #c9 span { padding: ${rtl ? "6px 22px" : "9px 24px"}; border-radius: 999px; border: 3px solid rgba(var(--c-rgb), 0.8); font-size: ${rtl ? 30 : 32}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      /* 10 - the final frame: the whole lesson */
      #fPick { left: ${mx(76, 293)}px; top: ${GM - 70}px; width: 293px; text-align: center; font-size: ${rtl ? 34 : 33}px; font-weight: ${rtl ? 600 : 800}; }
      #arrow { left: ${mx(376, 72)}px; top: ${GM - 33}px; width: 72px; text-align: center; font-family: "Inter", sans-serif; font-size: 62px; line-height: 1; font-weight: 800; color: var(--c); }
      #fReal { left: ${mx(LX, W - 72 - LX)}px; top: ${GY - 6}px; width: ${W - 72 - LX}px; font-size: ${rtl ? 34 : 33}px; line-height: 1.2; font-weight: ${rtl ? 600 : 800}; }
      #fWorst { left: ${mx(LX, W - 72 - LX)}px; top: ${Math.round(rtl ? GY + 639 * GS - 38 : GY + GW * GS + 9 - 75)}px; width: ${W - 72 - LX}px; line-height: 1.2; font-weight: ${rtl ? 600 : 800}; }
      #final { position: absolute; left: 72px; right: 72px; top: ${FT}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 9 : 13}px; }
      #final > * { opacity: 0; }
      .kc { align-self: stretch; display: flex; align-items: center; gap: 20px; padding: 12px 20px 14px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 12px solid var(--bad); }
      .kc .kt { flex: 1; }
      .kc small { display: block; font-size: 30px; font-weight: 600; color: var(--bad); }
      .kc p { font-size: ${rtl ? 31 : 31}px; line-height: ${rtl ? 1.32 : 1.24}; font-weight: ${rtl ? 600 : 800}; }
      .kc p .five { font-family: "Inter", sans-serif; font-weight: 800; color: var(--bad); font-size: 40px; line-height: 1; }
      .kc p em { display: block; font-style: normal; font-weight: 600; color: var(--muted); }
      .ktray { flex: none; display: flex; align-items: flex-end; gap: 7px; }
      .ktray .sl { width: 44px; height: 44px; border-radius: 10px; border-width: 3px; font-size: 30px; }
      .ktray .mk { width: 5px; height: 62px; margin: 0 3px -9px; }
      .ktray .s6 { border-color: var(--bad); }
      .ktray .stop { font-size: ${rtl ? 31 : 30}px; }
      .ktray .c6 { gap: 3px; }
      .rchips { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
      .rchips span { padding: 7px 16px; border-radius: 999px; border: 2px solid var(--c); color: var(--ink); font-size: 30px; font-weight: 600; white-space: nowrap; }
      .ask { align-self: stretch; text-align: center; padding: 14px 24px; border-radius: 18px; background: var(--c); color: #17141f; font-size: ${rtl ? 42 : 42}px; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 6 : 8}px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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

        ${heads}

        <div class="abs" id="note">${iso(c.note)}</div>
        <div class="abs" id="count">${iso(c.count)}</div>
        <div class="abs" id="hook">${esc(c.hook)}</div>

        <div class="abs" id="brLabel">${esc(c.bracket)}</div>
        <div class="abs" id="qcard">${esc(c.qcard)}</div>
        <div class="abs" id="nobody">${esc(c.nobody)}</div>

        <div class="abs" id="sender">${esc(c.sender)}</div>
        <div class="abs" id="bubble">${esc(c.quote)}</div>

        <div id="grid">${Array.from({ length: 100 }, () => `<i class="gd"></i>`).join("")}<div id="frame"></div><div id="amber"></div></div>
        <div id="picked">${Array.from({ length: 10 }, () => `<i class="pk"></i>`).join("")}<div id="bracket"></div></div>
        <div class="lbl" id="lblPick">${iso(c.lblPick)}</div>
        <div class="lbl" id="lblReal">${iso(c.lblReal)}</div>
        <div class="lbl" id="lblWorst">${esc(c.lblWorst)}</div>
        <div class="abs" id="sub">${esc(c.sub)}</div>
        <div class="abs" id="pill"><span>${esc(c.pill)}</span></div>

        <div class="abs" id="rule"><i id="ruleBar"></i><i id="cursor"></i><small id="kcL">${esc(c.kcLabel)}</small><div class="rt">${kcText(true)}</div><em id="kcF">${esc(c.kcFoot)}</em></div>
        <div id="tray">${slots("t")}</div>

        <div class="abs" id="c9"><span id="c9a">${esc(c.chip1)}</span><span id="c9b">${esc(c.chip2)}</span></div>

        <div class="abs" id="fPick">${iso(c.lblPick)}</div>
        <div class="abs" id="arrow">${rtl ? "←" : "→"}</div>
        <div class="abs" id="fReal">${iso(c.lblRealMasked)}</div>
        <div class="abs" id="fWorst">${esc(c.lblWorst)}</div>

        <div id="final">
          <div class="kc" id="f1">
            <div class="kt"><small>${esc(c.kcLabelShort)}</small><p>${kcText(false)} <em>${esc(c.kcFoot)}</em></p></div>
            <div class="ktray">${slots("k")}</div>
          </div>
          <div class="rchips" id="f2"><span>${esc(c.r1)}</span><span>${esc(c.r2)}</span><span>${esc(c.r3)}</span></div>
          <div class="ask" id="f3">${esc(c.ask)}</div>
          <div class="meta" id="f4">
            <span class="chip">${iso(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, OFF = ${JSON.stringify(OFF)};
      const P1 = ${JSON.stringify(P1)}, P2 = ${JSON.stringify(P2)}, PA = ${JSON.stringify(PA)}, PB = ${JSON.stringify(PB)}, PC = ${JSON.stringify(PC)}, PF = ${JSON.stringify(PF)};
      const GA = ${JSON.stringify(GA)}, GB = ${JSON.stringify(GB)}, GC = ${JSON.stringify(GC)}, GF = ${JSON.stringify(GF)};
      const LA = ${JSON.stringify(LA)}, LB = ${JSON.stringify(LB)}, LC = ${JSON.stringify(LC)};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const move = (sel, to, t, dur = 0.6) => tl.to(sel, { ...to, duration: dur, ease: "power2.inOut" }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      gsap.set("#picked", P1);
      gsap.set("#grid", GA);
      gsap.set("#lblPick", LA.pick);
      gsap.set("#lblReal", LA.real);
      gsap.set("#lblWorst", LC.worst);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the hook: the note is there from the first frame; ten ticks, the count, then the red line
      tl.set("#note", { opacity: 1 }, 0);
      tl.fromTo(".pk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)", stagger: 0.1 }, 0.3);
      show("#count", 0.9);
      tl.fromTo("#hook", { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }, 1.6);
      // 2 - the same ten, hand-picked: it would probably go well
      hide(["#note", "#hook"], 5.1);
      move("#picked", P2, 5.45, 0.5);
      // the count line stays under the bracket through beat 2, so the lower half is not empty
      tl.to("#count", { y: 80, duration: 0.5, ease: "power2.inOut" }, 5.45);
      hide("#count", 9.2);
      tl.fromTo("#bracket", { opacity: 1, clipPath: "${drawFrom}" }, { opacity: 1, clipPath: "inset(0 0% 0 0%)", duration: 0.6, ease: "power2.inOut" }, 6.1);
      show("#brLabel", 6.7, { y: 12 }, 0.3);
      tl.to(".pk", { scale: 1.06, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 1 }, 7.5);
      // 3 - the surprise: it answers one question
      tl.to("#picked", { opacity: 0.45, duration: 0.3 }, 9.4);
      tl.to("#brLabel", { opacity: 0.45, duration: 0.3 }, 9.4);
      show("#qcard", 9.5, { y: 60 }, 0.45);
      show("#nobody", 10.8);
      // 4 - the colleague's line sweeps the ten away
      hide(["#qcard", "#nobody", "#brLabel"], 12.35);
      show("#sender", 12.9, { y: 12 }, 0.3);
      tl.fromTo("#bubble", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 12.85);
      tl.to("#picked", { x: "+=${dir * 1300}", duration: 0.38, ease: "power2.in" }, 13.3);
      tl.set(["#bracket", "#picked"], { opacity: 0 }, 13.7);
      tl.to(["#sender", "#bubble"], { y: -230, duration: 0.6, ease: "power2.inOut" }, 13.75);
      // 5 - the proof: 100 real questions, nobody has judged them
      hide(["#sender", "#bubble"], 15.62, 0.5);
      tl.fromTo(".gd", { opacity: 0, scale: 0.4, x: (i) => OFF[i][0] * 3, y: (i) => OFF[i][1] * 3 }, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.3, ease: "back.out(1.5)", stagger: 0.015 }, 16.3);
      tl.fromTo("#picked", { opacity: 0, x: PA.x - ${dir * 90}, y: PA.y, scale: 1 }, { opacity: 1, x: PA.x, y: PA.y, scale: 1, duration: 0.45, ease: inn, immediateRender: false }, 18.2);
      tl.fromTo("#lblPick", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 18.4);
      tl.fromTo("#lblReal", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 18.6);
      show("#sub", 16.6, { y: 12 }, 0.3);
      // 6 - the result: nobody knows yet. A grey shimmer; no dot changes colour.
      hide("#sub", 20.15);
      show("#pill", 20.6, { y: 12 }, 0.3);
      tl.to(".gd", { borderColor: "#d3d7de", duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: (i) => ((i % 10) + Math.floor(i / 10)) * 0.06 }, 21.0);
      // 7 - before the run: an empty card and a cursor
      move("#grid", GB, 23.3);
      move("#picked", PB, 23.3);
      move("#lblPick", LB.pick, 23.3);
      move("#lblReal", LB.real, 23.3);
      move("#pill", { y: -396 }, 23.3);
      tl.set("#rule", { opacity: 1 }, 24.1);
      tl.fromTo("#rule", { clipPath: "${drawFrom}" }, { clipPath: "inset(0 0% 0 0%)", duration: 0.7, ease: "power2.inOut" }, 24.1);
      for (let t = 24.7, on = 1; t < 26.75; t += 0.3, on = 1 - on) tl.set("#cursor", { opacity: on }, t);
      // 8 - the kill criterion, written before any dot is judged
      tl.to("#rule", { borderColor: "#2b2f37", backgroundColor: "#1b1e24", duration: 0.3 }, 26.2);
      tl.set("#rule", { borderStyle: "solid" }, 26.2);
      tl.fromTo("#ruleBar", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 26.25);
      tl.fromTo("#kcL", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 26.45);
      tl.set("#cursor", { opacity: 0 }, 26.8);
      [26.8, 27.6, 28.4].forEach((t, i) => tl.fromTo("#kp" + i, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, t));
      tl.fromTo("#kcF", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 29.4);
      tl.fromTo("#tray .sl", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.22, ease: inn, stagger: 0.05 }, 30.0);
      tl.fromTo("#tray .mk", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.22, ease: "power2.in" }, 30.35);
      tl.to("#tray .s6", { borderColor: "#ff6b5e", duration: 0.2 }, 30.55);
      tl.fromTo("#tray .stop", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 30.55);
      // 9 - the sting: all 100 on the slide, with a reserved place for the worst ten
      hide(["#rule", "#tray", "#pill"], 32.5);
      move("#grid", GC, 32.85);
      move("#picked", PC, 32.85);
      move("#lblPick", LC.pick, 32.85);
      move("#lblReal", LC.real, 32.85);
      tl.fromTo("#final", { y: ${1050 - FT} }, { y: ${1050 - FT}, duration: 0.01 }, 32.8);
      show("#f1", 33.0, { y: 20 }, 0.35);
      tl.fromTo("#frame", { opacity: 1, clipPath: "${drawFrom}" }, { opacity: 1, clipPath: "inset(0 0% 0 0%)", duration: 0.7, ease: "power2.inOut" }, 33.6);
      tl.fromTo("#amber", { opacity: 1, clipPath: "${drawFrom}" }, { opacity: 1, clipPath: "inset(0 0% 0 0%)", duration: 0.6, ease: "power2.inOut" }, 34.6);
      tl.fromTo("#lblWorst", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 35.1);
      tl.fromTo("#c9a", { opacity: 0, x: ${dir * -60} }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 36.0);
      tl.fromTo("#c9b", { opacity: 0, x: ${dir * -60} }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 36.5);
      // 10 - the final frame: the whole lesson, built by 41.8, then still
      hide(["#lblPick", "#lblReal", "#lblWorst", "#c9a", "#c9b"], 39.3);
      move("#grid", GF, 39.6);
      move("#picked", PF, 39.6);
      tl.to("#bracket", { opacity: 1, clipPath: "inset(0 0% 0 0%)", duration: 0.3 }, 40.2);
      tl.fromTo("#arrow", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: inn }, 40.2);
      ["#fPick", "#fReal", "#fWorst"].forEach((s) => tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 40.25));
      tl.to("#final", { y: 0, duration: 0.5, ease: "power2.inOut" }, 40.2);
      show("#f2", 40.8, { y: 20 }, 0.35);
      show("#f3", 41.15, { y: 20 }, 0.35);
      show("#f4", 41.45, { y: 16 }, 0.3);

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
  const kc = `${c.kc.join(" ")} ${c.kcFoot}`;
  const cues = [
    [0.1, 5.3, `${c.note}\n${c.count}\n${c.hook}`],
    [5.45, 8.5, `${c.h2}\n${c.bracket}`],
    [8.65, 12.5, `${c.h3} ${c.qcard}\n${c.nobody}`],
    [12.9, 15.5, `${c.sender}: ${c.quote}`],
    [15.65, 20.3, `${c.h5}\n${c.sub} · ${c.lblPick} · ${c.lblReal}`],
    [20.45, 23.1, `${c.h6}\n${c.pill}`],
    [23.25, 26.1, c.h7],
    [26.3, 32.7, `${c.kcLabel}: ${kc}\n1 2 3 4 5 | 6 ${c.stop}`],
    [32.85, 38.9, `${c.h9}\n${c.lblWorst} · ${c.chip1} · ${c.chip2}`],
    [39.05, 41.7, `${c.h10}\n${c.lblPick} ${lang === "ar" ? "←" : "→"} ${c.lblRealMasked} · ${c.lblWorst}`],
    [41.8, D - 0.2, `${c.kcLabelShort}: ${kc}\n${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the note, the ten ticks, the count and the red hook line.
export const coverAt = 3.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5.4, 8.6, 12.6, 15.6, 20.4, 23.2, 26.2, 32.8, 39, 41.8, 48.4];
