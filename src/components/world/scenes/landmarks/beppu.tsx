'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BEPPU_BRIDGE,
  BEPPU_BRIDGE_TREES,
  BEPPU_KINRIN_LAKE,
  BEPPU_KINRIN_MAPLES,
  BEPPU_KINRIN_SPOT,
  BEPPU_KINRIN_TORII,
  BEPPU_POOL,
  BEPPU_POOL_SPOT,
  BEPPU_STREAM,
  BEPPU_TORII,
  ISLAND_SURFACE_Y,
  beppuBridgeDeckY,
  beppuBridgeHillHeight,
  getBeppuTerrainHeight,
} from '../../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../nightLighting';
import { Torii } from '../worldDecor';

/* ------------------------------------------------------------------ *
 * 大分・別府地獄溫泉島：湯布院金鱗湖、別府海地獄與九重夢大吊橋。
 * 三大景點的位置、水面高度與碰撞箱全部取自 islandLayout 的 BEPPU_* 常數，
 * 因此場景幾何、行走高度與打卡點永遠同源。
 * ------------------------------------------------------------------ */

export const BEPPU_MATERIALS = {
  stone: new THREE.MeshStandardMaterial({ color: '#5d6466', roughness: 0.95, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: '#414749', roughness: 0.97, flatShading: true }),
  stoneLight: new THREE.MeshStandardMaterial({ color: '#767e80', roughness: 0.93, flatShading: true }),
  rockBrown: new THREE.MeshStandardMaterial({ color: '#4a3b2e', roughness: 1, flatShading: true }),
  rockCharcoal: new THREE.MeshStandardMaterial({ color: '#35322f', roughness: 1, flatShading: true }),
  rockGrey: new THREE.MeshStandardMaterial({ color: '#565b58', roughness: 1, flatShading: true }),
  sand: new THREE.MeshStandardMaterial({ color: '#a89f88', roughness: 1, flatShading: true }),
  bamboo: new THREE.MeshStandardMaterial({ color: '#9aab52', roughness: 0.78, flatShading: true }),
  bambooDark: new THREE.MeshStandardMaterial({ color: '#7c8c3f', roughness: 0.8, flatShading: true }),
  rope: new THREE.MeshStandardMaterial({ color: '#cbb78e', roughness: 0.95, flatShading: true }),
  egg: new THREE.MeshStandardMaterial({ color: '#fbf7ec', roughness: 0.72, flatShading: true }),
  steel: new THREE.MeshStandardMaterial({ color: '#e2e9ee', metalness: 0.55, roughness: 0.3, flatShading: true }),
  steelDark: new THREE.MeshStandardMaterial({ color: '#b7c2c9', metalness: 0.5, roughness: 0.38, flatShading: true }),
  cable: new THREE.MeshStandardMaterial({ color: '#e8eef2', metalness: 0.5, roughness: 0.32 }),
  hill: new THREE.MeshStandardMaterial({ color: '#5f8a4f', roughness: 1, flatShading: true }),
  pine: new THREE.MeshStandardMaterial({ color: '#39694a', roughness: 0.95, flatShading: true }),
  pineLight: new THREE.MeshStandardMaterial({ color: '#4d7f55', roughness: 0.95, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: '#5d4533', roughness: 0.96, flatShading: true }),
  maple: [
    new THREE.MeshStandardMaterial({ color: '#d8402c', roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#e8682a', roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#efa231', roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#c22f28', roughness: 0.9, flatShading: true }),
  ],
} as const;

/** 低面數楓樹：紅、橙、黃三色樹冠層層堆疊。 */
export function BeppuMaple({ position, scale = 1, tone = 0 }: { position: [number, number, number]; scale?: number; tone?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.3, 0]} material={BEPPU_MATERIALS.trunk}><cylinderGeometry args={[0.07, 0.11, 0.6, 5]} /></mesh>
    <mesh position={[0, 0.84, 0]} material={BEPPU_MATERIALS.maple[tone % 4]}><icosahedronGeometry args={[0.5, 0]} /></mesh>
    <mesh position={[0.27, 1.08, 0.08]} material={BEPPU_MATERIALS.maple[(tone + 1) % 4]}><dodecahedronGeometry args={[0.33, 0]} /></mesh>
    <mesh position={[-0.24, 1.02, -0.12]} material={BEPPU_MATERIALS.maple[(tone + 2) % 4]}><dodecahedronGeometry args={[0.29, 0]} /></mesh>
  </group>;
}

/** 低面數松樹：三層深綠錐體，與楓樹交錯點綴吊橋兩端。 */
export function BeppuPine({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.34, 0]} material={BEPPU_MATERIALS.trunk}><cylinderGeometry args={[0.07, 0.1, 0.68, 5]} /></mesh>
    <mesh position={[0, 0.86, 0]} material={BEPPU_MATERIALS.pine}><coneGeometry args={[0.42, 0.72, 6]} /></mesh>
    <mesh position={[0, 1.16, 0]} material={BEPPU_MATERIALS.pineLight}><coneGeometry args={[0.31, 0.58, 6]} /></mesh>
    <mesh position={[0, 1.4, 0]} material={BEPPU_MATERIALS.pine}><coneGeometry args={[0.2, 0.42, 6]} /></mesh>
  </group>;
}

