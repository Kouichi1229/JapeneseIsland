'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../types';
import { NIGHT_AMBER } from './nightLighting';

export type YataiFoodId = 'dango' | 'apple' | 'yakisoba' | 'takoyaki';

export interface YataiFoodInfo {
  id: YataiFoodId;
  japanese: string;
  reading: string;
  label: string;
  emoji: string;
  tasteLabel: string;
  onomatopoeia: string;
  culture: string;
  accent: string;
}

export const YATAI_FOOD_INFO: Record<YataiFoodId, YataiFoodInfo> = {
  dango: {
    id: 'dango',
    japanese: '三色団子',
    reading: 'さんしょくだんご',
    label: '三色糰子',
    emoji: '🍡',
    tasteLabel: '品嚐三色糰子',
    onomatopoeia: 'もちもち！（Q彈！）',
    culture: '糰子原是獻給神明的供品；三色象徵櫻花、白雪與紅葉，是花見祭典的定番甜點。',
    accent: '#e8849a',
  },
  apple: {
    id: 'apple',
    japanese: 'りんご飴',
    reading: 'りんごあめ',
    label: '蘋果糖',
    emoji: '🍎',
    tasteLabel: '品嚐蘋果糖',
    onomatopoeia: 'パリパリ！（脆脆的！）',
    culture: '蘋果糖自明治時代的祭典攤位流傳至今，糖衣冷卻後像玻璃一樣脆，咬下會有清脆聲響。',
    accent: '#b8362f',
  },
  yakisoba: {
    id: 'yakisoba',
    japanese: '焼きそば',
    reading: 'やきそば',
    label: '炒麵',
    emoji: '🍜',
    tasteLabel: '品嚐鐵板炒麵',
    onomatopoeia: 'あつあつ！（熱騰騰！）',
    culture: '日式炒麵是戰後鐵板攤販文化的代表，醬汁香氣與紅薑絲是祭典夜晚最熟悉的氣味。',
    accent: '#b06a2c',
  },
  takoyaki: {
    id: 'takoyaki',
    japanese: 'たこ焼き',
    reading: 'たこやき',
    label: '章魚燒',
    emoji: '🐙',
    tasteLabel: '品嚐章魚燒',
    onomatopoeia: 'あつあつ！（熱騰騰！）',
    culture: '章魚燒發源於大阪，據說最早是兒童零食「收音機燒」，圓滾滾的造型象徵團圓。',
    accent: '#c94f3f',
  },
};

const NOREN_TEXT: Record<YataiFoodId, string> = {
  dango: '団子',
  apple: 'りんご飴',
  yakisoba: '焼きそば',
  takoyaki: 'たこ焼き',
};

