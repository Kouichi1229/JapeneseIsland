'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance, CharacterOutfit, CharacterPose } from '../../types';
import { useFaceTexture } from '../../hooks/useFaceTexture';
import { SKIN_TONE_HEX } from '../../data/cosmetics';

const HEAD_RADIUS = 0.42;
const HAIR_RADIUS_SCALE = 1.026;
// 素體頭部是圓角方塊，不是正球體；髮罩需貼合這個方塊的外緣才不會陷進額頭與臉頰。
const HEAD_HALF_X = 0.426;
const HEAD_HALF_Y = 0.382;
const HEAD_HALF_Z = 0.4;

export type WalkUniforms = {
  uTime: { value: number };
  uMove: { value: number };
};

/** 角色骨架關節：袖子與衣擺需要讀取手臂／大腿的即時旋轉。 */
export type ClothingJoint = {
  group: THREE.Group;
  side: -1 | 1;
  kind: 'arm' | 'leg';
  /** 關節指向肢體末端的單位向量（手臂在 T-pose 下為水平方向）。 */
  direction: THREE.Vector3;
};

function smoothStep(edge0: number, edge1: number, value: number) {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * 微曲的臉部貼圖層：平面中央貼合額頭與鼻樑，左右與上下邊緣向後收，
 * 讓 512×512 的透明五官貼圖不會在頭部兩側浮起。
 */
function buildFacePlaneGeometry() {
  const geometry = new THREE.PlaneGeometry(0.78, 0.74, 18, 18);
  const position = geometry.getAttribute('position');
  const halfW = 0.39;
  const halfH = 0.37;
  for (let i = 0; i < position.count; i += 1) {
    const nx = position.getX(i) / halfW;
    const ny = position.getY(i) / halfH;
    position.setZ(i, -0.075 * nx * nx - 0.028 * ny * ny);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function CharacterFace({ appearance }: { appearance: CharacterAppearance }) {
  const faceTexture = useFaceTexture(appearance);
  const faceGeometry = useMemo(() => buildFacePlaneGeometry(), []);
  useEffect(() => () => faceGeometry.dispose(), [faceGeometry]);

  const skin = SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain;
  const skinShade = useMemo(
    () => `#${new THREE.Color(skin).multiplyScalar(0.9).getHexString()}`,
    [skin],
  );
  const skinDeep = useMemo(
    () => `#${new THREE.Color(skin).multiplyScalar(0.76).getHexString()}`,
    [skin],
  );

  return <group>
    {faceTexture && <mesh geometry={faceGeometry} position={[0, -0.035, 0.404]} renderOrder={2} castShadow={false} receiveShadow={false}>
      <meshStandardMaterial
        map={faceTexture}
        transparent
        alphaTest={0.01}
        depthWrite={false}
        roughness={0.8}
        metalness={0}
        polygonOffset
        polygonOffsetFactor={-4}
        polygonOffsetUnits={-4}
      />
    </mesh>}
    {/* 小巧立體的圓球鼻子，落在眼睛與嘴巴之間。 */}
    <mesh position={[0, -0.158, 0.421]} scale={[1, 0.82, 0.92]}>
      <sphereGeometry args={[0.021, 16, 12]} />
      <meshStandardMaterial color={skinShade} roughness={0.8} metalness={0} />
    </mesh>
    <mesh position={[0, -0.154, 0.431]} scale={[1, 0.6, 0.7]}>
      <sphereGeometry args={[0.012, 12, 8]} />
      <meshStandardMaterial color={skinDeep} roughness={0.82} metalness={0} transparent opacity={0.5} />
    </mesh>
    {/* 露耳式髮型的主角：耳朵維持在髮罩之外，內耳加上柔和陰影。 */}
    {[-1, 1].map((side) => (
      <group key={`ear-${side}`} position={[side * 0.405, -0.03, -0.005]}>
        <mesh scale={[0.7, 1.12, 0.55]}>
          <sphereGeometry args={[0.085, 18, 14]} />
          <meshStandardMaterial color={skin} roughness={0.8} metalness={0} />
        </mesh>
        <mesh position={[side * 0.012, 0, 0.018]} scale={[0.42, 0.68, 0.3]}>
          <sphereGeometry args={[0.085, 14, 10]} />
          <meshStandardMaterial color={skinShade} roughness={0.84} metalness={0} />
        </mesh>
      </group>
    ))}
  </group>;
}

type HairCapProfile = {
  front: number;
  side: number;
  back: number;
  radiusScale: number;
};

const HAIR_PROFILES: Record<string, HairCapProfile> = {
  short: { front: 0.94, side: 1.28, back: 1.86, radiusScale: HAIR_RADIUS_SCALE },
  bob: { front: 1.0, side: 1.31, back: 2.0, radiusScale: HAIR_RADIUS_SCALE + 0.004 },
  ponytail: { front: 0.96, side: 1.26, back: 1.8, radiusScale: HAIR_RADIUS_SCALE },
  buns: { front: 0.96, side: 1.26, back: 1.8, radiusScale: HAIR_RADIUS_SCALE },
  parted: { front: 0.94, side: 1.28, back: 1.94, radiusScale: HAIR_RADIUS_SCALE + 0.002 },
};

function hairThetaMax(profile: HairCapProfile, phi: number) {
  const a = Math.abs(phi);
  if (a <= 0.85) return profile.front;
  if (a <= 1.45) return THREE.MathUtils.lerp(profile.front, profile.side, smoothStep(0.85, 1.45, a));
  if (a <= 2.15) return THREE.MathUtils.lerp(profile.side, profile.back, smoothStep(1.45, 2.15, a));
  return profile.back;
}

/**
 * 以貼合頭骨的球面網格建立髮罩，半徑僅頭圍的 1.02~1.04 倍。
 * 左右耳位置把半徑向內收窄，形成繞過耳後的凹槽，確保雙耳完整露出。
 */
function buildHairCapGeometry(profile: HairCapProfile = HAIR_PROFILES.short) {
  const phiSegments = 72;
  const thetaSegments = 20;
  const positions: number[] = [];
  const indices: number[] = [];
  const radius = HEAD_RADIUS * profile.radiusScale;

  for (let i = 0; i <= phiSegments; i += 1) {
    const phi = -Math.PI + (i / phiSegments) * Math.PI * 2;
    const thetaMax = hairThetaMax(profile, phi);
    for (let j = 0; j <= thetaSegments; j += 1) {
      const theta = (j / thetaSegments) * thetaMax;
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);
      const unitX = Math.sin(phi) * sinTheta;
      const unitY = cosTheta;
      const unitZ = Math.cos(phi) * sinTheta;
      const ax = Math.abs(unitX);
      const ay = Math.abs(unitY);
      const az = Math.abs(unitZ);
      // 六次超橢圓＝圓角方塊，貼合素體頭型又不會出現方塊狀的巨大髮罩。
      const superellipse = Math.pow(ax / HEAD_HALF_X, 6)
        + Math.pow(ay / HEAD_HALF_Y, 6)
        + Math.pow(az / HEAD_HALF_Z, 6);
      const boxRadius = Math.pow(Math.max(0.0001, superellipse), -1 / 6) + 0.006;
      let r = Math.max(radius, boxRadius);
      let dimple = 0;
      for (const side of [-1, 1]) {
        const dx = unitX * r - side * 0.405;
        const dy = unitY * r + 0.03;
        const dz = unitZ * r + 0.005;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        dimple = Math.max(dimple, 1 - smoothStep(0.09, 0.19, distance));
      }
      r *= 1 - 0.26 * dimple;
      positions.push(unitX * r, unitY * r, unitZ * r);
    }
  }

  for (let i = 0; i < phiSegments; i += 1) {
    for (let j = 0; j < thetaSegments; j += 1) {
      const a = i * (thetaSegments + 1) + j;
      const b = (i + 1) * (thetaSegments + 1) + j;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** 前額髮片：貼在平坦額頭上的曲面帶，做為瀏海底層。 */
function buildHairBandGeometry(width: number, topY: number, bottomY: number, radiusScale = 1.02) {
  const segments = 28;
  const rows = 3;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const x = -width + (i / segments) * width * 2;
    for (let j = 0; j <= rows; j += 1) {
      const y = bottomY + (j / rows) * (topY - bottomY);
      positions.push(x, y, HEAD_HALF_Z + 0.004 + (radiusScale - 1.02));
    }
  }
  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const a = i * (rows + 1) + j;
      const b = (i + 1) * (rows + 1) + j;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function HairStrand({
  x,
  topY,
  length,
  width,
  depth,
  material,
  rotation,
  zOffset = 0,
  taper = 0.35,
}: {
  x: number;
  topY: number;
  length: number;
  width: number;
  depth: number;
  material: THREE.Material;
  rotation?: [number, number, number];
  zOffset?: number;
  taper?: number;
}) {
  const centerY = topY - length / 2;
  return <mesh
    position={[x, centerY, HEAD_HALF_Z + 0.014 + zOffset]}
    rotation={rotation ?? [0.1, -x * 1.1, 0]}
    scale={[width, 1, depth]}
    material={material}
    castShadow
  >
    <cylinderGeometry args={[1, taper, length, 6, 1, false]} />
  </mesh>;
}

type HairPoint = { x: number; y: number; z: number; r: number };

/** 由多段圓潤水滴串成的立體髮束，用於馬尾、丸子與逗號瀏海。 */
function HairDroplets({ points, material, scaleZ = 0.72 }: { points: HairPoint[]; material: THREE.Material; scaleZ?: number }) {
  const up = new THREE.Vector3(0, 1, 0);
  return <group>
    {points.map((point, index) => <mesh
      key={`drop-${index}`}
      position={[point.x, point.y, point.z]}
      scale={[1, 1, scaleZ]}
      material={material}
      castShadow
    >
      <sphereGeometry args={[point.r, 14, 12]} />
    </mesh>)}
    {points.slice(0, -1).map((point, index) => {
      const next = points[index + 1];
      const from = new THREE.Vector3(point.x, point.y, point.z);
      const to = new THREE.Vector3(next.x, next.y, next.z);
      const middle = from.clone().add(to).multiplyScalar(0.5);
      const direction = to.clone().sub(from);
      const length = Math.max(0.01, direction.length());
      const rotation = new THREE.Quaternion().setFromUnitVectors(up, direction.normalize());
      return <mesh
        key={`link-${index}`}
        position={middle.toArray()}
        quaternion={rotation}
        scale={[1, 1, scaleZ]}
        material={material}
        castShadow
      >
        <capsuleGeometry args={[(point.r + next.r) / 2, length, 4, 10]} />
      </mesh>;
    })}
  </group>;
}

function hairCurve(
  start: [number, number, number],
  control: [number, number, number],
  end: [number, number, number],
  steps: number,
  startRadius: number,
  endRadius: number,
): HairPoint[] {
  return Array.from({ length: steps }, (_, index) => {
    const t = index / (steps - 1);
    const mt = 1 - t;
    return {
      x: mt * mt * start[0] + 2 * mt * t * control[0] + t * t * end[0],
      y: mt * mt * start[1] + 2 * mt * t * control[1] + t * t * end[1],
      z: mt * mt * start[2] + 2 * mt * t * control[2] + t * t * end[2],
      r: startRadius + (endRadius - startRadius) * t,
    };
  });
}

const SHORT_BANGS = [
  { x: -0.26, length: 0.16, width: 0.064, tilt: -0.16 },
  { x: -0.13, length: 0.19, width: 0.068, tilt: -0.07 },
  { x: 0, length: 0.17, width: 0.072, tilt: 0 },
  { x: 0.13, length: 0.2, width: 0.068, tilt: 0.07 },
  { x: 0.26, length: 0.16, width: 0.064, tilt: 0.16 },
];

const BOB_BANGS = [-0.26, -0.13, 0, 0.13, 0.26];

/** 耳後短髮束：位置在耳朵後方，從正面看得到耳朵、從側面收住後頸線條。 */
function BehindEarLocks({ material }: { material: THREE.Material }) {
  return <>
    {[-1, 1].map((side) => <mesh
      key={`behind-ear-${side}`}
      position={[side * 0.372, 0, -0.072]}
      rotation={[0.05, 0, side * 0.1]}
      scale={[1, 1, 0.58]}
      material={material}
      castShadow
    >
      <capsuleGeometry args={[0.022, 0.105, 4, 8]} />
    </mesh>)}
  </>;
}

export function CharacterHair({ style, color }: { style: string; color: string }) {
  const darkColor = useMemo(() => `#${new THREE.Color(color).multiplyScalar(0.64).getHexString()}`, [color]);
  const lightColor = useMemo(
    () => `#${new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.16).getHexString()}`,
    [color],
  );
  const baseMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }),
    [color],
  );
  const darkMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: darkColor, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }),
    [darkColor],
  );
  const lightMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: lightColor, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }),
    [lightColor],
  );
  useEffect(() => () => {
    baseMaterial.dispose();
    darkMaterial.dispose();
    lightMaterial.dispose();
  }, [baseMaterial, darkMaterial, lightMaterial]);

  const profile = HAIR_PROFILES[style] ?? HAIR_PROFILES.short;
  const capGeometry = useMemo(() => buildHairCapGeometry(profile), [profile]);
  const bobBandGeometry = useMemo(() => buildHairBandGeometry(0.335, 0.298, 0.208, 1.026), []);
  const bobEdgeGeometry = useMemo(() => buildHairBandGeometry(0.335, 0.216, 0.203, 1.03), []);
  const bobHighlightGeometry = useMemo(() => buildHairBandGeometry(0.3, 0.296, 0.258, 1.031), []);
  useEffect(() => () => {
    capGeometry.dispose();
    bobBandGeometry.dispose();
    bobEdgeGeometry.dispose();
    bobHighlightGeometry.dispose();
  }, [capGeometry, bobBandGeometry, bobEdgeGeometry, bobHighlightGeometry]);

  return <group>
    <mesh geometry={capGeometry} material={baseMaterial} castShadow receiveShadow />
    {style === 'short' && <group>
      {SHORT_BANGS.map((bang, index) => <HairStrand
        key={`short-bang-${index}`}
        x={bang.x}
        topY={0.298 - (index % 2) * 0.006}
        length={bang.length}
        width={bang.width}
        depth={0.03}
        material={index === 1 ? darkMaterial : index === 3 ? lightMaterial : baseMaterial}
        rotation={[0.1, -bang.x * 0.9, bang.tilt]}
        zOffset={0.006}
        taper={0.16}
      />)}
      {/* 後腦勺服貼：只在後下方補一小片短髮，不增加厚度。 */}
      <mesh position={[0, -0.06, -0.36]} scale={[0.9, 0.55, 0.5]} material={darkMaterial} castShadow>
        <sphereGeometry args={[0.16, 14, 10]} />
      </mesh>
      <BehindEarLocks material={darkMaterial} />
    </group>}
    {style === 'bob' && <group>
      <mesh geometry={bobBandGeometry} material={baseMaterial} castShadow />
      <mesh geometry={bobHighlightGeometry} material={lightMaterial} />
      <mesh geometry={bobEdgeGeometry} material={darkMaterial} />
      {/* 瀏海內側的細微髮絲，不超出齊切下緣。 */}
      {BOB_BANGS.map((x, index) => <HairStrand
        key={`bob-groove-${index}`}
        x={x}
        topY={0.292}
        length={0.05}
        width={0.008}
        depth={0.006}
        material={darkMaterial}
        rotation={[0.1, -x * 0.8, x * 0.3]}
        zOffset={0.012}
        taper={0.6}
      />)}
      {/* 耳前兩束貼臉短齊切鬢角，長度停在耳朵下緣之上。 */}
      {[-1, 1].map((side) => <HairDroplets
        key={`bob-side-${side}`}
        points={[
          { x: side * 0.29, y: 0.21, z: 0.4, r: 0.036 },
          { x: side * 0.305, y: 0.12, z: 0.385, r: 0.033 },
          { x: side * 0.31, y: 0.02, z: 0.375, r: 0.029 },
          { x: side * 0.3, y: -0.08, z: 0.37, r: 0.018 },
        ]}
        material={baseMaterial}
      />)}
      {/* 圓潤鮑伯頭弧度：後腦勺下緣的水滴髮束。 */}
      <HairDroplets
        material={baseMaterial}
        scaleZ={0.82}
        points={[
          { x: -0.27, y: -0.08, z: -0.265, r: 0.055 },
          { x: -0.14, y: -0.1, z: -0.315, r: 0.06 },
          { x: 0, y: -0.105, z: -0.33, r: 0.062 },
          { x: 0.14, y: -0.1, z: -0.315, r: 0.06 },
          { x: 0.27, y: -0.08, z: -0.265, r: 0.055 },
        ]}
      />
      <BehindEarLocks material={darkMaterial} />
    </group>}
    {style === 'ponytail' && <group>
      {SHORT_BANGS.map((bang, index) => <HairStrand
        key={`pony-bang-${index}`}
        x={bang.x}
        topY={0.298 - (index % 2) * 0.005}
        length={bang.length * 0.9}
        width={bang.width * 0.95}
        depth={0.024}
        material={index === 1 ? darkMaterial : baseMaterial}
        rotation={[0.1, -bang.x * 0.9, bang.tilt * 0.7]}
        zOffset={0.004}
        taper={0.32}
      />)}
      {/* 後腦勺上方的立體高馬尾：多段水滴由髮圈處微微彎曲垂落。 */}
      <mesh position={[0, 0.29, -0.335]} rotation={[0.4, 0, 0]} scale={[1, 1, 0.85]} material={darkMaterial} castShadow>
        <sphereGeometry args={[0.1, 16, 12]} />
      </mesh>
      <mesh position={[0, 0.275, -0.35]} rotation={[Math.PI / 2, 0.35, 0]} material={lightMaterial}>
        <torusGeometry args={[0.078, 0.021, 6, 16]} />
      </mesh>
      <HairDroplets
        material={baseMaterial}
        scaleZ={0.78}
        points={[
          { x: 0, y: 0.275, z: -0.36, r: 0.082 },
          { x: 0.02, y: 0.17, z: -0.4, r: 0.088 },
          { x: 0.04, y: 0.055, z: -0.415, r: 0.082 },
          { x: 0.06, y: -0.045, z: -0.4, r: 0.066 },
          { x: 0.075, y: -0.115, z: -0.365, r: 0.048 },
        ]}
      />
      <HairDroplets
        material={darkMaterial}
        scaleZ={0.7}
        points={[
          { x: -0.03, y: 0.24, z: -0.375, r: 0.038 },
          { x: -0.02, y: 0.13, z: -0.41, r: 0.04 },
          { x: 0, y: 0.02, z: -0.42, r: 0.036 },
          { x: 0.015, y: -0.06, z: -0.4, r: 0.028 },
        ]}
      />
      <BehindEarLocks material={darkMaterial} />
    </group>}
    {style === 'buns' && <group>
      {SHORT_BANGS.map((bang, index) => <HairStrand
        key={`bun-bang-${index}`}
        x={bang.x}
        topY={0.298 - (index % 2) * 0.005}
        length={bang.length * 0.9}
        width={bang.width * 0.95}
        depth={0.024}
        material={index === 1 ? darkMaterial : baseMaterial}
        rotation={[0.1, -bang.x * 0.9, bang.tilt * 0.7]}
        zOffset={0.004}
        taper={0.32}
      />)}
      {[-1, 1].map((side) => <group key={`bun-${side}`} position={[side * 0.245, 0.4, -0.045]}>
        <mesh material={baseMaterial} castShadow>
          <sphereGeometry args={[0.14, 20, 16]} />
        </mesh>
        <mesh position={[0, 0.035, 0.075]} scale={[0.85, 0.6, 0.5]} material={lightMaterial}>
          <sphereGeometry args={[0.075, 14, 10]} />
        </mesh>
        <mesh position={[0, -0.09, 0.015]} rotation={[Math.PI / 2, 0, 0]} material={lightMaterial}>
          <torusGeometry args={[0.07, 0.021, 6, 16]} />
        </mesh>
        <mesh position={[side * 0.02, -0.13, 0.02]} rotation={[0.2, 0, side * 0.3]} scale={[1, 1, 0.6]} material={darkMaterial} castShadow>
          <capsuleGeometry args={[0.022, 0.09, 4, 8]} />
        </mesh>
      </group>)}
      <BehindEarLocks material={darkMaterial} />
    </group>}
    {style === 'parted' && <group>
      <mesh position={[0, 0.27, HEAD_HALF_Z + 0.011]} rotation={[0.06, 0, 0]} material={darkMaterial}>
        <boxGeometry args={[0.014, 0.115, 0.018]} />
      </mesh>
      {[-1, 1].map((side) => <HairDroplets
        key={`center-comma-${side}`}
        material={side < 0 ? baseMaterial : baseMaterial}
        scaleZ={0.62}
        points={hairCurve(
          [side * 0.02, 0.31, HEAD_HALF_Z + 0.012],
          [side * 0.18, 0.28, HEAD_HALF_Z + 0.03],
          [side * 0.315, 0.115, HEAD_HALF_Z - 0.045],
          5,
          0.048,
          0.026,
        )}
      />)}
      {[-1, 1].map((side) => <HairDroplets
        key={`center-highlight-${side}`}
        material={lightMaterial}
        scaleZ={0.55}
        points={hairCurve(
          [side * 0.055, 0.3, HEAD_HALF_Z + 0.022],
          [side * 0.15, 0.26, HEAD_HALF_Z + 0.04],
          [side * 0.235, 0.15, HEAD_HALF_Z - 0.02],
          4,
          0.024,
          0.014,
        )}
      />)}
      <BehindEarLocks material={darkMaterial} />
    </group>}
  </group>;
}

