'use client';

/**
 * 沖繩街景的可重用幾何模型。
 *
 * 全部使用 Three.js 內建基本幾何體，不載入外部模型。世界地圖上的小地標
 * 與旅行島內的大街景共用同一批模型，避免兩套美術。
 */

import * as THREE from 'three';

const TILE = '#a83a2a';
const TILE_DARK = '#8d2f22';
const WALL = '#f2e7d2';
const CORAL = '#d9cbb2';
const WOOD = '#6b4a35';

export function OkinawaHouse({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  roofColor = TILE,
  wallColor = WALL,
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
  roofColor?: string;
  wallColor?: string;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {/* 珊瑚石基壇 */}
    <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
      <boxGeometry args={[2.5, 0.2, 1.9]} />
      <meshStandardMaterial color={CORAL} roughness={0.95} />
    </mesh>
    {/* 白牆與木格窗 */}
    <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.2, 1.16, 1.6]} />
      <meshStandardMaterial color={wallColor} roughness={0.9} />
    </mesh>
    <mesh position={[0.45, 0.7, 0.81]}>
      <boxGeometry args={[0.62, 0.58, 0.03]} />
      <meshStandardMaterial color="#3c2d22" roughness={0.8} />
    </mesh>
    {[0.25, 0.45, 0.65].map((x) => <mesh key={`mado-${x}`} position={[x, 0.7, 0.83]}>
      <boxGeometry args={[0.035, 0.56, 0.02]} />
      <meshStandardMaterial color={WOOD} roughness={0.8} />
    </mesh>)}
    {/* 木門、門框與石階 */}
    <mesh position={[-0.58, 0.7, 0.805]}>
      <boxGeometry args={[0.6, 1.0, 0.04]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.85} />
    </mesh>
    <mesh position={[-0.58, 0.7, 0.83]}>
      <boxGeometry args={[0.48, 0.88, 0.03]} />
      <meshStandardMaterial color="#8a5632" roughness={0.8} />
    </mesh>
    <mesh position={[-0.4, 0.66, 0.85]}>
      <sphereGeometry args={[0.028, 8, 6]} />
      <meshStandardMaterial color="#e8c26a" metalness={0.55} roughness={0.35} />
    </mesh>
    <mesh position={[-0.58, 0.06, 0.95]} receiveShadow>
      <boxGeometry args={[0.72, 0.12, 0.3]} />
      <meshStandardMaterial color="#c9bda6" roughness={0.98} />
    </mesh>
    {/* 紅瓦屋頂：兩片斜屋面＋屋脊 */}
    <mesh position={[0, 1.5, -0.48]} rotation={[0.5, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.6, 0.14, 1.1]} />
      <meshStandardMaterial color={roofColor} roughness={0.75} />
    </mesh>
    <mesh position={[0, 1.5, 0.48]} rotation={[-0.5, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.6, 0.14, 1.1]} />
      <meshStandardMaterial color={roofColor} roughness={0.75} />
    </mesh>
    <mesh position={[0, 1.76, 0]} castShadow>
      <boxGeometry args={[2.72, 0.12, 0.16]} />
      <meshStandardMaterial color={TILE_DARK} roughness={0.7} />
    </mesh>
    {[-1.15, 1.15].map((x) => <mesh key={`roof-end-${x}`} position={[x, 1.42, 0]}>
      <boxGeometry args={[0.1, 0.5, 1.9]} />
      <meshStandardMaterial color={TILE_DARK} roughness={0.78} />
    </mesh>)}
    {/* 屋簷下的木樑與燈籠 */}
    <mesh position={[0, 1.28, 0.88]}>
      <boxGeometry args={[2.3, 0.08, 0.08]} />
      <meshStandardMaterial color={WOOD} roughness={0.85} />
    </mesh>
    <mesh position={[0.72, 1.06, 0.9]}>
      <sphereGeometry args={[0.11, 10, 8]} />
      <meshStandardMaterial color="#ffe1a8" emissive="#ffb44d" emissiveIntensity={0.5} roughness={0.6} />
    </mesh>
    {/* 屋頂石獅子 */}
    <Shisa position={[0, 1.86, 0]} scale={0.42} rotation={Math.PI} />
  </group>;
}