/** 以 CanvasTexture 繪製奶油和紙暖簾：紅藍染邊、毛筆字與朱紅落款。 */
function createNorenCanvas(text: string, accent: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const paper = ctx.createLinearGradient(0, 0, 0, canvas.height);
  paper.addColorStop(0, '#fff8e8');
  paper.addColorStop(0.55, '#f7ecd5');
  paper.addColorStop(1, '#efdfc2');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 和紙纖維：細短線與淡斑點，遠看仍保有奶油紙質感。
  ctx.save();
  for (let index = 0; index < 260; index += 1) {
    const x = (index * 97) % canvas.width;
    const y = (index * 53) % canvas.height;
    ctx.strokeStyle = index % 3 === 0 ? 'rgba(160,128,86,.12)' : 'rgba(255,255,255,.34)';
    ctx.lineWidth = index % 5 === 0 ? 1.6 : 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22 + (index % 4) * 8, y + (index % 2 ? 2 : -2));
    ctx.stroke();
  }
  ctx.restore();

  // 紅／藍傳統邊框。
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, canvas.width, 16);
  ctx.fillRect(0, canvas.height - 16, canvas.width, 16);
  ctx.fillStyle = '#2f4f7a';
  ctx.fillRect(0, 20, canvas.width, 7);
  ctx.fillRect(0, canvas.height - 27, canvas.width, 7);
  ctx.fillStyle = 'rgba(184,54,47,.8)';
  ctx.fillRect(0, 31, canvas.width, 3);
  ctx.fillRect(0, canvas.height - 34, canvas.width, 3);

  // 三片暖簾的布邊陰影，讓分割線更有層次。
  for (const x of [canvas.width / 3, (canvas.width / 3) * 2]) {
    const shade = ctx.createLinearGradient(x - 18, 0, x + 18, 0);
    shade.addColorStop(0, 'rgba(94,66,38,0)');
    shade.addColorStop(0.5, 'rgba(94,66,38,.18)');
    shade.addColorStop(1, 'rgba(94,66,38,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(x - 18, 0, 36, canvas.height);
  }

  // 毛筆字：多層描繪模擬墨韻與飛白。
  const chars = [...text];
  const fontSize = chars.length > 3 ? 112 : 186;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${fontSize}px "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "Songti TC", serif`;
  const spacing = fontSize * 1.08;
  const startX = canvas.width / 2 - (spacing * (chars.length - 1)) / 2;
  chars.forEach((char, index) => {
    const x = startX + spacing * index;
    const y = canvas.height / 2 + 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((index % 2 ? 1 : -1) * 0.015);
    ctx.fillStyle = 'rgba(58,43,34,.18)';
    ctx.fillText(char, 3, 5);
    ctx.fillStyle = '#3a2b22';
    ctx.fillText(char, 0, 0);
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#6d5a44';
    ctx.fillText(char, -2.5, -2);
    ctx.globalAlpha = 1;
    // 幾筆飛白，讓字緣不至於像電腦字型。
    ctx.strokeStyle = 'rgba(255,248,232,.5)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let line = 0; line < 4; line += 1) {
      const offset = (index * 13 + line * 17) % 26 - 13;
      ctx.beginPath();
      ctx.moveTo(offset, -fontSize * 0.26 + line * 10);
      ctx.lineTo(offset + 6, -fontSize * 0.2 + line * 10);
      ctx.stroke();
    }
    ctx.restore();
  });

  // 朱紅落款印章。
  const sealX = canvas.width - 108;
  const sealY = canvas.height - 112;
  ctx.fillStyle = '#c0392f';
  ctx.beginPath();
  ctx.roundRect(sealX, sealY, 68, 68, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,220,.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(sealX + 6, sealY + 6, 56, 56, 7);
  ctx.stroke();
  ctx.fillStyle = '#fff4e6';
  ctx.font = '900 30px "Yu Mincho", "Hiragino Mincho ProN", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('祭', sealX + 34, sealY + 36);

  return canvas;
}

/** 三片式暖簾：同一張高解析畫布切成三等份，布片間留出透氣縫隙。 */
export function YataiNoren({ id, width = 2.3, height = 0.62 }: { id: YataiFoodId; width?: number; height?: number }) {
  const info = YATAI_FOOD_INFO[id];
  const textures = useMemo(() => {
    const canvas = createNorenCanvas(NOREN_TEXT[id], info.accent);
    if (!canvas) return [];
    return [0, 1, 2].map((panel) => {
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.offset.x = panel / 3;
      texture.repeat.x = 1 / 3;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.needsUpdate = true;
      return texture;
    });
  }, [id, info.accent]);

  useEffect(() => () => textures.forEach((texture) => texture.dispose()), [textures]);

  if (!textures.length) return null;
  const gap = 0.045;
  const panelWidth = (width - gap * 2) / 3;
  return <group>
    <mesh position={[0, height, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.028, 0.028, width + 0.14, 8]} />
      <meshStandardMaterial color="#6d4b2f" roughness={0.9} flatShading />
    </mesh>
    {[0, 1, 2].map((panel) => {
      const x = (panel - 1) * (panelWidth + gap);
      return <group key={panel} position={[x, height / 2, 0]} rotation={[0, 0, (panel - 1) * 0.018]}>
        <mesh castShadow>
          <planeGeometry args={[panelWidth, height, 1, 3]} />
          <meshStandardMaterial map={textures[panel]} roughness={0.94} side={THREE.DoubleSide} transparent />
        </mesh>
        <mesh position={[0, -height / 2 + 0.012, 0.004]}>
          <boxGeometry args={[panelWidth, 0.024, 0.008]} />
          <meshStandardMaterial color={info.accent} roughness={0.8} />
        </mesh>
      </group>;
    })}
  </group>;
}

