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
// chibi-base.glb 的頭部約佔整體高度上方 44%，據此從實際包圍盒量測頭部中心與半徑。
const HEAD_REGION_RATIO = 0.44;
// GLB 節點本身已帶 +90° Y 旋轉，再轉 -90° 可讓臉部精準面向相機 +Z。
const CHIBI_YAW = -Math.PI / 2;
const ARM_DOWN_ANGLE = (52 * Math.PI) / 180;

type WalkUniforms = {
  uTime: { value: number };
  uMove: { value: number };
};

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

type ChibiBodyResult = {
  object: THREE.Object3D;
  headCenter: THREE.Vector3;
  headRadius: number;
};

/**
 * 將 chibi-base.glb 正規化為 1.45 單位高、腳底對齊 y=0，並依高度／位置寫入頂點顏色。
 * 只使用 GLB 素體：頭部套用膚色，軀幹與四肢套用服裝主色／副色，不再疊加程式幾何身體。
 */
function buildChibiBody(scene: THREE.Object3D, appearance: CharacterAppearance, walkUniforms: WalkUniforms): ChibiBodyResult {
  const clone = scene.clone(true);
  clone.rotation.y = CHIBI_YAW;
  clone.updateMatrixWorld(true);

  // 情況 A：若素體帶骨架，直接旋轉左右肩／上臂骨骼；情況 B（靜態 Mesh）則在頂點層垂放。
  let hasSkinnedMesh = false;
  const armBones: THREE.Bone[] = [];
  clone.traverse((child) => {
    if ((child as THREE.SkinnedMesh).isSkinnedMesh) hasSkinnedMesh = true;
    if (!(child as THREE.Bone).isBone) return;
    const name = child.name.toLowerCase();
    if (/(shoulder|upper_?arm|upperarm|arm)/.test(name) && !/(fore|lower|hand|finger)/.test(name)) {
      armBones.push(child as THREE.Bone);
    }
  });
  if (hasSkinnedMesh && armBones.length) {
    armBones.forEach((bone) => {
      const name = bone.name.toLowerCase();
      const side = /left|l_/.test(name) ? -1 : /right|r_/.test(name) ? 1 : 0;
      if (side !== 0) bone.rotation.z += side * ARM_DOWN_ANGLE;
    });
    clone.updateMatrixWorld(true);
  }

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

  const meshes: THREE.Mesh[] = [];
  const points: THREE.Vector3[] = [];
  const probe = new THREE.Vector3();
  clone.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.castShadow = true;
    child.receiveShadow = true;
    child.geometry = child.geometry.clone();
    meshes.push(child);
    const position = child.geometry.getAttribute('position');
    for (let i = 0; i < position.count; i += 1) {
      probe.fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld);
      points.push(probe.clone());
    }
  });

  const normalizedBox = new THREE.Box3().setFromObject(clone);
  const height = Math.max(normalizedBox.getSize(new THREE.Vector3()).y, 0.0001);
  const headStartY = normalizedBox.max.y - height * HEAD_REGION_RATIO;
  const headPoints = points.filter((point) => point.y >= headStartY);
  const headBox = new THREE.Box3().setFromPoints(headPoints.length ? headPoints : points);
  const headCenter = headBox.getCenter(new THREE.Vector3());
  const headSize = headBox.getSize(new THREE.Vector3());
  const headRadius = Math.max(headSize.x, headSize.y, headSize.z) / 2;

  const skin = new THREE.Color(SKIN);
  const outfitBase = new THREE.Color(OUTFIT_FABRIC[appearance.outfit].base);
  const outfitAccent = new THREE.Color(OUTFIT_FABRIC[appearance.outfit].accent);
  const leg = new THREE.Color(chibiLegColor(appearance.outfit));
  const belt = new THREE.Color(chibiBeltColor(appearance.outfit));
  const shoe = new THREE.Color(appearance.outfit === 'sunset-hoodie' ? '#f4f1e8' : '#6b4a35');
  const bodyMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  if (!hasSkinnedMesh) {
    bodyMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uWalkTime = walkUniforms.uTime;
      shader.uniforms.uWalkAmount = walkUniforms.uMove;
      shader.vertexShader = `attribute float aSwingWeight;\nattribute float aSwingSide;\nuniform float uWalkTime;\nuniform float uWalkAmount;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float chibiWalkSwing = sin(uWalkTime * 9.0) * aSwingSide * aSwingWeight * 0.055 * uWalkAmount;
        transformed.z += chibiWalkSwing;`,
      );
    };
    bodyMaterial.customProgramCacheKey = () => 'chibi-walk-swing';
  }

  const armMinY = height * 0.385;
  const armMaxY = height * 0.54;
  const armPivotX = height * 0.09;
  const armPivotY = height * 0.46;
  const shoulderStart = height * 0.07;
  const shoulderEnd = height * 0.125;
  const cuffStart = height * 0.23;
  const handStart = height * 0.30;
  const beltStart = height * 0.42;
  const beltEnd = height * 0.46;
  const legStart = height * 0.055;

  meshes.forEach((mesh) => {
    const geometry = mesh.geometry;
    const localPosition = geometry.getAttribute('position');
    const inverseMatrix = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
    const vertex = new THREE.Vector3();
    const colors = new Float32Array(localPosition.count * 3);
    const swingWeights = new Float32Array(localPosition.count);
    const swingSides = new Float32Array(localPosition.count);
    for (let i = 0; i < localPosition.count; i += 1) {
      vertex.fromBufferAttribute(localPosition, i).applyMatrix4(mesh.matrixWorld);
      const ox = vertex.x;
      const oy = vertex.y;
      const oz = vertex.z;
      const ax = Math.abs(ox);
      const isArm = oy > armMinY && oy < armMaxY && ax > shoulderStart;

      let color: THREE.Color;
      if (oy >= headStartY) color = skin;
      else if (isArm) color = ax > handStart ? skin : ax > cuffStart ? outfitAccent : outfitBase;
      else if (oy < legStart) color = shoe;
      else if (oy < beltStart) color = leg;
      else if (oy < beltEnd) color = belt;
      else color = outfitBase;

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      if (isArm) {
        const side = ox >= 0 ? 1 : -1;
        const weight = THREE.MathUtils.smoothstep(ax, shoulderStart, shoulderEnd)
          * THREE.MathUtils.smoothstep(oy, armMinY, armMinY + height * 0.04)
          * (1 - THREE.MathUtils.smoothstep(oy, armMaxY - height * 0.04, armMaxY));
        swingWeights[i] = weight;
        swingSides[i] = -side;
        if (!hasSkinnedMesh && weight > 0) {
          const pivotX = side * armPivotX;
          const dx = ox - pivotX;
          const dy = oy - armPivotY;
          const angle = -side * ARM_DOWN_ANGLE * weight;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          vertex.set(pivotX + dx * cos - dy * sin, armPivotY + dx * sin + dy * cos, oz).applyMatrix4(inverseMatrix);
          localPosition.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }
      } else if (oy < beltStart) {
        const legWeight = 1 - THREE.MathUtils.smoothstep(oy, legStart, beltStart);
        swingWeights[i] = legWeight * 0.9;
        swingSides[i] = ox >= 0 ? 1 : -1;
      }
    }
    localPosition.needsUpdate = true;
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSwingWeight', new THREE.BufferAttribute(swingWeights, 1));
    geometry.setAttribute('aSwingSide', new THREE.BufferAttribute(swingSides, 1));
    geometry.computeVertexNormals();
    mesh.material = bodyMaterial;
  });

  return { object: clone, headCenter, headRadius };
}