/** 水面波紋圈：由石鳥居柱腳與泉池水面持續向外擴散。 */
export function WaterRipple({ position, radius = 0.45, phase = 0, color = '#dcfbff', speed = 0.28 }: { position: [number, number, number]; radius?: number; phase?: number; color?: string; speed?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = (clock.elapsedTime * speed + phase) % 1;
    mesh.current.scale.setScalar(0.55 + t * 1.7);
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - t);
  });
  return <mesh ref={mesh} position={position} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[radius * 0.84, radius, 26]} />
    <meshBasicMaterial color={color} transparent opacity={0.4} depthWrite={false} toneMapped={false} />
  </mesh>;
}

export type MistPuff = { x: number; y: number; z: number; scale: number; phase: number };

/** 金鱗湖晨霧的雲團分佈（以湖心為原點）。 */
export const KINRIN_MIST_PUFFS: MistPuff[] = [
  { x: -1.25, y: 0.74, z: -0.85, scale: 0.95, phase: 0.2 },
  { x: 0.85, y: 0.82, z: 0.45, scale: 0.82, phase: 1.1 },
  { x: -0.2, y: 0.9, z: 0.95, scale: 0.74, phase: 2.0 },
  { x: 1.35, y: 0.78, z: -0.6, scale: 0.88, phase: 2.7 },
  { x: -1.5, y: 0.86, z: 0.55, scale: 0.7, phase: 3.4 },
  { x: 0.4, y: 0.94, z: -1.2, scale: 0.78, phase: 4.1 },
  { x: 1.05, y: 0.8, z: 1.1, scale: 0.66, phase: 4.8 },
];

/** 晨霧：數團半透明白霧貼著湖面緩緩飄移。 */
export function DriftingMist({ puffs, opacity = 0.15 }: { puffs: MistPuff[]; opacity?: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    puffs.forEach((puff, index) => {
      const mesh = refs.current[index];
      if (!mesh) return;
      mesh.position.set(
        puff.x + Math.sin(t * 0.15 + puff.phase) * 0.55,
        puff.y + Math.sin(t * 0.24 + puff.phase * 1.7) * 0.07,
        puff.z + Math.cos(t * 0.12 + puff.phase * 1.3) * 0.45,
      );
      const breathe = puff.scale * (0.9 + Math.sin(t * 0.3 + puff.phase * 2.1) * 0.12);
      mesh.scale.set(breathe * 1.7, breathe * 0.42, breathe * 1.7);
    });
  });
  return <group>
    {puffs.map((puff, index) => <mesh key={`mist-${index}`} ref={(mesh) => { refs.current[index] = mesh; }} position={[puff.x, puff.y, puff.z]}>
      <sphereGeometry args={[0.5, 10, 7]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.18} transparent opacity={opacity} roughness={1} depthWrite={false} />
    </mesh>)}
  </group>;
}

/** 溫泉白煙：泉池上方持續升起、膨脹並淡出的飽滿白色蒸氣雲團。 */
export function JigokuSteam({ radius = 2, count = 12, height = 2.7, speed = 0.16 }: { radius?: number; count?: number; height?: number; speed?: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const puffs = useMemo(() => Array.from({ length: count }, (_, index) => ({
    angle: index * 2.39996,
    distance: radius * (0.18 + ((index * 7) % 11) / 24),
    phase: (index * 0.37) % 1,
    scale: 0.34 + (index % 4) * 0.1,
    drift: 0.8 + (index % 3) * 0.25,
  })), [count, radius]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    puffs.forEach((puff, index) => {
      const mesh = refs.current[index];
      if (!mesh) return;
      const life = (puff.phase + t * speed) % 1;
      mesh.position.set(
        Math.cos(puff.angle + life * puff.drift) * puff.distance,
        0.12 + life * height,
        Math.sin(puff.angle + life * puff.drift) * puff.distance,
      );
      mesh.scale.setScalar(puff.scale * (0.6 + life * 1.7));
      (mesh.material as THREE.MeshStandardMaterial).opacity = 0.4 * Math.sin(Math.PI * Math.min(1, life * 1.12));
    });
  });
  return <group>
    {puffs.map((_, index) => <mesh key={`steam-${index}`} ref={(mesh) => { refs.current[index] = mesh; }}>
      <sphereGeometry args={[0.5, 10, 7]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.28} transparent opacity={0.32} roughness={1} depthWrite={false} />
    </mesh>)}
  </group>;
}

