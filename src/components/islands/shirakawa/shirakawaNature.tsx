'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ShirakawaRoad } from '../../../data/shirakawa/worldProps';
import {
  SHIRAKAWA_WOOD_SIGN,
  shirakawaSignAutoWidth,
  shirakawaSignMetrics,
  shirakawaSignPostOffset,
  shirakawaSignTextureSpec,
} from '../../../features/shirakawa/engine/shirakawaSignLayout';
import { SHIRAKAWA_MATS as M } from './shirakawaPalette';

/** 雪松／杉樹：深綠三層樹冠、樹幹與厚厚雪帽。 */
export function CedarTree({
  position,
  height = 9,
  scale = 1,
}: {
  position: [number, number, number];
  height?: number;
  scale?: number;
}) {
  const tiers = [0, 1, 2];
  return <group position={position} scale={scale}>
    <mesh position={[0, height * 0.18, 0]} material={M.trunk} castShadow>
      <cylinderGeometry args={[0.22, 0.34, height * 0.36, 7]} />
    </mesh>
    {tiers.map((tier) => {
      const y = height * (0.32 + tier * 0.2);
      const radius = 1.55 - tier * 0.36;
      return <group key={`tier-${tier}`}>
        <mesh position={[0, y, 0]} material={tier === 2 ? M.cedar : M.cedarDark} castShadow>
          <coneGeometry args={[radius, height * 0.34, 8]} />
        </mesh>
        <mesh position={[0, y + height * 0.1, 0]} material={M.cedarSnow} castShadow>
          <coneGeometry args={[radius * 0.78, height * 0.16, 8]} />
        </mesh>
      </group>;
    })}
    <mesh position={[0, height * 0.97, 0]} material={M.cedarSnow}>
      <sphereGeometry args={[0.2, 8, 6]} />
    </mesh>
  </group>;
}

/** 暖黃路燈：木柱、橫臂與發光燈罩。 */
export function SnowLamp({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 1.75, 0]} material={M.woodDark} castShadow>
      <cylinderGeometry args={[0.08, 0.11, 3.5, 7]} />
    </mesh>
    <mesh position={[0.3, 3.35, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.7, 0.1, 0.1]} />
    </mesh>
    <mesh position={[0.62, 3.2, 0]} material={M.lampGlow}>
      <boxGeometry args={[0.32, 0.4, 0.32]} />
    </mesh>
    <mesh position={[0.62, 3.45, 0]} material={M.snow}>
      <boxGeometry args={[0.4, 0.1, 0.4]} />
    </mesh>
  </group>;
}

/** 戴雪帽的石燈籠：兩排參道燈。 */
export function StoneLantern({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.16, 0]} material={M.stoneDark} castShadow>
      <boxGeometry args={[0.62, 0.32, 0.62]} />
    </mesh>
    <mesh position={[0, 0.78, 0]} material={M.stone} castShadow>
      <cylinderGeometry args={[0.14, 0.2, 1, 6]} />
    </mesh>
    <mesh position={[0, 1.36, 0]} material={M.stone} castShadow>
      <boxGeometry args={[0.5, 0.36, 0.5]} />
    </mesh>
    <mesh position={[0, 1.36, 0]} material={M.lampGlow}>
      <boxGeometry args={[0.3, 0.2, 0.3]} />
    </mesh>
    <mesh position={[0, 1.66, 0]} rotation={[0, Math.PI / 4, 0]} material={M.stoneDark} castShadow>
      <coneGeometry args={[0.5, 0.36, 4]} />
    </mesh>
    <mesh position={[0, 1.83, 0]} rotation={[0, Math.PI / 4, 0]} material={M.snow} castShadow>
      <coneGeometry args={[0.46, 0.22, 4]} />
    </mesh>
  </group>;
}

