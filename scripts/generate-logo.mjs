// Generates the neon "H" logo: orange-white glow, stacked line strokes, black background.
// usage: node scripts/generate-logo.mjs <path to the sharp package> <out dir>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require(process.argv[2]);
const out = process.argv[3];
fs.mkdirSync(out, { recursive: true });

// H geometry in a 100x100 box
const H = "M30 22 V78 M70 22 V78 M30 50 H70";

function mark({ x, y, s, detail }) {
  const k = s / 100; // stroke widths scale with size
  const g = (d, attrs) => `<path d="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
  const t = `transform="translate(${x} ${y}) scale(${k})"`;
  const layers = [];
  // outer haze
  layers.push(`<g ${t} filter="url(#haze)">${g(H, `stroke="#ff6a00" stroke-width="14" opacity="0.55"`)}</g>`);
  if (detail) {
    // stacked offset lines: neon tubes traced several times
    const offsets = [-6, -3.6, 3.6, 6];
    offsets.forEach((o, i) => {
      const op = [0.35, 0.6, 0.6, 0.35][i];
      layers.push(`<g transform="translate(${x + o * k} ${y + o * k * 0.9}) scale(${k})">${g(H, `stroke="#ff8a1f" stroke-width="0.9" opacity="${op}"`)}</g>`);
    });
  }
  // tube body
  layers.push(`<g ${t} filter="url(#glow)">${g(H, `stroke="#ff7a12" stroke-width="${detail ? 6.5 : 11}"`)}</g>`);
  // hot white core
  layers.push(`<g ${t} filter="url(#soft)">${g(H, `stroke="#fff4e6" stroke-width="${detail ? 2.4 : 4.5}"`)}</g>`);
  return layers.join("\n");
}

function scanlines(w, h, gap, opacity) {
  let s = "";
  for (let yy = 0; yy < h; yy += gap) s += `<rect x="0" y="${yy}" width="${w}" height="1" fill="#ff7a12" opacity="${opacity}"/>`;
  return s;
}

function svg({ w, h, markSize, detail, lines }) {
  const x = (w - markSize) / 2;
  const y = (h - markSize) / 2;
  const blur = (v) => v; // filters run inside the scaled 100x100 group
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <filter id="haze" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur(7)}"/></filter>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur(1.6)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur(0.35)}"/></filter>
  <radialGradient id="vignette" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#0d0603"/><stop offset="100%" stop-color="#000"/></radialGradient>
</defs>
<rect width="${w}" height="${h}" fill="url(#vignette)"/>
${lines ? scanlines(w, h, Math.max(3, Math.round(h / 160)), 0.06) : ""}
${mark({ x, y, s: markSize, detail })}
</svg>`;
}

const variants = [
  { name: "logo-1024", w: 1024, h: 1024, markSize: 1024, detail: true, lines: true },
  { name: "icon-512", w: 512, h: 512, markSize: 512, detail: true, lines: true },
  { name: "apple-icon-180", w: 180, h: 180, markSize: 180, detail: false, lines: false },
  { name: "fav-48", w: 48, h: 48, markSize: 52, detail: false, lines: false },
  { name: "fav-32", w: 32, h: 32, markSize: 36, detail: false, lines: false },
  { name: "fav-16", w: 16, h: 16, markSize: 19, detail: false, lines: false },
  { name: "og-1200x630", w: 1200, h: 630, markSize: 560, detail: true, lines: true },
];

for (const v of variants) {
  const src = svg(v);
  if (v.name === "logo-1024") fs.writeFileSync(path.join(out, "logo.svg"), src);
  await sharp(Buffer.from(src)).png().toFile(path.join(out, `${v.name}.png`));
}

// favicon.ico with embedded PNG entries
const pngs = [16, 32, 48].map((s) => ({ s, buf: fs.readFileSync(path.join(out, `fav-${s}.png`)) }));
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach(({ s, buf }, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1); header.writeUInt8(0, e + 2); header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(buf.length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += buf.length;
});
fs.writeFileSync(path.join(out, "favicon.ico"), Buffer.concat([header, ...pngs.map((p) => p.buf)]));
console.log(fs.readdirSync(out).join(" "));