/** 金鱗湖湖面：以十二段半徑起伏的樣條曲線構成不規則圓弧形湖岸。 */
export const KINRIN_LAKE_GEOMETRY = (() => {
  const { radius } = BEPPU_KINRIN_LAKE;
  const make = (scale: number) => {
    const wobble = [1, 0.93, 1.06, 0.88, 1.0, 1.07, 0.9, 1.02, 0.94, 1.08, 0.91, 1.03];
    const points = wobble.map((factor, index) => {
      const angle = (index / wobble.length) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(angle) * factor * radius * scale, Math.sin(angle) * factor * radius * scale);
    });
    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    shape.splineThru([...points.slice(1), points[0]]);
    return new THREE.ShapeGeometry(shape);
  };
  return { shore: make(1.16), shallow: make(1.05), water: make(1), deep: make(0.7) };
})();

/** 海地獄泉池水面：以十四段半徑起伏的樣條構成不規則天然泉池。 */
export const UMI_JIGOKU_GEOMETRY = (() => {
  const { radius } = BEPPU_POOL;
  const make = (scale: number) => {
    const wobble = [1, 0.95, 1.04, 0.93, 1.0, 1.06, 0.94, 1.02, 0.92, 1.05, 0.96, 1.01, 0.98, 1.03];
    const points = wobble.map((factor, index) => {
      const angle = (index / wobble.length) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(angle) * factor * radius * scale, Math.sin(angle) * factor * radius * scale);
    });
    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    shape.splineThru([...points.slice(1), points[0]]);
    return new THREE.ShapeGeometry(shape);
  };
  return { foam: make(1.04), base: make(1), mid: make(0.86), inner: make(0.56), milk: make(0.94) };
})();

/** 湖中石鳥居：深灰色花崗岩、柱腳浸在水中並泛起漣漪。 */
export function KinrinStoneTorii({ position, scale = 1, rotation = 0 }: { position: [number, number, number]; scale?: number; rotation?: number }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    {[-0.92, 0.92].map((x) => <group key={`pillar-${x}`} position={[x, 0, 0]}>
      <mesh position={[0, -0.08, 0]} material={BEPPU_MATERIALS.stoneDark}><cylinderGeometry args={[0.22, 0.26, 0.26, 6]} /></mesh>
      <mesh position={[0, 0.66, 0]} castShadow material={BEPPU_MATERIALS.stone}><cylinderGeometry args={[0.11, 0.15, 1.52, 6]} /></mesh>
      <WaterRipple position={[0, 0.05, 0]} radius={0.4} phase={x > 0 ? 0.15 : 0.6} speed={0.22} />
    </group>)}
    <mesh position={[0, 1.12, 0]} material={BEPPU_MATERIALS.stoneLight}><boxGeometry args={[1.94, 0.13, 0.22]} /></mesh>
    <mesh position={[0, 1.66, 0]} rotation={[0, 0, 0.03]} material={BEPPU_MATERIALS.stone}><boxGeometry args={[2.5, 0.17, 0.34]} /></mesh>
    <mesh position={[0, 1.54, 0]} material={BEPPU_MATERIALS.stoneDark}><boxGeometry args={[2.16, 0.08, 0.28]} /></mesh>
    <mesh position={[0, 1.33, 0.05]} material={BEPPU_MATERIALS.stoneDark}><boxGeometry args={[0.24, 0.3, 0.08]} /></mesh>
  </group>;
}

