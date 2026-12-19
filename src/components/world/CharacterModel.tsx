'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type {
  CharacterAppearance,
  CharacterHairColor,
  CharacterHairstyle,
  CharacterHeadwear,
  CharacterOutfit,
  CharacterPet,
  CharacterPose,
} from '../../types';

export const HAIR_COLOR_HEX: Record<CharacterHairColor, string> = {
  chestnut: '#6b4226',
  charcoal: '#23212b',
  'milk-tea': '#c9a06a',
  sakura: '#f0a8bd',
};

const SKIN = '#f4cba7';
const SKIN_SHADE = '#e3b28d';
const EYE = '#2B1E1A';
const MOUTH = '#c8403f';
const BLUSH = '#FF8FA3';
const HEAD_CENTER_Y = 0.99;
const HEAD_RADIUS = 0.42;
const CHIBI_HEAD_URL = '/models/chibi-base.glb';
const CHIBI_HEIGHT = 1.45;
// 以下比例由 chibi-base.glb 的 Box3 量測換算：頭部中心、頭圍與五官/髮型縮放。
const CHIBI_HEAD_CENTER_Y = 1.234;
const CHIBI_HEAD_CENTER_Z = -0.03;
const CHIBI_FACE_SCALE: [number, number, number] = [0.75, 0.69, 0.85];
const CHIBI_HAIR_SCALE: [number, number, number] = [0.8, 0.73, 0.9];
const CHIBI_HEADWEAR_SCALE = 0.85;
// 程序化備援素體（GLB 載入前的 Suspense fallback）沿用原本頭身比例。
const HEAD_SCALE: [number, number, number] = [0.76, 0.8, 0.52];
const HAIR_SCALE: [number, number, number] = [0.75, 1.02, 0.5];

function chibiLegColor(outfit: CharacterOutfit) {
  switch (outfit) {
    case 'miko': return '#c23b34';
    case 'furisode': return '#eda3bb';
    case 'hakone-yukata': return '#eef4fa';
    case 'ninja': return '#232733';
    case 'sunset-hoodie': return '#2f3545';
    case 'matcha-cape': return '#4b4a55';
    case 'shirakawa-cloak': return '#6b5a43';
    case 'gold-haori': return '#3a2f2a';
    default: return '#39404f';
  }
}

function chibiBeltColor(outfit: CharacterOutfit) {
  switch (outfit) {
    case 'indigo-haori': return '#c9b184';
    case 'sunset-hoodie': return '#2f3545';
    case 'matcha-cape': return '#4b4a55';
    case 'miko': return '#a92f2a';
    case 'furisode': return '#d9b45e';
    case 'ninja': return '#2f3545';
    case 'gold-haori': return '#3a2f2a';
    case 'shirakawa-cloak': return '#6b5a43';
    case 'hakone-yukata': return '#2f4668';
    case 'indigo-dye-haori': return '#1f3457';
    default: return '#6b5a43';
  }
}

/**
 * 將 chibi-base.glb 正規化為 1.45 單位高、腳底對齊 y=0，並依高度／位置寫入頂點顏色。
 * 頭部與腿部使用霧面膚色／褲色，軀幹三角面則使用 CanvasTexture 布料材質。
 */
function buildChibiBody(scene: THREE.Object3D, appearance: CharacterAppearance, fabricMap: THREE.Texture | null) {
  const clone = scene.clone(true);
  clone.rotation.y = -Math.PI / 2;
  clone.updateMatrixWorld(true);
  const initialBox = new THREE.Box3().setFromObject(clone);
  const initialSize = initialBox.getSize(new THREE.Vector3());
  clone.scale.multiplyScalar(CHIBI_HEIGHT / Math.max(initialSize.y, 0.0001));
  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const center = box.getCenter(new THREE.Vector3());
  clone.position.x -= center.x;
  clone.position.z -= center.z;
  clone.position.y -= box.min.y;
  clone.updateMatrixWorld(true);

  const skin = new THREE.Color(SKIN);
  const leg = new THREE.Color(chibiLegColor(appearance.outfit));
  const shoe = new THREE.Color(appearance.outfit === 'sunset-hoodie' ? '#f4f1e8' : '#6b4a35');
  const outfit = new THREE.Color(OUTFIT_FABRIC[appearance.outfit].base);
  const bodyMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  const outfitMaterial = new THREE.MeshStandardMaterial({
    color: fabricMap ? '#ffffff' : OUTFIT_FABRIC[appearance.outfit].base,
    map: fabricMap ?? null,
    roughness: 0.85,
    metalness: 0,
  });

  clone.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.castShadow = true;
    child.receiveShadow = true;
    child.geometry = child.geometry.clone();
    const geometry = child.geometry;
    const localPosition = geometry.getAttribute('position');
    const inverseMatrix = new THREE.Matrix4().copy(child.matrixWorld).invert();
    const armVertex = new THREE.Vector3();
    for (let i = 0; i < localPosition.count; i += 1) {
      armVertex.fromBufferAttribute(localPosition, i).applyMatrix4(child.matrixWorld);
      const ax = Math.abs(armVertex.x);
      if (ax <= 0.27 * CHIBI_HEIGHT || armVertex.y <= 0.38 * CHIBI_HEIGHT || armVertex.y >= 0.58 * CHIBI_HEIGHT) continue;
      const side = Math.sign(armVertex.x);
      const pivotX = side * 0.27 * CHIBI_HEIGHT;
      const pivotY = 0.5 * CHIBI_HEIGHT;
      const dx = armVertex.x - pivotX;
      const dy = armVertex.y - pivotY;
      const weight = THREE.MathUtils.smoothstep(ax - 0.27 * CHIBI_HEIGHT, 0, 0.04 * CHIBI_HEIGHT);
      const angle = -side * 0.95 * weight;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      armVertex.set(pivotX + dx * cos - dy * sin, pivotY + dx * sin + dy * cos, armVertex.z).applyMatrix4(inverseMatrix);
      localPosition.setXYZ(i, armVertex.x, armVertex.y, armVertex.z);
    }
    localPosition.needsUpdate = true;
    geometry.computeVertexNormals();
    const position = geometry.getAttribute('position');
    const world = new Float32Array(position.count * 3);
    const colors = new Float32Array(position.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < position.count; i += 1) {
      v.fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld);
      world[i * 3] = v.x;
      world[i * 3 + 1] = v.y;
      world[i * 3 + 2] = v.z;
      const ny = v.y / CHIBI_HEIGHT;
      const ax = Math.abs(v.x) / CHIBI_HEIGHT;
      const color = ny < 0.055 ? shoe : ny < 0.42 ? leg : ny < 0.62 ? (ax > 0.33 ? skin : outfit) : skin;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const index = geometry.getIndex();
    if (index) {
      const torso: number[] = [];
      const rest: number[] = [];
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i);
        const b = index.getX(i + 1);
        const c = index.getX(i + 2);
        const ny = ((world[a * 3 + 1] + world[b * 3 + 1] + world[c * 3 + 1]) / 3) / CHIBI_HEIGHT;
        const ax = (Math.abs(world[a * 3]) + Math.abs(world[b * 3]) + Math.abs(world[c * 3])) / 3 / CHIBI_HEIGHT;
        const isTorso = ny >= 0.42 && ny < 0.62 && ax < 0.33;
        (isTorso ? torso : rest).push(a, b, c);
      }
      const indices = new Uint16Array(torso.length + rest.length);
      indices.set(torso, 0);
      indices.set(rest, torso.length);
      geometry.setIndex(new THREE.BufferAttribute(indices, 1));
      geometry.clearGroups();
      if (torso.length) geometry.addGroup(0, torso.length, 1);
      if (rest.length) geometry.addGroup(torso.length, rest.length, 0);
    }
    child.material = [bodyMaterial, outfitMaterial];
  });

  return clone;
}

