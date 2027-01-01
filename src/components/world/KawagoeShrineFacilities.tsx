'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ISLAND_SURFACE_Y, KAWAGOE_CORRIDOR, KAWAGOE_TAI_BOXES, kawagoeCorridorPosts } from './islandLayout';
import { registerSharedResources } from '../../utils/sharedResourceRegistry';

const MATERIALS = {
  wood: new THREE.MeshStandardMaterial({ color: '#a9744b', roughness: 0.9, flatShading: true }),
  darkWood: new THREE.MeshStandardMaterial({ color: '#5c3f2b', roughness: 0.92, flatShading: true }),
  beam: new THREE.MeshStandardMaterial({ color: '#8a5c3b', roughness: 0.92, flatShading: true }),
  roof: new THREE.MeshStandardMaterial({ color: '#6f4b33', roughness: 0.94, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: '#b4b0a3', roughness: 1, flatShading: true }),
  string: new THREE.MeshStandardMaterial({ color: '#6b5a4a', roughness: 0.9 }),
  chime: new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.72,
    emissive: '#5f7288',
    emissiveIntensity: 0.22,
  }),
  tanzaku: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, side: THREE.DoubleSide }),
  tai: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, flatShading: true }),
  water: new THREE.MeshStandardMaterial({ color: '#6fb6c9', roughness: 0.24, metalness: 0.18 }),
  eye: new THREE.MeshStandardMaterial({ color: '#2b2733', roughness: 0.6 }),
  gold: new THREE.MeshStandardMaterial({ color: '#d4a94a', roughness: 0.35, metalness: 0.5 }),
  line: new THREE.MeshStandardMaterial({ color: '#f6f1e6', roughness: 0.8 }),
};

const CHIME_COLORS = ['#e8869b', '#7cc4d8', '#f2c96b', '#9fd39a', '#c9a8e8', '#f6f1e6'];
const TANZAKU_COLORS = ['#fbf8f1', '#fbf8f1', '#f7c6d3', '#cfe6f2', '#f6e3b0'];
const TAI_COLORS = ['#d6453a', '#f6f1e6'];

const CHIME_ROWS = 3;
const CHIME_COLUMNS = 21;
const CHIME_COUNT = CHIME_ROWS * CHIME_COLUMNS;
const FISH_PER_BOX = 6;
const CORRIDOR_HEIGHT = 2.3;

const signTextureCache = new Map<string, THREE.CanvasTexture>();

/**
 * 鯛魚籤箱前的木牌：以 CanvasTexture 快取，每個配色只建立一次。
 * 圖案改以紅白胖鯛剪影繪製，不依賴系統日文字型，任何環境都不會出現豆腐字。
 */
