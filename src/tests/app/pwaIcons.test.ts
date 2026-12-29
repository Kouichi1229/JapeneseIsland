import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import zlib from 'node:zlib';
import manifest from '@/app/manifest';

interface DecodedPng {
  width: number;
  height: number;
  /** RGBA，每像素 4 bytes。 */
  px: Buffer;
}

/** 只支援本專案圖示使用的 8-bit RGBA、非交錯 PNG。 */
function decodePng(file: string): DecodedPng {
  const buffer = readFileSync(file);
  let offset = 8;
  let width = 0;
  let height = 0;
  const idat: Buffer[] = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    if (type === 'IHDR') {
      width = buffer.readUInt32BE(offset + 8);
      height = buffer.readUInt32BE(offset + 12);
      assert.equal(buffer[offset + 16], 8, `${file} 應為 8-bit`);
      assert.equal(buffer[offset + 17], 6, `${file} 應為 RGBA`);
      assert.equal(buffer[offset + 20], 0, `${file} 不應交錯`);
    } else if (type === 'IDAT') {
      idat.push(buffer.subarray(offset + 8, offset + 8 + length));
    }
    offset += 12 + length;
  }

  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  const px = Buffer.alloc(width * height * 4);
  let pos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[pos++];
    const line = raw.subarray(pos, pos + stride);
    pos += stride;
    const row = px.subarray(y * stride, (y + 1) * stride);
    const previous = y > 0 ? px.subarray((y - 1) * stride, y * stride) : null;
    for (let i = 0; i < stride; i++) {
      const left = i >= 4 ? row[i - 4] : 0;
      const up = previous ? previous[i] : 0;
      const upLeft = previous && i >= 4 ? previous[i - 4] : 0;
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
  }
  return { width, height, px };
}

function pixel({ width, px }: DecodedPng, x: number, y: number): [number, number, number, number] {
  const i = (y * width + x) * 4;
  return [px[i], px[i + 1], px[i + 2], px[i + 3]];
}

const MASKABLE_ICONS = [
  { src: '/icon-maskable-192.png', size: 192 },
  { src: '/icon-maskable-512.png', size: 512 },
];

describe('PWA 桌面捷徑圖示（滿版 maskable）', () => {
  it('manifest 同時提供 192 與 512 的 maskable 圖示', () => {
    const icons = manifest().icons ?? [];
    for (const { src, size } of MASKABLE_ICONS) {
      const icon = icons.find((item) => item.src === src);
      assert.ok(icon, `manifest 應有 ${src}`);
      assert.equal(icon?.sizes, `${size}x${size}`);
      assert.equal(icon?.type, 'image/png');
      assert.equal(icon?.purpose, 'maskable');
    }
  });

  it('maskable 圖示尺寸正確且整張不透明，不會透出白邊', () => {
    for (const { src, size } of MASKABLE_ICONS) {
      const png = decodePng(resolve(process.cwd(), 'public', src.replace(/^\//, '')));
      assert.equal(png.width, size);
      assert.equal(png.height, size);

      for (let y = 0; y < png.height; y++) {
        for (let x = 0; x < png.width; x++) {
          assert.equal(pixel(png, x, y)[3], 255, `${src} 的 (${x}, ${y}) 不應透明`);
        }
      }

      const corners: Array<[number, number]> = [
        [0, 0],
        [size - 1, 0],
        [0, size - 1],
        [size - 1, size - 1],
      ];
      for (const [x, y] of corners) {
        const [r, g, b] = pixel(png, x, y);
        const distanceFromWhite = Math.max(255 - r, 255 - g, 255 - b);
        assert.ok(distanceFromWhite >= 60, `${src} 的角落 (${x}, ${y}) 仍是近白色（rgb ${r},${g},${b}）`);
      }
    }
  });

  it('圖案填滿整個正方形：四邊都有圖案延伸，不留空白框', () => {
    for (const { src, size } of MASKABLE_ICONS) {
      const png = decodePng(resolve(process.cwd(), 'public', src.replace(/^\//, '')));
      const corner = pixel(png, 0, 0);
      const isFill = (x: number, y: number) => {
        const [r, g, b] = pixel(png, x, y);
        return Math.abs(r - corner[0]) + Math.abs(g - corner[1]) + Math.abs(b - corner[2]) <= 24;
      };

      const edges: Array<{ name: string; points: Array<[number, number]> }> = [
        { name: '上', points: Array.from({ length: size }, (_, x) => [x, 0] as [number, number]) },
        { name: '下', points: Array.from({ length: size }, (_, x) => [x, size - 1] as [number, number]) },
        { name: '左', points: Array.from({ length: size }, (_, y) => [0, y] as [number, number]) },
        { name: '右', points: Array.from({ length: size }, (_, y) => [size - 1, y] as [number, number]) },
      ];
      for (const edge of edges) {
        const artwork = edge.points.filter(([x, y]) => !isFill(x, y)).length;
        const ratio = artwork / edge.points.length;
        assert.ok(ratio >= 0.2, `${src} ${edge.name} 邊的圖案覆蓋率只有 ${(ratio * 100).toFixed(1)}%`);
      }
    }
  });
});