function ChibiOutfitDetails({ outfit }: { outfit: CharacterOutfit }) {
  const H = CHIBI_HEIGHT;
  const accent = OUTFIT_FABRIC[outfit].accent;
  return <group>
    <mesh position={[0, 0.42 * H, 0]}>
      <boxGeometry args={[0.32 * H, 0.024 * H, 0.22 * H]} />
      <meshStandardMaterial color={chibiBeltColor(outfit)} roughness={0.82} metalness={0} />
    </mesh>
    {([-1, 1] as const).map((side) => <mesh key={`collar-${side}`} position={[side * 0.055 * H, 0.575 * H, 0.165 * H]} rotation={[0, 0, side * 0.45]}>
      <boxGeometry args={[0.018 * H, 0.1 * H, 0.012 * H]} />
      <meshStandardMaterial color={accent} roughness={0.82} metalness={0} />
    </mesh>)}
    {outfit === 'shirakawa-cloak' && <mesh position={[0, 0.45 * H, 0]} castShadow>
      <coneGeometry args={[0.34 * H, 0.5 * H, 12, 1, true]} />
      <meshStandardMaterial color="#b59a6d" roughness={0.95} metalness={0} side={THREE.DoubleSide} />
    </mesh>}
    {outfit === 'sunset-hoodie' && <mesh position={[0, 0.62 * H, -0.12 * H]}>
      <sphereGeometry args={[0.22 * H, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      <meshStandardMaterial color="#cf6a32" roughness={0.9} metalness={0} />
    </mesh>}
  </group>;
}

function ChibiBody({ appearance, hairColor }: { appearance: CharacterAppearance; hairColor: string }) {
  const { scene } = useGLTF(CHIBI_HEAD_URL);
  const fabricMap = useOutfitFabricTexture(appearance.outfit);
  const body = useMemo(() => buildChibiBody(scene, appearance, fabricMap), [scene, appearance, fabricMap]);

  useEffect(() => () => {
    body.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => material.dispose());
    });
  }, [body]);

  return <>
    <primitive object={body} />
    <group position={[0, CHIBI_HEAD_CENTER_Y, CHIBI_HEAD_CENTER_Z]}>
      <group scale={CHIBI_FACE_SCALE}><Face /></group>
      <Hair style={appearance.hairStyle} color={hairColor} scale={CHIBI_HAIR_SCALE} />
      <group position={[0, 0.14, 0]} scale={CHIBI_HEADWEAR_SCALE}>
        <group position={[0, -HEAD_CENTER_Y, 0]}><Headwear kind={appearance.headwear} /></group>
      </group>
    </group>
    <ChibiOutfitDetails outfit={appearance.outfit} />
  </>;
}

function ProceduralHead({ skin }: { skin: string }) {
  return <mesh castShadow>
    <sphereGeometry args={[HEAD_RADIUS, 32, 32]} />
    <meshStandardMaterial color={skin} roughness={0.85} metalness={0} />
  </mesh>;
}

