'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { SIGNBOARD_PANEL } from '../../../data/okinawa/signRegistry';

/** 學習沙盒沿路的小型街景道具；全部以 Three.js 內建幾何體拼裝。 */

export function YuiRailStation({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    {[-2.4, 0, 2.4].map((z) => <group key={`rail-column-${z}`} position={[0, 0, z]}>
      <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 3, 6]} /><meshStandardMaterial color="#b9b1a3" roughness={0.95} /></mesh>
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.42, 0.24, 0.42]} /><meshStandardMaterial color="#a79d8d" roughness={0.95} /></mesh>
    </group>)}
    <mesh position={[0, 3.02, 0]} castShadow><boxGeometry args={[0.62, 0.2, 5.9]} /><meshStandardMaterial color="#9b9385" roughness={0.9} /></mesh>
    <mesh position={[0, 3.2, 0]}><boxGeometry args={[0.18, 0.08, 5.7]} /><meshStandardMaterial color="#6e737b" metalness={0.35} roughness={0.5} /></mesh>
    <group position={[0, 3.56, -0.4]}>
      <mesh castShadow><boxGeometry args={[0.74, 0.52, 2.5]} /><meshStandardMaterial color="#f8f9fa" roughness={0.45} /></mesh>
      <mesh position={[0, -0.08, 0]}><boxGeometry args={[0.76, 0.13, 2.52]} /><meshStandardMaterial color="#d93829" roughness={0.5} /></mesh>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.76, 0.16, 2.3]} /><meshStandardMaterial color="#263238" roughness={0.18} metalness={0.2} /></mesh>
      <mesh position={[0, 0.1, 1.26]}><boxGeometry args={[0.5, 0.16, 0.02]} /><meshStandardMaterial color="#263238" roughness={0.18} /></mesh>
    </group>
    <mesh position={[0, 1.4, 2.1]} castShadow><boxGeometry args={[1.5, 0.12, 1.2]} /><meshStandardMaterial color="#c9c2b4" roughness={0.9} /></mesh>
    <mesh position={[0, 1.9, 2.1]}><boxGeometry args={[0.08, 0.9, 0.08]} /><meshStandardMaterial color="#6e737b" metalness={0.3} /></mesh>
    <mesh position={[0.35, 2.34, 2.1]}><boxGeometry args={[0.75, 0.42, 0.05]} /><meshStandardMaterial color="#f4ead8" roughness={0.8} /></mesh>
    <mesh position={[0.35, 2.34, 2.08]}><boxGeometry args={[0.68, 0.3, 0.03]} /><meshStandardMaterial color="#d93829" roughness={0.7} /></mesh>
  </group>;
}

export function CustomsBooth({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[1.5, 1.1, 0.6]} /><meshStandardMaterial color="#e8dcc4" roughness={0.9} /></mesh>
    <mesh position={[0, 1.12, 0]} castShadow><boxGeometry args={[1.66, 0.1, 0.74]} /><meshStandardMaterial color="#b83f32" roughness={0.75} /></mesh>
    <mesh position={[0, 0.62, 0.31]}><boxGeometry args={[1.2, 0.36, 0.03]} /><meshStandardMaterial color="#7fb7c9" roughness={0.4} /></mesh>
    <mesh position={[0, 1.36, -0.1]}><boxGeometry args={[1.4, 0.08, 0.08]} /><meshStandardMaterial color="#6b4a35" /></mesh>
    <mesh position={[-0.42, 1.24, -0.1]}><boxGeometry args={[0.42, 0.24, 0.03]} /><meshStandardMaterial color="#f4ead8" /></mesh>
    <mesh position={[0.42, 1.24, -0.1]}><boxGeometry args={[0.42, 0.24, 0.03]} /><meshStandardMaterial color="#f4ead8" /></mesh>
  </group>;
}

