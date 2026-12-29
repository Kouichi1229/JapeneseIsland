#!/usr/bin/env node
// Re-render the app icon artwork full-bleed so iOS/Android never show a white ring
// inside the rounded mask. Maskable targets are additionally composited onto the
// artwork's own border colour, so the squared edges are opaque all the way out.
// Usage: node scripts/normalize-app-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = resolve(root, 'src/app/icon.png');
const TARGETS = [
  { path: resolve(root, 'src/app/icon.png'), size: 512 },
  { path: resolve(root, 'src/app/apple-icon.png'), size: 180 },
  { path: resolve(root, 'public/icon-192.png'), size: 192 },
  { path: resolve(root, 'public/icon-512.png'), size: 512 },
  { path: resolve(root, 'public/icon-maskable-192.png'), size: 192, background: 'artwork' },
  { path: resolve(root, 'public/icon-maskable-512.png'), size: 512, background: 'artwork' },
];
const ALPHA_THRESHOLD = 8;

function decodePng(file) {
  const buffer = readFileSync(file);
  let offset = 8;
  let width = 0;
  let height = 0;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    if (type === 'IHDR') {
      width = buffer.readUInt32BE(offset + 8);
      height = buffer.readUInt32BE(offset + 12);
      const depth = buffer[offset + 16];
      const colorType = buffer[offset + 17];
      const interlace = buffer[offset + 20];
      if (depth !== 8 || colorType !== 6 || interlace !== 0) {
        throw new Error(`${file}: expected 8-bit RGBA non-interlaced PNG (got depth ${depth}, color ${colorType}, interlace ${interlace})`);
      }
    } else if (type === 'IDAT') {
      idat.push(buffer.subarray(offset + 8, offset + 8 + length));
    }
    offset += 12 + length;
  }

  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  const px = Buffer.alloc(width * height * 4);
  const previous = Buffer.alloc(stride);
  let pos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[pos++];
    const line = raw.subarray(pos, pos + stride);
    pos += stride;
    const row = px.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const left = i >= 4 ? row[i - 4] : 0;
      const up = previous[i];
      const upLeft = i >= 4 ? previous[i - 4] : 0;
      let value = line[i];
      if (filter === 1) value += left;
      else if (filter === 2) value += up;
      else if (filter === 3) value += (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      row[i] = value & 0xff;
    }
    row.copy(previous);
  }
  return { width, height, px };
}

function contentBounds({ width, height, px }) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (px[(y * width + x) * 4 + 3] <= ALPHA_THRESHOLD) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) throw new Error('icon artwork is fully transparent');
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

// Dominant colour of the artwork ring just inside its dark outline. Maskable icons
// reuse it to fill the transparent rounded corners, so the tile reads as one
// continuous artwork instead of a light ring around it.
function artworkFillColor(source, box) {
  const unit = Math.min(box.width, box.height);
  const inset = Math.max(2, Math.round(unit * 0.02));
  const thickness = Math.max(2, Math.round(unit * 0.04));
  const inBand = (value, start) => value >= start && value < start + thickness;
  const buckets = new Map();
  for (let y = box.y; y < box.y + box.height; y++) {
    const inBandY = inBand(y, box.y + inset) || inBand(y, box.y + box.height - inset - thickness);
    for (let x = box.x; x < box.x + box.width; x++) {
      const inBandX = inBand(x, box.x + inset) || inBand(x, box.x + box.width - inset - thickness);
      if (!inBandY && !inBandX) continue;
      const i = (y * source.width + x) * 4;
      if (source.px[i + 3] < 250) continue;
      const key = ((source.px[i] >> 3) << 10) | ((source.px[i + 1] >> 3) << 5) | (source.px[i + 2] >> 3);
      const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
      bucket.count += 1;
      bucket.r += source.px[i];
      bucket.g += source.px[i + 1];
      bucket.b += source.px[i + 2];
      buckets.set(key, bucket);
    }
  }
  let best = null;
  for (const bucket of buckets.values()) {
    if (!best || bucket.count > best.count) best = bucket;
  }
  if (!best) throw new Error('icon artwork has no opaque ring to sample');
  return [Math.round(best.r / best.count), Math.round(best.g / best.count), Math.round(best.b / best.count)];
}

