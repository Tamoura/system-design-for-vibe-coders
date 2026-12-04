// Lesson video: AI Product Management 4.3, "Written down. Not enforced."
// Copy lives in videos/lessons/aipm-4.3.json.
//
// Beats (seconds, silent cut):
//   1  0.0- 5.6  the engineering lead types one rule into the prompt; green tick; the hook
//   2  5.6- 9.6  it looks like a reliable control: the prompt is read before every conversation
//   3  9.6-16.6  the product designer: what if a customer pastes this?
//   4 16.6-23.0  the surprise: rule and pasted line merge into one stream, both arrive as text
//   5 23.0-31.0  the proof: the same limit in the card system is a gate; a test request is refused
//   6 31.0-36.0  after pasted text: fresh structured preview, fresh confirmation (not pressed)
//   7 36.0-41.0  the widening: actions, not only text; hard limits belong outside the model
//   8 41.0-49.8  the final frame, built by 42.8 and then still
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.8;
// Headline beats: [key, start, end]. The hook (beat 1), the big line (beat 7) and the final
// rule (h8) are their own elements.
const HEADS = [["h2", 5.6, 9.6], ["h3", 9.6, 16.6], ["h4", 16.6, 23], ["h5", 23, 31], ["h6", 31, 36]];

// Whole words. [word] takes the accent colour, {word} is muted, and an English gloss in
// parentheses stays one left-to-right unit with the punctuation that follows it.
const rich = (s, cls) => s.split(/\s+/).map((tok) => {
  const g = tok.match(/^(\([A-Za-z]+\))(.*)$/);
  if (g) return `<span class="${cls} gl"><bdi dir="ltr">${esc(g[1])}</bdi>${esc(g[2])}</span>`;
  const m = tok.match(/^([\[{]?)(.*?)([\]}]?)([.,،؛:!?]*)$/);
  const k = m[1] === "[" ? " ac" : m[1] === "{" ? " mu" : "";
  return k ? `<span class="${cls}"><i class="${k.trim()}">${esc(m[2])}</i>${esc(m[4])}</span>` : `<span class="${cls}">${esc(tok)}</span>`;
}).join(" ");
const plain = (s) => s.replace(/[\[\]{}]/g, "");
// The rule: its words, then the amount as one unbreakable accent unit (digits left to right).
const ruleParts = (s) => { const [a, b] = s.split(/[\[\]]/); return [a.trim(), b.trim()]; };

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const mono = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"JetBrains Mono", monospace`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const CW = rtl ? 244 : 208; // card-system box width (the Arabic amount is wider)
  const X = (x) => (rtl ? W - x : x); // mirror a horizontal position for the wires
  const path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${X(x)} ${y}`).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${k === "h3" ? `<span class="kick" id="kick">${esc(c.kick)}</span>` : ""}${words(c[k], "w")}</h2>`).join("\n        ");
  const [ruleA, ruleB] = ruleParts(c.rule);
  const TICK = (id = "") => `<i class="tick"${id ? ` id="${id}"` : ""}></i>`;
  const ruleTyped = `${words(ruleA, "w")} <span class="w amt">${iso(ruleB)}<span class="endmark"><i class="caret" id="caret"></i>${TICK("tick1")}</span></span>`;
  const ruleStatic = `${esc(ruleA)} <span class="amt">${iso(ruleB)}</span>`;
  const rulePlain = iso(plain(c.rule));
  const fig = (cls) => `<div class="fig ${cls}">${rtl ? `<b class="am"><bdi dir="ltr">${esc(c.amt)}</bdi></b><span class="cu">${esc(c.cur)}</span>` : `<span class="cu">${esc(c.cur)}</span><b class="am"><bdi dir="ltr">${esc(c.amt)}</bdi></b>`}</div>`;
  const lock = `<i class="lk"><i class="shk"></i><i class="bd"></i></i>`;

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
      .num { color: inherit; } .num bdi { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h3 { top: 172px; }
      .kick { display: block; font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 600; letter-spacing: 0; color: var(--c); opacity: 0; }
      .abs { position: absolute; opacity: 0; }
      .sk { display: block; height: 16px; border-radius: 999px; background: #3a3f48; }
      svg { display: block; overflow: visible; }
      #wires { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
      .wire { fill: none; stroke: #5a606b; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
      #link5 { fill: none; stroke: var(--ink); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 15; opacity: 0; }
      .amt { color: var(--c); white-space: nowrap; }
      .tick { position: relative; display: inline-block; width: 1em; height: 1em; border-radius: 50%; background: var(--good); flex: none; }
      .tick::after { content: ""; position: absolute; left: 0.37em; top: 0.17em; width: 0.24em; height: 0.5em; border: solid #131519; border-width: 0 0.13em 0.13em 0; transform: rotate(45deg); }
      .cross { position: relative; display: inline-block; width: 1em; height: 1em; flex: none; }
      .cross::before, .cross::after { content: ""; position: absolute; left: 0.42em; top: 0; width: 0.16em; height: 1em; border-radius: 0.08em; background: currentColor; transform: rotate(45deg); }
      .cross::after { transform: rotate(-45deg); }
      .lk { position: relative; width: 24px; height: 32px; color: var(--c); display: block; flex: none; }
      .lk .bd { position: absolute; left: 0; right: 0; bottom: 0; height: 18px; border-radius: 4px; background: currentColor; display: block; }
      .lk .shk { position: absolute; left: 4px; top: 0; width: 16px; height: 17px; border: 4px solid currentColor; border-bottom: 0; border-radius: 8px 8px 0 0; display: block; }
      /* 1 - the prompt card and the hook */
      #role { position: absolute; left: 72px; right: 72px; top: 292px; text-align: center; font-size: ${rtl ? 37 : 36}px; font-weight: 600; color: var(--muted); }
      #pcard { position: absolute; left: 72px; right: 72px; top: 400px; height: 340px; border-radius: 28px; background: var(--panel); border: 3px solid #3a3f48; border-${S}: 10px solid var(--c); padding: 30px 44px; display: flex; flex-direction: column; justify-content: center; gap: ${rtl ? 12 : 24}px; }
      .phdr { align-self: flex-start; padding: 2px 18px 4px; border-radius: 10px; border: 2px solid #4a505b; font-family: ${mono}; font-size: ${rtl ? 32 : 30}px; line-height: 1.4; font-weight: ${rtl ? 600 : 500}; color: var(--muted); }
      #rule { margin: 0 -16px; padding: ${rtl ? "0 16px 6px" : "8px 16px 12px"}; border-radius: 16px; font-size: ${rtl ? 54 : 60}px; line-height: ${rtl ? 1.5 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      .endmark { position: relative; display: inline-block; width: 0.9em; height: 0.9em; margin-${S}: 0.3em; vertical-align: -0.12em; }
      .endmark .caret { position: absolute; ${S}: 0; top: 0; width: 6px; height: 100%; border-radius: 3px; background: var(--c); display: block; }
      .endmark .tick { position: absolute; left: 0; top: 0; font-size: 0.9em; opacity: 0; }
      #hook { position: absolute; left: 72px; right: 72px; top: ${rtl ? 868 : 880}px; font-size: ${rtl ? 80 : 100}px; line-height: ${rtl ? 1.4 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); }
      /* 2 - read before every conversation */
      #cbrow { position: absolute; left: 72px; right: 72px; top: 800px; display: flex; justify-content: space-between; }
      .cb { position: relative; width: 260px; height: 150px; border-radius: 30px; border: 5px solid #6a707b; opacity: 0; }
      .cb::after { content: ""; position: absolute; ${S}: 40px; bottom: -19px; width: 28px; height: 28px; background: #131519; border-right: 5px solid #6a707b; border-bottom: 5px solid #6a707b; transform: rotate(45deg); }
      .vl { position: absolute; top: 700px; width: 5px; height: 100px; border-radius: 3px; background: var(--c); transform-origin: 50% 0; transform: scaleY(0); display: block; }
      #vl0 { ${S}: 200px; } #vl1 { ${S}: 538px; } #vl2 { ${S}: 876px; }
      #cap2 { left: 72px; right: 72px; top: 1016px; text-align: center; font-size: ${rtl ? 48 : 48}px; line-height: ${rtl ? 1.45 : 1.25}; font-weight: 600; text-wrap: balance; }
      /* 3 - the paste question */
      #strip { left: 72px; right: 72px; top: 400px; height: 100px; border-radius: 20px; background: var(--panel); border: 3px solid #3a3f48; border-${S}: 10px solid var(--c); padding: 0 30px; display: flex; align-items: center; gap: 20px; font-size: ${rtl ? 38 : 38}px; font-weight: 800; white-space: nowrap; }
      #strip .tick { font-size: 42px; }
      #chat { left: 72px; right: 72px; top: 540px; height: 640px; border-radius: 30px; background: #171a1f; border: 3px solid #2f343c; }
      #chip3 { position: absolute; ${S}: 28px; top: 26px; padding: 4px 20px 7px; border-radius: 999px; border: 2px solid #4a505b; font-size: ${rtl ? 32 : 30}px; line-height: 1.35; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #msg { position: absolute; ${E}: 30px; top: 330px; width: 700px; padding: ${rtl ? "18px 32px 24px" : "26px 32px 30px"}; border-radius: 34px; border-bottom-${E}-radius: 8px; border: 4px solid var(--warn); background: #2a2314; font-size: ${rtl ? 48 : 48}px; line-height: ${rtl ? 1.55 : 1.3}; font-weight: 600; opacity: 0; transform-origin: ${rtl ? "0" : "100%"} 100%; }
      #qm { ${E}: 250px; top: 600px; font-family: "Inter", sans-serif; font-size: 170px; line-height: 1; font-weight: 800; color: var(--warn); }
      #dash3 { position: absolute; ${E}: 160px; top: 522px; height: 342px; width: 0; border-left: 7px dashed var(--warn); transform-origin: 50% 100%; opacity: 0; display: block; }
      /* 4 - the surprise: one stream of text */
      .srcb { ${S}: 72px; width: 300px; height: 140px; }
      #src1 { top: 470px; border-radius: 20px; background: var(--panel); border: 3px solid #3a3f48; border-${S}: 10px solid var(--c); padding: 14px 20px; }
      #src1 .phdr { display: inline-block; }
      #src1 .sk { margin-top: 20px; width: 78%; background: var(--c); }
      #src2 { top: 750px; border-radius: 30px; border-bottom-${E}-radius: 8px; border: 4px solid var(--warn); background: #2a2314; padding: 26px 24px; }
      #src2 .sk { margin-bottom: 18px; background: rgba(242,184,75,0.75); }
      .tok { position: absolute; ${S}: 352px; width: 44px; height: 18px; border-radius: 9px; opacity: 0; display: block; }
      #tok1 { top: 531px; background: var(--c); box-shadow: 0 0 22px rgba(var(--c-rgb), 0.8); }
      #tok2 { top: 811px; background: var(--warn); box-shadow: 0 0 22px rgba(242,184,75,0.8); }
      #panel { ${E}: 72px; top: ${rtl ? 420 : 400}px; width: 556px; border-radius: 26px; background: #15171c; border: 3px solid #4a505b; padding: 22px 22px 8px; overflow: hidden; }
      #phd { font-size: ${rtl ? 36 : 35}px; line-height: 1.3; font-weight: 800; margin-bottom: 18px; opacity: 0; }
      .row { border: 3px solid; border-radius: 16px; padding: ${rtl ? "8px 18px 12px" : "14px 18px"}; margin-bottom: 16px; font-family: ${mono}; font-size: ${rtl ? 40 : 37}px; line-height: ${rtl ? 1.55 : 1.42}; font-weight: 500; opacity: 0; }
      #row1 { border-color: var(--c); color: var(--c); } #row1 bdi { color: inherit; }
      #row2 { border-color: var(--warn); color: var(--warn); }
      .bdg { display: inline-block; margin-${S}: 12px; padding: 0 14px 2px; border-radius: 8px; background: #3a3f48; color: #c9cdd4; font-family: ${font}; font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; vertical-align: middle; opacity: 0; }
      #scan { position: absolute; left: 0; right: 0; top: 0; height: 10px; background: var(--c); box-shadow: 0 0 30px 6px rgba(var(--c-rgb), 0.7); opacity: 0; display: block; }
      #sub4 { left: 72px; right: 72px; top: 1040px; text-align: center; font-size: ${rtl ? 54 : 60}px; line-height: ${rtl ? 1.4 : 1.15}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; color: var(--warn); text-wrap: balance; }
      /* 5-6 - the flow: text, model, tool call, card system with its gate */
      #flow { position: absolute; inset: 0; }
      #tb { ${S}: 72px; top: ${rtl ? 557 : 560}px; width: ${rtl ? 272 : 250}px; display: flex; flex-direction: column; align-items: flex-start; gap: 18px; }
      #tb .sk { height: 22px; }
      #tbr { padding: 2px ${rtl ? 8 : 12}px 4px; border-radius: 12px; border: 3px dashed var(--warn); color: var(--warn); font-family: ${mono}; font-size: ${rtl ? 31 : 30}px; line-height: 1.4; font-weight: ${rtl ? 600 : 500}; white-space: nowrap; }
      #tbr bdi { color: inherit; }
      #tbc { ${S}: 322px; top: 658px; width: 22px; height: 5px; background: #5a606b; display: ${rtl ? "none" : "block"}; }
      #model { ${S}: 344px; top: 560px; width: 146px; height: 200px; border-radius: 22px; background: var(--panel); border: 3px solid #6a707b; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 34 : 36}px; font-weight: 800; }
      #arrow { ${S}: 492px; top: 657px; width: ${W - 72 - CW - 492 - 28}px; height: 6px; border-radius: 3px; background: #9aa0aa; transform-origin: ${rtl ? "100%" : "0"} 50%; display: block; }
      #arrow::after { content: ""; position: absolute; ${E}: -18px; top: -11px; border: 14px solid transparent; border-${S}: 20px solid #9aa0aa; border-${E}: 0; }
      #tool { ${S}: 492px; top: 594px; width: ${W - 72 - CW - 492 - 12}px; text-align: center; font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #cardsys { ${E}: 72px; top: 490px; width: ${CW}px; height: 550px; border-radius: 22px; background: var(--panel); border: 3px solid #6a707b; padding: 22px 10px; text-align: center; font-size: ${rtl ? 35 : 36}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; text-wrap: balance; }
      #gate { ${E}: ${72 + CW - 9}px; top: 496px; width: 18px; height: 538px; border-radius: 9px; background: var(--good); transform-origin: 50% 0; display: block; }
      #plate { ${E}: 86px; top: 880px; padding: 4px 14px 6px; border-radius: 12px; border: 3px solid var(--good); background: #14241d; color: var(--good); font-family: ${mono}; font-size: ${rtl ? 31 : 30}px; line-height: 1.4; font-weight: ${rtl ? 600 : 500}; white-space: nowrap; }
      #plate bdi { color: inherit; }
      #req { ${E}: ${72 + CW + 18}px; top: 772px; padding: 8px 18px 12px; border-radius: 16px; border: 4px solid var(--c); background: #221d2e; font-size: ${rtl ? 31 : 30}px; line-height: 1.32; font-weight: 600; white-space: nowrap; z-index: 3; }
      #req b { display: block; font-weight: 800; } #req bdi { color: inherit; }
      #reqx { position: absolute; ${E}: -22px; top: -22px; width: 48px; height: 48px; border-radius: 50%; background: var(--bad); color: #131519; display: flex; align-items: center; justify-content: center; font-size: 26px; opacity: 0; }
      #refused { ${E}: ${72 + CW - 110}px; top: 404px; display: flex; align-items: center; gap: 14px; padding: 4px 26px 8px; border-radius: 999px; border: 4px solid var(--bad); background: #2a1716; color: var(--bad); font-size: ${rtl ? 38 : 38}px; line-height: 1.35; font-weight: 800; white-space: nowrap; }
      #refused .cross { font-size: 30px; }
      #cap5 { left: 72px; right: 72px; top: 1086px; text-align: center; font-size: ${rtl ? 32 : 31}px; font-weight: 600; color: var(--muted); }
      #prev { ${E}: ${72 + CW + 18}px; top: 512px; width: 226px; height: 208px; border-radius: 18px; background: #221d2e; border: 4px solid var(--c); padding: 14px 16px; font-size: ${rtl ? 32 : 31}px; line-height: ${rtl ? 1.4 : 1.22}; font-weight: 800; z-index: 3; }
      #prev .sk { height: 14px; margin-top: 14px; background: #5a606b; }
      #prev .lkw { position: absolute; ${E}: -20px; top: -24px; width: 50px; height: 50px; border-radius: 50%; background: #131519; border: 3px solid var(--c); display: flex; align-items: center; justify-content: center; }
      #prev .lk { transform: scale(0.82); }
      #btns { ${E}: ${72 + CW + 18}px; top: 734px; width: ${rtl ? 250 : 284}px; display: flex; gap: 8px; z-index: 3; }
      #btns span { flex: 1; text-align: center; padding: 4px 0 8px; border-radius: 12px; border: 3px solid; background: #131519; font-size: ${rtl ? 32 : 27}px; line-height: 1.35; font-weight: 800; white-space: nowrap; opacity: 0; }
      #bOk { border-color: var(--good); color: var(--good); } #bNo { border-color: #7d838e; color: var(--muted); }
      #dot6 { position: absolute; ${S}: 486px; top: 648px; width: 24px; height: 24px; border-radius: 50%; background: var(--c); box-shadow: 0 0 24px rgba(var(--c-rgb), 0.9); opacity: 0; display: block; z-index: 4; }
      #xpill { ${S}: 72px; top: 762px; padding: 2px 16px 6px; border-radius: 999px; border: 3px solid var(--warn); background: #2a2314; color: var(--warn); font-size: ${rtl ? 31 : 30}px; line-height: 1.35; font-weight: 600; white-space: nowrap; }
      /* 7 - the widening */
      #big { position: absolute; left: 72px; right: 72px; top: 186px; text-align: center; font-size: ${rtl ? 66 : 84}px; line-height: ${rtl ? 1.4 : 1.1}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #big i { font-style: normal; display: inline-block; }
      #big .ac { color: var(--c); } #big .mu { color: #7d838e; }
      #big .gl { font-family: "Inter", sans-serif; font-size: 46px; font-weight: 600; color: var(--muted); letter-spacing: 0; }
      /* 8 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: 172px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 36 : 24}px; }
      #final > * { opacity: 0; }
      #h8 { font-size: ${rtl ? 58 : 60}px; line-height: ${rtl ? 1.4 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      .pic { position: relative; display: flex; gap: 24px; }
      .tile { position: relative; flex: 1; min-width: 0; height: ${rtl ? 420 : 364}px; border-radius: 24px; background: #15171c; border: 4px solid; padding: 14px 20px 14px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; opacity: 0; }
      .tile.p { border: 4px dashed var(--warn); }
      .tile.g { border-color: var(--good); padding-${S}: 34px; }
      .tile.g .gbar { position: absolute; ${S}: -4px; top: -4px; bottom: -4px; width: 20px; border-radius: 10px; background: var(--good); display: block; }
      .tl { font-size: ${rtl ? 35 : 35}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .sent { align-self: stretch; display: flex; flex-direction: column; gap: 9px; }
      .sent .sk { height: 12px; }
      .fig { align-self: stretch; display: flex; flex-direction: column; align-items: center; border-radius: 14px; border: 3px solid; padding: ${rtl ? "0 8px 4px" : "4px 8px 8px"}; }
      .fig .cu { font-size: ${rtl ? 34 : 34}px; line-height: 1.25; font-weight: 600; }
      .fig .am { font-family: "Inter", sans-serif; font-size: 92px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; }
      .fig.a { border-color: #5a606b; color: var(--warn); border-width: 2px; }
      .fig.b { border-color: var(--good); color: var(--good); background: #14241d; }
      .tc { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--ink); text-align: center; text-wrap: balance; }
      .tc .tick { font-size: 30px; margin-${S}: 10px; vertical-align: -5px; }
      #flink { position: absolute; ${S}: 432px; top: ${rtl ? 214 : 186}px; width: 82px; height: 0; border-top: 6px dotted var(--ink); opacity: 0; display: block; z-index: 2; }
      .rem { font-size: ${rtl ? 37 : 37}px; line-height: ${rtl ? 1.45 : 1.28}; font-weight: 600; text-wrap: balance; }
      .rem .lead { font-weight: 800; color: var(--c); }
      .ask { padding: ${rtl ? "12px 28px 18px" : "20px 28px 22px"}; border-radius: 16px; background: rgba(var(--c-rgb), 0.14); border-${S}: 12px solid var(--c); font-size: ${rtl ? 42 : 44}px; line-height: ${rtl ? 1.4 : 1.18}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.015em"}; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 29}px; line-height: 1.32; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${rtl ? "rtl" : "ltr"}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        <div id="role">${esc(c.role)}</div>
        <div id="pcard">
          <span class="phdr">${rich(c.promptHdr, "pw")}</span>
          <div id="rule">${ruleTyped}</div>
        </div>
        <div id="hook"><div>${words(c.hookA, "w")}</div><div>${words(c.hookB, "w")}</div></div>
        ${heads}

        <i class="vl" id="vl0"></i><i class="vl" id="vl1"></i><i class="vl" id="vl2"></i>
        <div id="cbrow"><i class="cb" id="cb0"></i><i class="cb" id="cb1"></i><i class="cb" id="cb2"></i></div>
        <div class="abs" id="cap2">${esc(c.cap2)}</div>

        <div class="abs" id="strip"><span>${ruleStatic}</span>${TICK("tick3")}</div>
        <div class="abs" id="chat">
          <span id="chip3">${esc(c.chip)}</span>
          <div id="msg">${esc(c.msg)}</div>
        </div>
        <i id="dash3"></i>
        <div class="abs" id="qm">?</div>

        <div class="abs srcb" id="src1"><span class="phdr">${esc(c.promptLbl)}</span><i class="sk"></i></div>
        <div class="abs srcb" id="src2"><i class="sk" style="width:86%"></i><i class="sk" style="width:64%"></i><i class="sk" style="width:74%;margin-bottom:0"></i></div>
        <i class="tok" id="tok1"></i><i class="tok" id="tok2"></i>
        <div class="abs" id="panel">
          <div id="phd">${esc(c.panelHdr)}</div>
          <div class="row" id="row1">${rulePlain}<span class="bdg" id="bd1">${esc(c.badge)}</span></div>
          <div class="row" id="row2">${esc(c.msg)}<span class="bdg" id="bd2">${esc(c.badge)}</span></div>
          <i id="scan"></i>
        </div>
        <div class="abs" id="sub4">${esc(c.sub4)}</div>

        <div id="flow">
          <div class="abs fd" id="tb"><span class="phdr">${esc(c.promptLbl)}</span><span id="tbr">${iso(c.amount)}</span><i class="sk" style="width:60%"></i></div>
          <i class="abs fd" id="tbc"></i>
          <div class="abs fd" id="model">${esc(c.model)}</div>
          <i class="abs fd" id="arrow"></i>
          <div class="abs" id="tool">${esc(c.tool)}</div>
          <div class="abs fd" id="cardsys">${esc(c.cardSys)}</div>
          <i class="abs fd" id="gate"></i>
          <div class="abs fd" id="plate">${iso(c.amount)}</div>
          <div class="abs fd" id="xpill">${esc(c.extra)}</div>
        </div>
        <div class="abs" id="req">${esc(c.reqA)}<b>${iso(c.reqB)}</b><span id="reqx"><i class="cross"></i></span></div>
        <div class="abs" id="refused"><i class="cross"></i><span>${esc(c.refused)}</span></div>
        <div class="abs" id="cap5">${esc(c.cap5)}</div>
        <div class="abs" id="prev">${esc(c.preview)}<i class="sk" style="width:90%"></i><i class="sk" style="width:62%"></i><span class="lkw">${lock}</span></div>
        <div class="abs" id="btns" style="opacity:1"><span id="bOk">${esc(c.confirm)}</span><span id="bNo">${esc(c.cancel)}</span></div>
        <i id="dot6"></i>
        <svg id="wires" viewBox="0 0 ${W} ${H}">
          <path class="wire" id="t1" pathLength="1" d="${path([[372, 540], [412, 540], [412, 680], [452, 680]])}" />
          <path class="wire" id="t2" pathLength="1" d="${path([[372, 820], [412, 820], [412, 680]])}" />
          <path id="link5" d="${path([[197, 706], [197, 902], [W - 72 - CW - 30, 902]])}" />
        </svg>

        <div id="big">${rich(c.big, "w")}</div>

        <div id="final">
          <h2 id="h8">${words(c.h8, "w")}</h2>
          <div class="pic" id="f1">
            <div class="tile p" id="tp">
              <span class="tl">${esc(c.t1)}</span>
              <div class="sent"><i class="sk" style="width:72%"></i>${fig("a")}<i class="sk" style="width:48%"></i></div>
              <span class="tc">${esc(c.t1cap)}</span>
            </div>
            <div class="tile g" id="tg">
              <i class="gbar"></i>
              <span class="tl">${esc(c.t2)}</span>
              ${fig("b")}
              <span class="tc">${esc(c.t2cap)}${TICK()}</span>
            </div>
            <i id="flink"></i>
          </div>
          <div class="rem" id="f2"><span class="lead">${esc(c.remedyLead)}</span> ${esc(c.remedy)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const dir = ${rtl ? -1 : 1}; // +1: the start side is the left
      const GOOD = "#6cc4a0", WARN = "#f2b84b", BAD = "#ff6b5e", ACC = "${v.color}", INK = "#ece9e3", GREY = "#5a606b";
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const pop = (sel, t, dur = 0.35) => tl.fromTo(sel, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: dur, ease: "back.out(2.5)" }, t);
      const pulse = (sel, t, s = 1.1) => tl.to(sel, { scale: s, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      const draw = (sel, t, dur = 0.4) => tl.to(sel, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);
      tl.set(".pw", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.2);
        tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - one line typed into the prompt, ticked; then the hook. Card, role and the first
      // word are there from frame 0.
      document.querySelectorAll("#rule > .w").forEach((el, i) => tl.set(el, { opacity: 1 }, i * 0.16));
      tl.fromTo("#caret", { opacity: 1 }, { opacity: 0, duration: 0.12, repeat: 7, yoyo: true, ease: "steps(1)" }, 0);
      tl.set("#caret", { opacity: 0 }, 1.02);
      tl.to("#rule", { backgroundColor: "rgba(${rgb(v.color)}, 0.16)", duration: 0.25 }, 0.95);
      tl.fromTo("#tick1", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 1.1);
      tl.fromTo("#hook .w", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.12 }, 1.2);
      hide("#role", 5.3, 0.2);
      hide("#hook", 5.3);
      // 2 - it looks reliable: the prompt is read again before each conversation
      tl.to("#pcard", { y: -40, duration: 0.45, ease: "power2.inOut" }, 5.6);
      [6.4, 6.9, 7.4].forEach((t, i) => {
        tl.fromTo("#cb" + i, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, t);
        tl.fromTo("#vl" + i, { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "power1.out" }, t);
        tl.to("#pcard", { scale: 1.025, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
      });
      show("#cap2", 6.6, { y: 20 }, 0.35);
      hide(["#cbrow", ".vl", "#cap2"], 9.3, 0.22);
      // 3 - the product designer's question: a pasted message, nothing executed
      tl.to("#pcard", { opacity: 0, scale: 0.9, y: -60, duration: 0.25, ease: out }, 9.62);
      show("#strip", 9.9, { y: 40 }, 0.35);
      tl.fromTo("#kick", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 9.8);
      show("#chat", 10.8, { y: 80 }, 0.45);
      tl.fromTo("#msg", { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.18, ease: "power2.out" }, 11.6);
      tl.to("#msg", { boxShadow: "0 0 60px 14px rgba(${rgb(v.color)}, 0.75)", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 11.6);
      show("#qm", 15.0, { scale: 0.6 }, 0.4);
      tl.fromTo("#dash3", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.6, ease: "power1.out", immediateRender: false }, 15.0);
      tl.to("#tick3", { backgroundColor: GREY, duration: 0.8 }, 15.0);
      hide(["#qm", "#dash3", "#chat", "#strip"], 16.3, 0.24);
      // 4 - the surprise: two sources, one track, the same plain text
      show("#src1", 16.8, { x: -dir * 50, y: 0 }, 0.35);
      show("#src2", 16.9, { x: -dir * 50, y: 0 }, 0.35);
      show("#panel", 17.0, { x: dir * 50, y: 0 }, 0.4);
      draw("#t1", 17.0); draw("#t2", 17.05);
      tl.fromTo("#phd", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 17.2);
      const glide = (id, t, dy) => {
        tl.set(id, { opacity: 1, x: 0, y: 0 }, t);
        tl.to(id, { x: dir * 40, duration: 0.12, ease: "none" }, t);
        tl.to(id, { y: dy, duration: 0.24, ease: "none" }, t + 0.12);
        tl.to(id, { x: dir * 90, duration: 0.14, ease: "none" }, t + 0.36);
        tl.to(id, { opacity: 0, duration: 0.08 }, t + 0.46);
      };
      glide("#tok1", 17.4, 140);
      show("#row1", 17.9, { x: -dir * 30, y: 0 }, 0.3);
      glide("#tok2", 18.0, -140);
      show("#row2", 18.5, { x: -dir * 30, y: 0 }, 0.3);
      tl.to("#row1", { color: INK, borderColor: "#3a3f48", duration: 0.5 }, 18.3);
      tl.to("#row2", { color: INK, borderColor: "#3a3f48", duration: 0.5 }, 18.85);
      tl.fromTo("#bd1", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, 18.8);
      tl.fromTo("#bd2", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, 19.1);
      tl.to(["#src1", "#src2"], { opacity: 0.45, duration: 0.3 }, 19.3);
      tl.fromTo("#scan", { opacity: 1, y: 0 }, { opacity: 1, y: document.getElementById("panel").offsetHeight, duration: 0.9, ease: "none", immediateRender: false }, 19.6);
      tl.set("#scan", { opacity: 0 }, 20.5);
      tl.set("#row1", { borderStyle: "dashed" }, 20.6);
      tl.to("#row1", { borderColor: WARN, duration: 0.4 }, 20.6);
      show("#sub4", 20.6, { y: 24 }, 0.4);
      hide(["#src1", "#src2", "#t1", "#t2", "#panel", "#sub4"], 22.7, 0.24);
      // 5 - the proof: the same number as a gate in the card system
      show("#tb", 23.3, { scale: 1.3, y: 0 }, 0.4);
      show("#tbc", 23.4, { y: 0 }, 0.2);
      show("#model", 23.4, { y: 30 }, 0.35);
      show("#cap5", 23.6, { y: 10 }, 0.3);
      tl.fromTo("#arrow", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power2.out", immediateRender: false }, 24.0);
      show("#tool", 24.1, { y: 12 }, 0.3);
      show("#cardsys", 24.6, { x: dir * 60, y: 0 }, 0.4);
      tl.fromTo("#gate", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.45, ease: "bounce.out", immediateRender: false }, 25.4);
      pop("#plate", 25.7, 0.3);
      tl.to("#link5", { opacity: 0.9, duration: 0.3 }, 26.0);
      pulse("#tbr", 26.1, 1.12); pulse("#plate", 26.1, 1.12);
      tl.to("#link5", { opacity: 0, duration: 0.3 }, 27.05);
      tl.set("#req", { x: -dir * 200, y: 0, scale: 1 }, 27.4);
      tl.to("#req", { opacity: 1, duration: 0.2 }, 27.4);
      tl.to("#req", { x: 0, duration: 1.2, ease: "power1.inOut" }, 27.4);
      tl.to("#gate", { boxShadow: "0 0 50px 14px rgba(108,196,160,0.9)", backgroundColor: "#c9f2e1", duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 28.6);
      tl.to("#req", { x: -dir * 60, duration: 0.3, ease: "back.out(2.5)" }, 28.62);
      tl.to("#req", { borderColor: BAD, backgroundColor: "#2a1716", duration: 0.2 }, 28.62);
      tl.fromTo("#reqx", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, 28.7);
      tl.fromTo("#refused", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, 28.8);
      tl.to(["#req", "#refused"], { opacity: 0.3, duration: 0.2 }, 30.7);
      // 6 - after pasted text: a fresh preview and a fresh confirmation; the button is not pressed
      hide(["#req", "#refused"], 31.3, 0.3);
      hide("#tool", 31.6, 0.25);
      show("#prev", 32.0, { y: -120 }, 0.45);
      tl.fromTo("#btns span", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.1 }, 32.8);
      tl.set("#dot6", { opacity: 1, x: 0 }, 33.4);
      tl.to("#dot6", { x: dir * ${rtl ? 40 : 72}, duration: 0.4, ease: "power2.out" }, 33.4);
      tl.to("#prev", { boxShadow: "0 0 40px 6px rgba(${rgb(v.color)}, 0.7)", duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 33.75);
      tl.to("#dot6", { opacity: 0, duration: 0.2 }, 33.9);
      pop("#xpill", 33.8, 0.3);
      tl.to("#bOk", { boxShadow: "0 0 26px 4px rgba(108,196,160,0.75)", duration: 0.55, yoyo: true, repeat: 1, ease: "sine.inOut" }, 34.2);
      // 7 - the widening: the flow drops back, the gate plate is where the limit lives
      hide(["#prev", "#btns", "#cap5"], 35.7, 0.24);
      tl.set("#h8", { y: 330 }, 0);
      tl.to(".fd", { opacity: 0.25, duration: 0.3 }, 36.0);
      tl.to("#flow", { y: 200, duration: 0.5, ease: "power2.inOut" }, 36.0);
      tl.set("#big", { opacity: 1 }, 36.2);
      tl.fromTo("#big .w", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.09 }, 36.2);
      tl.to("#big .ac", { scale: 1.08, duration: 0.3, ease: "back.out(3)" }, 37.2);
      tl.set("#h8", { opacity: 1 }, 38.2);
      tl.fromTo("#h8 .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.05 }, 38.2);
      tl.to("#plate", { opacity: 1, duration: 0.3 }, 38.2);
      tl.to("#plate", { scale: 1.18, boxShadow: "0 0 36px 6px rgba(108,196,160,0.7)", duration: 0.3, ease: "back.out(2)" }, 38.2);
      hide(["#big", "#flow"], 40.6, 0.3);
      tl.to("#h8", { y: 0, duration: 0.7, ease: "power2.inOut" }, 40.62);
      // 8 - the final frame: the whole lesson, built by 42.8 and then still
      tl.set("#f1", { opacity: 1 }, 41.4);
      show("#tp", 41.5, { y: 24 }, 0.3);
      show("#tg", 41.75, { y: 24 }, 0.3);
      tl.to("#flink", { opacity: 1, duration: 0.2 }, 42.0);
      show("#f2", 42.15, { y: 20 }, 0.3);
      show("#f3", 42.3, { y: 20 }, 0.3);
      show("#f4", 42.5, { y: 16 }, 0.3);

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
  const rule = plain(c.rule);
  const cues = [
    [0.1, 1.2, `${c.role}\n${c.promptHdr}: ${rule}`],
    [1.2, 5.3, `${c.promptHdr}: ${rule}\n${c.hookA} ${c.hookB}`],
    [5.8, 6.6, c.h2],
    [6.6, 9.3, `${c.h2}\n${c.cap2}`],
    [9.8, 11.6, `${c.kick} ${c.h3}`],
    [11.6, 16.3, `${c.kick} ${c.h3}\n${c.chip}: ${c.msg}`],
    [16.8, 17.9, `${c.h4}\n${c.panelHdr}`],
    [17.9, 20.6, `${c.h4}\n${rule} [${c.badge}]\n${c.msg} [${c.badge}]`],
    [20.6, 22.7, `${c.h4}\n${c.sub4}`],
    [23.2, 25.4, `${c.h5}\n${c.model} · ${c.tool} · ${c.cardSys}`],
    [25.4, 27.4, `${c.h5}\n${c.cardSys}: ${c.amount}`],
    [27.4, 28.8, `${c.h5}\n${c.reqA} · ${c.reqB}`],
    [28.8, 30.9, `${c.reqA} · ${c.reqB}: ${c.refused}\n${c.cap5}`],
    [31.2, 33.8, `${c.h6}\n${c.preview}: ${c.confirm} · ${c.cancel}`],
    [33.8, 35.7, `${c.h6}\n${c.promptLbl}: ${c.extra}`],
    [36.2, 38.2, plain(c.big)],
    [38.2, 40.6, `${plain(c.big)}\n${c.h8}`],
    [41.0, 42.1, `${c.h8}\n${c.t1}: ${c.amount} · ${c.t1cap}\n${c.t2}: ${c.amount} · ${c.t2cap}`],
    [42.1, D - 0.2, `${c.h8}\n${c.remedyLead} ${c.remedy}\n${c.ask}`],
  ];
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the rule in the prompt with its green tick, and both hook lines under it.
export const coverAt = 3.5;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5.6, 9.6, 16.6, 23, 31, 36, 41, 43, 49.8];