type FabricPattern = 'plain' | 'stripe' | 'dot' | 'floral' | 'asanoha';

type OutfitStyle = {
  base: string;
  accent: string;
  pattern: FabricPattern;
  collar: 'kimono' | 'stand' | 'hood' | 'cape' | 'fur' | 'round';
  sleeves: 'wide' | 'normal' | 'long' | 'tight';
  hem: 'straight' | 'short' | 'long';
  belt: string;
  beltStyle: 'obi' | 'ribbon' | 'sash' | 'none';
  skirt?: { color: string; bottom: number; radius: number; pattern: FabricPattern };
  cape?: boolean;
  cloak?: boolean;
  fur?: boolean;
  sword?: boolean;
  fan?: boolean;
  bow?: boolean;
  pocket?: boolean;
  crest?: boolean;
  strap?: boolean;
};

const OUTFIT_STYLE: Record<CharacterOutfit, OutfitStyle> = {
  'indigo-haori': { base: '#2f4468', accent: '#f6f3ec', pattern: 'plain', collar: 'kimono', sleeves: 'wide', hem: 'straight', belt: '#1f2f4a', beltStyle: 'obi', crest: true },
  'sunset-hoodie': { base: '#e07a3f', accent: '#f4f1e8', pattern: 'plain', collar: 'hood', sleeves: 'normal', hem: 'short', belt: '#2f3545', beltStyle: 'none', pocket: true },
  'matcha-cape': { base: '#f1e8cf', accent: '#3f6b4d', pattern: 'dot', collar: 'stand', sleeves: 'normal', hem: 'straight', belt: '#6b5a43', beltStyle: 'sash', cape: true, strap: true },
  miko: { base: '#fbf8f1', accent: '#c23b34', pattern: 'plain', collar: 'kimono', sleeves: 'wide', hem: 'straight', belt: '#c23b34', beltStyle: 'ribbon', skirt: { color: '#c23b34', bottom: 0.22, radius: 0.30, pattern: 'stripe' }, bow: true },
  furisode: { base: '#eda3bb', accent: '#fff3f6', pattern: 'floral', collar: 'kimono', sleeves: 'long', hem: 'straight', belt: '#d9b45e', beltStyle: 'obi', skirt: { color: '#eda3bb', bottom: 0.18, radius: 0.31, pattern: 'floral' }, bow: true },
  ninja: { base: '#232733', accent: '#e8edf5', pattern: 'asanoha', collar: 'stand', sleeves: 'tight', hem: 'straight', belt: '#2f3545', beltStyle: 'sash', sword: true },
  'gold-haori': { base: '#d9b347', accent: '#f6ecd6', pattern: 'dot', collar: 'kimono', sleeves: 'wide', hem: 'long', belt: '#3a2f2a', beltStyle: 'obi', fur: true, crest: true },
  'shirakawa-cloak': { base: '#b59a6d', accent: '#e8dcc4', pattern: 'stripe', collar: 'cape', sleeves: 'normal', hem: 'long', belt: '#6b5a43', beltStyle: 'sash', cape: true, cloak: true, fur: true },
  'hakone-yukata': { base: '#eef4fa', accent: '#5f88b8', pattern: 'stripe', collar: 'kimono', sleeves: 'wide', hem: 'long', belt: '#2f4668', beltStyle: 'obi', skirt: { color: '#eef4fa', bottom: 0.28, radius: 0.27, pattern: 'stripe' }, fan: true },
  'indigo-dye-haori': { base: '#26406b', accent: '#f4f1e8', pattern: 'asanoha', collar: 'kimono', sleeves: 'wide', hem: 'straight', belt: '#1f3457', beltStyle: 'obi', crest: true },
  kariyushi: { base: '#5aa6c9', accent: '#d94a38', pattern: 'floral', collar: 'round', sleeves: 'normal', hem: 'short', belt: '#2f4668', beltStyle: 'none', pocket: true },
};