export function Noren({ position, color }: { position: [number, number, number]; color: string }) {
  return <group position={position}>
    <mesh position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 1.1, 5]} /><meshStandardMaterial color="#6b4a35" /></mesh>
    {[-0.34, 0, 0.34].map((x) => <mesh key={`noren-${x}`} position={[x, -0.3, 0]}>
      <planeGeometry args={[0.3, 0.62]} />
      <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

export function LaundryLine({ position }: { position: [number, number, number] }) {
  const colors = ['#e05a6d', '#f4ead8', '#6ba3c9', '#f0c75e'];
  return <group position={position}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 2.4, 4]} /><meshStandardMaterial color="#7a5a3a" /></mesh>
    {colors.map((color, index) => <mesh key={`laundry-${index}`} position={[-0.9 + index * 0.6, -0.28, 0]}>
      <planeGeometry args={[0.34, 0.44]} />
      <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

const CLOUD_PUFFS: [number, number, number, number][] = [
  [-7.2, -2.4, 3.4, 1.1], [-5.9, -2.8, 4.1, 0.8], [-8.1, -3.1, 2.5, 0.7],
  [7.0, -2.9, -2.2, 1.2], [6.0, -3.3, -1.2, 0.8], [7.8, -3.5, -3.0, 0.7],
  [-3.4, -4.8, -6.6, 1.0], [-2.2, -5.1, -7.2, 0.8],
  [4.6, -5.4, 5.4, 1.1], [5.6, -5.8, 6.1, 0.8],
  [0.4, -6.4, -2.6, 1.4], [-0.8, -6.9, -1.8, 1.0],
  [-9.4, -0.9, 2.2, 0.8], [9.5, -1.0, -0.5, 0.9], [-2.0, -1.1, -9.6, 1.0], [5.5, -0.8, 8.4, 0.85],
];

/**
 * 島底岩盤與雲海：半徑由呼叫端決定，五大觀光沙盒島與舊版小島共用同一份幾何。
 * 雲朵依島嶼半徑往外繞，避免整片雲埋進島底。
 */
const CLOUD_RADIUS_RATIO = 23.6;
const CLOUD_BASE_ORBIT = 1.45;

export function FloatingBase({ radius = CLOUD_RADIUS_RATIO }: { radius?: number } = {}) {
  const coneHeight = radius * 0.29;
  const scale = radius / CLOUD_RADIUS_RATIO;
  return <group>
    <mesh position={[0, -coneHeight / 2 + 0.06, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
      <coneGeometry args={[radius, coneHeight, 56, 1, true]} />
      <meshStandardMaterial color="#a9825c" roughness={1} flatShading side={THREE.DoubleSide} />
    </mesh>
    {[0.1, 0.26, 0.42, 0.58].map((ratio, index) => <mesh key={`strata-${ratio}`} position={[0, -ratio * coneHeight, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius * (0.96 - index * 0.1), radius * 0.007 + 0.03, 6, 56]} />
      <meshStandardMaterial color={index % 2 ? '#8c6848' : '#b99772'} roughness={1} />
    </mesh>)}
    {[-0.42, -0.18, 0.16, 0.4].map((offset, index) => <mesh key={`root-${offset}`} position={[radius * offset, -coneHeight * 0.2 - index * 0.25, radius * (0.15 - index * 0.03)]} rotation={[0, 0, 0.18 - index * 0.12]}>
      <cylinderGeometry args={[0.03, 0.05, 1.1 + index * 0.25, 5]} />
      <meshStandardMaterial color="#5f7a3e" roughness={1} />
    </mesh>)}
    <mesh position={[0, -coneHeight - 1.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[36 + radius * 2, 40]} />
      <meshStandardMaterial color="#f7fbff" roughness={1} transparent opacity={0.92} />
    </mesh>
    {CLOUD_PUFFS.map(([x, y, z, puffScale], index) => <group key={`cloud-${index}`} position={[x * CLOUD_BASE_ORBIT * scale, y * scale, z * CLOUD_BASE_ORBIT * scale]} scale={puffScale * Math.max(0.8, scale)}>
      <mesh><sphereGeometry args={[0.9, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.9} /></mesh>
      <mesh position={[0.75, -0.1, 0.1]}><sphereGeometry args={[0.62, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.85} /></mesh>
      <mesh position={[-0.7, -0.08, -0.05]}><sphereGeometry args={[0.55, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.85} /></mesh>
    </group>)}
  </group>;
}

export function UtilityPole({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 2.2, 0]} castShadow><cylinderGeometry args={[0.07, 0.09, 4.4, 8]} /><meshStandardMaterial color="#9b9385" roughness={1} /></mesh>
    <mesh position={[0, 3.8, 0]}><boxGeometry args={[0.9, 0.07, 0.07]} /><meshStandardMaterial color="#6e737b" roughness={0.8} /></mesh>
    <mesh position={[0, 3.55, 0]}><boxGeometry args={[0.7, 0.05, 0.05]} /><meshStandardMaterial color="#6e737b" roughness={0.8} /></mesh>
    <mesh position={[0, 4.2, 0]}><cylinderGeometry args={[0.02, 0.02, 0.5, 4]} /><meshStandardMaterial color="#6e737b" /></mesh>
  </group>;
}

export function Wire({ from, to, sag = 0.35 }: { from: [number, number, number]; to: [number, number, number]; sag?: number }) {
  const curve = useMemo(() => {
    const mid = new THREE.Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - sag, (from[2] + to[2]) / 2);
    return new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), mid, new THREE.Vector3(...to));
  }, [from, to, sag]);
  return <mesh><tubeGeometry args={[curve, 24, 0.012, 4, false]} /><meshStandardMaterial color="#3a3a3a" roughness={0.8} /></mesh>;
}

export function Postbox({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.34, 0.9, 0.3]} /><meshStandardMaterial color="#c0392b" roughness={0.8} /></mesh>
    <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.18, 0.18, 0.06, 12]} /><meshStandardMaterial color="#a93226" roughness={0.8} /></mesh>
    <mesh position={[0, 0.68, 0.16]}><boxGeometry args={[0.22, 0.03, 0.02]} /><meshStandardMaterial color="#3a1f1a" /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.04, 0.04, 0.1, 6]} /><meshStandardMaterial color="#555555" /></mesh>
  </group>;
}

