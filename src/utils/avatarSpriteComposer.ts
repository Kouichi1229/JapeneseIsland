import * as THREE from 'three';
import type {
  CharacterAppearance,
  CharacterEyeColor,
  CharacterHairstyle,
  CharacterHairColor,
  CharacterOutfit,
  CharacterSkinTone,
} from '../types';

export const AVATAR_CANVAS_WIDTH = 444;
export const AVATAR_CANVAS_HEIGHT = 700;
export const AVATAR_PLANE_WIDTH = 1.15;
export const AVATAR_PLANE_HEIGHT = (AVATAR_PLANE_WIDTH * AVATAR_CANVAS_HEIGHT) / AVATAR_CANVAS_WIDTH;

export const SKIN_TONE_HEX: Record<CharacterSkinTone, string> = {
  porcelain: '#FFE7D6',
  warm: '#F3C6A5',
  tan: '#D69A73',
};

export const EYE_COLOR_HEX: Record<CharacterEyeColor, string> = {
  'deep-brown': '#6B4630',
  'deep-blue': '#3A5A96',
  amber: '#B8762A',
};

export const HAIR_COLOR_HEX: Record<CharacterHairColor, string> = {
  chestnut: '#6b4226',
  charcoal: '#23212b',
  'milk-tea': '#c9a06a',
  sakura: '#f0a8bd',
};

export const HAIRSTYLE_SPRITE: Record<CharacterHairstyle, { front: string; back: string }> = {
  short: {
    front: '/images/avatar/hair/9-bangs-pics-bw.png',
    back: '/images/avatar/hair/9-hair-piques-bw.png',
  },
  bob: {
    front: '/images/avatar/hair/basics_hairbbw.png',
    back: '/images/avatar/hair/9-hair-lisses-bw.png',
  },
  ponytail: {
    front: '/images/avatar/hair/basics_haircbw.png',
    back: '/images/avatar/hair/9-hair-attaches-tail-bw.png',
  },
  'double-bun': {
    front: '/images/avatar/hair/basics_hairdbw.png',
    back: '/images/avatar/hair/9-hair-attaches-bw.png',
  },
  'center-part': {
    front: '/images/avatar/hair/9-bangs-bananas-bw.png',
    back: '/images/avatar/hair/9-hair-short-wavy-bw.png',
  },
  'wolf-layer': {
    front: '/images/avatar/hair/9-bangs-wolf-bw.png',
    back: '/images/avatar/hair/9-hair-back-long-bw.png',
  },
};

type OutfitPattern = 'plain' | 'stripe' | 'checker' | 'dot' | 'sakura' | 'asanoha';

type OutfitSprite = {
  top: string;
  bottom: string;
  shoes: string;
  topColor: string;
  bottomColor: string;
  accentColor: string;
  shoeColor: string;
  pattern: OutfitPattern;
};

const OUTFIT_BASE = '/images/avatar/outfit/';