// 所有五官座標皆以頭部中心 [0, 0, 0]、半徑 0.42、正面 +Z 為基準
function Face() {
  return <group>
    {[-1, 1].map((side) => (
      <group key={`eye-${side}`}>
        <mesh position={[side * 0.13, -0.02, 0.415]} scale={[0.05, 0.068, 0.022]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshStandardMaterial color={EYE} roughness={0.18} metalness={0.06} />
        </mesh>
        <mesh position={[side * 0.13 - 0.012, 0.0, 0.425]}>
          <sphereGeometry args={[0.016, 10, 10]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        <mesh position={[side * 0.225, -0.085, 0.366]} rotation={[0.22, side * 0.6, 0]}>
          <circleGeometry args={[0.052, 20]} />
          <meshBasicMaterial color={BLUSH} transparent opacity={0.7} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, -0.145, 0.404]} rotation={[0, 0, Math.PI]}>
      <torusGeometry args={[0.045, 0.011, 8, 20, Math.PI]} />
      <meshStandardMaterial color={MOUTH} roughness={0.5} />
    </mesh>
    {[-1, 1].map((side) => (
      <mesh key={`ear-${side}`} position={[side * 0.41, -0.02, 0]}>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color={SKIN_SHADE} roughness={0.85} />
      </mesh>
    ))}
  </group>;
}

function Hair({ style, color, scale = HAIR_SCALE }: { style: CharacterHairstyle; color: string; scale?: [number, number, number] }) {
  return <group scale={scale}>
    {/* 平滑後腦髮罩：以略大於頭圍的球殼包住後腦、耳後與後頸，避免耳後斷層。 */}
    <mesh position={[0, 0.05, -0.01]} castShadow>
      <sphereGeometry args={[0.455, 40, 28, Math.PI, Math.PI, 0, Math.PI * 0.7]} />
      <meshStandardMaterial color={color} roughness={0.85} metalness={0} side={THREE.DoubleSide} />
    </mesh>
    {/* 頭頂髮蓋：只覆蓋額頭以上，正面五官與耳朵保持露出。 */}
    <mesh position={[0, 0.075, -0.015]} castShadow>
      <sphereGeometry args={[0.448, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
    </mesh>
    {/* 後頸髮片：把後腦髮罩往下延伸，自然包住耳後與頸部。 */}
    <mesh position={[0, -0.015, -0.02]} castShadow>
      <sphereGeometry args={[0.462, 36, 24, Math.PI, Math.PI, Math.PI * 0.42, Math.PI * 0.28]} />
      <meshStandardMaterial color={color} roughness={0.85} metalness={0} side={THREE.DoubleSide} />
    </mesh>
    {/* 前額劉海：扁平圓弧貼合額頭，落在 y 0.22~0.38，不往下遮眼 */}
    {[-0.24, -0.12, 0, 0.12, 0.24].map((x) => {
      const z = Math.sqrt(Math.max(0.0001, HEAD_RADIUS * HEAD_RADIUS - 0.09 - x * x)) - 0.012;
      return <mesh key={`bang-${x}`} position={[x, 0.3, z]} rotation={[0.12, -x * 1.1, 0]} scale={[0.082, 0.075, 0.05]}>
        <sphereGeometry args={[1, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      </mesh>;
    })}
    {/* 鬢角：收在耳後，不覆蓋臉頰 */}
    {[-1, 1].map((side) => (
      <mesh key={`side-${side}`} position={[side * 0.36, -0.05, -0.13]} rotation={[0.08, 0, side * 0.12]}>
        <capsuleGeometry args={[0.06, 0.22, 5, 8]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      </mesh>
    ))}
    {style === 'bob' && <group>
      <mesh position={[0, -0.02, -0.02]} castShadow>
        <sphereGeometry args={[0.46, 40, 28, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI * 0.78]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={`bob-${side}`} position={[side * 0.33, -0.15, -0.07]} rotation={[0, 0, side * 0.1]} scale={[0.82, 1.18, 0.92]}>
          <sphereGeometry args={[0.18, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.82]} />
          <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
        </mesh>
      ))}
    </group>}
    {style === 'ponytail' && <group position={[0, 0.18, -0.42]}>
      <mesh rotation={[0.6, 0, 0]} position={[0, 0.02, -0.12]} castShadow>
        <capsuleGeometry args={[0.1, 0.34, 5, 10]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      </mesh>
      <mesh position={[0, 0.06, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.085, 0.028, 6, 14]} />
        <meshStandardMaterial color="#e0647d" roughness={0.6} />
      </mesh>
    </group>}
    {style === 'double-bun' && [-1, 1].map((side) => (
      <group key={`bun-${side}`} position={[side * 0.27, 0.34, -0.02]}>
        <mesh castShadow><sphereGeometry args={[0.12, 18, 14]} /><meshStandardMaterial color={color} roughness={0.85} metalness={0} /></mesh>
        <mesh position={[0, -0.08, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.022, 5, 12]} />
          <meshStandardMaterial color="#e0647d" roughness={0.6} />
        </mesh>
      </group>
    ))}
  </group>;
}

function Headwear({ kind }: { kind: CharacterHeadwear }) {
  switch (kind) {
    case 'none':
      return null;
    case 'straw-hat':
      return <group position={[0, 1.3, 0]}>
        <mesh><cylinderGeometry args={[0.46, 0.4, 0.035, 14]} /><meshStandardMaterial color="#d9a04f" roughness={0.92} flatShading /></mesh>
        <mesh position={[0, 0.09, 0]}><coneGeometry args={[0.24, 0.2, 12]} /><meshStandardMaterial color="#e5b267" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.03, 0]}><torusGeometry args={[0.26, 0.025, 5, 16]} /><meshStandardMaterial color="#b5473c" roughness={0.7} /></mesh>
      </group>;
    case 'headband':
      return <group position={[0, 1.13, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.032, 5, 20]} /><meshStandardMaterial color="#c34a3e" roughness={0.72} /></mesh>
        <mesh position={[-0.3, 0.02, -0.16]} rotation={[0, 0.5, 0.6]}><boxGeometry args={[0.16, 0.05, 0.02]} /><meshStandardMaterial color="#c34a3e" roughness={0.72} /></mesh>
      </group>;
    case 'fox-mask':
    case 'fushimi-fox-mask':
      return <group position={[0.3, 1.12, 0.1]} rotation={[0, 0.75, -0.15]}>
        <mesh scale={[1, 1.15, 0.45]}><sphereGeometry args={[0.19, 10, 8]} /><meshStandardMaterial color="#f7f1e6" roughness={0.86} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.1, 0.17, 0]} rotation={[0, 0, side * -0.28]}>
          <coneGeometry args={[0.055, 0.16, 4]} /><meshStandardMaterial color="#c8453a" roughness={0.7} flatShading />
        </mesh>)}
        {[-1, 1].map((side) => <mesh key={`eye-${side}`} position={[side * 0.07, 0.03, 0.08]} scale={[1, 0.6, 0.4]}>
          <sphereGeometry args={[0.032, 8, 6]} /><meshStandardMaterial color={kind === 'fushimi-fox-mask' ? '#b63c34' : '#2c2731'} />
        </mesh>)}
        <mesh position={[0, -0.1, 0.07]} scale={[1.4, 0.35, 0.4]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#c8453a" /></mesh>
      </group>;
    case 'sakura-pin':
      return <group position={[0.27, 1.2, 0.1]} rotation={[0.2, 0, 0.2]}>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * Math.PI * 0.4) * 0.075, Math.sin(i * Math.PI * 0.4) * 0.075, 0]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.065, 7, 6]} /><meshStandardMaterial color="#f4a6bd" roughness={0.7} flatShading />
        </mesh>)}
        <mesh><sphereGeometry args={[0.04, 6, 5]} /><meshStandardMaterial color="#f6d76b" /></mesh>
      </group>;
    case 'samurai-topknot':
      return <group position={[0, 1.33, -0.08]}>
        <mesh scale={[1, 0.8, 1]}><sphereGeometry args={[0.15, 8, 7]} /><meshStandardMaterial color="#26232e" roughness={0.8} flatShading /></mesh>
        <mesh position={[0, 0.13, 0]} rotation={[0.2, 0, 0]}><cylinderGeometry args={[0.05, 0.085, 0.2, 5]} /><meshStandardMaterial color="#221f28" roughness={0.8} /></mesh>
      </group>;
    case 'gold-kabuto':
      return <group position={[0, 1.2, 0]}>
        <mesh scale={[1, 0.85, 1]}><sphereGeometry args={[0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#e6b32e" metalness={0.62} roughness={0.3} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.36, -0.02, 0]} rotation={[0, 0, side * 0.5]}><boxGeometry args={[0.22, 0.28, 0.05]} /><meshStandardMaterial color="#c99a24" metalness={0.55} roughness={0.34} flatShading /></mesh>)}
        <mesh position={[0, 0.15, 0.26]}><coneGeometry args={[0.06, 0.3, 4]} /><meshStandardMaterial color="#f6d35a" metalness={0.7} roughness={0.24} /></mesh>
        {[-1, 1].map((side) => <mesh key={`horn-${side}`} position={[side * 0.13, 0.2, 0.22]} rotation={[0, 0, side * 0.5]}><boxGeometry args={[0.3, 0.05, 0.03]} /><meshStandardMaterial color="#f8dd6d" metalness={0.7} roughness={0.22} /></mesh>)}
      </group>;
    case 'ninja-hood':
      return <group>
        <mesh position={[0, 0.99, 0]} scale={[1.02, 1.02, 1.02]}><sphereGeometry args={[0.375, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color="#20242f" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 1.04, 0.3]}><boxGeometry args={[0.5, 0.1, 0.06]} /><meshStandardMaterial color="#151922" roughness={0.9} /></mesh>
        <mesh position={[0, 0.845, 0.29]}><boxGeometry args={[0.42, 0.14, 0.07]} /><meshStandardMaterial color="#151922" roughness={0.9} /></mesh>
      </group>;
    case 'fuji-crown':
      return <group position={[0, 1.32, 0]}>
        <mesh><cylinderGeometry args={[0.22, 0.19, 0.13, 8]} /><meshStandardMaterial color="#3f7fbe" metalness={0.4} roughness={0.36} flatShading /></mesh>
        <mesh position={[0, 0.1, 0]}><coneGeometry args={[0.16, 0.16, 8]} /><meshStandardMaterial color="#fbfdff" roughness={0.5} flatShading /></mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.23, 0.02, 5, 18]} /><meshStandardMaterial color="#f6d05a" emissive="#e8b93a" emissiveIntensity={0.6} metalness={0.5} /></mesh>
      </group>;
    case 'momiji-hairpin':
      return <group position={[0.3, 1.18, 0.1]} rotation={[0.1, 0.2, 0.25]}>
        {[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.07 - 0.06, i * 0.04, 0]} rotation={[0, 0, i * 0.7]} scale={[1, 1, 0.3]}>
          <dodecahedronGeometry args={[0.09, 0]} /><meshStandardMaterial color={i === 1 ? '#e2582f' : '#ef8a3c'} roughness={0.7} flatShading />
        </mesh>)}
        <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.012, 0.012, 0.14, 4]} /><meshStandardMaterial color="#8a5a3b" /></mesh>
      </group>;
    case 'shirasagi-kabuto':
      return <group position={[0, 1.2, 0]}>
        <mesh scale={[1, 0.9, 1]}><sphereGeometry args={[0.4, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshStandardMaterial color="#fbf8f1" roughness={0.6} metalness={0.12} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.37, -0.04, 0]} rotation={[0, 0, side * 0.55]}><boxGeometry args={[0.2, 0.3, 0.05]} /><meshStandardMaterial color="#f3efe4" roughness={0.62} flatShading /></mesh>)}
        <mesh position={[0, 0.14, 0.27]}><coneGeometry args={[0.075, 0.3, 4]} /><meshStandardMaterial color="#e8c04c" metalness={0.68} roughness={0.26} /></mesh>
        <mesh position={[0, 0.2, 0.22]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]}><torusGeometry args={[0.12, 0.025, 5, 14, Math.PI]} /><meshStandardMaterial color="#f2cf62" metalness={0.7} roughness={0.24} /></mesh>
      </group>;
    case 'lavender-wreath':
      return <group position={[0, 1.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh><torusGeometry args={[0.34, 0.045, 5, 18]} /><meshStandardMaterial color="#7f9b5c" roughness={0.85} flatShading /></mesh>
        {Array.from({ length: 9 }, (_, i) => {
          const angle = (i / 9) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(angle) * 0.34, Math.sin(angle) * 0.34, 0.02]} scale={[1, 1, 0.7]}>
            <icosahedronGeometry args={[0.062, 0]} /><meshStandardMaterial color={i % 2 ? '#b9a0e0' : '#a48ad6'} roughness={0.7} flatShading />
          </mesh>;
        })}
      </group>;
    case 'deer-antler':
      return <group position={[0, 1.26, 0]}>
        {[-1, 1].map((side) => <group key={side} position={[side * 0.2, 0, -0.02]}>
          <mesh position={[0, 0.06, 0]} rotation={[0, 0, side * -0.25]}><cylinderGeometry args={[0.026, 0.038, 0.2, 5]} /><meshStandardMaterial color="#8a5f3c" roughness={0.9} flatShading /></mesh>
          <mesh position={[side * 0.06, 0.2, 0]} rotation={[0, 0, side * -0.5]}><cylinderGeometry args={[0.018, 0.028, 0.16, 5]} /><meshStandardMaterial color="#96683f" roughness={0.9} flatShading /></mesh>
          <mesh position={[side * 0.11, 0.27, 0]} rotation={[0, 0, side * -0.75]}><cylinderGeometry args={[0.014, 0.022, 0.13, 5]} /><meshStandardMaterial color="#a3744a" roughness={0.9} flatShading /></mesh>
          <mesh position={[side * 0.1, 0.06, 0.02]} rotation={[0, 0, side * 0.4]} scale={[0.7, 1, 0.45]}><sphereGeometry args={[0.075, 7, 6]} /><meshStandardMaterial color="#c99a6d" roughness={0.9} flatShading /></mesh>
        </group>)}
      </group>;
    case 'edo-tenugui':
      return <group position={[0, 1.15, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.05, 5, 18]} /><meshStandardMaterial color="#3f6fa8" roughness={0.85} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.02, 0.34]} rotation={[0, 0, i * 0.3 - 0.3]}><boxGeometry args={[0.05, 0.02, 0.01]} /><meshStandardMaterial color="#f4f7fb" roughness={0.8} /></mesh>)}
        <mesh position={[-0.33, 0.02, -0.18]} rotation={[0.2, 0.4, 0.5]}><boxGeometry args={[0.14, 0.07, 0.03]} /><meshStandardMaterial color="#3f6fa8" roughness={0.85} /></mesh>
      </group>;
    case 'silver-goggles':
      return <group position={[0, 1.12, 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.34, 0.028, 5, 18]} /><meshStandardMaterial color="#9aa8b4" metalness={0.7} roughness={0.3} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.14, 0, 0.13]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.75, 1]}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 10]} /><meshStandardMaterial color="#cfe6f5" metalness={0.85} roughness={0.16} emissive="#7fd4ef" emissiveIntensity={0.28} />
        </mesh>)}
        <mesh position={[0, 0, 0.16]}><boxGeometry args={[0.08, 0.03, 0.03]} /><meshStandardMaterial color="#8b98a3" metalness={0.7} /></mesh>
      </group>;
    case 'snow-beanie':
      return <group position={[0, 1.24, 0]}>
        <mesh scale={[1, 0.95, 1]}><sphereGeometry args={[0.4, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#e9eef5" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.055, 5, 18]} /><meshStandardMaterial color="#cfd9e6" roughness={0.95} /></mesh>
        <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.075, 8, 7]} /><meshStandardMaterial color="#f7fbff" roughness={0.95} /></mesh>
        <mesh position={[0, -0.02, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]}><cylinderGeometry args={[0.13, 0.13, 0.04, 10]} /><meshStandardMaterial color="#f2b64c" metalness={0.35} roughness={0.28} emissive="#e09a2a" emissiveIntensity={0.2} /></mesh>
      </group>;
    case 'bamboo-hat':
      return <group position={[0, 1.28, 0]}>
        <mesh><coneGeometry args={[0.52, 0.24, 14]} /><meshStandardMaterial color="#6f9a4e" roughness={0.86} flatShading /></mesh>
        <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.4, 0.02, 4, 18]} /><meshStandardMaterial color="#527a39" roughness={0.9} /></mesh>
        <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.06, 0.1, 0.08, 6]} /><meshStandardMaterial color="#4f7236" roughness={0.9} /></mesh>
      </group>;
    case 'eboshi':
      return <group position={[0, 1.28, -0.02]} rotation={[-0.16, 0, 0]}>
        <mesh position={[0, 0.16, 0]} rotation={[0.1, 0, 0]}><coneGeometry args={[0.24, 0.42, 8]} /><meshStandardMaterial color="#1d1c24" roughness={0.62} flatShading /></mesh>
        <mesh position={[0, 0.03, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.3, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.6]} /><meshStandardMaterial color="#23222b" roughness={0.62} flatShading /></mesh>
      </group>;
    case 'fuji-goraiko-crown':
      return <group position={[0, 1.3, 0]}>
        <mesh><cylinderGeometry args={[0.25, 0.22, 0.08, 10]} /><meshStandardMaterial color="#c9a54a" metalness={0.72} roughness={0.24} /></mesh>
        <mesh position={[0, 0.12, 0]}><coneGeometry args={[0.19, 0.24, 9]} /><meshStandardMaterial color="#4a7fb5" roughness={0.5} metalness={0.3} flatShading /></mesh>
        <mesh position={[0, 0.22, 0]}><coneGeometry args={[0.11, 0.11, 9]} /><meshStandardMaterial color="#fbfdff" roughness={0.5} flatShading /></mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.022, 5, 20]} /><meshStandardMaterial color="#ffd75e" emissive="#f3b93a" emissiveIntensity={1.1} metalness={0.55} roughness={0.24} /></mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const angle = (i / 6) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(angle) * 0.24, 0.09, Math.sin(angle) * 0.24]}><sphereGeometry args={[0.03, 6, 5]} /><meshStandardMaterial color="#ffe38a" emissive="#f7c948" emissiveIntensity={0.8} /></mesh>;
        })}
      </group>;
    case 'sakura-wagashi':
      return <group position={[-0.27, 1.2, 0.1]} rotation={[0.2, 0, -0.2]}>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * Math.PI * 0.4) * 0.08, Math.sin(i * Math.PI * 0.4) * 0.08, 0]} scale={[1, 0.7, 0.55]}>
          <sphereGeometry args={[0.07, 7, 6]} /><meshStandardMaterial color="#f7c3d2" roughness={0.62} flatShading />
        </mesh>)}
        <mesh><sphereGeometry args={[0.042, 6, 5]} /><meshStandardMaterial color="#f3dd8e" roughness={0.6} /></mesh>
        <mesh position={[0.08, -0.09, -0.01]} rotation={[0, 0, -0.6]}><boxGeometry args={[0.09, 0.03, 0.012]} /><meshStandardMaterial color="#8aa86a" roughness={0.8} /></mesh>
      </group>;
    default:
      return null;
  }
}

