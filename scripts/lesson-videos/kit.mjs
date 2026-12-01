// Shared helpers for the lesson videos (scripts/build-lesson-videos.mjs and scripts/lesson-videos/<id>.mjs).
export const W = 1080, H = 1350;

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`; };
// Only the number itself goes in a left-to-right isolate: punctuation after it ("0.1%.",
// "90%،") stays outside, so in Arabic it lands on the reading side, not after the digits.
export const isoNum = (w) => w.replace(/[\d][\d,.]*%?/, (n) => {
  const m = n.match(/^(.*?)([.,]*)$/);
  return `<bdi dir="ltr">${m[1]}</bdi>${m[2]}`;
});
// Whole words only (never letters), so Arabic letters stay joined. Numbers take the accent colour.
export const words = (s, cls) => esc(s).split(/\s+/).map((w) => {
  const num = /\d/.test(w);
  return `<span class="${cls}${num ? " num" : ""}">${num ? isoNum(w) : w}</span>`;
}).join(" ");
export const iso = (s) => esc(s).split(/(\s+)/).map((w) => (/\d/.test(w) ? isoNum(w) : w)).join("");

