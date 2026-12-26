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
import { createHeadgearMesh } from '../avatar/headgearFactory';
import { createHandProp } from '../avatar/handProps';
import { KeepsakeAttachment } from './keepsakeModels';
import PenlightAttachment, { PENLIGHT_ARM_RAISE, PENLIGHT_ARM_SWING } from './PenlightAttachment';
import type { OkinawaHandPropId } from '../../data/okinawa';

export const HAIR_COLOR_HEX: Record<CharacterHairColor, string> = {
  chestnut: '#6b4226',
  charcoal: '#23212b',
  'milk-tea': '#c9a06a',
  sakura: '#f0a8bd',
};

/** 造型資料的 kebab-case 頭飾 ID 對應 headgearFactory 的 snake_case 模組 ID。 */
const HEADWEAR_TO_FACTORY_ID: Record<CharacterHeadwear, string> = {
  none: 'none',
  'straw-hat': 'straw_hat',
  headband: 'japanese_headband',
  'fox-mask': 'fox_mask',
  'sakura-pin': 'sakura_pin',
  'samurai-topknot': 'samurai_topknot',
  'gold-kabuto': 'gold_samurai_helmet',
  'ninja-hood': 'ninja_mask',
  'fuji-crown': 'fuji_crown',
  'fushimi-fox-mask': 'fushimi_white_fox_mask',
  'momiji-hairpin': 'momiji_manju_pin',
  'shirasagi-kabuto': 'white_heron_helmet',
  'lavender-wreath': 'lavender_wreath',
  'deer-antler': 'nara_deer_antlers',
  'edo-tenugui': 'koedo_headband',
  'silver-goggles': 'futuristic_goggles',
  'snow-beanie': 'snow_beanie_goggles',
  'bamboo-hat': 'bamboo_hat',
  eboshi: 'kaga_eboshi',
  'fuji-goraiko-crown': 'fuji_goraiko_crown',
  'sakura-wagashi': 'sakura_nerikiri_pin',
  'apple-candy-hairpin': 'candy_apple_pin',
};

const EYE = '#2B1E1A';
const BLUSH = '#FF8FA3';
const HEAD_RADIUS = 0.42;
const CHIBI_HEAD_URL = '/models/chibi-base.glb';
const CHIBI_HEIGHT = 1.45;
// chibi-base.glb 的頭部約佔整體高度上方 44%，據此從實際包圍盒量測頭部中心與半徑。
const HEAD_REGION_RATIO = 0.44;
// GLB 節點本身已帶 +90° Y 旋轉，再轉 -90° 可讓臉部精準面向相機 +Z。
const CHIBI_YAW = -Math.PI / 2;
const ARM_DOWN_ANGLE = (45 * Math.PI) / 180;
// 戰鬥架式：右手向外側舉起約 25°，讓 3/4 過肩視角下的法器不被身體遮住。
const BATTLE_ARM_RAISE = (25 * Math.PI) / 180;
// 萬歲：雙臂向外張成 V 字，約高於水平 28°。刻意不貼近頭部，
// 讓上臂與袖口錐形網格和頭部球體保持安全間距，消除 Z-fighting 閃爍。
const CHEER_ARM_ANGLE = (28 * Math.PI) / 180;
const CHEER_ARM_FORWARD = -0.1;
// 肩關節樞紐：以素體高度換算，精準落在手臂頂端的肩膀位置。
const SHOULDER_X_RATIO = 0.115;
const SHOULDER_Y_RATIO = 0.535;