function ArmDetails({ outfit }: { outfit: CharacterOutfit }) {
  switch (outfit) {
    case 'indigo-dye-haori':
      return <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.09, 0.086, 0.07, 8]} />
        <meshStandardMaterial color="#cfe0f2" roughness={0.8} />
      </mesh>;
    case 'indigo-haori':
      return <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.088, 0.082, 0.07, 8]} />
        <meshStandardMaterial color="#f8f6f0" roughness={0.88} />
      </mesh>;
    case 'sunset-hoodie':
      return <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.085, 0.08, 0.05, 8]} />
        <meshStandardMaterial color="#f6e7d8" roughness={0.9} />
      </mesh>;
    case 'matcha-cape':
      return <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.086, 0.082, 0.06, 8]} />
        <meshStandardMaterial color="#e8dfc6" roughness={0.9} />
      </mesh>;
    case 'miko':
      return <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.09, 0.1, 0.1, 8]} />
        <meshStandardMaterial color="#f6efe2" roughness={0.9} />
      </mesh>;
    case 'furisode':
      return <group>
        <mesh position={[0, -0.26, 0]}>
          <boxGeometry args={[0.17, 0.36, 0.2]} />
          <meshStandardMaterial color="#eda3bb" roughness={0.86} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.4, 0.06]}>
          <boxGeometry args={[0.14, 0.04, 0.16]} />
          <meshStandardMaterial color="#f6d3de" roughness={0.8} />
        </mesh>
      </group>;
    case 'ninja':
      return <mesh position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.09, 0.088, 0.08, 8]} />
        <meshStandardMaterial color="#e8ecf1" roughness={0.85} />
      </mesh>;
    case 'gold-haori':
      return <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.09, 0.086, 0.07, 8]} />
        <meshStandardMaterial color="#f3d67c" metalness={0.6} roughness={0.3} />
      </mesh>;
    case 'hakone-yukata':
      return <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.086, 0.086, 0.06, 8]} />
        <meshStandardMaterial color="#eef4fa" roughness={0.9} />
      </mesh>;
    case 'shirakawa-cloak':
      return <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.095, 0.09, 0.07, 8]} />
        <meshStandardMaterial color="#efe6d2" roughness={0.95} />
      </mesh>;
    default:
      return null;
  }
}