/** 湯布院・金鱗湖：寬闊的藍綠湖泊、湖中石鳥居、環湖楓林與晨霧。 */
export function KinrinLake({ night = false }: { night?: boolean }) {
  return <group position={[BEPPU_KINRIN_LAKE.x, ISLAND_SURFACE_Y, BEPPU_KINRIN_LAKE.z]}>
    {/* 湖岸淺灘 */}
    <mesh geometry={KINRIN_LAKE_GEOMETRY.shore} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow material={BEPPU_MATERIALS.sand} />
    {/* 清澈藍綠湖水：外淺內深三層堆疊出透亮水色 */}
    <mesh geometry={KINRIN_LAKE_GEOMETRY.shallow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]}>
      <meshStandardMaterial color="#79cfc0" emissive={night ? '#124c52' : '#0f3f42'} emissiveIntensity={night ? 0.5 : 0.18} roughness={0.14} metalness={0.25} />
    </mesh>
    <mesh geometry={KINRIN_LAKE_GEOMETRY.water} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
      <meshStandardMaterial color="#3f9e98" emissive={night ? '#155a63' : '#123f46'} emissiveIntensity={night ? 0.55 : 0.22} roughness={0.12} metalness={0.3} />
    </mesh>
    <mesh geometry={KINRIN_LAKE_GEOMETRY.deep} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.034, 0]}>
      <meshStandardMaterial color="#2f8a8c" emissive={night ? '#0e4650' : '#0d3238'} emissiveIntensity={night ? 0.5 : 0.18} roughness={0.1} metalness={0.32} transparent opacity={0.5} depthWrite={false} />
    </mesh>
    {/* 湖面波紋 */}
    <WaterRipple position={[0.65, 0.05, 0.2]} radius={0.7} phase={0.1} speed={0.16} />
    <WaterRipple position={[-0.9, 0.05, -0.45]} radius={0.55} phase={0.55} speed={0.13} />
    <WaterRipple position={[0.2, 0.05, -1.1]} radius={0.5} phase={0.8} speed={0.18} />
    {/* 湖中偏岸的深灰色石造鳥居 */}
    <KinrinStoneTorii
      position={[BEPPU_KINRIN_TORII.x - BEPPU_KINRIN_LAKE.x, 0, BEPPU_KINRIN_TORII.z - BEPPU_KINRIN_LAKE.z]}
      scale={BEPPU_KINRIN_TORII.scale}
      rotation={0.12}
    />
    {/* 岸邊岩石 */}
    {Array.from({ length: 14 }, (_, index) => {
      const angle = index * 2.39996;
      const distance = BEPPU_KINRIN_LAKE.radius * (1.02 + (index % 3) * 0.05);
      return <mesh
        key={`lake-rock-${index}`}
        position={[Math.cos(angle) * distance, 0.05, Math.sin(angle) * distance]}
        rotation={[index, index * 0.7, 0]}
        scale={[0.22 + (index % 3) * 0.06, 0.16 + (index % 2) * 0.05, 0.2 + (index % 4) * 0.04]}
        material={index % 3 === 0 ? BEPPU_MATERIALS.rockGrey : BEPPU_MATERIALS.stoneLight}
      >
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>;
    })}
    {/* 湖畔蘆葦 */}
    {Array.from({ length: 10 }, (_, index) => {
      const angle = index * 0.63 + 0.4;
      const distance = BEPPU_KINRIN_LAKE.radius * 1.08;
      const height = 0.34 + (index % 3) * 0.09;
      return <group key={`reed-${index}`} position={[Math.cos(angle) * distance, 0.02, Math.sin(angle) * distance]}>
        <mesh position={[0, height / 2, 0]} rotation={[0, 0, Math.sin(index) * 0.12]} material={BEPPU_MATERIALS.bambooDark}>
          <cylinderGeometry args={[0.012, 0.016, height, 4]} />
        </mesh>
        <mesh position={[0, height, 0]} material={BEPPU_MATERIALS.bamboo}><cylinderGeometry args={[0.02, 0.02, 0.1, 5]} /></mesh>
      </group>;
    })}
    {/* 晨霧 */}
    <DriftingMist puffs={KINRIN_MIST_PUFFS} />
  </group>;
}

