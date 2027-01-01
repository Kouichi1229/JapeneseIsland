import * as THREE from 'three';
import type { CharacterAppearance } from '../types';
import { SKIN_TONE_HEX } from '../data/cosmetics';
import { registerSharedResources } from './sharedResourceRegistry';

export const FACE_TEXTURE_SIZE = 512;

const FACE_SOURCE = '/images/avatar/face';
/** 五官 PNG 是 444×700 的整張畫布，五官集中在 (150,200)-(350,400) 的方形區域。 */
const FACE_CROP = { x: 150, y: 200, size: 200 };

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const canvasCache = new Map<string, Promise<HTMLCanvasElement | null>>();
const textureCache = new Map<string, THREE.CanvasTexture>();
const thumbnailCache = new Map<string, string>();

export function faceTextureKey(appearance: CharacterAppearance): string {
  return `${appearance.eyeStyle}|${appearance.eyebrowStyle}|${appearance.mouthStyle}`;
}

function clampIndex(value: number, max: number): number {
  return Math.min(max, Math.max(1, Number(value) || 1));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load face sprite: ${src}`));
    image.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

/** 柔和粉橘色腮紅：兩頰徑向漸層，疊在五官圖層下方。 */
function drawBlush(ctx: CanvasRenderingContext2D) {
  const cheeks: Array<[number, number]> = [[112, 356], [400, 356]];
  cheeks.forEach(([x, y]) => {
    const gradient = ctx.createRadialGradient(x, y, 6, x, y, 84);
    gradient.addColorStop(0, 'rgba(255, 148, 116, 0.42)');
    gradient.addColorStop(0.55, 'rgba(255, 166, 132, 0.26)');
    gradient.addColorStop(1, 'rgba(255, 190, 150, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - 90, y - 90, 180, 180);
  });
}

async function composeFaceCanvasInternal(appearance: CharacterAppearance): Promise<HTMLCanvasElement | null> {
  if (typeof document === 'undefined') return null;
  const eyeIndex = clampIndex(appearance.eyeStyle, 5);
  const eyebrowIndex = clampIndex(appearance.eyebrowStyle, 5);
  const mouthIndex = clampIndex(appearance.mouthStyle, 4);

  const [eyes, eyelashes, eyebrow, mouth] = await Promise.all([
    loadImage(`${FACE_SOURCE}/basics_eyes${eyeIndex}.png`),
    loadImage(`${FACE_SOURCE}/basics_eyelashes${eyeIndex}.png`),
    loadImage(`${FACE_SOURCE}/basics_eyebrow${eyebrowIndex}.png`),
    loadImage(`${FACE_SOURCE}/basics_mouth${mouthIndex}.png`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = FACE_TEXTURE_SIZE;
  canvas.height = FACE_TEXTURE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  drawBlush(ctx);
  [eyes, eyelashes, eyebrow, mouth].forEach((layer) => {
    ctx.drawImage(
      layer,
      FACE_CROP.x,
      FACE_CROP.y,
      FACE_CROP.size,
      FACE_CROP.size,
      0,
      0,
      FACE_TEXTURE_SIZE,
      FACE_TEXTURE_SIZE,
    );
  });
  return canvas;
}

export function composeFaceCanvas(appearance: CharacterAppearance): Promise<HTMLCanvasElement | null> {
  const key = faceTextureKey(appearance);
  const cached = canvasCache.get(key);
  if (cached) return cached;
  const promise = composeFaceCanvasInternal(appearance).catch((error) => {
    console.warn('[faceTexture]', error);
    canvasCache.delete(key);
    return null;
  });
  canvasCache.set(key, promise);
  return promise;
}

export async function getFaceTexture(appearance: CharacterAppearance): Promise<THREE.CanvasTexture | null> {
  const key = faceTextureKey(appearance);
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = await composeFaceCanvas(appearance);
  if (!canvas) return null;

  const existing = textureCache.get(key);
  if (existing) return existing;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  textureCache.set(key, texture);
  registerSharedResources([texture]);
  return texture;
}

/** 衣櫃用的臉部縮圖：膚色底 + 五官貼圖，與 3D 臉部使用同一份合成結果。 */
export async function getFaceThumbnail(appearance: CharacterAppearance): Promise<string | null> {
  const key = `${faceTextureKey(appearance)}|${appearance.skinTone}`;
  const cached = thumbnailCache.get(key);
  if (cached) return cached;

  const faceCanvas = await composeFaceCanvas(appearance);
  if (!faceCanvas) return null;

  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain;
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(faceCanvas, 64, 40, 384, 384, 0, 0, size, size);

  const url = canvas.toDataURL('image/png');
  thumbnailCache.set(key, url);
  return url;
}
