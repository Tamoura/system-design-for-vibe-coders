// Lesson video: Software Testing 1.3, "Closed in 4 minutes. The bug was real."
// Copy lives in videos/lessons/testing-1.3.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49;
// Headline beats: [key, start, end]. Beat 1 (the hook) and beat 8 (the two-part line) have their
// own elements; h10 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4.8, 9.6], ["h3", 9.6, 14], ["h4", 14, 17.8], ["h5", 17.8, 21.6], ["h6", 21.6, 27], ["h7", 27, 31.8],
  ["h9", 35.4, 40.6], ["h10", 40.6, null],
];
// The strip: a name column, then a 706 px track that stands for the amounts 1 to 25,000.
const NAMEW = 230, TW = 706, STRIP_TOP = 640, SLIM_TOP = 300, SLIM = 0.62;
const P_CHECK = 1000 / 25000, P_FIRST = 2870 / 25000, P_EX = 3090 / 25000; // 4 %, 11.5 %, 12.4 %
// Only the first tick and the 3,090 tick are exact; the rest are illustrative, with grey gaps.
const TICKS = [P_FIRST, P_EX, 0.150, 0.163, 0.201, 0.214, 0.228, 0.262, 0.289, 0.301, 0.313, 0.352, 0.366, 0.379, 0.418, 0.430,
  0.455, 0.468, 0.502, 0.541, 0.553, 0.566, 0.604, 0.618, 0.630, 0.657, 0.694, 0.707, 0.741, 0.755, 0.768, 0.781, 0.806,
  0.843, 0.857, 0.871, 0.905, 0.918, 0.951, 0.965, 0.988];

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const sx = rtl ? -1 : 1; // sign of a move toward the end side
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  const title = `${esc(c.title)}${c.titleMarks ? `<bdi dir="rtl">${esc(c.titleMarks)}</bdi>` : ""}`;
  const qRows = (cls) => [c.f1, c.f2, c.f3].map((f) => `<div class="${cls}"><span>${esc(f)}</span><i class="qm">${esc(c.q)}</i></div>`).join("");
  const ticks = TICKS.map((p, i) => `<i class="rt3${i === 0 ? " first" : ""}" style="${S}:${(NAMEW + p * TW).toFixed(1)}px"></i>`).join("");
  const tiles = [0, 1, 2, 3, 4].map((i) => `<div class="tile" id="tile${i}"><i class="tbar"></i><b><bdi dir="ltr">${esc(c.short)}</bdi></b></div>`).join("");
  const pinX = NAMEW + P_CHECK * TW;
  const hotX = W / 2 + (NAMEW + P_EX * TW + 1.5 - 468) * SLIM; // the 3,090 tick once the strip is slim
  const num = (n, cls) => `<bdi dir="ltr" class="${cls}">${esc(n)}</bdi>`;
  const big = (n) => `<bdi dir="ltr">${esc(n.slice(0, -1))}<u>${esc(n.slice(-1))}</u></bdi>`;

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
      #h4 .w:nth-child(-n+${rtl ? 2 : 3}) { color: var(--warn); }
      #h5 { font-size: ${rtl ? 74 : 76}px; }
      #h6 .num bdi { display: inline-block; text-align: center; }
      #h10 { text-align: center; top: 184px; font-size: ${rtl ? 54 : 56}px; line-height: ${rtl ? 1.32 : 1.12}; }
      #h10 .w:nth-child(${rtl ? 3 : 6}), #h10 .w:last-child { color: var(--c); }
      .abs { position: absolute; opacity: 0; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* drawn shapes: a tick and a terminal prompt (shapes, so they never flip right to left) */
      .ck { display: inline-block; width: 0.34em; height: 0.66em; border-right: 0.15em solid var(--good); border-bottom: 0.15em solid var(--good); transform: rotate(45deg); margin: 0 0.22em 0.12em; flex: none; }
      .prompt { display: inline-flex; align-items: center; gap: 4px; direction: ltr; width: 46px; height: 36px; padding: 0 9px; border-radius: 8px; border: 2px solid rgba(var(--c-rgb), 0.7); background: #0e1014; flex: none; }
      .prompt::before { content: ""; width: 10px; height: 10px; border-top: 3px solid var(--c); border-right: 3px solid var(--c); transform: rotate(45deg); }
      .prompt::after { content: ""; width: 10px; height: 3px; background: var(--c); margin-top: 12px; }
      /* 1-3 - the report card */
      #rep { position: absolute; ${S}: 100px; width: 880px; top: 330px; padding: 34px 40px 20px; border-radius: 28px; background: var(--panel); border: 3px solid #4a505b; transform-origin: ${rtl ? "100%" : "0"} 0; }
      #rep .cap { height: 44px; line-height: 44px; font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); }
      #rep .ttl { height: 110px; line-height: 110px; font-size: ${rtl ? 80 : 84}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; white-space: nowrap; }
      #zone { height: 170px; display: flex; align-items: center; justify-content: flex-end; gap: 18px; }
      #pill { padding: 8px 20px; border-radius: 999px; border: 3px solid var(--bad); color: var(--bad); font-size: ${rtl ? 34 : 34}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #stampW { transform-origin: ${rtl ? "0" : "100%"} 50%; }
      #stamp { padding: 12px 24px 14px; border: 6px double var(--bad); border-radius: 16px; color: var(--bad); background: #24161a; font-size: ${rtl ? 40 : 30}px; font-weight: 800; line-height: 1.2; white-space: nowrap; text-transform: uppercase; letter-spacing: ${rtl ? 0 : "0.01em"}; transform: rotate(${rtl ? 8 : -8}deg); }
      #repBody { height: 0; overflow: hidden; }
      #rbody { height: 70px; line-height: 70px; font-size: ${rtl ? 44 : 44}px; font-weight: 600; white-space: nowrap; }
      #attach { height: 56px; margin-top: 12px; display: inline-flex; align-items: center; gap: 16px; padding: 0 20px; border-radius: 12px; background: #23272f; border: 2px solid var(--line); font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); opacity: 0; }
      .shot { width: 46px; height: 32px; border-radius: 5px; background: #4a505b; position: relative; flex: none; display: block; }
      .shot::before { content: ""; position: absolute; left: 6px; right: 6px; top: 6px; height: 5px; border-radius: 2px; background: #7a818c; }
      .shot::after { content: ""; position: absolute; left: 6px; width: 20px; bottom: 6px; height: 9px; border-radius: 2px; background: #6a717c; }
      #qrows { margin-top: 18px; display: flex; flex-direction: column; gap: 14px; }
      .qr { height: 76px; border-radius: 12px; border: 3px dashed #4a505b; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; font-size: ${rtl ? 38 : 38}px; font-weight: 600; color: var(--muted); opacity: 0; }
      .qm { font-style: normal; font-weight: 800; color: var(--warn); display: inline-block; font-size: 1.2em; line-height: 1.3; font-family: ${font}; }
      /* 1 - the hook, there from the first frame */
      #hook { position: absolute; left: 72px; right: 72px; top: 800px; text-align: center; font-size: ${rtl ? 88 : 92}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #hook span { display: block; }
      #hook2 { color: var(--bad); }
      /* 3 - the developers' check */
      #chk { ${S}: 72px; width: 936px; top: 910px; padding: 30px 36px 34px; border-radius: 26px; background: #17211d; border: 4px solid var(--good); transform-origin: ${rtl ? "100%" : "0"} 0; }
      #chk .chips { display: flex; gap: 20px; }
      #chk .chips span { padding: 10px 30px; border-radius: 16px; border: 3px solid var(--good); background: rgba(108,196,160,0.12); font-size: ${rtl ? 54 : 54}px; font-weight: 800; }
      #res { margin-top: 26px; display: flex; align-items: center; gap: 22px; font-size: ${rtl ? 58 : 60}px; font-weight: 800; color: var(--good); opacity: 0; }
      #resTick { display: inline-block; padding: 0 6px; }
      #conn { ${S}: 600px; width: 170px; top: 546px; height: 364px; border-top: 3px solid #6a717c; border-${E}: 3px solid #6a717c; border-start-end-radius: 22px; transform-origin: ${rtl ? "100%" : "0"} 0; }
      /* 4 - two weeks later */
      #tline { left: 96px; right: 96px; top: 718px; height: 4px; border-radius: 2px; background: #4a505b; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .dot { width: 44px; height: 44px; border-radius: 50%; top: 698px; }
      #dotA { ${S}: 72px; background: #6a717c; }
      #dotA::after { content: ""; position: absolute; left: 11px; top: 15px; width: 22px; height: 13px; border: 3px solid var(--bad); border-radius: 3px; transform: rotate(-8deg); }
      #dotB { ${E}: 72px; background: var(--warn); box-shadow: 0 0 0 10px rgba(242,184,75,0.2); }
      #stem { ${E}: 92px; top: 752px; width: 4px; height: 98px; background: rgba(242,184,75,0.6); transform-origin: 50% 0; }
      #tiles { position: absolute; left: 72px; right: 72px; top: 850px; display: flex; gap: 24px; }
      .tile { flex: 1; height: 168px; border-radius: 20px; background: var(--panel); border: 3px solid #3a3f49; display: flex; align-items: center; justify-content: center; opacity: 0; position: relative; }
      .tbar { display: block; width: 70px; height: 12px; border-radius: 6px; background: #3a3f49; }
      .tile b { position: absolute; font-family: "Inter", sans-serif; font-size: 52px; font-weight: 800; color: var(--warn); opacity: 0; }
      /* 5-8 - the strip */
      #strip { position: absolute; left: 72px; width: 936px; top: ${STRIP_TOP}px; height: 480px; transform-origin: 50% 0; }
      #strip > * { position: absolute; }
      .lname { ${S}: 0; height: 84px; line-height: 84px; font-size: ${rtl ? 38 : 33}px; font-weight: 600; opacity: 0; }
      .trk { ${S}: ${NAMEW}px; width: ${TW}px; height: 84px; border-radius: 14px; background: #2a2e36; border: 2px solid #3d424c; transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; }
      #trkA, #nameA { top: 100px; } #trkB, #nameB { top: 270px; }
      #unaff { ${S}: ${NAMEW}px; width: ${TW}px; top: 100px; height: 84px; line-height: 84px; text-align: center; font-size: ${rtl ? 38 : 36}px; font-weight: 800; color: var(--good); opacity: 0; }
      .rt3 { top: 276px; width: 3px; height: 72px; border-radius: 1px; background: var(--bad); opacity: 0; display: block; }
      #pinLab { ${S}: ${NAMEW}px; top: 0; height: 44px; line-height: 44px; font-size: ${rtl ? 34 : 33}px; font-weight: 800; color: var(--good); white-space: nowrap; opacity: 0; }
      #pin { ${S}: ${(pinX - 14).toFixed(1)}px; top: 50px; width: 28px; height: 50px; opacity: 0; }
      #pin::before { content: ""; position: absolute; left: 0; top: 0; width: 28px; height: 28px; border-radius: 50%; background: var(--good); }
      #pin::after { content: ""; position: absolute; left: 12px; top: 26px; width: 4px; height: 24px; background: var(--good); }
      #guide { ${S}: ${(pinX - 1.5).toFixed(1)}px; top: 184px; height: 186px; width: 0; border-${S}: 3px dashed var(--good); transform-origin: 50% 0; opacity: 0; }
      #flag { ${S}: ${(NAMEW + P_FIRST * TW).toFixed(1)}px; top: 200px; height: 76px; padding-${S}: 14px; border-${S}: 3px solid var(--bad); font-size: ${rtl ? 33 : 32}px; font-weight: 800; color: var(--bad); line-height: 46px; white-space: nowrap; opacity: 0; }
      .ax { top: 366px; height: 40px; line-height: 40px; font-family: "Inter", sans-serif; font-size: 30px; font-weight: 600; color: var(--muted); opacity: 0; }
      #ax1 { ${S}: ${NAMEW}px; } #ax2 { ${E}: 0; }
      #nth { ${S}: ${NAMEW}px; top: 430px; height: 48px; line-height: 48px; font-size: ${rtl ? 34 : 33}px; font-weight: 600; color: var(--muted); opacity: 0; white-space: nowrap; }
      #schem { ${E}: 0; top: 430px; height: 48px; line-height: 42px; padding: 0 18px; border-radius: 999px; border: 2px solid #4a505b; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); opacity: 0; white-space: nowrap; }
      /* 7 - one exact example */
      #hot { ${S}: ${(hotX - 2.5).toFixed(1)}px; top: ${(SLIM_TOP + 276 * SLIM - 4).toFixed(1)}px; width: 5px; height: ${(72 * SLIM + 8).toFixed(1)}px; background: var(--bad); border-radius: 2px; box-shadow: 0 0 14px 3px rgba(255,107,94,0.8); }
      #leader { ${S}: ${(hotX - 1.5).toFixed(1)}px; top: ${(SLIM_TOP + 354 * SLIM).toFixed(1)}px; width: 3px; height: ${(640 - SLIM_TOP - 354 * SLIM).toFixed(1)}px; background: var(--bad); transform-origin: 50% 0; }
      #call { left: 190px; width: 700px; top: 640px; padding: 30px 36px 34px; border-radius: 26px; background: var(--panel); border: 4px solid var(--bad); }
      #call .chips { display: flex; gap: 18px; }
      #call .chips span { padding: 8px 26px; border-radius: 14px; border: 3px solid #5a606b; background: #23272f; font-size: ${rtl ? 44 : 44}px; font-weight: 800; opacity: 0; }
      .nrow { height: 124px; display: flex; align-items: center; justify-content: space-between; opacity: 0; }
      .nrow .lab b { display: block; font-size: ${rtl ? 42 : 40}px; font-weight: 800; }
      .nrow .lab small { display: block; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); }
      .nrow .n { font-family: "Inter", sans-serif; font-size: 100px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; }
      .nrow .n u { text-decoration: none; display: inline-block; border-bottom: 8px solid transparent; padding-bottom: 2px; }
      #nexp { margin-top: 16px; } #nexp .n { color: var(--good); } #nact .n { color: var(--bad); }
      #badgeRow { height: 60px; display: flex; justify-content: center; align-items: center; }
      #badge { padding: 6px 26px; border-radius: 999px; background: var(--warn); color: #131519; font-size: ${rtl ? 36 : 34}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      /* 8 - the flip in words */
      .flip { left: 72px; right: 72px; text-align: center; font-size: ${rtl ? 84 : 80}px; line-height: 1.25; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #flipA { top: 690px; color: var(--good); } #flipB { top: ${rtl ? 810 : 800}px; color: var(--bad); }
      #calm { left: 72px; right: 72px; top: 990px; text-align: center; font-size: ${rtl ? 50 : 48}px; font-weight: 600; color: var(--muted); }
      /* 9-10 - the two reports, then the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 296 : 326}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 12 : 8}px; }
      #final > .ff { opacity: 0; }
      #pair { --rh: 136px; --fs: ${rtl ? 37 : 36}px; align-self: stretch; display: flex; gap: 24px; position: relative; }
      .rc { flex: 1; min-width: 0; padding: 12px 18px 14px; border-radius: 20px; background: #15171c; border: 3px solid #4a505b; display: flex; flex-direction: column; gap: 5px; opacity: 0; font-size: var(--fs); font-weight: 600; line-height: 1.25; }
      #c1 { color: #b9bdc4; } #c2 { border-color: var(--c); }
      .rtl1 { min-height: var(--rh); display: flex; align-items: center; font-weight: 800; font-size: calc(var(--fs) * 1.06); color: var(--ink); }
      .rchip { padding: 3px 18px 5px; border-radius: 999px; background: var(--c); color: #131519; font-weight: 800; font-size: calc(var(--fs) * 0.94); white-space: nowrap; }
      .rr { min-height: var(--rh); display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 2px dashed #3d424c; }
      .rr .pre { display: flex; flex: 1; align-items: center; justify-content: space-between; }
      .rr .post { display: none; flex: 1; }
      .rr .post b { font-weight: 800; color: var(--ink); }
      .rr .nb { display: block; white-space: nowrap; }
      .rr .g { color: var(--good); font-weight: 800; } .rr .b { color: var(--bad); font-weight: 800; }
      #k4 { justify-content: flex-start; gap: 14px; border-bottom-color: transparent; }
      #k4 > * { opacity: 0; }
      .bar { min-height: calc(var(--rh) * 0.3 + 36px); border-radius: 12px; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800; font-size: calc(var(--fs) * 0.98); margin-top: 4px; }
      .bar.b { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.12); }
      .bar.g { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.14); margin-top: auto; opacity: 0; }
      .adds { flex: 1; min-height: 84px; display: flex; flex-direction: column; justify-content: center; gap: 2px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; }
      .add { opacity: 0; } .add .ck { margin-${S}: 0.1em; margin-${E}: 0.45em; } .add.a { color: var(--warn); }
      #arrow { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; background: #131519; border: 3px solid var(--c); opacity: 0; z-index: 2; }
      #arrow::after { content: ""; position: absolute; left: ${rtl ? 16 : 10}px; top: 13px; width: 14px; height: 14px; border-top: 4px solid var(--c); border-right: 4px solid var(--c); transform: rotate(${rtl ? -135 : 45}deg); }
      .scope { font-size: ${rtl ? 32 : 32}px; font-weight: 600; text-align: center; text-wrap: balance; }
      .sw { display: inline-block; }
      .rem { align-self: stretch; display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .rrow { display: flex; align-items: center; justify-content: center; gap: 12px; }
      .remedy { font-size: ${rtl ? 33 : 32}px; font-weight: 600; color: var(--muted); opacity: 0; white-space: nowrap; }
      .rp { display: inline-flex; align-items: center; gap: 10px; padding: 5px 20px 6px 8px; padding-${S}: 8px; padding-${E}: 20px; border-radius: 999px; border: 2px solid var(--good); font-size: ${rtl ? 31 : 30}px; font-weight: 600; white-space: nowrap; opacity: 0; }
      .rp i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 26px; width: 36px; height: 36px; line-height: 36px; text-align: center; border-radius: 50%; background: var(--good); color: #131519; flex: none; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "14px 24px 16px" : "10px 24px 12px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 37 : 37}px; line-height: 1.25; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 8 : 6}px; }
      .chip { padding: ${rtl ? 7 : 5}px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: ${rtl ? 9 : 7}px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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

        <div id="rep">
          <div class="cap">${esc(c.cap)}</div>
          <div class="ttl">${title}</div>
          <div id="zone"><span id="pill">${iso(c.pill)}</span><div id="stampW"><div id="stamp" data-layout-allow-overflow>${esc(c.stamp)}</div></div></div>
          <div id="repBody">
            <div id="rbody">${words(c.body, "w")}</div>
            <div id="attach"><i class="shot"></i><span>${esc(c.attach)}</span></div>
            <div id="qrows">${qRows("qr")}</div>
          </div>
        </div>
        <div id="hook"><span id="hook1">${iso(c.hook1)}</span><span id="hook2">${esc(c.hook2)}</span></div>

        <div class="abs" id="conn"></div>
        <div class="abs" id="chk">
          <div class="chips"><span>${iso(c.chkA)}</span><span>${esc(c.chkB)}</span></div>
          <div id="res"><span>${esc(c.res)}</span><span id="resTick"><i class="ck"></i></span></div>
        </div>

        <div class="abs" id="tline"></div>
        <div class="abs dot" id="dotA"></div>
        <div class="abs dot" id="dotB"></div>
        <div class="abs" id="stem"></div>
        <div id="tiles">${tiles}</div>

        <div id="strip">
          <div id="pinLab">${iso(c.pin)}</div>
          <div id="pin"></div>
          <div class="lname" id="nameA">${esc(c.laneA)}</div>
          <div class="trk" id="trkA"></div>
          <div id="unaff">${esc(c.unaff)}</div>
          <div class="lname" id="nameB">${esc(c.laneB)}</div>
          <div class="trk" id="trkB"></div>
          ${ticks}
          <div id="guide"></div>
          <div id="flag">${iso(c.flag)}</div>
          <div class="ax" id="ax1"><bdi dir="ltr">${esc(c.ax1)}</bdi></div>
          <div class="ax" id="ax2"><bdi dir="ltr">${esc(c.ax2)}</bdi></div>
          <div id="nth">${esc(c.none)}</div>
          <div id="schem">${esc(c.schem)}</div>
        </div>

        <div class="abs" id="hot"></div>
        <div class="abs" id="leader"></div>
        <div class="abs" id="call">
          <div class="chips"><span>${iso(c.exAmt)}</span><span>${esc(c.exKind)}</span></div>
          <div class="nrow" id="nexp"><div class="lab"><b>${esc(c.exp)}</b><small>${esc(c.expSrc)}</small></div><div class="n">${big(c.expV)}</div></div>
          <div id="badgeRow"><span id="badge">${iso(c.badge)}</span></div>
          <div class="nrow" id="nact"><div class="lab"><b>${esc(c.act)}</b></div><div class="n">${big(c.actV)}</div></div>
        </div>

        <div class="abs flip" id="flipA">${esc(c.flipA)}</div>
        <div class="abs flip" id="flipB">${esc(c.flipB)}</div>
        <div class="abs" id="calm">${esc(c.calm)}</div>

        <div id="final">
          <div id="pair">
            <div class="rc" id="c1">
              <div class="rtl1">${title}</div>
              ${qRows("rr")}
              <div class="bar b"><span>${iso(c.closed4)}</span></div>
              <div class="adds"><div class="add" id="add1"><i class="ck"></i>${iso(c.add1)}</div><div class="add a" id="add2">${iso(c.add2)}</div></div>
            </div>
            <div id="arrow"></div>
            <div class="rc" id="c2">
              <div class="rtl1"><span class="rchip">${iso(c.rewrite)}</span></div>
              <div class="rr" id="k1"><span class="pre"><span>${esc(c.f1)}</span><i class="qm">${esc(c.q)}</i></span><span class="post">${esc(c.f1)} <b>${iso(c.exAmt)}</b></span></div>
              <div class="rr" id="k2"><span class="pre"><span>${esc(c.f2)}</span><i class="qm">${esc(c.q)}</i></span><span class="post">${esc(c.f2)} <b>${esc(c.exKind)}</b></span></div>
              <div class="rr" id="k3"><span class="pre"><span>${esc(c.f3)}</span><i class="qm">${esc(c.q)}</i></span><span class="post"><span class="nb">${esc(c.exp)} ${num(c.expV, "g")}</span><span class="nb">${esc(c.act)} ${num(c.actV, "b")}</span></span></div>
              <div class="rr" id="k4"><i class="prompt"></i><span>${esc(c.cmd)}</span></div>
              <div class="bar g" id="gbar"><span>${esc(c.fixed)}</span></div>
            </div>
          </div>
          <div class="scope ff" id="f1">${words(c.scope, "sw")}</div>
          <div class="rem" id="f2">
            <div class="rrow"><span class="remedy" id="remedy">${esc(c.remedy)}</span><span class="rp"><i>1</i>${esc(c.r1)}</span></div>
            <div class="rrow"><span class="rp"><i>2</i>${esc(c.r2)}</span><span class="rp"><i>3</i>${esc(c.r3)}</span></div>
          </div>
          <div class="ask ff" id="f4">${esc(c.ask)}</div>
          <div class="meta ff" id="f5">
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
      // The background drifts while the story moves and is at rest once the final frame is built.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: 42, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: 42, ease: "sine.out" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the report, its stamp and the hook are there from the first frame
      tl.fromTo("#stampW", { scale: 1.6 }, { scale: 1, duration: 0.35, ease: "back.out(1.6)" }, 0);
      tl.fromTo("#rep", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 0.3);
      tl.fromTo("#pill", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 0.6);
      tl.fromTo("#hook2", { scale: 1 }, { scale: 1.06, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 0.9);
      hide("#hook", 4.55);
      // 2 - the whole report: a body, a screenshot of the wrong screen, and three things it never says
      tl.to(["#stampW", "#pill"], { opacity: 0.25, duration: 0.3 }, 4.8);
      tl.to("#repBody", { height: 440, duration: 0.4, ease: "power2.inOut" }, 4.8);
      tl.fromTo("#rbody .w", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.2, ease: inn, stagger: 0.1 }, 5.4);
      tl.fromTo("#attach", { opacity: 0, x: ${-60 * sx} }, { opacity: 1, x: 0, duration: 0.4, ease: inn }, 6.2);
      tl.fromTo(".qr", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.3 }, 7.2);
      tl.fromTo(".qr .qm", { scale: 1 }, { scale: 1.5, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut", stagger: 0.3, immediateRender: false }, 7.45);
      // 3 - the developers' honest check: green, no blame
      tl.to("#rep", { scale: 0.6, x: ${-28 * sx}, y: 50, duration: 0.5, ease: "power3.inOut" }, 9.6);
      tl.fromTo("#chk", { opacity: 0, x: ${220 * sx} }, { opacity: 1, x: 0, duration: 0.5, ease: inn }, 10.3);
      show("#res", 11.3, { y: 16 }, 0.3);
      tl.fromTo("#resTick", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", duration: 0.3, ease: "none" }, 11.4);
      tl.to(["#stampW", "#pill"], { opacity: 1, duration: 0.3 }, 12.4);
      tl.fromTo("#stampW", { scale: 1 }, { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 12.4);
      tl.fromTo("#conn", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, 12.5);
      // 4 - two weeks later
      hide("#conn", 14, 0.15);
      tl.to("#rep", { scale: 0.04, y: 390, opacity: 0, duration: 0.35, ease: "power2.in" }, 14);
      tl.to("#chk", { scale: 0.04, y: -190, opacity: 0, duration: 0.35, ease: "power2.in" }, 14);
      tl.fromTo("#tline", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "power1.inOut" }, 14.05);
      show("#dotA", 14.25, { scale: 0.2 }, 0.3);
      show("#dotB", 14.35, { scale: 0.2 }, 0.3);
      tl.fromTo("#stem", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 14.8);
      tl.fromTo(".tile", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.07 }, 15);
      ["#tile1", "#tile3"].forEach((s, i) => {
        const t = 15.7 + i * 0.25;
        tl.to(s, { scaleX: 0, duration: 0.14, ease: "power1.in" }, t);
        tl.set(s, { backgroundColor: "rgba(242,184,75,0.16)", borderColor: "#f2b84b" }, t + 0.14);
        tl.set(s + " .tbar", { opacity: 0 }, t + 0.14);
        tl.set(s + " b", { opacity: 1 }, t + 0.14);
        tl.to(s, { scaleX: 1, duration: 0.18, ease: "back.out(2)" }, t + 0.14);
      });
      // 5 - so where was the bug? Two neutral lanes and the pin of the check
      hide(["#tline", "#dotA", "#dotB", "#stem", ".tile"], 17.8, 0.22);
      tl.fromTo(".trk", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: "power2.inOut", stagger: 0.12 }, 18.5);
      tl.fromTo(".lname", { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.12 }, 18.5);
      tl.fromTo(".ax", { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.2 }, 19);
      tl.fromTo("#pin", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.5, ease: "bounce.out" }, 19.6);
      tl.fromTo("#pinLab", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 19.9);
      tl.fromTo("#schem", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 20.2);
      // 6 - where the bug lives: scattered amounts on the international lane, from 2,870 up
      const cnt = document.querySelector("#h6 .num bdi"), cv = { v: 0 };
      cnt.style.minWidth = cnt.offsetWidth + "px";
      tl.fromTo(cv, { v: 0 }, { v: 407, duration: 0.8, ease: "power1.out", onUpdate: () => { cnt.textContent = String(Math.round(cv.v)); } }, 21.7);
      tl.fromTo(".rt3.first", { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: "back.out(3)" }, 22.2);
      tl.fromTo("#flag", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 22.3);
      tl.fromTo(".rt3:not(.first)", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", stagger: 0.04 }, 22.6);
      tl.to("#trkA", { backgroundColor: "rgba(108,196,160,0.22)", borderColor: "#6cc4a0", duration: 0.4 }, 24.4);
      tl.fromTo("#unaff", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 24.5);
      tl.to("#nameA", { color: "#6cc4a0", duration: 0.3 }, 24.4);
      tl.fromTo("#guide", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.4, ease: "power2.out" }, 24.9);
      tl.fromTo("#nth", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 25.4);
      // 7 - one exact example, hanging on a leader line from the 3,090 tick
      hide("#nth", 27, 0.2);
      tl.to("#strip", { opacity: 0.4, scale: ${SLIM}, y: ${SLIM_TOP - STRIP_TOP}, duration: 0.5, ease: "power3.inOut" }, 27);
      tl.fromTo("#hot", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 27.45);
      tl.fromTo("#leader", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: "none" }, 27.5);
      show("#call", 27.6, { y: -40 }, 0.4);
      tl.fromTo("#call .chips span", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.15 }, 27.8);
      tl.fromTo(".nrow", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: inn, stagger: 0.35 }, 28.6);
      tl.to("#nexp .n u", { borderBottomColor: "#6cc4a0", duration: 0.2 }, 29.8);
      tl.to("#nact .n u", { borderBottomColor: "#ff6b5e", duration: 0.2 }, 29.8);
      tl.fromTo("#badge", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 29.9);
      // 8 - quiet beat: an honest result, the wrong conclusion
      hide(["#call", "#leader", "#hot", "#strip"], 31.8, 0.14);
      show("#flipA", 31.95, { y: 20 }, 0.4);
      show("#flipB", 32.8, { y: 20 }, 0.4);
      tl.fromTo("#calm", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "none" }, 33.6);
      hide(["#flipA", "#flipB", "#calm"], 35.12);
      // 9 - same bug, two reports
      tl.fromTo("#c1", { opacity: 0, x: ${-80 * sx} }, { opacity: 1, x: 0, duration: 0.45, ease: inn }, 35.8);
      tl.fromTo("#c2", { opacity: 0, x: ${80 * sx} }, { opacity: 1, x: 0, duration: 0.45, ease: inn }, 36.2);
      show("#arrow", 36.5, { scale: 0.3 }, 0.3);
      ["#k1", "#k2", "#k3"].forEach((s, i) => {
        const t = 36.6 + i * 0.4;
        tl.set(s + " .pre", { display: "none" }, t);
        tl.set(s + " .post", { display: "block" }, t);
        tl.fromTo(s + " .post", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, t);
        tl.set(s, { borderBottomStyle: "solid", borderBottomColor: "rgba(${rgb(v.color)}, 0.45)" }, t);
      });
      tl.fromTo("#k4 > *", { opacity: 0, x: ${-16 * sx} }, { opacity: 1, x: 0, duration: 0.3, ease: inn, stagger: 0.08 }, 37.9);
      tl.fromTo("#gbar", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.6)" }, 38.5);
      // 10 - the final frame: the whole lesson, built by 42.0 and then still
      tl.to("#pair", { "--rh": "${rtl ? 48 : 44}px", "--fs": "${rtl ? 31 : 30}px", duration: 0.5, ease: "power2.inOut" }, 40.9);
      tl.fromTo(".add", { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.12 }, 41.15);
      show("#f1", 41.2, { y: 16 }, 0.3);
      tl.fromTo("#remedy", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 41.4);
      tl.fromTo(".rp", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.15 }, 41.4);
      show("#f4", 41.6, { y: 16 }, 0.25);
      show("#f5", 41.75, { y: 16 }, 0.25);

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
  const title = c.title + (c.titleMarks || "");
  const extra = {
    h2: (t) => `${t}\n${c.body}\n${c.attach}\n${c.f1} ${c.q} · ${c.f2} ${c.q} · ${c.f3} ${c.q}`,
    h3: (t) => `${t}\n${c.chkA} · ${c.chkB} · ${c.res}\n${c.stamp}`,
    h4: (t) => `${t}\n${c.short}`,
    h5: (t) => `${t}\n${c.laneA} / ${c.laneB} · ${c.pin}\n${c.schem}`,
    h6: (t) => `${t}\n${c.flag} · ${c.laneA} · ${c.unaff} · ${c.none}\n${c.schem}`,
    h7: (t) => `${t} ${c.exAmt} · ${c.exKind}\n${c.exp} · ${c.expSrc} ${c.expV}\n${c.act} ${c.actV} · ${c.badge}`,
    h9: (t) => `${t}\n${title}: ${c.closed4}\n${c.rewrite}: ${c.f1} ${c.exAmt} · ${c.f2} ${c.exKind} · ${c.exp} ${c.expV} · ${c.act} ${c.actV} · ${c.cmd} · ${c.fixed}`,
  };
  const cues = [[0.1, 4.7, `${c.cap}: ${title}\n${c.stamp} · ${c.pill}\n${c.hook1} ${c.hook2}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h7") { cues.push([a + 0.05, b - 0.1, extra.h7(c[k])]); cues.push([31.9, 35.3, `${c.flipA} ${c.flipB}\n${c.calm}`]); continue; }
    if (k === "h10") {
      cues.push([a + 0.05, 43.5, `${c[k]}\n${c.add1} · ${c.add2}\n${c.scope}`]);
      cues.push([43.6, D - 0.2, `${c.remedy} 1 ${c.r1} · 2 ${c.r2} · 3 ${c.r3}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the stamped report with "Closed in 4 minutes. The bug was real."
export const coverAt = 2.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.8, 9.6, 14, 17.8, 21.6, 27, 31.8, 35.4, 40.6, 43.6, 49];
