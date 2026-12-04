// Lesson video: AI Product Management 1.3, "10 years of approved memos. Let's fine-tune on them."
// Copy lives in videos/lessons/aipm-1.3.json. Every picture is schematic: tiles, dots and bars, no memo wording.
import { W, H, esc, rgb, words, iso } from "./kit.mjs";

const D = 49.6, STILL = 42.6; // only the progress rail moves after STILL
// Headline beats: [key, start, end, delay of the second part]. Beat 1 is Faisal's bubble, beat 3 is
// Dana's bubble (no headline); h10 is the rule and stays to the end.
const HEADS = [
  ["h2", 5.4, 9], ["h4", 13.4, 17.6, 0.75], ["h5", 17.6, 21.4], ["h6", 21.4, 26.2],
  ["h7", 26.2, 31.2], ["h8", 31.2, 35.8], ["h9", 35.8, 39.6, 1.0], ["h10", 39.6, null],
];
const TICK = "✓", CROSS = "✗";

// The shelf: 10 columns x 3 rows of memo tiles. A drawing, not a chart: the tile count is not a memo count.
const COLS = 10, ROWS = 3, TW = 84, TH = 110, SX = 72, SY = 490, PX = (W - 2 * SX - TW) / (COLS - 1), PY = 150;
const LINE_AFTER = 8; // the 2024 line sits between the 8th and 9th column from the oldest side
// 14 of the 24 older tiles turn amber, scattered, never a full column ("many", not "all").
const AMBER = { 0: [0, 2], 1: [1], 2: [0, 1], 3: [1, 2], 4: [0, 2], 5: [1], 6: [0, 2], 7: [1, 2] };
const MINI_AMBER = [0, 2, 3, 5, 6]; // one-row shelf on the final frame: 5 of the 8 older tiles
// The weights box and its 30 dots (one per tile).
const BX = 150, BY = 780, BW = 780, BH = 340, DX0 = 66, DPX = 72, DY0 = 75, DPY = 95;
// The two proof columns.
const CT = 430, CH = 700, CW = 444, MZ = 250, ST = 408; // top, height, width, centre of the model zone (column-local)

// Whole words, with phrases in a colour class.
function mark(s, marks) {
  const strip = (w) => w.replace(/[.,،؟?!:]+$/, "");
  const t = s.split(/\s+/), cls = t.map(() => "");
  for (const [phrase, c] of marks) {
    const a = phrase.split(/\s+/);
    for (let i = 0; i + a.length <= t.length; i++) if (a.every((w, j) => strip(t[i + j]) === w)) { a.forEach((_, j) => { cls[i + j] = " " + c; }); break; }
  }
  return t.map((w, i) => `<span class="w${cls[i]}">${esc(w)}</span>`).join(" ");
}

