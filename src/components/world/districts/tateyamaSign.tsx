'use client';

/**
 * 立山・雪の大谷的木質高度標尺指示牌 ＋ 島心「立山室堂山莊」的正面看板。
 *
 * 牌面以 CanvasTexture 繪製標題、標高與 18m／15m／10m 高度刻度，
 * 雙柱頂端嚴格鎖在牌框下緣（`poleTopY <= boardBottomY`），木柱不會貫穿牌面擋字。
 * 牌面留 12% 安全內邊距並自動縮放字級，文字不貼邊也不被裁切。
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { TATEYAMA_HEIGHT_SIGN as SIGN, TATEYAMA_TRAILHEAD } from '../../../data/world/tateyamaLayout';
import { tateyamaHutBoardPose, tateyamaHutSignFrame } from '@/features/world/engine/tateyamaTrailheadPlan';

const MINCHO_STACK = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "Songti TC", serif';
/** 牌面安全內邊距（施工單要求至少 12%）。 */
const PADDING_RATIO = 0.14;

function createSignTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = SIGN.textureWidth;
  canvas.height = SIGN.textureHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const width = SIGN.textureWidth;
  const height = SIGN.textureHeight;

  // 木紋底。
  ctx.fillStyle = '#7A5230';
  ctx.fillRect(0, 0, width, height);
  for (let index = 0; index < 90; index += 1) {
    const y = (index / 90) * height;
    ctx.strokeStyle = index % 3 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,226,180,0.06)';
    ctx.lineWidth = 1 + (index % 3);
    ctx.beginPath();
    ctx.moveTo(0, y + Math.sin(index) * 2);
    ctx.lineTo(width, y + Math.cos(index * 0.8) * 2);
    ctx.stroke();
  }

  // 牌框與安全內邊距。
  const pad = Math.round(width * PADDING_RATIO);
  ctx.strokeStyle = '#E8C98F';
  ctx.lineWidth = 6;
  ctx.strokeRect(pad * 0.55, pad * 0.55, width - pad * 1.1, height - pad * 1.1);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FBF1D8';
  const titleChars = Array.from(SIGN.title);
  const titleSize = Math.min(height * 0.2, ((width - pad * 2) / Math.max(1, titleChars.length)) * 1.05);
  ctx.font = `600 ${titleSize}px ${MINCHO_STACK}`;
  ctx.fillText(SIGN.title, width / 2, height * 0.26);

  ctx.font = `500 ${Math.round(height * 0.11)}px ${MINCHO_STACK}`;
  ctx.fillStyle = '#EBD7AE';
  ctx.fillText(SIGN.subtitle, width / 2, height * 0.46);

  // 右側高度標尺：18m／15m／10m 刻度。
  const rulerX = width - pad * 1.25;
  const rulerTop = height * 0.58;
  const rulerBottom = height - pad * 0.9;
  ctx.strokeStyle = '#FBF1D8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rulerX, rulerTop);
  ctx.lineTo(rulerX, rulerBottom);
  ctx.stroke();
  SIGN.ticks.forEach((tick, index) => {
    const y = rulerTop + ((rulerBottom - rulerTop) * index) / Math.max(1, SIGN.ticks.length - 1);
    ctx.beginPath();
    ctx.moveTo(rulerX - 16, y);
    ctx.lineTo(rulerX, y);
    ctx.stroke();
    ctx.font = `500 ${Math.round(height * 0.075)}px ${MINCHO_STACK}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F6E7C4';
    ctx.fillText(tick, rulerX - 24, y);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function TateyamaHeightSign() {
  const texture = useMemo(() => createSignTexture(), []);
  useEffect(() => () => texture?.dispose(), [texture]);
  const postHeight = SIGN.boardBottomY;
  const boardCenterY = SIGN.boardBottomY + SIGN.boardHeight / 2;
  return <group position={[SIGN.x, 0, SIGN.z]} rotation={[0, SIGN.yaw, 0]}>
    {/* 雙柱：柱頂鎖在牌框下緣，柱子不再貫穿牌面。 */}
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * SIGN.postSpan / 2, postHeight / 2, 0]} castShadow>
      <boxGeometry args={[SIGN.postSize, postHeight, SIGN.postSize]} />
      <meshStandardMaterial color={SIGN.frameColor} roughness={0.92} flatShading />
    </mesh>)}
    {/* 牌框（略大於牌面）與牌面貼圖。 */}
    <mesh position={[0, boardCenterY, 0]} castShadow>
      <boxGeometry args={[SIGN.boardWidth, SIGN.boardHeight, SIGN.boardThickness]} />
      <meshStandardMaterial color={SIGN.frameColor} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, boardCenterY, SIGN.boardThickness / 2 + 0.002]}>
      <planeGeometry args={[SIGN.boardWidth * 0.94, SIGN.boardHeight * 0.9]} />
      <meshStandardMaterial
        map={texture ?? undefined}
        color={texture ? '#ffffff' : SIGN.boardColor}
        roughness={0.86}
      />
    </mesh>
  </group>;
}

/* ------------------------------------------------------------------ *
 * 島心「立山室堂山莊」的正面看板牌面。
 * 牌框與木柱在 `tateyamaTrailheadParts`（純幾何片段），這裡只疊上文字貼圖。
 * 貼圖座標由 `tateyamaHutBoardPose` 推導，卸載時 dispose，不留在 GPU。
 * ------------------------------------------------------------------ */

function createHutBoardTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const { width, height } = canvas;

  ctx.fillStyle = '#FAF5EB';
  ctx.fillRect(0, 0, width, height);
  const pad = Math.round(width * 0.12);
  ctx.strokeStyle = '#5A3E28';
  ctx.lineWidth = 10;
  ctx.strokeRect(pad * 0.5, pad * 0.5, width - pad, height - pad);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3B2820';
  const titleChars = Array.from(TATEYAMA_TRAILHEAD.signText.title);
  const titleSize = Math.min(height * 0.3, ((width - pad * 2) / Math.max(1, titleChars.length)) * 1.02);
  ctx.font = `700 ${titleSize}px ${MINCHO_STACK}`;
  ctx.fillText(TATEYAMA_TRAILHEAD.signText.title, width / 2, height * 0.4);

  ctx.fillStyle = '#6B4A32';
  ctx.font = `500 ${Math.round(height * 0.13)}px ${MINCHO_STACK}`;
  ctx.fillText(TATEYAMA_TRAILHEAD.signText.subtitle, width / 2, height * 0.72);

  // 朱紅小印：山莊的登山口印記。
  ctx.fillStyle = '#A8442F';
  ctx.fillRect(width - pad * 1.9, height - pad * 2.1, pad * 1.1, pad * 1.1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** 山莊正面看板的文字牌面（位置與朝向由純幾何片段推導）。 */
export function TateyamaHutBoard() {
  const texture = useMemo(() => createHutBoardTexture(), []);
  useEffect(() => () => texture?.dispose(), [texture]);
  const pose = tateyamaHutBoardPose();
  const sign = tateyamaHutSignFrame();
  return <mesh position={pose.position} rotation={pose.rotation as [number, number, number]}>
    <planeGeometry args={[sign.boardWidth * 0.84, sign.boardHeight * 0.8]} />
    <meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : '#FAF5EB'} roughness={0.86} />
  </mesh>;
}
