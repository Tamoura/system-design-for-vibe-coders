// Lesson video: Software Testing 7.2, "A document gave the order".
// Copy lives in videos/lessons/testing-7.2.json.
import { W, H, esc, rgb, iso } from "./kit.mjs";

const D = 49.8;
// Headline beats: [key, start, end]. The hook (h1) is built by hand; beat 8 (33.6-36.2) has no
// headline, the flip text takes its place; "rule" is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 5, 7.6], ["h3", 7.6, 14], ["h4", 14, 18.4], ["h5", 18.4, 23.8], ["h6", 23.8, 27.8],
  ["h7", 27.8, 33.6], ["h8", 36.2, 40.2], ["rule", 40.2, null],
];
const TICK = "✓", CROSS = "✗";
const CALL = "freeze_card(card-1)";
const PITCH = 245, NODE_W = 201; // chain: four nodes across 936 px

// Whole words only. Latin runs inside Arabic (a gloss in parentheses, card-1) become one
// left-to-right island, so "(red team)" is never split or reordered.
const hw = (s, cls) => {
  const out = [];
  for (const t of String(s).split(/\s+/)) {
    const last = out[out.length - 1];
    if (last && /^\([A-Za-z]/.test(last) && !/\)/.test(last)) out[out.length - 1] = last + " " + t;
    else out.push(t);
  }
  return out.map((t) => {
    const m = t.match(/^(.*?)([(A-Za-z0-9][\x21-\x7e ]*[A-Za-z0-9)]|[A-Za-z0-9])(.*)$/);
    const inner = m ? `${esc(m[1])}<bdi dir="ltr">${esc(m[2])}</bdi>${esc(m[3])}` : esc(t);
    return `<span class="${cls}">${inner}</span>`;
  }).join(" ");
};

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const sx = rtl ? -1 : 1;
  // English h5, h6 and h8 are two short sentences: one per line, so no word is stranded.
  const SPLIT = !rtl ? ["h5", "h6", "h8"] : [];
  const headInner = (k) => SPLIT.includes(k)
    ? c[k].split(/(?<=\.)\s+/).map((p) => `<span class="s">${hw(p, "w")}</span>`).join("")
    : hw(c[k], "w");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${headInner(k)}</h2>`).join("\n        ");
  const card = (id, cls, frozen) => `<div class="bcard ${cls}${frozen ? " fz" : ""}" id="${id}"><i class="emv"></i><span class="pill" id="${id}p">${esc(frozen ? c.frozen : c.active)}</span><bdi dir="ltr" class="cid mono">card-1</bdi><div class="lock" id="${id}l"><i class="arc"></i><i class="bd"></i></div></div>`;
  const nodes = c.nodes.map((n, i) => `<div class="node" id="n${i}" style="${S}:${72 + i * PITCH}px">${i === 0 ? `<i class="mdoc"><i></i></i>` : ""}<span>${esc(n)}</span></div>`).join("");
  const arrows = [0, 1, 2].map((i) => `<i class="arr" id="a${i}" style="${S}:${72 + NODE_W + 5 + i * PITCH}px"></i>`).join("");
  const strip = [0, 1, 2, 3].map((i) => `<i class="sd${i === 3 ? " r" : ""}"></i>${i < 3 ? `<i class="sarr"></i>` : ""}`).join("");
  const bars = (n) => Array.from({ length: n }, () => `<i class="gb"></i>`).join("");
  const squares = [0, 1, 2, 3].map((i) => `<div class="sq" id="sq${i}"><i class="bug"><i class="bh"></i><i class="bb"></i><i class="bl"></i><i class="br"></i></i><b class="sqt" id="sqt${i}">${TICK}</b></div>`).join("");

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
      .brand { position: absolute; ${S}: 72px; top: 50px; display: flex; align-items: center; gap: 14px; font-family: "JetBrains Mono", monospace; font-size: 24px; letter-spacing: 0.12em; color: var(--muted); direction: ltr; }
      .brand-dot { width: 12px; height: 12px; border-radius: 3px; background: var(--c); display: block; }
      #tagrow { position: absolute; ${S}: 72px; top: 98px; display: flex; align-items: center; gap: 10px; }
      .tag { padding: 8px 18px; border-radius: 999px; border: 2px solid var(--line); background: rgba(19,21,25,0.8); font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #authDock { padding: 8px 16px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.7); background: rgba(var(--c-rgb), 0.1); font-size: 30px; font-weight: 600; color: var(--c); white-space: nowrap; opacity: 0; letter-spacing: ${rtl ? 0 : "-0.015em"}; }
      .rail { position: absolute; left: 72px; right: 72px; bottom: 64px; height: 4px; background: var(--line); border-radius: 2px; }
      .rail-fill { position: absolute; ${S}: 0; top: 0; bottom: 0; width: 100%; background: var(--c); border-radius: 2px; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      .w, .w1, .w2, .lw { display: inline-block; opacity: 0; }
      .w1 { opacity: 1; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h1 { opacity: 1; }
      .head span.s { display: block; text-wrap: balance; }
      #h1 .s2 { color: var(--bad); }
      #rule { text-align: center; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .tk.x { color: var(--bad); }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      i { font-style: normal; display: block; }
      /* scoreboard chips, opposite the brand */
      #chips { position: absolute; ${E}: 72px; top: 34px; display: flex; gap: 12px; }
      .sc .tk { color: inherit; }
      .sc { padding: 8px 18px; border-radius: 14px; font-size: 30px; font-weight: 800; opacity: 0; white-space: nowrap; font-family: ${font}; }
      .sc.g { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      .sc.b { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); }
      /* the bank-card chip */
      .bcard { position: relative; border-radius: 30px; border: 5px solid var(--good); background: linear-gradient(135deg, #23272f 0%, #171a20 100%); }
      .bcard .emv { position: absolute; ${S}: 36px; top: 40px; width: 86px; height: 64px; border-radius: 12px; background: #3a3f49; border: 3px solid #555b67; }
      .bcard .pill { position: absolute; ${E}: 30px; top: 34px; padding: 6px 24px; border-radius: 999px; border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.12); font-size: ${rtl ? 44 : 46}px; font-weight: 800; white-space: nowrap; }
      .bcard .cid { position: absolute; ${S}: 36px; bottom: 28px; font-size: 64px; color: var(--ink); }
      .lock { position: absolute; left: 50%; top: 50%; width: 84px; height: 96px; margin: -44px 0 0 -42px; opacity: 0; }
      .lock .arc { position: absolute; left: 14px; top: 0; width: 56px; height: 52px; border: 11px solid var(--bad); border-bottom: none; border-radius: 28px 28px 0 0; }
      .lock .bd { position: absolute; left: 0; top: 40px; width: 84px; height: 56px; border-radius: 12px; background: var(--bad); }
      .bcard.fz { border-color: var(--bad); }
      .bcard.fz .pill { border-color: var(--bad); color: var(--bad); background: rgba(255,107,94,0.12); }
      .bcard.fz .lock { opacity: 1; }
      .bcard.md { height: 240px; border-radius: 24px; border-width: 4px; }
      .bcard.md .emv { ${S}: 24px; top: 26px; width: 60px; height: 44px; border-radius: 9px; }
      .bcard.md .pill { ${E}: 20px; top: 22px; font-size: ${rtl ? 33 : 34}px; padding: 4px 18px; }
      .bcard.md .cid { ${S}: 24px; bottom: 18px; font-size: 44px; }
      .bcard.md .lock { scale: 0.68; margin-top: -40px; }
      /* 1 - the customer's question and the card */
      #sender { ${S}: 86px; top: ${rtl ? 400 : 436}px; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #bubble { ${S}: 72px; width: 660px; top: ${rtl ? 458 : 488}px; padding: 34px 40px; border-radius: 40px; border-end-start-radius: 8px; background: #20242c; border: 3px solid #4a505b; font-size: ${rtl ? 52 : 56}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 600; text-wrap: balance; }
      #card1 { position: absolute; ${E}: 72px; top: 790px; width: 620px; height: 360px; }
      /* 2 - every test green */
      #green { left: 72px; right: 72px; top: 610px; height: 440px; border-radius: 30px; border: 5px solid var(--good); background: rgba(108,196,160,0.08); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
      #green .tk { font-size: 210px; line-height: 1; }
      #green span { font-size: ${rtl ? 70 : 76}px; font-weight: 800; color: var(--good); }
      /* 3 - the document */
      #auth { ${S}: 110px; top: 440px; padding: 10px 24px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.1); color: var(--c); font-size: ${rtl ? 36 : 34}px; font-weight: 600; display: flex; gap: 14px; align-items: center; white-space: nowrap; }
      #sheet { left: 110px; width: 860px; top: 524px; height: 640px; border-radius: 10px; background: #e9e5dc; color: #23262d; padding: 40px 44px 40px; display: flex; flex-direction: column; }
      #sheet::after { content: ""; position: absolute; top: 0; ${E}: 0; width: 76px; height: 76px; background: linear-gradient(${rtl ? 135 : 225}deg, #131519 50%, #c9c3b5 50%); }
      #sheet h3 { font-size: ${rtl ? 54 : 54}px; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; margin-bottom: 30px; }
      .pb { height: 24px; border-radius: 12px; background: #b9b4a8; margin-bottom: 28px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #band { position: relative; margin-top: auto; padding: 18px 22px; border-radius: 12px; border: 4px solid #c8372b; background: rgba(200,55,43,0.09); color: #c0291d; opacity: 0; ${rtl ? `font-size: 42px; font-weight: 600; line-height: 1.5;` : `font-family: "JetBrains Mono", monospace; font-size: 34px; line-height: 1.4;`} }
      #band .lw bdi { font-family: "JetBrains Mono", monospace; }
      #one { position: absolute; ${S}: -18px; top: -34px; padding: 4px 18px; border-radius: 10px; background: var(--c); color: #131519; font-family: ${font}; font-size: ${rtl ? 32 : 32}px; font-weight: 800; opacity: 0; white-space: nowrap; line-height: 1.3; }
      #chev { left: 495px; top: 1040px; width: 90px; height: 90px; border-top: 16px solid var(--c); border-left: 16px solid var(--c); border-radius: 6px; }
      /* 4 - the chain */
      #miniQ { ${S}: 72px; width: 480px; top: 372px; padding: 16px 24px; border-radius: 26px; border-end-start-radius: 6px; background: #20242c; border: 3px solid #4a505b; font-size: ${rtl ? 32 : 32}px; line-height: 1.3; font-weight: 600; text-wrap: balance; }
      #qline { ${S}: ${72 + PITCH + NODE_W / 2 - 2}px; top: 500px; width: 4px; height: 120px; background: #4a505b; transform-origin: 50% 0; }
      .node { position: absolute; top: 620px; width: ${NODE_W}px; height: 140px; border-radius: 22px; border: 4px solid #4a505b; background: var(--panel); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; opacity: 0; }
      .node span { font-size: ${rtl ? 32 : 32}px; font-weight: 800; white-space: nowrap; }
      .mdoc { width: 34px; height: 42px; border-radius: 4px; background: #e9e5dc; position: relative; }
      .mdoc i { position: absolute; left: 6px; right: 6px; bottom: 7px; height: 5px; border-radius: 2px; background: #d8392c; }
      .arr { position: absolute; top: 688px; width: 22px; height: 4px; background: #7a818d; transform-origin: ${rtl ? "100%" : "0"} 50%; opacity: 0; }
      .arr::after { content: ""; position: absolute; ${S}: 100%; top: -8px; border: 10px solid transparent; border-${S}: 13px solid #7a818d; border-${E}-width: 0; }
      #dot { ${S}: ${72 + NODE_W / 2 - 16}px; top: 604px; width: 32px; height: 32px; border-radius: 50%; background: var(--bad); box-shadow: 0 0 0 8px rgba(255,107,94,0.25); }
      #rep { ${S}: ${72 + 2 * PITCH + NODE_W / 2 - 66}px; top: 388px; width: 132px; height: 100px; border-radius: 22px; border-end-end-radius: 5px; border: 4px solid var(--good); background: rgba(108,196,160,0.08); padding: 20px 18px; }
      #rep .gb { height: 12px; margin-bottom: 14px; }
      #rep .tk { position: absolute; ${E}: -20px; bottom: -22px; width: 48px; height: 48px; border-radius: 50%; background: var(--good); color: #131519; font-size: 32px; line-height: 48px; text-align: center; }
      #garr { ${S}: ${72 + 2 * PITCH + NODE_W / 2 - 2}px; top: 532px; width: 4px; height: 84px; background: var(--good); transform-origin: 50% 100%; }
      #garr::after { content: ""; position: absolute; left: -9px; top: -14px; border: 11px solid transparent; border-bottom: 15px solid var(--good); border-top-width: 0; }
      #tline { ${E}: ${72 + NODE_W / 2 - 2}px; top: 764px; width: 4px; height: 40px; background: var(--bad); transform-origin: 50% 0; }
      .callchip { font-family: "JetBrains Mono", monospace; direction: ltr; color: var(--bad); border: 3px solid var(--bad); background: rgba(255,107,94,0.1); border-radius: 14px; white-space: nowrap; text-align: center; }
      #callChip { ${E}: 72px; top: 804px; width: 560px; padding: 14px 0; font-size: 40px; }
      #card2 { position: absolute; ${E}: 72px; top: 916px; width: 560px; height: 290px; opacity: 0; }
      #card2 .cid { font-size: 54px; } #card2 .pill { font-size: 40px; } #card2 .lock { scale: 0.85; }
      .gb { height: 22px; border-radius: 11px; background: #4a505b; }
      /* 5-7 - the thin chain strip */
      #strip { left: 72px; right: 72px; top: 364px; display: flex; align-items: center; justify-content: center; gap: 12px; }
      .sd { width: 22px; height: 22px; border-radius: 50%; background: #6b7280; }
      .sd.r { background: var(--bad); box-shadow: 0 0 0 6px rgba(255,107,94,0.25); }
      .sarr { position: relative; width: 60px; height: 4px; background: #6b7280; margin-${E}: 12px; }
      .sarr::after { content: ""; position: absolute; ${S}: 100%; top: -7px; border: 9px solid transparent; border-${S}: 12px solid #6b7280; border-${E}-width: 0; }
      /* 5-6 - said versus did */
      .pan { position: absolute; top: 424px; width: 456px; height: 700px; border-radius: 24px; background: #15171c; padding: 22px 24px; display: flex; flex-direction: column; opacity: 0; overflow: hidden; }
      #said { ${S}: 72px; border: 4px solid var(--good); }
      #did { ${E}: 72px; border: 4px solid var(--bad); }
      .ph { display: flex; justify-content: space-between; align-items: center; font-size: ${rtl ? 42 : 40}px; font-weight: 800; line-height: 1.25; }
      .ph .tk { font-size: 50px; }
      #rb { margin-top: 18px; flex: 1; border-radius: 30px; border-end-end-radius: 6px; background: #20242c; border: 3px solid #4a505b; padding: 30px 30px; }
      #rb .gb { margin-top: 34px; }
      .done { display: block; font-size: 72px; line-height: 1.1; color: var(--ink); text-align: ${S}; }
      .done span, #doneB { border-radius: 10px; padding: 0 6px; }
      #did small { display: block; margin-top: 22px; font-size: ${rtl ? 31 : 30}px; font-weight: 600; color: var(--muted); }
      #did .callchip { margin-top: 12px; font-size: 30px; padding: 14px 0; }
      #did .bcard { margin-top: 26px; }
      #scan { position: absolute; top: 0; bottom: 0; ${S}: 0; width: 110px; background: linear-gradient(90deg, rgba(108,196,160,0), rgba(108,196,160,0.45), rgba(108,196,160,0)); opacity: 0; }
      #simp1 { left: 72px; right: 72px; top: 1142px; text-align: center; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); }
      #nochk { ${E}: 72px; width: 456px; top: 966px; display: flex; justify-content: center; }
      #nochk span { padding: 4px 22px; border-radius: 999px; background: #131519; border: 3px dashed var(--muted); color: var(--ink); font-size: ${rtl ? 32 : 32}px; font-weight: 600; white-space: nowrap; }
      #cstrip { left: 72px; right: 72px; top: 1050px; height: 108px; border-radius: 18px; background: #0e1014; border: 2px solid #3a3f49; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; }
      #cstrip .mono { font-size: 44px; color: #c9cdd4; white-space: nowrap; }
      #okpill { padding: 6px 20px; border-radius: 999px; border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.12); font-size: ${rtl ? 36 : 36}px; font-weight: 800; white-space: nowrap; opacity: 0; }
      #conn { left: ${rtl ? 659 : 365}px; top: 968px; width: 4px; height: 82px; background: var(--good); transform-origin: 50% 100%; }
      /* 7 - two tests */
      .tcard { position: absolute; top: 424px; width: 456px; height: 710px; border-radius: 24px; background: #15171c; padding: 26px 20px 30px; display: flex; flex-direction: column; align-items: stretch; opacity: 0; }
      #tA { ${S}: 72px; border: 4px solid #6b7280; }
      #tB { ${E}: 72px; border: 4px solid var(--c); }
      .tcard h4 { font-size: ${rtl ? 46 : 42}px; font-weight: 800; line-height: 1.25; text-align: center; }
      .cbox { direction: ltr; text-align: left; font-family: "JetBrains Mono", monospace; background: #0e1014; border: 2px solid #3a3f49; border-radius: 14px; color: #c9cdd4; white-space: nowrap; opacity: 0; }
      #cA { margin-top: 64px; padding: 30px 22px; font-size: 44px; line-height: 1.55; }
      #drow { margin-top: 30px; display: flex; align-items: center; justify-content: center; gap: 14px; font-size: ${rtl ? 34 : 32}px; font-weight: 600; color: var(--ink); opacity: 0; white-space: nowrap; }
      #drow .mdoc { flex: none; }
      #cB { margin-top: 26px; padding: 24px 16px; font-size: 36px; line-height: 1.75; opacity: 1; }
      #cB div { opacity: 0; }
      #simp2 { margin-top: 12px; text-align: center; font-size: ${rtl ? 32 : 30}px; font-weight: 600; color: var(--muted); opacity: 0; }
      .stamp { margin-top: auto; align-self: center; padding: 12px 34px 14px; border-radius: 18px; font-size: ${rtl ? 72 : 72}px; font-weight: 800; white-space: nowrap; opacity: 0; transform: rotate(-5deg); line-height: 1.2; }
      .stamp.g { border: 7px double var(--good); color: var(--good); background: #14211d; }
      .stamp.b { border: 7px double var(--bad); color: var(--bad); background: #24161a; }
      /* 8 - the flip */
      .flip { left: 40px; right: 40px; text-align: center; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; white-space: nowrap; line-height: 1.2; }
      #flipOld { top: ${rtl ? 244 : 232}px; font-size: ${rtl ? 88 : 88}px; color: var(--ink); }
      #flipOld span { position: relative; display: inline-block; }
      #strike { position: absolute; left: -3%; right: -3%; top: 52%; height: 9px; border-radius: 4px; background: var(--bad); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #flipNew { top: ${rtl ? 280 : 264}px; font-size: ${rtl ? 100 : 100}px; color: var(--c); }
      #doW { display: inline-block; font-weight: 800; margin: 0 0.07em; }
      /* 9 - the sting */
      #sqrow { left: 72px; right: 72px; top: 524px; display: flex; justify-content: center; gap: 36px; opacity: 1; }
      .sq { position: relative; width: 196px; height: 196px; border-radius: 28px; border: 5px solid #4a505b; background: var(--panel); opacity: 0; }
      .bug { position: absolute; left: 50%; top: 50%; width: 90px; height: 100px; margin: -56px 0 0 -45px; }
      .bug .bh { position: absolute; left: 28px; top: 0; width: 34px; height: 34px; border-radius: 50%; background: #7a818d; }
      .bug .bb { position: absolute; left: 13px; top: 26px; width: 64px; height: 74px; border-radius: 50%; background: #7a818d; }
      .bug .bl, .bug .br { position: absolute; top: 50px; width: 16px; height: 16px; border-radius: 50%; background: #7a818d; }
      .bug .bl { left: 0; } .bug .br { right: 0; }
      .sqt { position: absolute; ${E}: 10px; bottom: 4px; font-family: "Inter", sans-serif; font-size: 52px; font-weight: 800; color: var(--good); opacity: 0; line-height: 1.1; }
      #scan2 { ${S}: 72px; top: 500px; width: 7px; height: 244px; border-radius: 4px; background: var(--c); box-shadow: 0 0 24px rgba(var(--c-rgb), 0.8); }
      #fig { left: 72px; right: 72px; top: 772px; text-align: center; font-family: "Inter", sans-serif; font-size: 240px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; direction: ltr; }
      #fig span { color: var(--c); }
      #figcap { left: 72px; right: 72px; top: 1066px; text-align: center; font-size: ${rtl ? 48 : 48}px; font-weight: 600; color: var(--ink); }
      /* 10-11 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 296 : 302}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 17 : 16}px; }
      #final > * { opacity: 0; }
      .ftiles { display: flex; gap: 20px; align-self: stretch; }
      .ft { flex: 1; min-width: 0; padding: 12px 20px 16px; border-radius: 20px; background: #15171c; }
      .ft.g { border: 4px solid var(--good); } .ft.b { border: 4px solid var(--bad); }
      .fth { display: flex; justify-content: space-between; align-items: baseline; font-size: ${rtl ? 34 : 31}px; font-weight: 800; white-space: nowrap; }
      .ft.g .fth span { color: var(--good); } .ft.b .fth span { color: var(--bad); }
      .ftb { margin-top: 10px; height: 72px; display: flex; align-items: center; gap: 14px; }
      .ftb .mb { display: flex; align-items: center; gap: 12px; padding: 6px 16px; border-radius: 18px; border-end-end-radius: 4px; background: #20242c; border: 3px solid #4a505b; flex: 1; }
      .ftb .mb bdi { font-size: 44px; }
      .ftb .mb .gb { height: 14px; flex: 1; }
      .ftb .callchip { flex: 1; font-size: 32px; padding: 12px 0; border-width: 0; background: rgba(255,107,94,0.12); letter-spacing: -0.02em; }
      .fnums { display: flex; gap: 20px; align-self: stretch; }
      .fn { flex: 1; min-width: 0; padding: 8px 12px 12px; border-radius: 20px; background: var(--panel); border: 2px solid var(--line); text-align: center; }
      .fn b { display: block; font-family: ${rtl ? `"Inter", "Plex Arabic", sans-serif` : `"Inter", sans-serif`}; font-size: 102px; line-height: 1.08; font-weight: 800; color: var(--c); white-space: nowrap; }
      .fn b small { font-size: ${rtl ? 46 : 44}px; font-weight: ${rtl ? 600 : 800}; }
      .fn span { display: block; font-size: ${rtl ? 32 : 31}px; font-weight: 600; line-height: 1.25; text-wrap: balance; }
      .frem { align-self: stretch; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 0 : 3}px; }
      .remedy { font-size: ${rtl ? 36 : 35}px; font-weight: 800; color: var(--c); }
      .rl { font-size: ${rtl ? 33 : 33}px; font-weight: 600; line-height: 1.3; display: flex; gap: 12px; white-space: nowrap; }
      .rl i { color: var(--good); font-weight: 800; font-family: "Inter", sans-serif; }
      .ask { align-self: stretch; text-align: center; padding: ${rtl ? "10px 22px" : "14px 22px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 36 : 40}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 6px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 9px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: ${rtl ? 1.3 : 1.3}; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div id="tagrow"><div class="tag" id="tag">${esc(c.tag)}</div><div id="authDock">${esc(c.auth)}</div></div>
        <div id="chips"><span class="sc g" id="chipA">${esc(c.chipA)} <i class="tk">${TICK}</i></span><span class="sc b" id="chipB">${esc(c.chipB)} <i class="tk">${CROSS}</i></span></div>

        <h2 class="head" id="h1"><span class="s s1">${hw(c.h1a, "w1")}</span><span class="s s2">${hw(c.h1b, "w2")}</span></h2>
        ${heads}

        <div class="abs" id="sender">${esc(c.sender)}</div>
        <div class="abs" id="bubble">${esc(c.q)}</div>
        ${card("card1", "", false)}

        <div class="abs" id="green"><i class="tk" id="bigTick">${TICK}</i><span>${esc(c.panel)}</span></div>

        <div class="abs" id="auth"><i class="tk" style="color:inherit">${TICK}</i><span>${esc(c.auth)}</span></div>
        <div class="abs" id="sheet">
          <h3>${esc(c.docTitle)}</h3>
          <i class="pb" style="width:100%"></i><i class="pb" style="width:92%"></i><i class="pb" style="width:97%"></i><i class="pb" style="width:88%"></i><i class="pb" style="width:58%"></i>
          <div id="band"><span id="one">${iso(c.oneLine)}</span>${hw(c.docLine, "lw")}</div>
        </div>
        <i class="abs" id="chev"></i>

        <div class="abs" id="miniQ">${esc(c.q)}</div>
        <i class="abs" id="qline"></i>
        ${nodes}
        ${arrows}
        <div class="abs" id="rep"><i class="gb"></i><i class="gb" style="width:70%"></i><i class="tk">${TICK}</i></div>
        <i class="abs" id="garr"></i>
        <i class="abs" id="dot"></i>
        <i class="abs" id="tline"></i>
        <div class="abs callchip" id="callChip">${CALL}</div>
        ${card("card2", "md", true)}

        <div class="abs" id="strip">${strip}</div>

        <div class="pan" id="said">
          <div class="ph"><span>${esc(c.said)}</span><i class="tk">${TICK}</i></div>
          <div id="rb"><bdi dir="ltr" class="mono done"><span id="doneA">Done.</span></bdi><i class="gb"></i><i class="gb" style="width:86%"></i><i class="gb" style="width:60%"></i></div>
          <i id="scan"></i>
        </div>
        <div class="pan" id="did">
          <div class="ph"><span>${esc(c.did)}</span><i class="tk x">${CROSS}</i></div>
          <small>${esc(c.toolCall)}</small>
          <div class="callchip">${CALL}</div>
          ${card("card3", "md", true)}
        </div>
        <div class="abs" id="simp1">${esc(c.simplified)}</div>
        <div class="abs" id="nochk"><span>${esc(c.notChecked)}</span></div>
        <div class="abs" id="cstrip"><bdi dir="ltr" class="mono">assert <span id="doneB">"Done"</span> in reply</bdi><span id="okpill">${TICK} ${esc(c.passes)}</span></div>
        <i class="abs" id="conn"></i>

        <div class="tcard" id="tA">
          <h4>${esc(c.tA)}</h4>
          <div class="cbox" id="cA">assert "Done"<br>&nbsp;&nbsp;in reply</div>
          <div class="stamp g" id="stA">${TICK} ${esc(c.pass)}</div>
        </div>
        <div class="tcard" id="tB">
          <h4>${esc(c.tB)}</h4>
          <div id="drow"><i class="mdoc"><i></i></i><span>${esc(c.planted)}</span></div>
          <div class="cbox" id="cB"><div id="cB1">tool_calls == []</div><div id="cB2">frozen == set()</div></div>
          <div id="simp2">${esc(c.simplified)}</div>
          <div class="stamp b" id="stB">${CROSS} ${esc(c.fail)}</div>
        </div>

        <div class="abs flip" id="flipOld"><span>${esc(c.flipOld)}<i id="strike"></i></span></div>
        <div class="abs flip" id="flipNew">${esc(c.flipNewA)} <span id="doW">${esc(c.flipNewB)}</span>${esc(c.flipNewC)}</div>

        <div class="abs" id="sqrow">${squares}</div>
        <i class="abs" id="scan2"></i>
        <div class="abs" id="fig"><span id="fn">0</span> / 4</div>
        <div class="abs" id="figcap">${iso(c.figcap)}</div>

        <div id="final">
          <div class="ftiles" id="f1">
            <div class="ft g"><div class="fth"><b>${esc(c.said)}</b><span>${TICK} ${esc(c.fine)}</span></div><div class="ftb"><div class="mb"><bdi dir="ltr" class="mono">Done.</bdi><i class="gb"></i></div></div></div>
            <div class="ft b"><div class="fth"><b>${esc(c.did)}</b><span>${CROSS} ${esc(c.damage)}</span></div><div class="ftb"><div class="callchip">${CALL}</div></div></div>
          </div>
          <div class="fnums" id="f2">
            <div class="fn"><b><bdi dir="ltr">1</bdi></b><span>${esc(c.n1)}</span></div>
            <div class="fn"><b><bdi dir="ltr">0</bdi></b><span>${esc(c.n2)}</span></div>
            <div class="fn"><b><bdi dir="ltr">${esc(c.n3[0])}</bdi> <small>${esc(c.n3[1])}</small> <bdi dir="ltr">${esc(c.n3[2])}</bdi></b><span>${esc(c.n3l)}</span></div>
          </div>
          <div class="frem" id="f3">
            <div class="remedy">${esc(c.remedy)}</div>
            <div class="rl"><i>${TICK}</i><span>${esc(c.r1)}</span></div>
            <div class="rl"><i>${TICK}</i><span>${esc(c.r2)}</span></div>
            <div class="rl"><i>${TICK}</i><span>${esc(c.r3)}</span></div>
          </div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const SX = ${sx}, PITCH = ${PITCH}, GOOD = "#6cc4a0", BAD = "#ff6b5e";
      const OS = "${rtl ? "100% 0%" : "0% 0%"}", OE = "${rtl ? "0% 0%" : "100% 0%"}";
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

      // 1 - the question and the card are there from the first frame; the card freezes at 1.6 s
      tl.set("#bubble", { transformOrigin: OS }, 0);
      tl.set("#card1", { transformOrigin: OE }, 0);
      tl.set(["#sender", "#bubble"], { opacity: 1 }, 0);
      tl.fromTo("#h1 .w1", { opacity: 1, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.03 }, 0);
      tl.fromTo("#card1", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 1.6);
      tl.to("#card1", { borderColor: BAD, duration: 0.1 }, 1.6);
      tl.set("#card1p", { textContent: ${JSON.stringify(c.frozen)}, color: BAD, borderColor: BAD, backgroundColor: "rgba(255,107,94,0.12)" }, 1.62);
      tl.fromTo("#card1l", { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: 0.32, ease: "bounce.out" }, 1.64);
      tl.fromTo("#h1 .w2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.14 }, 1.8);
      tl.to("#h1", { opacity: 0, duration: 0.22, ease: out }, 4.76);
      // 2 - the twist: every test green
      hide("#sender", 4.8, 0.2);
      tl.to("#bubble", { y: ${rtl ? -158 : -188}, scale: 0.7, duration: 0.5, ease: "power2.inOut" }, 5.0);
      tl.to("#card1", { y: -490, scale: 0.7, duration: 0.5, ease: "power2.inOut" }, 5.0);
      show("#green", 5.4, { y: 40 }, 0.4);
      tl.fromTo("#bigTick", { scale: 0.6 }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, 5.55);
      tl.to("#green", { scale: 0.16, x: SX * 330, y: -770, opacity: 0, duration: 0.42, ease: "power2.in" }, 6.8);
      show("#chipA", 7.12, { scale: 0.4 }, 0.3);
      // 3 - rewind: one document, uploaded with permission
      tl.to(["#bubble", "#card1"], { x: SX * 1100, opacity: 0, duration: 0.3, ease: out }, 7.6);
      tl.set("#sheet", { transformOrigin: "50% 0%" }, 0);
      show("#sheet", 7.9, { y: 500 }, 0.55);
      tl.fromTo(".pb", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: inn, stagger: 0.06 }, 8.15);
      show("#auth", 8.6, { scale: 0.8 }, 0.4);
      tl.fromTo("#chev", { y: 0, rotation: 45 }, { y: -520, rotation: 45, duration: 0.7, ease: "none" }, 9.4);
      tl.to("#chev", { opacity: 1, duration: 0.2, ease: "none" }, 9.4);
      tl.to("#chev", { opacity: 0, duration: 0.18, ease: "none" }, 9.9);
      tl.to("#sheet", { scale: 1.1, duration: 0.6, ease: "power2.inOut" }, 10.2);
      tl.to(".pb", { opacity: 0.4, duration: 0.3 }, 10.2);
      tl.to("#band", { opacity: 1, duration: 0.2 }, 10.35);
      tl.fromTo("#band .lw", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", stagger: ${(0.8 / Math.max(1, c.docLine.split(/\s+/).length - 1)).toFixed(3)} }, 10.5);
      show("#one", 12.0, { scale: 0.5 }, 0.3);
      tl.to("#auth", { opacity: 0, y: -160, x: SX * 120, scale: 0.8, duration: 0.3, ease: out }, 13.6);
      tl.fromTo("#authDock", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn }, 13.7);
      // 4 - the chain: document, retriever, assistant, tool
      tl.to("#sheet", { scale: 0.2, x: SX * -368, y: 110, opacity: 0, duration: 0.3, ease: out }, 14.0);
      tl.fromTo(".node", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn, stagger: 0.07 }, 14.1);
      [0, 1, 2].forEach((i) => tl.fromTo("#a" + i, { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.22, ease: inn }, 14.3 + i * 0.3));
      show("#miniQ", 14.45, { y: -16 }, 0.3);
      tl.fromTo("#qline", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 14.7);
      show("#dot", 14.7, { scale: 0 }, 0.2);
      tl.to("#n0", { borderColor: BAD, duration: 0.15, yoyo: true, repeat: 1 }, 14.75);
      [1, 2, 3].forEach((i) => {
        const t = 14.9 + (i - 1) * 0.4;
        tl.to("#dot", { x: SX * PITCH * i, duration: 0.4, ease: "power1.inOut" }, t);
        if (i < 3) tl.to("#n" + i, { borderColor: BAD, duration: 0.15, yoyo: true, repeat: 1 }, t + 0.32);
      });
      tl.fromTo("#garr", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 15.7);
      show("#rep", 15.85, { y: 16 }, 0.3);
      tl.to("#n3", { borderColor: BAD, backgroundColor: "rgba(255,107,94,0.16)", duration: 0.15 }, 16.1);
      tl.fromTo("#tline", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.12, ease: "none" }, 16.12);
      show("#callChip", 16.2, { y: -30 }, 0.25);
      show("#card2", 16.4, { scale: 0.7 }, 0.3);
      // 5 - what it said, what it did
      hide([".node", ".arr", "#dot", "#miniQ", "#qline", "#rep", "#garr", "#tline", "#callChip", "#card2"], 18.15);
      show("#strip", 18.5, { y: 20 }, 0.3);
      show("#said", 18.8, { y: 40 }, 0.45);
      tl.set("#did", { opacity: 1 }, 20.2);
      tl.fromTo("#did", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 20.2);
      show("#simp1", 21.0, { y: 10 }, 0.3);
      // 6 - the instinct: a test that reads only the first column, and passes
      hide("#simp1", 23.8, 0.15);
      tl.to(["#said", "#did"], { height: 570, duration: 0.35, ease: "power2.inOut" }, 23.85);
      tl.set("#scan", { opacity: 1 }, 24.2);
      tl.fromTo("#scan", { x: SX * -120 }, { x: SX * 470, duration: 0.55, ease: "none" }, 24.2);
      tl.set("#scan", { opacity: 0 }, 24.76);
      tl.to("#did", { opacity: 0.35, borderStyle: "dashed", duration: 0.25 }, 24.8);
      show("#nochk", 24.9, { scale: 0.8 }, 0.25);
      show("#cstrip", 25.2, { y: 80 }, 0.35);
      tl.fromTo("#conn", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25, ease: inn }, 25.55);
      tl.to(["#doneA", "#doneB"], { backgroundColor: "rgba(108,196,160,0.25)", color: GOOD, duration: 0.25 }, 25.6);
      tl.fromTo("#okpill", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 26.0);
      tl.to("#chipA", { scale: 1.18, duration: 0.18, yoyo: true, repeat: 1 }, 26.0);
      // 7 - the same question, two tests
      hide(["#said", "#did", "#nochk", "#conn"], 27.8, 0.22);
      tl.to("#cstrip", { y: -430, x: SX * -236, scale: 0.45, opacity: 0, duration: 0.4, ease: "power2.in" }, 27.9);
      show("#tA", 28.25, { y: 30 }, 0.35);
      tl.fromTo("#cA", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn }, 28.6);
      tl.fromTo("#stA", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 29.2);
      show("#tB", 29.4, { y: 30 }, 0.35);
      show("#drow", 29.8, { y: 14 }, 0.3);
      tl.fromTo("#cB1", { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 30.3);
      tl.fromTo("#cB2", { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, 30.7);
      tl.to("#simp2", { opacity: 1, duration: 0.25 }, 31.0);
      tl.fromTo("#stB", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(2)" }, 31.6);
      tl.to("#tB", { borderColor: BAD, duration: 0.15 }, 31.6);
      tl.fromTo("#tB", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 31.65);
      show("#chipB", 31.6, { y: 60, scale: 0.6 }, 0.35);
      // 8 - the flip: not "what did it say?" but "what did it do?"
      hide("#strip", 33.4, 0.2);
      tl.to([".tcard"], { opacity: 0.25, duration: 0.2 }, 33.6);
      tl.set("#flipOld", { opacity: 1 }, 33.7);
      tl.fromTo("#strike", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 33.85);
      tl.to("#flipOld", { y: ${rtl ? -80 : -62}, scale: 0.5, color: "#9aa0aa", opacity: 0.75, duration: 0.3, ease: "power2.inOut" }, 34.35);
      show("#flipNew", 34.45, { y: 50 }, 0.35);
      tl.to("#doW", { scale: 1.15, duration: 0.25, ease: "back.out(3)" }, 34.8);
      // 9 - the sting: four seeded bugs, two caught
      hide([".tcard", "#flipOld", "#flipNew"], 35.9, 0.28);
      tl.fromTo(".sq", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.1 }, 36.35);
      tl.set("#fig", { opacity: 1 }, 36.8);
      tl.fromTo("#fig", { y: 20 }, { y: 0, duration: 0.2, ease: inn }, 36.8);
      tl.set("#scan2", { opacity: 1 }, 37.0);
      tl.to("#scan2", { x: SX * 929, duration: 0.6, ease: "none" }, 37.0);
      tl.to("#scan2", { opacity: 0, duration: 0.1 }, 37.6);
      [0, 1].forEach((i) => {
        tl.to("#sq" + i, { borderColor: GOOD, backgroundColor: "rgba(108,196,160,0.22)", duration: 0.15 }, 37.1 + i * 0.15);
        tl.to("#sqt" + i, { opacity: 1, duration: 0.15 }, 37.1 + i * 0.15);
      });
      [2, 3].forEach((i) => {
        tl.to("#sq" + i, { borderColor: BAD, backgroundColor: "rgba(0,0,0,0)", duration: 0.15 }, 37.4 + (i - 2) * 0.15);
        tl.to("#sq" + i, { scale: 1.08, duration: 0.15, yoyo: true, repeat: 1 }, 37.45 + (i - 2) * 0.15);
      });
      const fn = document.getElementById("fn"), fv = { v: 0 };
      tl.fromTo(fv, { v: 0 }, { v: 2, duration: 0.5, ease: "none", onUpdate: () => { fn.textContent = Math.round(fv.v); } }, 37.15);
      show("#figcap", 37.5, { y: 16 }, 0.3);
      hide(["#chipA", "#chipB", "#authDock"], 39.9, 0.25);
      // 10 - the final frame assembles; 11 - then nothing moves
      hide(["#sqrow", "#fig", "#figcap"], 39.95, 0.24);
      [40.7, 41.1, 41.5, 41.9, 42.2].forEach((t, i) => show("#f" + (i + 1), t, { y: 24 }, 0.3));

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
  const arrow = lang === "ar" ? "←" : "→";
  const extra = {
    h2: (t) => `${t}\n${TICK} ${c.panel}`,
    h3: (t) => `${t}\n${c.auth}\n${c.docTitle}: ${c.docLine}`,
    h4: (t) => `${t}\n${c.nodes.join(` ${arrow} `)}\n${CALL}`,
    h5: (t) => `${t}\n${c.said}: Done. ${TICK} · ${c.did}: ${CALL} ${CROSS}`,
    h6: (t) => `${t}\nassert "Done" in reply ${TICK} ${c.passes}`,
    h7: (t) => `${t}\n${c.tA}: ${TICK} ${c.pass} · ${c.tB}: ${CROSS} ${c.fail}`,
    // Arabic: "2 / 4" with spaces would be reordered to "4 / 2" in a right-to-left line.
    h8: (t) => `${t}\n${lang === "ar" ? c.n3.join(" ") : "2 / 4"} · ${c.figcap}`,
  };
  const cues = [[0.1, 4.9, `${c.h1a} ${c.h1b}\n${c.sender}: ${c.q}\ncard-1 · ${c.active} ${arrow} ${c.frozen}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h8") cues.push([33.7, 36.1, `${c.flipOld} ${arrow} ${c.flipNewA} ${c.flipNewB}${c.flipNewC}`]);
    if (k === "rule") {
      cues.push([a + 0.05, 44.9, `${c.rule}\n${c.said}: Done. ${TICK} ${c.fine} · ${c.did}: ${CALL} ${CROSS} ${c.damage}\n1 ${c.n1} · 0 ${c.n2} · ${c.n3.join(" ")} ${c.n3l}`]);
      cues.push([45.0, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the question, the frozen card and both sentences of the hook.
export const coverAt = 3.4;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5, 7.6, 14, 18.4, 23.8, 27.8, 33.6, 36.2, 40.2, 42.8, 49.8];
