/**
 * 戀愛心動島 24 張 2D 立繪去背：`public/images/love/{id}_{emotion}.png`。
 *
 * 六位角色 × normal／blush／surprise／sad；sad 原始檔為白底 JPG，會一併轉成
 * 透明 PNG。演算法從四個角落 Flood-Fill 連通區域，只清除「與畫布邊緣相連」
 * 的白色背景；被人物輪廓包圍的白色衣服、眼白與高光不會被連通，因此不會誤刪。
 * 最後對輪廓外緣 1px 做 alpha 柔化，消除疊在 3D 場景上的白邊。
 *
 * 用法：npm run portraits:love-bg
 */
import sharp from 'sharp';
import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DIR = 'public/images/love';
const NPCS = ['haru', 'momo', 'ren', 'kotoha', 'shion', 'reina'];
const EMOTIONS = ['normal', 'blush', 'surprise', 'sad'];

/** 純白判定：JPEG 背景會有少量壓縮雜訊，因此容許 12 階色偏。 */
const WHITE_MIN = 243;
const WHITE_SPREAD = 14;
const ALPHA_BACKGROUND = 24;
const FEATHER_WHITE = 232;

function isBackground(r, g, b, a) {
  if (a <= ALPHA_BACKGROUND) return true;
  // 只把完全不透明的白像素視為背景；半透明邊緣留給 softenEdge，避免重跑時逐次侵蝕輪廓。
  if (a < 250) return false;
  if (Math.min(r, g, b) < WHITE_MIN) return false;
  return Math.max(r, g, b) - Math.min(r, g, b) <= WHITE_SPREAD;
}

function floodFillBackground(data, width, height) {
  const mask = new Uint8Array(width * height);
  const queue = [];
  const push = (x, y) => {
    const index = y * width + x;
    if (mask[index]) return;
    const offset = index * 4;
    if (!isBackground(data[offset], data[offset + 1], data[offset + 2], data[offset + 3])) return;
    mask[index] = 1;
    queue.push(index);
  };
  for (let x = 0; x < width; x += 1) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y);
    push(width - 1, y);
  }
  for (let head = 0; head < queue.length; head += 1) {
    const index = queue[head];
    const x = index % width;
    const y = (index - x) / width;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }
  return mask;
}

function softenEdge(data, mask, width, height) {
  const neighbors = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      if (mask[index]) continue;
      let touchesBackground = false;
      for (const [dx, dy] of neighbors) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (mask[ny * width + nx]) {
          touchesBackground = true;
          break;
        }
      }
      if (!touchesBackground) continue;
      const offset = index * 4;
      if (data[offset + 3] < 250) continue;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const whiteness = Math.max(r, g, b);
      if (Math.min(r, g, b) < FEATHER_WHITE) continue;
      // 白邊像素原本是人物與白背景的混色，依亮度等比降低 alpha，
      // 保留人物輪廓卻不再留下一圈實心白線。
      const keep = Math.max(0, Math.min(1, (255 - whiteness) / (255 - FEATHER_WHITE)));
      data[offset + 3] = Math.round(data[offset + 3] * keep);
    }
  }
}

async function sourceFor(npcId, emotion) {
  for (const ext of ['png', 'jpg']) {
    const candidate = path.join(DIR, `${npcId}_${emotion}.${ext}`);
    try {
      const names = await readdir(DIR);
      if (names.includes(path.basename(candidate))) return candidate;
    } catch {
      /* 目錄不存在時交給 next 回報。 */
    }
  }
  return null;
}

let processed = 0;
for (const npcId of NPCS) {
  for (const emotion of EMOTIONS) {
    const source = await sourceFor(npcId, emotion);
    if (!source) {
      console.warn(`略過：找不到 ${npcId}_${emotion}.png／jpg`);
      continue;
    }
    const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const mask = floodFillBackground(data, info.width, info.height);
    for (let index = 0; index < mask.length; index += 1) {
      if (!mask[index]) continue;
      data[index * 4 + 3] = 0;
    }
    softenEdge(data, mask, info.width, info.height);
    const target = path.join(DIR, `${npcId}_${emotion}.png`);
    const png = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toBuffer();
    await writeFile(target, png);
    processed += 1;
  }
}
console.log(`完成：輸出 ${processed} 張透明 PNG 到 ${DIR}`);