function createFabricTexture(base: string, accent: string, pattern: FabricPattern): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);

  if (pattern === 'stripe') {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 9;
    for (let x = -256; x < 512; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 150, 256);
      ctx.stroke();
    }
  } else if (pattern === 'dot') {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.58;
    for (let y = 18; y < 256; y += 46) {
      for (let x = 18 + ((y / 46) % 2) * 23; x < 256; x += 46) {
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'floral') {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.78;
    for (let y = 32; y < 256; y += 76) {
      for (let x = 28 + ((y / 76) % 2) * 38; x < 256; x += 76) {
        for (let petal = 0; petal < 5; petal += 1) {
          const angle = (petal / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(angle) * 9, y + Math.sin(angle) * 9, 6, 4, angle, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,235,150,0.9)';
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent;
      }
    }
  } else if (pattern === 'asanoha') {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2;
    const step = 38;
    for (let row = -1; row < 8; row += 1) {
      for (let col = -1; col < 8; col += 1) {
        const cx = col * step + (row % 2) * (step / 2);
        const cy = row * step * 0.82;
        ctx.beginPath();
        ctx.moveTo(cx, cy - step * 0.42);
        ctx.lineTo(cx + step * 0.38, cy);
        ctx.lineTo(cx, cy + step * 0.42);
        ctx.lineTo(cx - step * 0.38, cy);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy - step * 0.42);
        ctx.lineTo(cx, cy + step * 0.42);
        ctx.moveTo(cx - step * 0.38, cy);
        ctx.lineTo(cx + step * 0.38, cy);
        ctx.stroke();
      }
    }
  } else {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 7) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function addSwingAttributes(
  geometry: THREE.BufferGeometry,
  weightAt: (x: number, y: number, z: number) => number,
  sideOverride?: number,
) {
  const position = geometry.getAttribute('position');
  const weights = new Float32Array(position.count);
  const sides = new Float32Array(position.count);
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    weights[i] = weightAt(x, y, z);
    sides[i] = sideOverride ?? (x >= 0 ? 1 : -1);
  }
  geometry.setAttribute('aSwingWeight', new THREE.BufferAttribute(weights, 1));
  geometry.setAttribute('aSwingSide', new THREE.BufferAttribute(sides, 1));
}

function applyClothSwing(material: THREE.MeshStandardMaterial, walkUniforms: WalkUniforms) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWalkTime = walkUniforms.uTime;
    shader.uniforms.uWalkAmount = walkUniforms.uMove;
    shader.vertexShader = `attribute float aSwingWeight;\nattribute float aSwingSide;\nuniform float uWalkTime;\nuniform float uWalkAmount;\n${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float chibiClothSwing = sin(uWalkTime * 9.0) * aSwingSide * aSwingWeight * 0.045 * uWalkAmount;
      transformed.z += chibiClothSwing;`,
    );
  };
  material.customProgramCacheKey = () => 'chibi-cloth-walk';
}

