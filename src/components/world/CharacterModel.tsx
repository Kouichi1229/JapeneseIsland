'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type {
  CharacterAppearance,
  CharacterHairColor,
  CharacterHeadwear,
  CharacterOutfit,
  CharacterPet,
  CharacterPose,
} from '../../types';
import { CharacterClothing } from './characterArt';
import { YataiFoodModel, type YataiFoodId } from './CanalYataiArt';
import {
  chibiMouthStyleFor,
  eyeIndexForStyle,
  SKIN_TONE_HEX,
} from '../../data/cosmetics';
import {
  createChibiFaceOverlay,
  createChibiHairGroup,
  createChibiHeadMesh,
  getChibiFaceTexture,
} from '../avatar/ChibiHeadAndHair';

export const HAIR_COLOR_HEX: Record<CharacterHairColor, string> = {
  chestnut: '#6b4226',
  charcoal: '#23212b',
  'milk-tea': '#c9a06a',
  sakura: '#f0a8bd',
};

const EYE = '#2B1E1A';
const BLUSH = '#FF8FA3';
const HEAD_CENTER_Y = 0.99;
const HEAD_RADIUS = 0.42;
const CHIBI_HEAD_URL = '/models/chibi-base.glb';
const CHIBI_HEIGHT = 1.45;
// chibi-base.glb 的頭部約佔整體高度上方 44%，據此從實際包圍盒量測頭部中心與半徑。
const HEAD_REGION_RATIO = 0.44;
// GLB 節點本身已帶 +90° Y 旋轉，再轉 -90° 可讓臉部精準面向相機 +Z。
const CHIBI_YAW = -Math.PI / 2;
const ARM_DOWN_ANGLE = (45 * Math.PI) / 180;
// 肩關節樞紐：以素體高度換算，精準落在手臂頂端的肩膀位置。
const SHOULDER_X_RATIO = 0.115;
const SHOULDER_Y_RATIO = 0.535;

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

type ChibiLimb = {
  group: THREE.Group;
  side: -1 | 1;
  kind: 'arm' | 'leg';
  pivot: THREE.Vector3;
  length: number;
};

type ChibiBodyResult = {
  object: THREE.Object3D;
  headCenter: THREE.Vector3;
  headRadius: number;
  height: number;
  headStartY: number;
  limbs: ChibiLimb[];
  rightArm: ChibiLimb | null;
};

type Bucket = {
  position: number[];
  normal: number[];
  uv: number[];
  color: number[];
};

const EMPTY_BUCKET = (): Bucket => ({ position: [], normal: [], uv: [], color: [] });

/**
 * 將 chibi-base.glb 正規化為 1.45 單位高、腳底對齊 y=0。
 * 依三角形質心把身體拆成軀幹／左右手臂／左右腿的剛性網格，
 * 手臂與腿以肩／髖為樞紐建立 <group>；姿勢只旋轉這些群組，絕不搬動頂點。
 */