export function SignBoard({ position, text, color = '#2b5b84', rotation = 0 }: { position: [number, number, number]; text: string; color?: string; rotation?: number }) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.round((512 * SIGNBOARD_PANEL.height) / SIGNBOARD_PANEL.width);
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = '#f7f1e3';
      context.lineWidth = 14;
      context.strokeRect(9, 9, canvas.width - 18, canvas.height - 18);
      context.fillStyle = '#f7f1e3';
      const fontSize = Math.min(96, Math.floor((canvas.width - 48) / Math.max(Array.from(text).length, 1)));
      context.font = `bold ${fontSize}px "Noto Sans JP", sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [text, color]);
  useEffect(() => () => texture?.dispose(), [texture]);
  const panelBottom = SIGNBOARD_PANEL.centerY - SIGNBOARD_PANEL.height / 2;
  const postHeight = panelBottom - SIGNBOARD_PANEL.postGap;
  return <group position={position} rotation={[0, rotation, 0]}>
    {/* 立柱只接到牌面下緣，T 型托架從下方撐住木牌，絕不穿過牌面。 */}
    <mesh position={[0, postHeight / 2, 0]} castShadow><cylinderGeometry args={[0.045, 0.055, postHeight, 6]} /><meshStandardMaterial color="#6e737b" roughness={0.8} /></mesh>
    <mesh position={[0, panelBottom - SIGNBOARD_PANEL.postGap / 2, 0]} castShadow><boxGeometry args={[SIGNBOARD_PANEL.width * 0.9, 0.05, SIGNBOARD_PANEL.thickness]} /><meshStandardMaterial color="#6e737b" roughness={0.8} /></mesh>
    <mesh position={[0, SIGNBOARD_PANEL.centerY, 0]} castShadow>
      <boxGeometry args={[SIGNBOARD_PANEL.width, SIGNBOARD_PANEL.height, SIGNBOARD_PANEL.thickness]} />
      <meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : color} roughness={0.7} />
    </mesh>
  </group>;
}