export function composition(v, lang) {
  const c = v[lang], rtl = lang === "ar", dir = rtl ? "rtl" : "ltr", sgn = rtl ? -1 : 1;
  const font = rtl ? `"Plex Arabic", "Inter", sans-serif` : `"Inter", sans-serif`;
  const S = rtl ? "right" : "left", E = rtl ? "left" : "right"; // start and end sides
  const AR = rtl ? "←" : "→";
  const mx = (x, w = 0) => (rtl ? W - x - w : x);               // mirror a left edge for Arabic
  // Numbers in the accent colour and left to right; Latin glosses left to right inside Arabic.
  const tx = (s) => {
    let h = iso(s).replace(/<bdi dir="ltr">/g, '<bdi dir="ltr" class="num">');
    if (rtl) h = h.replace(/ \((?=[A-Za-z])/g, "\u00a0(").replace(/(<[^>]+>)|(\(?[A-Za-z][A-Za-z-]*(?: [A-Za-z-]+)*\)?)/g, (m, tag, latin) => (tag ? tag : `<bdi dir="ltr">${latin}</bdi>`));
    else h = h.replace(/(<[^>]+>)|([A-Za-z]+-[A-Za-z]+)/g, (m, tag, hy) => (tag ? tag : `<span class="nb">${hy}</span>`)); // "fine-tune" never breaks at its hyphen
    return h;
  };
  const HOOKDY = 590; // the hook's row of tiles sits this far below the shelf's first row
  const LINE_X = mx(SX + (LINE_AFTER - 1) * PX + TW + (PX - TW) / 2);

  // Tiles, oldest first. cx, cy: centre on the stage; dx, dy: its dot in the weights box.
  const TILES = [];
  for (let col = 0; col < COLS; col++) for (let row = 0; row < ROWS; row++) {
    const x = mx(SX + col * PX, TW), y = SY + row * PY, dc = rtl ? COLS - 1 - col : col;
    TILES.push({ id: `t${row}_${col}`, col, row, x, y, cx: x + TW / 2, cy: y + TH / 2, amber: (AMBER[col] || []).includes(row), dx: BX + DX0 + DPX * dc, dy: BY + DY0 + DPY * row });
  }
  const tileHtml = (cls, id, style, amber) => `<div class="${cls}"${id ? ` id="${id}"` : ""} style="${style}"><i class="b"></i><i class="b s"></i><i class="am"${amber ? ' style="opacity:1"' : ""}><u></u></i><i class="tkb"></i></div>`;
  const tiles = TILES.map((t) => tileHtml("tile", t.id, `left:${t.x.toFixed(1)}px;top:${t.y}px`, false)).join("");
  const plock = (id) => `<i class="plock"><b class="sh"${id ? ` id="${id}"` : ""}></b><b class="bd"></b></i>`;
  const wb = (pre, lit, lockId) => `<div class="wb">${TILES.map((t, i) => `<i class="wd${lit && t.amber ? " a" : lit ? " l" : ""}"${pre ? ` id="${pre}${i}"` : ""} style="left:${t.dx - BX - 15}px;top:${t.dy - BY - 15}px"></i>`).join("")}${plock(lockId)}</div>`;
  const doc = (id, cls) => `<div class="doc ${cls}" id="${id}"><i class="b"></i><i class="b hl"></i><i class="b s"></i><u></u><em></em><em class="lit"></em></div>`;
  const strip = (id) => `<div class="strip" id="${id}"><i class="b"></i><i class="b s"></i></div>`;
  const ring = (id, a) => `<div class="ringFlip"><div class="ring"${id ? ` id="${id}"` : ""}><i class="arc"${id ? ` id="${id}Arc"` : ""} style="--a:${a}"></i><i class="ahw"${id ? ` id="${id}Head"` : ""} style="transform:rotate(${a}deg);opacity:${a > 4 ? 1 : 0}"><b></b></i></div></div>`;
  // The one-row shelf on the final frame.
  const MP = 62, MW = 50, MX0 = (W - (9 * MP + MW)) / 2;
  const miniTiles = Array.from({ length: COLS }, (_, k) => tileHtml("tile mt", "", `left:${mx(MX0 + k * MP, MW)}px;top:46px`, MINI_AMBER.includes(k))).join("");
  const MLINE = mx(MX0 + (LINE_AFTER - 1) * MP + MW + (MP - MW) / 2);
  // Final-frame layout (px from the top).
  const L = rtl
    ? { rule: 172, mini: 336, cards: 468, cardH: 206, remedy: 690, ask: 956, meta: 1072 }
    : { rule: 178, mini: 336, cards: 470, cardH: 204, remedy: 692, ask: 940, meta: 1078 };
  const two = (k) => `<h2 class="head" id="${k}"><span class="pa">${words(c[k + "a"], "w")}</span> <span class="pb">${words(c[k + "b"], "w")}</span></h2>`;
  const heads = HEADS.map(([k]) => (k === "h10"
    ? `<h2 class="head" id="h10">${mark(c.rule, [[c.ruleG, "gr"], [c.ruleA, "amb"]])}</h2>`
    : c[k] ? `<h2 class="head" id="${k}">${words(c[k], "w")}</h2>` : two(k))).join("\n        ");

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
      .nb { white-space: nowrap; }
      .gr { color: var(--good); } .amb { color: var(--warn); } .red { color: var(--bad); }
      .head { position: absolute; left: 72px; right: 72px; top: 190px; font-size: ${rtl ? 54 : 60}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; opacity: 0; }
      .head .pb { color: var(--warn); }
      #h10 { top: ${L.rule}px; text-align: center; line-height: ${rtl ? 1.36 : 1.12}; }
      .abs { position: absolute; opacity: 0; }
      .tk { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--good); display: inline-block; }
      .tk.x { color: var(--bad); }
      .mono { font-family: "JetBrains Mono", monospace; direction: ltr; }
      /* memo tiles: a grey sheet, two text bars, a green tick badge; .am is the amber "old rules" state */
      .tile { position: absolute; width: ${TW}px; height: ${TH}px; border-radius: 10px; border: 3px solid #5a606b; background: #272b33; opacity: 0; }
      .tile .b { position: absolute; left: 12px; right: 12px; top: 40px; height: 9px; border-radius: 5px; background: #6a707b; display: block; }
      .tile .b.s { top: 62px; right: 30px; }
      .tile .am { position: absolute; inset: -3px; border-radius: 10px; border: 3px solid var(--warn); background: rgba(242,184,75,0.16); overflow: hidden; opacity: 0; display: block; }
      .tile .am u { position: absolute; left: -20%; width: 140%; top: 50%; height: 5px; margin-top: -3px; background: var(--warn); transform: rotate(-52deg); display: block; }
      .tkb { position: absolute; top: -10px; inset-inline-end: -10px; width: 30px; height: 30px; border-radius: 50%; background: var(--good); border: 3px solid #131519; display: block; }
      .tkb::after { content: ""; position: absolute; left: 8px; top: 3px; width: 8px; height: 13px; border: solid #131519; border-width: 0 4px 4px 0; transform: rotate(45deg); }
      .tile.mt { width: ${MW}px; height: 60px; border-radius: 8px; opacity: 1; }
      .tile.mt .b { left: 8px; right: 8px; top: 24px; height: 6px; } .tile.mt .b.s { top: 38px; right: 18px; }
      .tile.mt .am { border-radius: 8px; } .tile.mt .am u { height: 4px; }
      .tile.mt .tkb { width: 24px; height: 24px; top: -9px; inset-inline-end: -9px; border-width: 2px; }
      .tile.mt .tkb::after { left: 6px; top: 2px; width: 6px; height: 11px; border-width: 0 3px 3px 0; }
      /* stamps */
      .stp { display: inline-block; padding: 12px 32px 16px; border: 6px solid currentColor; border-radius: 20px; font-weight: 800; white-space: nowrap; line-height: 1.2; opacity: 0; }
      /* 1 - Faisal's message */
      #sender1 { position: absolute; left: 72px; right: 72px; top: 318px; text-align: center; font-size: ${rtl ? 36 : 34}px; font-weight: 600; color: var(--muted); }
      #hookCol { position: absolute; left: 60px; right: 60px; top: 380px; display: flex; flex-direction: column; align-items: center; gap: 38px; }
      #bubble1 { width: 900px; padding: ${rtl ? "30px 40px 38px" : "40px 44px 46px"}; border-radius: 44px; border-end-start-radius: 8px; background: #1d1b26; border: 4px solid var(--c); text-align: center; font-size: ${rtl ? 72 : 82}px; line-height: ${rtl ? 1.36 : 1.13}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.03em"}; text-wrap: balance; }
      #stamp1 { color: var(--bad); background: #24161a; font-size: ${rtl ? 64 : 72}px; letter-spacing: ${rtl ? 0 : "-0.02em"}; }
      /* 2-4 - the shelf, the 2024 line, the stamps */
      #brk { left: 72px; right: 72px; top: 912px; height: 14px; border: 3px solid #6a707b; border-top: 0; border-radius: 0 0 10px 10px; }
      #brkL { left: 72px; right: 72px; top: 932px; text-align: center; font-size: ${rtl ? 42 : 42}px; line-height: 1.3; font-weight: 600; color: var(--muted); }
      #stamps { position: absolute; left: 72px; right: 72px; top: 1046px; display: flex; gap: 34px; align-items: center; justify-content: center; }
      #stampG { color: var(--good); background: #16251f; font-size: ${rtl ? 56 : 52}px; }
      #stampA { color: var(--warn); background: #272014; font-size: ${rtl ? 56 : 52}px; }
      #sender2 { ${E}: 84px; top: 164px; font-size: ${rtl ? 34 : 34}px; line-height: 1.25; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #bubble2 { left: 72px; right: 72px; top: 210px; padding: ${rtl ? "14px 36px 20px" : "24px 40px 30px"}; border-radius: 36px; border-end-end-radius: 8px; background: #1d1b26; border: 4px solid var(--c); font-size: ${rtl ? 56 : 62}px; line-height: ${rtl ? 1.4 : 1.14}; font-weight: 800; letter-spacing: ${rtl ? 0 : "-0.025em"}; text-wrap: balance; }
      #flag { left: ${LINE_X - 58}px; top: 436px; width: 116px; height: 42px; border-radius: 8px 8px 0 0; background: var(--c); color: #131519; font-size: 32px; line-height: 42px; text-align: center; }
      #line { left: ${LINE_X - 2}px; top: 478px; width: 4px; height: 430px; background: var(--c); transform-origin: 50% 0; border-radius: 2px; }
      #wash { left: 0; top: 478px; width: 220px; height: 430px; background: linear-gradient(${rtl ? "to right" : "to left"}, rgba(242,184,75,0), rgba(242,184,75,0.4) 50%, rgba(242,184,75,0)); }
      /* 5 - the weights box */
      #wLabel { ${S}: ${BX}px; top: ${BY - 76}px; font-size: ${rtl ? 42 : 42}px; line-height: 1.3; font-weight: 800; color: var(--c); white-space: nowrap; }
      #wbox { left: ${BX}px; top: ${BY}px; width: ${BW}px; height: ${BH}px; }
      .wb { position: absolute; left: 0; top: 0; width: ${BW}px; height: ${BH}px; border-radius: 30px; border: 5px solid var(--c); background: #1d1b26; }
      .wd { position: absolute; width: 30px; height: 30px; border-radius: 50%; background: #3a3f48; display: block; }
      .wd.a { background: var(--warn); } .wd.l { background: var(--c); }
      .plock { position: absolute; left: ${BW / 2 - 40}px; top: -34px; width: 80px; height: 60px; display: block; }
      .plock .bd { position: absolute; inset: 0; border-radius: 12px; background: var(--c); display: block; }
      .plock .sh { position: absolute; left: 16px; top: -38px; width: 48px; height: 44px; border: 10px solid var(--c); border-bottom: 0; border-radius: 24px 24px 0 0; display: block; }
      /* 6 - the diagnosis */
      #diag { left: 72px; right: 72px; top: 420px; padding: 28px 34px 14px; border-radius: 24px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 12px solid var(--c); }
      .dhead { display: flex; align-items: center; gap: 22px; margin-bottom: 20px; }
      .memo { width: 58px; height: 74px; flex: none; border-radius: 9px; border: 3px solid #7d838e; background: #272b33; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 0 9px; }
      .memo b { display: block; height: 6px; border-radius: 3px; background: #7d838e; } .memo b:last-child { width: 60%; }
      .dbars { flex: 1; display: flex; flex-direction: column; gap: 14px; }
      .dbars i { display: block; height: 14px; border-radius: 7px; background: #4a505b; width: 46%; } .dbars i + i { width: 28%; }
      .drow { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 124px; border-top: 2px solid #343942; font-size: ${rtl ? 50 : 52}px; line-height: 1.25; font-weight: 800; opacity: 0; }
      .drow .tk { font-size: 72px; }
      #gapWrap { position: absolute; left: 72px; right: 72px; top: 888px; display: flex; justify-content: center; }
      #gapS { color: var(--c); background: #1d1b26; font-size: ${rtl ? 76 : 80}px; padding: 14px 44px 20px; }
      /* 7-9 - the proof: two columns */
      .tok { left: ${W / 2 - 23}px; top: 356px; }
      .doc { position: absolute; width: 92px; height: 120px; border-radius: 10px; border: 3px solid #7d838e; background: #272b33; display: block; }
      .doc .b { position: absolute; left: 12px; right: 12px; top: 34px; height: 8px; border-radius: 4px; background: #6a707b; display: block; }
      .doc .b.hl { top: 54px; transform-origin: ${rtl ? "100%" : "0"} 50%; } .doc .b.s { top: 74px; right: 34px; }
      .doc u { position: absolute; inset-inline-start: 12px; bottom: 10px; width: 16px; height: 16px; border-radius: 50%; background: var(--warn); display: block; }
      .doc em { position: absolute; top: -3px; inset-inline-end: -3px; width: 26px; height: 26px; background: linear-gradient(${rtl ? "to top left" : "to top right"}, #7d838e 50%, #15171c 50%); display: block; }
      .doc em.lit { background: linear-gradient(${rtl ? "to top left" : "to top right"}, var(--good) 50%, #15171c 50%); opacity: 0; }
      .doc.new { border-color: var(--c); background: #2a2540; } .doc.new .b { background: #8f84ad; } .doc.new u { background: var(--good); }
      .doc.new em { background: linear-gradient(${rtl ? "to top left" : "to top right"}, var(--c) 50%, #15171c 50%); }
      .doc.new em.lit { background: linear-gradient(${rtl ? "to top left" : "to top right"}, var(--good) 50%, #15171c 50%); }
      .doc.tk2 { width: 46px; height: 60px; border-radius: 7px; border-color: var(--c); background: #2a2540; }
      .doc.tk2 .b { left: 7px; right: 7px; top: 16px; height: 5px; background: #8f84ad; } .doc.tk2 .b.hl { top: 27px; } .doc.tk2 .b.s { top: 38px; right: 18px; }
      .doc.tk2 u { inset-inline-start: 7px; bottom: 5px; width: 10px; height: 10px; background: #fff; box-shadow: 0 0 10px 3px rgba(var(--c-rgb), 0.9); } .doc.tk2 em { display: none; }
      #cols { position: absolute; left: 72px; right: 72px; top: ${CT}px; height: ${CH}px; display: flex; gap: 48px; transform-origin: 50% 50%; }
      .col { flex: 1; position: relative; border-radius: 26px; background: #15171c; border: 2px solid #343942; opacity: 0; }
      .ch { position: absolute; left: 0; right: 0; top: 20px; text-align: center; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 800; white-space: nowrap; }
      #colW .ch { color: var(--c); }
      .csub { position: absolute; left: 0; right: 0; top: ${rtl ? 78 : 74}px; text-align: center; font-size: 30px; line-height: 1.3; font-weight: 600; color: var(--muted); white-space: nowrap; }
      .ringFlip { position: absolute; left: ${CW / 2 - 135}px; top: ${MZ - 135}px; width: 270px; height: 270px; ${rtl ? "transform: scaleX(-1);" : ""} }
      .ring { position: absolute; inset: 0; }
      .arc { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(var(--warn) calc(var(--a) * 1deg), transparent 0); -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 10px), #000 calc(100% - 9px)); mask: radial-gradient(farthest-side, transparent calc(100% - 10px), #000 calc(100% - 9px)); display: block; }
      .ahw { position: absolute; inset: 0; display: block; }
      .ahw b { position: absolute; left: 50%; top: -11px; margin-left: -6px; border: 16px solid transparent; border-right: 0; border-left: 24px solid var(--warn); display: block; }
      #wbC { position: absolute; left: ${CW / 2 - 117}px; top: ${MZ - 51}px; width: 234px; height: 102px; }
      #wbC .wb { transform: scale(0.3); transform-origin: 0 0; }
      .mbox { position: absolute; inset-inline-start: 40px; top: ${MZ - 62}px; width: 170px; height: 124px; border-radius: 20px; border: 4px solid #7d838e; background: #1b1e24; }
      .mbox i { position: absolute; width: 18px; height: 18px; border-radius: 50%; background: #5a606b; display: block; }
      .conn { position: absolute; inset-inline-start: 210px; top: ${MZ - 2}px; width: 52px; height: 4px; background: #7d838e; }
      .slot { position: absolute; inset-inline-start: 260px; top: ${MZ - 77}px; width: 122px; height: 154px; border-radius: 14px; border: 3px dashed #7d838e; }
      #docOld, #docNew { inset-inline-start: 275px; top: ${MZ - 60}px; }
      #docNew { opacity: 0; }
      .strip { position: absolute; left: ${CW / 2 - 122}px; top: ${ST}px; width: 240px; height: 62px; border-radius: 10px; border: 3px solid #7d838e; background: #272b33; opacity: 0; }
      .strip .b { position: absolute; left: 16px; right: 16px; top: 16px; height: 8px; border-radius: 4px; background: #7d838e; display: block; } .strip .b.s { top: 34px; right: 90px; }
      #dash { position: absolute; left: ${CW / 2 - 4}px; top: ${MZ + 51}px; width: 0; height: ${ST - MZ - 51}px; border-left: 5px dashed var(--bad); transform-origin: 50% 100%; opacity: 0; }
      #qm { position: absolute; left: ${CW / 2 - 28}px; top: ${MZ + 51 - 26}px; width: 52px; height: 52px; border-radius: 50%; background: var(--bad); color: #131519; font-family: "Inter", sans-serif; font-size: 38px; line-height: 52px; font-weight: 800; text-align: center; opacity: 0; }
      #gline { position: absolute; inset-inline-start: 318px; top: ${MZ + 77}px; width: 5px; height: ${ST - MZ - 77}px; background: var(--good); transform-origin: 50% 100%; opacity: 0; }
      .ans { position: absolute; left: 8px; right: 8px; top: 496px; text-align: center; font-size: ${rtl ? 40 : 40}px; line-height: 1.3; font-weight: 800; white-space: nowrap; opacity: 0; }
      .src { position: absolute; left: 8px; right: 8px; top: 590px; text-align: center; font-size: ${rtl ? 44 : 46}px; line-height: 1.3; font-weight: 800; white-space: nowrap; opacity: 0; }
      /* 10 - the final frame */
      #mini { left: 0; top: ${L.mini}px; width: ${W}px; height: 120px; }
      #mFlag { position: absolute; left: ${MLINE - 50}px; top: 0; width: 100px; height: 40px; border-radius: 8px 8px 0 0; background: var(--c); color: #131519; font-size: 30px; line-height: 40px; text-align: center; }
      #mLine { position: absolute; left: ${MLINE - 2}px; top: 40px; width: 4px; height: 72px; background: var(--c); }
      #mBrk { position: absolute; left: ${MX0}px; width: ${9 * MP + MW}px; top: 112px; height: 8px; border: 2px solid #6a707b; border-top: 0; border-radius: 0 0 6px 6px; }
      #mYears { position: absolute; ${S}: 72px; width: ${MX0 - 72 - 14}px; top: 54px; text-align: center; font-size: ${rtl ? 32 : 32}px; line-height: 44px; font-weight: 600; color: var(--muted); white-space: nowrap; }
      #cards { position: absolute; left: 72px; right: 72px; top: ${L.cards}px; height: ${L.cardH}px; display: flex; gap: 48px; }
      .fc { flex: 1; border-radius: 22px; background: #15171c; border: 4px solid var(--warn); padding: 14px 20px 0; opacity: 0; }
      .fc.g { border-color: var(--good); }
      .fct { display: flex; align-items: center; gap: 16px; height: 88px; }
      .fct > b { font-size: ${rtl ? 40 : 40}px; font-weight: 800; color: var(--warn); } .fc.g .fct > b { color: var(--good); }
      .fcl { font-size: 34px; line-height: ${rtl ? 1.36 : 1.26}; font-weight: 600; margin-top: ${rtl ? 0 : 4}px; }
      .fcl span { white-space: nowrap; }
      .icoA { position: relative; width: 84px; height: 84px; flex: none; }
      .icoA .ringFlip { left: 0; top: 0; width: 84px; height: 84px; }
      .icoA .arc { -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5px)); mask: radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5px)); }
      .icoA .ahw b { top: -7px; border-width: 10px; border-right-width: 0; border-left-width: 15px; margin-left: -4px; }
      .ib { position: absolute; left: 20px; top: 34px; width: 44px; height: 28px; border-radius: 7px; border: 3px solid var(--c); background: #1d1b26; display: flex; align-items: center; justify-content: center; gap: 4px; }
      .ib i { width: 7px; height: 7px; border-radius: 50%; background: var(--warn); display: block; } .ib i:nth-child(2) { background: var(--c); }
      .ib::before { content: ""; position: absolute; left: 11px; top: -13px; width: 16px; height: 12px; border-radius: 3px; background: var(--c); }
      .ib::after { content: ""; position: absolute; left: 14px; top: -21px; width: 10px; height: 9px; border: 3px solid var(--c); border-bottom: 0; border-radius: 6px 6px 0 0; }
      .icoB { position: relative; width: 60px; height: 78px; flex: none; }
      .icoB .doc { left: 0; top: 0; width: 60px; height: 78px; border-radius: 8px; }
      .icoB .doc .b { left: 8px; right: 8px; top: 24px; height: 6px; } .icoB .doc .b.hl { top: 37px; background: var(--good); } .icoB .doc .b.s { top: 50px; right: 22px; }
      .icoB .doc u { inset-inline-start: 8px; bottom: 6px; width: 10px; height: 10px; } .icoB .doc em { width: 20px; height: 20px; } .icoB .doc em.lit { opacity: 1; }
      #remedy { left: 72px; right: 72px; top: ${L.remedy}px; padding: ${rtl ? "10px 26px 14px" : "14px 26px 18px"}; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); border-inline-start: 12px solid var(--c); }
      #remedy small { display: block; font-size: 36px; line-height: ${rtl ? 1.4 : 1.25}; font-weight: 600; color: var(--c); }
      .rrow { font-size: ${rtl ? 34 : 38}px; line-height: ${rtl ? 1.42 : 1.22}; font-weight: 600; margin-top: ${rtl ? 2 : 8}px; text-wrap: balance; opacity: 0; }
      .rrow i { font-style: normal; font-family: "Inter", sans-serif; font-weight: 800; color: var(--muted); margin: 0 6px; }
      #ask { left: 72px; right: 72px; top: ${L.ask}px; padding: ${rtl ? "6px 24px 10px" : "12px 24px 14px"}; border-radius: 16px; background: var(--c); color: #131519; text-align: center; font-size: ${rtl ? 40 : 42}px; line-height: ${rtl ? 1.4 : 1.16}; font-weight: 800; text-wrap: balance; }
      #meta { left: 72px; right: 72px; top: ${L.meta}px; display: flex; flex-direction: column; align-items: center; gap: ${rtl ? 4 : 6}px; }
      .chip { padding: 5px 24px; border-radius: 999px; border: 2px solid rgba(var(--c-rgb), 0.6); background: rgba(var(--c-rgb), 0.12); color: var(--c); font-size: ${rtl ? 31 : 30}px; line-height: 1.3; font-weight: 600; white-space: nowrap; }
      .url { font-family: "JetBrains Mono", monospace; font-size: 25px; line-height: 1.3; white-space: nowrap; padding: 6px 22px; border-radius: 14px; background: var(--panel); border: 2px solid var(--line); direction: ltr; }
      .draft { font-size: 30px; line-height: ${rtl ? 1.34 : 1.26}; text-align: center; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" dir="${dir}" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="0">
        <div class="bg-grid" id="bgGrid"></div>
        <div class="bg-glow" id="bgGlow"></div>
        <div class="brand"><span class="brand-dot"></span><span>TAMOURA · COURSE LIBRARY</span></div>
        <div class="tag" id="tag">${esc(c.tag)}</div>

        ${heads}

        <div id="sender1">${esc(c.sender1)}</div>
        <div id="hookCol">
          <div id="bubble1">${tx(c.quote)}</div>
          <div class="stp" id="stamp1">${esc(c.stamp1)}</div>
        </div>

        <div class="abs" id="wash"></div>
        <div id="shelf">${tiles}</div>
        <div class="abs" id="line"></div>
        <div class="abs mono" id="flag">${esc(v.year)}</div>
        <div class="abs" id="brk"></div>
        <div class="abs" id="brkL">${tx(c.years)}</div>
        <div id="stamps"><span class="stp" id="stampG">${TICK} ${esc(c.approved)}</span><span class="stp" id="stampA">${esc(c.oldRules)}</span></div>
        <div class="abs" id="sender2">${esc(c.sender2)}</div>
        <div class="abs" id="bubble2">${words(c.dana, "w")}</div>

        <div class="abs" id="wLabel">${esc(c.weights)}</div>
        <div class="abs" id="wbox">${wb("wd", false, "wsh")}</div>

        <div class="abs" id="diag">
          <div class="dhead"><i class="memo"><b></b><b></b><b></b></i><div class="dbars"><i></i><i></i></div></div>
          <div class="drow" id="dr1"><span>${esc(c.row1)}</span><i class="tk" id="dt1">${TICK}</i></div>
          <div class="drow" id="dr2"><span>${esc(c.row2)}</span><i class="tk x" id="dt2">${CROSS}</i></div>
        </div>
        <div id="gapWrap"><span class="stp" id="gapS">${esc(c.gap)}</span></div>

        <div id="cols">
          <div class="col" id="colW">
            <div class="ch">${esc(c.weights)}</div>
            ${ring("ring", 0)}
            <div id="wbC">${wb("", true, "")}</div>
            ${strip("stripW")}
            <i id="dash"></i><span id="qm">?</span>
            <div class="ans amb" id="ansW">${esc(c.retrain)}</div>
            <div class="src red" id="srcW">${esc(c.noSource)}</div>
          </div>
          <div class="col" id="colD">
            <div class="ch">${esc(c.docs)}</div>
            <div class="csub">${tx(c.ragSub)}</div>
            <div class="mbox">${[[38, 34], [76, 34], [114, 34], [38, 66], [76, 66], [114, 66]].map(([x, y]) => `<i style="left:${x}px;top:${y}px"></i>`).join("")}</div>
            <i class="conn"></i>
            <div class="slot" id="slot"></div>
            ${doc("docOld", "")}
            ${doc("docNew", "new")}
            ${strip("stripD")}
            <i id="gline"></i>
            <div class="ans gr" id="ansD">${esc(c.swap)}</div>
            <div class="src gr" id="srcD">${esc(c.cites)} <i class="tk">${TICK}</i></div>
          </div>
        </div>
        <div class="abs doc tk2 tok" id="tokA"><i class="b"></i><i class="b hl"></i><i class="b s"></i><u></u></div>
        <div class="abs doc tk2 tok" id="tokB"><i class="b"></i><i class="b hl"></i><i class="b s"></i><u></u></div>

        <div class="abs" id="mini">
          ${miniTiles}
          <i id="mLine"></i><span class="mono" id="mFlag">${esc(v.year)}</span><i id="mBrk"></i>
          <span id="mYears">${tx(c.years)}</span>
        </div>
        <div id="cards">
          <div class="fc" id="fcA">
            <div class="fct"><div class="icoA">${ring("", 300)}<div class="ib"><i></i><i></i><i></i></div></div><b>${esc(c.cardA)}</b></div>
            <div class="fcl"><span>${esc(c.cardA1)}</span> · <span class="red">${esc(c.cardA2)}</span></div>
          </div>
          <div class="fc g" id="fcB">
            <div class="fct"><div class="icoB">${doc("", "new")}</div><b>${esc(c.cardB)}</b></div>
            <div class="fcl"><span>${esc(c.cardB1)}</span> · <span>${esc(c.cardB2)} <i class="tk">${TICK}</i></span></div>
          </div>
        </div>
        <div class="abs" id="remedy">
          <small>${esc(c.remedy)}</small>
          <div class="rrow" id="rm1">${esc(c.r1a)} <i>${AR}</i> <span class="gr">${esc(c.r1b)}</span></div>
          <div class="rrow" id="rm2">${esc(c.r2a)} <i>${AR}</i> ${tx(c.r2b)}</div>
        </div>
        <div class="abs" id="ask">${esc(c.ask)}</div>
        <div class="abs" id="meta">
          <span class="chip">${iso(c.course)}</span>
          <span class="url">${esc(v.url)}</span>
          <span class="draft">${esc(c.free)}<br>${esc(c.draft)}</span>
        </div>

        <div class="rail"><span class="rail-fill" id="railFill"></span></div>
      </div>
    </div>
    <script>
      const D = ${D}, STILL = ${STILL}, HEADS = ${JSON.stringify(HEADS)};
      const TILES = ${JSON.stringify(TILES.map((t) => ({ id: t.id, col: t.col, row: t.row, cx: +t.cx.toFixed(1), cy: t.cy, amber: t.amber, dx: t.dx, dy: t.dy })))};
      const tl = gsap.timeline({ paused: true });
      const inn = "power3.out", out = "power2.in";
      const show = (sel, t, from = { y: 24 }, dur = 0.4) => tl.fromTo(sel, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: dur, ease: inn }, t);
      const hide = (sel, t, dur = 0.25) => tl.to(sel, { opacity: 0, duration: dur, ease: out }, t);
      const stampIn = (sel, t, rot) => tl.fromTo(sel, { opacity: 0, scale: 1.25, rotation: rot * 4 }, { opacity: 1, scale: 1, rotation: rot, duration: 0.35, ease: "back.out(2)" }, t);
      // Background comes to rest with the final frame; the rail runs to the last frame.
      tl.fromTo("#bgGlow", { x: 0, y: 0 }, { x: ${rtl ? 300 : -300}, y: 380, duration: STILL, ease: "sine.inOut" }, 0);
      tl.fromTo("#bgGrid", { y: 0 }, { y: 44, duration: STILL, ease: "none" }, 0);
      tl.fromTo("#railFill", { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      tl.set("#tag", { opacity: 1 }, 0);

      for (const [k, a, b, pd] of HEADS) {
        tl.set("#" + k, { opacity: 1 }, a);
        if (pd) {
          tl.fromTo("#" + k + " .pa .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
          tl.fromTo("#" + k + " .pb .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + pd);
        } else {
          tl.fromTo("#" + k + " .w", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: inn, stagger: 0.06 }, a + 0.05);
        }
        if (b !== null) tl.to("#" + k, { opacity: 0, duration: 0.22, ease: out }, b - 0.24);
      }

      const row0 = TILES.filter((t) => t.row === 0).map((t) => "#" + t.id);
      // 1 - Faisal's message, readable on the first frame; the red stamp is the problem cue.
      tl.fromTo("#bubble1", { opacity: 0.9 }, { opacity: 1, duration: 0.3 }, 0);
      tl.fromTo("#stamp1", { opacity: 0, scale: 1.3, rotation: ${-3 * sgn} }, { opacity: 1, scale: 1, rotation: ${-3 * sgn}, duration: 0.25, ease: "back.out(2.5)" }, 1.0);
      tl.fromTo("#hookCol", { x: 0 }, { x: 6, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 1.2);
      hide(["#sender1", "#bubble1", "#stamp1"], 5.1, 0.3);
      // 2 - the shelf as Faisal sees it: the row rises, two more rows pop in from the oldest side
      tl.fromTo(row0, { opacity: 1, y: ${HOOKDY} }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.inOut" }, 5.45);
      TILES.filter((t) => t.row > 0).forEach((t) => {
        tl.fromTo("#" + t.id, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 5.95 + t.col * 0.05 + (t.row - 1) * 0.04);
      });
      tl.fromTo("#brk", { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.35, ease: inn }, 6.6);
      show("#brkL", 6.75, { y: 12 }, 0.3);
      stampIn("#stampG", 7.2, ${-6 * sgn});
      // 3 - Dana's first question draws a line across the shelf
      show("#sender2", 9.05, { y: -12 }, 0.3);
      show("#bubble2", 9.1, { y: -40 }, 0.35);
      tl.fromTo("#bubble2 .w", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: inn, stagger: 0.15 }, 9.15);
      show("#flag", 10.6, { y: 10 }, 0.25);
      tl.fromTo("#line", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.5, ease: "power1.inOut" }, 10.6);
      tl.fromTo(["#line", "#flag"], { boxShadow: "0 0 0px 0px rgba(${rgb(v.color)}, 0)" }, { boxShadow: "0 0 26px 8px rgba(${rgb(v.color)}, 0.75)", duration: 0.35, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 11.15);
      hide(["#bubble2", "#sender2"], 13.12);
      // 4 - still approved, but many cite old rules: the amber wash runs back from the line
      tl.fromTo("#wash", { x: ${rtl ? LINE_X : LINE_X - 220} }, { x: ${rtl ? W - SX - 110 : SX - 110}, duration: 1.3, ease: "none" }, 14.0);
      tl.to("#wash", { opacity: 1, duration: 0.2 }, 14.0);
      tl.to("#wash", { opacity: 0, duration: 0.25 }, 15.1);
      TILES.filter((t) => t.amber).forEach((t) => {
        const at = 14.05 + (${LINE_AFTER - 1} - t.col) * 0.15 + t.row * 0.03;
        tl.to("#" + t.id, { scaleX: 0, duration: 0.12, ease: "power1.in" }, at);
        tl.set("#" + t.id + " .am", { opacity: 1 }, at + 0.12);
        tl.to("#" + t.id, { scaleX: 1, duration: 0.16, ease: "power1.out" }, at + 0.12);
      });
      stampIn("#stampA", 15.4, ${5 * sgn});
      // 5 - what the plan would do: every memo, amber ones too, goes into the weights; the lock shuts
      hide(["#stampG", "#stampA", "#brk", "#brkL", "#line", "#flag"], 17.34);
      TILES.forEach((t) => {
        tl.to("#" + t.id, { x: 540 + 0.6 * (t.cx - 540) - t.cx, y: 380 + 0.6 * (t.cy - ${SY}) - t.cy, scale: 0.6, duration: 0.45, ease: "power2.inOut" }, 17.65);
      });
      show("#wbox", 17.8, { y: 40 }, 0.4);
      show("#wLabel", 17.95, { y: 16 }, 0.3);
      gsap.set("#wsh", { y: -16 });
      TILES.forEach((t, i) => {
        const at = 18.2 + i * 0.035, id = "#" + t.id;
        tl.to(id, { x: t.dx - t.cx, duration: 0.5, ease: "power1.inOut" }, at);
        tl.to(id, { y: t.dy - t.cy, scale: 0.22, duration: 0.5, ease: "power2.in" }, at);
        tl.to(id, { opacity: 0, duration: 0.1 }, at + 0.42);
        tl.to("#wd" + i, { backgroundColor: t.amber ? "#f2b84b" : "${v.color}", duration: 0.12 }, at + 0.44);
        tl.fromTo("#wd" + i, { scale: 1.6 }, { scale: 1, duration: 0.25, ease: "power2.out", immediateRender: false }, at + 0.44);
      });
      tl.to(["#wbox", "#wLabel"], { y: -120, duration: 0.35, ease: "power2.inOut" }, 19.95);
      tl.to("#wsh", { y: 0, duration: 0.12, ease: "power3.in" }, 20.4);
      tl.fromTo("#wbox .plock", { scale: 1.35 }, { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, 20.5);
      TILES.forEach((t, i) => { if (t.amber) tl.to("#wd" + i, { scale: 1.5, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 20.62); });
      // 6 - the diagnosis: the locked box parks, small and dim
      hide("#wLabel", 21.15);
      tl.to("#wbox", { y: ${1150 - (BY + BH / 2)}, scale: 0.22, opacity: 0.35, duration: 0.45, ease: "power2.inOut" }, 21.4);
      show("#diag", 21.7, { y: 50 }, 0.4);
      show("#dr1", 22.4, { y: 14 }, 0.3);
      tl.fromTo("#dt1", { opacity: 0, scale: 0, rotation: -40 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.35, ease: "back.out(2.5)" }, 22.6);
      show("#dr2", 23.4, { y: 14 }, 0.3);
      tl.fromTo("#dt2", { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 23.6);
      tl.fromTo("#diag", { x: 0 }, { x: 8, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut", immediateRender: false }, 23.8);
      stampIn("#gapS", 24.6, ${-3 * sgn});
      hide(["#diag", "#gapS"], 25.92);
      // 7 - the proof, part 1: one new policy drops into both columns
      const cxW = ${mx(72 + CW / 2)}, slotX = ${mx(72 + CW + 48, CW) + (rtl ? CW - 321 : 321)};
      hide("#wbox", 26.2, 0.3);
      show("#colW", 26.35, { y: 24 }, 0.4);
      show("#colD", 26.5, { y: 24 }, 0.4);
      tl.fromTo("#wbC", { x: 540 - cxW, y: ${1150 - (CT + MZ)}, scale: 0.73, opacity: 0.4 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "power2.inOut" }, 26.4);
      show(["#tokA", "#tokB"], 26.7, { y: -16, scale: 0.6 }, 0.3);
      tl.to("#tokA", { x: cxW - 540, y: ${CT + MZ - 51 - 55 - 386}, duration: 0.45, ease: "power2.in" }, 27.8);
      tl.to("#tokB", { x: slotX - 540, y: ${CT + MZ - 386}, scale: 1.9, duration: 0.45, ease: "power2.in" }, 27.8);
      // weights: it bounces off the lock, and the slow retrain loop starts
      tl.to("#tokA", { x: cxW - 540 + ${-sgn * 110}, y: ${CT + MZ - 51 - 150 - 386}, rotation: ${-sgn * 50}, opacity: 0, duration: 0.45, ease: "power1.out" }, 28.25);
      tl.fromTo("#wbC", { x: 0 }, { x: 5, duration: 0.05, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 28.25);
      const ringS = { a: 0 }, arc = document.getElementById("ringArc"), head = document.getElementById("ringHead");
      const ringU = () => { arc.style.setProperty("--a", ringS.a); head.style.transform = "rotate(" + ringS.a + "deg)"; head.style.opacity = ringS.a > 4 ? 1 : 0; };
      tl.to(ringS, { a: 318, duration: 1.6, ease: "power3.inOut", onUpdate: ringU }, 28.3);
      show("#ansW", 29.6, { y: 14 }, 0.3);
      tl.fromTo("#ring", { rotation: 0 }, { rotation: 150, duration: 9.7, ease: "none" }, 29.9);
      // documents: the old one slides out, the new one clicks in; the model box does not change
      tl.to("#docOld", { y: 60, opacity: 0, duration: 0.25, ease: out }, 28.1);
      tl.set("#tokB", { opacity: 0 }, 28.25);
      tl.fromTo("#docNew", { opacity: 1, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false }, 28.25);
      tl.fromTo("#slot", { boxShadow: "0 0 0px 0px rgba(108,196,160,0)", borderColor: "#7d838e" }, { boxShadow: "0 0 30px 10px rgba(108,196,160,0.7)", borderColor: "#6cc4a0", duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 28.3);
      show("#ansD", 28.6, { y: 14 }, 0.3);
      // 8 - the proof, part 2: where did the answer come from?
      show(["#stripW", "#stripD"], 32.2, { y: -34 }, 0.35);
      tl.fromTo("#dash", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: "none" }, 33.0);
      tl.fromTo("#qm", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, 33.3);
      show("#srcW", 33.4, { y: 14 }, 0.3);
      tl.fromTo("#gline", { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: "none" }, 33.8);
      tl.to("#docNew .hl", { backgroundColor: "#6cc4a0", duration: 0.2 }, 34.1);
      tl.fromTo("#docNew .hl", { scaleX: 0.3 }, { scaleX: 1, duration: 0.3, ease: inn, immediateRender: false }, 34.1);
      tl.to("#docNew .lit", { opacity: 1, duration: 0.2 }, 34.2);
      show("#srcD", 34.3, { y: 14 }, 0.3);
      // 9 - the sting: the columns step back
      tl.to("#cols", { scale: 0.9, y: 30, opacity: 0.6, duration: 0.4, ease: "power2.inOut" }, 35.8);
      // 10 - the final frame: built by 42.6, then still
      show("#mini", 40.3, { x: ${-sgn * 60}, y: 0 }, 0.4);
      tl.to("#cols", { scale: 0.5, y: -190, opacity: 0, duration: 0.3, ease: out }, 40.5);
      show("#fcA", 40.8, { y: 30 }, 0.35);
      show("#fcB", 40.95, { y: 30 }, 0.35);
      show("#remedy", 41.4, { y: 24 }, 0.35);
      show("#rm1", 41.55, { y: 10 }, 0.3);
      show("#rm2", 41.8, { y: 10 }, 0.3);
      show("#ask", 42.0, { y: 20 }, 0.3);
      show("#meta", 42.3, { y: 0 }, 0.28);

      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
}

// Captions (.srt): the on-screen text, cue by cue.
export function srt(v, lang) {
  const c = v[lang], AR = lang === "ar" ? "←" : "→", COMMA = lang === "ar" ? "،" : ",";
  const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const extra = {
    h2: () => `${c.h2}\n${c.years} · ${TICK} ${c.approved}`,
    h4: () => `${c.h4a} ${c.h4b}\n${TICK} ${c.approved} · ${c.oldRules}`,
    h5: () => `${c.h5}\n${c.weights}`,
    h6: () => `${c.h6}\n${c.row1} ${TICK} · ${c.row2} ${CROSS}\n${c.gap}`,
    h7: () => `${c.h7}\n${c.weights}: ${c.retrain} · ${c.docs}${COMMA} ${c.ragSub}: ${c.swap}`,
    h8: () => `${c.h8}\n${c.weights}: ${c.noSource} · ${c.docs}: ${c.cites} ${TICK}`,
    h9: () => `${c.h9a} ${c.h9b}`,
  };
  const cues = [[0.1, 5.3, `${c.sender1}: ${c.quote}\n${c.stamp1}`]];
  for (const [k, a, b] of HEADS) {
    if (k === "h4") cues.push([9.1, 13.3, `${c.sender2}: ${c.dana}`]);
    if (k === "h10") {
      cues.push([a + 0.05, 42.4, c.rule]);
      cues.push([42.5, 44.9, `${c.cardA}: ${c.cardA1} · ${c.cardA2}\n${c.cardB}: ${c.cardB1} · ${c.cardB2} ${TICK}`]);
      cues.push([45.0, D - 0.2, `${c.remedy} ${c.r1a} ${AR} ${c.r1b} · ${c.r2a} ${AR} ${c.r2b}\n${c.ask}`]);
      continue;
    }
    cues.push([a + 0.05, b - 0.1, extra[k]()]);
  }
  return cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join("\n");
}

// Cover: Faisal's message with the red stamp under it.
export const coverAt = 3.2;

// Voice-over segments: the narration in the JSON has one line per segment (seconds, silent cut).
export const SEGMENTS = [0, 5.4, 9, 13.4, 17.6, 21.4, 26.2, 31.2, 35.8, 39.6, 42.6, 49.6];