function useSignTexture(label: string, width: number, background: string, foreground: string): THREE.CanvasTexture {
  const texture = useMemo(() => {
    // 全村共用同一份牌面規格：和風明朝體、雙線和風邊框、字級自動縮到安全內距內。
    const spec = shirakawaSignTextureSpec(label, { width, background, foreground });
    const canvas = document.createElement('canvas');
    canvas.width = spec.width;
    canvas.height = spec.height;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = spec.background;
      context.fillRect(0, 0, spec.width, spec.height);
      context.strokeStyle = spec.frame;
      context.lineWidth = spec.outerLineWidth;
      context.strokeRect(spec.outerInset, spec.outerInset, spec.width - spec.outerInset * 2, spec.height - spec.outerInset * 2);
      context.lineWidth = spec.innerLineWidth;
      context.strokeRect(spec.innerInset, spec.innerInset, spec.width - spec.innerInset * 2, spec.height - spec.innerInset * 2);
      context.fillStyle = spec.foreground;
      context.font = spec.font;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(label, spec.textX, spec.textY, spec.maxTextWidth);
    }
    const created = new THREE.CanvasTexture(canvas);
    created.colorSpace = THREE.SRGBColorSpace;
    created.anisotropy = 4;
    return created;
  }, [label, width, background, foreground]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** 站牌與木牌：立柱頂端止於牌框下緣（不貫穿牌面），牌面垂直、不懸空也不斜插。 */
export function WoodSign({
  position,
  rotation = 0,
  label,
  width = 1.7,
  height = 2.3,
  background = '#f6f2e6',
  foreground = '#1f5c3a',
}: {
  position: [number, number, number];
  rotation?: number;
  label: string;
  width?: number;
  height?: number;
  background?: string;
  foreground?: string;
}) {
  // 窄牌 autoFit：牌面依文字長度自動加寬，字級不會被擠到貼邊裁切。
  const boardWidth = shirakawaSignAutoWidth(label, width);
  const texture = useSignTexture(label, boardWidth, background, foreground);
  const metrics = shirakawaSignMetrics(height);
  const postX = shirakawaSignPostOffset(boardWidth);
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-postX, postX].map((x) => (
      <mesh key={`sign-post-${x}`} position={[x, metrics.postCenterY, 0]} material={M.woodDark} castShadow>
        <boxGeometry args={[SHIRAKAWA_WOOD_SIGN.postThickness, metrics.postHeight, SHIRAKAWA_WOOD_SIGN.postThickness]} />
      </mesh>
    ))}
    <mesh position={[0, metrics.boardCenterY, 0]} material={M.wood} castShadow>
      <boxGeometry args={[boardWidth + SHIRAKAWA_WOOD_SIGN.boardPadding, SHIRAKAWA_WOOD_SIGN.boardHeight, 0.08]} />
    </mesh>
    <mesh position={[0, metrics.boardCenterY, 0.05]}>
      <planeGeometry args={[boardWidth, SHIRAKAWA_WOOD_SIGN.textureHeight]} />
      <meshStandardMaterial map={texture} roughness={0.85} />
    </mesh>
    <mesh position={[0, metrics.snowY, 0]} material={M.snow} castShadow>
      <boxGeometry args={[boardWidth + 0.16, SHIRAKAWA_WOOD_SIGN.snowHeight, 0.14]} />
    </mesh>
  </group>;
}

/** 繪馬牆：木框屋簷下掛滿五角木繪馬。 */
export function EmaWall({ position }: { position: [number, number, number] }) {
  const plaques = Array.from({ length: 18 }, (_, index) => ({
    x: -2.0 + (index % 6) * 0.8,
    y: 1.25 - Math.floor(index / 6) * 0.45,
  }));
  return <group position={position}>
    {[-2.3, 2.3].map((x) => (
      <mesh key={`ema-post-${x}`} position={[x, 1.1, 0]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.16, 2.2, 0.16]} />
      </mesh>
    ))}
    <mesh position={[0, 1.15, 0]} material={M.wood} castShadow>
      <boxGeometry args={[4.9, 1.9, 0.14]} />
    </mesh>
    <mesh position={[0, 2.25, 0]} material={M.thatch} castShadow>
      <boxGeometry args={[5.3, 0.16, 0.8]} />
    </mesh>
    <mesh position={[0, 2.4, 0]} material={M.snow} castShadow>
      <boxGeometry args={[5.3, 0.12, 0.84]} />
    </mesh>
    {plaques.map((plaque, index) => (
      <mesh key={`ema-${index}`} position={[plaque.x, plaque.y, 0.12]} material={M.plaque} castShadow>
        <circleGeometry args={[0.17, 5]} />
      </mesh>
    ))}
  </group>;
}

/** 覆雪木造明神鳥居。 */
export function Torii({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-2.1, 2.1].map((x) => (
      <mesh key={`torii-pillar-${x}`} position={[x, 2.0, 0]} material={M.red} castShadow>
        <cylinderGeometry args={[0.19, 0.24, 4.0, 10]} />
      </mesh>
    ))}
    <mesh position={[0, 4.05, 0]} material={M.red} castShadow>
      <boxGeometry args={[5.2, 0.32, 0.5]} />
    </mesh>
    <mesh position={[0, 4.24, 0]} material={M.snow} castShadow>
      <boxGeometry args={[5.3, 0.14, 0.56]} />
    </mesh>
    <mesh position={[0, 3.35, 0]} material={M.red} castShadow>
      <boxGeometry args={[4.3, 0.2, 0.36]} />
    </mesh>
    <mesh position={[0, 3.52, 0]} material={M.snow}>
      <boxGeometry args={[4.2, 0.08, 0.4]} />
    </mesh>
    <mesh position={[0, 3.78, 0]} material={M.plaque}>
      <boxGeometry args={[0.72, 0.52, 0.1]} />
    </mesh>
  </group>;
}

