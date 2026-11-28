// build/icon.ico üretir: mavi blueprint zemin üzerinde beyaz çizgili kahve fincanı.
// Harici bağımlılık yok: şekiller mesafe fonksiyonlarıyla çizilir, PNG ve ICO elle kodlanır.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const LINE = [231, 240, 249];
const TOP = [42, 88, 166], BOT = [24, 51, 107];

const len = (x, y) => Math.hypot(x, y);
const sdBox = (px, py, cx, cy, hx, hy) => {
  const dx = Math.abs(px - cx) - hx, dy = Math.abs(py - cy) - hy;
  return len(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
};
// Elips için gradyanla ölçeklenmiş yaklaşık mesafe: kenar boyunca çizgi kalınlığı sabit kalır.
const sdEllipse = (px, py, cx, cy, rx, ry) => {
  const x = px - cx, y = py - cy;
  const k0 = len(x / rx, y / ry), k1 = len(x / (rx * rx), y / (ry * ry));
  return k1 === 0 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
};
const sdRoundRect = (px, py, r) => sdBox(px, py, 0.5, 0.5, 0.5 - r, 0.5 - r) - r;

// Bir noktanın rengini (RGBA, 0-1 alfa) verir.
function shade(x, y, size) {
  const bg = sdRoundRect(x, y, 0.2);
  if (bg > 0) return [0, 0, 0, 0];
  const t = (x + y) / 2;
  let c = TOP.map((v, k) => v + (BOT[k] - v) * t);
  const over = (a) => { c = c.map((v, k) => v + (LINE[k] - v) * a); };

  if (size >= 48) { // ince ızgara, küçük boyutta gürültü olur
    const g = 1 / 8, gw = 0.6 / size;
    if (Math.abs(((x + g / 2) % g) - g / 2) < gw || Math.abs(((y + g / 2) % g) - g / 2) < gw) over(0.14);
  }
  const w = Math.max(0.035, 1.6 / size); // çizgi kalınlığı küçük boyutta kalınlaşır
  const stroke = (d) => { if (Math.abs(d) < w / 2) over(1); };

  // gövde: üstte dikdörtgen, altta yarım elips; dikdörtgen elipsin içine taşar ki birleşim yerinde çizgi kalmasın
  const body = Math.min(sdBox(x, y, 0.45, 0.515, 0.21, 0.115), y >= 0.6 ? sdEllipse(x, y, 0.45, 0.6, 0.21, 0.16) : 1);
  if (body < 0) over(0.13);
  stroke(body);
  stroke(sdEllipse(x, y, 0.45, 0.4, 0.21, 0.05));
  if (x > 0.66) stroke(len(x - 0.7, y - 0.54) - 0.085);
  stroke(sdEllipse(x, y, 0.45, 0.84, 0.3, 0.035));
  for (const sx of [0.37, 0.45, 0.53]) {
    if (y > 0.15 && y < 0.32) { const cx = sx + 0.025 * Math.sin(y * 34); if (Math.abs(x - cx) < w / 2) over(0.9); }
  }
  return [...c, 1];
}

function render(size) {
  const SS = 4, px = Buffer.alloc(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sj = 0; sj < SS; sj++) for (let si = 0; si < SS; si++) {
      const [cr, cg, cb, ca] = shade((i + (si + 0.5) / SS) / size, (j + (sj + 0.5) / SS) / size, size);
      r += cr * ca; g += cg * ca; b += cb * ca; a += ca;
    }
    const o = (j * size + i) * 4, n = SS * SS;
    px[o] = a ? Math.round(r / a) : 0; px[o + 1] = a ? Math.round(g / a) : 0; px[o + 2] = a ? Math.round(b / a) : 0; px[o + 3] = Math.round(a / n * 255);
  }
  return px;
}

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const v of buf) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(size, px) {
  const chunk = (type, data) => {
    const t = Buffer.from(type), l = Buffer.alloc(4), c = Buffer.alloc(4);
    l.writeUInt32BE(data.length); c.writeUInt32BE(crc32(Buffer.concat([t, data])));
    return Buffer.concat([l, t, data, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let j = 0; j < size; j++) px.copy(raw, j * (size * 4 + 1) + 1, j * size * 4, (j + 1) * size * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const sizes = [16, 24, 32, 48, 64, 128, 256];
const pngs = sizes.map((s) => png(s, render(s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let off = head.length;
sizes.forEach((s, k) => {
  const e = 6 + k * 16;
  head[e] = s === 256 ? 0 : s; head[e + 1] = s === 256 ? 0 : s;
  head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(pngs[k].length, e + 8); head.writeUInt32LE(off, e + 12);
  off += pngs[k].length;
});
const out = path.join(__dirname, '..', 'build');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'icon.ico'), Buffer.concat([head, ...pngs]));
fs.writeFileSync(path.join(out, 'icon.png'), pngs[sizes.indexOf(256)]);
console.log('build/icon.ico yazıldı:', sizes.join(', '), 'px');