export function CharacterClothing({
  outfit,
  walkUniforms,
  height,
  headStartY,
  skin = '#f2c39f',
  joints = [],
  pose = 'none',
}: {
  outfit: CharacterOutfit;
  /** 保留給舊版布料擺動著色器；不傳入時完全不改頂點，避免動畫拉扯網格。 */
  walkUniforms?: WalkUniforms;
  height: number;
  headStartY: number;
  skin?: string;
  /** 手臂／大腿關節；袖子會直接掛載到手臂關節，衣擺讀取大腿角度。 */
  joints?: ClothingJoint[];
  /** 目前姿勢；萬歲時會稍微收窄袖口，確保與頭部保持安全間距。 */
  pose?: CharacterPose;
}) {
  const style = OUTFIT_STYLE[outfit];
  const topY = headStartY - 0.02;
  const hipY = height * 0.37;
  const waistY = height * 0.405;
  const shoulderY = headStartY - 0.055;
  const coatTop = waistY + 0.01;
  const coatBottom = height * 0.19;

  const garments = useMemo(() => {
    const torsoHeight = Math.max(0.18, topY - hipY);
    const torso = new THREE.CylinderGeometry(0.165, 0.195, torsoHeight, 18, 4, false);
    torso.translate(0, (topY + hipY) / 2, 0);
    addSwingAttributes(torso, (_x, y) => smoothStep(topY, hipY, y) * 0.7);

    const hem = new THREE.CylinderGeometry(0.196, 0.212, 0.05, 20, 1, true);
    hem.translate(0, hipY + 0.012, 0);
    addSwingAttributes(hem, () => 1);

    const sleeveConfig = style.sleeves === 'wide'
      ? { top: 0.072, bottom: 0.14, length: 0.24 }
      : style.sleeves === 'long'
        ? { top: 0.072, bottom: 0.15, length: 0.34 }
        : style.sleeves === 'tight'
          ? { top: 0.055, bottom: 0.055, length: 0.28 }
          : { top: 0.065, bottom: 0.085, length: 0.27 };
    const sleeveLeft = new THREE.CylinderGeometry(sleeveConfig.top, sleeveConfig.bottom, sleeveConfig.length, 12, 2, true);
    addSwingAttributes(sleeveLeft, (_x, y) => smoothStep(sleeveConfig.length / 2, -sleeveConfig.length / 2, y) * 0.85, -1);
    const sleeveRight = new THREE.CylinderGeometry(sleeveConfig.top, sleeveConfig.bottom, sleeveConfig.length, 12, 2, true);
    addSwingAttributes(sleeveRight, (_x, y) => smoothStep(sleeveConfig.length / 2, -sleeveConfig.length / 2, y) * 0.85, 1);

    // 袖擺以袖口上方為樞紐，寬袖抬起手臂時可獨立延遲垂落。
    const sleeveCuff = new THREE.CylinderGeometry(sleeveConfig.bottom, sleeveConfig.bottom, 0.035, 12, 1, true);
    sleeveCuff.translate(0, -0.018, 0);
    const sleeveCuffRim = new THREE.TorusGeometry(sleeveConfig.bottom * 0.96, 0.012, 5, 16);
    sleeveCuffRim.rotateX(Math.PI / 2);
    sleeveCuffRim.translate(0, -0.034, 0);

    const skirtStyle = style.skirt;
    const skirt = skirtStyle
      ? (() => {
        const length = Math.max(0.12, coatTop - skirtStyle.bottom);
        const geometry = new THREE.CylinderGeometry(0.196, skirtStyle.radius, length, 20, 4, true);
        geometry.translate(0, (coatTop + skirtStyle.bottom) / 2, 0);
        addSwingAttributes(geometry, (_x, y) => smoothStep(coatTop, skirtStyle.bottom, y) * 0.9);
        return geometry;
      })()
      : null;

    const longCoat = style.hem === 'long' && !style.skirt
      ? (() => {
        const length = Math.max(0.14, coatTop - coatBottom);
        const geometry = new THREE.CylinderGeometry(0.196, 0.24, length, 18, 4, true, 0.32, Math.PI * 2 - 0.64);
        geometry.translate(0, (coatTop + coatBottom) / 2, 0);
        addSwingAttributes(geometry, (_x, y) => smoothStep(coatTop, coatBottom, y) * 0.9);
        return geometry;
      })()
      : null;

    const vShape = new THREE.Shape();
    vShape.moveTo(-0.068, 0.08);
    vShape.lineTo(0.068, 0.08);
    vShape.lineTo(0, -0.075);
    vShape.closePath();
    const vNeck = new THREE.ShapeGeometry(vShape);

    return { torso, hem, sleeveLeft, sleeveRight, sleeveCuff, sleeveCuffRim, skirt, longCoat, vNeck, sleeveConfig };
  }, [style, topY, hipY, waistY, coatTop, coatBottom]);

  useEffect(() => () => {
    garments.torso.dispose();
    garments.hem.dispose();
    garments.sleeveLeft.dispose();
    garments.sleeveRight.dispose();
    garments.sleeveCuff.dispose();
    garments.sleeveCuffRim.dispose();
    garments.skirt?.dispose();
    garments.longCoat?.dispose();
    garments.vNeck.dispose();
  }, [garments]);

  const clothTexture = useMemo(
    () => createFabricTexture(style.base, style.accent, style.pattern),
    [style.base, style.accent, style.pattern],
  );
  const skirtTexture = useMemo(
    () => style.skirt ? createFabricTexture(style.skirt.color, style.accent, style.skirt.pattern) : null,
    [style.skirt, style.accent],
  );

  const clothMaterial = useMemo(() => {
    const material = new THREE.MeshStandardMaterial({
      color: clothTexture ? '#ffffff' : style.base,
      map: clothTexture ?? undefined,
      roughness: 0.82,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    if (walkUniforms) applyClothSwing(material, walkUniforms);
    return material;
  }, [clothTexture, style.base, walkUniforms]);
  const plainClothMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: clothTexture ? '#ffffff' : style.base,
    map: clothTexture ?? undefined,
    roughness: 0.82,
    metalness: 0,
    side: THREE.DoubleSide,
  }), [clothTexture, style.base]);
  const skirtMaterial = useMemo(() => {
    if (!style.skirt) return null;
    const material = new THREE.MeshStandardMaterial({
      color: skirtTexture ? '#ffffff' : style.skirt.color,
      map: skirtTexture ?? undefined,
      roughness: 0.84,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    if (walkUniforms) applyClothSwing(material, walkUniforms);
    return material;
  }, [skirtTexture, style.skirt, walkUniforms]);
  const accentMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: style.accent, roughness: 0.78, metalness: 0, side: THREE.DoubleSide }), [style.accent]);
  const innerMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fbf7ee', roughness: 0.82, metalness: 0, side: THREE.DoubleSide }), []);
  const skinMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: skin, roughness: 0.78, metalness: 0, side: THREE.DoubleSide }), [skin]);
  const darkMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: `#${new THREE.Color(style.base).multiplyScalar(0.68).getHexString()}`,
    roughness: 0.85,
    metalness: 0,
    side: THREE.DoubleSide,
  }), [style.base]);
  const beltMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: style.belt, roughness: 0.76, metalness: 0.04, side: THREE.DoubleSide }), [style.belt]);
  const goldMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9b45e', roughness: 0.36, metalness: 0.42, side: THREE.DoubleSide }), []);
  const furMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f8f2e6', roughness: 0.96, metalness: 0, side: THREE.DoubleSide }), []);

  useEffect(() => () => {
    clothTexture?.dispose();
    skirtTexture?.dispose();
    clothMaterial.dispose();
    plainClothMaterial.dispose();
    skirtMaterial?.dispose();
    accentMaterial.dispose();
    innerMaterial.dispose();
    skinMaterial.dispose();
    darkMaterial.dispose();
    beltMaterial.dispose();
    goldMaterial.dispose();
    furMaterial.dispose();
  }, [clothTexture, skirtTexture, clothMaterial, plainClothMaterial, skirtMaterial, accentMaterial, innerMaterial, skinMaterial, darkMaterial, beltMaterial, goldMaterial, furMaterial]);

  const wideSleeve = style.sleeves === 'wide' || style.sleeves === 'long';
  const { sleeveConfig } = garments;
  const armJoints = useMemo(() => joints.filter((joint) => joint.kind === 'arm'), [joints]);
  const legJoints = useMemo(() => joints.filter((joint) => joint.kind === 'leg'), [joints]);
  const hemPivotRef = useRef<THREE.Group>(null);

  const sleeves = useMemo(() => ([-1, 1] as const).map((side) => {
    const root = new THREE.Group();
    root.name = `sleeve_${side < 0 ? 'right' : 'left'}`;
    const align = new THREE.Group();
    root.add(align);
    const mesh = new THREE.Mesh(side < 0 ? garments.sleeveLeft : garments.sleeveRight, clothMaterial);
    mesh.position.y = -sleeveConfig.length / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    align.add(mesh);
    // 袖擺樞紐落在袖口上緣；寬袖才由 useFrame 延遲垂落，其餘款式維持固定。
    const hem = new THREE.Group();
    hem.position.y = -sleeveConfig.length + 0.03;
    hem.add(new THREE.Mesh(garments.sleeveCuff, accentMaterial));
    hem.add(new THREE.Mesh(garments.sleeveCuffRim, accentMaterial));
    align.add(hem);
    return { side, root, align, mesh, hem, lag: wideSleeve };
  }), [garments, clothMaterial, accentMaterial, wideSleeve, sleeveConfig.length]);

  // 袖子以肩膀為樞紐直接掛進上臂關節，手臂抬起時整片袖子跟著旋轉。
  useLayoutEffect(() => {
    const attached: Array<{ parent: THREE.Group; root: THREE.Group }> = [];
    for (const sleeve of sleeves) {
      const joint = armJoints.find((candidate) => candidate.side === sleeve.side);
      if (!joint) continue;
      sleeve.align.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), joint.direction);
      joint.group.add(sleeve.root);
      attached.push({ parent: joint.group, root: sleeve.root });
    }
    return () => {
      for (const { parent, root } of attached) parent.remove(root);
    };
  }, [sleeves, armJoints]);

  useFrame((_state, delta) => {
    const settle = 1 - Math.exp(-delta * 10);
    const sleeveClearance = pose === 'cheer' ? 0.86 : 1;
    for (const sleeve of sleeves) {
      sleeve.mesh.scale.x = THREE.MathUtils.lerp(sleeve.mesh.scale.x, sleeveClearance, settle);
      sleeve.mesh.scale.z = THREE.MathUtils.lerp(sleeve.mesh.scale.z, sleeveClearance, settle);
    }
    for (const sleeve of sleeves) {
      if (!sleeve.lag) continue;
      const joint = armJoints.find((candidate) => candidate.side === sleeve.side);
      if (!joint) continue;
      const targetX = -joint.group.rotation.x * 0.45;
      const targetZ = -joint.group.rotation.z * 0.35;
      sleeve.hem.rotation.x = THREE.MathUtils.lerp(sleeve.hem.rotation.x, targetX, settle);
      sleeve.hem.rotation.z = THREE.MathUtils.lerp(sleeve.hem.rotation.z, targetZ, settle);
    }

    const pivot = hemPivotRef.current;
    if (!pivot) return;
    let leftThigh = 0;
    let rightThigh = 0;
    for (const joint of legJoints) {
      if (joint.side > 0) leftThigh = joint.group.rotation.x;
      else rightThigh = joint.group.rotation.x;
    }
    // 大腿向前抬起（負角度）時，裙擺／衣擺前緣同步掀開，避免穿模。
    const lift = Math.min(0, Math.min(leftThigh, rightThigh));
    pivot.rotation.x = THREE.MathUtils.lerp(pivot.rotation.x, lift * 0.65, settle);
  });

  return <group>
    <mesh geometry={garments.torso} material={clothMaterial} scale={[1, 1, 0.78]} castShadow receiveShadow />
    {[-1, 1].map((side) => <mesh key={`shoulder-${side}`} position={[side * 0.14, shoulderY - 0.005, 0]} scale={[0.078, 0.055, 0.09]} material={plainClothMaterial} castShadow>
      <sphereGeometry args={[1, 14, 10]} />
    </mesh>)}

    {/* 立體衣領／圍巾／連帽：遮蓋細脖子與大頭之間的接縫。 */}
    <mesh position={[0, headStartY - 0.005, 0]} scale={[1, 1, 0.9]} material={skinMaterial} castShadow>
      <cylinderGeometry args={[0.086, 0.098, 0.095, 16, 1, false]} />
    </mesh>
    {style.collar === 'kimono' && <group>
      <mesh position={[0, 0.705, 0.151]} material={innerMaterial}>
        <primitive object={garments.vNeck} attach="geometry" />
      </mesh>
      {[-1, 1].map((side) => <group key={`lapel-${side}`}>
        <mesh position={[side * 0.046, 0.705, 0.158]} rotation={[0, 0, side * 0.38]} material={accentMaterial} castShadow>
          <boxGeometry args={[0.04, 0.215, 0.022]} />
        </mesh>
        <mesh position={[side * 0.064, 0.705, 0.166]} rotation={[0, 0, side * 0.38]} material={goldMaterial}>
          <boxGeometry args={[0.008, 0.2, 0.01]} />
        </mesh>
      </group>)}
    </group>}
    {style.collar === 'stand' && <group>
      <mesh position={[0, headStartY - 0.002, 0]} scale={[1, 1, 0.9]} material={accentMaterial} castShadow>
        <cylinderGeometry args={[0.104, 0.112, 0.072, 18, 1, true]} />
      </mesh>
      <mesh position={[0, headStartY + 0.034, 0]} scale={[1, 1, 0.9]} material={accentMaterial}>
        <cylinderGeometry args={[0.108, 0.108, 0.012, 18, 1, true]} />
      </mesh>
    </group>}
    {style.collar === 'hood' && <group>
      <mesh position={[0, 0.785, -0.105]} scale={[1.1, 0.9, 0.9]} material={plainClothMaterial} castShadow>
        <sphereGeometry args={[0.15, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      </mesh>
      <mesh position={[0, 0.802, 0.002]} rotation={[Math.PI / 2, 0, 0]} material={accentMaterial}>
        <torusGeometry args={[0.106, 0.026, 6, 18]} />
      </mesh>
      {[-1, 1].map((side) => <group key={`draw-${side}`} position={[side * 0.035, 0.71, 0.16]}>
        <mesh material={accentMaterial}><cylinderGeometry args={[0.006, 0.006, 0.095, 6]} /></mesh>
        <mesh position={[0, -0.052, 0]} material={goldMaterial}><sphereGeometry args={[0.01, 8, 6]} /></mesh>
      </group>)}
    </group>}
    {style.collar === 'cape' && <group>
      <mesh position={[0, 0.69, 0]} scale={[1, 1, 0.8]} material={accentMaterial} castShadow>
        <cylinderGeometry args={[0.11, 0.245, 0.23, 18, 3, true, 0.38, Math.PI * 2 - 0.76]} />
      </mesh>
      <mesh position={[0, 0.802, 0]} rotation={[Math.PI / 2, 0, 0]} material={accentMaterial}>
        <torusGeometry args={[0.108, 0.024, 6, 18]} />
      </mesh>
    </group>}
    {style.collar === 'fur' && <mesh position={[0, 0.802, 0]} rotation={[Math.PI / 2, 0, 0]} material={furMaterial} castShadow>
      <torusGeometry args={[0.115, 0.036, 8, 20]} />
    </mesh>}
    {style.collar === 'round' && <mesh position={[0, 0.802, 0]} rotation={[Math.PI / 2, 0, 0]} material={accentMaterial}>
      <torusGeometry args={[0.1, 0.02, 6, 18]} />
    </mesh>}
    {style.fur && <mesh position={[0, 0.805, 0]} rotation={[Math.PI / 2, 0, 0]} material={furMaterial} castShadow>
      <torusGeometry args={[0.118, 0.035, 8, 20]} />
    </mesh>}

    {/* 略微寬鬆的立體外衣：寬袖口、下擺層次與腰帶。 */}
    {style.beltStyle !== 'none' && <group>
      <mesh position={[0, waistY, 0]} scale={[1, 1, 0.78]} material={beltMaterial} castShadow>
        <cylinderGeometry args={[0.198, 0.198, 0.06, 20, 1, true]} />
      </mesh>
      <mesh position={[0, waistY + 0.033, 0]} scale={[1, 1, 0.78]} material={accentMaterial}>
        <cylinderGeometry args={[0.2, 0.2, 0.009, 20, 1, true]} />
      </mesh>
      <mesh position={[0, waistY - 0.033, 0]} scale={[1, 1, 0.78]} material={accentMaterial}>
        <cylinderGeometry args={[0.2, 0.2, 0.009, 20, 1, true]} />
      </mesh>
    </group>}
    {style.beltStyle === 'obi' && <group position={[0, waistY, -0.16]}>
      <mesh material={goldMaterial} castShadow><boxGeometry args={[0.062, 0.072, 0.052]} /></mesh>
      {[-1, 1].map((side) => <mesh key={`obi-loop-${side}`} position={[side * 0.073, 0, 0]} rotation={[0, 0, side * 0.5]} material={goldMaterial} castShadow>
        <boxGeometry args={[0.12, 0.082, 0.036]} />
      </mesh>)}
    </group>}
    {style.bow && <group position={[0, waistY, -0.17]}>
      {[-1, 1].map((side) => <group key={`bow-loop-${side}`}>
        <mesh position={[side * 0.07, 0.01, 0]} rotation={[0, 0, side * 0.5]} material={accentMaterial} castShadow>
          <boxGeometry args={[0.13, 0.09, 0.04]} />
        </mesh>
        <mesh position={[side * 0.045, -0.1, 0]} rotation={[0, 0, side * 0.16]} material={accentMaterial} castShadow>
          <boxGeometry args={[0.038, 0.18, 0.028]} />
        </mesh>
      </group>)}
      <mesh material={goldMaterial}><boxGeometry args={[0.05, 0.06, 0.05]} /></mesh>
    </group>}

    {/* 下擺樞紐：裙擺、長版衣擺與腰際下擺一起隨大腿前抬掀開。 */}
    <group ref={hemPivotRef} position={[0, hipY, 0]}>
      <group position={[0, -hipY, 0]}>
        <mesh geometry={garments.hem} material={darkMaterial} scale={[1, 1, 0.78]} castShadow />
        {style.skirt && skirtMaterial && garments.skirt && <group>
          <mesh geometry={garments.skirt} material={skirtMaterial} scale={[1, 1, 0.82]} castShadow receiveShadow />
          <mesh position={[0, style.skirt.bottom, 0]} scale={[1, 1, 0.82]} material={accentMaterial}>
            <cylinderGeometry args={[style.skirt.radius, style.skirt.radius + 0.006, 0.026, 20, 1, true]} />
          </mesh>
        </group>}
        {garments.longCoat && <group>
          <mesh geometry={garments.longCoat} material={clothMaterial} scale={[1, 1, 0.8]} castShadow receiveShadow />
          <mesh position={[0, coatBottom, 0]} scale={[1, 1, 0.8]} material={accentMaterial}>
            <cylinderGeometry args={[0.24, 0.245, 0.022, 18, 1, true, 0.32, Math.PI * 2 - 0.64]} />
          </mesh>
        </group>}
      </group>
    </group>
    {style.cloak && <group>
      <mesh position={[0, 0.62, 0]} scale={[1, 1, 0.86]} material={plainClothMaterial} castShadow receiveShadow>
        <coneGeometry args={[0.3, 0.38, 18, 4, true]} />
      </mesh>
      <mesh position={[0, 0.44, 0]} scale={[1, 1, 0.86]} material={accentMaterial}>
        <cylinderGeometry args={[0.292, 0.3, 0.022, 18, 1, true]} />
      </mesh>
    </group>}
    {style.cape && !style.cloak && <mesh position={[0, 0.69, 0]} scale={[1, 1, 0.8]} material={accentMaterial} castShadow>
      <cylinderGeometry args={[0.11, 0.245, 0.23, 18, 3, true, 0.38, Math.PI * 2 - 0.76]} />
    </mesh>}

    {style.pocket && <group>
      <mesh position={[0, 0.62, 0.152]} material={darkMaterial} castShadow>
        <boxGeometry args={[0.15, 0.075, 0.026]} />
      </mesh>
      <mesh position={[0, 0.653, 0.166]} material={accentMaterial}>
        <boxGeometry args={[0.132, 0.008, 0.01]} />
      </mesh>
    </group>}
    {style.crest && <mesh position={[0, 0.705, -0.154]} rotation={[0, Math.PI, 0]} material={accentMaterial}>
      <circleGeometry args={[0.055, 18]} />
    </mesh>}
    {style.fan && <group position={[0, 0.62, -0.185]} rotation={[0, Math.PI, 0]}>
      <mesh material={accentMaterial} castShadow>
        <circleGeometry args={[0.11, 18, 0, Math.PI]} />
      </mesh>
      {[-0.62, -0.31, 0, 0.31, 0.62].map((angle) => <group key={`fan-rib-${angle}`} rotation={[0, 0, angle]}>
        <mesh position={[0, 0.055, 0.002]} material={goldMaterial}>
          <boxGeometry args={[0.004, 0.108, 0.004]} />
        </mesh>
      </group>)}
      <mesh position={[0, -0.12, 0]} material={goldMaterial}>
        <boxGeometry args={[0.015, 0.13, 0.012]} />
      </mesh>
    </group>}
    {style.sword && <group position={[0.1, 0.63, -0.16]} rotation={[0, 0, 0.55]}>
      <mesh material={darkMaterial} castShadow><boxGeometry args={[0.032, 0.4, 0.022]} /></mesh>
      <mesh position={[0, 0.26, 0]} material={goldMaterial}><boxGeometry args={[0.034, 0.11, 0.026]} /></mesh>
      <mesh position={[0, 0.2, 0]} material={goldMaterial}><cylinderGeometry args={[0.05, 0.05, 0.012, 12]} /></mesh>
    </group>}
    {style.sword && [-1, 1].map((side) => [0.1, 0.18, 0.26].map((y) => <mesh key={`wrap-${side}-${y}`} position={[side * 0.07, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={accentMaterial}>
      <torusGeometry args={[0.066, 0.012, 5, 12]} />
    </mesh>))}
    {style.strap && <group>
      <mesh position={[0.07, 0.68, 0.158]} rotation={[0, 0, -0.5]} material={goldMaterial}>
        <boxGeometry args={[0.03, 0.3, 0.016]} />
      </mesh>
      <mesh position={[-0.15, 0.58, -0.12]} rotation={[0, 0.2, 0.1]} material={goldMaterial} castShadow>
        <boxGeometry args={[0.1, 0.13, 0.04]} />
      </mesh>
      <mesh position={[-0.15, 0.58, -0.097]} material={innerMaterial}>
        <boxGeometry args={[0.082, 0.108, 0.01]} />
      </mesh>
    </group>}
  </group>;
}

