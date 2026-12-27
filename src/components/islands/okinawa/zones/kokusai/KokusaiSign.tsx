'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  KOKUSAI_SHOP_FRONT_X,
  KOKUSAI_SODE_KANBAN,
  kokusaiSodeKanbanX,
} from '../../../../../data/okinawa/kokusaiDori';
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
 * 橫式店招貼圖：直接以招牌實際寬高繪製 Canvas，
 * 文字完整填滿牌面、不因貼圖比例被拉扁或糊掉。
 */
function useHorizontalSignTexture(text: string, color: string, aspect: number) {
  return useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    const height = 128;
    canvas.width = Math.max(128, Math.round(height * Math.max(aspect, 0.6)));
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = '#fff8e7';
      context.lineWidth = 7;
      context.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
      context.fillStyle = '#fff8e7';
      const fontSize = Math.min(76, Math.floor((canvas.width - 34) / Math.max(Array.from(text).length, 1)));
      context.font = `bold ${fontSize}px "Noto Sans JP", sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [text, color, aspect]);
}

/**
 * 日本商店街的「突出式袖看板」：牌面與外牆垂直、往人行道上空外推，
 * 懸掛在白色遮陽棚外緣之外的二樓高度，並用兩根短水平金屬支架鎖回牆柱。
 * 因此從街道正面或側面觀看都不會被遮雨棚切斷。
 */
export function SodeKanban({
  text,
  color,
  z,
  side,
}: {
  text: string;
  color: string;
  z: number;
  side: -1 | 1;
}) {
  const texture = useVerticalSignTexture(text, color);
  useEffect(() => () => texture?.dispose(), [texture]);
  const signX = kokusaiSodeKanbanX(side);
  const wallX = side * KOKUSAI_SHOP_FRONT_X;
  const armLength = Math.abs(wallX - signX);
  const armCenterX = (wallX + signX) / 2;
  return <group position={[0, 0, z]}>
    {KOKUSAI_SODE_KANBAN.armYs.map((y, index) => <mesh
      key={`sode-arm-${index}`}
      position={[armCenterX, y, 0]}
      rotation={[0, 0, Math.PI / 2]}
      material={M.metal}
      castShadow
    >
      <cylinderGeometry args={[KOKUSAI_SODE_KANBAN.armRadius, KOKUSAI_SODE_KANBAN.armRadius, armLength, 6]} />
    </mesh>)}
    {/* 金屬外框比牌面薄，牌面正反兩面都完整露出文字 */}
    <mesh position={[signX, KOKUSAI_SODE_KANBAN.centerY, 0]} material={M.metal} castShadow>
      <boxGeometry args={[KOKUSAI_SODE_KANBAN.width + 0.12, KOKUSAI_SODE_KANBAN.height + 0.16, 0.05]} />
    </mesh>
    <mesh position={[signX, KOKUSAI_SODE_KANBAN.centerY, 0]} castShadow>
      <boxGeometry args={[KOKUSAI_SODE_KANBAN.width, KOKUSAI_SODE_KANBAN.height, 0.06]} />
      {texture
        ? <meshStandardMaterial map={texture} roughness={0.6} />
        : <meshStandardMaterial color={color} roughness={0.6} />}
    </mesh>
  </group>;
}

/**
 * 平貼在店面外牆的橫式店招：牌面尺寸與貼圖比例一致，
 * 完整掛在遮陽棚上方的白牆，不會插進柱子或被拉長變形。
 */
export function ShopWallSign({
  text,
  color,
  x,
  z,
  side,
  width,
  height = 0.4,
  y = 2.64,
}: {
  text: string;
  color: string;
  x: number;
  z: number;
  side: -1 | 1;
  width: number;
  height?: number;
  y?: number;
}) {
  const texture = useHorizontalSignTexture(text, color, width / height);
  useEffect(() => () => texture?.dispose(), [texture]);
  return <group position={[x, y, z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    <mesh material={M.woodDark} castShadow position={[0, 0, -0.02]}>
      <boxGeometry args={[width + 0.08, height + 0.08, 0.03]} />
    </mesh>
    <mesh castShadow>
      <boxGeometry args={[width, height, 0.04]} />
      {texture
        ? <meshStandardMaterial map={texture} roughness={0.6} />
        : <meshStandardMaterial color={color} roughness={0.6} />}
    </mesh>
  </group>;
}

/** 懸掛在遮陽棚下的橫式小招牌（保留給需要的店家）。 */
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
  return <ShopWallSign text={text} color={color} x={x} z={z} side={side} width={1.4} height={0.34} y={2.3} />;
}