export const OUTFIT_SPRITE: Record<CharacterOutfit, OutfitSprite> = {
  'indigo-haori': {
    top: `${OUTFIT_BASE}9-top-royalcape-top-bw.png`,
    bottom: `${OUTFIT_BASE}basics_bottombw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#334b78',
    bottomColor: '#2b3d5c',
    accentColor: '#dfe7f4',
    shoeColor: '#5c4634',
    pattern: 'stripe',
  },
  'sunset-hoodie': {
    top: `${OUTFIT_BASE}9-top-sweatshirt-bw.png`,
    bottom: `${OUTFIT_BASE}9-bottom-jean-bw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#df824d',
    bottomColor: '#3f4d6b',
    accentColor: '#f7d9a8',
    shoeColor: '#f4f1e8',
    pattern: 'plain',
  },
  'matcha-cape': {
    top: `${OUTFIT_BASE}9-top-blouson-shirt-bw.png`,
    bottom: `${OUTFIT_BASE}basics_bottombw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#668b58',
    bottomColor: '#4b4a55',
    accentColor: '#e9e2c8',
    shoeColor: '#5c4634',
    pattern: 'dot',
  },
  miko: {
    top: `${OUTFIT_BASE}9-top-chemise-bw.png`,
    bottom: `${OUTFIT_BASE}9-bottom-academic-bw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#fbf8f1',
    bottomColor: '#c23b34',
    accentColor: '#c23b34',
    shoeColor: '#efe6d6',
    pattern: 'plain',
  },
  furisode: {
    top: `${OUTFIT_BASE}9-top-royal-prince-bw.png`,
    bottom: `${OUTFIT_BASE}9-bottom-costume-bw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#eda3bb',
    bottomColor: '#d4698a',
    accentColor: '#fff3f6',
    shoeColor: '#d9b45e',
    pattern: 'sakura',
  },
  ninja: {
    top: `${OUTFIT_BASE}9-top-kpop-suit-bw.png`,
    bottom: `${OUTFIT_BASE}9-bottom-costume-bw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#232733',
    bottomColor: '#2f3545',
    accentColor: '#3a3f52',
    shoeColor: '#1b1e27',
    pattern: 'asanoha',
  },
  'gold-haori': {
    top: `${OUTFIT_BASE}9-top-polo-bw.png`,
    bottom: `${OUTFIT_BASE}basics_bottombw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#d9b347',
    bottomColor: '#3a2f2a',
    accentColor: '#f6ecd6',
    shoeColor: '#3a2f2a',
    pattern: 'checker',
  },
  'shirakawa-cloak': {
    top: `${OUTFIT_BASE}9-top-timber-bw.png`,
    bottom: `${OUTFIT_BASE}9-bottom-short-bw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#e8dcc4',
    bottomColor: '#6b5a43',
    accentColor: '#b59a6d',
    shoeColor: '#5c4634',
    pattern: 'stripe',
  },
  'hakone-yukata': {
    top: `${OUTFIT_BASE}9-top-tshirtxxl-bw.png`,
    bottom: `${OUTFIT_BASE}basics_bottombw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#eef4fa',
    bottomColor: '#2f4668',
    accentColor: '#5f88b8',
    shoeColor: '#efe6d6',
    pattern: 'stripe',
  },
  'indigo-dye-haori': {
    top: `${OUTFIT_BASE}basics_topbw.png`,
    bottom: `${OUTFIT_BASE}9-bottom-jean-bw.png`,
    shoes: `${OUTFIT_BASE}basics_shoesbw.png`,
    topColor: '#f4f1e8',
    bottomColor: '#26406b',
    accentColor: '#26406b',
    shoeColor: '#5c4634',
    pattern: 'asanoha',
  },
};

const BODY_SPRITE = '/images/avatar/body/base.png';
const FACE_SPRITE = '/images/avatar/face';
const MOUTH_TINT = '#c65d63';

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const canvasCache = new Map<string, Promise<HTMLCanvasElement | null>>();
const textureCache = new Map<string, THREE.CanvasTexture>();
const thumbnailCache = new Map<string, string>();

export type AvatarThumbFocus = 'head' | 'face' | 'body';

export function avatarKey(appearance: CharacterAppearance): string {
  return [
    appearance.hairStyle,
    appearance.hairColor,
    appearance.skinTone,
    appearance.eyeStyle,
    appearance.eyebrowStyle,
    appearance.mouthStyle,
    appearance.eyeColor,
    appearance.outfit,
  ].join('|');
}

function createCanvas(width = AVATAR_CANVAS_WIDTH, height = AVATAR_CANVAS_HEIGHT): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function getContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context is unavailable');
  return ctx;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load avatar sprite: ${src}`));
    image.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function darkenHex(hex: string, amount: number): string {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((part) => part + part).join('') : value;
  const channel = (offset: number) => {
    const next = Math.round(parseInt(full.slice(offset, offset + 2), 16) * amount);
    return Math.max(0, Math.min(255, next)).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(2)}${channel(4)}`;
}

function restoreHighlights(tinted: HTMLCanvasElement, source: HTMLImageElement, threshold: number) {
  const tintedCtx = getContext(tinted);
  const sourceCanvas = createCanvas();
  const sourceCtx = getContext(sourceCanvas);
  sourceCtx.drawImage(source, 0, 0);
  const tintedData = tintedCtx.getImageData(0, 0, AVATAR_CANVAS_WIDTH, AVATAR_CANVAS_HEIGHT);
  const sourceData = sourceCtx.getImageData(0, 0, AVATAR_CANVAS_WIDTH, AVATAR_CANVAS_HEIGHT);
  const tintedPixels = tintedData.data;
  const sourcePixels = sourceData.data;
  for (let i = 0; i < tintedPixels.length; i += 4) {
    if (sourcePixels[i + 3] === 0) continue;
    const luminance = (sourcePixels[i] * 0.299 + sourcePixels[i + 1] * 0.587 + sourcePixels[i + 2] * 0.114) / 255;
    if (luminance <= threshold) continue;
    tintedPixels[i] = sourcePixels[i];
    tintedPixels[i + 1] = sourcePixels[i + 1];
    tintedPixels[i + 2] = sourcePixels[i + 2];
    tintedPixels[i + 3] = sourcePixels[i + 3];
  }
  tintedCtx.putImageData(tintedData, 0, 0);
}

/**
 * 白底黑線稿動態上色：source-atop 先鋪滿目標色，再用 multiply 與原稿相乘，
 * 白色區域會染上顏色、黑色手繪描邊則維持原樣；最後 destination-in 還原原稿 alpha。
 */
function tintLayer(source: HTMLImageElement, color: string, highlightThreshold?: number): HTMLCanvasElement {
  const canvas = createCanvas();
  const ctx = getContext(canvas);
  ctx.drawImage(source, 0, 0);

  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, AVATAR_CANVAS_WIDTH, AVATAR_CANVAS_HEIGHT);

  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(source, 0, 0);

  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(source, 0, 0);
  ctx.globalCompositeOperation = 'source-over';

  if (highlightThreshold !== undefined) restoreHighlights(canvas, source, highlightThreshold);
  return canvas;
}

function drawPattern(ctx: CanvasRenderingContext2D, pattern: OutfitPattern, color: string) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  switch (pattern) {
    case 'stripe':
      for (let x = -AVATAR_CANVAS_HEIGHT; x < AVATAR_CANVAS_WIDTH + AVATAR_CANVAS_HEIGHT; x += 42) {
        ctx.save();
        ctx.translate(x, 0);
        ctx.rotate(0.18);
        ctx.fillRect(0, -AVATAR_CANVAS_HEIGHT, 14, AVATAR_CANVAS_HEIGHT * 3);
        ctx.restore();
      }
      break;
    case 'checker':
      for (let y = 0; y < AVATAR_CANVAS_HEIGHT; y += 34) {
        for (let x = 0; x < AVATAR_CANVAS_WIDTH; x += 34) {
          if (((x / 34) + (y / 34)) % 2 === 0) ctx.fillRect(x, y, 34, 34);
        }
      }
      break;
    case 'dot':
      for (let y = 18; y < AVATAR_CANVAS_HEIGHT; y += 40) {
        for (let x = 18 + ((y / 40) % 2) * 20; x < AVATAR_CANVAS_WIDTH; x += 40) {
          ctx.beginPath();
          ctx.arc(x, y, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    case 'sakura':
      for (let y = 24; y < AVATAR_CANVAS_HEIGHT; y += 66) {
        for (let x = 24 + ((y / 66) % 2) * 32; x < AVATAR_CANVAS_WIDTH; x += 66) {
          for (let petal = 0; petal < 5; petal += 1) {
            const angle = (petal / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(x + Math.cos(angle) * 7, y + Math.sin(angle) * 7, 6, 3.4, angle, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      break;
    case 'asanoha': {
      ctx.lineWidth = 3;
      const step = 46;
      for (let y = -step; y < AVATAR_CANVAS_HEIGHT + step; y += step) {
        for (let x = -step; x < AVATAR_CANVAS_WIDTH + step; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + step / 2, y + step);
          ctx.lineTo(x + step, y);
          ctx.lineTo(x + step / 2, y - step);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + step / 2, y);
          ctx.lineTo(x + step / 2, y + step);
          ctx.stroke();
        }
      }
      break;
    }
    default:
      break;
  }
}

function drawOutfitLayer(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement,
  color: string,
  pattern: OutfitPattern,
  accentColor: string,
) {
  ctx.drawImage(tintLayer(source, color), 0, 0);
  if (pattern === 'plain') return;

  const patternCanvas = createCanvas();
  const patternCtx = getContext(patternCanvas);
  drawPattern(patternCtx, pattern, accentColor);
  patternCtx.globalCompositeOperation = 'destination-in';
  patternCtx.drawImage(source, 0, 0);
  patternCtx.globalCompositeOperation = 'source-over';

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.62;
  ctx.drawImage(patternCanvas, 0, 0);
  ctx.restore();
}

async function composeAvatarCanvasInternal(appearance: CharacterAppearance): Promise<HTMLCanvasElement | null> {
  if (typeof document === 'undefined') return null;
  const hair = HAIRSTYLE_SPRITE[appearance.hairStyle] ?? HAIRSTYLE_SPRITE.short;
  const outfit = OUTFIT_SPRITE[appearance.outfit] ?? OUTFIT_SPRITE['indigo-haori'];
  const eyeIndex = Math.min(5, Math.max(1, Number(appearance.eyeStyle) || 1));
  const eyebrowIndex = Math.min(5, Math.max(1, Number(appearance.eyebrowStyle) || 1));
  const mouthIndex = Math.min(4, Math.max(1, Number(appearance.mouthStyle) || 1));

  const sources = await Promise.all([
    loadImage(hair.back),
    loadImage(BODY_SPRITE),
    loadImage(`${FACE_SPRITE}/basics_eyes${eyeIndex}.png`),
    loadImage(`${FACE_SPRITE}/basics_eyelashes${eyeIndex}.png`),
    loadImage(`${FACE_SPRITE}/basics_eyebrow${eyebrowIndex}.png`),
    loadImage(`${FACE_SPRITE}/basics_mouth${mouthIndex}.png`),
    loadImage(outfit.bottom),
    loadImage(outfit.shoes),
    loadImage(outfit.top),
    loadImage(hair.front),
  ]);
  const [backHair, body, eyes, lashes, eyebrow, mouth, bottom, shoes, top, frontHair] = sources;

  const canvas = createCanvas();
  const ctx = getContext(canvas);
  const hairColor = HAIR_COLOR_HEX[appearance.hairColor] ?? HAIR_COLOR_HEX.chestnut;
  const skinColor = SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain;
  const eyeColor = EYE_COLOR_HEX[appearance.eyeColor] ?? EYE_COLOR_HEX['deep-brown'];
  const eyebrowColor = darkenHex(hairColor, 0.72);

  const backHairLayer = tintLayer(backHair, hairColor);
  ctx.drawImage(backHairLayer, 0, 0);
  ctx.drawImage(tintLayer(body, skinColor), 0, 0);
  // 素體頭皮會蓋住後髮內圈；補繪一次後髮，避免後腦出現膚色禿塊。
  ctx.drawImage(backHairLayer, 0, 0);
  ctx.drawImage(tintLayer(eyes, eyeColor, 0.86), 0, 0);
  ctx.drawImage(lashes, 0, 0);
  ctx.drawImage(tintLayer(eyebrow, eyebrowColor), 0, 0);
  ctx.drawImage(tintLayer(mouth, MOUTH_TINT), 0, 0);
  ctx.drawImage(tintLayer(bottom, outfit.bottomColor), 0, 0);
  ctx.drawImage(tintLayer(shoes, outfit.shoeColor), 0, 0);
  drawOutfitLayer(ctx, top, outfit.topColor, outfit.pattern, outfit.accentColor);
  ctx.drawImage(tintLayer(frontHair, hairColor), 0, 0);

  return canvas;
}

export function composeAvatarCanvas(appearance: CharacterAppearance): Promise<HTMLCanvasElement | null> {
  const key = avatarKey(appearance);
  const cached = canvasCache.get(key);
  if (cached) return cached;
  const promise = composeAvatarCanvasInternal(appearance).catch((error) => {
    console.warn('[avatarSpriteComposer]', error);
    canvasCache.delete(key);
    return null;
  });
  canvasCache.set(key, promise);
  return promise;
}

export async function getAvatarTexture(appearance: CharacterAppearance): Promise<THREE.CanvasTexture | null> {
  const key = avatarKey(appearance);
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = await composeAvatarCanvas(appearance);
  if (!canvas) return null;

  const existing = textureCache.get(key);
  if (existing) return existing;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  textureCache.set(key, texture);
  return texture;
}

const THUMB_FOCUS: Record<AvatarThumbFocus, { x: number; y: number; width: number; height: number }> = {
  head: { x: 55, y: 62, width: 340, height: 350 },
  face: { x: 160, y: 220, width: 140, height: 150 },
  body: { x: 85, y: 318, width: 280, height: 352 },
};

export async function getAvatarThumbnail(appearance: CharacterAppearance, focus: AvatarThumbFocus): Promise<string | null> {
  const key = `${avatarKey(appearance)}:${focus}`;
  const cached = thumbnailCache.get(key);
  if (cached) return cached;

  const canvas = await composeAvatarCanvas(appearance);
  if (!canvas) return null;

  const area = THUMB_FOCUS[focus];
  const size = 256;
  const output = createCanvas(size, size);
  const ctx = getContext(output);
  const scale = Math.min(size / area.width, size / area.height);
  const drawWidth = area.width * scale;
  const drawHeight = area.height * scale;
  ctx.drawImage(
    canvas,
    area.x,
    area.y,
    area.width,
    area.height,
    (size - drawWidth) / 2,
    (size - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );

  const url = output.toDataURL('image/png');
  thumbnailCache.set(key, url);
  return url;
}