/** 屋台暖黃提燈：竹骨、奶油紙身與夜間暖光。 */
export function YataiLantern({ x, night }: { x: number; night: boolean }) {
  return <group position={[x, 2.1, 0]}>
    <mesh position={[0, -0.12, 0]}>
      <cylinderGeometry args={[0.008, 0.008, 0.24, 4]} />
      <meshStandardMaterial color="#5c4027" roughness={0.9} />
    </mesh>
    <mesh position={[0, -0.36, 0]} scale={[1, 1.18, 1]} castShadow>
      <sphereGeometry args={[0.13, 12, 10]} />
      <meshStandardMaterial
        color={night ? '#ffe2ad' : '#fff0cc'}
        emissive={NIGHT_AMBER}
        emissiveIntensity={night ? 2.4 : 0.32}
        roughness={0.66}
        flatShading
      />
    </mesh>
    {[-0.2, -0.36, -0.52].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.128, 0.007, 4, 14]} />
      <meshStandardMaterial color="#c58a4a" roughness={0.7} />
    </mesh>)}
    <mesh position={[0, -0.2, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.03, 8]} />
      <meshStandardMaterial color="#4a3322" roughness={0.8} />
    </mesh>
    <mesh position={[0, -0.53, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.03, 8]} />
      <meshStandardMaterial color="#4a3322" roughness={0.8} />
    </mesh>
    {night && <pointLight position={[0, -0.36, 0.18]} intensity={1.4} distance={4.2} decay={2} color="#ffcf8a" />}
  </group>;
}

/** 三色糰子串（手持與攤位共用）。 */
export function DangoSkewer({ colors = ['#f4b6c2', '#fff1dd', '#b7d8a0'] as const, scale = 1 }: { colors?: readonly string[]; scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, -0.01, 0]}>
      <cylinderGeometry args={[0.009, 0.009, 0.4, 5]} />
      <meshStandardMaterial color="#c9a06a" roughness={0.88} />
    </mesh>
    {colors.map((color, index) => <mesh key={color + index} position={[0, 0.075 - index * 0.072, 0]} castShadow>
      <sphereGeometry args={[0.052, 12, 10]} />
      <meshStandardMaterial color={color} roughness={0.62} flatShading />
    </mesh>)}
    <mesh position={[0, 0.075, 0.035]} scale={[0.42, 0.3, 0.24]}>
      <sphereGeometry args={[0.052, 8, 6]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.42} />
    </mesh>
  </group>;
}

/** 亮紅蘋果糖：糖衣高光＋木籤＋小葉片。 */
export function AppleCandy({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, -0.04, 0]}>
      <cylinderGeometry args={[0.008, 0.008, 0.3, 5]} />
      <meshStandardMaterial color="#c9a06a" roughness={0.88} />
    </mesh>
    <mesh position={[0, 0.12, 0]} castShadow>
      <sphereGeometry args={[0.078, 14, 12]} />
      <meshStandardMaterial color="#d93327" roughness={0.2} metalness={0.18} emissive="#6e0f0a" emissiveIntensity={0.24} />
    </mesh>
    <mesh position={[-0.028, 0.155, 0.048]} scale={[0.46, 0.34, 0.26]}>
      <sphereGeometry args={[0.078, 10, 8]} />
      <meshBasicMaterial color="#fff7f2" transparent opacity={0.7} />
    </mesh>
    <mesh position={[0, 0.205, 0]} rotation={[0, 0, 0.5]} scale={[1, 0.5, 0.5]}>
      <coneGeometry args={[0.034, 0.075, 4]} />
      <meshStandardMaterial color="#7fae5a" roughness={0.7} flatShading />
    </mesh>
    {[[-0.04, 0.17], [0.045, 0.12], [0.01, 0.07]].map(([x, y], index) => <mesh key={index} position={[x, y, 0.055]} scale={0.35}>
      <octahedronGeometry args={[0.02, 0]} />
      <meshBasicMaterial color="#fff3d8" transparent opacity={0.8} />
    </mesh>)}
  </group>;
}