function chibiLegColor(outfit: CharacterOutfit) {
  switch (outfit) {
    case 'miko': return '#c23b34';
    case 'furisode': return '#eda3bb';
    case 'hakone-yukata': return '#eef4fa';
    case 'kariyushi': return '#2f4668';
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
    case 'kariyushi': return '#f4f1e8';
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
  /** 由肩／髖樞紐指向肢體末端的單位向量，供袖子對齊手臂使用。 */
  direction: THREE.Vector3;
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
    const tip = pivot.clone();
    const position = geometry.getAttribute('position');
    for (let index = 0; index < position.count; index += 1) {
      const dx = position.getX(index) - pivot.x;
      const dy = position.getY(index) - pivot.y;
      const distance = Math.hypot(dx, dy);
      if (distance > length) {
        length = distance;
        tip.set(position.getX(index), position.getY(index), position.getZ(index));
      }
    }
    const direction = tip.sub(pivot).normalize();
    if (direction.lengthSq() === 0) direction.set(0, -1, 0);
    geometry.translate(-pivot.x, -pivot.y, -pivot.z);
    const mesh = new THREE.Mesh(geometry, bodyMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const group = new THREE.Group();
    group.position.copy(pivot);
    if (kind === 'arm') group.rotation.z = -side * ARM_DOWN_ANGLE;
    group.add(mesh);
    bodyRoot.add(group);
    return { group, side, kind, pivot, length, direction };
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
  handProp,
  moving = false,
  movingRef,
  handAnchorsRef,
  battleStance = false,
  rightArmLiftRef,
  penlightCheer = false,
}: {
  appearance: CharacterAppearance;
  hairColor: string;
  pose: CharacterPose;
  heldFood: YataiFoodId | null;
  tasteKey: number;
  handProp: OkinawaHandPropId | null;
  moving?: boolean;
  movingRef?: React.MutableRefObject<{ moving: boolean }>;
  handAnchorsRef?: React.MutableRefObject<CheerHandAnchors | null>;
  battleStance?: boolean;
  rightArmLiftRef?: React.MutableRefObject<number>;
  /** Reina Live 應援：右手高舉紫光螢光棒，隨拍左右揮舞。 */
  penlightCheer?: boolean;
}) {
  const { scene } = useGLTF(CHIBI_HEAD_URL);
  const rig = useMemo(() => buildChibiBody(scene, appearance), [scene, appearance]);
  const { object: body, headCenter, headRadius, height, headStartY, limbs, rightArm } = rig;
  const leftArm = limbs.find((limb) => limb.kind === 'arm' && limb.side === 1) ?? null;
  const headRef = useRef<THREE.Group>(null);
  const foodRef = useRef<THREE.Group>(null);
  const handPropRef = useRef<THREE.Group>(null);
  const rightHandPoint = useRef<THREE.Vector3 | null>(null);
  const handPropObject = useMemo(() => (handProp ? createHandProp(handProp) : null), [handProp]);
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

  // 頭飾統一由 headgearFactory 建立；換頭飾時先移除並釋放既有的 headgear_ 子物件。
  useLayoutEffect(() => {
    const head = headRef.current;
    if (!head) return;
    for (const child of [...head.children]) {
      if (!child.name.startsWith('headgear_')) continue;
      head.remove(child);
      disposeChibiObject(child);
    }
    const headgear = createHeadgearMesh(HEADWEAR_TO_FACTORY_ID[appearance.headwear], { headRadius });
    head.add(headgear);
    return () => {
      head.remove(headgear);
      disposeChibiObject(headgear);
    };
  }, [appearance.headwear, headRadius]);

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
    // 戰鬥抬手要跟上出招光球的瞬間節奏，手臂收斂比日常動作更快。
    const armSettle = 1 - Math.exp(-delta * 26);

    for (const limb of limbs) {
      let targetZ = 0;
      let targetX = 0;
      if (limb.kind === 'leg') {
        if (pose === 'sit') {
          // 坐上長椅：大腿水平前伸（約 90°），雙腳自然垂在椅面外。
          targetX = -Math.PI / 2;
          targetZ = limb.side * 0.05;
        }
      } else {
        const isRight = limb.side === -1;
        targetZ = -limb.side * ARM_DOWN_ANGLE;
        if (pose === 'cheer') {
          targetZ = limb.side * CHEER_ARM_ANGLE;
          targetX = CHEER_ARM_FORWARD;
        }
        else if (pose === 'peace' && isRight) targetZ = -0.79;
        else if (pose === 'sit') {
          targetZ = -limb.side * 0.95;
          targetX = -0.35;
        }
        if (isRight && tasting) {
          // 試吃：右手在 0.45 秒內抬到嘴邊，停頓咬一口，再慢慢放下。
          const raise = smooth01(tasteElapsed / 0.45);
          const lower = smooth01((tasteElapsed - 1.35) / 0.5);
          const hold = raise * (1 - lower);
          targetZ = THREE.MathUtils.lerp(targetZ, -2.02, hold);
          targetX = THREE.MathUtils.lerp(targetX, 0.32, hold);
        }
        // 戰鬥架式：右手向外側舉起 25°；出招時再由 rightArmLiftRef 拉到頭側高舉，
        // 刻意不擺到頭頂正中央，避免 3/4 過肩視角被頭部遮住。
        if (isRight && battleStance && pose === 'none' && !tasting) {
          targetZ = -BATTLE_ARM_RAISE;
          targetX = -0.12;
          const lift = rightArmLiftRef?.current ?? 0;
          if (lift > 0.001) {
            targetZ = THREE.MathUtils.lerp(targetZ, -1.05, lift);
            targetX = THREE.MathUtils.lerp(targetX, 0.18, lift);
          }
        }
        // 裝備手持物時右手微抬至胸前；小跟班在角色左後方，不會與胸前的手重疊。
        if (isRight && handProp && pose === 'none' && !tasting) {
          targetZ = -0.85;
          targetX = 0.38;
        }
        // 打 Call：右臂高舉到頭側，隨音樂節拍左右揮舞螢光棒；結束後平滑放下。
        if (isRight && penlightCheer && pose === 'none' && !tasting) {
          targetZ = PENLIGHT_ARM_RAISE + Math.sin(time * 6.4) * PENLIGHT_ARM_SWING;
          targetX = 0.2;
        }
      }
      const limbSettle = limb.kind === 'arm' && battleStance ? armSettle : settle;
      limb.group.rotation.z = THREE.MathUtils.lerp(limb.group.rotation.z, targetZ, limbSettle);
      limb.group.rotation.x = THREE.MathUtils.lerp(limb.group.rotation.x, targetX, limbSettle);
    }

    if (handAnchorsRef) {
      const handAt = (limb: ChibiLimb | null) => {
        if (!limb) return new THREE.Vector3();
        const angle = limb.group.rotation.z;
        return new THREE.Vector3(
          limb.pivot.x + limb.side * Math.cos(angle) * limb.length,
          limb.pivot.y + limb.side * Math.sin(angle) * limb.length,
          0.16,
        );
      };
      handAnchorsRef.current = { left: handAt(leftArm), right: handAt(rightArm) };
    }

    if (rightArm) {
      // 掌心座標給 PenlightAttachment：右臂幾何由肩樞紐往外側延伸，位移需乘上 side。
      const handAngle = rightArm.group.rotation.z;
      rightHandPoint.current = new THREE.Vector3(
        rightArm.pivot.x + rightArm.side * Math.cos(handAngle) * rightArm.length,
        rightArm.pivot.y + rightArm.side * Math.sin(handAngle) * rightArm.length,
        0.16,
      );
    } else {
      rightHandPoint.current = null;
    }

    // rightHandAnchor：手持物原點就是掌心，跟著右手樞紐角度定位，不做個別偏移。
    if (handPropRef.current && rightArm) {
      const angle = rightArm.group.rotation.z;
      const handX = rightArm.pivot.x + rightArm.side * Math.cos(angle) * rightArm.length;
      const handY = rightArm.pivot.y + rightArm.side * Math.sin(angle) * rightArm.length;
      handPropRef.current.position.set(handX, handY, 0.26);
      handPropRef.current.rotation.z = angle * 0.22;
    }

    if (headRef.current) {
      const tilt = pose === 'peace' ? 0.14 : 0;
      const pitch = pose === 'cheer' ? -0.12 : pose === 'sit' ? 0.06 : 0;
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
      joints={limbs}
      pose={pose}
    />
    <group ref={headRef} position={[headCenter.x, headMountY, headCenter.z]}>
      <group scale={headScale}>
        <ChibiHead appearance={appearance} hairColor={hairColor} mouthOverride={tastingMouth ? 'open' : undefined} />
      </group>
    </group>
    {heldFood && <group ref={foodRef} visible={false}>
      <YataiFoodModel id={heldFood} scale={0.95} />
    </group>}
    {handPropObject && <group ref={handPropRef}>
      <primitive object={handPropObject} />
    </group>}
    <PenlightAttachment handRef={rightHandPoint} active={penlightCheer} />
    <KeepsakeAttachment
      keepsakeId={appearance.equippedKeepsake ?? null}
      isMoving={moving}
      movingRef={movingRef}
      headCenter={[headCenter.x, headCenter.y, headCenter.z]}
      headRadius={headRadius}
      bodyHeight={height}
    />
  </>;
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
  kariyushi: { base: '#5aa6c9', accent: '#d94a38', pattern: 'floral' },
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

export interface CheerHandAnchors {
  left: THREE.Vector3;
  right: THREE.Vector3;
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
  /** 右手持有的沖繩 3D 紀念品；null 代表空手。 */
  handProp?: OkinawaHandPropId | null;
  /** 遞增即觸發一次 2.5 秒試吃動畫（抬手、咬一口、跳躍）。 */
  tasteKey?: number;
  showPet?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: number;
  /** 萬歲姿勢時回傳雙手掌心在角色外層座標的位置，供歡呼漫畫線條精準貼合。 */
  cheerHandsRef?: React.MutableRefObject<CheerHandAnchors | null>;
  /** 戰鬥架式：右手向外側舉起 25°，讓法器在過肩視角中清晰可見。 */
  battleStance?: boolean;
  /** 0～1 的出招抬手量，戰鬥時由法師動作即時寫入（不觸發 React 重繪）。 */
  rightArmLiftRef?: React.MutableRefObject<number>;
  /** Reina Live 打 Call 應援：右手高舉紫光螢光棒揮舞。 */
  penlightCheer?: boolean;
  /** 回傳右手掌心位置（未套用外層 scale），供 3D 法器掛載點貼合手掌。 */
  rightHandRef?: React.MutableRefObject<THREE.Vector3 | null>;
}

export default function CharacterModel({
  appearance,
  moving = false,
  celebrate = 0,
  stateRef,
  wave = false,
  pose = 'none',
  heldFood = null,
  handProp = null,
  tasteKey = 0,
  showPet = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = 0,
  cheerHandsRef,
  battleStance = false,
  rightArmLiftRef,
  rightHandRef,
  penlightCheer = false,
}: CharacterModelProps) {
  const inner = useRef<THREE.Group>(null);
  const localCheerHands = useRef<CheerHandAnchors | null>(null);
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

    if (cheerHandsRef) {
      const hands = localCheerHands.current;
      if (hands) {
        inner.current.updateMatrix();
        cheerHandsRef.current = {
          left: hands.left.clone().applyMatrix4(inner.current.matrix),
          right: hands.right.clone().applyMatrix4(inner.current.matrix),
        };
      } else {
        cheerHandsRef.current = null;
      }
    }

    if (rightHandRef) {
      const hands = localCheerHands.current;
      if (hands) {
        inner.current.updateMatrix();
        rightHandRef.current = hands.right.clone().applyMatrix4(inner.current.matrix);
      } else {
        rightHandRef.current = null;
      }
    }
  });

  const hairColor = HAIR_COLOR_HEX[appearance.hairColor] ?? HAIR_COLOR_HEX.chestnut;

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <group ref={inner}>
      <Suspense fallback={null}>
        <ChibiBody appearance={appearance} hairColor={hairColor} pose={pose} heldFood={heldFood} handProp={handProp} tasteKey={tasteKey} moving={moving} movingRef={stateRef} handAnchorsRef={localCheerHands} battleStance={battleStance} rightArmLiftRef={rightArmLiftRef} penlightCheer={penlightCheer} />
      </Suspense>
    </group>
    {showPet && appearance.pet !== 'none' && <PetCompanion pet={appearance.pet} />}
  </group>;
}
