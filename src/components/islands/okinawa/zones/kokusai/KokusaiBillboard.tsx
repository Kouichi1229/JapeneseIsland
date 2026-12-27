'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * 拱廊招牌用的橫式文字板：把文字畫進 CanvasTexture 貼在薄板上。
 * 材質由 R3F 建立、卸載時自動 dispose；貼圖在這裡手動釋放。
 */
export function Billboard({
  text,
  color = '#2f6fb0',
  width = 3,
  height = 0.6,
  position = [0, 0, 0],
  rotation = 0,
  fontSize = 62,
}: {
  text: string;
  color?: string;
  width?: number;
  height?: number;
  position?: [number, number, number];
  rotation?: number;
  fontSize?: number;
}) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.round((512 * height) / Math.max(width, 0.01));
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = '#f7f1e3';
      context.lineWidth = 10;
      context.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
      context.fillStyle = '#fff8e7';
      context.font = `bold ${fontSize}px "Noto Sans JP", sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [text, color, width, height, fontSize]);

  useEffect(() => () => texture?.dispose(), [texture]);

  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh castShadow>
      <boxGeometry args={[width, height, 0.06]} />
      {texture
        ? <meshStandardMaterial map={texture} roughness={0.65} />
        : <meshStandardMaterial color={color} roughness={0.65} />}
    </mesh>
  </group>;
}
