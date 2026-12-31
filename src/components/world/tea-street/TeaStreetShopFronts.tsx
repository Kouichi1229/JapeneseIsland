'use client';

/**
 * 四間町家店面的街面標示：深焦茶木框橫式匾額、暖簾與拉門點擊熱區。
 * 匾額字樣以 CanvasTexture 繪製和風明朝體，木框緊貼一樓屋簷下緣，不懸空也不斜插。
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  TEA_STREET_DOOR_HIT,
  TEA_STREET_NOREN,
  TEA_STREET_SHOP_FRONTS,
  TEA_STREET_SIGNBOARD,
  type TeaStreetShopFront,
} from '../../../features/world/engine/teaStreetShopFronts';

const TEXTURE_WIDTH = 1024;
const TEXTURE_HEIGHT = 320;
const MINCHO_STACK = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "Songti TC", serif';

/** 直書感的橫式匾額：木紋底、金線框與置中明朝體。 */
function createSignTexture(text: string, subtitle: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_WIDTH;
  canvas.height = TEXTURE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#33200f';
  ctx.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
  for (let index = 0; index < 120; index += 1) {
    const y = (index / 120) * TEXTURE_HEIGHT;
    ctx.strokeStyle = index % 3 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,220,170,0.05)';
    ctx.lineWidth = 1 + (index % 4);
    ctx.beginPath();
    ctx.moveTo(0, y + Math.sin(index) * 2);
    ctx.lineTo(TEXTURE_WIDTH, y + Math.cos(index * 0.7) * 2);
    ctx.stroke();
  }

  const inset = 22;
  ctx.fillStyle = '#6b4526';
  ctx.fillRect(inset, inset, TEXTURE_WIDTH - inset * 2, TEXTURE_HEIGHT - inset * 2);
  ctx.strokeStyle = '#c9a468';
  ctx.lineWidth = 4;
  ctx.strokeRect(inset + 12, inset + 12, TEXTURE_WIDTH - (inset + 12) * 2, TEXTURE_HEIGHT - (inset + 12) * 2);

  ctx.fillStyle = '#f8eccd';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(text);
  const hasSubtitle = subtitle.length > 0;
  const glyphSize = hasSubtitle ? 132 : 168;
  ctx.font = `600 ${glyphSize}px ${MINCHO_STACK}`;
  const step = Math.min(glyphSize * 1.12, (TEXTURE_WIDTH - 180) / Math.max(1, chars.length));
  const startX = TEXTURE_WIDTH / 2 - (step * (chars.length - 1)) / 2;
  const textY = hasSubtitle ? TEXTURE_HEIGHT * 0.42 : TEXTURE_HEIGHT / 2;
  chars.forEach((char, index) => ctx.fillText(char, startX + step * index, textY));
  if (hasSubtitle) {
    ctx.font = `500 38px ${MINCHO_STACK}`;
    ctx.fillStyle = '#e8cfa0';
    ctx.fillText(subtitle, TEXTURE_WIDTH / 2, TEXTURE_HEIGHT * 0.78);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function Signboard({ front, english, onEnter }: { front: TeaStreetShopFront; english: boolean; onEnter: () => void }) {
  const texture = useMemo(
    () => createSignTexture(front.signJa, english ? front.signEn : ''),
    [english, front.signEn, front.signJa],
  );
  useEffect(() => () => texture?.dispose(), [texture]);
  const { x, y, width, height, depth, frame, railY } = TEA_STREET_SIGNBOARD;
  // 木框是實心方塊，內板與字樣必須分層往前疊，才不會埋進框體裡。
  const frameFront = x - depth / 2;
  const boardX = frameFront - 0.006;
  const textX = frameFront - 0.02;
  const pointer = {
    onClick: (event: { stopPropagation: () => void }) => { event.stopPropagation(); onEnter(); },
    onPointerOver: () => { document.body.style.cursor = 'pointer'; },
    onPointerOut: () => { document.body.style.cursor = 'auto'; },
  };
  return <group position={[0, 0, front.z]} {...pointer}>
    {/* 吊掛橫樑：兩根短撐木把匾額鎖在屋簷木構下方。 */}
    <mesh position={[x + frame * 0.5, railY, 0]}>
      <boxGeometry args={[0.16, 0.07, width + 0.16]} />
      <meshStandardMaterial color="#241812" roughness={0.92} />
    </mesh>
    {[-0.72, 0.72].map((dz) => <mesh key={`bracket-${dz}`} position={[x + frame * 0.3, railY - 0.06, dz]}>
      <boxGeometry args={[0.12, 0.1, 0.08]} />
      <meshStandardMaterial color="#241812" roughness={0.92} />
    </mesh>)}
    <mesh position={[x, y, 0]} castShadow>
      <boxGeometry args={[depth, height, width]} />
      <meshStandardMaterial color="#3a2318" roughness={0.88} />
    </mesh>
    <mesh position={[boardX, y, 0]}>
      <boxGeometry args={[0.012, height - frame * 2, width - frame * 2]} />
      <meshStandardMaterial color="#6b4526" roughness={0.9} />
    </mesh>
    {texture && <mesh position={[textX, y, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[width - frame * 2.4, height - frame * 2.4]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>}
  </group>;
}

function Noren({ front, onEnter }: { front: TeaStreetShopFront; onEnter: () => void }) {
  const { x, y, width, height, thickness, offsets } = TEA_STREET_NOREN;
  const pointer = {
    onClick: (event: { stopPropagation: () => void }) => { event.stopPropagation(); onEnter(); },
    onPointerOver: () => { document.body.style.cursor = 'pointer'; },
    onPointerOut: () => { document.body.style.cursor = 'auto'; },
  };
  return <group position={[0, 0, front.z]} {...pointer}>
    <mesh position={[x + 0.03, y + height / 2 + 0.03, 0]}>
      <boxGeometry args={[0.05, 0.05, width * 3 + 0.24]} />
      <meshStandardMaterial color="#3a2a1d" roughness={0.9} />
    </mesh>
    {offsets.map((dz) => <mesh key={`noren-${dz}`} position={[x, y, dz]} castShadow>
      <boxGeometry args={[thickness, height, width]} />
      <meshStandardMaterial color={front.noren} roughness={0.94} />
    </mesh>)}
    {offsets.map((dz) => <mesh key={`noren-seam-${dz}`} position={[x - thickness, y - 0.02, dz]}>
      <boxGeometry args={[0.006, height * 0.92, width * 0.08]} />
      <meshStandardMaterial color="#f3ead6" roughness={0.9} />
    </mesh>)}
  </group>;
}

/** 拉門整片透明熱區：點門板、暖簾或匾額都等於點店面，直接進店。 */
function DoorHotspot({ front, onEnter }: { front: TeaStreetShopFront; onEnter: () => void }) {
  const { x, y, width, height } = TEA_STREET_DOOR_HIT;
  return <mesh
    position={[x, y, front.z]}
    rotation={[0, -Math.PI / 2, 0]}
    onClick={(event) => { event.stopPropagation(); onEnter(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <planeGeometry args={[width, height]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
  </mesh>;
}

/** 四間店面的匾額、暖簾與拉門熱區；店員與商品都不在街上。 */
export default function TeaStreetShopFronts({ english, onEnterShop }: {
  english: boolean;
  onEnterShop?: (front: TeaStreetShopFront) => void;
}) {
  const enter = (front: TeaStreetShopFront) => () => onEnterShop?.(front);
  return <group>
    {TEA_STREET_SHOP_FRONTS.map((front) => <group key={`shop-front-${front.id}`}>
      <Signboard front={front} english={english} onEnter={enter(front)} />
      <Noren front={front} onEnter={enter(front)} />
      {onEnterShop && <DoorHotspot front={front} onEnter={enter(front)} />}
    </group>)}
  </group>;
}