type FabricPattern = 'plain' | 'stripe' | 'dot' | 'floral' | 'asanoha';

const OUTFIT_FABRIC: Record<CharacterOutfit, { base: string; accent: string; pattern: FabricPattern }> = {
  'indigo-haori': { base: '#f6f3ec', accent: '#2f4468', pattern: 'plain' },
  'sunset-hoodie': { base: '#e07a3f', accent: '#cf6a32', pattern: 'plain' },
  'matcha-cape': { base: '#f1e8cf', accent: '#3f6b4d', pattern: 'dot' },
  miko: { base: '#fbf8f1', accent: '#c23b34', pattern: 'plain' },
  furisode: { base: '#eda3bb', accent: '#fff3f6', pattern: 'floral' },
  ninja: { base: '#232733', accent: '#2f3545', pattern: 'asanoha' },
  'gold-haori': { base: '#f6ecd6', accent: '#d9b347', pattern: 'dot' },
  'shirakawa-cloak': { base: '#e8dcc4', accent: '#b59a6d', pattern: 'stripe' },
  'hakone-yukata': { base: '#eef4fa', accent: '#5f88b8', pattern: 'stripe' },
  'indigo-dye-haori': { base: '#f4f1e8', accent: '#26406b', pattern: 'asanoha' },
};