function ChibiBody({
  appearance,
  hairColor,
  walkRef,
}: {
  appearance: CharacterAppearance;
  hairColor: string;
  walkRef: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF(CHIBI_HEAD_URL);
  const walkUniforms = useRef<WalkUniforms>({ uTime: { value: 0 }, uMove: { value: 0 } });
  const { object: body, headCenter, headRadius } = useMemo(
    () => buildChibiBody(scene, appearance, walkUniforms.current),
    [scene, appearance],
  );

  useFrame(({ clock }, delta) => {
    walkUniforms.current.uTime.value = clock.elapsedTime;
    walkUniforms.current.uMove.value = THREE.MathUtils.damp(walkUniforms.current.uMove.value, walkRef.current, 9, delta);
  });

  useEffect(() => () => {
    body.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => material.dispose());
    });
  }, [body]);

  const headScale = headRadius / HEAD_RADIUS;
  const headwearScale = headScale * 1.15;

  return <>
    <primitive object={body} />
    <group position={headCenter}>
      <group scale={headScale}>
        <Face />
        <Hair style={appearance.hairStyle} color={hairColor} />
      </group>
      <group position={[0, 0.01, 0]} scale={headwearScale}>
        <group position={[0, -HEAD_CENTER_Y, 0]}><Headwear kind={appearance.headwear} /></group>
      </group>
    </group>
  </>;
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
        <mesh position={[side * 0.13, 0.078, 0.402]} rotation={[0, side * 0.06, side * -0.12]} scale={[0.058, 0.013, 0.012]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={EYE} roughness={0.5} />
        </mesh>
        <mesh position={[side * 0.225, -0.085, 0.366]} rotation={[0.22, side * 0.6, 0]}>
          <circleGeometry args={[0.052, 20]} />
          <meshBasicMaterial color={BLUSH} transparent opacity={0.7} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, -0.072, 0.421]} scale={[1, 0.82, 0.82]}>
      <sphereGeometry args={[0.019, 12, 10]} />
      <meshStandardMaterial color={SKIN_SHADE} roughness={0.82} />
    </mesh>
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