export function Shisa({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  color = '#cdbba0',
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
  color?: string;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.16, 0.2, 0.24, 8]} />
      <meshStandardMaterial color={color} roughness={0.92} />
    </mesh>
    <mesh position={[0, 0.36, 0.02]} castShadow>
      <sphereGeometry args={[0.22, 12, 10]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
    {[-0.085, 0.085].map((x) => <mesh key={`shisa-eye-${x}`} position={[x, 0.4, 0.18]}>
      <sphereGeometry args={[0.045, 8, 6]} />
      <meshStandardMaterial color="#f7f1e3" roughness={0.6} />
    </mesh>)}
    {[-0.085, 0.085].map((x) => <mesh key={`shisa-pupil-${x}`} position={[x, 0.4, 0.218]}>
      <sphereGeometry args={[0.02, 6, 6]} />
      <meshStandardMaterial color="#201812" />
    </mesh>)}
    <mesh position={[0, 0.31, 0.19]}>
      <boxGeometry args={[0.14, 0.06, 0.03]} />
      <meshStandardMaterial color="#3a2418" roughness={0.8} />
    </mesh>
    {[-0.14, 0.14].map((x) => <mesh key={`shisa-ear-${x}`} position={[x, 0.53, 0]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]}>
      <coneGeometry args={[0.06, 0.14, 4]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>)}
  </group>;
}

export function Hibiscus({ position = [0, 0, 0], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.26, 0]} castShadow>
      <dodecahedronGeometry args={[0.34, 0]} />
      <meshStandardMaterial color="#4f7d3a" roughness={0.95} flatShading />
    </mesh>
    {[[-0.22, 0.4, 0.16], [0.24, 0.36, 0.12], [0.02, 0.5, -0.16], [-0.12, 0.52, 0.24]].map(([x, y, z], index) => <group key={`hibiscus-${index}`} position={[x, y, z]}>
      {[0, 1, 2, 3, 4].map((petal) => {
        const angle = (petal / 5) * Math.PI * 2;
        return <mesh key={petal} position={[Math.cos(angle) * 0.07, Math.sin(angle) * 0.07, 0]} scale={[1, 1, 0.45]}>
          <sphereGeometry args={[0.075, 8, 6]} />
          <meshStandardMaterial color={index % 2 ? '#e33d5a' : '#f05a74'} roughness={0.65} />
        </mesh>;
      })}
      <mesh position={[0, 0, 0.03]}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <meshStandardMaterial color="#f6c844" roughness={0.6} />
      </mesh>
    </group>)}
  </group>;
}