/** 別府・海地獄：乳白蒂芬妮藍泉池、火山巨石池緣、竹竿溫泉蛋與濃密白煙。 */
export function UmiJigokuPool({ night = false }: { night?: boolean }) {
  const radius = BEPPU_POOL.radius;
  const boulders = useMemo(() => Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2 + (index % 3) * 0.06;
    const distance = radius + 0.02 + ((index * 7) % 5) * 0.1;
    return {
      x: Math.cos(angle) * distance,
      z: Math.sin(angle) * distance,
      size: 0.22 + ((index * 3) % 6) * 0.055,
      y: 0.1 + (index % 3) * 0.045,
      rotation: index * 1.17,
    };
  }), [radius]);
  // 竹竿架在池畔巨石上，竿身朝泉池中心斜伸，籃子剛好懸在泉池水面上方。
  const centerLength = Math.hypot(BEPPU_POOL.x, BEPPU_POOL.z);
  const shoreX = -BEPPU_POOL.x / centerLength;
  const shoreZ = -BEPPU_POOL.z / centerLength;
  const poleYaw = Math.atan2(-shoreX, -shoreZ);
  const baseDistance = radius + 0.32;
  return <group position={[BEPPU_POOL.x, ISLAND_SURFACE_Y, BEPPU_POOL.z]}>
    {/* 泉池：乳白泡沫池緣、亮藍外圈與蒂芬妮藍內圈 */}
    <mesh geometry={UMI_JIGOKU_GEOMETRY.foam} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
      <meshBasicMaterial color="#eafcff" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.base} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]} receiveShadow>
      <meshStandardMaterial color="#1d9fd6" emissive={night ? '#0e7490' : '#0369a1'} emissiveIntensity={night ? 0.9 : 0.26} roughness={0.12} metalness={0.2} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.mid} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
      <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={night ? 0.8 : 0.24} roughness={0.1} metalness={0.15} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.inner} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 0]}>
      <meshStandardMaterial color="#4cc9e0" emissive="#22d3ee" emissiveIntensity={night ? 0.8 : 0.26} roughness={0.08} metalness={0.12} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.milk} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <meshBasicMaterial color="#e6fbff" transparent opacity={0.1} depthWrite={false} toneMapped={false} />
    </mesh>
    {/* 乳白礦物泉的柔白漩渦 */}
    <mesh position={[0.5, 0.044, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius * 0.3, 20]} />
      <meshBasicMaterial color="#f2feff" transparent opacity={0.1} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[-0.6, 0.044, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius * 0.2, 18]} />
      <meshBasicMaterial color="#f2feff" transparent opacity={0.07} depthWrite={false} toneMapped={false} />
    </mesh>
    <WaterRipple position={[0.2, 0.05, 0.1]} radius={0.45} phase={0.2} speed={0.14} />
    <WaterRipple position={[-0.6, 0.05, -0.3]} radius={0.36} phase={0.7} speed={0.11} />
    {/* 深褐與黑灰色不規則火山巨石圍成天然池緣 */}
    {boulders.map((rock, index) => <mesh
      key={`pool-rock-${index}`}
      position={[rock.x, rock.y, rock.z]}
      rotation={[rock.rotation * 0.4, rock.rotation, rock.rotation * 0.2]}
      scale={[rock.size, rock.size * 0.78, rock.size * 0.92]}
      material={index % 3 === 0 ? BEPPU_MATERIALS.rockCharcoal : index % 3 === 1 ? BEPPU_MATERIALS.rockBrown : BEPPU_MATERIALS.rockGrey}
      castShadow
    >
      <dodecahedronGeometry args={[1, 0]} />
    </mesh>)}
    {/* 招牌竹竿溫泉蛋 */}
    <group position={[shoreX * baseDistance, 0, shoreZ * baseDistance]} rotation={[0, poleYaw, 0]}>
      <mesh position={[0, 0.24, -0.18]} rotation={[0.2, 0.4, 0.1]} scale={[0.62, 0.46, 0.56]} material={BEPPU_MATERIALS.rockBrown} castShadow>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.4, 0.16, -0.45]} rotation={[0.1, 1.1, 0.2]} scale={[0.4, 0.3, 0.36]} material={BEPPU_MATERIALS.rockCharcoal}>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0, 0.92, 1.15]} rotation={[1.144, 0, 0]} material={BEPPU_MATERIALS.bamboo} castShadow>
        <cylinderGeometry args={[0.034, 0.052, 2.42, 6]} />
      </mesh>
      {[[0.72, 0.71], [1.02, 1.37], [1.27, 1.92]].map(([y, z], index) => <mesh key={`bamboo-node-${index}`} position={[0, y, z]} rotation={[1.144, 0, 0]} material={BEPPU_MATERIALS.bambooDark}>
        <cylinderGeometry args={[0.056, 0.056, 0.045, 6]} />
      </mesh>)}
      {/* 垂吊細繩與竹籃 */}
      <mesh position={[0, 1.145, 2.25]} material={BEPPU_MATERIALS.rope}>
        <cylinderGeometry args={[0.012, 0.012, 0.55, 4]} />
      </mesh>
      <group position={[0, 0.82, 2.25]}>
        <mesh material={BEPPU_MATERIALS.bamboo}>
          <cylinderGeometry args={[0.16, 0.13, 0.14, 8, 1, true]} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} material={BEPPU_MATERIALS.bambooDark}>
          <torusGeometry args={[0.16, 0.018, 4, 10]} />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={BEPPU_MATERIALS.bambooDark}>
          <circleGeometry args={[0.13, 8]} />
        </mesh>
        {[[0.06, 0.03], [-0.06, -0.03], [0, 0.02]].map(([x, z], index) => <mesh key={`egg-${index}`} position={[x, 0.07 + index * 0.02, z]} material={BEPPU_MATERIALS.egg}>
          <sphereGeometry args={[0.055, 8, 6]} />
        </mesh>)}
      </group>
    </group>
    {/* 濃密溫泉白煙 */}
    <JigokuSteam radius={radius * 0.85} count={12} height={2.7} />
  </group>;
}