/** 炒麵紙盒：金黃麵條、高麗菜綠點與紅薑絲。 */
export function YakisobaBox({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh castShadow>
      <boxGeometry args={[0.2, 0.055, 0.13]} />
      <meshStandardMaterial color="#f6ead2" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0, 0.045, 0]} scale={[1.35, 0.34, 1]}>
      <sphereGeometry args={[0.085, 12, 9]} />
      <meshStandardMaterial color="#b5762f" roughness={0.78} flatShading />
    </mesh>
    {[[-0.055, 0.02], [0.045, -0.015], [0.0, 0.045], [-0.02, -0.04]].map(([x, z], index) => <mesh key={index} position={[x, 0.085, z]}>
      <boxGeometry args={[0.026, 0.012, 0.026]} />
      <meshStandardMaterial color="#6aa34f" roughness={0.7} flatShading />
    </mesh>)}
    {[[-0.03, 0.06, 0.4], [0.02, 0.075, -0.5], [0.05, 0.06, 0.2]].map(([x, y, rot], index) => <mesh key={index} position={[x, y, 0.01]} rotation={[0, rot, 0.3]}>
      <boxGeometry args={[0.05, 0.009, 0.012]} />
      <meshStandardMaterial color="#d94a3d" roughness={0.7} />
    </mesh>)}
    <mesh position={[0, 0.07, 0.04]} rotation={[0, 0, 0.2]}>
      <boxGeometry args={[0.07, 0.006, 0.05]} />
      <meshStandardMaterial color="#2f4a35" roughness={0.8} />
    </mesh>
  </group>;
}

/** 章魚燒木舟：圓滾滾章魚燒、深褐醬汁與海苔粉。 */
export function TakoyakiBoat({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, -0.01, 0]} castShadow>
      <boxGeometry args={[0.22, 0.03, 0.11]} />
      <meshStandardMaterial color="#b98b58" roughness={0.9} flatShading />
    </mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[0, 0.025, side * 0.052]} rotation={[side * 0.5, 0, 0]}>
      <boxGeometry args={[0.22, 0.045, 0.018]} />
      <meshStandardMaterial color="#a97c4c" roughness={0.9} flatShading />
    </mesh>)}
    {[[-0.065, -0.015], [0, -0.02], [0.065, -0.015], [-0.032, 0.032], [0.032, 0.032]].map(([x, z], index) => <group key={index} position={[x, 0.045, z]}>
      <mesh castShadow>
        <sphereGeometry args={[0.04, 10, 8]} />
        <meshStandardMaterial color="#c98a45" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 0.026, 0]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[0.031, 8, 6]} />
        <meshStandardMaterial color="#5a3218" roughness={0.55} />
      </mesh>
      <mesh position={[0.012, 0.035, 0.008]} scale={0.4}>
        <boxGeometry args={[0.026, 0.006, 0.026]} />
        <meshStandardMaterial color="#3f5a3a" roughness={0.8} />
      </mesh>
    </group>)}
  </group>;
}

/** 手持美食統一入口：第三階段漫步時持續掛在右手。 */
export function YataiFoodModel({ id, scale = 1 }: { id: YataiFoodId; scale?: number }) {
  if (id === 'dango') return <DangoSkewer scale={scale} />;
  if (id === 'apple') return <AppleCandy scale={scale} />;
  if (id === 'yakisoba') return <YakisobaBox scale={scale} />;
  return <TakoyakiBoat scale={scale} />;
}