export function PalmTree({ position = [0, 0, 0], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  const fronds = Array.from({ length: 7 }, (_, index) => {
    const angle = (index / 7) * Math.PI * 2;
    return { angle, tilt: 0.55 + (index % 2) * 0.12 };
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.9, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.15, 1.8, 6]} />
      <meshStandardMaterial color="#8a6240" roughness={0.95} flatShading />
    </mesh>
    {[0.5, 0.9, 1.3].map((y) => <mesh key={`palm-ring-${y}`} position={[0, y, 0]}>
      <torusGeometry args={[0.13, 0.015, 4, 10]} />
      <meshStandardMaterial color="#6f4d32" roughness={0.9} />
    </mesh>)}
    {fronds.map(({ angle, tilt }, index) => <mesh key={`frond-${index}`} position={[Math.cos(angle) * 0.5, 1.82 + Math.sin(index) * 0.04, Math.sin(angle) * 0.5]} rotation={[tilt * Math.cos(angle), -angle, tilt * Math.sin(angle)]} castShadow>
      <boxGeometry args={[1.1, 0.03, 0.24]} />
      <meshStandardMaterial color={index % 2 ? '#4f8a44' : '#65a052'} roughness={0.85} flatShading />
    </mesh>)}
    <mesh position={[0, 1.78, 0]}>
      <sphereGeometry args={[0.14, 8, 6]} />
      <meshStandardMaterial color="#7a5535" roughness={0.9} />
    </mesh>
  </group>;
}

export function CoralWall({
  position = [0, 0, 0],
  rotation = 0,
  length = 3,
  height = 0.75,
}: {
  position?: [number, number, number];
  rotation?: number;
  length?: number;
  height?: number;
}) {
  const blocks = Math.max(2, Math.round(length / 0.42));
  return <group position={position} rotation={[0, rotation, 0]}>
    {Array.from({ length: blocks }, (_, row) => (
      <mesh key={`coral-${row}`} position={[-length / 2 + 0.21 + row * 0.42, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, height, 0.3]} />
        <meshStandardMaterial color={row % 2 ? '#d9cbb2' : '#cdbda1'} roughness={0.98} />
      </mesh>
    ))}
    <mesh position={[0, height + 0.05, 0]} castShadow>
      <boxGeometry args={[length + 0.1, 0.1, 0.38]} />
      <meshStandardMaterial color="#bfae92" roughness={0.95} />
    </mesh>
  </group>;
}

export function VendingMachine({ position = [0, 0, 0], rotation = 0 }: { position?: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.7, 0]} castShadow>
      <boxGeometry args={[0.62, 1.35, 0.5]} />
      <meshStandardMaterial color="#d7e2e6" roughness={0.55} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.94, 0.26]}>
      <boxGeometry args={[0.48, 0.66, 0.03]} />
      <meshStandardMaterial color="#9fd8ff" emissive="#7cc6fe" emissiveIntensity={0.4} roughness={0.3} />
    </mesh>
    {[0.28, 0.06].map((y) => <mesh key={`vending-row-${y}`} position={[0, y + 0.94, 0.28]}>
      <boxGeometry args={[0.4, 0.05, 0.02]} />
      <meshStandardMaterial color="#3b4b55" />
    </mesh>)}
    <mesh position={[0, 0.18, 0.26]}>
      <boxGeometry args={[0.3, 0.14, 0.03]} />
      <meshStandardMaterial color="#2b3439" />
    </mesh>
  </group>;
}

