'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { OKINAWA_MATS as M } from '../okinawaPalette';

/** 直立式日文招牌的貼圖：把店名逐字直排畫進 128×512 的 Canvas。 */
function useVerticalSignTexture(text: string, color: string) {
  return useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = '#fff8e7';
      context.lineWidth = 8;
      context.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
      context.fillStyle = '#fff8e7';
      context.font = 'bold 78px "Noto Sans JP", sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      const characters = Array.from(text);
      const step = Math.min(96, (canvas.height - 60) / Math.max(characters.length, 1));
      const startY = canvas.height / 2 - ((characters.length - 1) * step) / 2;
      characters.forEach((character, index) => {
        context.fillText(character, canvas.width / 2, startY + index * step);
      });
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [text, color]);
}

/**
 * 店面外牆的直立式招牌：細長金屬框＋直排日文店名，面朝街道。
 * `side` 為 -1（西側）或 1（東側），招牌會自動翻向馬路。
 */
export function VerticalSign({
  text,
  color,
  x,
  z,
  side,
  height = 2.0,
}: {
  text: string;
  color: string;
  x: number;
  z: number;
  side: -1 | 1;
  height?: number;
}) {
  const texture = useVerticalSignTexture(text, color);
  useEffect(() => () => texture?.dispose(), [texture]);
  const width = height * 0.28;
  return <group position={[x, 0, z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    <mesh position={[0, 2.2, -0.04]} material={M.metal} castShadow>
      <boxGeometry args={[width + 0.12, height + 0.16, 0.06]} />
    </mesh>
    <mesh position={[0, 2.2, 0]} castShadow>
      <boxGeometry args={[width, height, 0.04]} />
      {texture
        ? <meshStandardMaterial map={texture} roughness={0.6} />
        : <meshStandardMaterial color={color} roughness={0.6} />}
    </mesh>
    <mesh position={[0, 1.12, 0]} material={M.metal}>
      <cylinderGeometry args={[0.02, 0.02, 0.2, 5]} />
    </mesh>
  </group>;
}

/** 懸掛在遮陽棚下的橫式小招牌。 */
export function HangingSign({
  text,
  color,
  x,
  z,
  side,
}: {
  text: string;
  color: string;
  x: number;
  z: number;
  side: -1 | 1;
}) {
  const texture = useVerticalSignTexture(text, color);
  useEffect(() => () => texture?.dispose(), [texture]);
  return <group position={[x, 2.62, z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    <mesh material={M.metal}>
      <boxGeometry args={[1.4, 0.34, 0.04]} />
      {texture
        ? <meshStandardMaterial map={texture} roughness={0.6} />
        : <meshStandardMaterial color={color} roughness={0.6} />}
    </mesh>
  </group>;
}
