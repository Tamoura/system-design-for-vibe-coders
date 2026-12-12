// Lesson video: AI Product Management 8.1, "11,400 drafts generated. Nobody knew if it worked."
// Copy and numbers live in videos/lessons/aipm-8.1.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 48.4;
// Headline beats: [key, start, end]. Beats 1-4 carry their own large lines; h9 is the final frame's rule.
const HEADS = [["h5", 17.8, 25.0], ["h6", 25.0, 29.0], ["h7", 29.0, 33.4], ["h8", 33.4, 40.0], ["h9", 40.0, null]];
// The six clicks on "Regenerate" (beat 5) and the bar widths (%) the memo settles into after each one.
const CLICKS = [19.6, 20.3, 21.0, 21.7, 22.4, 23.1];
const BARS = [[92, 78, 86, 55], [70, 95, 60, 82], [88, 64, 93, 48], [76, 90, 58, 84], [95, 70, 80, 62], [66, 86, 94, 52], [90, 74, 84, 58]];

// Arabic: every Latin or numeric run (with its + sign) is one left-to-right isolate; punctuation stays outside.
const LTR = /[+$A-Za-z0-9](?:[$A-Za-z0-9,.% \/_×+-]*[A-Za-z0-9%])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
// Colour marks in the copy: [[grey]], ((course colour)), {{amber}}. One word each.
const MARK = /^(.*?)(\[\[|\(\(|\{\{)(.+?)(?:\]\]|\)\)|\}\})(.*)$/;
const plain = (s) => String(s).replace(/\[\[|\]\]|\(\(|\)\)|\{\{|\}\}/g, "");