export function OkinawaAwning({ position = [0, 0, 0], rotation = 0, width = 2.4 }: { position?: [number, number, number]; rotation?: number; width?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {Array.from({ length: 8 }, (_, index) => <mesh key={`awning-${index}`} position={[-width / 2 + (index + 0.5) * (width / 8), 1.9, 0]} rotation={[0.22, 0, 0]}>
      <boxGeometry args={[width / 8, 0.04, 0.9]} />
      <meshStandardMaterial color={index % 2 ? '#f4ead8' : '#d94a38'} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

/** 第 4 關：紅瓦街角的沖繩そば攤。 */
export function SobaStand({ position = [0, 0, 0], rotation = 0 }: { position?: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.9, 0.12, 0.82]} />
      <meshStandardMaterial color={WOOD} roughness={0.9} />
    </mesh>
    {[[-0.72, -0.26], [0.72, -0.26], [-0.72, 0.26], [0.72, 0.26]].map(([x, z], index) => <mesh key={`soba-leg-${index}`} position={[x, 0.21, z]} castShadow>
      <cylinderGeometry args={[0.045, 0.055, 0.42, 6]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 0.77, -0.3]} castShadow>
      <boxGeometry args={[1.7, 0.55, 0.1]} />
      <meshStandardMaterial color="#f2e7d2" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.08, -0.3]}>
      <boxGeometry args={[1.5, 0.24, 0.03]} />
      <meshStandardMaterial color="#b83f32" roughness={0.8} />
    </mesh>
    {[-0.45, 0, 0.45].map((x) => <mesh key={`soba-noren-${x}`} position={[x, 1.24, -0.28]}>
      <planeGeometry args={[0.38, 0.46]} />
      <meshStandardMaterial color="#d94a38" roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
    <mesh position={[0, 1.58, -0.28]} rotation={[0.18, 0, 0]} castShadow>
      <boxGeometry args={[2.0, 0.07, 1.0]} />
      <meshStandardMaterial color="#8d2f22" roughness={0.8} />
    </mesh>
    {[[-0.5, 0.53], [0.15, 0.53], [0.58, 0.53]].map(([x, y], index) => <group key={`soba-bowl-${index}`} position={[x, y, 0.05]}>
      <mesh castShadow><cylinderGeometry args={[0.11, 0.08, 0.08, 14]} /><meshStandardMaterial color="#f7f1e3" roughness={0.6} /></mesh>
      <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.085, 0.085, 0.012, 14]} /><meshStandardMaterial color="#c97b3d" roughness={0.5} /></mesh>
      <mesh position={[0, 0.07, 0]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.06, 0.025, 0.06]} /><meshStandardMaterial color="#f4c95d" roughness={0.7} /></mesh>
    </group>)}
    {[[-1.25, 0.1], [1.25, 0.1]].map(([x, z], index) => <group key={`soba-stool-${index}`} position={[x, 0, z]}>
      <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.17, 0.17, 0.07, 12]} /><meshStandardMaterial color="#b83f32" roughness={0.8} /></mesh>
      {[-0.1, 0.1].map((legX) => <mesh key={`stool-leg-${legX}`} position={[legX, 0.11, 0]} castShadow><cylinderGeometry args={[0.02, 0.025, 0.22, 5]} /><meshStandardMaterial color="#6e737b" roughness={0.7} /></mesh>)}
    </group>)}
  </group>;
}

