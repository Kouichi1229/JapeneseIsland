'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CharacterHairstyle, CharacterOutfit } from '../../types';

const SKIN = '#f2c39f';
const SKIN_SHADE = '#dda27c';
const SKIN_DEEP = '#c78a66';
const HEAD_RADIUS = 0.42;
const HAIR_RADIUS_SCALE = 1.026;
// 素體頭部是圓角方塊，不是正球體；髮罩需貼合這個方塊的外緣才不會陷進額頭與臉頰。
const HEAD_HALF_X = 0.426;
const HEAD_HALF_Y = 0.382;
const HEAD_HALF_Z = 0.4;
const CHIBI_HEIGHT = 1.45;

export type WalkUniforms = {
  uTime: { value: number };
  uMove: { value: number };
};

function smoothStep(edge0: number, edge1: number, value: number) {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * 512×512 動森風臉部貼圖：皮膚底色、柔和陰影與五官整合在同一張貼圖，
 * 貼在素體正面的平面上，邊緣以徑向漸層淡出，避免出現貼片接縫。
 */
function createFaceTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const skin = ctx.createRadialGradient(256, 268, 40, 256, 268, 246);
  skin.addColorStop(0, 'rgba(242,195,159,1)');
  skin.addColorStop(0.62, 'rgba(242,195,159,1)');
  skin.addColorStop(0.82, 'rgba(242,195,159,0.82)');
  skin.addColorStop(0.94, 'rgba(242,195,159,0.32)');
  skin.addColorStop(1, 'rgba(242,195,159,0)');
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 512, 512);

  ctx.globalCompositeOperation = 'source-atop';
  const forehead = ctx.createLinearGradient(0, 60, 0, 210);
  forehead.addColorStop(0, 'rgba(150,92,62,0.2)');
  forehead.addColorStop(1, 'rgba(150,92,62,0)');
  ctx.fillStyle = forehead;
  ctx.fillRect(0, 0, 512, 230);

  const jaw = ctx.createLinearGradient(0, 330, 0, 500);
  jaw.addColorStop(0, 'rgba(170,100,68,0)');
  jaw.addColorStop(1, 'rgba(150,88,60,0.22)');
  ctx.fillStyle = jaw;
  ctx.fillRect(0, 320, 512, 192);

  const cheekLeft = ctx.createRadialGradient(140, 330, 8, 140, 330, 100);
  cheekLeft.addColorStop(0, 'rgba(255,190,170,0.22)');
  cheekLeft.addColorStop(1, 'rgba(255,190,170,0)');
  ctx.fillStyle = cheekLeft;
  ctx.fillRect(40, 230, 200, 200);

  const cheekRight = ctx.createRadialGradient(372, 330, 8, 372, 330, 100);
  cheekRight.addColorStop(0, 'rgba(255,190,170,0.22)');
  cheekRight.addColorStop(1, 'rgba(255,190,170,0)');
  ctx.fillStyle = cheekRight;
  ctx.fillRect(272, 230, 200, 200);

  const centerLight = ctx.createRadialGradient(256, 250, 10, 256, 250, 150);
  centerLight.addColorStop(0, 'rgba(255,240,220,0.16)');
  centerLight.addColorStop(1, 'rgba(255,240,220,0)');
  ctx.fillStyle = centerLight;
  ctx.fillRect(100, 100, 312, 312);
  ctx.globalCompositeOperation = 'source-over';

  const eyeCenters = [170, 342];
  const eyeY = 270;
  const eyebrowY = 185;

  eyeCenters.forEach((cx) => {
    ctx.beginPath();
    ctx.strokeStyle = '#241411';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.arc(cx, eyeY + 2, 47, Math.PI * 1.03, Math.PI * 1.97);
    ctx.stroke();

    const eyeGradient = ctx.createLinearGradient(0, eyeY - 54, 0, eyeY + 58);
    eyeGradient.addColorStop(0, '#3a231b');
    eyeGradient.addColorStop(0.55, '#241512');
    eyeGradient.addColorStop(1, '#120b0a');
    ctx.beginPath();
    ctx.ellipse(cx, eyeY, 38, 54, 0, 0, Math.PI * 2);
    ctx.fillStyle = eyeGradient;
    ctx.fill();

    const shine = ctx.createRadialGradient(cx - 13, eyeY - 18, 1, cx - 13, eyeY - 18, 17);
    shine.addColorStop(0, 'rgba(255,255,255,0.98)');
    shine.addColorStop(0.55, 'rgba(255,255,255,0.9)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(cx - 13, eyeY - 18, 17, 0, Math.PI * 2);
    ctx.fillStyle = shine;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + 11, eyeY + 20, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.arc(cx, eyeY + 6, 27, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#4a2c1e';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.moveTo(cx - 33, eyebrowY + 7);
    ctx.quadraticCurveTo(cx - 6, eyebrowY - 12, cx + 27, eyebrowY + 2);
    ctx.stroke();

    const blushX = cx + (cx < 256 ? -34 : 34);
    const blush = ctx.createRadialGradient(blushX, 325, 3, blushX, 325, 62);
    blush.addColorStop(0, 'rgba(255,150,142,0.56)');
    blush.addColorStop(0.55, 'rgba(255,164,146,0.3)');
    blush.addColorStop(1, 'rgba(255,180,150,0)');
    ctx.beginPath();
    ctx.arc(blushX, 325, 62, 0, Math.PI * 2);
    ctx.fillStyle = blush;
    ctx.fill();
  });

  const noseShadow = ctx.createRadialGradient(256, 338, 2, 256, 338, 18);
  noseShadow.addColorStop(0, 'rgba(165,99,69,0.24)');
  noseShadow.addColorStop(1, 'rgba(165,99,69,0)');
  ctx.beginPath();
  ctx.ellipse(256, 338, 19, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = noseShadow;
  ctx.fill();

  ctx.beginPath();
  ctx.strokeStyle = '#a94f52';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.moveTo(232, 382);
  ctx.quadraticCurveTo(256, 406, 280, 382);
  ctx.stroke();
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255,184,178,0.55)';
  ctx.lineWidth = 3;
  ctx.moveTo(242, 398);
  ctx.quadraticCurveTo(256, 406, 270, 398);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// 五官座標以頭部中心 [0, 0, 0]、半徑 0.42、正面 +Z 為基準。
export function CharacterFace() {
  const faceTexture = useMemo(() => createFaceTexture(), []);
  const faceGeometry = useMemo(() => new THREE.PlaneGeometry(0.76, 0.72), []);
  useEffect(() => () => faceTexture?.dispose(), [faceTexture]);
  useEffect(() => () => faceGeometry.dispose(), [faceGeometry]);

  return <group>
    {faceTexture && <mesh geometry={faceGeometry} position={[0, -0.02, 0.398]} renderOrder={2} castShadow={false} receiveShadow={false}>
      <meshStandardMaterial
        map={faceTexture}
        transparent
        depthWrite={false}
        roughness={0.78}
        metalness={0}
        polygonOffset
        polygonOffsetFactor={-2}
        polygonOffsetUnits={-2}
      />
    </mesh>}
    {/* 保留小巧立體的圓球鼻子。 */}
    <mesh position={[0, -0.138, 0.425]} scale={[1, 0.82, 0.92]}>
      <sphereGeometry args={[0.021, 16, 12]} />
      <meshStandardMaterial color={SKIN_SHADE} roughness={0.78} />
    </mesh>
    <mesh position={[0, -0.134, 0.435]} scale={[1, 0.6, 0.7]}>
      <sphereGeometry args={[0.012, 12, 8]} />
      <meshStandardMaterial color={SKIN_DEEP} roughness={0.8} transparent opacity={0.55} />
    </mesh>
    {/* 露耳式髮型的主角：耳朵維持在髮罩之外，內耳加上柔和陰影。 */}
    {[-1, 1].map((side) => (
      <group key={`ear-${side}`} position={[side * 0.405, -0.03, -0.005]}>
        <mesh scale={[0.7, 1.12, 0.55]}>
          <sphereGeometry args={[0.085, 18, 14]} />
          <meshStandardMaterial color={SKIN} roughness={0.78} />
        </mesh>
        <mesh position={[side * 0.012, 0, 0.018]} scale={[0.42, 0.68, 0.3]}>
          <sphereGeometry args={[0.085, 14, 10]} />
          <meshStandardMaterial color={SKIN_SHADE} roughness={0.82} />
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

const HAIR_PROFILES: Record<CharacterHairstyle, HairCapProfile> = {
  short: { front: 1.02, side: 1.38, back: 1.90, radiusScale: HAIR_RADIUS_SCALE },
  bob: { front: 1.02, side: 1.42, back: 2.10, radiusScale: HAIR_RADIUS_SCALE + 0.004 },
  ponytail: { front: 1.02, side: 1.36, back: 1.80, radiusScale: HAIR_RADIUS_SCALE },
  'double-bun': { front: 1.02, side: 1.36, back: 1.80, radiusScale: HAIR_RADIUS_SCALE },
  'center-part': { front: 0.98, side: 1.38, back: 1.98, radiusScale: HAIR_RADIUS_SCALE + 0.002 },
  'wolf-layer': { front: 1.02, side: 1.42, back: 2.02, radiusScale: HAIR_RADIUS_SCALE + 0.002 },
};

function hairThetaMax(profile: HairCapProfile, phi: number) {
  const a = Math.abs(phi);
  if (a <= 0.85) return profile.front;
  if (a <= 1.45) return THREE.MathUtils.lerp(profile.front, profile.side, smoothStep(0.85, 1.45, a));
  if (a <= 2.15) return THREE.MathUtils.lerp(profile.side, profile.back, smoothStep(1.45, 2.15, a));
  return profile.back;
}

/**
 * 以貼合頭骨的球面網格建立髮罩，半徑僅頭圍的 1.02~1.03 倍。
 * 左右耳位置會把半徑向內收窄，形成繞過耳後的凹槽，確保耳朵完整露出。
 */
function buildHairCapGeometry(profile: HairCapProfile) {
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
      r *= 1 - 0.22 * dimple;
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

/**
 * 前額髮片：以貼合球面的曲面帶做出連續、厚實的瀏海底層，
 * 讓短髮的空氣感碎瀏海有依附，也讓妹妹頭的齊瀏海不再是一顆顆分開的膠囊。
 */
function buildHairBandGeometry(width: number, topY: number, bottomY: number, radiusScale = 1.02) {
  const segments = 28;
  const rows = 3;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const x = -width + (i / segments) * width * 2;
    for (let j = 0; j <= rows; j += 1) {
      const y = bottomY + (j / rows) * (topY - bottomY);
      // 額頭是平坦的方塊面，瀏海帶貼在這個平面上，才不會陷進頭裡。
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

function HairPanel({
  x,
  topY,
  length,
  width,
  depth,
  material,
  rotation,
  zOffset = 0,
}: {
  x: number;
  topY: number;
  length: number;
  width: number;
  depth: number;
  material: THREE.Material;
  rotation?: [number, number, number];
  zOffset?: number;
}) {
  const centerY = topY - length / 2;
  const surfaceRadius = HEAD_RADIUS * 1.018;
  const surfaceZ = Math.sqrt(Math.max(0.0001, surfaceRadius * surfaceRadius - x * x - centerY * centerY));
  return <mesh
    position={[x, centerY, surfaceZ + zOffset]}
    rotation={rotation ?? [0.06, -x * 0.8, 0]}
    scale={[width, 1, depth]}
    material={material}
    castShadow
  >
    <cylinderGeometry args={[0.9, 1, length, 12, 1, false]} />
  </mesh>;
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

function HairLock({
  x,
  topY,
  length,
  radius,
  material,
  rotation,
  zOffset = 0,
  scaleX = 1,
  scaleZ = 0.62,
  front = false,
  back = false,
}: {
  x: number;
  topY: number;
  length: number;
  radius: number;
  material: THREE.Material;
  rotation?: [number, number, number];
  zOffset?: number;
  scaleX?: number;
  scaleZ?: number;
  front?: boolean;
  back?: boolean;
}) {
  const centerY = topY - length / 2;
  const surfaceRadius = HEAD_RADIUS * 1.018;
  const surfaceZ = back
    ? -(HEAD_HALF_Z + 0.014)
    : front
      ? HEAD_HALF_Z + 0.014
      : Math.sqrt(Math.max(0.0001, surfaceRadius * surfaceRadius - x * x - centerY * centerY));
  return <mesh
    position={[x, centerY, surfaceZ + zOffset]}
    rotation={rotation ?? [0.08, -x * 0.9, 0]}
    scale={[scaleX, 1, scaleZ]}
    material={material}
    castShadow
  >
    <capsuleGeometry args={[radius, Math.max(0.01, length - radius * 2), 4, 10]} />
  </mesh>;
}

export function CharacterHair({ style, color }: { style: CharacterHairstyle; color: string }) {
  const darkColor = useMemo(() => `#${new THREE.Color(color).multiplyScalar(0.62).getHexString()}`, [color]);
  const lightColor = useMemo(
    () => `#${new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.18).getHexString()}`,
    [color],
  );
  const baseMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.76, metalness: 0.02, side: THREE.DoubleSide }),
    [color],
  );
  const darkMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: darkColor, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }),
    [darkColor],
  );
  const lightMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: lightColor, roughness: 0.7, metalness: 0.03, side: THREE.DoubleSide }),
    [lightColor],
  );
  useEffect(() => () => {
    baseMaterial.dispose();
    darkMaterial.dispose();
    lightMaterial.dispose();
  }, [baseMaterial, darkMaterial, lightMaterial]);

  const profile = HAIR_PROFILES[style];
  const capGeometry = useMemo(() => buildHairCapGeometry(profile), [profile]);
  const bobBandGeometry = useMemo(() => buildHairBandGeometry(0.335, 0.268, 0.105, 1.026), []);
  const bobEdgeGeometry = useMemo(() => buildHairBandGeometry(0.335, 0.125, 0.102, 1.03), []);
  const bobHighlightGeometry = useMemo(() => buildHairBandGeometry(0.3, 0.266, 0.235, 1.031), []);
  const wolfBandGeometry = useMemo(() => buildHairBandGeometry(0.31, 0.268, 0.17, 1.022), []);
  useEffect(() => () => {
    capGeometry.dispose();
    bobBandGeometry.dispose();
    bobEdgeGeometry.dispose();
    bobHighlightGeometry.dispose();
    wolfBandGeometry.dispose();
  }, [capGeometry, bobBandGeometry, bobEdgeGeometry, bobHighlightGeometry, wolfBandGeometry]);

  const shortBangs = [
    { x: -0.3, length: 0.18, width: 0.055, tilt: -0.22 },
    { x: -0.19, length: 0.13, width: 0.06, tilt: -0.12 },
    { x: -0.07, length: 0.16, width: 0.062, tilt: -0.02 },
    { x: 0.05, length: 0.11, width: 0.058, tilt: 0.08 },
    { x: 0.17, length: 0.15, width: 0.06, tilt: 0.16 },
    { x: 0.28, length: 0.1, width: 0.05, tilt: 0.22 },
  ];
  const bobBangs = Array.from({ length: 9 }, (_, index) => -0.32 + index * 0.08);
  const wolfBangs = [
    { x: -0.27, length: 0.20, radius: 0.048 },
    { x: -0.17, length: 0.16, radius: 0.044 },
    { x: -0.06, length: 0.22, radius: 0.05 },
    { x: 0.06, length: 0.17, radius: 0.045 },
    { x: 0.16, length: 0.21, radius: 0.048 },
    { x: 0.27, length: 0.18, radius: 0.044 },
  ];

  return <group>
    <mesh geometry={capGeometry} material={baseMaterial} castShadow receiveShadow />
    {style === 'short' && <group>
      {shortBangs.map((bang, index) => <HairStrand
        key={`short-bang-${index}`}
        x={bang.x}
        topY={0.258 - (index % 3) * 0.004}
        length={bang.length}
        width={bang.width}
        depth={0.02}
        material={index === 2 ? darkMaterial : index === 4 ? lightMaterial : baseMaterial}
        rotation={[0.12, -bang.x * 1.1, bang.tilt]}
        zOffset={0.004}
        taper={0.45}
      />)}
      {[-0.25, -0.12, 0.01, 0.14, 0.25].map((x, index) => <HairStrand
        key={`short-under-${index}`}
        x={x}
        topY={0.252}
        length={0.08}
        width={0.05}
        depth={0.012}
        material={darkMaterial}
        rotation={[0.1, -x * 1.0, x * 1.4]}
        zOffset={-0.004}
        taper={0.6}
      />)}
      {[-1, 1].map((side) => <HairLock
        key={`short-side-${side}`}
        x={side * 0.312}
        topY={0.1}
        length={0.095}
        radius={0.024}
        material={darkMaterial}
        rotation={[0.08, 0, side * 0.12]}
        scaleZ={0.55}
      />)}
    </group>}
    {style === 'bob' && <group>
      <mesh geometry={bobBandGeometry} material={baseMaterial} castShadow />
      <mesh geometry={bobHighlightGeometry} material={lightMaterial} />
      <mesh geometry={bobEdgeGeometry} material={darkMaterial} />
      {[-0.24, -0.12, 0, 0.12, 0.24].map((x, index) => <HairLock
        key={`bob-groove-${index}`}
        x={x}
        topY={0.25}
        length={0.145}
        radius={0.018}
        material={darkMaterial}
        zOffset={0.02}
        rotation={[0.1, -x * 0.8, x * 0.28]}
        scaleX={1.15}
        scaleZ={0.42}
        front
      />)}
      {[-0.2, -0.06, 0.08, 0.22].map((x, index) => <HairLock
        key={`bob-strand-${index}`}
        x={x}
        topY={0.255}
        length={0.15}
        radius={0.026}
        material={lightMaterial}
        zOffset={0.032}
        rotation={[0.1, -x * 0.8, x * 0.3]}
        scaleX={1.2}
        scaleZ={0.42}
        front
      />)}
      {[-1, 1].map((side) => <group key={`bob-side-${side}`}>
        <HairPanel
          x={side * 0.335}
          topY={0.245}
          length={0.5}
          width={0.048}
          depth={0.026}
          material={baseMaterial}
          zOffset={-0.01}
          rotation={[0.04, side * 0.08, side * 0.06]}
        />
        <HairPanel
          x={side * 0.305}
          topY={0.22}
          length={0.42}
          width={0.032}
          depth={0.018}
          material={darkMaterial}
          zOffset={-0.022}
          rotation={[0.04, side * 0.08, side * 0.05]}
        />
        <HairPanel
          x={side * 0.348}
          topY={0.235}
          length={0.4}
          width={0.012}
          depth={0.008}
          material={lightMaterial}
          zOffset={0.004}
          rotation={[0.04, side * 0.08, side * 0.06]}
        />
        <mesh position={[side * 0.255, -0.1, -0.23]} scale={[0.13, 0.22, 0.12]} material={baseMaterial} castShadow>
          <sphereGeometry args={[1, 18, 14]} />
        </mesh>
      </group>)}
    </group>}
    {style === 'ponytail' && <group>
      {shortBangs.map((bang, index) => <HairStrand
        key={`pony-bang-${index}`}
        x={bang.x}
        topY={0.258 - (index % 3) * 0.005}
        length={bang.length}
        width={bang.width * 0.95}
        depth={0.013}
        material={baseMaterial}
        rotation={[0.1, -bang.x * 0.9, bang.tilt * 0.7]}
        zOffset={0.002}
        taper={0.32}
      />)}
      <group position={[0, 0.3, -0.34]} rotation={[0.7, 0, 0]}>
        <mesh position={[0, -0.02, 0]} material={baseMaterial} castShadow>
          <sphereGeometry args={[0.095, 16, 12]} />
        </mesh>
        <mesh position={[0, -0.32, 0]} material={baseMaterial} castShadow>
          <capsuleGeometry args={[0.075, 0.46, 5, 12]} />
        </mesh>
        {[-1, 1].map((side) => <mesh key={`tail-${side}`} position={[side * 0.065, -0.28, 0.02]} rotation={[0.08, 0, side * 0.16]} material={darkMaterial} castShadow>
          <capsuleGeometry args={[0.04, 0.38, 4, 10]} />
        </mesh>)}
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={lightMaterial}>
          <torusGeometry args={[0.082, 0.022, 6, 16]} />
        </mesh>
      </group>
      {[-1, 1].map((side) => <HairLock
        key={`pony-side-${side}`}
        x={side * 0.312}
        topY={0.13}
        length={0.15}
        radius={0.025}
        material={baseMaterial}
        rotation={[0.08, 0, side * 0.16]}
        scaleZ={0.55}
      />)}
    </group>}
    {style === 'double-bun' && <group>
      {shortBangs.map((bang, index) => <HairStrand
        key={`bun-bang-${index}`}
        x={bang.x}
        topY={0.258 - (index % 3) * 0.005}
        length={bang.length}
        width={bang.width * 0.95}
        depth={0.013}
        material={baseMaterial}
        rotation={[0.1, -bang.x * 0.9, bang.tilt * 0.7]}
        zOffset={0.002}
        taper={0.32}
      />)}
      {[-1, 1].map((side) => <group key={`bun-${side}`} position={[side * 0.245, 0.44, -0.04]}>
        <mesh material={baseMaterial} castShadow>
          <sphereGeometry args={[0.14, 20, 16]} />
        </mesh>
        <mesh position={[0, -0.09, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={lightMaterial}>
          <torusGeometry args={[0.07, 0.021, 6, 16]} />
        </mesh>
        <mesh position={[0.02, 0.03, 0.07]} material={darkMaterial} scale={[0.8, 0.6, 0.4]}>
          <sphereGeometry args={[0.06, 12, 10]} />
        </mesh>
      </group>)}
      {[-1, 1].map((side) => <HairLock
        key={`bun-side-${side}`}
        x={side * 0.312}
        topY={0.13}
        length={0.16}
        radius={0.026}
        material={baseMaterial}
        rotation={[0.08, 0, side * 0.16]}
        scaleZ={0.55}
      />)}
    </group>}
    {style === 'center-part' && <group>
      <mesh position={[0, 0.31, HEAD_HALF_Z + 0.012]} rotation={[0.08, 0, 0]} material={darkMaterial}>
        <boxGeometry args={[0.018, 0.16, 0.02]} />
      </mesh>
      {[-1, 1].map((side) => <group key={`center-${side}`}>
        <HairStrand
          x={side * 0.06}
          topY={0.3}
          length={0.25}
          width={0.055}
          depth={0.018}
          material={baseMaterial}
          rotation={[0.07, side * 0.1, side * 0.46]}
          zOffset={0.004}
          taper={0.3}
        />
        <HairStrand
          x={side * 0.155}
          topY={0.275}
          length={0.2}
          width={0.048}
          depth={0.016}
          material={baseMaterial}
          rotation={[0.09, side * 0.2, side * 0.72]}
          zOffset={0.002}
          taper={0.3}
        />
        <HairLock
          x={side * 0.312}
          topY={0.16}
          length={0.36}
          radius={0.05}
          material={baseMaterial}
          rotation={[0.04, side * 0.08, side * 0.08]}
          scaleZ={0.6}
        />
      </group>)}
    </group>}
    {style === 'wolf-layer' && <group>
      <mesh geometry={wolfBandGeometry} material={baseMaterial} castShadow />
      {wolfBangs.map((bang, index) => <HairStrand
        key={`wolf-bang-${index}`}
        x={bang.x}
        topY={0.265 - (index % 3) * 0.006}
        length={bang.length}
        width={bang.radius}
        depth={0.018}
        material={index % 2 === 0 ? baseMaterial : darkMaterial}
        rotation={[0.12, -bang.x * 0.9, (index - 2.5) * 0.08]}
        zOffset={0.004}
        taper={0.4}
      />)}
      {[-1, 1].map((side) => <group key={`wolf-side-${side}`}>
        <HairLock
          x={side * 0.35}
          topY={0.17}
          length={0.42}
          radius={0.042}
          material={baseMaterial}
          rotation={[0.04, side * 0.08, side * 0.08]}
          scaleZ={0.6}
        />
        <HairLock
          x={side * 0.3}
          topY={0.12}
          length={0.32}
          radius={0.032}
          material={darkMaterial}
          zOffset={-0.02}
          rotation={[0.04, side * 0.08, side * 0.06]}
          scaleZ={0.55}
        />
      </group>)}
      {[-1, 0, 1].map((side) => <mesh key={`wolf-tail-${side}`} position={[side * 0.18, -0.28, -0.24]} rotation={[0.24, 0, side * 0.38]} scale={[0.075, 0.16, 0.06]} material={baseMaterial} castShadow>
        <coneGeometry args={[1, 1, 6]} />
      </mesh>)}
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
}: {
  outfit: CharacterOutfit;
  /** 保留給舊版布料擺動著色器；不傳入時完全不改頂點，避免動畫拉扯網格。 */
  walkUniforms?: WalkUniforms;
  height: number;
  headStartY: number;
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

    return { torso, hem, sleeveLeft, sleeveRight, skirt, longCoat, vNeck, sleeveConfig };
  }, [style, topY, hipY, waistY, coatTop, coatBottom]);

  useEffect(() => () => {
    garments.torso.dispose();
    garments.hem.dispose();
    garments.sleeveLeft.dispose();
    garments.sleeveRight.dispose();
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
  const skinMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.78, metalness: 0, side: THREE.DoubleSide }), []);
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

  const { sleeveConfig } = garments;
  const sleeveAngle = 0.55;
  const shoulderX = 0.145;

  return <group>
    <mesh geometry={garments.torso} material={clothMaterial} scale={[1, 1, 0.78]} castShadow receiveShadow />
    <mesh geometry={garments.hem} material={darkMaterial} scale={[1, 1, 0.78]} castShadow />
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
    {[-1, 1].map((side) => {
      const length = sleeveConfig.length;
      const centerX = side * (shoulderX + Math.sin(sleeveAngle) * length / 2);
      const centerY = shoulderY - Math.cos(sleeveAngle) * length / 2;
      return <group key={`sleeve-${side}`} position={[centerX, centerY, 0]} rotation={[0, 0, side * sleeveAngle]}>
        <mesh geometry={side < 0 ? garments.sleeveLeft : garments.sleeveRight} material={clothMaterial} castShadow receiveShadow />
        <mesh position={[0, -length / 2 + 0.012, 0]} material={accentMaterial}>
          <cylinderGeometry args={[sleeveConfig.bottom, sleeveConfig.bottom, 0.035, 12, 1, true]} />
        </mesh>
        <mesh position={[0, -length / 2 - 0.004, 0]} rotation={[Math.PI / 2, 0, 0]} material={accentMaterial}>
          <torusGeometry args={[sleeveConfig.bottom * 0.96, 0.012, 5, 16]} />
        </mesh>
      </group>;
    })}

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