function getSignTexture(accent: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const cached = signTextureCache.get(accent);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#f8f2e4';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = accent;
  context.lineWidth = 10;
  context.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
  const drawTai = (x: number, y: number, scale: number, body: string, outline: string) => {
    context.fillStyle = body;
    context.strokeStyle = outline;
    context.lineWidth = 4;
    context.beginPath();
    context.ellipse(x, y, 30 * scale, 17 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.beginPath();
    context.moveTo(x + 28 * scale, y);
    context.lineTo(x + 46 * scale, y - 14 * scale);
    context.lineTo(x + 46 * scale, y + 14 * scale);
    context.closePath();
    context.fill();
    context.stroke();
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.ellipse(x - 2 * scale, y + 7 * scale, 20 * scale, 6 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#2b2733';
    context.beginPath();
    context.arc(x - 20 * scale, y - 4 * scale, 3.2 * scale, 0, Math.PI * 2);
    context.fill();
  };
  drawTai(92, 62, 1, '#d6453a', '#a83229');
  drawTai(168, 74, 0.82, '#fbf6ea', '#c2452f');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  signTextureCache.set(accent, texture);
  registerSharedResources([texture]);
  return texture;
}

/** 木造拱廊：InstancedMesh 柱列＋縱樑、橫樑與低面數切妻屋頂。 */
function CorridorFrame() {
  const postRef = useRef<THREE.InstancedMesh>(null);
  const baseRef = useRef<THREE.InstancedMesh>(null);

  const posts = useMemo(() => kawagoeCorridorPosts(), []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    posts.forEach((post, index) => {
      dummy.position.set(post.x, CORRIDOR_HEIGHT / 2, post.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      postRef.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.set(post.x, 0.08, post.z);
      dummy.updateMatrix();
      baseRef.current?.setMatrixAt(index, dummy.matrix);
    });
    for (const mesh of [postRef.current, baseRef.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [posts]);

  const roof = useMemo(() => {
    const { length, halfWidth } = KAWAGOE_CORRIDOR;
    const rise = 0.5;
    const span = halfWidth * 2 + 0.5;
    return {
      length: length + 0.5,
      span,
      rise,
      angle: Math.atan2(rise, span / 2),
      planeLength: Math.hypot(span / 2, rise),
      eaveY: CORRIDOR_HEIGHT + 0.1,
    };
  }, []);

  const { x, z, halfWidth, bays, length } = KAWAGOE_CORRIDOR;

  return <group>
    <instancedMesh ref={postRef} args={[undefined, undefined, posts.length]} castShadow frustumCulled={false}>
      <cylinderGeometry args={[0.09, 0.11, CORRIDOR_HEIGHT, 6]} />
      <primitive object={MATERIALS.wood} attach="material" />
    </instancedMesh>
    <instancedMesh ref={baseRef} args={[undefined, undefined, posts.length]} frustumCulled={false}>
      <cylinderGeometry args={[0.17, 0.2, 0.16, 6]} />
      <primitive object={MATERIALS.stone} attach="material" />
    </instancedMesh>

    {[-1, 1].map((side) => <mesh
      key={`beam-${side}`}
      position={[x, CORRIDOR_HEIGHT + 0.08, z + side * halfWidth]}
      material={MATERIALS.beam}
    >
      <boxGeometry args={[length + 0.36, 0.14, 0.16]} />
    </mesh>)}

    {Array.from({ length: bays + 1 }, (_, index) => <mesh
      key={`cross-beam-${index}`}
      position={[x - length / 2 + (length / bays) * index, CORRIDOR_HEIGHT + 0.16, z]}
      material={MATERIALS.beam}
    >
      <boxGeometry args={[0.13, 0.12, halfWidth * 2 + 0.34]} />
    </mesh>)}

    {[-1, 1].map((side) => <mesh
      key={`roof-plane-${side}`}
      position={[x, roof.eaveY + roof.rise / 2, z + side * (roof.span / 4)]}
      rotation={[side * roof.angle, 0, 0]}
      material={MATERIALS.roof}
      castShadow
    >
      <boxGeometry args={[roof.length, 0.08, roof.planeLength]} />
    </mesh>)}
    <mesh position={[x, roof.eaveY + roof.rise + 0.04, z]} material={MATERIALS.darkWood}>
      <boxGeometry args={[roof.length, 0.12, 0.22]} />
    </mesh>
  </group>;
}

/** 廊頂多排彩色玻璃風鈴與隨風微幅擺動的短冊。 */
function WindChimes() {
  const sphereRef = useRef<THREE.InstancedMesh>(null);
  const stringRef = useRef<THREE.InstancedMesh>(null);
  const tanzakuRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const chimes = useMemo(() => {
    const { x, z, length } = KAWAGOE_CORRIDOR;
    const usable = length - 0.5;
    const spacing = usable / (CHIME_COLUMNS - 1);
    return Array.from({ length: CHIME_COUNT }, (_, index) => {
      const row = Math.floor(index / CHIME_COLUMNS);
      const column = index % CHIME_COLUMNS;
      return {
        x: x - usable / 2 + column * spacing,
        z: z - 0.62 + row * 0.62,
        phase: (column * 0.73 + row * 1.91) % 6.28,
        color: CHIME_COLORS[index % CHIME_COLORS.length],
        paper: TANZAKU_COLORS[index % TANZAKU_COLORS.length],
      };
    });
  }, []);

  const tanzakuGeometry = useMemo(() => {
    const geometry = new THREE.BoxGeometry(0.085, 0.22, 0.006);
    geometry.translate(0, -0.11, 0);
    return geometry;
  }, []);

  useLayoutEffect(() => {
    const tint = new THREE.Color();
    chimes.forEach((chime, index) => {
      dummy.position.set(chime.x, 2.12, chime.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      sphereRef.current?.setMatrixAt(index, dummy.matrix);
      sphereRef.current?.setColorAt(index, tint.set(chime.color));

      dummy.position.set(chime.x, 2.27, chime.z);
      dummy.updateMatrix();
      stringRef.current?.setMatrixAt(index, dummy.matrix);

      dummy.position.set(chime.x, 2.04, chime.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      tanzakuRef.current?.setMatrixAt(index, dummy.matrix);
      tanzakuRef.current?.setColorAt(index, tint.set(chime.paper));
    });
    for (const mesh of [sphereRef.current, stringRef.current, tanzakuRef.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [chimes, dummy]);

  useFrame(({ clock }) => {
    const mesh = tanzakuRef.current;
    if (!mesh) return;
    const time = clock.elapsedTime;
    chimes.forEach((chime, index) => {
      dummy.position.set(chime.x, 2.04, chime.z);
      dummy.rotation.set(
        Math.sin(time * 1.4 + chime.phase) * 0.16 + Math.sin(time * 0.6 + chime.phase * 1.7) * 0.07,
        Math.cos(time * 0.5 + chime.phase) * 0.2,
        Math.cos(time * 1.1 + chime.phase) * 0.12,
      );
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <group>
    <instancedMesh ref={sphereRef} args={[undefined, undefined, CHIME_COUNT]} frustumCulled={false}>
      <sphereGeometry args={[0.078, 8, 6]} />
      <primitive object={MATERIALS.chime} attach="material" />
    </instancedMesh>
    <instancedMesh ref={stringRef} args={[undefined, undefined, CHIME_COUNT]} frustumCulled={false}>
      <cylinderGeometry args={[0.006, 0.006, 0.3, 4]} />
      <primitive object={MATERIALS.string} attach="material" />
    </instancedMesh>
    <instancedMesh ref={tanzakuRef} args={[tanzakuGeometry, undefined, CHIME_COUNT]} frustumCulled={false}>
      <primitive object={MATERIALS.tanzaku} attach="material" />
    </instancedMesh>
  </group>;
}

/** 紅白胖鯛神籤：身體、尾鰭與眼睛皆以 InstancedMesh 批次繪製。 */
function TaiFish() {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const tailRef = useRef<THREE.InstancedMesh>(null);
  const eyeRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const fish = useMemo(() => KAWAGOE_TAI_BOXES.flatMap((box) => {
    const cos = Math.cos(box.rotation);
    const sin = Math.sin(box.rotation);
    return Array.from({ length: FISH_PER_BOX }, (_, index) => {
      const localX = -0.28 + (index % 3) * 0.28;
      const localZ = -0.16 + Math.floor(index / 3) * 0.32;
      const yaw = box.rotation + (index % 2 === 0 ? 1 : -1) * (0.35 + (index % 3) * 0.22);
      return {
        x: box.x + localX * cos + localZ * sin,
        z: box.z - localX * sin + localZ * cos,
        y: ISLAND_SURFACE_Y + 0.64,
        yaw,
        color: TAI_COLORS[index % 2],
      };
    });
  }), []);

  useLayoutEffect(() => {
    const tint = new THREE.Color();
    fish.forEach((entry, index) => {
      dummy.position.set(entry.x, entry.y, entry.z);
      dummy.rotation.set(0, entry.yaw, 0);
      dummy.scale.set(1.3, 0.85, 0.9);
      dummy.updateMatrix();
      bodyRef.current?.setMatrixAt(index, dummy.matrix);
      bodyRef.current?.setColorAt(index, tint.set(entry.color));

      const cos = Math.cos(entry.yaw);
      const sin = Math.sin(entry.yaw);
      dummy.position.set(entry.x - 0.19 * cos, entry.y, entry.z + 0.19 * sin);
      dummy.rotation.set(0, entry.yaw, Math.PI / 2);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      tailRef.current?.setMatrixAt(index, dummy.matrix);
      tailRef.current?.setColorAt(index, tint.set(entry.color));

      [-1, 1].forEach((side) => {
        const eyeIndex = index * 2 + (side > 0 ? 1 : 0);
        const offsetX = 0.13;
        const offsetZ = side * 0.05;
        dummy.position.set(
          entry.x + offsetX * cos + offsetZ * sin,
          entry.y + 0.04,
          entry.z - offsetX * sin + offsetZ * cos,
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        eyeRef.current?.setMatrixAt(eyeIndex, dummy.matrix);
      });
    });
    for (const mesh of [bodyRef.current, tailRef.current, eyeRef.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [fish, dummy]);

  return <group>
    <instancedMesh ref={bodyRef} args={[undefined, undefined, fish.length]} castShadow frustumCulled={false}>
      <sphereGeometry args={[0.13, 8, 6]} />
      <primitive object={MATERIALS.tai} attach="material" />
    </instancedMesh>
    <instancedMesh ref={tailRef} args={[undefined, undefined, fish.length]} frustumCulled={false}>
      <coneGeometry args={[0.09, 0.16, 4]} />
      <primitive object={MATERIALS.tai} attach="material" />
    </instancedMesh>
    <instancedMesh ref={eyeRef} args={[undefined, undefined, fish.length * 2]} frustumCulled={false}>
      <sphereGeometry args={[0.018, 6, 5]} />
      <primitive object={MATERIALS.eye} attach="material" />
    </instancedMesh>
  </group>;
}

/** 木箱、迷你釣竿與木牌（每個鯛魚籤箱一組）。 */
function TaiBoxShell({ box, accent }: { box: (typeof KAWAGOE_TAI_BOXES)[number]; accent: string }) {
  const signMaterial = useMemo(() => {
    const texture = getSignTexture(accent);
    return new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, map: texture ?? undefined });
  }, [accent]);

  return <group position={[box.x, ISLAND_SURFACE_Y, box.z]} rotation={[0, box.rotation, 0]}>
    <mesh position={[0, 0.26, 0]} castShadow receiveShadow material={MATERIALS.wood}>
      <boxGeometry args={[0.98, 0.52, 0.74]} />
    </mesh>
    <mesh position={[0, 0.52, 0]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.02, 0.05, 0.78]} />
    </mesh>
    <mesh position={[0, 0.55, 0]} material={MATERIALS.water}>
      <boxGeometry args={[0.86, 0.02, 0.62]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`rim-x-${side}`} position={[side * 0.46, 0.56, 0]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.07, 0.09, 0.78]} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`rim-z-${side}`} position={[0, 0.56, side * 0.35]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.98, 0.09, 0.07]} />
    </mesh>)}

    <group position={[0.5, 0, 0.28]} rotation={[0, 0.3, -0.42]}>
      <mesh position={[0, 0.72, 0]} material={MATERIALS.darkWood}>
        <cylinderGeometry args={[0.016, 0.022, 1.35, 5]} />
      </mesh>
      <mesh position={[0, 1.4, 0]} material={MATERIALS.gold}>
        <torusGeometry args={[0.05, 0.011, 4, 10]} />
      </mesh>
      <mesh position={[0, 0.9, 0.13]} rotation={[0.62, 0, 0]} material={MATERIALS.line}>
        <cylinderGeometry args={[0.004, 0.004, 0.7, 3]} />
      </mesh>
      <mesh position={[0, 0.58, 0.33]} material={MATERIALS.gold}>
        <sphereGeometry args={[0.03, 6, 5]} />
      </mesh>
    </group>

    <group position={[0, 0, 0.5]}>
      {[-0.24, 0.24].map((x) => <mesh key={`sign-post-${x}`} position={[x, 0.36, 0]} material={MATERIALS.darkWood}>
        <cylinderGeometry args={[0.025, 0.03, 0.72, 5]} />
      </mesh>)}
      <mesh position={[0, 0.78, 0]} material={signMaterial}>
        <boxGeometry args={[0.66, 0.34, 0.03]} />
      </mesh>
    </group>
  </group>;
}

export interface KawagoeShrineFacilitiesProps {
  /** 觀光場景的整體放大倍率（IslandWalkScene SCALE）。 */
  scale: number;
}

/**
 * 川越島冰川神社前的兩項特色造景：
 * 江戶風鈴迴廊（可從廊下穿過去走進神社）與一年安鯛／あい鯛みくじ鯛魚籤箱。
 * 風鈴、短冊與紅白鯛魚全以 InstancedMesh 批次繪製，短冊只在 useFrame 更新矩陣，維持高幀率。
 */
export default function KawagoeShrineFacilities({ scale }: KawagoeShrineFacilitiesProps) {
  return <group scale={scale}>
    <CorridorFrame />
    <WindChimes />
    <TaiFish />
    {KAWAGOE_TAI_BOXES.map((box, index) => <TaiBoxShell
      key={`tai-box-${index}`}
      box={box}
      accent={index === 0 ? '#c2452f' : '#3f7fbf'}
    />)}
  </group>;
}
