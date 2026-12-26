/**
 * Q 版素體的剛性網格拆件：把 chibi-base.glb 依三角形質心拆成
 * 軀幹／左右手臂／左右大腿／左右小腿＋鞋子。腿採兩段式關節：
 * 髖樞紐帶動大腿，膝樞紐再帶動小腿與鞋子；站立時兩段維持直線，
 * 入座時大腿前轉 90°、小腿在膝蓋彎折 90° 自然垂下。
 */
import * as THREE from 'three';
import type { CharacterAppearance, CharacterOutfit } from '../../../types';
import { SKIN_TONE_HEX } from '../../../data/cosmetics';

export const CHIBI_HEIGHT = 1.45;
const HEAD_REGION_RATIO = 0.44;
// GLB 節點本身已帶 +90° Y 旋轉，再轉 -90° 可讓臉部精準面向相機 +Z。
const CHIBI_YAW = -Math.PI / 2;
export const ARM_DOWN_ANGLE = (45 * Math.PI) / 180;
const SHOULDER_X_RATIO = 0.115;
const SHOULDER_Y_RATIO = 0.535;
/** 膝蓋樞紐高度比例：大腿略長於小腿，坐姿彎膝後腳掌自然垂在椅緣。 */
export const KNEE_Y_RATIO = 0.2;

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

export interface CheerHandAnchors {
  left: THREE.Vector3;
  right: THREE.Vector3;
}

export type ChibiLimb = {
  group: THREE.Group;
  side: -1 | 1;
  kind: 'arm' | 'leg';
  pivot: THREE.Vector3;
  length: number;
  /** 由肩／髖樞紐指向肢體末端的單位向量，供袖子對齊手臂使用。 */
  direction: THREE.Vector3;
  /** 腿部專用：膝蓋樞紐（小腿＋鞋子）嵌在髖樞紐群組內。 */
  knee?: THREE.Group;
};

export type ChibiBodyResult = {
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
export function buildChibiBody(scene: THREE.Object3D, appearance: CharacterAppearance): ChibiBodyResult {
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
  const kneeY = height * KNEE_Y_RATIO;

  const buckets: Record<
    'body' | 'rightArm' | 'leftArm' | 'rightThigh' | 'rightShin' | 'leftThigh' | 'leftShin',
    Bucket
  > = {
    body: EMPTY_BUCKET(),
    rightArm: EMPTY_BUCKET(),
    leftArm: EMPTY_BUCKET(),
    rightThigh: EMPTY_BUCKET(),
    rightShin: EMPTY_BUCKET(),
    leftThigh: EMPTY_BUCKET(),
    leftShin: EMPTY_BUCKET(),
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
      const isRightLeg = centroid.x < 0;
      const bucket = isArm
        ? (isRightLeg ? buckets.rightArm : buckets.leftArm)
        : isLeg
          ? (isRightLeg
            ? (centroid.y >= kneeY ? buckets.rightThigh : buckets.rightShin)
            : (centroid.y >= kneeY ? buckets.leftThigh : buckets.leftShin))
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

  const measure = (geometries: THREE.BufferGeometry[], pivot: THREE.Vector3) => {
    let length = 0;
    const tip = pivot.clone();
    for (const geometry of geometries) {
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
    }
    const direction = tip.sub(pivot).normalize();
    if (direction.lengthSq() === 0) direction.set(0, -1, 0);
    return { length, direction };
  };

  const addArm = (side: -1 | 1, bucket: Bucket): ChibiLimb | null => {
    if (!bucket.position.length) return null;
    const pivot = new THREE.Vector3(side * shoulderX, shoulderY, 0);
    const geometry = makeGeometry(bucket);
    const { length, direction } = measure([geometry], pivot);
    geometry.translate(-pivot.x, -pivot.y, -pivot.z);
    const mesh = new THREE.Mesh(geometry, bodyMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const group = new THREE.Group();
    group.position.copy(pivot);
    group.rotation.z = -side * ARM_DOWN_ANGLE;
    group.add(mesh);
    bodyRoot.add(group);
    return { group, side, kind: 'arm', pivot, length, direction };
  };

  const hipMaterial = new THREE.MeshStandardMaterial({ color: leg, roughness: 0.82, metalness: 0 });
  const addLeg = (side: -1 | 1, thigh: Bucket, shin: Bucket): ChibiLimb | null => {
    if (!thigh.position.length && !shin.position.length) return null;
    const pivot = new THREE.Vector3(side * hipX, hipY, 0);
    const thighGeometry = makeGeometry(thigh);
    const shinGeometry = makeGeometry(shin);
    const { length, direction } = measure([thighGeometry, shinGeometry], pivot);
    thighGeometry.translate(-pivot.x, -pivot.y, -pivot.z);
    shinGeometry.translate(-pivot.x, -kneeY, -pivot.z);

    const group = new THREE.Group();
    group.position.copy(pivot);
    const thighMesh = new THREE.Mesh(thighGeometry, bodyMaterial);
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    group.add(thighMesh);

    const knee = new THREE.Group();
    knee.position.set(0, kneeY - hipY, 0);
    const shinMesh = new THREE.Mesh(shinGeometry, bodyMaterial);
    shinMesh.castShadow = true;
    shinMesh.receiveShadow = true;
    knee.add(shinMesh);
    // 膝蓋圓球跟著大腿轉，坐姿彎膝時遮住拆件接縫。
    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(height * 0.05, 8, 6), hipMaterial);
    kneeJoint.position.set(0, 0, 0);
    kneeJoint.castShadow = true;
    knee.add(kneeJoint);
    group.add(knee);

    bodyRoot.add(group);
    return { group, side, kind: 'leg', pivot, length, direction, knee };
  };

  const limbs: ChibiLimb[] = [];
  const rightArm = addArm(-1, buckets.rightArm);
  if (rightArm) limbs.push(rightArm);
  const leftArm = addArm(1, buckets.leftArm);
  if (leftArm) limbs.push(leftArm);
  const rightLeg = addLeg(-1, buckets.rightThigh, buckets.rightShin);
  if (rightLeg) limbs.push(rightLeg);
  const leftLeg = addLeg(1, buckets.leftThigh, buckets.leftShin);
  if (leftLeg) limbs.push(leftLeg);

  // 肩／髖關節小圓球遮住拆件後的接縫，跟著軀幹不隨肢體旋轉。
  const jointMaterial = new THREE.MeshStandardMaterial({ color: outfitBase, roughness: 0.8, metalness: 0 });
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