/** 以 CanvasTexture 動態繪製 10 款服裝布料，讓領口、衣襟與花紋跟著素體一起換裝。 */
function useOutfitFabricTexture(outfit: CharacterOutfit) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const spec = OUTFIT_FABRIC[outfit];
    ctx.fillStyle = spec.base;
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = spec.accent;
    ctx.fillStyle = spec.accent;

    if (spec.pattern === 'stripe') {
      for (let x = -64; x < 96; x += 14) {
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 32, 64);
        ctx.stroke();
      }
    } else if (spec.pattern === 'dot') {
      ctx.globalAlpha = 0.45;
      for (let y = 8; y < 64; y += 16) {
        for (let x = (y / 16) % 2 ? 16 : 8; x < 64; x += 16) {
          ctx.beginPath();
          ctx.arc(x, y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (spec.pattern === 'floral') {
      ctx.globalAlpha = 0.7;
      for (let y = 10; y < 64; y += 22) {
        for (let x = (y / 22) % 2 ? 18 : 8; x < 64; x += 20) {
          for (let i = 0; i < 5; i += 1) {
            const angle = (i / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(x + Math.cos(angle) * 3.2, y + Math.sin(angle) * 3.2, 2.2, 1.4, angle, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    } else if (spec.pattern === 'asanoha') {
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 1;
      for (let y = 0; y < 64; y += 12) {
        for (let x = 0; x < 64; x += 12) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 6, y + 6);
          ctx.lineTo(x, y + 12);
          ctx.lineTo(x - 6, y + 6);
          ctx.closePath();
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.6, 1.6);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 2;
    tex.needsUpdate = true;
    return tex;
  }, [outfit]);

  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

function Outfit({ outfit, showTowel }: { outfit: CharacterOutfit; showTowel: boolean }) {
  const fabricMap = useOutfitFabricTexture(outfit);
  switch (outfit) {
    case 'indigo-dye-haori':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.31, 0.4, 0.25]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#f4f1e8'} map={fabricMap ?? undefined} roughness={0.9} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`dye-front-${side}`} position={[side * 0.135, 0.5, 0.14]} castShadow>
          <boxGeometry args={[0.13, 0.46, 0.035]} /><meshStandardMaterial color="#26406b" roughness={0.84} flatShading />
        </mesh>)}
        <mesh position={[0, 0.5, -0.14]} castShadow><boxGeometry args={[0.35, 0.46, 0.035]} /><meshStandardMaterial color="#26406b" roughness={0.84} flatShading /></mesh>
        {[0.62, 0.5, 0.38].map((y, index) => <mesh key={`dye-pattern-${index}`} position={[0, y, -0.162]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.05, 0.05, 0.008]} /><meshStandardMaterial color="#cfe0f2" roughness={0.7} />
        </mesh>)}
        <mesh position={[0, 0.375, 0]}><boxGeometry args={[0.36, 0.065, 0.28]} /><meshStandardMaterial color="#1f3457" roughness={0.8} /></mesh>
        <mesh position={[0, 0.29, 0]}><boxGeometry args={[0.3, 0.2, 0.23]} /><meshStandardMaterial color="#39404f" roughness={0.9} flatShading /></mesh>
      </group>;
    case 'indigo-haori':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.3, 0.4, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#f6f3ec'} map={fabricMap ?? undefined} roughness={0.9} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`v-${side}`} position={[side * 0.075, 0.6, 0.125]} rotation={[0, 0, side * 0.46]}>
          <boxGeometry args={[0.065, 0.22, 0.02]} /><meshStandardMaterial color="#ffffff" roughness={0.85} />
        </mesh>)}
        {[-1, 1].map((side) => <mesh key={`front-${side}`} position={[side * 0.13, 0.5, 0.135]} castShadow>
          <boxGeometry args={[0.125, 0.44, 0.035]} /><meshStandardMaterial color="#2f4468" roughness={0.86} flatShading />
        </mesh>)}
        <mesh position={[0, 0.5, -0.135]} castShadow><boxGeometry args={[0.34, 0.44, 0.035]} /><meshStandardMaterial color="#2f4468" roughness={0.86} flatShading /></mesh>
        <mesh position={[0, 0.56, -0.157]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.012, 14]} /><meshStandardMaterial color="#f2efe4" roughness={0.8} /></mesh>
        <mesh position={[0, 0.375, 0]}><boxGeometry args={[0.35, 0.065, 0.27]} /><meshStandardMaterial color="#c9b184" roughness={0.82} /></mesh>
        <mesh position={[0, 0.29, 0]}><boxGeometry args={[0.3, 0.2, 0.23]} /><meshStandardMaterial color="#39404f" roughness={0.9} flatShading /></mesh>
      </group>;
    case 'sunset-hoodie':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.32, 0.4, 0.25]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#e07a3f'} map={fabricMap ?? undefined} roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.79, -0.1]} scale={[1, 0.85, 0.9]}><sphereGeometry args={[0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.75]} /><meshStandardMaterial color="#cf6a32" roughness={0.92} flatShading /></mesh>
        <mesh position={[0, 0.77, -0.02]} scale={[1, 0.5, 0.8]}><torusGeometry args={[0.17, 0.035, 5, 12]} /><meshStandardMaterial color="#f3e4d2" roughness={0.88} /></mesh>
        {[-1, 1].map((side) => <mesh key={`string-${side}`} position={[side * 0.05, 0.63, 0.14]}>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 4]} /><meshStandardMaterial color="#fbf6ec" />
        </mesh>)}
        <mesh position={[0, 0.43, 0.14]}><boxGeometry args={[0.18, 0.1, 0.02]} /><meshStandardMaterial color="#cf6a32" roughness={0.9} /></mesh>
        <mesh position={[0, 0.29, 0]}><boxGeometry args={[0.29, 0.16, 0.23]} /><meshStandardMaterial color="#2f3545" roughness={0.9} flatShading /></mesh>
      </group>;
    case 'matcha-cape':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.3, 0.4, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#f1e8cf'} map={fabricMap ?? undefined} roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.6, 0.12]}><boxGeometry args={[0.16, 0.05, 0.02]} /><meshStandardMaterial color="#e7dcc0" roughness={0.88} /></mesh>
        <mesh position={[0, 0.5, -0.14]} rotation={[0, 0, 0.12]} castShadow><boxGeometry args={[0.36, 0.42, 0.04]} /><meshStandardMaterial color="#3f6b4d" roughness={0.9} flatShading /></mesh>
        <mesh position={[0.16, 0.58, 0.09]} rotation={[0.2, 0.3, 0.5]} castShadow><boxGeometry args={[0.18, 0.28, 0.04]} /><meshStandardMaterial color="#4a7a58" roughness={0.9} flatShading /></mesh>
        <mesh position={[-0.02, 0.52, 0.14]} rotation={[0, 0, 0.72]}><boxGeometry args={[0.05, 0.42, 0.02]} /><meshStandardMaterial color="#8a5a3b" roughness={0.88} /></mesh>
        <mesh position={[0.2, 0.32, -0.02]}><boxGeometry args={[0.14, 0.16, 0.08]} /><meshStandardMaterial color="#8a5a3b" roughness={0.9} flatShading /></mesh>
        <mesh position={[0.2, 0.34, 0.03]} rotation={[0.1, 0, 0]}><boxGeometry args={[0.1, 0.12, 0.03]} /><meshStandardMaterial color="#f7f2e4" roughness={0.85} /></mesh>
        <mesh position={[0, 0.29, 0]}><boxGeometry args={[0.29, 0.16, 0.23]} /><meshStandardMaterial color="#4b4a55" roughness={0.9} flatShading /></mesh>
      </group>;
    case 'miko':
      return <group>
        <mesh position={[0, 0.53, 0]} castShadow><boxGeometry args={[0.3, 0.38, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#fbf8f1'} map={fabricMap ?? undefined} roughness={0.88} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`cross-${side}`} position={[side * 0.08, 0.58, 0.125]} rotation={[0, 0, side * 0.62]}>
          <boxGeometry args={[0.075, 0.3, 0.02]} /><meshStandardMaterial color="#ffffff" roughness={0.82} />
        </mesh>)}
        <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.21, 0.44, 0.46, 10, 1, true]} /><meshStandardMaterial color="#c23b34" roughness={0.88} side={THREE.DoubleSide} flatShading /></mesh>
        <mesh position={[0, 0.37, 0]}><boxGeometry args={[0.3, 0.07, 0.26]} /><meshStandardMaterial color="#a92f2a" roughness={0.85} /></mesh>
        <mesh position={[0, 0.52, -0.17]}><boxGeometry args={[0.14, 0.1, 0.06]} /><meshStandardMaterial color="#d94a40" roughness={0.8} /></mesh>
        {[-1, 1].map((side) => <mesh key={`bow-${side}`} position={[side * 0.12, 0.52, -0.18]} rotation={[0, 0, side * 0.5]} scale={[1, 0.6, 0.6]}>
          <sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#e0594c" roughness={0.78} flatShading />
        </mesh>)}
      </group>;
    case 'furisode':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.31, 0.4, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#eda3bb'} map={fabricMap ?? undefined} roughness={0.86} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`flap-${side}`} position={[side * 0.09, 0.58, 0.125]} rotation={[0, 0, side * 0.55]}>
          <boxGeometry args={[0.07, 0.26, 0.02]} /><meshStandardMaterial color="#f7cdd9" roughness={0.82} />
        </mesh>)}
        {[[-0.1, 0.55], [0.11, 0.47], [0, 0.36], [0.13, 0.6]].map(([x, y], i) => <mesh key={`flower-${i}`} position={[x, y, 0.128]}>
          <sphereGeometry args={[0.028, 6, 5]} /><meshStandardMaterial color={i % 2 ? '#fff3f6' : '#d4698a'} roughness={0.7} />
        </mesh>)}
        <mesh position={[0, 0.37, 0]}><boxGeometry args={[0.34, 0.1, 0.27]} /><meshStandardMaterial color="#d9b45e" metalness={0.42} roughness={0.4} /></mesh>
        <mesh position={[0, 0.37, -0.16]}><boxGeometry args={[0.22, 0.12, 0.07]} /><meshStandardMaterial color="#c9a24d" metalness={0.42} roughness={0.42} /></mesh>
        {[-1, 1].map((side) => <mesh key={`taiko-${side}`} position={[side * 0.12, 0.38, -0.19]} rotation={[0, 0, side * 0.6]} scale={[1, 0.65, 0.5]}>
          <sphereGeometry args={[0.11, 8, 6]} /><meshStandardMaterial color="#e6c371" metalness={0.4} roughness={0.42} flatShading />
        </mesh>)}
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.2, 0.26, 0.3, 10, 1, true]} /><meshStandardMaterial color="#e79ab3" roughness={0.86} side={THREE.DoubleSide} flatShading /></mesh>
      </group>;
    case 'ninja':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.3, 0.4, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#232733'} map={fabricMap ?? undefined} roughness={0.92} flatShading /></mesh>
        <mesh position={[0, 0.55, 0.126]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.04, 0.34, 0.02]} /><meshStandardMaterial color="#e8ecf1" roughness={0.85} /></mesh>
        <mesh position={[0, 0.55, 0.126]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.04, 0.34, 0.02]} /><meshStandardMaterial color="#e8ecf1" roughness={0.85} /></mesh>
        <mesh position={[0, 0.37, 0]}><boxGeometry args={[0.33, 0.07, 0.26]} /><meshStandardMaterial color="#2f3545" roughness={0.9} /></mesh>
        <group position={[0.14, 0.56, -0.18]} rotation={[0.2, 0, 0.85]}>
          <mesh><cylinderGeometry args={[0.026, 0.03, 0.72, 6]} /><meshStandardMaterial color="#1a1d26" roughness={0.6} /></mesh>
          <mesh position={[0, 0.26, 0]}><cylinderGeometry args={[0.028, 0.028, 0.16, 6]} /><meshStandardMaterial color="#5a3f2c" roughness={0.85} /></mesh>
          <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.045, 0.012, 4, 10]} /><meshStandardMaterial color="#c9a24d" metalness={0.6} roughness={0.35} /></mesh>
        </group>
        <mesh position={[0, 0.29, 0]}><boxGeometry args={[0.29, 0.16, 0.23]} /><meshStandardMaterial color="#232733" roughness={0.92} flatShading /></mesh>
      </group>;
    case 'gold-haori':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.3, 0.4, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#f6ecd6'} map={fabricMap ?? undefined} roughness={0.85} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`gold-front-${side}`} position={[side * 0.14, 0.46, 0.14]} castShadow>
          <boxGeometry args={[0.13, 0.56, 0.035]} /><meshStandardMaterial color="#d9b347" metalness={0.72} roughness={0.26} flatShading />
        </mesh>)}
        <mesh position={[0, 0.46, -0.14]} castShadow><boxGeometry args={[0.34, 0.56, 0.035]} /><meshStandardMaterial color="#e2bf57" metalness={0.74} roughness={0.24} flatShading /></mesh>
        <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.19, 0.05, 6, 16]} /><meshStandardMaterial color="#fbf8f1" roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 0.56, -0.16]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.012, 12]} /><meshStandardMaterial color="#b5473c" roughness={0.7} /></mesh>
        <mesh position={[0, 0.29, 0]}><boxGeometry args={[0.3, 0.2, 0.23]} /><meshStandardMaterial color="#3a2f2a" roughness={0.9} flatShading /></mesh>
      </group>;
    case 'hakone-yukata':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.31, 0.4, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#eef4fa'} map={fabricMap ?? undefined} roughness={0.9} flatShading /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={`stripe-${i}`} position={[-0.12 + i * 0.08, 0.52, 0.126]}>
          <boxGeometry args={[0.035, 0.4, 0.01]} /><meshStandardMaterial color="#5f88b8" roughness={0.88} />
        </mesh>)}
        <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.34, 0.09, 0.27]} /><meshStandardMaterial color="#2f4668" roughness={0.88} /></mesh>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.2, 0.25, 0.32, 10, 1, true]} /><meshStandardMaterial color="#e8f0f8" roughness={0.9} side={THREE.DoubleSide} flatShading /></mesh>
        <group position={[0.06, 0.5, -0.2]} rotation={[0.3, 0, 0.2]}>
          <mesh><cylinderGeometry args={[0.11, 0.11, 0.015, 12]} /><meshStandardMaterial color="#f6e6c8" roughness={0.9} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.012, 0.012, 0.16, 4]} /><meshStandardMaterial color="#b08a5a" roughness={0.9} /></mesh>
        </group>
        {showTowel && <mesh position={[0, 1.34, 0.02]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.3, 0.06, 0.16]} /><meshStandardMaterial color="#fbfdff" roughness={0.98} />
        </mesh>}
      </group>;
    case 'shirakawa-cloak':
      return <group>
        <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.3, 0.4, 0.24]} /><meshStandardMaterial color={fabricMap ? '#ffffff' : '#e8dcc4'} map={fabricMap ?? undefined} roughness={0.92} flatShading /></mesh>
        <mesh position={[0, 0.42, 0]} castShadow><coneGeometry args={[0.42, 0.56, 10, 1, true]} /><meshStandardMaterial color="#b59a6d" roughness={0.98} side={THREE.DoubleSide} flatShading /></mesh>
        <mesh position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.23, 0.06, 6, 16]} /><meshStandardMaterial color="#fbf8f1" roughness={0.98} flatShading /></mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(angle) * 0.32, 0.3 + (i % 3) * 0.05, Math.sin(angle) * 0.32]} rotation={[0, angle, 0.4]}>
            <boxGeometry args={[0.02, 0.12, 0.02]} /><meshStandardMaterial color="#8f7448" roughness={0.98} />
          </mesh>;
        })}
      </group>;
    default:
      return null;
  }
}