/** 攤位木桌上的 Low-Poly 展示：竹盤糰子、蘋果糖木架、鐵板炒麵與章魚燒舟皿。 */
export function YataiFoodDisplay({ id }: { id: YataiFoodId }) {
  if (id === 'dango') {
    return <group position={[0, 1.24, 0.16]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.29, 0.27, 0.035, 12]} />
        <meshStandardMaterial color="#d9b77a" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.34, 0.006, 0.2]} />
        <meshStandardMaterial color="#8fae63" roughness={0.9} />
      </mesh>
      {[-0.15, 0, 0.15].map((x, index) => <group key={x} position={[x, 0.09, 0.02]} rotation={[0, 0, Math.PI / 2 - 0.16 + index * 0.08]}>
        <DangoSkewer scale={1.15} />
      </group>)}
      {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.035, -0.12]} scale={[1, 0.4, 0.7]}>
        <icosahedronGeometry args={[0.045, 0]} />
        <meshStandardMaterial color="#f3a9b8" roughness={0.7} flatShading />
      </mesh>)}
    </group>;
  }
  if (id === 'apple') {
    return <group position={[0, 1.24, 0.16]}>
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.48, 0.06, 0.24]} />
        <meshStandardMaterial color="#a97c4c" roughness={0.9} flatShading />
      </mesh>
      {[-0.16, 0.16].map((x) => <mesh key={x} position={[x, 0.13, -0.06]} castShadow>
        <boxGeometry args={[0.04, 0.2, 0.04]} />
        <meshStandardMaterial color="#8a5f3c" roughness={0.9} flatShading />
      </mesh>)}
      <mesh position={[0, 0.23, -0.06]} castShadow>
        <boxGeometry args={[0.42, 0.035, 0.04]} />
        <meshStandardMaterial color="#8a5f3c" roughness={0.9} flatShading />
      </mesh>
      {[-0.17, -0.06, 0.06, 0.17].map((x, index) => <group key={x} position={[x, 0.1 + (index % 2) * 0.025, 0.02]} rotation={[0, 0, (index - 1.5) * 0.08]}>
        <AppleCandy scale={0.62} />
      </group>)}
    </group>;
  }
  if (id === 'yakisoba') {
    return <group position={[0, 1.24, 0.16]}>
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.06, 14]} />
        <meshStandardMaterial color="#3f3f45" roughness={0.62} metalness={0.4} flatShading />
      </mesh>
      <mesh position={[0, 0.075, 0]} scale={[1.5, 0.42, 1]}>
        <sphereGeometry args={[0.19, 14, 10]} />
        <meshStandardMaterial color="#b5762f" roughness={0.78} flatShading />
      </mesh>
      {[[-0.12, 0.08], [0.1, -0.06], [0.02, 0.12], [-0.05, -0.12], [0.16, 0.06]].map(([x, z], index) => <mesh key={index} position={[x, 0.12, z]}>
        <boxGeometry args={[0.045, 0.02, 0.045]} />
        <meshStandardMaterial color="#6aa34f" roughness={0.7} flatShading />
      </mesh>)}
      {[[-0.08, 0.14], [0.06, 0.15], [0.14, 0.11]].map(([x, z], index) => <mesh key={index} position={[x, 0.13, z]} rotation={[0, index * 0.7, 0.25]}>
        <boxGeometry args={[0.08, 0.012, 0.016]} />
        <meshStandardMaterial color="#d94a3d" roughness={0.7} />
      </mesh>)}
      <mesh position={[0, 0.1, -0.13]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.12, 0.008, 0.08]} />
        <meshStandardMaterial color="#2f4a35" roughness={0.8} />
      </mesh>
      <group position={[0.2, 0.11, 0.06]} rotation={[0, 0, 0.18]}>
        <mesh>
          <cylinderGeometry args={[0.012, 0.012, 0.28, 5]} />
          <meshStandardMaterial color="#c9a06a" roughness={0.9} />
        </mesh>
        <mesh position={[0.02, 0.06, 0]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[0.12, 0.012, 0.03]} />
          <meshStandardMaterial color="#c9a06a" roughness={0.9} />
        </mesh>
      </group>
    </group>;
  }
  return <group position={[0, 1.24, 0.16]}>
    <mesh position={[-0.12, 0.035, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.34, 0.07, 0.3]} />
      <meshStandardMaterial color="#3f3f45" roughness={0.6} metalness={0.35} flatShading />
    </mesh>
    {[[-0.22, -0.06], [-0.12, -0.06], [-0.02, -0.06], [-0.22, 0.06], [-0.12, 0.06], [-0.02, 0.06]].map(([x, z], index) => <mesh key={index} position={[x, 0.075, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.012, 10]} />
      <meshStandardMaterial color="#2a2a2e" roughness={0.7} />
    </mesh>)}
    <group position={[0.2, 0.08, 0.01]} rotation={[0, 0.2, 0]}>
      <TakoyakiBoat scale={1.15} />
    </group>
    <mesh position={[0.22, 0.1, 0.14]} rotation={[0, 0, -0.2]}>
      <cylinderGeometry args={[0.006, 0.006, 0.16, 4]} />
      <meshStandardMaterial color="#c9a06a" roughness={0.9} />
    </mesh>
  </group>;
}