// Area-weighted (box) sampling on premultiplied alpha: sharp when scaling down,
// smooth when scaling up, and free of dark fringes around transparent edges.
// With `background`, the result is composited onto that colour and fully opaque.
function renderCover(source, box, size, background = null) {
  const scale = Math.max(size / box.width, size / box.height);
  const offsetX = (size - box.width * scale) / 2;
  const offsetY = (size - box.height * scale) / 2;
  const out = Buffer.alloc(size * size * 4);
  const clamp = (value) => Math.max(0, Math.min(255, Math.round(value)));

  for (let dy = 0; dy < size; dy++) {
    const sy0 = (dy - offsetY) / scale;
    const sy1 = (dy + 1 - offsetY) / scale;
    const y0 = Math.max(0, Math.floor(sy0));
    const y1 = Math.min(box.height, Math.ceil(sy1));
    for (let dx = 0; dx < size; dx++) {
      const sx0 = (dx - offsetX) / scale;
      const sx1 = (dx + 1 - offsetX) / scale;
      const x0 = Math.max(0, Math.floor(sx0));
      const x1 = Math.min(box.width, Math.ceil(sx1));
      let r = 0;
      let g = 0;
      let b = 0;
      let alpha = 0;
      let area = 0;
      for (let y = y0; y < y1; y++) {
        const weightY = Math.min(y + 1, sy1) - Math.max(y, sy0);
        if (weightY <= 0) continue;
        for (let x = x0; x < x1; x++) {
          const weightX = Math.min(x + 1, sx1) - Math.max(x, sx0);
          if (weightX <= 0) continue;
          const weight = weightX * weightY;
          const i = ((box.y + y) * source.width + (box.x + x)) * 4;
          const a = source.px[i + 3] / 255;
          r += source.px[i] * a * weight;
          g += source.px[i + 1] * a * weight;
          b += source.px[i + 2] * a * weight;
          alpha += a * weight;
          area += weight;
        }
      }
      const o = (dy * size + dx) * 4;
      if (area > 0 && alpha > 0) {
        const coverage = alpha / area;
        if (background) {
          out[o] = clamp((r / alpha) * coverage + background[0] * (1 - coverage));
          out[o + 1] = clamp((g / alpha) * coverage + background[1] * (1 - coverage));
          out[o + 2] = clamp((b / alpha) * coverage + background[2] * (1 - coverage));
          out[o + 3] = 255;
        } else {
          out[o] = clamp(r / alpha);
          out[o + 1] = clamp(g / alpha);
          out[o + 2] = clamp(b / alpha);
          out[o + 3] = clamp(coverage * 255);
        }
      } else if (background) {
        out[o] = background[0];
        out[o + 1] = background[1];
        out[o + 2] = background[2];
        out[o + 3] = 255;
      }
    }
  }
  return out;
}

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function encodePng(px, size) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    px.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const source = decodePng(SOURCE);
const box = contentBounds(source);
const artworkFill = artworkFillColor(source, box);
console.log(`source ${SOURCE}: ${source.width}x${source.height}, artwork ${box.width}x${box.height} at (${box.x}, ${box.y})`);
console.log(`artwork edge colour: rgb(${artworkFill.join(', ')})`);

for (const target of TARGETS) {
  const background = target.background === 'artwork' ? artworkFill : null;
  writeFileSync(target.path, encodePng(renderCover(source, box, target.size, background), target.size));
  console.log(`wrote ${target.path} (${target.size}x${target.size}, full-bleed${background ? ', opaque maskable' : ''})`);
}
