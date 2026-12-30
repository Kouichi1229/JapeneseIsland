'use client';

import * as THREE from 'three';

export interface VerticalTextTextureOptions {
  /** 貼圖像素寬高。 */
  width: number;
  height: number;
  background: string;
  color: string;
  /** 直排文字：每個元素是一個字行（由右往左排列）。 */
  lines: readonly string[];
  /** 木紋／石紋的斑駁程度（0 關閉）。 */
  weathering?: number;
}

function speckle(context: CanvasRenderingContext2D, width: number, height: number, amount: number) {
  let seed = 7;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let index = 0; index < amount; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const size = 1 + random() * 3;
    context.fillStyle = random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
    context.fillRect(x, y, size, size);
  }
}

/** 以 CanvasTexture 繪製直排文字（石敢當、入口地標立牌共用）。 */
export function createVerticalTextTexture({
  width,
  height,
  background,
  color,
  lines,
  weathering = 0,
}: VerticalTextTextureOptions): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    if (weathering > 0) speckle(context, width, height, weathering);
    context.strokeStyle = 'rgba(0,0,0,0.16)';
    context.lineWidth = Math.max(2, width * 0.012);
    context.strokeRect(context.lineWidth, context.lineWidth, width - context.lineWidth * 2, height - context.lineWidth * 2);
    const columnWidth = width / Math.max(lines.length, 1);
    const longest = Math.max(...lines.map((line) => Array.from(line).length), 1);
    const fontSize = Math.min(columnWidth * 0.72, ((height - columnWidth) / longest) * 0.96);
    context.fillStyle = color;
    context.font = `bold ${Math.floor(fontSize)}px "Noto Sans JP", "Hiragino Sans", serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    lines.forEach((line, lineIndex) => {
      const characters = Array.from(line);
      const x = width - columnWidth * (lineIndex + 0.5);
      const step = fontSize * 1.06;
      const startY = height / 2 - ((characters.length - 1) * step) / 2;
      characters.forEach((character, charIndex) => {
        context.fillText(character, x, startY + charIndex * step);
      });
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