function buildChibiBody(scene: THREE.Object3D, appearance: CharacterAppearance): ChibiBodyResult {
  const clone = scene.clone(true);
  clone.rotation.y = CHIBI_YAW;
  clone.updateMatrixWorld(true);

  const initialBox = new THREE.Box3().setFromObject(clone);
  const initialSize = initialBox.getSize(new THREE.Vector3());
  clone.scale.multiplyScalar(CHIBI_HEIGHT / Math.max(initialSize.y, 0.0001));
  clone.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(clone);
  const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
  clone.position.x -= scaledCenter.x;
  clone.position.z -= scaledCenter.z;
  clone.position.y -= scaledBox.min.y;
  clone.updateMatrixWorld(true);

  const normalizedBox = new THREE.Box3().setFromObject(clone);
  const height = Math.max(normalizedBox.getSize(new THREE.Vector3()).y, 0.0001);
  const headStartY = normalizedBox.max.y - height * HEAD_REGION_RATIO;

  // 把 GLB 幾何烘進同一個正規化座標系，後續拆件與姿勢樞紐都使用同一空間。
  const sourceGeometries: THREE.BufferGeometry[] = [];
  const points: THREE.Vector3[] = [];
  clone.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const geometry = child.geometry.clone().applyMatrix4(child.matrixWorld);
    sourceGeometries.push(geometry);
    const position = geometry.getAttribute('position');
    for (let index = 0; index < position.count; index += 1) {
      points.push(new THREE.Vector3().fromBufferAttribute(position, index));
    }
  });

  const headPoints = points.filter((point) => point.y >= headStartY);
  const headBox = new THREE.Box3().setFromPoints(headPoints.length ? headPoints : points);
  const headCenter = headBox.getCenter(new THREE.Vector3());
  const headSize = headBox.getSize(new THREE.Vector3());
  const headRadius = Math.max(headSize.x, headSize.y, headSize.z) / 2;

  const skin = new THREE.Color(SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain);
  const outfitBase = new THREE.Color(OUTFIT_FABRIC[appearance.outfit].base);
  const outfitAccent = new THREE.Color(OUTFIT_FABRIC[appearance.outfit].accent);
  const leg = new THREE.Color(chibiLegColor(appearance.outfit));
  const belt = new THREE.Color(chibiBeltColor(appearance.outfit));
  const shoe = new THREE.Color(appearance.outfit === 'sunset-hoodie' ? '#f4f1e8' : '#6b4a35');
  const bodyMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });

  const armMinY = height * 0.4;
  const armMaxY = height * 0.54;
  const shoulderStart = height * 0.07;
  const armSplitX = height * 0.13;
  const cuffStart = height * 0.23;
  const handStart = height * 0.3;
  const beltStart = height * 0.42;
  const beltEnd = height * 0.46;
  const legStart = height * 0.055;
  const shoulderY = height * 0.47;
  const shoulderX = height * 0.125;
  const hipY = height * 0.42;
  const hipX = height * 0.07;

  const buckets: Record<'body' | 'rightArm' | 'leftArm' | 'rightLeg' | 'leftLeg', Bucket> = {
    body: EMPTY_BUCKET(),
    rightArm: EMPTY_BUCKET(),
    leftArm: EMPTY_BUCKET(),
    rightLeg: EMPTY_BUCKET(),
    leftLeg: EMPTY_BUCKET(),
  };

  const vertex = new THREE.Vector3();
  const centroid = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();

  for (const geometry of sourceGeometries) {
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');
    const index = geometry.getIndex();
    const triangleCount = index ? index.count / 3 : position.count / 3;
    for (let triangle = 0; triangle < triangleCount; triangle += 1) {
      const ia = index ? index.getX(triangle * 3) : triangle * 3;
      const ib = index ? index.getX(triangle * 3 + 1) : triangle * 3 + 1;
      const ic = index ? index.getX(triangle * 3 + 2) : triangle * 3 + 2;
      a.fromBufferAttribute(position, ia);
      b.fromBufferAttribute(position, ib);
      c.fromBufferAttribute(position, ic);
      centroid.copy(a).add(b).add(c).divideScalar(3);
      if (centroid.y >= headStartY) continue;

      const isArm = centroid.y > armMinY && centroid.y < armMaxY && Math.abs(centroid.x) > armSplitX;
      const isLeg = !isArm && centroid.y < hipY;
      const bucket = isArm
        ? (centroid.x < 0 ? buckets.rightArm : buckets.leftArm)
        : isLeg
          ? (centroid.x < 0 ? buckets.rightLeg : buckets.leftLeg)
          : buckets.body;

      for (const vertexIndex of [ia, ib, ic]) {
        vertex.fromBufferAttribute(position, vertexIndex);
        const ox = vertex.x;
        const oy = vertex.y;
        const ax = Math.abs(ox);
        const isArmVertex = oy > armMinY && oy < armMaxY && ax > shoulderStart;
        let color: THREE.Color;
        if (isArmVertex) color = ax > handStart ? skin : ax > cuffStart ? outfitAccent : outfitBase;
        else if (oy < legStart) color = shoe;
        else if (oy < beltStart) color = leg;
        else if (oy < beltEnd) color = belt;
        else color = outfitBase;

        bucket.position.push(ox, oy, vertex.z);
        if (normal) bucket.normal.push(normal.getX(vertexIndex), normal.getY(vertexIndex), normal.getZ(vertexIndex));
        if (uv) bucket.uv.push(uv.getX(vertexIndex), uv.getY(vertexIndex));
        bucket.color.push(color.r, color.g, color.b);
      }
    }
    geometry.dispose();
  }

  const makeGeometry = (bucket: Bucket) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(bucket.position, 3));
    if (bucket.normal.length) geometry.setAttribute('normal', new THREE.Float32BufferAttribute(bucket.normal, 3));
    else geometry.computeVertexNormals();
    if (bucket.uv.length) geometry.setAttribute('uv', new THREE.Float32BufferAttribute(bucket.uv, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(bucket.color, 3));
    return geometry;
  };

  const bodyRoot = new THREE.Group();
  bodyRoot.name = 'ChibiBodyRig';
  const bodyMesh = new THREE.Mesh(makeGeometry(buckets.body), bodyMaterial);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyRoot.add(bodyMesh);

  const addLimb = (kind: 'arm' | 'leg', side: -1 | 1, bucket: Bucket): ChibiLimb | null => {
    if (!bucket.position.length) return null;
    const pivot = kind === 'arm'
      ? new THREE.Vector3(side * shoulderX, shoulderY, 0)
      : new THREE.Vector3(side * hipX, hipY, 0);
    const geometry = makeGeometry(bucket);
    let length = 0;
    const position = geometry.getAttribute('position');
    for (let index = 0; index < position.count; index += 1) {
      const dx = position.getX(index) - pivot.x;
      const dy = position.getY(index) - pivot.y;
      length = Math.max(length, Math.hypot(dx, dy));
    }
    geometry.translate(-pivot.x, -pivot.y, -pivot.z);
    const mesh = new THREE.Mesh(geometry, bodyMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const group = new THREE.Group();
    group.position.copy(pivot);
    if (kind === 'arm') group.rotation.z = -side * ARM_DOWN_ANGLE;
    group.add(mesh);
    bodyRoot.add(group);
    return { group, side, kind, pivot, length };
  };

  const limbs: ChibiLimb[] = [];
  const rightArm = addLimb('arm', -1, buckets.rightArm);
  if (rightArm) limbs.push(rightArm);
  const leftArm = addLimb('arm', 1, buckets.leftArm);
  if (leftArm) limbs.push(leftArm);
  const rightLeg = addLimb('leg', -1, buckets.rightLeg);
  if (rightLeg) limbs.push(rightLeg);
  const leftLeg = addLimb('leg', 1, buckets.leftLeg);
  if (leftLeg) limbs.push(leftLeg);

  // 肩／髖關節小圓球遮住拆件後的接縫，跟著軀幹不隨肢體旋轉。
  const jointMaterial = new THREE.MeshStandardMaterial({ color: outfitBase, roughness: 0.8, metalness: 0 });
  const hipMaterial = new THREE.MeshStandardMaterial({ color: leg, roughness: 0.82, metalness: 0 });
  for (const side of [-1, 1] as const) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(height * 0.062, 10, 8), jointMaterial);
    shoulder.position.set(side * shoulderX, shoulderY, 0);
    shoulder.castShadow = true;
    bodyRoot.add(shoulder);
    const hip = new THREE.Mesh(new THREE.SphereGeometry(height * 0.068, 10, 8), hipMaterial);
    hip.position.set(side * hipX, hipY, 0);
    hip.castShadow = true;
    bodyRoot.add(hip);
  }

  return { object: bodyRoot, headCenter, headRadius, height, headStartY, limbs, rightArm };
}