/** 木柵欄：頂部積厚雪，沿著城跡展望台邊緣排開。 */
export function SnowFence({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-0.8, 0.8].map((x) => (
      <mesh key={`fence-post-${x}`} position={[x, 0.55, 0]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.12, 1.1, 0.12]} />
      </mesh>
    ))}
    <mesh position={[0, 0.72, 0]} material={M.wood} castShadow>
      <boxGeometry args={[2.0, 0.14, 0.1]} />
    </mesh>
    <mesh position={[0, 0.42, 0]} material={M.wood} castShadow>
      <boxGeometry args={[2.0, 0.12, 0.1]} />
    </mesh>
    <mesh position={[0, 0.86, 0]} material={M.snow} castShadow>
      <boxGeometry args={[2.0, 0.16, 0.2]} />
    </mesh>
  </group>;
}

/** 投幣式雙筒望遠鏡。 */
export function Binoculars({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.75, 0]} material={M.metal} castShadow>
      <cylinderGeometry args={[0.1, 0.14, 1.5, 8]} />
    </mesh>
    <mesh position={[0, 1.5, 0]} material={M.steel} castShadow>
      <boxGeometry args={[0.7, 0.28, 0.36]} />
    </mesh>
    {[-0.18, 0.18].map((x) => (
      <mesh key={`lens-${x}`} position={[x, 1.52, 0.32]} rotation={[Math.PI / 2, 0, 0]} material={M.steel} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.5, 10]} />
      </mesh>
    ))}
    <mesh position={[0, 1.32, -0.2]} material={M.woodDark}>
      <boxGeometry args={[0.24, 0.14, 0.12]} />
    </mesh>
  </group>;
}

/** 積雪地面：白 `#F2F6FA` 底＋淡藍陰影 `#C5D5E6` 雪堆。 */
export function SnowGround({ radius }: { radius: number }) {
  const drifts = [
    { x: -0.42, z: 0.28, scale: 1.1 },
    { x: 0.35, z: -0.4, scale: 0.85 },
    { x: 0.05, z: 0.62, scale: 1.25 },
    { x: -0.62, z: -0.18, scale: 0.9 },
    { x: 0.58, z: 0.32, scale: 1.0 },
  ];
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.snow} receiveShadow>
      <circleGeometry args={[radius, 64]} />
    </mesh>
    {drifts.map((drift, index) => (
      <mesh
        key={`snow-drift-${index}`}
        position={[drift.x * radius, 0.03, drift.z * radius]}
        rotation={[-Math.PI / 2, 0, index]}
        material={M.snowShade}
      >
        <circleGeometry args={[radius * 0.13 * drift.scale, 20]} />
      </mesh>
    ))}
  </group>;
}

/** 雪道：主雪道走廊鋪上壓實的淡藍雪面，與碰撞走廊共用同一份資料。 */
export function SnowLane({ roads }: { roads: readonly ShirakawaRoad[] }) {
  return <group>
    {roads.map((road) => (
      <mesh
        key={road.id}
        position={[road.x, 0.02, road.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={M.snowShade}
        receiveShadow
      >
        <planeGeometry args={[road.width, road.length]} />
      </mesh>
    ))}
  </group>;
}

const SNOW_COUNT = 420;
const SNOW_AREA = 46;

/** 柔和飄雪粒子：在分區上空緩慢落下，落地後回到高空。 */
export function Snowfall({ count = SNOW_COUNT }: { count?: number }) {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      array[index * 3] = (Math.random() - 0.5) * SNOW_AREA;
      array[index * 3 + 1] = Math.random() * 18;
      array[index * 3 + 2] = (Math.random() - 0.5) * SNOW_AREA;
    }
    return array;
  }, [count]);
  const speeds = useMemo(() => Array.from({ length: count }, () => 0.6 + Math.random() * 1.1), [count]);

  useFrame((_, delta) => {
    const geometry = points.current?.geometry;
    if (!geometry) return;
    const attribute = geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let index = 0; index < count; index += 1) {
      const y = attribute.getY(index) - speeds[index] * Math.min(delta, 0.05);
      attribute.setY(index, y < 0 ? 16 + Math.random() * 2 : y);
    }
    attribute.needsUpdate = true;
  });

  return <points ref={points}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[positions, 3]} />
    </bufferGeometry>
    <pointsMaterial color="#ffffff" size={0.14} sizeAttenuation transparent opacity={0.82} depthWrite={false} />
  </points>;
}
