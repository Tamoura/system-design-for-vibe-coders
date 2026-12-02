// Lesson video: Software Testing 5.3, "Every test passed. The account was debited twice."
// Copy lives in videos/lessons/testing-5.3.json.
import { W, H, esc, rgb } from "./kit.mjs";

const D = 49.8;
// Headline beats: [key, start, end]. Beat 1 has no headline (the two hook lines take the slot);
// "rule" is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 4.4, 8.8], ["h3", 8.8, 13.4], ["h4", 13.4, 17], ["h5", 17, 21], ["h6", 21, 25],
  ["h7", 25, 31.6], ["h8", 31.6, 37], ["h9", 37, 41], ["rule", 41.1, null],
];
const TICK = "✓";

// Arabic: every Latin or numeric run is one left-to-right isolate; punctuation stays outside.
const LTR = /[A-Za-z0-9](?:[A-Za-z0-9,.%×÷= \/_-]*[A-Za-z0-9%×])?/g;
const ltrIso = (s) => {
  let out = "", i = 0;
  for (const m of String(s).matchAll(LTR)) { out += esc(s.slice(i, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`; i = m.index + m[0].length; }
  return out + esc(s.slice(i));
};
// Words for the reveal. A parenthesised gloss, "(exploratory testing)", stays one word so its
// Latin words keep their order inside a right-to-left line.
const tokens = (s) => {
  const out = []; let buf = null;
  for (const t of String(s).split(" ").filter(Boolean)) {
    if (buf !== null) { buf += " " + t; if (t.includes(")")) { out.push(buf); buf = null; } }
    else if (t.startsWith("(") && !t.includes(")")) buf = t;
    else out.push(t);
  }
  if (buf !== null) out.push(buf);
  return out;
};

export function composition(v, lang) {
  const rtl = lang === "ar";
  const c = v[lang];
  const L = rtl ? ltrIso : esc;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const dir = rtl ? -1 : 1;
  const AR = rtl ? "←" : "→";
  // Whole words only (never letters). A figure takes the accent colour; punctuation after it does not.
  const wds = (s, cls = "w") => tokens(s).map((t) => {
    if (!/^\d/.test(t)) return `<span class="${cls}">${L(t)}</span>`;
    const [, body, punct] = t.match(/^(.*?)([.,:;!?،؛؟]*)$/);
    return `<span class="${cls}"><span class="num">${L(body)}</span>${esc(punct)}</span>`;
  }).join(" ");
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${wds(c[k])}</h2>`).join("\n        ");
  const tiles = (n, cls, q = false) => Array.from({ length: n }, () => `<i class="tile ${cls}"><b class="tk" data-layout-allow-occlusion data-layout-allow-overlap>${TICK}</b>${q ? `<b class="qm" data-layout-allow-occlusion data-layout-allow-overlap>?</b>` : ""}</i>`).join("");
  const lane = (n) => `<div class="fgrid lane" id="ln${n}">
            <div class="tapc" id="tp${n}">${n}</div><i class="arr" id="a${n}1"></i>
            <div class="key k${n}" id="k${n}"><i class="kr"></i><i class="ks"></i></div><i class="arr" id="a${n}2"></i>
            <div class="trow" id="x${n}"><b>${n}</b><i class="bar"></i><i class="dot"></i></div>
          </div>`;
  const [pic1, pic2] = c.picLine.split(" · ");
  const badge = L(c.badge);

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
      .w { display: inline-block; opacity: 0; white-space: nowrap; }
      .num { color: var(--c); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      #rule { text-align: center; }
      .abs { position: absolute; opacity: 0; }
      i, b { font-style: normal; }
      .tk { font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: block; }
      .g { color: var(--good); }
      /* 1 - the hook: two lines where the headline will be */
      #hook1 { left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 58 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; opacity: 1; }
      #hook2 { left: 72px; right: 72px; top: ${rtl ? 276 : 274}px; font-size: ${rtl ? 70 : 78}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; color: var(--bad); text-wrap: balance; opacity: 1; }
      /* the walls of green ticks: clipped at the top and bottom, so no count can be read */
      .wall { overflow: hidden; -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 64px, #000 calc(100% - 64px), transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 64px, #000 calc(100% - 64px), transparent 100%); }
      .wgrid { display: grid; }
      .tile { position: relative; display: flex; align-items: center; justify-content: center; border-radius: 14px; background: rgba(108,196,160,0.13); border: 2px solid rgba(108,196,160,0.5); }
      #wallA { position: absolute; ${S}: 72px; top: 500px; width: 420px; height: 700px; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #wallA .wgrid { grid-template-columns: repeat(3, 124px); gap: 24px; margin-top: -40px; }
      #wallA .tile { height: 84px; } #wallA .tk { font-size: 48px; line-height: 1; }
      #capA { ${S}: 72px; top: 430px; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 800; color: var(--good); white-space: nowrap; }
      /* the Send button, its two taps and the two transfers */
      .sendbtn { background: var(--c); color: #131519; display: flex; align-items: center; justify-content: center; font-weight: 800; white-space: nowrap; }
      #send { position: absolute; ${E}: 106px; top: 580px; width: 380px; height: 140px; border-radius: 36px; font-size: ${rtl ? 62 : 64}px; }
      .ring { position: absolute; ${E}: 226px; top: 580px; width: 140px; height: 140px; border-radius: 50%; border: 7px solid var(--ink); opacity: 0; }
      #nada { position: absolute; ${E}: 106px; width: 380px; top: 740px; text-align: center; font-size: ${rtl ? 36 : 34}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .tr0 { ${E}: 106px; width: 380px; height: 110px; border-radius: 18px; border: 4px solid var(--line); background: var(--panel); display: flex; align-items: center; gap: 22px; padding: 0 28px; }
      #tr1 { top: 850px; } #tr2 { top: 990px; }
      .dot { width: 30px; height: 30px; border-radius: 50%; background: var(--grey); display: block; flex: none; }
      .bar { height: 22px; border-radius: 11px; background: #4a505b; display: block; flex: 1; }
      .bwrap { display: flex; justify-content: center; opacity: 1; }
      #bw1 { ${E}: 72px; width: 448px; top: 932px; }
      #bw2 { ${E}: 72px; top: 814px; }
      .badge { padding: 14px 26px 16px; border-radius: 16px; border: 5px solid var(--bad); background: #24161a; color: var(--bad); font-size: ${rtl ? 42 : 40}px; line-height: 1.2; font-weight: 800; white-space: nowrap; opacity: 0; }
      /* 3-4 - the proof: tap, new key, transfer, twice */
      #strip { ${S}: 24px; top: 430px; width: 26px; height: 782px; border-radius: 6px; background: repeating-linear-gradient(to bottom, var(--good) 0 26px, transparent 26px 34px); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #flow { position: absolute; left: 72px; right: 72px; top: 430px; height: 700px; transform-origin: ${rtl ? "0" : "100%"} 100%; }
      .fgrid { display: grid; grid-template-columns: 243px 110px 230px 110px 243px; align-items: center; justify-items: center; }
      #fh { font-size: ${rtl ? 38 : 38}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #fh > * { opacity: 0; }
      .arr.hd { width: 46px; height: 6px; background: var(--muted); } .arr.hd::after { top: -8px; inset-inline-end: -14px; border-block-width: 11px; border-inline-start: 16px solid var(--muted); }
      #keySub { position: absolute; left: 0; right: 0; top: 58px; text-align: center; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; opacity: 0; }
      .lane { position: absolute; left: 0; right: 0; height: 160px; }
      #ln1 { top: 170px; } #ln2 { top: 530px; }
      .lane > * { opacity: 0; }
      .tapc { width: 160px; height: 160px; border-radius: 50%; border: 7px solid var(--ink); background: rgba(236,233,227,0.08); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 92px; line-height: 1; font-weight: 800; }
      .arr { position: relative; display: block; width: 78px; height: 8px; margin-inline-end: 16px; border-radius: 4px; background: var(--ink); transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .arr::after { content: ""; position: absolute; inset-inline-end: -18px; top: -11px; border-block: 15px solid transparent; border-inline-start: 22px solid var(--ink); }
      .key { display: flex; align-items: center; color: var(--c); }
      .key.k2 { color: var(--warn); }
      .kr { width: 84px; height: 84px; border-radius: 50%; border: 18px solid currentColor; display: block; flex: none; }
      .ks { position: relative; width: 104px; height: 18px; background: currentColor; display: block; border-start-end-radius: 6px; border-end-end-radius: 6px; }
      .ks::before, .ks::after { content: ""; position: absolute; top: 17px; width: 16px; background: currentColor; border-radius: 0 0 4px 4px; }
      .ks::before { inset-inline-end: 8px; height: 26px; } .ks::after { inset-inline-end: 38px; height: 18px; }
      .trow { width: 243px; height: 120px; border-radius: 18px; border: 4px solid var(--line); background: var(--panel); display: flex; align-items: center; gap: 18px; padding: 0 24px; }
      .trow b { font-family: "Inter", sans-serif; font-size: 64px; line-height: 1; font-weight: 800; }
      #sendB { ${S}: 83px; top: 814px; width: 220px; height: 92px; border-radius: 26px; font-size: ${rtl ? 44 : 46}px; }
      /* 5-6, 9 - the same wall, relabelled; the row nobody asked */
      .cap { ${S}: 72px; top: 394px; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 800; color: var(--good); white-space: nowrap; }
      #strike { position: absolute; left: -8px; right: -8px; top: 52%; height: 5px; border-radius: 3px; background: var(--ink); display: block; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      #wallB { left: 72px; right: 72px; top: 470px; height: 600px; transform-origin: ${rtl ? "100%" : "0"} 0; }
      #wallB .wgrid { grid-template-columns: repeat(4, 1fr); gap: 22px; margin-top: -44px; }
      #wallB .tile { height: 84px; } #wallB .tk { font-size: 48px; line-height: 1; }
      .qm { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 44px; font-weight: 800; color: var(--ink); opacity: 0; }
      #qrow { left: 72px; right: 72px; top: 975px; height: 105px; border-radius: 16px; border: 4px dashed var(--warn); background: #1d1b16; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; }
      #qrow .qtext { font-size: ${rtl ? 46 : 46}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .qw { display: inline-block; opacity: 0; }
      .qend { display: flex; align-items: center; gap: 18px; }
      #noScript { padding: 6px 18px 8px; border-radius: 999px; border: 3px solid var(--warn); background: rgba(242,184,75,0.14); color: var(--warn); font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 800; white-space: nowrap; opacity: 0; }
      #qbox { width: 62px; height: 62px; border-radius: 12px; border: 4px dashed var(--warn); display: flex; align-items: center; justify-content: center; flex: none; }
      .shield { width: 34px; height: 42px; background: var(--c); display: block; clip-path: polygon(50% 0, 100% 16%, 100% 56%, 50% 100%, 0 56%, 0 16%); }
      #shield { opacity: 0; }
      #thumb { ${E}: 72px; top: 1135px; width: 180px; height: 90px; border-radius: 14px; border: 2px solid var(--line); background: var(--panel); display: flex; flex-direction: column; justify-content: center; gap: 10px; padding: 0 16px; }
      #thumb i { height: 24px; border-radius: 7px; border: 3px solid var(--bad); background: rgba(255,107,94,0.12); display: block; }
      #thumbLine { ${E}: 160px; top: 1082px; width: 4px; height: 52px; border-radius: 2px; background: var(--bad); transform-origin: 50% 0; }
      /* 7 - the charter card */
      #card { left: 72px; right: 72px; top: ${rtl ? 770 : 720}px; height: ${rtl ? 390 : 440}px; padding: 44px 48px; border-radius: 10px; background: #efe9da; color: #1d2026; box-shadow: 0 18px 50px rgba(0,0,0,0.5); display: flex; flex-direction: column; justify-content: flex-end; transform-origin: ${rtl ? "100%" : "0"} 0; }
      #card p { font-size: ${rtl ? 54 : 53}px; line-height: ${rtl ? 1.6 : 1.56}; font-weight: 600; letter-spacing: ${rtl ? 0 : "-0.015em"}; }
      .cs { opacity: 0; }
      .cu { background-image: linear-gradient(#1d2026, #1d2026); background-repeat: no-repeat; background-position: ${rtl ? "100%" : "0"} 92%; background-size: 0% 5px; }
      #cu5 { color: #8a4b00; font-weight: 800; background-image: linear-gradient(#e09a1f, #e09a1f); }
      #conn { ${E}: 28px; top: 642px; width: 44px; height: 432px; border: 5px solid var(--warn); border-inline-start: none; border-start-end-radius: 22px; border-end-end-radius: 22px; }
      /* 8 - the time box, to scale */
      #cardThumb { ${S}: 72px; top: 456px; width: 132px; height: 88px; border-radius: 8px; background: #efe9da; display: flex; flex-direction: column; justify-content: center; gap: 11px; padding: 0 18px; }
      #cardThumb i { height: 7px; border-radius: 4px; background: #5a5f69; display: block; } #cardThumb i:last-child { width: 62%; background: #e09a1f; }
      #tbar { left: 72px; right: 72px; top: 620px; height: 120px; border-radius: 16px; background: var(--line); display: flex; overflow: hidden; }
      .seg { height: 100%; display: block; transform-origin: ${rtl ? "100%" : "0"} 50%; box-shadow: inset 0 0 0 2px #131519; }
      .s1 { flex: 10; background: var(--grey); } .s2 { flex: 60; background: var(--c); } .s3 { flex: 20; background: var(--bad); }
      .lb { top: 756px; font-size: ${rtl ? 36 : 35}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #lbSetup { ${S}: 72px; color: #b9bec7; } #lbBug { ${E}: 72px; color: var(--bad); }
      #lbTest { ${S}: 176px; width: 624px; top: 620px; height: 120px; display: flex; align-items: center; justify-content: center; font-size: ${rtl ? 46 : 46}px; font-weight: 800; color: #131519; white-space: nowrap; }
      #eq { left: 40px; right: 40px; top: 872px; text-align: center; font-family: "Inter", sans-serif; font-size: 94px; line-height: 1.2; font-weight: 800; word-spacing: -0.08em; white-space: nowrap; direction: ltr; }
      #notes { left: 72px; right: 72px; top: 1066px; display: flex; justify-content: center; }
      #notes > span { display: flex; align-items: center; gap: 18px; padding: 14px 30px 16px; border-radius: 18px; border: 3px solid #5a606b; background: var(--panel); font-size: ${rtl ? 42 : 42}px; line-height: 1.3; font-weight: 800; }
      .page { width: 44px; height: 54px; border-radius: 6px; background: #efe9da; display: flex; flex-direction: column; justify-content: center; gap: 7px; padding: 0 8px; flex: none; }
      .page i { height: 5px; border-radius: 3px; background: #5a5f69; display: block; } .page i:last-child { width: 60%; }
      /* 9 - the debrief and the regression test */
      #debrief { ${S}: 72px; top: 866px; padding: 6px 22px 8px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.1); font-size: ${rtl ? 36 : 36}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #loop { ${E}: 252px; top: 1062px; width: 70px; height: 120px; border-bottom: 5px solid var(--bad); border-inline-start: 5px solid var(--bad); border-end-start-radius: 54px; }
      #loop::after { content: ""; position: absolute; inset-inline-start: -15px; top: -16px; border-inline: 13px solid transparent; border-bottom: 20px solid var(--bad); }
      /* 10 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 356 : 350}px; display: flex; flex-direction: column; align-items: stretch; gap: ${rtl ? 16 : 20}px; }
      #final > * { opacity: 0; }
      .pic { display: flex; gap: 18px; align-items: stretch; }
      .pwall { flex: none; width: 310px; padding: 14px 16px 10px; border-radius: 20px; background: #15171c; border: 3px solid var(--line); display: flex; flex-direction: column; gap: 8px; }
      .mw { height: 152px; -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 26px, #000 calc(100% - 22px), transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 26px, #000 calc(100% - 22px), transparent 100%); overflow: hidden; }
      .mw .wgrid { grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: -24px; }
      .mw .tile { height: 44px; border-radius: 9px; } .mw .tk { font-size: 30px; line-height: 1; }
      .pcap { font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; text-align: center; }
      .ptaps { flex: 1; padding: 14px 18px 10px; border-radius: 20px; background: #1c1517; border: 3px solid var(--bad); display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 8px; }
      .pg { display: flex; align-items: center; gap: 12px; }
      .msend { width: 138px; height: 72px; border-radius: 20px; font-size: ${rtl ? 34 : 34}px; }
      .mring { width: 62px; height: 62px; border-radius: 50%; border: 4px solid var(--ink); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 34px; line-height: 1; font-weight: 800; flex: none; }
      .arr.sm { width: 44px; height: 6px; margin-inline-end: 16px; flex: none; }
      .arr.sm::after { top: -9px; inset-inline-end: -14px; border-block-width: 12px; border-inline-start-width: 17px; }
      .arr.xs { display: inline-block; vertical-align: middle; width: 34px; height: 5px; margin-inline: 6px 20px; } .arr.xs::after { top: -8px; inset-inline-end: -13px; border-block-width: 10px; border-inline-start-width: 15px; }
      .arr.ac { background: var(--c); margin-inline-start: 4px; } .arr.ac::after { border-inline-start-color: var(--c); }
      .mrows { display: flex; flex-direction: column; gap: 10px; width: 150px; }
      .mrows i { height: 36px; border-radius: 9px; border: 3px solid var(--bad); background: rgba(255,107,94,0.1); display: block; }
      .pl1 { font-size: ${rtl ? 32 : 31}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .pl2 { font-size: ${rtl ? 32 : 31}px; line-height: 1.25; font-weight: 800; color: var(--bad); white-space: nowrap; }
      .nums { display: flex; flex-direction: column; gap: 8px; }
      .ntitle { font-size: ${rtl ? 33 : 32}px; line-height: 1.3; font-weight: 800; }
      .nrow { display: flex; align-items: flex-start; gap: 16px; }
      .nbarw { flex: 1; display: flex; flex-direction: column; gap: 4px; }
      .nbar { height: 50px; border-radius: 10px; overflow: hidden; display: flex; transform-origin: ${rtl ? "100%" : "0"} 50%; }
      .nbar i { height: 100%; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 0 0 2px #131519; font-size: ${rtl ? 31 : 30}px; font-weight: 800; color: #131519; white-space: nowrap; }
      .nlabs { display: flex; justify-content: space-between; font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 800; white-space: nowrap; color: #b9bec7; }
      .nlabs .bd { color: var(--bad); }
      .nchip { flex: none; height: 50px; display: flex; align-items: center; padding: 0 18px 2px; border-radius: 999px; border: 3px dashed #7b818c; font-size: ${rtl ? 31 : 30}px; font-weight: 800; white-space: nowrap; }
      .rem { padding: ${rtl ? "10px 22px 14px" : "12px 22px 16px"}; border-radius: 20px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.06); display: flex; flex-direction: column; gap: ${rtl ? 8 : 10}px; }
      .rem .lead { font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 800; color: var(--c); }
      .rchips { display: flex; align-items: center; gap: 10px; }
      .rchips span { padding: 5px 18px 7px; border-radius: 999px; border: 2px solid #6b717c; color: var(--ink); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .rchips span.last { border: 3px solid var(--c); font-weight: 800; }
      .rchips b { font-family: "Inter", sans-serif; font-size: 34px; font-weight: 800; color: var(--c); }
      .rchips em { font-style: normal; margin-inline-start: auto; font-size: ${rtl ? 35 : 34}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      .ask { text-align: center; padding: ${rtl ? "8px 20px 12px" : "14px 20px 16px"}; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 42 : 42}px; line-height: ${rtl ? 1.4 : 1.2}; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 8px; }
      .chip { padding: 8px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; line-height: 1.2; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 10px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: ${rtl ? 30 : 30}px; line-height: 1.3; text-align: center; color: var(--muted); }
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

        <div class="abs" id="hook1">${esc(c.hook1)}</div>
        <div class="abs" id="hook2">${wds(c.hook2, "w hw")}</div>

        <div class="abs cap" id="capA" style="top:430px">${esc(c.capOld)}</div>
        <div class="wall" id="wallA"><div class="wgrid" data-layout-allow-overflow>${tiles(24, "ta")}</div></div>
        <div class="sendbtn" id="send">${esc(c.send)}</div>
        <div class="ring" id="rg1"></div><div class="ring" id="rg2"></div>
        <div id="nada">${esc(c.nada)}</div>
        <div class="abs tr0" id="tr1"><i class="dot"></i><i class="bar"></i></div>
        <div class="abs tr0" id="tr2"><i class="dot"></i><i class="bar"></i></div>
        <div class="abs bwrap" id="bw1"><div class="badge" id="badge1">${badge}</div></div>

        <div class="abs" id="strip"></div>
        <div id="flow">
          <div class="fgrid" id="fh"><span id="fh1">${esc(c.colTap)}</span><i class="arr hd" id="fh2"></i><span id="fh3">${esc(c.colKey)}</span><i class="arr hd" id="fh4"></i><span id="fh5">${esc(c.colTransfer)}</span></div>
          <div id="keySub">${L(c.keySub)}</div>
          ${lane(1)}
          ${lane(2)}
        </div>
        <div class="abs sendbtn" id="sendB">${esc(c.send)}</div>
        <div class="abs bwrap" id="bw2"><div class="badge" id="badge2">${badge}</div></div>

        <div class="abs cap" id="capOld"><span>${esc(c.capOld)}</span><i id="strike"></i></div>
        <div class="abs cap" id="capNew">${esc(c.capNew)}</div>
        <div class="abs wall" id="wallB"><div class="wgrid" data-layout-allow-overflow>${tiles(28, "tb", true)}</div></div>
        <div class="abs" id="qrow"><span class="qtext">${c.question.split(" ").map((t) => `<span class="qw">${esc(t)}</span>`).join(" ")}</span><span class="qend"><span id="noScript">${esc(c.noScript)}</span><span id="qbox"><i class="shield" id="shield"></i></span></span></div>
        <div class="abs" id="thumb"><i></i><i></i></div>
        <div class="abs" id="thumbLine"></div>
        <div class="abs" id="loop"></div>
        <div class="abs" id="debrief">${L(c.debrief)}</div>

        <div class="abs" id="card"><p><span class="cs" id="cs0">${esc(c.ch0)}</span> <span class="cs cu" id="cu1">${esc(c.ch1)}</span> <span class="cs" id="cs2">${esc(c.ch2)}</span> <span class="cs cu" id="cu3">${esc(c.ch3)}</span> <span class="cs" id="cs4">${esc(c.ch4)}</span> <span class="cs cu" id="cu5">${esc(c.ch5)}</span></p></div>
        <div class="abs" id="conn"></div>

        <div class="abs" id="cardThumb"><i></i><i></i><i></i></div>
        <div class="abs" id="tbar" style="opacity:1;visibility:hidden"><i class="seg s1" id="sg1"></i><i class="seg s2" id="sg2"></i><i class="seg s3" id="sg3"></i></div>
        <div class="abs lb" id="lbSetup">${L(c.segSetup)}</div>
        <div class="abs" id="lbTest"><span>${L(c.segTest)}</span></div>
        <div class="abs lb" id="lbBug">${L(c.segBug)}</div>
        <div class="abs" id="eq" dir="ltr">${esc(v.equation).replace(/90$/, `<span class="num">90</span>`)}</div>
        <div class="abs" id="notes"><span><span class="page"><i></i><i></i><i></i></span>${esc(c.notes)}</span></div>

        <div id="final">
          <div class="pic" id="f1">
            <div class="pwall">
              <div class="mw"><div class="wgrid" data-layout-allow-overflow>${tiles(12, "tm")}</div></div>
              <div class="pcap g">${esc(c.suite)}</div>
            </div>
            <div class="ptaps">
              <div class="pg"><span class="sendbtn msend">${esc(c.send)}</span><span class="mring">1</span><span class="mring">2</span><i class="arr sm"></i><span class="mrows"><i></i><i></i></span></div>
              <div class="pl1">${pic1.split(/\s*[→←]\s*/).map(L).join(` <i class="arr xs"></i> `)}</div>
              <div class="pl2">${L(pic2)}</div>
            </div>
          </div>
          <div class="nums" id="f2">
            <div class="ntitle">${L(c.sessTitle)}</div>
            <div class="nrow">
              <div class="nbarw">
                <div class="nbar" id="nbar"><i class="s1"></i><i class="s2"><span>${L(c.segTest)}</span></i><i class="s3"></i></div>
                <div class="nlabs"><span>${L(c.segSetup)}</span><span class="bd">${L(c.segBug)}</span></div>
              </div>
              <span class="nchip"><span>${L(c.plusDebrief)}</span></span>
            </div>
          </div>
          <div class="rem" id="f3">
            <div class="lead">${esc(c.remedy)}</div>
            <div class="rchips"><span>${esc(c.r1)}</span><span>${esc(c.r2)}</span><span>${esc(c.r3)}</span><span>${esc(c.r4)}</span></div>
            <div class="rchips"><i class="arr sm ac"></i><span class="last">${esc(c.r5)}</span><em>${esc(c.both)}</em></div>
          </div>
          <div class="ask" id="f4">${esc(c.ask)}</div>
          <div class="meta" id="f5">
            <span class="chip">${L(c.course)}</span>
            <span class="url">${esc(v.url)}</span>
            <span class="draft">${esc(c.draft)}</span>
          </div>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, HEADS = ${JSON.stringify(HEADS)};
      const C = "${v.color}", BAD = "#ff6b5e", DIR = ${dir};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const ripple = (sel, t) => tl.fromTo(sel, { opacity: 0.95, scale: 0.35 }, { opacity: 0, scale: 2.3, duration: 0.55, ease: "power2.out", immediateRender: false }, t);
      const pop = (sel, t, s = 1.08) => tl.fromTo(sel, { scale: 1 }, { scale: s, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, t);
      const stamp = (sel, t) => tl.fromTo(sel, { opacity: 0, scale: 1.3, rotation: -12 }, { opacity: 1, scale: 1, rotation: -5, duration: 0.35, ease: "back.out(2)" }, t);
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: D, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: D, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      // 1 - the wall, the Send button and hook line 1 are there from the first frame
      ripple("#rg1", 0.6); pop("#send", 0.6, 0.95);
      ripple("#rg2", 0.9); pop("#send", 0.9, 0.95);
      tl.fromTo("#tr1", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, 1.1);
      tl.fromTo("#tr2", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, 1.4);
      tl.fromTo(".hw", { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.16, ease: "power2.out", stagger: 0.03 }, 1.8);
      tl.fromTo("#hook2", { x: 0 }, { x: 9, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 2.0);
      // 2 - two days before release: red rows beside green ticks
      hide(["#hook1", "#hook2"], 4.1, 0.25);
      show("#capA", 5.4, { y: 14 }, 0.3);
      tl.fromTo("#wallA .ta", { scale: 1, backgroundColor: "rgba(108,196,160,0.13)" }, { scale: 1.1, backgroundColor: "rgba(108,196,160,0.45)", duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", stagger: 0.02, immediateRender: false }, 5.5);
      tl.to(["#tr1", "#tr2"], { borderColor: BAD, backgroundColor: "#24161a", duration: 0.25 }, 6.4);
      stamp("#badge1", 6.5);
      // 3 - the proof, part 1: each tap, its own new key, its own transfer
      hide(["#capA", "#send", "#nada", "#tr1", "#tr2", "#badge1"], 8.5, 0.22);
      tl.to("#wallA", { x: ${-dir * 40}, scaleX: 0.08, opacity: 0, duration: 0.4, ease: "power2.inOut" }, 8.8);
      show("#strip", 9.0, { scaleX: 3 }, 0.3);
      tl.fromTo(["#fh1", "#fh2", "#fh3", "#fh4", "#fh5"], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.1 }, 9.2);
      const drawLane = (n, t) => {
        tl.fromTo("#tp" + n, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, t);
        tl.fromTo("#a" + n + "1", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: inn }, t + 0.2);
        tl.fromTo("#k" + n, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, t + 0.4);
        tl.fromTo("#a" + n + "2", { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25, ease: inn }, t + 0.65);
        tl.fromTo("#x" + n, { opacity: 0, x: ${-dir * 30} }, { opacity: 1, x: 0, duration: 0.3, ease: inn }, t + 0.85);
      };
      drawLane(1, 9.8);
      drawLane(2, 11.0);
      tl.fromTo(["#k1", "#k2"], { scale: 1 }, { scale: 1.22, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 12.0);
      tl.fromTo("#keySub", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 12.1);
      // 4 - the proof, part 2: the button never greys out
      tl.fromTo("#sendB", { opacity: 0, scale: 0.7, boxShadow: "0 0 0 0px rgba(${rgb(v.color)}, 0)" }, { opacity: 1, scale: 1, boxShadow: "0 0 26px 6px rgba(${rgb(v.color)}, 0.55)", duration: 0.35, ease: "back.out(2)" }, 13.5);
      pop("#tp1", 13.9, 1.2); pop("#sendB", 14.02, 1.12);
      pop("#tp2", 14.2, 1.2); pop("#sendB", 14.32, 1.12);
      tl.to(["#x1", "#x2"], { borderColor: BAD, backgroundColor: "#24161a", duration: 0.25 }, 15.0);
      stamp("#badge2", 15.1);
      tl.fromTo("#strip", { scaleX: 1 }, { scaleX: 1.7, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 15.4);
      // 5 - the sting: the same wall, relabelled
      hide(["#badge2", "#sendB", "#fh", "#keySub"], 16.45, 0.2);
      tl.to("#flow", { scale: 0.18, y: 140, opacity: 0, duration: 0.35, ease: "power2.in" }, 16.6);
      hide("#strip", 16.75, 0.2);
      show("#thumb", 17.3, { scale: 0.6 }, 0.3);
      tl.fromTo("#wallB", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.45, ease: inn }, 17.15);
      show("#capOld", 17.3, { y: 14 }, 0.3);
      tl.fromTo("#strike", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "power2.out" }, 18.0);
      tl.to("#capOld", { opacity: 0, y: -24, duration: 0.22, ease: out }, 18.3);
      tl.fromTo("#capNew", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 18.52);
      tl.to("#wallB .tk", { opacity: 0, duration: 0.01, stagger: 0.045 }, 18.9);
      tl.to("#wallB .qm", { opacity: 1, duration: 0.01, stagger: 0.045 }, 18.9);
      tl.to("#wallB .qm", { opacity: 0, duration: 0.01, stagger: 0.045 }, 19.25);
      tl.to("#wallB .tk", { opacity: 1, duration: 0.01, stagger: 0.045 }, 19.25);
      // 6 - the question no script asked
      tl.to("#wallB", { height: 488, duration: 0.3, ease: "power2.inOut" }, 21.0);
      show("#qrow", 21.3, { y: 30 }, 0.35);
      tl.fromTo(".qw", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2, ease: inn, stagger: 0.24 }, 21.8);
      tl.fromTo("#noScript", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)" }, 23.2);
      tl.fromTo("#qrow", { scale: 1 }, { scale: 1.025, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 23.5);
      tl.fromTo("#thumbLine", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: inn }, 24.0);
      // 7 - how it was found: the charter asked the unasked question
      hide(["#capNew", "#thumb", "#thumbLine"], 24.72, 0.22);
      tl.to("#wallB", { y: -90, height: 190, duration: 0.5, ease: "power2.inOut" }, 25.0);
      tl.to("#qrow", { y: -385, duration: 0.5, ease: "power2.inOut" }, 25.0);
      tl.fromTo("#card", { opacity: 0, y: 220 }, { opacity: 1, y: 0, duration: 0.5, ease: inn }, 25.3);
      const under = (sel, t) => tl.to(sel, { backgroundSize: "100% 5px", duration: 0.4, ease: "power2.out" }, t);
      tl.to("#cs0", { opacity: 1, duration: 0.25 }, 25.75);
      tl.to("#cu1", { opacity: 1, duration: 0.25 }, 26.2); under("#cu1", 26.4);
      tl.to("#cs2", { opacity: 1, duration: 0.25 }, 27.4);
      tl.to("#cu3", { opacity: 1, duration: 0.25 }, 27.8); under("#cu3", 28.0);
      tl.to("#cs4", { opacity: 1, duration: 0.25 }, 29.0);
      tl.to("#cu5", { opacity: 1, duration: 0.25 }, 29.4); under("#cu5", 29.6);
      tl.fromTo("#conn", { opacity: 1, clipPath: "inset(100% 0 0 0)" }, { opacity: 1, clipPath: "inset(0% 0 0 0)", duration: 0.4, ease: "power1.inOut" }, 30.2);
      tl.fromTo("#qrow", { boxShadow: "0 0 0px 0px rgba(242,184,75,0)" }, { boxShadow: "0 0 34px 8px rgba(242,184,75,0.75)", duration: 0.25, immediateRender: false }, 30.5);
      // 8 - the structure: a 90-minute time box, drawn to scale
      hide(["#wallB", "#qrow", "#conn"], 31.3, 0.25);
      tl.to("#card", { scale: 0.14, y: ${rtl ? -314 : -264}, opacity: 0, duration: 0.35, ease: "power2.in" }, 31.6);
      show("#cardThumb", 31.85, { scale: 0.6 }, 0.3);
      tl.fromTo("#strip", { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, 31.8);
      tl.set("#tbar", { visibility: "visible" }, 32.0);
      tl.fromTo("#tbar", { scaleY: 0.2, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.3, ease: inn }, 32.0);
      tl.fromTo("#sg1", { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power1.out" }, 32.4);
      show("#lbSetup", 32.45, { y: 10 }, 0.3);
      tl.fromTo("#sg2", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power1.inOut" }, 33.0);
      show("#lbTest", 33.3, { y: 10 }, 0.3);
      tl.fromTo("#sg3", { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power1.out" }, 33.5);
      show("#lbBug", 33.6, { y: 10 }, 0.3);
      show("#eq", 34.0, { scale: 0.85 }, 0.35);
      show("#notes", 34.6, { scale: 0.6 }, 0.3);
      // 9 - the loop closes: a debrief, and the find becomes a regression test
      hide(["#tbar", "#lbSetup", "#lbTest", "#lbBug", "#eq", "#notes", "#cardThumb", "#strip"], 36.72, 0.22);
      tl.set("#wallB", { y: 0, height: 380 }, 37.0);
      tl.set("#qrow", { y: -30, boxShadow: "0 0 0px 0px rgba(242,184,75,0)" }, 37.0);
      tl.to("#wallB", { opacity: 1, duration: 0.35, ease: inn }, 37.05);
      tl.to("#qrow", { opacity: 1, duration: 0.35, ease: inn }, 37.15);
      tl.fromTo("#thumb", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: inn, immediateRender: false }, 37.2);
      show("#debrief", 37.6, { y: 14 }, 0.3);
      tl.to("#qrow", { borderStyle: "solid", borderColor: C, backgroundColor: "#1a1d16", duration: 0.25 }, 38.6);
      tl.to("#qbox", { borderStyle: "solid", borderColor: C, duration: 0.25 }, 38.6);
      tl.to("#noScript", { rotationX: 90, opacity: 0, duration: 0.25, ease: out }, 38.6);
      tl.fromTo("#shield", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 38.8);
      tl.fromTo("#qrow", { y: -30 }, { y: -42, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 38.95);
      tl.fromTo("#loop", { opacity: 1, clipPath: "inset(0 ${rtl ? "0 0 100%" : "100% 0 0"})" }, { opacity: 1, clipPath: "inset(-20px -20px -20px -20px)", duration: 0.4, ease: "power1.inOut" }, 39.15);
      // 10 - the final frame: the whole lesson, then still
      hide(["#wallB", "#qrow", "#thumb", "#loop", "#debrief"], 40.72, 0.22);
      show("#f1", 41.5, { y: 24 }, 0.4);
      show("#f2", 41.9, { y: 24 }, 0.4);
      tl.fromTo("#nbar", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, 41.95);
      show("#f3", 42.3, { y: 24 }, 0.4);
      show(["#f4", "#f5"], 42.7, { y: 24 }, 0.4);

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
    h2: (t) => `${t}\n${c.capOld} · ${c.badge}`,
    h3: (t) => `${t}\n${c.colTap} ${arrow} ${c.colKey} ${arrow} ${c.colTransfer}\n${c.keySub}`,
    h4: (t) => `${t}\n${c.badge}`,
    h5: (t) => `${t}\n${c.capNew}`,
    h6: (t) => `${t}\n${c.question} · ${c.noScript}`,
    h7: (t) => `${t}\n${[c.ch0, c.ch1, c.ch2, c.ch3, c.ch4, c.ch5].join(" ")}`,
    h8: (t) => `${t}\n${c.segSetup} · ${c.segTest} · ${c.segBug}\n${v.equation} · ${c.notes}`,
    h9: (t) => `${t}\n${c.debrief}`,
  };
  const cues = [[0.1, 4.3, `${c.hook1}\n${c.hook2}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "rule") {
      cues.push([a + 0.05, 44.9, `${c[k]}\n${c.suite} · ${c.picLine}\n${c.sessTitle}: ${c.segSetup} · ${c.segTest} · ${c.segBug} ${c.plusDebrief}`]);
      cues.push([45.0, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3} · ${c.r4} ${arrow} ${c.r5}. ${c.both}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  // Arabic: a right-to-left mark opens every line that has Arabic in it, so a line starting "Sev1" or "10" still lays out right to left.
  const rlm = (t) => lang === "ar" ? t.split("\n").map((l) => /[؀-ۿ]/.test(l) ? "‏" + l : l).join("\n") : t;
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${rlm(t)}\n`).join("\n");
}

// Cover: the green wall, the Send button with its two transfers, and both hook lines.
export const coverAt = 3.0;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 4.4, 8.8, 13.4, 17, 21, 25, 31.6, 37, 41, 45, 49.8];