function Hair({ style, color }: { style: CharacterHairstyle; color: string }) {
  const hairDark = useMemo(() => `#${new THREE.Color(color).multiplyScalar(0.62).getHexString()}`, [color]);
  return <group>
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
    {/* 前額劉海：扁平圓弧貼合額頭，落在 y 0.22~0.38，不往下遮眼；中分／狼尾款另繪專屬劉海。 */}
    {(style !== 'center-part' && style !== 'wolf-layer') && [-0.24, -0.12, 0, 0.12, 0.24].map((x) => {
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
    {style === 'center-part' && <group>
      {/* 頭頂 M 字形中分髮線溝槽 */}
      {[-1, 1].map((side) => <mesh key={`part-${side}`} position={[side * 0.055, 0.365, 0.31]} rotation={[0.05, 0, side * 0.55]} castShadow>
        <boxGeometry args={[0.022, 0.14, 0.03]} />
        <meshStandardMaterial color={hairDark} roughness={0.9} />
      </mesh>)}
      {/* 左右逗號劉海：由中分線向外微彎、垂落至眉眼旁 */}
      {[-1, 1].map((side) => <group key={`comma-${side}`} position={[side * 0.16, 0.27, 0.35]} rotation={[0.08, side * 0.32, side * 0.34]}>
        <mesh scale={[0.13, 0.2, 0.085]} castShadow>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
        </mesh>
        <mesh position={[side * 0.1, -0.09, 0.01]} rotation={[0, 0, side * 0.42]} scale={[0.07, 0.14, 0.06]} castShadow>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
        </mesh>
      </group>)}
      {/* 貼合臉頰的微尖鬢角 */}
      {[-1, 1].map((side) => <mesh key={`cheek-${side}`} position={[side * 0.335, -0.08, 0.16]} rotation={[0.05, side * 0.12, side * 0.18]} castShadow>
        <capsuleGeometry args={[0.045, 0.2, 5, 8]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      </mesh>)}
      {/* 後腦勺圓潤包覆至後頸 */}
      <mesh position={[0, -0.08, -0.16]} scale={[0.34, 0.32, 0.22]} castShadow>
        <sphereGeometry args={[1, 22, 16]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      </mesh>
    </group>}
    {style === 'wolf-layer' && <group>
      {/* 微斜分碎劉海，微遮眉毛 */}
      {[-0.22, -0.1, 0.03, 0.16, 0.26].map((x, index) => {
        const z = Math.sqrt(Math.max(0.0001, HEAD_RADIUS * HEAD_RADIUS - 0.1 - x * x)) - 0.006;
        return <mesh key={`wolf-bang-${x}`} position={[x, 0.245 - index * 0.006, z]} rotation={[0.14, -x * 0.9, (index - 2) * 0.06]} scale={[0.085, 0.19, 0.055]} castShadow>
          <sphereGeometry args={[1, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.66]} />
          <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
        </mesh>;
      })}
      {/* 兩側長鬢角自然向內包覆臉頰 */}
      {[-1, 1].map((side) => <group key={`wolf-lock-${side}`}>
        <mesh position={[side * 0.335, -0.11, 0.15]} rotation={[0.04, side * 0.08, side * -0.08]} scale={[0.075, 0.3, 0.07]} castShadow>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
        </mesh>
        <mesh position={[side * 0.3, -0.3, 0.1]} rotation={[0.1, side * 0.2, side * -0.2]} scale={[0.06, 0.16, 0.05]} castShadow>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
        </mesh>
      </group>)}
      {/* 後腦層次與頸部微外翹發尾 */}
      <mesh position={[0, -0.13, -0.2]} scale={[0.4, 0.34, 0.24]} castShadow>
        <sphereGeometry args={[1, 22, 16]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      </mesh>
      {[-1, 0, 1].map((side) => <mesh key={`wolf-tail-${side}`} position={[side * 0.2, -0.36, -0.2]} rotation={[0.2, 0, side * 0.42]} scale={[0.075, 0.16, 0.06]} castShadow>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      </mesh>)}
    </group>}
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
  const celebrateStart = useRef(-10);
  const celebrateSeen = useRef(celebrate);
  const walkAmount = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (celebrate !== celebrateSeen.current) {
      celebrateSeen.current = celebrate;
      celebrateStart.current = t;
    }
    const elapsed = t - celebrateStart.current;
    const celebrating = elapsed >= 0 && elapsed < 0.95;
    const isMoving = stateRef?.current.moving ?? moving;
    const walkTarget = isMoving && !celebrating && !wave && pose === 'none' ? 1 : 0;
    walkAmount.current = THREE.MathUtils.damp(walkAmount.current, walkTarget, 9, delta);
    const walk = walkAmount.current;
    const stepPhase = t * 9;
    if (inner.current) {
      const hop = celebrating ? Math.sin((elapsed / 0.95) * Math.PI) * 0.3 : 0;
      const walkBob = Math.abs(Math.sin(stepPhase)) * 0.06 * walk;
      const idleBob = Math.sin(t * 1.8) * 0.02 * (1 - walk);
      inner.current.position.y = pose === 'sit' ? -0.17 : hop + walkBob + idleBob;
      inner.current.rotation.y = celebrating ? (elapsed / 0.95) * Math.PI * 2 : 0;
      inner.current.rotation.z = pose === 'cheer'
        ? Math.sin(t * 4) * 0.05
        : wave
          ? Math.sin(t * 6) * 0.04
          : Math.sin(stepPhase) * 0.05 * walk;
    }
  });

  const hairColor = HAIR_COLOR_HEX[appearance.hairColor] ?? HAIR_COLOR_HEX.chestnut;

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <group ref={inner}>
      <Suspense fallback={null}>
        <ChibiBody appearance={appearance} hairColor={hairColor} walkRef={walkAmount} />
      </Suspense>
    </group>
    {showPet && appearance.pet !== 'none' && <PetCompanion pet={appearance.pet} />}
  </group>;
}
