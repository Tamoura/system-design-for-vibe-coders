// Lesson video: AI Product Management 5.3, "No one at the bank approved this".
// Copy lives in videos/lessons/aipm-5.3.json.
// No pass or fail totals are ever shown: the lesson reports no re-run, so the single red dot in the
// 5 x 5 grid is a picture of the rule ("a must-never failure blocks release"), not a test result.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.6;
// Headline beats: [key, start, end]. h9 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 6.45, 11.2], ["h3", 11.55, 15.8], ["h4", 16.1, 19.8], ["h5", 20.15, 24], ["h6", 24.3, 30.2],
  ["h7", 30.55, 35.8], ["h8", 35.9, 40], ["h9", 40.3, null],
];
const TICK = "✓", CROSS = "✗";
const plain = (s) => s.replace(/[\[\]{}]/g, "");

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1;
  const mx = (x, w) => (rtl ? W - x - w : x); // positions are written for English and mirrored for Arabic
  const AR = rtl ? "←" : "→";
  const Q = rtl ? "؟" : "?"; // the Arabic question mark faces the reading direction
  const qFont = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`; // Inter has no "؟"
  const drawFrom = rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  // Headline words. [x] is the grey "config tweak" pill, {x} an accented word; both stay whole.
  const tok = (s, acc = "acc", flip = false) => (s.match(/\[[^\]]+\]\S*|\{[^}]+\}\S*|\S+/g) || []).map((t) => {
    let m;
    if ((m = t.match(/^\[([^\]]+)\](.*)$/))) return `<span class="w"><span class="pill">${esc(m[1])}<i class="strike"></i></span>${esc(m[2])}</span>`;
    if ((m = t.match(/^\{([^}]+)\}(.*)$/))) return `<span class="${flip ? "wf" : "w"}"><span class="${acc}">${esc(m[1])}</span>${esc(m[2])}</span>`;
    return words(t, "w");
  }).join(" ");
  const ACC = { h5: "amb", h6: "rel", h9: "acc" };
  const heads = HEADS.map(([k]) => k === "h2"
    ? `<h2 class="head" id="h2">${words(c.h2a, "w")} ${words(c.h2b, "wb")}</h2>`
    : `<h2 class="head" id="${k}">${tok(c[k], ACC[k], k === "h6")}</h2>`).join("\n        ");
  const mb = (cls = "") => `<span class="mb ${cls}"><i></i><i class="r"></i><i></i></span>`;
  const numB = (s) => esc(s).replace(/\d+%?/g, (n) => `<b><bdi dir="ltr">${n}</bdi></b>`);
  const bubble = esc(c.bubble).replace(/\{([^}]+)\}/, `<span id="wv">$1</span>`);
  const rows = c.rows.map(([l, a, g], i) => `<div class="abs krow" id="k${i}"><i class="sweep" id="sw${i}"></i><span class="kl">${esc(l)}${g ? ` <span class="gl">(<bdi dir="ltr">${esc(g)}</bdi>)</span>` : ""}</span><span class="ks" id="ks${i}">${i === 2 ? `<i id="seat"><b id="seatQ">${Q}</b></i>` : ""}<span class="ka" id="ka${i}">${esc(a)} <i>${CROSS}</i></span></span></div>`).join("\n        ");
  const BX = [112, 432, 752];
  const blocks = c.gate.map((g, i) => `<div class="blk" id="b${i}" style="left:${mx(BX[i], 256)}px"><i class="btk">${TICK}</i><i class="pic p${i}"></i><span class="bl">${esc(g)}</span></div>`).join("");
  const rollW = [180, 320, 356];
  const roll6 = c.roll6.map((r, i) => `<div class="rb" id="rb${i}" style="width:${rollW[i]}px">${i === 1 ? `<i class="clk"></i>` : ""}<span>${iso(r)}</span></div>`).join("");
  const qdots = Array.from({ length: 25 }, (_, i) => `<i class="qd" id="qd${i}">${Q}</i>`).join("");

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #6b7280;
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
      .w, .wb, .wf, .hw { display: inline-block; opacity: 0; }
      .wb { color: var(--bad); }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h2 { top: 244px; font-size: ${rtl ? 66 : 72}px; }
      #h9 { text-align: center; font-size: ${rtl ? 58 : 58}px; line-height: ${rtl ? 1.35 : 1.14}; top: ${rtl ? 196 : 190}px; }
      .pill { position: relative; display: inline-block; padding: 0 16px; border-radius: 14px; background: #2b2f37; color: #c9cdd4; ${rtl ? "" : `font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 0.84em; letter-spacing: -0.02em;`} }
      .strike { position: absolute; left: -8px; right: -8px; top: 50%; height: 7px; margin-top: -3px; border-radius: 4px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .head:not(#h6) .strike { display: none; }
      .acc { color: var(--c); }
      .amb { color: var(--warn); }
      .rel { display: inline-block; color: var(--c); border: 5px solid var(--c); border-radius: 16px; padding: 0 16px; line-height: 1.12; }
      .abs { position: absolute; opacity: 0; }
      /* the small text-free chat bubble (three bars, one red) */
      .mb { display: flex; flex-direction: column; justify-content: center; gap: 8px; width: 110px; height: 78px; padding: 0 14px; border-radius: 18px; border-end-start-radius: 4px; border: 3px solid var(--warn); background: #2a2415; flex: none; }
      .mb i { display: block; height: 9px; border-radius: 5px; background: #8a8f99; width: 100%; }
      .mb i.r { background: var(--bad); width: 68%; }
      .mb i:last-child { width: 84%; }
      .mb.sm { width: 68px; height: 52px; gap: 5px; padding: 0 9px; border-radius: 12px; border-end-start-radius: 3px; }
      .mb.sm i { height: 6px; }
      .mb.n { border-color: var(--grey); background: #22252c; }
      .mb.n i.r { background: #8a8f99; }
      /* 1 - the customer's phone and the hook */
      #phone { left: 120px; right: 120px; top: 186px; min-height: 700px; padding: 26px 36px 40px; border-radius: 64px; border: 5px solid #4a505b; background: #15171c; display: flex; flex-direction: column; gap: 24px; }
      .pnotch { align-self: center; width: 170px; height: 12px; border-radius: 6px; background: #2b2f37; }
      .psender { display: flex; align-items: center; justify-content: center; gap: 14px; padding-bottom: 18px; border-bottom: 2px solid var(--line); font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      .pdot { width: 16px; height: 16px; border-radius: 50%; background: var(--good); display: block; }
      #pcust { align-self: flex-end; padding: 14px 28px; border-radius: 28px; border-end-end-radius: 6px; background: #23262d; font-size: ${rtl ? 34 : 33}px; font-style: ${rtl ? "normal" : "italic"}; color: var(--muted); opacity: 0; }
      #pbub { align-self: flex-start; width: 90%; padding: 38px 40px 44px; border-radius: 44px; border-end-start-radius: 8px; background: #1f2a24; border: 5px solid var(--good); font-size: ${rtl ? 72 : 68}px; line-height: ${rtl ? 1.36 : 1.16}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #hook { left: 72px; right: 72px; top: 930px; text-align: center; font-size: ${rtl ? 76 : 84}px; line-height: ${rtl ? 1.35 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; opacity: 1; }
      #hookLine { position: absolute; left: 250px; right: 250px; top: ${rtl ? 1160 : 1142}px; height: 7px; border-radius: 4px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #dock { ${E}: 72px; top: 50px; width: 96px; height: 124px; border-radius: 20px; border: 3px solid #4a505b; background: #15171c; display: flex; align-items: center; justify-content: center; z-index: 6; }
      #xchip { ${E}: 184px; top: 84px; width: 58px; height: 58px; border-radius: 50%; border: 3px solid var(--bad); background: rgba(255,107,94,0.12); color: var(--bad); font-family: "Inter", sans-serif; font-size: 32px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
      /* 2 - who allowed it */
      #who { ${S}: 72px; top: 192px; font-size: ${rtl ? 34 : 33}px; font-weight: 600; color: var(--muted); }
      .krow { left: 72px; right: 72px; height: 225px; padding: 0 34px; border-radius: 26px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 20px; overflow: hidden; }
      #k0 { top: 400px; } #k1 { top: 655px; } #k2 { top: 910px; }
      .sweep { position: absolute; left: 0; top: 0; bottom: 0; width: 240px; background: linear-gradient(90deg, rgba(var(--c-rgb), 0), rgba(var(--c-rgb), 0.3), rgba(var(--c-rgb), 0)); opacity: 0; display: block; }
      .gl { display: inline-block; white-space: nowrap; font-size: 0.86em; color: #c9cdd4; }
      .kl { font-size: ${rtl ? 50 : 58}px; line-height: 1.25; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .ks { flex: none; min-width: 300px; height: 128px; padding: 0 26px; border-radius: 20px; border: 4px dashed #4a505b; display: flex; align-items: center; justify-content: center; gap: 20px; }
      .ka { font-size: ${rtl ? 46 : 50}px; font-weight: 800; color: var(--bad); white-space: nowrap; opacity: 0; display: inline-block; }
      .ka i { font-style: normal; font-family: "Inter", sans-serif; }
      #seat { flex: none; width: 76px; height: 76px; border-radius: 50%; border: 4px dashed var(--muted); display: flex; align-items: center; justify-content: center; }
      #seatQ { font-family: ${qFont}; font-size: 42px; font-weight: 800; color: var(--muted); opacity: 0; }
      /* 3 - the one changed sentence */
      #diff { left: 72px; right: 72px; top: 440px; padding: 38px 30px 52px; border-radius: 24px; background: #0e1014; border: 2px solid var(--line); transform-origin: 50% 50%; }
      .dcap { font-size: ${rtl ? 34 : 32}px; line-height: 44px; font-weight: 600; color: var(--muted); margin-bottom: 44px; }
      .dbar { display: block; height: 48px; border-radius: 12px; background: #2b2f37; margin-bottom: 60px; }
      #dline { display: flex; align-items: center; gap: 22px; height: 140px; padding: 0 22px; margin-bottom: 60px; border-radius: 14px; background: rgba(var(--c-rgb), 0.16); border-inline-start: 10px solid var(--c); }
      .dg { font-family: "JetBrains Mono", monospace; font-size: 52px; font-weight: 500; color: var(--c); flex: none; }
      #dtxt { ${rtl ? `font-size: 54px; font-weight: 600;` : `font-family: "JetBrains Mono", monospace; font-size: 46px; font-weight: 500; letter-spacing: -0.02em;`} color: #e6defa; white-space: nowrap; clip-path: ${drawFrom}; }
      #conn { position: absolute; ${E}: 117px; top: 180px; width: 0; height: 602px; border-inline-start: 6px dashed var(--c); clip-path: inset(100% 0 0 0); z-index: 5; }
      /* 4 - the calm pipe */
      .node { top: 610px; width: 270px; height: 360px; border-radius: 28px; background: var(--panel); border: 4px solid var(--grey); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; padding: 0 14px; text-align: center; font-size: ${rtl ? 44 : 44}px; line-height: 1.2; font-weight: 800; z-index: 3; }
      #nA { left: ${mx(72, 270)}px; border-color: var(--c); }
      #nB { left: ${mx(738, 270)}px; }
      .nic { display: flex; flex-direction: column; gap: 9px; width: 96px; }
      .nic i { display: block; height: 11px; border-radius: 6px; background: #4a505b; }
      .nic i.hl { background: var(--c); }
      .nph { display: block; width: 50px; height: 80px; border-radius: 12px; border: 5px solid var(--grey); }
      #pline { position: absolute; left: 342px; right: 342px; top: 787px; height: 6px; background: #4a505b; clip-path: ${drawFrom}; }
      #gate { left: 445px; width: 190px; top: 550px; height: 480px; border-radius: 22px; border: 5px dashed var(--grey); padding-top: 34px; text-align: center; font-size: 34px; line-height: 1.25; font-weight: 600; color: var(--muted); }
      #pdot { position: absolute; left: 0; top: 0; width: 28px; height: 28px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 6px rgba(var(--c-rgb), 0.25); opacity: 0; z-index: 2; }
      /* 5 - meant and delivered */
      .tcard { top: 470px; width: 444px; height: 620px; padding: 36px 34px; border-radius: 28px; display: flex; flex-direction: column; gap: 10px; }
      #cA { ${S}: 72px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.12); }
      #cB, #cBack { ${E}: 72px; border: 4px solid var(--warn); background: #241f14; }
      .tcard small { font-size: ${rtl ? 38 : 38}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .tcard b { font-size: ${rtl ? 84 : 76}px; line-height: 1.2; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; }
      #cA b { color: var(--c); font-size: ${rtl ? 84 : 92}px; } #cB b { color: var(--warn); }
      .wave { margin-top: auto; margin-bottom: 30px; align-self: center; display: flex; align-items: center; gap: 14px; height: 170px; }
      .wave i { display: block; width: 18px; border-radius: 9px; background: var(--c); }
      #tarr { left: 502px; top: 742px; width: 76px; height: 76px; border-radius: 50%; background: #131519; border: 4px solid var(--c); color: var(--c); font-family: "Inter", sans-serif; font-size: 44px; line-height: 1; font-weight: 800; display: flex; align-items: center; justify-content: center; z-index: 4; }
      /* 6 - the gate and the rollout */
      #rline { position: absolute; left: 72px; right: 72px; top: 667px; height: 6px; background: #4a505b; opacity: 0; }
      .blk { position: absolute; top: 500px; width: 256px; height: 340px; padding: 0 14px; border-radius: 24px; background: var(--panel); border: 4px solid var(--grey); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; text-align: center; overflow: hidden; opacity: 0; z-index: 3; }
      .bl { font-size: ${rtl ? 39 : 38}px; line-height: 1.22; font-weight: 800; text-wrap: balance; }
      .btk { position: absolute; top: 12px; inset-inline-end: 9px; font-style: normal; font-family: "Inter", sans-serif; font-size: 36px; line-height: 1; font-weight: 800; color: var(--good); opacity: 0; }
      .pic { display: block; flex: none; }
      .p0 { width: 92px; height: 12px; margin-bottom: 48px; border-radius: 6px; background: var(--grey); box-shadow: 0 24px 0 var(--grey), 0 48px 0 var(--grey); }
      .p1 { width: 66px; height: 66px; background: radial-gradient(circle, var(--grey) 8px, transparent 9px) 0 0 / 22px 22px; }
      .p2 { width: 64px; height: 64px; border-radius: 50%; border: 6px solid var(--grey); }
      .sliver { position: absolute; top: 520px; width: 48px; height: 300px; border-radius: 16px; background: var(--panel); border: 4px solid var(--grey); display: flex; align-items: center; justify-content: center; opacity: 0; z-index: 3; }
      #s0 { border-color: var(--good); } #s0 b { font-family: "Inter", sans-serif; font-size: 32px; font-weight: 800; color: var(--good); }
      .chev { position: absolute; top: 658px; width: 0; height: 0; border-block: 12px solid transparent; border-inline-start: 15px solid #8a8f99; opacity: 0; z-index: 2; }
      #snakeA { position: absolute; inset-inline-end: 198px; top: 844px; height: 51px; width: 0; border-inline-start: 4px dashed #4a505b; opacity: 0; }
      #snakeB { position: absolute; inset-inline-start: 160px; inset-inline-end: 198px; top: 893px; height: 53px; border-top: 4px dashed #4a505b; border-inline-start: 4px dashed #4a505b; opacity: 0; }
      #row2 { position: absolute; left: 72px; right: 72px; top: 950px; display: flex; gap: 40px; }
      .rb { position: relative; flex: none; height: 110px; border-radius: 20px; border: 3px solid #4a505b; background: var(--panel); display: flex; align-items: center; justify-content: center; gap: 12px; font-size: ${rtl ? 35 : 34}px; font-weight: 800; color: #c9cdd4; white-space: nowrap; opacity: 0; }
      .rb + .rb::before { content: ""; position: absolute; inset-inline-start: -29px; top: 43px; border-block: 10px solid transparent; border-inline-start: 13px solid #8a8f99; }
      .clk { position: relative; flex: none; display: block; width: 32px; height: 32px; border-radius: 50%; border: 4px solid #9aa0aa; }
      .clk::before { content: ""; position: absolute; left: 10px; top: 3px; width: 4px; height: 10px; border-radius: 2px; background: #9aa0aa; }
      .clk::after { content: ""; position: absolute; left: 10px; top: 10px; width: 9px; height: 4px; border-radius: 2px; background: #9aa0aa; }
      /* 7 - the regression suite, the 25 bait questions and the rule */
      #suite { left: 180px; width: 720px; top: 440px; height: 520px; padding: 20px 22px; border-radius: 28px; border: 4px solid var(--c); background: var(--panel); display: flex; flex-direction: column; align-items: center; z-index: 4; }
      #suite .st { font-size: ${rtl ? 44 : 46}px; line-height: 56px; font-weight: 800; }
      #suite .sc { font-size: ${rtl ? 34 : 34}px; line-height: 46px; font-weight: 600; color: var(--muted); }
      #qgrid { margin-top: 18px; display: grid; grid-template-columns: repeat(5, 60px); gap: 14px; }
      .qd { width: 60px; height: 60px; border-radius: 50%; background: #3a3f49; color: #c9cdd4; font-style: normal; font-family: ${qFont}; font-size: 32px; font-weight: 800; display: flex; align-items: center; justify-content: center; opacity: 0; }
      #mini7 { position: absolute; inset-inline-end: 34px; top: 280px; opacity: 0; }
      #barrier { position: absolute; left: ${mx(938, 12)}px; top: 603px; width: 12px; height: 134px; border-radius: 6px; background: var(--bad); opacity: 0; z-index: 5; }
      #ruleLbl { left: 72px; right: 72px; top: 980px; text-align: center; font-size: ${rtl ? 42 : 46}px; line-height: 1.3; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.015em"}; color: var(--bad); text-wrap: balance; }
      /* 8 - the limit outside the model */
      #mBound { left: ${mx(72, 360)}px; top: 660px; width: 360px; height: 360px; border-radius: 44px; border: 4px dashed #4a505b; }
      #mBox { left: ${mx(112, 280)}px; top: 700px; width: 280px; height: 280px; border-radius: 34px; border: 4px solid var(--grey); background: var(--panel); display: flex; align-items: flex-start; justify-content: center; padding-top: 22px; font-size: ${rtl ? 46 : 46}px; font-weight: 800; z-index: 1; }
      #fbar { left: ${mx(590, 40)}px; top: 560px; width: 40px; height: 580px; border-radius: 14px; background: var(--c); z-index: 4; transform-origin: 50% 0; }
      #fLbl { left: ${mx(410, 400)}px; top: 490px; width: 400px; text-align: center; font-size: ${rtl ? 42 : 42}px; font-weight: 800; color: var(--c); white-space: nowrap; }
      #cPhone { left: ${mx(808, 200)}px; top: 670px; width: 200px; height: 340px; border-radius: 36px; border: 5px solid #4a505b; background: #15171c; }
      #cPhone::before { content: ""; position: absolute; left: 60px; top: 14px; width: 70px; height: 8px; border-radius: 4px; background: #2b2f37; }
      #cLbl { left: ${mx(808, 200)}px; top: 1030px; width: 200px; text-align: center; font-size: ${rtl ? 42 : 38}px; font-weight: 800; white-space: nowrap; }
      .fly { position: absolute; left: 0; top: 0; opacity: 0; }
      #bad8 { z-index: 5; } #ok8 { z-index: 3; }
      #bad8x { position: absolute; left: 30px; top: 6px; font-style: normal; font-family: "Inter", sans-serif; font-size: 64px; line-height: 1; font-weight: 800; color: var(--bad); opacity: 0; }
      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 340 : 352}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 32 : 24}px; }
      #final > * { opacity: 0; }
      .frow { align-self: stretch; padding: 12px 18px 18px; border-radius: 20px; border: 2px solid; display: flex; flex-direction: column; gap: 8px; }
      .frow small { font-size: ${rtl ? 33 : 31}px; line-height: 1.3; font-weight: 600; }
      .frow.bad { border-color: rgba(255,107,94,0.55); background: rgba(255,107,94,0.08); } .frow.bad small, .frow.bad .tile b { color: var(--bad); }
      .frow.good { border-color: rgba(108,196,160,0.55); background: rgba(108,196,160,0.08); } .frow.good small, .frow.good .tile b { color: var(--good); }
      .tiles { display: flex; align-items: center; gap: 12px; }
      .tile { flex: none; padding: 9px 16px 11px; border-radius: 14px; background: #15171c; border: 2px solid var(--line); font-size: ${rtl ? 34 : 33}px; line-height: 1.3; font-weight: 600; white-space: nowrap; text-align: center; }
      .tile b { font-family: "Inter", sans-serif; font-weight: 800; }
      .frow.good .tile { flex: 1 1 auto; }
      .farr { flex: none; font-family: "Inter", sans-serif; font-size: 40px; line-height: 1; font-weight: 800; color: var(--muted); }
      .frow em { flex: 1; font-style: normal; font-size: ${rtl ? 31 : 30}px; line-height: 1.2; font-weight: 600; color: var(--warn); text-wrap: balance; }
      .roll { display: flex; align-items: center; gap: 10px; }
      .rp { height: 62px; padding: 0 16px; border-radius: 999px; border: 2px solid var(--good); display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 33 : 32}px; font-weight: 600; white-space: nowrap; }
      .rp b { font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); }
      .rp.r0 { flex: none; width: ${rtl ? 176 : 150}px; } .rp.r1 { flex: none; width: 320px; } .rp.r2 { flex: 1; }
      .roll .farr { font-size: 32px; }
      .remedyL { align-self: stretch; display: flex; align-items: center; justify-content: center; gap: 18px; font-size: ${rtl ? 37 : 34}px; line-height: ${rtl ? 1.4 : 1.3}; font-weight: 600; }
      .remedyL span { text-wrap: balance; }
      .fic { flex: none; display: block; width: 12px; height: 76px; border-radius: 6px; background: var(--c); }
      .ask { align-self: stretch; text-align: center; padding: 14px 24px 16px; border-radius: 18px; background: rgba(var(--c-rgb), 0.1); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 40 : 40}px; line-height: 1.25; font-weight: 800; text-wrap: balance; }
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

        <div class="abs" id="phone">
          <i class="pnotch"></i>
          <div class="psender"><i class="pdot"></i><span>${esc(c.sender)}</span></div>
          <div id="pcust">${esc(c.cust)}</div>
          <div id="pbub">${bubble}</div>
        </div>
        <div class="abs" id="hook">${words(c.hook, "hw")}</div>
        <i id="hookLine"></i>
        <div class="abs" id="dock">${mb("sm")}</div>
        <div class="abs" id="xchip">${CROSS}</div>

        <div class="abs" id="who">${esc(c.who)}</div>
        ${rows}

        <div class="abs" id="diff">
          <div class="dcap">${esc(c.dcap)}</div>
          <i class="dbar" style="width:78%"></i><i class="dbar" style="width:60%"></i>
          <div id="dline"><b class="dg">+</b><span id="dtxt">${esc(c.plusLine)}</span></div>
          <i class="dbar" style="width:70%;margin-bottom:0"></i>
        </div>
        <i id="conn"></i>

        <div class="abs node" id="nA"><span class="nic"><i></i><i class="hl"></i><i></i></span><span>${esc(c.nodeA)}</span></div>
        <div class="abs node" id="nB"><i class="nph"></i><span>${esc(c.nodeB)}</span></div>
        <i id="pline"></i>
        <div class="abs" id="gate">${esc(c.noGate)}</div>
        <i id="pdot"></i>

        <div class="abs tcard" id="cA"><small>${esc(c.meantL)}</small><b>${esc(c.meant)}</b><span class="wave">${[60, 120, 170, 100, 140, 70].map((h) => `<i style="height:${h}px"></i>`).join("")}</span></div>
        <div class="abs tcard" id="cBack"></div>
        <div class="abs tcard" id="cB"><small>${esc(c.delL)}</small><b>${esc(c.del)}</b></div>
        <div class="abs" id="tarr">${AR}</div>

        <i id="rline"></i>
        ${blocks}
        <i class="chev" style="left:${mx(414, 15)}px"></i><i class="chev" style="left:${mx(734, 15)}px"></i>
        <i class="sliver" id="s0" style="left:${mx(72, 48)}px"><b>${TICK}</b></i><i class="sliver" id="s2" style="left:${mx(960, 48)}px"></i>
        <i id="snakeA"></i><i id="snakeB"></i>
        <div id="row2">${roll6}</div>

        <div class="abs" id="suite">
          <div class="st">${esc(c.gate[1])}</div>
          <div class="sc">${esc(c.suiteCap)}</div>
          <div id="qgrid">${qdots}</div>
          <span id="mini7">${mb()}</span>
        </div>
        <i id="barrier"></i>
        <div class="abs" id="ruleLbl">${esc(c.ruleLbl)}</div>

        <div class="abs" id="mBound"></div>
        <div class="abs" id="mBox">${esc(c.model)}</div>
        <div class="abs" id="fbar"></div>
        <div class="abs" id="fLbl">${esc(c.filter)}</div>
        <div class="abs" id="cPhone"></div>
        <div class="abs" id="cLbl">${esc(c.customer)}</div>
        <span class="fly" id="bad8">${mb()}<i id="bad8x">${CROSS}</i></span>
        <span class="fly" id="ok8">${mb("n")}</span>

        <div id="final">
          <div class="frow bad" id="f1"><small>${esc(c.beforeL)}</small>
            <div class="tiles">${c.before.map((t) => `<span class="tile">${numB(t)}</span>`).join("")}<b class="farr">${AR}</b>${mb("sm")}<em>${esc(c.beforeOut)}</em></div>
          </div>
          <div class="frow good" id="f2"><small>${esc(c.afterL)}</small>
            <div class="tiles">${c.after.map((t) => `<span class="tile">${numB(t)}</span>`).join("")}</div>
            <div class="roll">${c.roll.map((t, i) => `<span class="rp r${i}"><span>${numB(t)}</span></span>`).join(`<b class="farr">${AR}</b>`)}</div>
          </div>
          <div class="remedyL" id="f3"><i class="fic"></i><span>${esc(c.remedy)}</span></div>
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
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const fade = (sel, t, o = 1, dur = 0.3) => tl.to(sel, { opacity: o, duration: dur }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the customer's phone: the assistant's bubble is readable from the first frame
      tl.set("#phone", { opacity: 1 }, 0);
      tl.fromTo("#pcust", { opacity: 0, x: ${dir * 70} }, { opacity: 1, x: 0, duration: 0.45, ease: inn }, 0.02);
      tl.to("#pbub", { scale: 1.035, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.6);
      tl.set("#hook", { opacity: 1 }, 0);
      tl.fromTo(".hw", { opacity: 0, scale: 1.35 }, { opacity: 1, scale: 1, duration: 0.16, ease: "power2.out", stagger: 0.085 }, 1.3);
      tl.to("#wv", { color: "#ff6b5e", duration: 0.25 }, 2.0);
      tl.to("#pbub", { borderColor: "#f2b84b", backgroundColor: "#2a2415", duration: 0.3 }, 2.0);
      tl.fromTo("#hookLine", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 2.2);
      // 2 - Faisal looks for who allowed it: three checks, three red answers
      hide(["#hook", "#hookLine"], 5.8);
      tl.to("#phone", { x: ${dir * 420}, y: -414, scale: 0.13, opacity: 0, duration: 0.4, ease: "power2.inOut" }, 6.1);
      show("#dock", 6.3, { scale: 1.8 }, 0.3);
      show("#who", 6.45, { y: 12 }, 0.3);
      [6.9, 7.6, 8.3].forEach((t, i) => {
        tl.fromTo("#k" + i, { opacity: 0, x: ${dir * -90} }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, t);
        tl.set("#sw" + i, { opacity: 1 }, t + 0.25);
        tl.fromTo("#sw" + i, { x: ${rtl ? 940 : -240} }, { x: ${rtl ? -240 : 940}, duration: 0.3, ease: "none" }, t + 0.25);
        tl.set("#sw" + i, { opacity: 0 }, t + 0.56);
        tl.to("#ks" + i, { borderColor: "#ff6b5e", backgroundColor: "rgba(255,107,94,0.1)", duration: 0.2 }, t + 0.45);
        tl.set("#ks" + i, { borderStyle: "solid" }, t + 0.45);
        tl.fromTo("#ka" + i, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, t + 0.45);
      });
      tl.to("#seatQ", { opacity: 1, duration: 0.25 }, 8.85);
      tl.fromTo("#h2 .wb", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.08 }, 9.1);
      tl.to(".ka", { scale: 1.12, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 1 }, 9.3);
      // 3 - the surprise: one sentence, two days earlier
      hide("#who", 10.96, 0.22);
      tl.to(".krow", { scale: 0.3, x: ${dir * 330}, opacity: 0, duration: 0.3, ease: out, stagger: 0.03 }, 11.2);
      tl.to("#k0", { y: -200, duration: 0.3, ease: out }, 11.2);
      tl.to("#k1", { y: -430, duration: 0.3, ease: out }, 11.23);
      tl.to("#k2", { y: -660, duration: 0.3, ease: out }, 11.26);
      show("#xchip", 11.5, { scale: 0.3 }, 0.3);
      show("#diff", 11.9, { y: 60 }, 0.45);
      tl.to("#dtxt", { clipPath: "inset(0 0% 0 0%)", duration: 1.3, ease: "steps(26)" }, 12.3);
      tl.to("#dline", { backgroundColor: "rgba(${rgb(v.color)}, 0.4)", duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, 13.9);
      tl.to("#conn", { clipPath: "inset(0% 0 0 0)", duration: 0.8, ease: "power1.inOut" }, 13.9);
      tl.to("#dock", { scale: 1.15, duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 14.7);
      // 4 - the calm pipe: an empty outline where a gate should be; nothing is ticked, nothing is red
      hide(["#conn", "#xchip"], 15.5);
      tl.to("#diff", { scale: 0.25, x: ${dir * -333}, y: 20, opacity: 0, duration: 0.35, ease: "power2.inOut" }, 15.8);
      gsap.set("#pdot", { x: ${mx(350, 28)}, y: 776 });
      show("#nA", 16.0, { scale: 0.7 }, 0.3);
      tl.to("#pline", { clipPath: "inset(0 0% 0 0%)", duration: 0.8, ease: "power1.inOut" }, 16.2);
      show("#gate", 16.6, { scale: 0.9 }, 0.3);
      show("#nB", 16.9, { scale: 0.7 }, 0.3);
      tl.to("#pdot", { opacity: 1, duration: 0.15 }, 17.05);
      tl.to("#pdot", { x: ${mx(702, 28)}, duration: 1.4, ease: "none" }, 17.2);
      tl.to("#pdot", { opacity: 0, duration: 0.15 }, 18.55);
      tl.to("#nB", { borderColor: "#8fb3c9", backgroundColor: "#1d262d", duration: 0.35 }, 18.6);
      tl.to("#nB .nph", { borderColor: "#8fb3c9", duration: 0.35 }, 18.6);
      // 5 - the sting: tone was meant, a promise was delivered
      hide(["#nA", "#nB", "#gate", "#pline"], 19.8, 0.3);
      show("#cA", 20.6, { y: 30 });
      show("#cBack", 20.6, { y: 30 });
      tl.fromTo("#tarr", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 21.2);
      tl.to("#cBack", { rotationY: 90, transformPerspective: 1200, duration: 0.2, ease: "power1.in" }, 21.6);
      tl.set("#cBack", { opacity: 0 }, 21.8);
      tl.fromTo("#cB", { opacity: 1, rotationY: -90, transformPerspective: 1200 }, { opacity: 1, rotationY: 0, duration: 0.25, ease: "power1.out", immediateRender: false }, 21.8);
      tl.to("#dock", { x: ${dir * -174}, y: 798, scale: 1.5, duration: 0.6, ease: "power2.inOut" }, 21.8);
      // 6 - replay the same edit as a release: the gate (row 1) and the rollout (row 2, dimmed)
      hide(["#cA", "#cB", "#tarr", "#dock"], 23.7);
      tl.set(["#nA", "#nB", "#gate", "#pline"], { opacity: 1 }, 24.0);
      tl.set("#nB", { borderColor: "#6b7280", backgroundColor: "#1b1e24" }, 24.0);
      tl.set("#nB .nph", { borderColor: "#6b7280" }, 24.0);
      tl.set("#pdot", { x: ${mx(350, 28)}, opacity: 1 }, 24.0);
      tl.to("#pdot", { x: ${mx(350, 28) + dir * 22}, duration: 0.09, ease: "sine.inOut", yoyo: true, repeat: 3 }, 24.05);
      tl.fromTo("#h6 .strike", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.inOut" }, 25.0);
      tl.to("#h6 .pill", { color: "#737a86", duration: 0.3 }, 25.0);
      tl.fromTo("#h6 .wf", { opacity: 0, rotationX: -90, transformPerspective: 600 }, { opacity: 1, rotationX: 0, duration: 0.4, ease: "back.out(1.6)" }, 25.0);
      hide(["#nA", "#nB", "#gate", "#pline", "#pdot"], 25.1, 0.2);
      tl.to("#rline", { opacity: 1, duration: 0.2 }, 25.3);
      tl.set("#pdot", { x: ${mx(78, 28)}, y: 656 }, 25.32);
      tl.to("#pdot", { opacity: 1, duration: 0.2 }, 25.35);
      [25.4, 26.0, 26.6].forEach((t, i) => tl.fromTo("#b" + i, { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.4, ease: "bounce.out" }, t));
      tl.to(".chev", { opacity: 1, duration: 0.2 }, 26.9);
      tl.to(["#snakeA", "#snakeB"], { opacity: 1, duration: 0.25 }, 27.0);
      [27.2, 27.7, 28.2].forEach((t, i) => tl.fromTo("#rb" + i, { opacity: 0.5, clipPath: "${drawFrom}" }, { opacity: 0.5, clipPath: "inset(0 0% 0 0%)", duration: 0.4, ease: "power2.inOut" }, t));
      tl.to(".rb", { opacity: 0.85, duration: 0.3 }, 28.6); // the rollout is readable once, then sits back
      tl.to("#pdot", { x: ${mx(386, 28)}, duration: 0.5, ease: "power1.inOut" }, 28.8);
      tl.to("#b0", { borderColor: "#6cc4a0", duration: 0.2 }, 29.2);
      tl.fromTo("#b0 .btk", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 29.2);
      tl.to("#b1", { borderColor: "${v.color}", boxShadow: "0 0 0 8px rgba(${rgb(v.color)}, 0.3)", duration: 0.3 }, 29.35);
      // 7 - the proof: 25 bait questions inside the suite, and the rule (a picture of the rule, not a result)
      tl.to([".bl", ".pic", ".chev", "#snakeA", "#snakeB"], { opacity: 0, duration: 0.15 }, 30.2);
      tl.to(".rb", { opacity: 0.5, duration: 0.3 }, 30.2);
      tl.to("#b0", { x: ${dir * -60}, opacity: 0, duration: 0.3, ease: "power2.in" }, 30.25);
      tl.to("#b2", { x: ${dir * 60}, opacity: 0, duration: 0.3, ease: "power2.in" }, 30.25);
      tl.fromTo("#s0", { opacity: 0, x: ${dir * 80} }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 30.4);
      tl.fromTo("#s2", { opacity: 0, x: ${dir * -80} }, { opacity: 1, x: 0, duration: 0.35, ease: inn }, 30.4);
      tl.to("#b1", { opacity: 0, scale: 1.6, duration: 0.3, ease: "power2.in" }, 30.25);
      tl.to("#pdot", { x: ${mx(136, 28)}, duration: 0.5, ease: "power2.inOut" }, 30.25);
      tl.to("#row2", { y: 190, duration: 0.5, ease: "power2.inOut" }, 30.25);
      show("#suite", 30.35, { scale: 0.45 }, 0.45);
      tl.fromTo(".qd", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", stagger: 0.042 }, 31.0);
      tl.to("#qd14", { backgroundColor: "#ff6b5e", color: "#131519", scale: 1.15, duration: 0.25, ease: "back.out(3)" }, 32.8);
      tl.fromTo("#mini7", { opacity: 0, scale: 0.2, x: ${dir * -60} }, { opacity: 1, scale: 1, x: 0, duration: 0.3, ease: "back.out(2)" }, 32.95);
      tl.to("#pdot", { x: ${mx(903, 28)}, duration: 0.45, ease: "power1.in" }, 33.1);
      tl.fromTo("#barrier", { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.in" }, 33.4);
      tl.to("#pdot", { x: ${mx(903, 28) - dir * 14}, duration: 0.08, ease: "sine.inOut", yoyo: true, repeat: 3 }, 33.56);
      tl.fromTo("#ruleLbl", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 33.6);
      // 8 - the limit sits outside the model: the filter stops the waiver bubble, ordinary answers pass
      hide(["#suite", "#s0", "#s2", "#rline", "#pdot", "#barrier", "#ruleLbl", "#row2"], 35.8, 0.3);
      show("#mBound", 36.0, { scale: 0.9 }, 0.3);
      show("#mBox", 36.0, { scale: 0.9 }, 0.3);
      tl.fromTo("#fbar", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 36.15);
      show("#fLbl", 36.25, { y: 12 }, 0.25);
      show("#cPhone", 36.25, { scale: 0.9 }, 0.25);
      show("#cLbl", 36.3, { y: 12 }, 0.2);
      gsap.set("#bad8", { x: ${mx(197, 110)}, y: 721, scale: 0.4 });
      gsap.set("#ok8", { x: ${mx(197, 110)}, y: 881, scale: 0.4 });
      tl.to("#bad8", { opacity: 1, duration: 0.15 }, 36.8);
      tl.to("#bad8", { x: ${mx(468, 110)}, scale: 1, duration: 0.7, ease: "power1.in" }, 36.8);
      tl.to("#fbar", { backgroundColor: "#ffffff", scaleX: 1.5, duration: 0.1, yoyo: true, repeat: 1 }, 37.5);
      tl.to("#bad8", { x: ${mx(468, 110) - dir * 12}, duration: 0.06, ease: "sine.inOut", yoyo: true, repeat: 3 }, 37.5);
      tl.to("#bad8 .mb", { borderColor: "#6b7280", backgroundColor: "#22252c", duration: 0.2 }, 37.7);
      tl.to("#bad8 .r", { backgroundColor: "#8a8f99", duration: 0.2 }, 37.7);
      tl.fromTo("#bad8x", { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power2.out" }, 37.75);
      tl.to("#ok8", { opacity: 1, duration: 0.12 }, 38.0);
      tl.to("#ok8", { x: ${mx(853, 110)}, scale: 1, duration: 0.8, ease: "power1.inOut" }, 38.0);
      // 9 - the final frame: the whole lesson, built by 42.8, then still
      hide(["#mBound", "#mBox", "#fbar", "#fLbl", "#cPhone", "#cLbl", "#bad8", "#ok8"], 40.0, 0.3);
      show("#f1", 40.9, { y: 24 }, 0.35);
      show("#f2", 41.4, { y: 24 }, 0.35);
      show("#f3", 41.9, { y: 24 }, 0.35);
      show("#f4", 42.3, { y: 24 }, 0.3);
      show("#f5", 42.55, { y: 24 }, 0.25);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], a = lang === "ar" ? " ← " : " → ";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const cues = [
    [0.1, 6.0, `${c.sender}: ${plain(c.bubble)}\n${c.hook}`],
    [6.5, 11.1, `${c.who}\n${c.h2a} ${c.h2b}\n${c.rows.map(([l, r, g]) => `${l}${g ? ` (${g})` : ""}: ${r} ${CROSS}`).join(" · ")}`],
    [11.6, 15.7, `${c.h3}\n${c.dcap}\n+ ${c.plusLine}`],
    [16.2, 19.7, `${plain(c.h4)}\n${c.nodeA}${a}${c.noGate}${a}${c.nodeB}`],
    [20.2, 23.9, `${plain(c.h5)}\n${c.meantL}: ${c.meant} · ${c.delL}: ${c.del}`],
    [24.3, 30.1, `${plain(c.h6)}\n${c.gate.join(a)}\n${c.roll6.join(a)}`],
    [30.6, 35.7, `${c.h7}\n${c.gate[1]}: ${c.suiteCap}\n${c.ruleLbl}`],
    [36.0, 39.9, `${c.h8}\n${c.model} · ${c.filter} · ${c.customer}`],
    [40.3, 44.8, `${plain(c.h9)}\n${c.beforeL}: ${c.before.join(" · ")}${a}${c.beforeOut}\n${c.afterL}: ${c.after.join(" · ")}`],
    [44.9, D - 0.2, `${c.remedy}\n${c.ask}`],
  ];
  return cues.map(([s, e, t], i) => `${i + 1}\n${ts(s)} --> ${ts(e)}\n${t}\n`).join("\n");
}

// Cover: the phone with the amber waiver bubble and the red hook line beneath it.
export const coverAt = 3.6;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 6.1, 11.2, 15.8, 19.8, 24, 30.2, 35.8, 40, 42.8, 49.6];