/** 橋下深藍溪流帶：貫穿兩座橋頭山丘之間的溪谷。 */
export function BeppuGorgeStream({ night = false }: { night?: boolean }) {
  const { x, halfWidth, startZ, endZ } = BEPPU_STREAM;
  const length = startZ - endZ;
  const centerZ = (startZ + endZ) / 2;
  return <group>
    <mesh position={[x, ISLAND_SURFACE_Y + 0.006, centerZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[halfWidth * 2.4, length]} />
      <meshStandardMaterial color="#5b5f52" roughness={1} flatShading />
    </mesh>
    <mesh position={[x, ISLAND_SURFACE_Y + 0.014, centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[halfWidth * 2, length]} />
      <meshStandardMaterial color="#1d3f63" emissive={night ? '#0b2a4a' : '#0a2340'} emissiveIntensity={night ? 0.8 : 0.3} roughness={0.12} metalness={0.35} />
    </mesh>
    <mesh position={[x, ISLAND_SURFACE_Y + 0.02, centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[halfWidth * 0.7, length]} />
      <meshBasicMaterial color="#4d9bd6" transparent opacity={0.35} depthWrite={false} toneMapped={false} />
    </mesh>
    {Array.from({ length: 16 }, (_, index) => {
      const side = index % 2 ? 1 : -1;
      const z = startZ - (length * (Math.floor(index / 2) + 0.5)) / 8;
      return <mesh
        key={`stream-rock-${index}`}
        position={[x + side * (halfWidth + 0.16), ISLAND_SURFACE_Y + 0.05, z]}
        rotation={[index, index * 0.8, 0]}
        scale={[0.2, 0.14, 0.22]}
        material={index % 3 ? BEPPU_MATERIALS.rockGrey : BEPPU_MATERIALS.stoneLight}
      >
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>;
    })}
    {Array.from({ length: 6 }, (_, index) => <mesh key={`stream-glint-${index}`} position={[x + (index % 2 ? 0.24 : -0.24), ISLAND_SURFACE_Y + 0.024, startZ - 0.7 - index * 1.1]} rotation={[-Math.PI / 2, 0, index * 0.6]}>
      <planeGeometry args={[0.42, 0.1]} />
      <meshBasicMaterial color="#bfe8ff" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

/** 別府島的石板參道：由入口廣場放射到金鱗湖、海地獄與吊橋。 */
export function BeppuStonePath({ from, to, width = 0.66 }: { from: [number, number]; to: [number, number]; width?: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  const stones = Math.max(2, Math.round(length / 0.55));
  return <group position={[(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    {Array.from({ length: stones }, (_, index) => {
      const t = (index + 0.5) / stones;
      return <mesh key={`path-stone-${index}`} position={[0, ISLAND_SURFACE_Y + 0.012, (t - 0.5) * length]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, length / stones - 0.05]} />
        <meshStandardMaterial color={index % 2 ? '#b3a894' : '#a89d88'} roughness={1} flatShading />
      </mesh>;
    })}
  </group>;
}

/** 吊橋的橋板、主纜、吊索與護欄：全部由 BEPPU_BRIDGE 常數推算，與行走高度同源。 */
export const BEPPU_BRIDGE_PARTS = (() => {
  const { length, deckWidth, plankThickness, towerHeight } = BEPPU_BRIDGE;
  const halfLength = length / 2;
  const halfWidth = deckWidth / 2;
  const towerZ = halfWidth + 0.08;
  const deckY = (x: number) => beppuBridgeDeckY((x + halfLength) / length);
  const cableTopY = towerHeight - 0.2;
  const cableMidY = deckY(0) + 0.42;
  const cableY = (x: number) => cableMidY + (cableTopY - cableMidY) * (Math.abs(x) / halfLength) ** 2;
  const plankCount = 15;
  return {
    halfLength,
    halfWidth,
    towerZ,
    towerHeight,
    plankThickness,
    cableTopY,
    deckY,
    planks: Array.from({ length: plankCount }, (_, index) => {
      const x = -halfLength + (length / plankCount) * (index + 0.5);
      return { x, y: deckY(x) };
    }),
    plankWidth: length / plankCount - 0.03,
    cables: [-towerZ, towerZ].map((z) => new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, index) => {
        const x = -halfLength + (length * index) / 14;
        return new THREE.Vector3(x, cableY(x), z);
      })),
      40,
      0.024,
      4,
      false,
    )),
    hangers: Array.from({ length: 11 }, (_, index) => -halfLength + (length * (index + 0.5)) / 11).flatMap((x) => [-towerZ, towerZ].map((z) => {
      const top = cableY(x);
      const bottom = deckY(x) + 0.12;
      return { x, z, y: (top + bottom) / 2, height: Math.max(0.08, top - bottom) };
    })),
    handRails: [-1, 1].map((side) => new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, index) => {
        const x = -halfLength + (length * index) / 8;
        return new THREE.Vector3(x, deckY(x) + 0.42, side * (halfWidth - 0.04));
      })),
      24,
      0.014,
      4,
      false,
    )),
    railPosts: Array.from({ length: 7 }, (_, index) => -halfLength + (length * (index + 0.5)) / 7).flatMap((x) => [-1, 1].map((side) => ({
      x,
      z: side * (halfWidth - 0.04),
      bottom: deckY(x),
      height: 0.42,
    }))),
  };
})();

/** 橋頭緩坡山丘的旋轉體：剖面與 beppuBridgeHillHeight 完全一致，角色走在丘面上不會浮空。 */
export const BEPPU_HILL_GEOMETRY = (() => {
  const { hillRadius } = BEPPU_BRIDGE;
  const steps = 7;
  const points: THREE.Vector2[] = [];
  for (let index = 0; index <= steps; index += 1) {
    const distance = hillRadius * (1 - index / steps);
    points.push(new THREE.Vector2(distance, beppuBridgeHillHeight(distance) - ISLAND_SURFACE_Y));
  }
  return new THREE.LatheGeometry(points, 14);
})();

/** 九重夢大吊橋：銀白雙主塔、細緻垂直吊索、木質橋板與兩端楓林小山丘。 */
export function SuspensionBridge({ night = false }: { night?: boolean }) {
  const { halfLength, towerZ, towerHeight, cableTopY, planks, plankWidth, cables, hangers, handRails, railPosts } = BEPPU_BRIDGE_PARTS;
  return <group position={[BEPPU_BRIDGE.x, ISLAND_SURFACE_Y, BEPPU_BRIDGE.z]}>
    {/* 橋頭緩坡山丘 */}
    {[-1, 1].map((side) => <mesh key={`hill-${side}`} geometry={BEPPU_HILL_GEOMETRY} material={BEPPU_MATERIALS.hill} position={[side * halfLength, 0, 0]} receiveShadow castShadow />)}
    {/* 木質橋板 */}
    {planks.map((plank, index) => <mesh key={`plank-${index}`} position={[plank.x, plank.y, 0]} castShadow receiveShadow>
      <boxGeometry args={[plankWidth, BEPPU_BRIDGE.plankThickness, BEPPU_BRIDGE.deckWidth]} />
      <meshStandardMaterial color={index % 2 ? '#a9773f' : '#b98652'} roughness={0.92} flatShading />
    </mesh>)}
    {/* 兩側細緻護欄 */}
    {handRails.map((geometry, index) => <mesh key={`handrail-${index}`} geometry={geometry} material={BEPPU_MATERIALS.steelDark} />)}
    {railPosts.map((post, index) => <mesh key={`railpost-${index}`} position={[post.x, post.bottom + post.height / 2, post.z]} material={BEPPU_MATERIALS.steelDark}>
      <cylinderGeometry args={[0.012, 0.012, post.height, 4]} />
    </mesh>)}
    {/* 雙主塔：淺灰色鋼柱、塔頂橫樑與斜撐 */}
    {[-1, 1].map((side) => {
      const towerX = side * halfLength;
      const baseMid = (getBeppuTerrainHeight(BEPPU_BRIDGE.x + towerX, BEPPU_BRIDGE.z - towerZ) + getBeppuTerrainHeight(BEPPU_BRIDGE.x + towerX, BEPPU_BRIDGE.z + towerZ)) / 2 - ISLAND_SURFACE_Y;
      return <group key={`tower-${side}`} position={[towerX, 0, 0]}>
        {[-towerZ, towerZ].map((z) => {
          const base = getBeppuTerrainHeight(BEPPU_BRIDGE.x + towerX, BEPPU_BRIDGE.z + z) - ISLAND_SURFACE_Y;
          const height = towerHeight - base;
          return <group key={`leg-${z}`} position={[0, base, z]}>
            <mesh position={[0, height / 2, 0]} material={BEPPU_MATERIALS.steel} castShadow>
              <boxGeometry args={[0.1, height, 0.1]} />
            </mesh>
            <mesh position={[0, 0.08, 0]} material={BEPPU_MATERIALS.stoneDark}><boxGeometry args={[0.26, 0.16, 0.26]} /></mesh>
            <mesh position={[0, height - 0.34, 0]} material={BEPPU_MATERIALS.steelDark}><boxGeometry args={[0.16, 0.68, 0.16]} /></mesh>
          </group>;
        })}
        <mesh position={[0, cableTopY, 0]} material={BEPPU_MATERIALS.steel} castShadow><boxGeometry args={[0.14, 0.11, towerZ * 2 + 0.24]} /></mesh>
        {/* 塔身中段橫樑，讓雙柱構成像日式鋼塔的 H 形 */}
        <mesh position={[0, (baseMid + cableTopY) / 2, 0]} material={BEPPU_MATERIALS.steelDark}><boxGeometry args={[0.08, 0.07, towerZ * 2 + 0.1]} /></mesh>
        <mesh position={[0, cableTopY + 0.1, 0]} material={BEPPU_MATERIALS.steelDark}><boxGeometry args={[0.18, 0.05, 0.18]} /></mesh>
      </group>;
    })}
    {/* 下垂主纜與垂直吊索 */}
    {cables.map((geometry, index) => <mesh key={`cable-${index}`} geometry={geometry} material={BEPPU_MATERIALS.cable} />)}
    {hangers.map((hanger, index) => <mesh key={`hanger-${index}`} position={[hanger.x, hanger.y, hanger.z]} material={BEPPU_MATERIALS.cable}>
      <cylinderGeometry args={[0.009, 0.009, hanger.height, 4]} />
    </mesh>)}
    {night && [-1, 1].map((side) => <mesh key={`bridge-lamp-${side}`} position={[side * halfLength, cableTopY + 0.26, 0]}>
      <sphereGeometry args={[0.08, 6, 5]} />
      <meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} />
    </mesh>)}
  </group>;
}

