'use client';

/**
 * 御台場海濱公園入口電子看板的「LED 跑馬燈」螢幕。
 *
 * 文字畫成一整條 2048×256 的 LED 點陣貼圖（暖黃 → 青藍漸層的發光圓點，
 * 上下各留 20% 安全內距，絕不切字），貼圖採 `RepeatWrapping`，
 * 螢幕只顯示其中一段（`repeat.x` < 1），每一幀把 `offset.x` 往左推就形成
 * 平穩的無限橫向滾動。滾動量與顯示區間全部由純數學模組
 * `features/world/engine/odaibaParkMarquee` 計算，這裡只負責畫布與材質。
 * 螢幕平面位在底板外 ≥0.02（由 `odaibaParkDigitalBoardPose` 提供），不 Z-Fighting。
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ODAIBA_PARK_SIGNS } from '@/data/world/odaibaParkLayout';
import {
  MARQUEE_COLORS,
  MARQUEE_DOT,
  MARQUEE_STRIP,
  advanceMarqueeOffset,
  fitMarqueeFontSize,
  planMarquee,
} from '@/features/world/engine/odaibaParkMarquee';
import { odaibaParkDigitalBoardPose } from '@/features/world/engine/odaibaParkSouthParts';

const JA_STACK = '"Hiragino Sans", "Noto Sans JP", "Helvetica Neue", sans-serif';

/** 畫一條 LED 點陣文字帶：先用漸層畫文字，再把它打散成發光圓點。 */
function drawMarqueeStrip(text: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const { width, height } = MARQUEE_STRIP;
  const plan = planMarquee(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = MARQUEE_COLORS.background;
  ctx.fillRect(0, 0, width, height);

  // 1. 文字遮罩：暖黃到青藍的橫向漸層，字級依字數自動縮放。
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const maskCtx = mask.getContext('2d');
  if (!maskCtx) return null;
  const gradient = maskCtx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, MARQUEE_COLORS.warm);
  gradient.addColorStop(0.55, MARQUEE_COLORS.warm);
  gradient.addColorStop(1, MARQUEE_COLORS.cool);
  maskCtx.fillStyle = gradient;
  maskCtx.textAlign = 'left';
  maskCtx.textBaseline = 'middle';
  const size = Math.round(fitMarqueeFontSize(text, plan));
  maskCtx.font = `700 ${size}px ${JA_STACK}`;
  const textWidth = Math.min(maskCtx.measureText(text).width, width - plan.padX * 2);
  maskCtx.fillText(text, plan.padX, height / 2, textWidth);
  const pixels = maskCtx.getImageData(0, 0, width, height).data;

  // 2. 點陣化：每個 LED 圓點取樣中心那一格，亮的點才發光。
  const { spacing, radius } = MARQUEE_DOT;
  ctx.fillStyle = MARQUEE_COLORS.dotGrid;
  for (let y = spacing / 2; y < height; y += spacing) {
    for (let x = spacing / 2; x < width; x += spacing) {
      ctx.beginPath();
      ctx.arc(x, y, spacing * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let y = spacing / 2; y < height; y += spacing) {
    for (let x = spacing / 2; x < width; x += spacing) {
      const index = (Math.round(y) * width + Math.round(x)) * 4;
      const alpha = pixels[index + 3];
      if (alpha < 40) continue;
      ctx.fillStyle = `rgba(${pixels[index]}, ${pixels[index + 1]}, ${pixels[index + 2]}, ${Math.min(1, alpha / 210)})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** 單面 LED 螢幕（正面或背面）。 */
function MarqueeScreen({ side, text }: { side: 1 | -1; text: string }) {
  const pose = useMemo(() => odaibaParkDigitalBoardPose(side), [side]);
  const texture = useMemo(() => drawMarqueeStrip(text), [text]);
  const plan = useMemo(() => planMarquee(pose.width, pose.height), [pose.height, pose.width]);
  const offset = useRef(0);
  useEffect(() => {
    if (!texture) return;
    texture.repeat.set(plan.repeatX, 1);
    texture.offset.set(0, 0);
  }, [plan.repeatX, texture]);
  useEffect(() => () => texture?.dispose(), [texture]);
  useFrame((_, delta) => {
    if (!texture) return;
    offset.current = advanceMarqueeOffset(offset.current, delta, plan.uvPerSecond);
    // 正面往左捲、背面鏡像往右捲，兩面看過去都是自然的橫向跑馬燈。
    texture.offset.x = side > 0 ? offset.current : 1 - offset.current;
  });
  return <mesh position={pose.position as [number, number, number]} rotation={pose.rotation as [number, number, number]}>
    <planeGeometry args={[pose.width, pose.height]} />
    <meshBasicMaterial map={texture ?? undefined} color={texture ? '#ffffff' : MARQUEE_COLORS.background} toneMapped={false} />
  </mesh>;
}

/** 公園主入口廣場「お台場デジタル掲示板」的雙面動態 LED 跑馬燈。 */
export default function OdaibaParkLedMarquee({ english }: { english: boolean }) {
  const marquee = ODAIBA_PARK_SIGNS.digitalMarquee;
  const text = english ? marquee.en : `${marquee.ja}　${marquee.zh}`;
  return <>
    <MarqueeScreen side={1} text={text} />
    <MarqueeScreen side={-1} text={text} />
  </>;
}
