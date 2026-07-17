/**
 * PWA用アイコンPNGを外部依存なしで生成する。
 * 時計モチーフ(リング + 針)をインディゴ背景に描画する。
 *   node scripts/gen-icons.mjs
 */
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- PNG encoding ---------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter: none
    rgba.copy(raw, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---------- drawing ---------- */

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
// 1pxのなだらかな境界でアンチエイリアスする
const coverage = (distance, edge, feather) => clamp01((edge - distance) / feather + 0.5);

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq === 0 ? 0 : clamp01(((px - x1) * dx + (py - y1) * dy) / lengthSq);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function drawIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const c = size / 2;
  const feather = Math.max(1, size / 256);

  // 時計の形状パラメータ(サイズ比)
  const ringOuter = size * 0.335;
  const ringWidth = size * 0.058;
  const handWidth = size * 0.052;
  // 10時10分を指す針
  const hourAngle = ((-60 - 90) * Math.PI) / 180;
  const minuteAngle = ((60 - 90) * Math.PI) / 180;
  const hourLen = ringOuter * 0.52;
  const minuteLen = ringOuter * 0.74;
  const hx = c + Math.cos(hourAngle) * hourLen;
  const hy = c + Math.sin(hourAngle) * hourLen;
  const mx = c + Math.cos(minuteAngle) * minuteLen;
  const my = c + Math.sin(minuteAngle) * minuteLen;

  for (let y = 0; y < size; y++) {
    // 背景: 上から下へインディゴのグラデーション
    const t = y / size;
    const bg = [
      Math.round(lerp(0x63, 0x43, t)),
      Math.round(lerp(0x66, 0x38, t)),
      Math.round(lerp(0xf1, 0xca, t)),
    ];
    for (let x = 0; x < size; x++) {
      const distCenter = Math.hypot(x - c, y - c);
      // リング(白)
      let white = coverage(
        Math.abs(distCenter - (ringOuter - ringWidth / 2)),
        ringWidth / 2,
        feather,
      );
      // 針(白)
      white = Math.max(
        white,
        coverage(distToSegment(x, y, c, c, hx, hy), handWidth / 2, feather),
        coverage(distToSegment(x, y, c, c, mx, my), handWidth / 2, feather),
        coverage(distCenter, handWidth * 0.75, feather), // 中心のドット
      );
      const offset = (y * size + x) * 4;
      rgba[offset] = Math.round(lerp(bg[0], 255, white));
      rgba[offset + 1] = Math.round(lerp(bg[1], 255, white));
      rgba[offset + 2] = Math.round(lerp(bg[2], 255, white));
      rgba[offset + 3] = 255;
    }
  }
  return encodePng(size, size, rgba);
}

/* ---------- output ---------- */

const outDir = join(root, "public", "icons");
mkdirSync(outDir, { recursive: true });
for (const [file, size] of [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon.png", 180],
]) {
  writeFileSync(join(outDir, file), drawIcon(size));
  console.log(`generated icons/${file} (${size}x${size})`);
}