function BeadEyes({ y, z, spread, size = 0.032 }: { y: number; z: number; spread: number; size?: number }) {
  return <group>
    {[-1, 1].map((side) => (
      <group key={`bead-${side}`}>
        <mesh position={[side * spread, y, z]} scale={[1, 1.2, 0.6]}>
          <sphereGeometry args={[size, 8, 8]} />
          <meshStandardMaterial color={EYE} roughness={0.3} />
        </mesh>
        <mesh position={[side * spread - size * 0.35, y + size * 0.45, z + size * 0.45]}>
          <sphereGeometry args={[size * 0.36, 6, 6]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      </group>
    ))}
  </group>;
}

function PetCompanion({ pet }: { pet: CharacterPet }) {
  const group = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current) {
      group.current.position.y = Math.abs(Math.sin(t * 2.6)) * 0.035;
      group.current.rotation.y = Math.sin(t * 0.8) * 0.22;
    }
    if (tail.current) tail.current.rotation.z = Math.sin(t * 6.5) * 0.5;
  });
  return <group ref={group} position={[-0.52, 0, -0.38]} scale={0.62}>
    {pet === 'shiba' && <group>
      <mesh position={[0, 0.28, 0]}><dodecahedronGeometry args={[0.29, 0]} /><meshStandardMaterial color="#d98d4e" roughness={0.88} flatShading /></mesh>
      <mesh position={[0, 0.5, 0.16]}><icosahedronGeometry args={[0.2, 0]} /><meshStandardMaterial color="#df9858" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 0.5, 0.29]} scale={[1, 0.75, 0.6]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#f7efdf" roughness={0.9} flatShading /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.13, 0.68, 0.14]} rotation={[0, 0, side * -0.25]}>
        <coneGeometry args={[0.075, 0.2, 4]} /><meshStandardMaterial color="#b96e42" roughness={0.88} flatShading />
      </mesh>)}
      <BeadEyes y={0.52} z={0.32} spread={0.07} />
      {[-1, 1].map((side) => <mesh key={`blush-${side}`} position={[side * 0.13, 0.46, 0.3]} scale={[1, 0.5, 0.3]}>
        <sphereGeometry args={[0.04, 6, 5]} /><meshStandardMaterial color={BLUSH} transparent opacity={0.6} depthWrite={false} />
      </mesh>)}
      <group ref={tail} position={[-0.2, 0.34, -0.16]}>
        <mesh rotation={[0, 0, -0.9]}><coneGeometry args={[0.075, 0.28, 5]} /><meshStandardMaterial color="#e7b27a" roughness={0.9} flatShading /></mesh>
      </group>
    </group>}
    {pet === 'rabbit' && <group>
      <mesh position={[0, 0.27, 0]}><dodecahedronGeometry args={[0.27, 0]} /><meshStandardMaterial color="#f6f1e7" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.48, 0.14]}><icosahedronGeometry args={[0.19, 0]} /><meshStandardMaterial color="#fffaf2" roughness={0.9} flatShading /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.075, 0.72, 0.1]} rotation={[0.1, 0, side * -0.12]}>
        <capsuleGeometry args={[0.045, 0.24, 3, 5]} /><meshStandardMaterial color="#f8ecdf" roughness={0.92} />
      </mesh>)}
      <BeadEyes y={0.5} z={0.29} spread={0.065} size={0.028} />
      <mesh position={[0, 0.44, 0.3]} scale={[1.4, 0.7, 0.5]}><sphereGeometry args={[0.026, 6, 5]} /><meshStandardMaterial color="#e48f9c" roughness={0.7} /></mesh>
      {[-1, 1].map((side) => <mesh key={`blush-${side}`} position={[side * 0.115, 0.45, 0.27]} scale={[1, 0.5, 0.3]}>
        <sphereGeometry args={[0.038, 6, 5]} /><meshStandardMaterial color={BLUSH} transparent opacity={0.6} depthWrite={false} />
      </mesh>)}
      <group ref={tail} position={[-0.18, 0.3, -0.18]}>
        <mesh><sphereGeometry args={[0.09, 7, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.95} flatShading /></mesh>
      </group>
    </group>}
    {pet === 'seagull' && <group>
      <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.2, 8, 7]} /><meshStandardMaterial color="#f8f6ee" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.45, 0.18]}><sphereGeometry args={[0.12, 8, 7]} /><meshStandardMaterial color="#fdfcf7" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.44, 0.31]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.045, 0.12, 4]} /><meshStandardMaterial color="#e6a14b" roughness={0.8} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.24, 0.4, 0]} rotation={[0, 0, side * 0.25]}>
        <boxGeometry args={[0.3, 0.045, 0.14]} /><meshStandardMaterial color="#dfe7e5" roughness={0.9} />
      </mesh>)}
      <BeadEyes y={0.48} z={0.28} spread={0.055} size={0.024} />
      <group ref={tail} position={[0, 0.34, -0.2]}>
        <mesh rotation={[0.5, 0, 0]}><coneGeometry args={[0.06, 0.14, 4]} /><meshStandardMaterial color="#e3e9e6" roughness={0.9} /></mesh>
      </group>
    </group>}
    {pet === 'kitsune' && <group>
      <mesh position={[0, 0.3, 0]}><dodecahedronGeometry args={[0.3, 0]} /><meshStandardMaterial color="#fff7ed" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.52, 0.16]}><icosahedronGeometry args={[0.2, 0]} /><meshStandardMaterial color="#ffedd5" roughness={0.88} flatShading /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.12, 0.7, 0.14]} rotation={[0, 0, side * -0.24]}>
        <coneGeometry args={[0.075, 0.22, 4]} /><meshStandardMaterial color="#ea580c" roughness={0.82} flatShading />
      </mesh>)}
      <BeadEyes y={0.54} z={0.31} spread={0.07} />
      {[-1, 1].map((side) => <mesh key={`blush-${side}`} position={[side * 0.13, 0.48, 0.29]} scale={[1, 0.5, 0.3]}>
        <sphereGeometry args={[0.04, 6, 5]} /><meshStandardMaterial color={BLUSH} transparent opacity={0.6} depthWrite={false} />
      </mesh>)}
      <group ref={tail}>
        {[-0.4, 0, 0.4].map((angle, index) => <mesh key={index} position={[-0.26, 0.42 + index * 0.03, angle * 0.35]} rotation={[angle, 0, 0.75]}>
          <coneGeometry args={[0.085, 0.42, 5]} /><meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.28} roughness={0.8} flatShading />
        </mesh>)}
      </group>
    </group>}
    {pet === 'matcha-bowl' && <group>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.26, 0.2, 0.22, 12]} /><meshStandardMaterial color="#e8ddc4" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 0.335, 0]}><cylinderGeometry args={[0.235, 0.235, 0.03, 12]} /><meshStandardMaterial color="#6f9e57" roughness={0.68} flatShading /></mesh>
      <mesh position={[0, 0.38, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.19, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#8fbf74" roughness={0.6} flatShading /></mesh>
      <BeadEyes y={0.46} z={0.13} spread={0.07} size={0.028} />
      <mesh position={[0.11, 0.52, 0]}><sphereGeometry args={[0.035, 6, 5]} /><meshStandardMaterial color="#f7fbff" roughness={0.45} transparent opacity={0.9} /></mesh>
      <mesh position={[-0.08, 0.56, 0]}><sphereGeometry args={[0.026, 6, 5]} /><meshStandardMaterial color="#f7fbff" roughness={0.45} transparent opacity={0.85} /></mesh>
    </group>}
  </group>;
}

