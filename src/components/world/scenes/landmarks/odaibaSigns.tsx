'use client';

/**
 * 台場兩塊牌面的文字貼圖：
 * 1. `FujiTvBoard`：富士電視台底座正面的「FUJI TV／フジテレビ」門牌。
 * 2. `SeasideParkBoard`：御台場海濱公園入口拱門的指示牌
 *    「お台場海浜公園｜御台場海濱公園（1:1 實境場景入口）」。
 *
 * 牌框與木柱都在純幾何片段（`odaibaFujiTvParts`／`odaibaSeasidePortal`），
 * 這裡只疊文字。貼圖在語言切換或卸載時 dispose，不會留在 GPU 記憶體。
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { FUJI_TV, ODAIBA_SEASIDE_PARK as PARK } from '@/data/world/odaibaLayout';
import { fujiTvBoardPose } from '@/features/world/engine/odaibaFujiTvParts';
import { odaibaSeasidePortalBoardPose } from '@/features/world/engine/odaibaSeasidePortal';
import { useI18nOrDefault } from '@/i18n/LocaleProvider';

const MINCHO_STACK = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "Songti TC", serif';
const SANS_STACK = '"Helvetica Neue", "Hiragino Sans", "Noto Sans JP", "Noto Sans TC", sans-serif';

type BoardLine = { text: string; size: number; color: string; font?: string; weight?: number; y: number };

function drawBoard({ width, height, background, border, lines }: {
  width: number;
  height: number;
  background: string;
  border: string;
  lines: BoardLine[];
}): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  const pad = Math.round(Math.min(width, height) * 0.06);
  ctx.strokeStyle = border;
  ctx.lineWidth = Math.max(6, pad * 0.5);
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of lines) {
    ctx.fillStyle = line.color;
    const size = Math.round(height * line.size);
    ctx.font = `${line.weight ?? 700} ${size}px ${line.font ?? MINCHO_STACK}`;
    ctx.fillText(line.text, width / 2, height * line.y);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** 富士電視台底座門牌（英文招牌 ＋ 日文社名，不做翻譯）。 */
export function FujiTvBoard() {
  const pose = useMemo(() => fujiTvBoardPose(), []);
  const texture = useMemo(() => drawBoard({
    width: 512,
    height: 192,
    background: '#FAF5EB',
    border: '#4A4F52',
    lines: [
      { text: FUJI_TV.signText.title, size: 0.42, color: '#1F3A52', font: SANS_STACK, weight: 800, y: 0.38 },
      { text: FUJI_TV.signText.subtitle, size: 0.26, color: '#5A6A72', y: 0.72 },
    ],
  }), []);
  useEffect(() => () => texture?.dispose(), [texture]);
  return <mesh position={pose.position} rotation={pose.rotation as [number, number, number]}>
    <planeGeometry args={[FUJI_TV.sign.boardWidth * 0.88, FUJI_TV.sign.boardHeight * 0.8]} />
    <meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : '#FAF5EB'} roughness={0.86} />
  </mesh>;
}

/**
 * 御台場海濱公園入口指示牌：日文園名固定顯示，
 * 第二行隨語系切換中文／英文（英文版零中文殘留）。
 */
export function SeasideParkBoard({ baseY }: { baseY: number }) {
  const { isEnglish } = useI18nOrDefault();
  const pose = useMemo(() => odaibaSeasidePortalBoardPose(baseY), [baseY]);
  const label = isEnglish ? PARK.label.en : PARK.label.zh;
  const texture = useMemo(() => drawBoard({
    width: 768,
    height: 256,
    background: '#5E4326',
    border: '#F3E7D2',
    lines: [
      { text: PARK.label.ja, size: 0.3, color: '#FFF3DC', y: 0.34 },
      { text: label, size: label.length > 22 ? 0.13 : 0.17, color: '#FFE3B0', font: SANS_STACK, weight: 600, y: 0.66 },
    ],
  }), [label]);
  useEffect(() => () => texture?.dispose(), [texture]);
  return <mesh position={pose.position} rotation={pose.rotation as [number, number, number]}>
    <planeGeometry args={[PARK.boardWidth * 0.86, PARK.boardHeight * 0.78]} />
    <meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : PARK.colors.paper} roughness={0.88} />
  </mesh>;
}