export const YATAI_SHOPKEEPER_APPEARANCE: Record<YataiFoodId, CharacterAppearance> = {
  dango: {
    headwear: 'edo-tenugui', hairStyle: 'buns', hairColor: 'chestnut', skinTone: 'warm',
    eyeStyle: 1, eyebrowStyle: 2, mouthStyle: 1, eyeColor: 'deep-brown',
    outfit: 'furisode', shirtColor: '#eda3bb', pet: 'none',
  },
  apple: {
    headwear: 'headband', hairStyle: 'parted', hairColor: 'charcoal', skinTone: 'porcelain',
    eyeStyle: 2, eyebrowStyle: 1, mouthStyle: 3, eyeColor: 'deep-blue',
    outfit: 'indigo-haori', shirtColor: '#334b78', pet: 'none',
  },
  yakisoba: {
    headwear: 'headband', hairStyle: 'spiky', hairColor: 'chestnut', skinTone: 'tan',
    eyeStyle: 3, eyebrowStyle: 3, mouthStyle: 4, eyeColor: 'amber',
    outfit: 'matcha-cape', shirtColor: '#668b58', pet: 'none',
  },
  takoyaki: {
    headwear: 'edo-tenugui', hairStyle: 'short', hairColor: 'charcoal', skinTone: 'warm',
    eyeStyle: 4, eyebrowStyle: 1, mouthStyle: 2, eyeColor: 'deep-brown',
    outfit: 'indigo-dye-haori', shirtColor: '#26406b', pet: 'none',
  },
};

/** 衣櫃頭飾分頁的蘋果糖髮飾縮圖（不更動 AvatarUiIcons 共用圖示庫）。 */
export function AppleCandyHairpinPreview({ className = 'h-full w-full' }: { className?: string }) {
  return <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="50" cy="58" r="23" fill="#ffe8d8" stroke="#4a3525" strokeWidth="2.2" opacity="0.5" />
    <g transform="rotate(-18 50 50)">
      <path d="M50 84 L50 48" stroke="#c9a06a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="38" r="19" fill="#d93327" stroke="#7f1a12" strokeWidth="2.4" />
      <path d="M40 31 C36 27 38 21 44 21 C47 21 49 24 50 27 C51 24 53 21 56 21 C62 21 64 27 60 31 C56 35 50 38 50 38 C50 38 44 35 40 31 Z" fill="#fff7f2" opacity="0.72" />
      <path d="M50 19 C52 12 58 10 62 12 C58 14 56 17 55 22 Z" fill="#7fae5a" stroke="#4f7a38" strokeWidth="1.6" />
      <circle cx="50" cy="38" r="19" fill="none" stroke="#ff9a8a" strokeWidth="1.2" opacity="0.6" />
    </g>
    <circle cx="29" cy="24" r="2.2" fill="#f6d76b" />
    <circle cx="73" cy="30" r="1.7" fill="#f6d76b" />
    <circle cx="68" cy="18" r="1.3" fill="#f6d76b" />
  </svg>;
}