function ChibiHead({
  appearance,
  hairColor,
  mouthOverride,
}: {
  appearance: CharacterAppearance;
  hairColor: string;
  mouthOverride?: 'smile' | 'cat' | 'open' | 'cool';
}) {
  const skin = SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain;
  const eyeIndex = eyeIndexForStyle(appearance.eyeStyle);
  const mouthStyle = mouthOverride ?? chibiMouthStyleFor(appearance.mouthStyle);

  const head = useMemo(() => createChibiHeadMesh(HEAD_RADIUS, skin), [skin]);
  // 頭型的鼻樑隆起會把 1.018R 的五官層蓋住；沿 +Z 微調讓貼圖穩定浮在臉前。
  const face = useMemo(() => {
    const mesh = createChibiFaceOverlay(HEAD_RADIUS);
    mesh.scale.z = 1.1;
    return mesh;
  }, []);
  const hair = useMemo(
    () => createChibiHairGroup(appearance.hairStyle, hairColor, HEAD_RADIUS),
    [appearance.hairStyle, hairColor],
  );

  // 換眼型／嘴型只替換貼圖，不重建頭型與五官幾何。
  useLayoutEffect(() => {
    const material = face.material as THREE.MeshBasicMaterial;
    material.map = getChibiFaceTexture(eyeIndex, mouthStyle);
    material.needsUpdate = true;
  }, [eyeIndex, face, mouthStyle]);

  useEffect(() => () => disposeChibiObject(head), [head]);
  useEffect(() => () => disposeChibiObject(face), [face]);
  useEffect(() => () => disposeChibiObject(hair), [hair]);

  // 頭型與五官層必須共用同一個父群組、同一個原點，正臉才會一起朝 +Z。
  return <group name="ChibiHeadAssembly">
    <primitive object={head} />
    <primitive object={face} />
    <primitive object={hair} />
  </group>;
}

function disposeChibiObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
}

function smooth01(value: number) {
  return THREE.MathUtils.smoothstep(value, 0, 1);
}

function ChibiBody({
  appearance,
  hairColor,
  pose,
  heldFood,
  tasteKey,
}: {
  appearance: CharacterAppearance;
  hairColor: string;
  pose: CharacterPose;
  heldFood: YataiFoodId | null;
  tasteKey: number;
}) {
  const { scene } = useGLTF(CHIBI_HEAD_URL);
  const rig = useMemo(() => buildChibiBody(scene, appearance), [scene, appearance]);
  const { object: body, headCenter, headRadius, height, headStartY, limbs, rightArm } = rig;
  const headRef = useRef<THREE.Group>(null);
  const foodRef = useRef<THREE.Group>(null);
  const tasteStart = useRef(-1);
  const lastTasteKey = useRef(tasteKey);
  const [tastingMouth, setTastingMouth] = useState(false);

  useEffect(() => {
    if (!tasteKey) return;
    setTastingMouth(true);
    const timer = window.setTimeout(() => setTastingMouth(false), 1500);
    return () => window.clearTimeout(timer);
  }, [tasteKey]);

  useEffect(() => () => {
    body.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => material.dispose());
    });
  }, [body]);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    // tasteKey 歸零代表試吃結束，不可重新觸發動畫。
    if (tasteKey && tasteKey !== lastTasteKey.current) {
      lastTasteKey.current = tasteKey;
      tasteStart.current = time;
    }
    const tasteElapsed = tasteStart.current >= 0 ? time - tasteStart.current : 99;
    const tasting = tasteElapsed >= 0 && tasteElapsed < 2.5;
    const settle = 1 - Math.exp(-delta * 12);

    for (const limb of limbs) {
      let targetZ = 0;
      let targetX = 0;
      if (limb.kind === 'leg') {
        if (pose === 'sit') {
          targetX = -1.32;
          targetZ = limb.side * 0.05;
        }
      } else {
        const isRight = limb.side === -1;
        targetZ = -limb.side * ARM_DOWN_ANGLE;
        if (pose === 'cheer') targetZ = limb.side * 0.96;
        else if (pose === 'peace' && isRight) targetZ = -0.79;
        else if (pose === 'sit') {
          targetZ = -limb.side * 0.95;
          targetX = -0.55;
        }
        if (isRight && tasting) {
          // 試吃：右手在 0.45 秒內抬到嘴邊，停頓咬一口，再慢慢放下。
          const raise = smooth01(tasteElapsed / 0.45);
          const lower = smooth01((tasteElapsed - 1.35) / 0.5);
          const hold = raise * (1 - lower);
          targetZ = THREE.MathUtils.lerp(targetZ, -2.02, hold);
          targetX = THREE.MathUtils.lerp(targetX, 0.32, hold);
        }
      }
      limb.group.rotation.z = THREE.MathUtils.lerp(limb.group.rotation.z, targetZ, settle);
      limb.group.rotation.x = THREE.MathUtils.lerp(limb.group.rotation.x, targetX, settle);
    }

    if (headRef.current) {
      const tilt = pose === 'peace' ? 0.14 : 0;
      const pitch = pose === 'cheer' ? -0.18 : pose === 'sit' ? 0.06 : 0;
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, tilt, settle);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, pitch, settle);
    }

    const food = foodRef.current;
    if (food) {
      if (!heldFood || !rightArm) {
        food.visible = false;
      } else {
        food.visible = true;
        if (pose === 'sit' && !tasting) {
          // 野餐姿勢時把手中的美食擺到格紋野餐墊上。
          food.position.set(0.55, 0.45, 0.26);
          food.rotation.set(0, -0.3, 0.18);
          food.scale.setScalar(1);
        } else {
          const angle = rightArm.group.rotation.z;
          // 手臂幾何由肩樞紐往身體外側延伸，右手在 -X 方向，因此位移需乘上 side。
          const handX = rightArm.pivot.x + rightArm.side * Math.cos(angle) * rightArm.length;
          const handY = rightArm.pivot.y + rightArm.side * Math.sin(angle) * rightArm.length;
          const mouthBlend = tasting
            ? smooth01((tasteElapsed - 0.32) / 0.38) * (1 - smooth01((tasteElapsed - 1.34) / 0.46))
            : 0;
          const bite = tasting ? Math.sin(smooth01((tasteElapsed - 0.55) / 0.5) * Math.PI) : 0;
          food.position.set(
            THREE.MathUtils.lerp(handX, 0, mouthBlend),
            THREE.MathUtils.lerp(handY, height * 0.66, mouthBlend),
            THREE.MathUtils.lerp(0.14, 0.42, mouthBlend),
          );
          food.rotation.set(0, 0, mouthBlend * 0.32);
          food.scale.setScalar(1 - bite * 0.12);
        }
      }
    }
  });

  const headScale = headRadius / HEAD_RADIUS;
  const headwearScale = headScale * 1.08;
  // 新頭型半徑由 44% 頭部包圍盒推得，底部可能略高於切面；向下微調讓下巴穩穩接住衣領。
  const headBottom = headCenter.y - headRadius * 0.94;
  const headMountY = headCenter.y + Math.min(0, headStartY - headBottom);

  return <>
    <primitive object={body} />
    <CharacterClothing
      outfit={appearance.outfit}
      height={height}
      headStartY={headStartY}
      skin={SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain}
    />
    <group ref={headRef} position={[headCenter.x, headMountY, headCenter.z]}>
      <group scale={headScale}>
        <ChibiHead appearance={appearance} hairColor={hairColor} mouthOverride={tastingMouth ? 'open' : undefined} />
      </group>
      <group position={[0, 0.01, 0]} scale={headwearScale}>
        <group position={[0, -HEAD_CENTER_Y, 0]}><Headwear kind={appearance.headwear} /></group>
      </group>
    </group>
    {heldFood && <group ref={foodRef} visible={false}>
      <YataiFoodModel id={heldFood} scale={0.95} />
    </group>}
  </>;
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
    case 'apple-candy-hairpin':
      // 祭典屋台 4/4 全制霸限定：亮晶晶蘋果糖髮飾。
      return <group position={[0.28, 1.2, 0.09]} rotation={[0.12, 0, 0.24]}>
        <mesh position={[0, -0.16, 0]} rotation={[0, 0, 0.1]}>
          <cylinderGeometry args={[0.012, 0.012, 0.24, 5]} />
          <meshStandardMaterial color="#c9a06a" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.06, 0]} castShadow>
          <sphereGeometry args={[0.115, 14, 12]} />
          <meshStandardMaterial color="#d93327" roughness={0.2} metalness={0.18} emissive="#6e0f0a" emissiveIntensity={0.24} />
        </mesh>
        <mesh position={[-0.04, 0.11, 0.07]} scale={[0.48, 0.34, 0.26]}>
          <sphereGeometry args={[0.115, 10, 8]} />
          <meshBasicMaterial color="#fff7f2" transparent opacity={0.72} />
        </mesh>
        <mesh position={[0, 0.19, 0]} rotation={[0, 0, 0.5]} scale={[1, 0.5, 0.5]}>
          <coneGeometry args={[0.05, 0.1, 4]} />
          <meshStandardMaterial color="#7fae5a" roughness={0.7} flatShading />
        </mesh>
        {[[-0.06, 0.13], [0.07, 0.02], [0.02, -0.06]].map(([x, y], index) => <mesh key={index} position={[x, y, 0.08]} scale={0.5}>
          <octahedronGeometry args={[0.024, 0]} />
          <meshBasicMaterial color="#fff3d8" transparent opacity={0.85} />
        </mesh>)}
      </group>;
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