function sleeveColor(outfit: CharacterOutfit) {
  switch (outfit) {
    case 'indigo-dye-haori': return '#26406b';
    case 'indigo-haori': return '#2f4468';
    case 'sunset-hoodie': return '#e07a3f';
    case 'matcha-cape': return '#f1e8cf';
    case 'miko': return '#fbf8f1';
    case 'furisode': return '#eda3bb';
    case 'ninja': return '#232733';
    case 'gold-haori': return '#d9b347';
    case 'hakone-yukata': return '#eef4fa';
    case 'shirakawa-cloak': return '#b59a6d';
    default: return '#2f4468';
  }
}

function legColor(outfit: CharacterOutfit) {
  switch (outfit) {
    case 'miko':
    case 'furisode':
    case 'hakone-yukata': return '#f6f2e8';
    case 'ninja': return '#232733';
    case 'gold-haori': return '#3a2f2a';
    case 'shirakawa-cloak': return '#6b5a43';
    case 'sunset-hoodie': return '#2f3545';
    case 'matcha-cape': return '#4b4a55';
    default: return '#39404f';
  }
}

function ProceduralCharacter({
  appearance,
  hairColor,
  leftArm,
  rightArm,
  leftLeg,
  rightLeg,
}: {
  appearance: CharacterAppearance;
  hairColor: string;
  leftArm: React.MutableRefObject<THREE.Group | null>;
  rightArm: React.MutableRefObject<THREE.Group | null>;
  leftLeg: React.MutableRefObject<THREE.Group | null>;
  rightLeg: React.MutableRefObject<THREE.Group | null>;
}) {
  const sleeve = sleeveColor(appearance.outfit);
  const legs = legColor(appearance.outfit);
  return <>
    <Outfit outfit={appearance.outfit} showTowel={appearance.headwear === 'none'} />
    <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.07, 0.085, 0.1, 6]} /><meshStandardMaterial color={SKIN} roughness={0.82} /></mesh>
    <group position={[0, HEAD_CENTER_Y, 0]}>
      <ProceduralHead skin={SKIN} />
      <group scale={HEAD_SCALE}><Face /></group>
      <Hair style={appearance.hairStyle} color={hairColor} />
      <group position={[0, 0.1, 0]} scale={0.9}>
        <group position={[0, -HEAD_CENTER_Y, 0]}><Headwear kind={appearance.headwear} /></group>
      </group>
    </group>
    {([-1, 1] as const).map((side) => (
      <group key={`arm-${side}`} ref={side < 0 ? leftArm : rightArm} position={[side * 0.235, 0.66, 0]}>
        <mesh position={[0, -0.13, 0]}><capsuleGeometry args={[0.075, 0.18, 3, 6]} /><meshStandardMaterial color={sleeve} roughness={0.86} flatShading /></mesh>
        <ArmDetails outfit={appearance.outfit} />
        <mesh position={[0, -0.28, 0.01]}><sphereGeometry args={[0.075, 8, 7]} /><meshStandardMaterial color={SKIN} roughness={0.82} /></mesh>
      </group>
    ))}
    {([-1, 1] as const).map((side) => (
      <group key={`leg-${side}`} ref={side < 0 ? leftLeg : rightLeg} position={[side * 0.115, 0.32, 0]}>
        <mesh position={[0, -0.11, 0]}><capsuleGeometry args={[0.075, 0.16, 3, 6]} /><meshStandardMaterial color={legs} roughness={0.9} flatShading /></mesh>
        <mesh position={[0, -0.235, 0.035]}><boxGeometry args={[0.16, 0.08, 0.24]} /><meshStandardMaterial color={appearance.outfit === 'sunset-hoodie' ? '#f4f1e8' : '#6b4a35'} roughness={0.86} flatShading /></mesh>
      </group>
    ))}
  </>;
}

export interface CharacterModelProps {
  appearance: CharacterAppearance;
  moving?: boolean;
  celebrate?: number;
  stateRef?: React.MutableRefObject<{ moving: boolean }>;
  /** 觀光 NPC 打招呼：舉起右手揮手 */
  wave?: boolean;
  /** 拍照模式姿勢：比耶、舉雙手、坐在河堤 */
  pose?: CharacterPose;
  showPet?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: number;
}

export default function CharacterModel({
  appearance,
  moving = false,
  celebrate = 0,
  stateRef,
  wave = false,
  pose = 'none',
  showPet = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = 0,
}: CharacterModelProps) {
  const inner = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const celebrateStart = useRef(-10);
  const celebrateSeen = useRef(celebrate);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (celebrate !== celebrateSeen.current) {
      celebrateSeen.current = celebrate;
      celebrateStart.current = t;
    }
    const elapsed = t - celebrateStart.current;
    const celebrating = elapsed >= 0 && elapsed < 0.95;
    const isMoving = stateRef?.current.moving ?? moving;
    if (inner.current) {
      const hop = celebrating ? Math.sin((elapsed / 0.95) * Math.PI) * 0.3 : 0;
      const idleBob = isMoving ? Math.abs(Math.sin(t * 9)) * 0.04 : Math.sin(t * 1.8) * 0.02;
      inner.current.position.y = (pose === 'sit' ? -0.17 : hop + idleBob);
      inner.current.rotation.y = celebrating ? (elapsed / 0.95) * Math.PI * 2 : 0;
    }
    const swing = isMoving && pose === 'none' ? Math.sin(t * 9) * 0.62 : Math.sin(t * 1.6) * 0.05;
    if (leftArm.current) leftArm.current.rotation.x = pose === 'none' ? swing : 0;
    if (rightArm.current) {
      rightArm.current.rotation.x = pose === 'none' ? -swing : 0;
      if (pose === 'cheer') rightArm.current.rotation.z = -2.25 - Math.sin(t * 4) * 0.08;
      else if (pose === 'peace') rightArm.current.rotation.z = -2.15 + Math.sin(t * 5) * 0.1;
      else rightArm.current.rotation.z = wave ? -2.05 + Math.sin(t * 9) * 0.36 : 0;
    }
    if (leftArm.current) {
      if (pose === 'cheer') leftArm.current.rotation.z = 2.25 + Math.sin(t * 4) * 0.08;
      else if (pose === 'sit') leftArm.current.rotation.z = -0.45;
      else leftArm.current.rotation.z = 0;
    }
    if (leftLeg.current) leftLeg.current.rotation.x = pose === 'sit' ? -1.4 : -swing * 0.8;
    if (rightLeg.current) rightLeg.current.rotation.x = pose === 'sit' ? -1.35 : swing * 0.8;
  });

  const hairColor = HAIR_COLOR_HEX[appearance.hairColor] ?? HAIR_COLOR_HEX.chestnut;

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <group ref={inner}>
      <Suspense fallback={<ProceduralCharacter
        appearance={appearance}
        hairColor={hairColor}
        leftArm={leftArm}
        rightArm={rightArm}
        leftLeg={leftLeg}
        rightLeg={rightLeg}
      />}>
        <ChibiBody appearance={appearance} hairColor={hairColor} />
      </Suspense>
    </group>
    {showPet && appearance.pet !== 'none' && <PetCompanion pet={appearance.pet} />}
  </group>;
}