/** 第 5 關：國際通伴手禮攤，掛著紅型布與小紀念品。 */
export function SouvenirStall({ position = [0, 0, 0], rotation = 0 }: { position?: [number, number, number]; rotation?: number }) {
  const clothColors = ['#e04f33', '#f6c844', '#2b5b84'];
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.8, 0.12, 0.72]} />
      <meshStandardMaterial color={WOOD} roughness={0.9} />
    </mesh>
    {[-0.7, 0.7].map((x) => <mesh key={`stall-leg-${x}`} position={[x, 0.2, 0]} castShadow>
      <boxGeometry args={[0.08, 0.4, 0.56]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 1.55, -0.28]} castShadow>
      <boxGeometry args={[1.9, 0.06, 0.78]} />
      <meshStandardMaterial color="#2b5b84" roughness={0.8} />
    </mesh>
    {[-0.78, 0.78].map((x) => <mesh key={`stall-post-${x}`} position={[x, 0.85, -0.28]} castShadow>
      <cylinderGeometry args={[0.03, 0.04, 1.4, 6]} />
      <meshStandardMaterial color="#6e737b" roughness={0.8} />
    </mesh>)}
    {clothColors.map((color, index) => <mesh key={`bingata-cloth-${color}`} position={[-0.5 + index * 0.5, 1.22, -0.22]}>
      <planeGeometry args={[0.34, 0.52]} />
      <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
    {[[-0.55, 0.52], [-0.1, 0.52], [0.35, 0.52], [0.62, 0.52]].map(([x, y], index) => <mesh key={`stall-box-${index}`} position={[x, y, 0.04]} castShadow>
      <boxGeometry args={[0.26, 0.18, 0.22]} />
      <meshStandardMaterial color={index % 2 ? '#f6c844' : '#e04f33'} roughness={0.85} />
    </mesh>)}
    <mesh position={[0.05, 0.72, 0.02]} castShadow>
      <boxGeometry args={[0.34, 0.2, 0.24]} />
      <meshStandardMaterial color="#f7f1e3" roughness={0.8} />
    </mesh>
  </group>;
}

/** 第 6 關：壺屋通石獅子工房的小工作桌。 */
export function ShisaWorkbench({ position = [0, 0, 0], rotation = 0 }: { position?: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.5, 0.12, 0.7]} />
      <meshStandardMaterial color={WOOD} roughness={0.92} />
    </mesh>
    {[-0.6, 0.6].map((x) => <mesh key={`work-leg-${x}`} position={[x, 0.2, 0]} castShadow>
      <boxGeometry args={[0.1, 0.4, 0.5]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.9} />
    </mesh>)}
    <Shisa position={[-0.36, 0.48, 0.02]} scale={0.62} rotation={0.3} color="#c85a32" />
    <Shisa position={[0.28, 0.48, 0.04]} scale={0.5} rotation={-0.5} color="#d8c7ac" />
    <mesh position={[0.02, 0.5, -0.22]} rotation={[0, 0, 0.2]}>
      <cylinderGeometry args={[0.035, 0.045, 0.18, 6]} />
      <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
    </mesh>
    <mesh position={[-0.62, 0.5, -0.2]} rotation={[0, 0, -0.3]}>
      <boxGeometry args={[0.22, 0.03, 0.04]} />
      <meshStandardMaterial color="#9b9385" roughness={0.8} />
    </mesh>
  </group>;
}

/** 第 7 關：竹富島星砂海灘的一小片淺灘與星砂。 */
export function StarSandSpot({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const stars: [number, number, number][] = [
    [-0.8, 0.02, 0.2], [-0.35, 0.02, -0.35], [0.15, 0.02, 0.38], [0.62, 0.02, -0.18],
    [0.95, 0.02, 0.28], [-0.1, 0.02, -0.72], [0.45, 0.02, 0.78], [-0.95, 0.02, -0.55],
  ];
  return <group position={position}>
    <mesh position={[0, -0.29, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.45, 32]} />
      <meshStandardMaterial color="#f7e6bf" roughness={1} />
    </mesh>
    <mesh position={[0, -0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.12, 32]} />
      <meshStandardMaterial color="#8ed8ea" roughness={0.25} metalness={0.05} transparent opacity={0.9} />
    </mesh>
    {stars.map(([x, y, z], index) => <mesh key={`star-sand-${index}`} position={[x, y - 0.26, z]} rotation={[-Math.PI / 2, 0, index * 0.7]}>
      <octahedronGeometry args={[0.07, 0]} />
      <meshStandardMaterial color="#f2c14e" roughness={0.5} metalness={0.15} />
    </mesh>)}
    <mesh position={[1.18, 0.28, 0.42]} rotation={[0, 0.4, 0.18]} castShadow>
      <cylinderGeometry args={[0.025, 0.03, 1.15, 6]} />
      <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
    </mesh>
    <mesh position={[1.36, 0.86, 0.3]} rotation={[0.1, 0.4, 0]}>
      <coneGeometry args={[0.55, 0.3, 8]} />
      <meshStandardMaterial color="#e04f33" roughness={0.8} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}

/** 世界地圖上的沖繩小地標：紅瓦屋＋石獅子＋棕櫚＋扶桑花。 */
export function OkinawaStreetLandmark() {
  return <group>
    <OkinawaHouse position={[0, 0.02, -0.35]} scale={1.25} />
    <Shisa position={[1.65, 0.02, 0.65]} scale={1.05} rotation={-0.4} />
    <Shisa position={[-1.6, 0.02, 0.55]} scale={0.9} rotation={0.5} color="#d8c7ac" />
    <PalmTree position={[-2.0, 0.02, -0.7]} scale={0.9} />
    <Hibiscus position={[1.5, 0.02, -0.8]} scale={1.05} />
    <CoralWall position={[0, 0.02, 1.35]} length={3.4} height={0.5} />
  </group>;
}