export interface CharacterModelProps {
  appearance: CharacterAppearance;
  moving?: boolean;
  celebrate?: number;
  stateRef?: React.MutableRefObject<{ moving: boolean }>;
  /** 觀光 NPC 打招呼：舉起右手揮手 */
  wave?: boolean;
  /** 拍照模式姿勢：比耶、舉雙手、坐在河堤 */
  pose?: CharacterPose;
  /** 右手持有的屋台美食；換攤位時直接替換模型。 */
  heldFood?: YataiFoodId | null;
  /** 遞增即觸發一次 2.5 秒試吃動畫（抬手、咬一口、跳躍）。 */
  tasteKey?: number;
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
  heldFood = null,
  tasteKey = 0,
  showPet = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = 0,
}: CharacterModelProps) {
  const inner = useRef<THREE.Group>(null);
  const celebrateStart = useRef(-10);
  const celebrateSeen = useRef(celebrate);
  const tasteStart = useRef(-10);
  const tasteSeen = useRef(tasteKey);
  const walkAmount = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (celebrate !== celebrateSeen.current) {
      celebrateSeen.current = celebrate;
      celebrateStart.current = t;
    }
    const elapsed = t - celebrateStart.current;
    const celebrating = elapsed >= 0 && elapsed < 0.95;
    if (tasteKey && tasteKey !== tasteSeen.current) {
      tasteSeen.current = tasteKey;
      tasteStart.current = t;
    }
    const tasteElapsed = t - tasteStart.current;
    // 咬完一口後原地開心跳一下，仍只位移外層 group。
    const tasteHop = tasteElapsed >= 1.0 && tasteElapsed < 1.62
      ? Math.sin(((tasteElapsed - 1.0) / 0.62) * Math.PI) * 0.22
      : 0;
    const isMoving = stateRef?.current.moving ?? moving;
    const walkTarget = isMoving && !celebrating && !wave && pose === 'none' ? 1 : 0;
    walkAmount.current = THREE.MathUtils.damp(walkAmount.current, walkTarget, 9, delta);
    const walk = walkAmount.current;
    if (!inner.current) return;

    // 動森風「整體 Q 彈小碎步」：只動外層 group 的 position／rotation，完全不碰模型頂點。
    const phase = t * 11;
    const hop = celebrating ? Math.sin((elapsed / 0.95) * Math.PI) * 0.3 : 0;
    const bounce = Math.abs(Math.sin(phase)) * 0.07 * walk;
    const breath = Math.sin(t * 1.8) * 0.015 * (1 - walk);
    const targetY = (pose === 'sit' ? -0.3 : 0) + hop + bounce + breath + tasteHop;
    const targetTilt = pose === 'sit' ? 0.06 : 0;
    const targetSway = pose === 'cheer'
      ? Math.sin(t * 4) * 0.05
      : wave
        ? Math.sin(t * 6) * 0.04
        : Math.sin(phase) * 0.06 * walk;
    const targetYaw = celebrating ? (elapsed / 0.95) * Math.PI * 2 : 0;

    // 停下時以 lerp 平滑收斂回站立原位，僅保留輕微呼吸起伏。
    const settle = 1 - Math.exp(-delta * 14);
    inner.current.position.y = THREE.MathUtils.lerp(inner.current.position.y, targetY, settle);
    inner.current.rotation.x = THREE.MathUtils.lerp(inner.current.rotation.x, targetTilt, settle);
    inner.current.rotation.z = THREE.MathUtils.lerp(inner.current.rotation.z, targetSway, settle);
    inner.current.rotation.y = THREE.MathUtils.lerp(inner.current.rotation.y, targetYaw, settle);
  });

  const hairColor = HAIR_COLOR_HEX[appearance.hairColor] ?? HAIR_COLOR_HEX.chestnut;

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <group ref={inner}>
      <Suspense fallback={null}>
        <ChibiBody appearance={appearance} hairColor={hairColor} pose={pose} heldFood={heldFood} tasteKey={tasteKey} />
      </Suspense>
    </group>
    {showPet && appearance.pet !== 'none' && <PetCompanion pet={appearance.pet} />}
  </group>;
}
