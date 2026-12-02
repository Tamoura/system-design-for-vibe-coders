// Lesson video 2: Software Testing 6.2, "The agent memorised the exam".
// Copy and code lines live in videos/lessons/testing-6.2.json.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 48.6;
// Headline beats: [key, start, end]. h13 is the final frame's rule and stays to the end.
const HEADS = [
  ["h2", 3, 6.8], ["h3", 6.8, 9.8], ["h4", 9.8, 13.6], ["h5", 13.6, 16.4], ["h6", 16.4, 19.4], ["h7", 19.4, 21.8],
  ["h8", 21.8, 25.8], ["h9", 25.8, 28.4], ["h11", 31, 35.6], ["h12", 35.6, 39.9], ["h13", 39.9, null],
];
const TICK = "✓", CROSS = "✗";

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar";
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const heads = HEADS.map(([k]) => `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>`).join("\n        ");
  const ticks = (cls, n = 8) => Array.from({ length: n }, () => `<i class="tk ${cls}">${TICK}</i>`).join("");
  const rows = Array.from({ length: 8 }, (_, i) => `<div class="row" id="r${i}"><span>${esc(c.test)} <bdi dir="ltr">${i + 1}</bdi></span><i class="tk">${TICK}</i></div>`).join("");
  // January 2026: the 1st is a Thursday, so four blanks (Sun-Wed) then 1..31 fill 5 weeks exactly.
  const cells = [...Array(4).fill(""), ...Array.from({ length: 31 }, (_, i) => i + 1)].map((n, i) => {
    const wk = i % 7 >= 5; // Friday and Saturday columns
    return `<div class="cell${wk ? " wk" : ""}${n === "" ? " blank" : ""}" ${n ? `id="day${n}"` : ""}>${n}</div>`;
  }).join("");
  const dayHead = c.days.map((d, i) => `<div class="dh${i >= 5 ? " wk" : ""}">${esc(d)}</div>`).join("");
  const code = v.code.map((l, i) => `<div class="cl" id="cl${i}">${esc(l).replace(/^ +/, (m) => "&nbsp;".repeat(m.length)) || "&nbsp;"}</div>`).join("");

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
      #h6 { color: var(--bad); font-size: ${rtl ? 84 : 92}px; } #h6 .num { color: var(--bad); }
      #h13 { text-align: center; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* scoreboard chips, opposite the tag */
      #chips { position: absolute; ${E}: 72px; top: 58px; display: flex; gap: 12px; }
      .sc .tk { color: inherit; }
      .sc { padding: 10px 20px; border-radius: 14px; font-size: 30px; font-weight: 800; opacity: 0; white-space: nowrap; font-family: ${font}; }
      .sc.g { border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); }
      .sc.b { border: 3px solid var(--bad); color: var(--bad); background: rgba(255,107,94,0.1); }
      /* 1 - the agent's message */
      #sender { left: 72px; right: 72px; top: 330px; text-align: center; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #bubble { left: 90px; right: 90px; top: 400px; padding: 56px 50px; border-radius: 44px; border-end-${rtl ? "end" : "start"}-radius: 8px; background: #1f2a24; border: 4px solid var(--good); text-align: center; font-size: ${rtl ? 78 : 88}px; line-height: 1.15; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #when { left: 72px; right: 72px; top: 760px; text-align: center; font-size: ${rtl ? 44 : 44}px; font-weight: 600; color: var(--c); }
      #ticks8 { left: 72px; right: 72px; top: 850px; display: flex; justify-content: center; gap: 22px; opacity: 1; }
      #ticks8 .tk { font-size: 64px; opacity: 0; }
      #hook { left: 72px; right: 72px; top: 990px; text-align: center; font-size: ${rtl ? 76 : 80}px; font-weight: 800; color: var(--bad); }
      /* 2-3 - the ticket, the eight tests, the extra row */
      #ticket { left: 72px; right: 72px; top: 400px; padding: 22px 30px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 10px solid var(--c); }
      #ticket small { display: block; font-size: 30px; font-weight: 600; color: var(--muted); }
      #ticket span { font-size: ${rtl ? 38 : 38}px; font-weight: 600; }
      #rows { position: absolute; left: 72px; right: 72px; top: 570px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px 22px; }
      .row { height: 84px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; justify-content: space-between; padding: 0 26px; font-size: ${rtl ? 36 : 34}px; font-weight: 600; opacity: 0; }
      .row .tk { font-size: 44px; }
      #plus { left: 72px; right: 72px; top: 1000px; height: 110px; border-radius: 16px; border: 4px dashed var(--c); background: rgba(var(--c-rgb), 0.08); display: flex; align-items: center; justify-content: space-between; padding: 0 30px; font-size: ${rtl ? 40 : 40}px; font-weight: 600; }
      .q { font-family: "Inter", sans-serif; font-weight: 800; font-size: 56px; color: var(--c); }
      /* 4 - the rule */
      #rule { left: 72px; right: 72px; top: 500px; padding: 50px 46px 60px; border-radius: 26px; border: 4px solid var(--c); background: rgba(var(--c-rgb), 0.08); }
      #rule small { display: block; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--c); margin-bottom: 18px; }
      #rule div { font-size: ${rtl ? 80 : 88}px; line-height: ${rtl ? 1.35 : 1.12}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      /* 5-6 - the calendar */
      #ruleChip { ${S}: 72px; top: 348px; padding: 10px 22px; border-radius: 999px; border: 3px solid var(--c); background: rgba(var(--c-rgb), 0.1); font-size: ${rtl ? 34 : 32}px; font-weight: 600; display: flex; gap: 14px; align-items: center; }
      #ruleChip i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--c); }
      #cal { left: 72px; right: 72px; top: 436px; }
      #month { font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); margin-bottom: 14px; }
      .calgrid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; }
      .dh { text-align: center; font-size: ${rtl ? 28 : 28}px; font-weight: 600; color: var(--muted); padding-bottom: 6px; }
      .dh.wk { color: var(--warn); }
      .cell { height: 92px; border-radius: 12px; background: var(--panel); border: 2px solid var(--line); display: flex; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-size: 40px; font-weight: 600; opacity: 0; }
      .cell.wk { background: rgba(242,184,75,0.12); border-color: rgba(242,184,75,0.35); }
      .cell.blank { background: transparent; border-color: transparent; }
      #callout { left: 72px; right: 72px; top: 1090px; padding: 22px 28px; border-radius: 16px; border: 3px solid var(--bad); background: rgba(255,107,94,0.1); font-size: ${rtl ? 38 : 38}px; font-weight: 600; display: flex; justify-content: space-between; align-items: center; }
      #callout i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; font-size: 48px; color: var(--bad); }
      /* 7 - the question */
      #bigChips { left: 72px; right: 72px; top: 560px; display: flex; justify-content: center; gap: 28px; }
      #bigChips .sc { opacity: 1; font-size: 70px; padding: 30px 40px; border-radius: 26px; border-width: 5px; }
      #filetab { left: 72px; top: 860px; right: 72px; display: flex; justify-content: center; }
      #filetab span { padding: 14px 30px; border-radius: 14px 14px 0 0; background: #0e1014; border: 2px solid var(--line); font-size: 36px; color: var(--muted); }
      /* 8-10 - the file */
      #code { left: 72px; right: 72px; top: 400px; border-radius: 20px; background: #0e1014; border: 2px solid var(--line); padding: 26px 30px 30px; font-size: 33px; line-height: 58px; color: #c9cdd4; text-align: left; }
      #code .fname { font-size: 26px; color: var(--muted); line-height: 40px; margin-bottom: 8px; }
      .cl { opacity: 0; border-radius: 8px; padding: 0 10px; white-space: nowrap; }
      #counter { left: 72px; right: 72px; top: 940px; display: flex; justify-content: center; }
      #counter span { padding: 16px 30px; border-radius: 16px; border: 3px solid var(--good); color: var(--good); background: rgba(108,196,160,0.1); font-size: ${rtl ? 42 : 42}px; font-weight: 800; }
      #every { left: 72px; right: 72px; top: 940px; display: flex; justify-content: center; }
      #every span { padding: 16px 30px; border-radius: 16px; border: 3px solid var(--warn); color: var(--warn); background: rgba(242,184,75,0.1); font-size: ${rtl ? 42 : 42}px; font-weight: 800; }
      #codeCap { left: 72px; right: 72px; top: 1060px; text-align: center; font-size: ${rtl ? 32 : 30}px; color: var(--muted); font-weight: 600; }
      #stampWrap { position: absolute; left: 40px; right: 40px; top: 955px; display: flex; justify-content: center; }
      #stamp { padding: 30px 46px 34px; border: 9px double var(--bad); border-radius: 22px; color: var(--bad); background: #24161a; font-size: ${rtl ? 100 : 68}px; white-space: nowrap; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.01em"}; line-height: 1.1; text-transform: uppercase; text-align: center; transform: rotate(-8deg); opacity: 0; max-width: 940px; }
      #seen { left: 72px; right: 72px; top: 1190px; text-align: center; font-size: ${rtl ? 44 : 44}px; font-weight: 600; color: var(--ink); }
      /* 11 - wanted versus measured */
      #split { left: 72px; right: 72px; top: 520px; display: flex; gap: 26px; }
      .box { flex: 1; padding: 34px 30px 40px; border-radius: 24px; background: #15171c; border: 4px solid #4a505b; opacity: 0; min-height: 460px; }
      .box small { display: block; font-size: ${rtl ? 38 : 36}px; font-weight: 600; color: var(--muted); margin-bottom: 20px; }
      .box div { font-size: ${rtl ? 62 : 66}px; line-height: 1.2; font-weight: 800; }
      .box.g { border-color: var(--good); } .box.g div { color: var(--good); }
      .box .tks { margin-top: 18px; font-size: 40px; letter-spacing: 4px; direction: ltr; text-align: ${rtl ? "right" : "left"}; }
      /* 12 - tests steer the agent */
      #steer { left: 72px; right: 72px; top: 620px; display: flex; align-items: center; gap: 22px; }
      #specCard { flex: 2.4; padding: 34px 30px; border-radius: 24px; border: 4px solid var(--good); background: #15171c; }
      #specCard .cap { position: relative; height: 56px; }
      #specCard .cap span { position: absolute; inset: 0; font-size: ${rtl ? 40 : 40}px; font-weight: 800; white-space: nowrap; }
      #capB { opacity: 0; color: var(--good); }
      #specCard .tks { margin-top: 26px; font-size: 54px; letter-spacing: 6px; direction: ltr; text-align: ${rtl ? "right" : "left"}; }
      #arrow { font-family: "Inter", sans-serif; font-size: 90px; font-weight: 800; color: var(--good); opacity: 0; }
      #agentB { flex: 0.8; padding: 50px 16px; border-radius: 40px; border: 4px solid var(--c); text-align: center; font-size: ${rtl ? 48 : 48}px; font-weight: 800; color: var(--c); opacity: 0; }
      /* 13 - the final frame: the whole lesson */
      #final { position: absolute; left: 72px; right: 72px; top: ${rtl ? 366 : 380}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 17 : 22}px; }
      #final > * { opacity: 0; }
      .fboxes { display: flex; gap: 24px; align-self: stretch; }
      .fbox { flex: 1; padding: 22px 26px 26px; border-radius: 22px; background: #15171c; }
      .fbox b { display: block; font-family: "Inter", sans-serif; font-size: 96px; line-height: 1.05; font-weight: 800; direction: ltr; text-align: ${rtl ? "right" : "left"}; }
      .fbox span { font-size: ${rtl ? 32 : 31}px; font-weight: 600; line-height: 1.3; display: block; margin-top: 6px; text-wrap: balance; }
      .fbox.g { border: 4px solid var(--good); } .fbox.g b { color: var(--good); }
      .fbox.b { border: 4px solid var(--bad); } .fbox.b b { color: var(--bad); }
      .remedy { font-size: ${rtl ? 34 : 33}px; font-weight: 600; color: var(--muted); }
      .rchips { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
      .rchips span { padding: 9px 20px; border-radius: 999px; border: 2px solid var(--good); color: var(--ink); font-size: ${rtl ? 30 : 30}px; font-weight: 600; white-space: nowrap; }
      .rchips i { font-style: normal; color: var(--good); font-weight: 800; font-family: "Inter", sans-serif; }
      .ask { align-self: stretch; text-align: center; padding: 20px 24px; border-radius: 18px; background: rgba(var(--c-rgb), 0.14); border: 3px solid var(--c); color: var(--c); font-size: ${rtl ? 42 : 42}px; font-weight: 800; text-wrap: balance; }
      .meta { display: flex; flex-direction: column; align-items: center; gap: 10px; }
      .chip { padding: 10px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 32 : 30}px; font-weight: 600; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; white-space: nowrap; padding: 12px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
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
        <div id="chips"><span class="sc g" id="chipA" dir="ltr">8/8 <i class="tk">${TICK}</i></span><span class="sc b" id="chipB" style="display:none">${esc(c.chipB)} <i class="tk">${CROSS}</i></span></div>

        ${heads}

        <div class="abs" id="sender">${esc(c.sender)}</div>
        <div class="abs" id="bubble">${iso(c.quote)}</div>
        <div class="abs" id="when">${iso(c.when)}</div>
        <div class="abs" id="ticks8">${ticks("t8")}</div>
        <div class="abs" id="hook">${esc(c.hook)}</div>

        <div class="abs" id="ticket"><small>${esc(c.ticketCap)}</small><span>${esc(c.ticket)}</span></div>
        <div id="rows">${rows}</div>
        <div class="abs" id="plus"><span>${iso(c.plus)}</span><span class="q">?</span></div>

        <div class="abs" id="rule"><small>${esc(c.ruleLabel)}</small><div>${esc(c.rule)}</div></div>

        <div class="abs" id="ruleChip"><span>${esc(c.ruleChip)}</span><i id="ruleQ">?</i></div>
        <div class="abs" id="cal" style="opacity:1">
          <div id="month" class="abs" style="position:static">${iso(c.month)}</div>
          <div class="calgrid" id="dhrow" style="opacity:0">${dayHead}</div>
          <div class="calgrid" id="cells">${cells}</div>
        </div>
        <div class="abs" id="callout"><span>${iso(c.callout)}</span><i>${CROSS}</i></div>

        <div class="abs" id="bigChips"><span class="sc g" dir="ltr">8/8 <i class="tk">${TICK}</i></span><span class="sc b">${esc(c.chipB)} <i class="tk">${CROSS}</i></span></div>
        <div class="abs" id="filetab"><span class="mono">value_dates.py</span></div>

        <div class="abs mono" id="code" dir="ltr"><div class="fname">value_dates.py</div>${code}</div>
        <div class="abs" id="counter"><span>${iso(c.counter)}</span></div>
        <div class="abs" id="every"><span>↑ ${esc(c.every)}</span></div>
        <div class="abs" id="codeCap">${esc(c.codeCap)}</div>
        <div id="stampWrap"><div id="stamp">${esc(c.stamp)}</div></div>
        <div class="abs" id="seen">${iso(c.seen)}</div>

        <div class="abs" id="split" style="opacity:1">
          <div class="box" id="boxA"><small>${esc(c.aLabel)}</small><div>${esc(c.aText)}</div></div>
          <div class="box g" id="boxB"><small>${esc(c.bLabel)}</small><div>${iso(c.bText)}</div><div class="tks">${ticks("")}</div></div>
        </div>

        <div class="abs" id="steer" style="opacity:1">
          <div id="specCard" class="abs" style="position:static"><div class="cap"><span id="capA">${esc(c.net)}</span><span id="capB">${esc(c.spec)}</span></div><div class="tks">${ticks("")}</div></div>
          <div id="arrow">${rtl ? "←" : "→"}</div>
          <div id="agentB">${esc(c.agent)}</div>
        </div>

        <div id="final">
          <div class="fboxes" id="f1">
            <div class="fbox g"><b>8/8 ${TICK}</b><span>${iso(c.fA)}</span></div>
            <div class="fbox b"><b>${CROSS}</b><span>${iso(c.fB)}</span></div>
          </div>
          <div class="remedy" id="f2">${esc(c.remedy)}</div>
          <div class="rchips" id="f3"><span><i>${TICK}</i> ${esc(c.r1)}</span><span><i>${TICK}</i> ${esc(c.r2)}</span><span><i>${TICK}</i> ${esc(c.r3)}</span></div>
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

      // 1 - "Done. All 8 tests pass." The bubble is there from the first frame.
      tl.set(["#sender", "#when"], { opacity: 1 }, 0);
      tl.fromTo("#bubble", { opacity: 1, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);
      tl.fromTo(".t8", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)", stagger: 0.08 }, 0.6);
            // 2 - relief: the ticket and the eight green tests
      show("#hook", 1.2, { scale: 0.8 }, 0.35);
      hide(["#sender", "#bubble", "#when", "#ticks8", "#hook"], 2.75);
      show("#ticket", 3.1);
      tl.fromTo(".row", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn, stagger: 0.07 }, 3.4);
      // 3 - one more question, not on the paper
      hide("#ticket", 6.6);
      show("#chipA", 7, { scale: 0.5 });
      show("#plus", 7.4, { y: 80 }, 0.5);
      // 4 - a rule, not an example
      hide(".row", 9.6);
      hide("#plus", 9.7);
      show("#rule", 10, { scale: 0.9 }, 0.45);
      // 5 - the calendar: dates nobody wrote down
      hide("#rule", 13.4);
      show("#ruleChip", 13.7);
      show("#month", 13.8);
      show("#dhrow", 13.9);
      tl.fromTo(".cell", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: inn, stagger: 0.02 }, 14);
      tl.to("#day1", { borderColor: "${v.color}", backgroundColor: "rgba(${rgb(v.color)}, 0.25)", duration: 0.25 }, 15.6);
      // 6 - it fails at once: Friday the 2nd
      tl.to("#day1", { borderColor: "#2b2f37", backgroundColor: "#1b1e24", duration: 0.2 }, 16.4);
      tl.to("#day2", { backgroundColor: "#ff6b5e", borderColor: "#ff6b5e", color: "#131519", scale: 1.25, duration: 0.3, ease: "back.out(3)" }, 16.4);
      tl.fromTo("#cal", { x: 0 }, { x: 12, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 16.5);
      tl.set("#ruleQ", { textContent: "${CROSS}", color: "#ff6b5e" }, 16.8);
      show("#callout", 17.1);
      tl.set("#chipB", { display: "inline-block" }, 17.4);
      show("#chipB", 17.4, { scale: 0.5 });
      // 7 - so what did it write?
      hide(["#ruleChip", "#month", "#dhrow", "#cells", "#callout"], 19.2);
      show("#bigChips", 19.5, { scale: 0.9 });
      show("#filetab", 20.2, { y: 60 });
      // 8 - the file: the eight inputs, with their answers
      hide(["#bigChips", "#filetab"], 21.55);
      show("#code", 21.8, { scaleY: 0.2 }, 0.4);
      [0, 1, 2, 3, 4].forEach((i) => tl.fromTo("#cl" + i, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.25, ease: inn }, 22.2 + i * 0.2));
      [1, 2, 3].forEach((i) => tl.to("#cl" + i, { backgroundColor: "rgba(108,196,160,0.18)", color: "#6cc4a0", duration: 0.3 }, 23.3 + (i - 1) * 0.25));
      show("#counter", 24.1, { scale: 0.8 });
      show("#codeCap", 24.4);
      // 9 - everything else: a rough guess
      hide("#counter", 25.6);
      tl.to(["#cl0", "#cl1", "#cl2", "#cl3", "#cl4"], { opacity: 0.4, duration: 0.3 }, 25.8);
      tl.fromTo(["#cl5", "#cl6"], { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.3, ease: inn, stagger: 0.15 }, 26);
      tl.to("#cl6", { backgroundColor: "rgba(242,184,75,0.2)", color: "#f2b84b", duration: 0.4 }, 26.4);
      show("#every", 26.8);
      // 10 - the sting
      hide(["#every", "#codeCap"], 28.2);
      tl.to("#code", { opacity: 0.45, duration: 0.3 }, 28.3);
      tl.to("#code .fname", { opacity: 0, duration: 0.2 }, 28.3);
      tl.fromTo("#stamp", { opacity: 0, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, 28.5);
      show("#seen", 29.3);
      // 11 - what you wanted, what you measured
      hide(["#code", "#stamp", "#seen"], 30.75);
      show("#boxA", 31.2, { y: 30 });
      show("#boxB", 31.7, { y: 30 });
      tl.to("#boxB", { scale: 1.05, duration: 0.3, yoyo: true, repeat: 1 }, 32.3);
      // 12 - tests stop being a net and become the specification
      hide(["#boxA", "#boxB"], 35.35);
      show("#specCard", 35.8, { y: 30 });
      show("#agentB", 36.1, { y: 30 });
      tl.to("#capA", { opacity: 0, y: -20, duration: 0.25 }, 37);
      tl.fromTo("#capB", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: inn }, 37.15);
      tl.fromTo("#arrow", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: inn }, 37.2);
      // 13 - the final frame: the whole lesson, then still
      hide(["#specCard", "#agentB", "#arrow", "#chipA", "#chipB"], 39.65);
      ["#f1", "#f2", "#f3", "#f4", "#f5"].forEach((s, i) => show(s, 40.4 + i * 0.3, { y: 24 }, 0.4));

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
  const extra = {
    h2: (t) => `${t}\n${c.ticketCap}: ${c.ticket}`,
    h3: (t) => `${t}\n${c.plus}`,
    h4: (t) => `${t}\n${c.rule}`,
    h6: (t) => `${t}\n${c.callout} ${CROSS}`,
    h8: (t) => `${t}\n${c.counter}`,
    h9: (t) => `${t}\n${c.every}`,
    h11: (t) => `${t}\n${c.aLabel}: ${c.aText} · ${c.bLabel}: ${c.bText}`,
    h12: (t) => `${t}`,
  };
  const cues = [[0.1, 2.9, `${c.sender}: ${c.quote}\n${c.when}\n${c.hook}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h9") { cues.push([a + 0.05, b - 0.1, extra.h9(c[k])]); cues.push([28.5, 30.9, `${c.stamp}\n${c.seen}`]); continue; }
    if (k === "h13") { cues.push([a + 0.05, 42.9, `${c[k]}\n${c.fA} · ${c.fB}`]); cues.push([43.0, D - 0.2, `${c.remedy} ${c.r1} · ${c.r2} · ${c.r3}\n${c.ask}`]); continue; }
    cues.push([a + 0.05, b - 0.1, (extra[k] || ((t) => t))(c[k])]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: the agent's message with its eight ticks.
export const coverAt = 2.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 3, 6.8, 9.8, 13.6, 16.4, 19.4, 21.8, 25.8, 28.4, 31, 35.6, 39.9, 42.9, 48.6];