/** 授受與使役被動島：入口紅鳥居（+Z）、海地獄（-Z）、金鱗湖（-X）與九重夢大吊橋（+X）分據四方。 */
/** 授受與使役被動島：金鱗湖（西）、海地獄（西北）、九重夢大吊橋（東北）與入口紅鳥居（+Z）。 */
export function BeppuJigokuLandmark({ night }: { night: boolean }) {
  return <group>
    <Torii position={[BEPPU_TORII.x, ISLAND_SURFACE_Y, BEPPU_TORII.z]} scale={1.05} />
    <BeppuStonePath from={[0, 4.7]} to={[0.3, 1.4]} />
    <BeppuStonePath from={[0.3, 1.4]} to={BEPPU_KINRIN_SPOT} />
    <BeppuStonePath from={[0.3, 1.4]} to={BEPPU_POOL_SPOT} />
    <BeppuStonePath from={[0.3, 1.4]} to={[2.3, -0.6]} />
    <KinrinLake night={night} />
    <UmiJigokuPool night={night} />
    <BeppuGorgeStream night={night} />
    <SuspensionBridge night={night} />
    {/* 環湖楓林 */}
    {BEPPU_KINRIN_MAPLES.map((tree, index) => <BeppuMaple
      key={`kinrin-maple-${index}`}
      position={[tree.x, ISLAND_SURFACE_Y, tree.z]}
      scale={tree.scale}
      tone={index}
    />)}
    {/* 吊橋兩端的楓樹與松樹：樹根貼合橋頭山丘高度 */}
    {BEPPU_BRIDGE_TREES.map((tree, index) => tree.kind === 'maple'
      ? <BeppuMaple key={`bridge-maple-${index}`} position={[tree.x, getBeppuTerrainHeight(tree.x, tree.z), tree.z]} scale={tree.scale} tone={index + 1} />
      : <BeppuPine key={`bridge-pine-${index}`} position={[tree.x, getBeppuTerrainHeight(tree.x, tree.z), tree.z]} scale={tree.scale} />)}
  </group>;
}