export function composition(v, lang) {
  const c = v[lang], n = v.numbers, rtl = lang === "ar";
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1; // +x points to the end side
  // Whole words only (never letters), so Arabic letters stay joined.
  const wds = (s, cls = "w") => s.split(/\s+/).filter(Boolean).map((t) => {
    const m = t.match(MARK);
    if (!m) return `<span class="${cls}">${L(t)}</span>`;
    const k = m[2] === "[[" ? "cg" : m[2] === "((" ? "cv" : "ca";
    return `<span class="${cls}">${L(m[1])}<span class="${k}">${L(m[3])}</span>${L(m[4])}</span>`;
  }).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${wds(c[k])}</h2>`).join("\n        ");
  const num = (s, cls = "") => `<bdi dir="ltr"${cls ? ` class="${cls}"` : ""}>${esc(s)}</bdi>`;
  const rating = (cls) => `<span class="${cls}">${num(n.rating)}<small>${L(c.of)}</small></span>`;
  const figs = `${num(n.drafts)} · ${num(n.active)} · ${num(n.rating)} ${L(c.of)}`;
  const eqLine = `${L(c.e1)} · ${L(c.e2)} · ${L(c.e3)} = ${num("6")} ${esc(c.eqOpen + c.eqWord + c.eqClose)}`;
  const pips = (cls, id) => Array.from({ length: 6 }, (_, i) => `<i class="${cls}"${id ? ` id="${id}${i}"` : ""}></i>`).join("");
  const tile = (i, big, label) => `<div class="tile" id="t${i}">${big}<span class="tl">${esc(label)}</span><i class="qb" id="qb${i}">${esc(c.qm)}</i></div>`;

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
        --good: #6cc4a0; --bad: #ff6b5e; --warn: #f2b84b; --grey: #8a909b; --edge: #4a505b;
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
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #h9 { text-align: center; }
      .cg { color: var(--grey); } .cv { color: var(--c); } .ca { color: var(--warn); }
      .abs { position: absolute; opacity: 0; }
      .inter { font-family: "Inter", sans-serif; font-weight: 800; letter-spacing: -0.03em; }
      /* 1 - the hook: one green tile, one red line */
      #big { position: absolute; left: 130px; right: 130px; top: 300px; height: 500px; border-radius: 40px; border: 6px solid var(--good); background: rgba(108,196,160,0.1); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
      #big bdi { font-family: "Inter", sans-serif; font-size: 216px; line-height: 1.05; font-weight: 800; letter-spacing: -0.04em; color: var(--good); }
      #big span { font-size: ${rtl ? 60 : 56}px; line-height: 1.3; font-weight: 600; }
      #hook { position: absolute; left: 72px; right: 72px; top: ${rtl ? 860 : 880}px; text-align: center; font-size: ${rtl ? 112 : 100}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      /* 2 - the dashboard and the guess */
      #cap2 { ${S}: 72px; top: 280px; font-size: ${rtl ? 46 : 44}px; line-height: 1.3; font-weight: 600; color: var(--c); white-space: nowrap; }
      #dash { left: 56px; right: 56px; top: 370px; height: 420px; padding: 62px 18px 18px; border-radius: 28px; border: 3px solid var(--edge); background: rgba(19,21,25,0.6); transform-origin: 50% 0; }
      .dlab { position: absolute; ${S}: 26px; top: 12px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #row { display: flex; gap: 16px; height: 100%; }
      .tile { position: relative; flex: 1; min-width: 0; padding: 22px 16px 0; border-radius: 22px; border: 4px solid var(--good); background: rgba(108,196,160,0.1); opacity: 0; }
      .tn { display: block; font-family: "Inter", sans-serif; font-size: 74px; line-height: 1.15; font-weight: 800; letter-spacing: -0.03em; color: var(--good); white-space: nowrap; }
      .tn small { font-family: ${font}; font-size: ${rtl ? 40 : 46}px; font-weight: ${rtl ? 600 : 800}; letter-spacing: 0; margin-inline-start: 12px; }
      .tl { display: block; margin-top: 10px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      .qb { position: absolute; ${E}: -14px; top: -22px; width: 54px; height: 54px; border-radius: 50%; background: var(--grey); color: #131519; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 36px; line-height: 1; font-weight: 800; opacity: 0; }
      #q { left: 72px; right: 72px; top: 870px; font-size: ${rtl ? 108 : 116}px; line-height: ${rtl ? 1.4 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; opacity: 1; }
      #caret { display: inline-block; width: 9px; height: ${rtl ? 92 : 96}px; margin-inline-start: 14px; vertical-align: -12px; background: var(--ink); opacity: 0; }
      /* 3 - the question nobody can answer */
      #kchip { ${E}: 72px; top: 548px; padding: 8px 24px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.1); font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #bub { left: 72px; right: 72px; top: 632px; min-height: 520px; padding: ${rtl ? "40px 44px 60px" : "56px 44px 64px"}; border-radius: 44px; border-start-end-radius: 0; background: var(--panel); border: 4px solid var(--c); font-size: ${rtl ? 84 : 80}px; line-height: ${rtl ? 1.5 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.02em"}; transform-origin: ${rtl ? "0" : "100%"} 0; }
      #bub div + div { margin-top: ${rtl ? 6 : 22}px; }
      /* 4 - the surprise */
      #scan { left: 158px; top: 190px; width: 6px; height: 348px; border-radius: 3px; background: var(--c); box-shadow: 0 0 24px 6px rgba(var(--c-rgb), 0.5); }
      #strip4 { left: 72px; right: 72px; top: 548px; text-align: center; font-size: ${rtl ? 38 : 36}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #h4 { left: 72px; right: 72px; top: 670px; text-align: center; font-size: ${rtl ? 156 : 132}px; line-height: ${rtl ? 1.35 : 1.08}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; }
      #sub4 { left: 72px; right: 72px; top: ${rtl ? 940 : 1010}px; text-align: center; font-size: ${rtl ? 48 : 46}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      /* 5 - six clicks: the same tile, counting */
      #ct { left: 72px; right: 72px; top: 362px; height: 210px; border-radius: 26px; border: 4px solid var(--good); background: rgba(108,196,160,0.1); transform-origin: ${rtl ? "100%" : "0"} 0; }
      #ctLab { position: absolute; ${S}: 20px; top: 16px; padding: 4px 14px 8px; font-size: ${rtl ? 40 : 38}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #brk { position: absolute; inset: 0; border: 4px solid var(--c); border-top-color: transparent; border-radius: 0 0 12px 12px; opacity: 0; display: block; }
      #ctBase { position: absolute; ${S}: 34px; bottom: 20px; font-family: "Inter", sans-serif; font-size: 36px; line-height: 1.2; font-weight: 600; color: var(--grey); }
      #ctNum { position: absolute; ${S}: 500px; top: 14px; width: 340px; height: 172px; direction: ltr; }
      .cn { position: absolute; inset: 0; text-align: center; font-family: "Inter", sans-serif; font-size: 150px; line-height: 1.15; font-weight: 800; letter-spacing: -0.04em; color: var(--good); opacity: 0; }
      #illus { ${S}: 72px; top: 596px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #person { ${S}: 72px; top: 646px; padding: 6px 22px 8px; border-radius: 999px; border: 3px solid var(--edge); background: var(--panel); font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #memo { ${S}: 72px; top: 730px; width: 540px; height: 290px; padding: 22px 24px; border-radius: 22px; border: 3px solid var(--edge); background: var(--panel); }
      #memoHd { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      #memoHd b { font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #pill { padding: 3px 18px 5px; border-radius: 999px; border: 3px solid var(--warn); background: #2a2416; color: var(--warn); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; display: inline-block; }
      .bar { display: block; height: 22px; margin-top: 22px; border-radius: 11px; background: var(--edge); }
      #path { ${S}: 620px; top: 872px; width: 72px; height: 0; border-top: 6px dotted var(--edge); }
      #slot { ${E}: 72px; top: 730px; width: 308px; height: 290px; padding: 0 12px; border-radius: 22px; border: 4px dashed var(--edge); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; }
      #slot b { font-size: ${rtl ? 40 : 38}px; line-height: 1.25; font-weight: 800; color: var(--muted); }
      #slot span { font-size: ${rtl ? 34 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #btn { ${S}: 72px; top: 1046px; width: 540px; height: 100px; border-radius: 22px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.16); display: flex; align-items: center; justify-content: center; gap: 20px; font-size: ${rtl ? 46 : 44}px; line-height: 1.2; font-weight: 800; }
      #ring { position: relative; width: 44px; height: 44px; border-radius: 50%; border: 7px solid var(--c); border-top-color: transparent; display: block; transform: rotate(40deg); }
      #ring i { position: absolute; left: 21px; top: -15px; width: 0; height: 0; border-left: 16px solid var(--c); border-top: 12px solid transparent; border-bottom: 12px solid transparent; display: block; }
      #ripple { ${S}: 292px; top: 1046px; width: 100px; height: 100px; border-radius: 50%; border: 6px solid var(--c); }
      #cursor { ${S}: ${rtl ? 100 : 500}px; top: 1100px; width: 44px; height: 60px; background: var(--ink); clip-path: polygon(0 0, 0 78%, 24% 60%, 42% 100%, 58% 92%, 40% 54%, 74% 54%); filter: drop-shadow(0 2px 2px #000); }
      #pips { position: absolute; ${S}: 192px; top: 1172px; width: 300px; display: flex; justify-content: space-between; }
      .pip { width: 40px; height: 40px; border-radius: 50%; border: 4px solid var(--edge); display: block; opacity: 0; }
      /* 6 - the sting: one person, one memo, six clicks */
      #eqrow { position: absolute; left: 72px; right: 72px; top: 676px; display: grid; grid-template-columns: 1fr 1fr 1fr; justify-items: center; }
      .ec { padding: 8px 22px 10px; border-radius: 18px; border: 3px solid var(--edge); background: var(--panel); color: var(--ink); font-size: ${rtl ? 42 : 42}px; line-height: 1.3; font-weight: 800; white-space: nowrap; opacity: 0; }
      #eqres { position: absolute; left: 72px; right: 72px; top: 786px; display: flex; align-items: center; justify-content: center; gap: 26px; }
      #eqSign { font-family: "Inter", sans-serif; font-size: 96px; line-height: 1; font-weight: 800; color: var(--muted); opacity: 0; }
      #eqChip { padding: ${rtl ? "2px 36px 14px" : "10px 36px 14px"}; border-radius: 26px; border: 5px solid var(--good); background: var(--panel); color: var(--good); font-size: ${rtl ? 84 : 84}px; line-height: 1.25; font-weight: 800; white-space: nowrap; opacity: 0; }
      .qt { opacity: 0; }
      /* 7 - the rule */
      #gstrip { left: 72px; right: 72px; top: 372px; height: 88px; padding: 0 20px; border-radius: 18px; border: 3px solid var(--edge); display: flex; align-items: center; gap: 22px; }
      #gstrip small { padding: 3px 18px 5px; border-radius: 999px; border: 2px solid var(--edge); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #gstrip span { font-size: 44px; line-height: 1.2; font-weight: 800; color: var(--grey); white-space: nowrap; }
      #gstrip bdi { font-family: "Inter", sans-serif; letter-spacing: -0.02em; }
      #rule { left: 72px; right: 72px; top: 520px; padding: ${rtl ? "40px 46px 60px" : "50px 46px 64px"}; border-radius: 26px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.08); }
      #rule small { display: block; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--c); margin-bottom: 18px; }
      #rule div { font-size: ${rtl ? 108 : 112}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #park { left: 72px; right: 72px; top: 1168px; padding: 8px 12px 10px; border-radius: 16px; border: 2px solid var(--line); background: rgba(19,21,25,0.7); text-align: center; font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      /* 8 - the rebuilt dashboard */
      #rchip { ${S}: 72px; top: 292px; padding: 5px 22px 7px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.1); font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      #dash2 { left: 56px; right: 56px; top: 372px; height: 772px; border-radius: 28px; border: 3px solid var(--edge); background: rgba(19,21,25,0.6); transform-origin: 50% 0; }
      #vt { left: 18px; right: 18px; top: 62px; height: 404px; padding: ${rtl ? "14px 30px 0" : "22px 30px 0"}; border-radius: 22px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.1); box-shadow: 0 0 44px rgba(var(--c-rgb), 0.28); }
      .vp { display: block; opacity: 0; }
      .vp u { text-decoration: none; display: inline-block; border-bottom: 5px solid var(--c); padding-bottom: ${rtl ? 0 : 2}px; }
      #v0 { font-size: ${rtl ? 42 : 40}px; line-height: 1.3; font-weight: 600; }
      #v1 { margin-top: ${rtl ? 0 : 8}px; font-size: ${rtl ? 70 : 68}px; line-height: ${rtl ? 1.3 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; white-space: nowrap; }
      #v2 { margin-top: ${rtl ? 6 : 12}px; font-size: ${rtl ? 40 : 38}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #v2 u { border-bottom-width: 3px; }
      #v3 { margin-top: ${rtl ? 2 : 10}px; font-size: ${rtl ? 62 : 60}px; line-height: ${rtl ? 1.3 : 1.2}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; white-space: nowrap; }
      #vbar { position: absolute; left: 30px; right: 30px; bottom: 24px; height: 24px; border-radius: 12px; border: 3px solid var(--edge); display: block; opacity: 0; }
      #tree { left: 50%; top: 470px; width: 4px; height: 42px; margin-left: -2px; background: var(--c); transform-origin: 50% 0; }
      #diag { ${S}: 18px; top: 516px; width: 540px; height: 236px; padding: 12px 20px 0; border-top: 3px solid var(--edge); opacity: 1; }
      #diagLab { display: block; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); opacity: 0; }
      .dchip { display: table; margin-top: 14px; padding: 5px 22px 7px; border-radius: 999px; border: 3px solid var(--edge); background: var(--panel); color: var(--grey); font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 600; white-space: nowrap; opacity: 0; }
      #k190 { ${E}: 18px; top: 516px; width: 344px; height: 236px; padding: 18px 22px 0; border-radius: 22px; border: 4px solid var(--ink); background: var(--panel); }
      #k190 bdi { display: block; font-family: "Inter", sans-serif; font-size: 104px; line-height: 1.1; font-weight: 800; letter-spacing: -0.03em; text-align: ${S}; }
      #k190 span { display: block; font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; }
      /* 9 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 372 : 352}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 20 : 24}px; }
      #final > * { opacity: 0; }
      #f1 { display: flex; gap: 28px; }
      .fc { position: relative; flex: 1; min-width: 0; padding: ${rtl ? "8px 24px 14px" : "18px 24px 22px"}; border-radius: 22px; background: #15171c; }
      .fc.a { border: 3px solid var(--grey); }
      .fc.b { border: 3px solid var(--warn); display: flex; flex-direction: column; justify-content: center; gap: ${rtl ? 10 : 16}px; }
      .fc small { display: block; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .fg { display: block; font-size: ${rtl ? 40 : 42}px; line-height: ${rtl ? 1.4 : 1.32}; font-weight: 800; color: #b3b8c1; white-space: nowrap; }
      .fq { position: absolute; ${E}: -14px; top: -16px; width: 46px; height: 46px; border-radius: 50%; background: var(--grey); color: #131519; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 30px; line-height: 1; font-weight: 800; }
      .fpips { display: flex; gap: 12px; }
      .fpip { width: 34px; height: 34px; border-radius: 50%; background: var(--warn); display: block; }
      .fb { font-size: ${rtl ? 38 : 40}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; text-wrap: balance; }
      #f2 { padding: ${rtl ? "8px 26px 14px" : "12px 26px 16px"}; border-radius: 22px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.1); }
      #f2 small { display: block; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--c); }
      #f2 b { display: block; font-size: ${rtl ? 40 : 40}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; text-wrap: balance; }
      #f2 span { display: block; margin-top: 4px; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      .ask { text-align: center; padding: ${rtl ? "6px 24px 10px" : "10px 24px 12px"}; border-radius: 18px; border: 3px dashed var(--c); font-size: ${rtl ? 41 : 42}px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 800; text-wrap: balance; }
      .ask i { font-style: normal; color: var(--c); }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { display: flex; align-items: center; gap: 12px; padding: ${rtl ? "3px 24px 5px" : "5px 24px"}; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; }
      .chip i { width: 12px; height: 12px; border-radius: 50%; background: var(--c); display: block; }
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

        ${heads}

        <div id="big">${num(n.drafts)}<span>${esc(c.l1)}</span></div>
        <div id="hook">${esc(c.hook)}</div>

        <div class="abs" id="cap2">${L(c.cap)}</div>
        <div class="abs" id="dash">
          <span class="dlab">${esc(c.dash)}</span>
          <div id="row">
            ${tile(1, num(n.drafts, "tn"), c.l1)}
            ${tile(2, num(n.active, "tn"), c.l2)}
            ${tile(3, rating("tn"), c.l3)}
          </div>
        </div>
        <div class="abs" id="q">${wds(c.q)}<i id="caret"></i></div>

        <div class="abs" id="kchip">${esc(c.chip)}</div>
        <div class="abs" id="bub"><div class="abs" id="b1" style="position:static">${esc(c.b1)}</div><div class="abs" id="b2" style="position:static">${esc(c.b2)}</div></div>

        <div class="abs" id="scan"></div>
        <div class="abs" id="strip4">${esc(c.strip)}</div>
        <div class="abs" id="h4">${esc(c.h4)}</div>
        <div class="abs" id="sub4">${esc(c.sub4)}</div>

        <div class="abs" id="ct">
          <div id="ctLab">${esc(c.ctLabel)}<i id="brk"></i></div>
          <bdi dir="ltr" id="ctBase">${esc(n.drafts)}</bdi>
          <div id="ctNum">${[1, 2, 3, 4, 5, 6].map((k) => `<bdi dir="ltr" class="cn" id="cn${k}">+${k}</bdi>`).join("")}</div>
        </div>
        <div class="abs" id="illus">${esc(c.illus)}</div>
        <div class="abs" id="person">${L(c.person)}</div>
        <div class="abs" id="memo">
          <div id="memoHd"><b>${L(c.memo)}</b><span id="pill">${esc(c.status)}</span></div>
          ${BARS[0].map((w, i) => `<i class="bar" id="bar${i}" style="width:${w}%"></i>`).join("")}
        </div>
        <div class="abs" id="path"></div>
        <div class="abs" id="slot"><b>${esc(c.slot)}</b><span>${esc(c.slotSub)}</span></div>
        <div class="abs" id="btn"><i id="ring"><i></i></i><span>${esc(c.btn)}</span></div>
        <div class="abs" id="ripple"></div>
        <div id="pips">${pips("pip", "pip")}</div>
        <div class="abs" id="cursor"></div>

        <div id="eqrow"><span class="ec" id="e1">${L(c.e1)}</span><span class="ec" id="e2">${L(c.e2)}</span><span class="ec" id="e3">${L(c.e3)}</span></div>
        <div id="eqres"><span id="eqSign">=</span><span id="eqChip">${num("6")} <span class="qt">${esc(c.eqOpen)}</span>${esc(c.eqWord)}<span class="qt">${esc(c.eqClose)}</span></span></div>

        <div class="abs" id="gstrip"><small>${esc(c.activity)}</small><span>${figs}</span></div>
        <div class="abs" id="rule"><small>${esc(c.ruleLabel)}</small><div>${wds(c.rule, "nw")}</div></div>
        <div class="abs" id="park">${eqLine}</div>

        <div class="abs" id="rchip">${wds(c.rule, "nw")}</div>
        <div class="abs" id="dash2">
          <span class="dlab">${esc(c.dash)}</span>
          <div class="abs" id="vt">
            <span class="vp" id="v0">${esc(c.v0)}</span>
            <span class="vp" id="v1"><u>${L(c.v1)}</u></span>
            <span class="vp" id="v2"><u>${esc(c.v2)}</u></span>
            <span class="vp" id="v3"><u>${esc(c.v3)}</u></span>
            <i id="vbar"></i>
          </div>
          <div class="abs" id="tree"></div>
          <div class="abs" id="diag"><span id="diagLab">${esc(c.diag)}</span><span class="dchip" id="dc1">${esc(c.d1)}</span><span class="dchip" id="dc2">${esc(c.d2)}</span></div>
          <div class="abs" id="k190">${num(n.active)}<span>${esc(c.k190)}</span></div>
        </div>

        <div id="final">
          <div id="f1">
            <div class="fc a"><small>${esc(c.activity)}</small><span class="fg">${L(c.fA1)}</span><span class="fg">${L(c.fA2)}</span><span class="fg">${L(c.fA3)}</span><i class="fq">${esc(c.qm)}</i></div>
            <div class="fc b"><div class="fpips">${pips("fpip")}</div><div class="fb">${L(c.fB)}</div></div>
          </div>
          <div id="f2"><small>${esc(c.remedyCap)}</small><b>${L(c.remedy)}</b><span>${esc(c.remedySmall)}</span></div>
          <div class="ask" id="f3"><i>${esc(c.askLead)}</i> ${esc(c.ask)}</div>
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
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)}, DIR = ${dir}, CLICKS = ${JSON.stringify(CLICKS)}, BARS = ${JSON.stringify(BARS)};
      const GOOD = "#6cc4a0", WARN = "#f2b84b", GREY = "#8a909b", EDGE = "#4a505b";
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

      // 1 - the hook: the green tile and the red line are both on screen from the first frame
      tl.fromTo("#hook", { scale: 1.06 }, { scale: 1, duration: 0.3, ease: inn }, 0.2);
      tl.to("#big", { scale: 1.03, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.6);
      // 2 - the dashboard and the guess: the tile becomes the first of three
      tl.to("#hook", { x: DIR * -200, opacity: 0, duration: 0.25, ease: out }, 3.2);
      tl.to("#big", { x: DIR * -316, y: 30, scale: 0.36, opacity: 0, duration: 0.45, ease: "power2.inOut" }, 3.2);
      show("#dash", 3.5, {}, 0.3);
      show("#t1", 3.5, { scale: 1.3 }, 0.35);
      show("#cap2", 3.6, { y: 14 }, 0.3);
      tl.fromTo("#t2", { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(2.2)" }, 4.4);
      tl.fromTo("#t3", { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(2.2)" }, 5.2);
      tl.fromTo("#q .w", { opacity: 0, y: 0 }, { opacity: 1, duration: 0.05, stagger: 0.16 }, 6.2);
      for (let t = 6.2; t < 8.6; t += 0.5) { tl.set("#caret", { opacity: 1 }, t); tl.set("#caret", { opacity: 0 }, t + 0.3); }
      hide(["#q", "#cap2"], 8.72);
      // 3 - Khalid's question
      tl.to("#dash", { scale: 0.78, y: -170, duration: 0.5, ease: "power2.inOut" }, 9.0);
      show("#kchip", 9.2, { y: 16 }, 0.3);
      show("#bub", 9.6, { scale: 0.3 }, 0.4);
      show("#b1", 10.0, { y: 16 }, 0.35);
      show("#b2", 11.2, { y: 16 }, 0.35);
      hide("#kchip", 13.72);
      tl.to("#bub", { scale: 0.2, y: -90, opacity: 0, duration: 0.25, ease: out }, 13.72);
      // 4 - no tile answers it: the scan line drains the green, tile by tile in reading order
      show("#strip4", 14.05, { y: 20 }, 0.3);
      tl.fromTo("#scan", { opacity: 0, x: ${rtl ? 758 : 0} }, { opacity: 1, duration: 0.1 }, 14.2);
      tl.fromTo("#scan", { x: ${rtl ? 758 : 0} }, { x: ${rtl ? 0 : 758}, duration: 1.2, ease: "none", immediateRender: false }, 14.2);
      tl.to("#scan", { opacity: 0, duration: 0.15 }, 15.4);
      [14.4, 14.8, 15.2].forEach((t, i) => {
        tl.to("#t" + (i + 1), { borderColor: EDGE, backgroundColor: "rgba(138,144,155,0.08)", duration: 0.25 }, t);
        tl.to("#t" + (i + 1) + " .tn", { color: GREY, duration: 0.25 }, t);
        tl.to("#t" + (i + 1) + " .tl", { color: GREY, duration: 0.25 }, t);
        tl.fromTo("#qb" + (i + 1), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, t + 0.1);
      });
      show("#h4", 14.25, { scale: 1.12 }, 0.35);
      show("#sub4", 15.0, { y: 16 }, 0.35);
      hide(["#h4", "#sub4", "#strip4", "#dash"], 17.52);
      // 5 - six clicks on "Regenerate": the same tile counts +1 ... +6, the memo stays a draft
      show("#ct", 17.9, { scale: 0.4 }, 0.4);
      show("#illus", 18.4, { y: 10 }, 0.3);
      show("#person", 18.4, { y: 16 }, 0.3);
      show("#memo", 18.5, { y: 24 }, 0.35);
      show("#path", 18.7, {}, 0.3);
      show("#slot", 18.7, { x: DIR * 30 }, 0.35);
      show("#btn", 18.8, { y: 24 }, 0.35);
      tl.fromTo(".pip", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.2, ease: inn, stagger: 0.04 }, 18.95);
      show("#cursor", 19.1, { x: DIR * 120, y: 90 }, 0.4);
      CLICKS.forEach((t, i) => {
        tl.to("#cursor", { y: 7, duration: 0.07, yoyo: true, repeat: 1, ease: "sine.inOut" }, t - 0.06);
        tl.to("#btn", { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
        tl.fromTo("#ripple", { opacity: 0.9, scale: 0.3 }, { opacity: 0, scale: 2.4, duration: 0.45, ease: "power2.out", immediateRender: false }, t);
        tl.to("#memo .bar", { opacity: 0.25, duration: 0.08 }, t + 0.04);
        BARS[i + 1].forEach((w, j) => tl.to("#bar" + j, { width: w + "%", opacity: 1, duration: 0.25, ease: inn }, t + 0.13 + j * 0.03));
        tl.to("#pip" + i, { backgroundColor: WARN, borderColor: WARN, duration: 0.1 }, t + 0.1);
        if (i) tl.set("#cn" + i, { opacity: 0 }, t + 0.1);
        tl.set("#cn" + (i + 1), { opacity: 1 }, t + 0.1);
        tl.fromTo("#cn" + (i + 1), { scale: 1.25 }, { scale: 1, duration: 0.25, ease: "back.out(2)", immediateRender: false }, t + 0.1);
      });
      tl.fromTo("#pill", { scale: 1 }, { scale: 1.14, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 23.4);
      hide(["#cursor", "#btn", "#slot", "#path", "#person", "#illus"], 24.75);
      // 6 - the sting: 1 person, 1 memo, 6 clicks = 6 "successes"
      tl.to("#memo", { x: DIR * 198, y: 226, scale: 0.86, opacity: 0.5, duration: 0.5, ease: "power2.inOut" }, 25.0);
      tl.fromTo("#brk", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 25.3);
      show("#e1", 25.3, { y: 20 }, 0.3);
      show("#e2", 25.6, { y: 20 }, 0.3);
      tl.to("#pips", { x: DIR * 510, y: -554, duration: 0.5, ease: "power2.inOut" }, 25.65);
      show("#e3", 25.9, { y: 20 }, 0.3);
      show("#eqSign", 26.2, { scale: 0.5 }, 0.25);
      show("#eqChip", 26.5, { scale: 0.7 }, 0.3);
      tl.to("#eqChip", { color: WARN, borderColor: WARN, duration: 0.25 }, 26.9);
      tl.fromTo(".qt", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 26.9);
      tl.to(["#eqrow", "#eqres"], { scale: 0.6, opacity: 0, duration: 0.25, ease: out }, 28.73);
      tl.to("#pips", { y: -174, opacity: 0, duration: 0.25, ease: out }, 28.73);
      hide(["#memo", "#ct"], 28.73);
      // 7 - the rule: activity, not value
      show("#park", 29.05, { y: -30 }, 0.3);
      show("#gstrip", 29.3, { y: 16 }, 0.3);
      show("#rule", 29.8, { scale: 0.9 }, 0.45);
      hide("#gstrip", 33.14);
      tl.to("#rule", { scale: 0.3, y: -260, opacity: 0, duration: 0.25, ease: out }, 33.14);
      // 8 - the remedy: the dashboard rebuilt with a value metric on top
      show("#rchip", 33.5, { y: 20 }, 0.3);
      show("#dash2", 33.7, {}, 0.35);
      tl.fromTo("#vt", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.8)" }, 34.2);
      show("#v0", 34.4, { y: 12 }, 0.3);
      show("#v1", 34.7, { y: 16 }, 0.35);
      show("#v2", 35.2, { y: 16 }, 0.35);
      show("#v3", 35.7, { y: 16 }, 0.35);
      tl.fromTo("#vbar", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 36.0);
      tl.fromTo("#diagLab", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 36.2);
      show("#dc1", 36.2, { y: -24 }, 0.3);
      show("#k190", 36.4, { y: -24 }, 0.35);
      show("#dc2", 36.6, { y: -24 }, 0.3);
      tl.fromTo("#tree", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: inn }, 37.1);
      // 9 - the final frame: built by 41.4 s, then still (only the rail moves)
      hide(["#rchip", "#park"], 39.74);
      tl.to("#dash2", { scale: 0.7, opacity: 0, duration: 0.25, ease: out }, 39.74);
      ["#f1", "#f2", "#f3", "#f4"].forEach((s, i) => show(s, 40.28 + i * 0.28, { y: 20 }, 0.28));

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = Object.fromEntries(Object.entries(v[lang]).map(([k, s]) => [k, plain(s)])), n = v.numbers;
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (x, w = 2) => String(x).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const rate = `${n.rating} ${c.of}`;
  const eq = `${c.e1} · ${c.e2} · ${c.e3} = 6 ${c.eqOpen}${c.eqWord}${c.eqClose}`;
  const extra = {
    h5: (t) => `${t}\n${c.person} · ${c.memo} · ${c.btn} × 6\n${c.ctLabel}: +6 · ${c.memo}: ${c.status} · ${c.slot}: ${c.slotSub}`,
    h6: (t) => `${t}\n${eq}`,
    h7: (t) => `${t}\n${c.ruleLabel}: ${c.rule}`,
    h8: (t) => `${t}\n${c.v0} ${c.v1} ${c.v2} ${c.v3}\n${c.diag}: ${c.d1} · ${c.d2} | ${n.active} ${c.k190}`,
  };
  const cues = [
    [0.1, 3.1, `${n.drafts} ${c.l1}\n${c.hook}`],
    [3.3, 8.9, `${c.cap}\n${n.drafts} ${c.l1} · ${n.active} ${c.l2} · ${rate} ${c.l3}\n${c.q}`],
    [9.1, 13.9, `${c.chip}\n${c.b1}\n${c.b2}`],
    [14.1, 17.7, `${c.h4}\n${c.sub4}`],
  ];
  for (const [k, a, b] of HEADS) {
    if (k === "h9") {
      cues.push([a + 0.05, 44.2, `${c[k]}\n${c.activity}: ${c.fA1} · ${c.fA2} · ${c.fA3}\n${c.fB}`]);
      cues.push([44.3, D - 0.2, `${c.remedy}\n${c.askLead} ${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k](c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, and every Latin or numeric run sits in a
  // left-to-right isolate (U+2066 ... U+2069), so numbers read as written.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l.replace(LTR, "⁦$&⁩") : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the green 11,400 tile with the red line under it.
export const coverAt = 2.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3.2, 9, 14, 17.8, 25.0, 29.0, 33.4, 40.0, 44.2, 48.4];
