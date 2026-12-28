'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gableRoofAcrossX } from '../../../../islands/okinawa/okinawaGableRoof';
import { SHISA_HALF_TURN_Y } from '../../../../../features/okinawa/engine/shisaFacing';
import { SHURI_YACHIMUN_WORKSHOP } from '../../../../../data/okinawa/worldProps';
import { ShisaGatePair } from '../ShisaGate';

/** 壺屋通工房門墩沿著立面微微斜放的角度。 */
const TSUBOYA_GATE_YAW = 0.1;

const WORKSHOP = SHURI_YACHIMUN_WORKSHOP.local;
const KILN = SHURI_YACHIMUN_WORKSHOP.kilnLocal;
const WORKSHOP_ROOF = gableRoofAcrossX({
  halfWidth: WORKSHOP.width * 0.28,
  thickness: 0.09,
  tilt: 0.24,
  ridgeY: WORKSHOP.postHeight + 0.38,
});

/** 拉坯台：木腳踏座＋會慢慢旋轉的轆轤盤，盤上留一團待拉的陶土。 */
function PotteryWheel({ x, z, baseY }: { x: number; z: number; baseY: number }) {
  const disc = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (disc.current) disc.current.rotation.y += delta * 1.4;
  });
  return <group position={[x, baseY, z]}>
    <mesh position={[0, 0.18, 0]} castShadow>
      <boxGeometry args={[0.42, 0.36, 0.42]} />
      <meshStandardMaterial color="#6b4a35" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.39, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.2, 0.24, 0.06, 16]} />
      <meshStandardMaterial color="#8a6544" roughness={0.75} />
    </mesh>
    <mesh ref={disc} position={[0, 0.44, 0]} castShadow>
      <cylinderGeometry args={[0.17, 0.17, 0.045, 18]} />
      <meshStandardMaterial color="#a98a68" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.5, 0]} castShadow>
      <sphereGeometry args={[0.075, 12, 10]} />
      <meshStandardMaterial color="#b98b62" roughness={0.85} />
    </mesh>
  </group>;
}

/** 陶器架：三層木架，擺放剛拉好的壺、碗與花器。 */
function PotteryRack({ x, z, baseY }: { x: number; z: number; baseY: number }) {
  return <group position={[x, baseY, z]}>
    {[-0.72, 0.72].map((dx) => <group key={`rack-post-${dx}`}>
      {[-0.28, 0.28].map((dz) => <mesh key={`rack-leg-${dz}`} position={[dx, 0.82, dz]} castShadow>
        <boxGeometry args={[0.07, 1.64, 0.07]} />
        <meshStandardMaterial color="#5a3a24" roughness={0.9} />
      </mesh>)}
    </group>)}
    {[0.34, 0.78, 1.22].map((y, level) => <group key={`rack-shelf-${level}`}>
      <mesh position={[0, y, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.62, 0.07, 0.64]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.88} />
      </mesh>
      {[-0.5, 0, 0.5].map((dx, index) => <mesh key={`rack-jar-${level}-${index}`} position={[dx, y + 0.14, 0]} castShadow>
        <sphereGeometry args={[0.09 - index * 0.008, 12, 10]} />
        <meshStandardMaterial color={(level + index) % 2 ? '#a9552f' : '#5c6f7a'} roughness={0.7} />
      </mesh>)}
    </group>)}
  </group>;
}

/** 窯口：拱形黑洞口、耐火磚拱圈與內部餘燼光。 */
function KilnMouth() {
  return <group position={[0, 0, 0.55]}>
    <mesh position={[0, 0.3, 0.03]}>
      <boxGeometry args={[0.34, 0.36, 0.06]} />
      <meshStandardMaterial color="#241610" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.3, 0.07]}>
      <circleGeometry args={[0.13, 14]} />
      <meshStandardMaterial color="#e07a3f" emissive="#c1572f" emissiveIntensity={0.85} roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.48, 0.07]} rotation={[0, 0, 0]}>
      <torusGeometry args={[0.2, 0.045, 6, 16, Math.PI]} />
      <meshStandardMaterial color="#8d5b3e" roughness={0.95} />
    </mesh>
    {[-0.16, 0.16].map((dx) => <mesh key={`mouth-brick-${dx}`} position={[dx, 0.32, 0.07]} castShadow>
      <boxGeometry args={[0.06, 0.42, 0.08]} />
      <meshStandardMaterial color="#7a5138" roughness={0.95} />
    </mesh>)}
  </group>;
}

/** 窯頂炊煙：五顆半透明煙球沿固定軌跡輪流上升，只在工坊附近裊裊飄散。 */
function KilnSmoke() {
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const seeds = useMemo(() => [0, 0.2, 0.4, 0.6, 0.8], []);
  useFrame(({ clock }) => {
    puffs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const t = (clock.elapsedTime * 0.24 + seeds[index]) % 1;
      mesh.position.set(KILN.x + Math.sin(t * 7 + index) * 0.12, 1.62 + t * 1.35, KILN.z + Math.cos(t * 5) * 0.08);
      const scale = 0.08 + t * 0.2;
      mesh.scale.setScalar(scale);
      (mesh.material as THREE.MeshStandardMaterial).opacity = 0.5 * (1 - t);
    });
  });
  return <group>
    {seeds.map((seed, index) => <mesh
      key={`kiln-smoke-${seed}`}
      ref={(node) => { puffs.current[index] = node; }}
      position={[KILN.x, 1.7, KILN.z]}
    >
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color="#e9e4dc" transparent opacity={0.4} depthWrite={false} roughness={1} />
    </mesh>)}
  </group>;
}

/** 窯前的やちむん工坊：木柱屋頂、拉坯台、陶器架與站在裡面的陶藝師父。 */
function YachimunWorkshop() {
  const { centerX, centerZ, width, depth, postHeight } = WORKSHOP;
  const deck = SHURI_YACHIMUN_WORKSHOP.deck;
  const postXs = [-width / 2 + 0.1, width / 2 - 0.1];
  const postZs = [-depth / 2 + 0.1, depth / 2 - 0.1];
  return <group position={[centerX, 0, centerZ]}>
    {/* 木地板：踏板上緣就是師父雙腳站立的高度 */}
    <mesh position={[0, deck.topLocalY - deck.thickness / 2, 0]} receiveShadow>
      <boxGeometry args={[width, deck.thickness, depth]} />
      <meshStandardMaterial color="#b99a72" roughness={0.95} />
    </mesh>
    {postXs.flatMap((x) => postZs.map((z) => <mesh key={`workshop-post-${x}-${z}`} position={[x, postHeight / 2, z]} castShadow>
      <boxGeometry args={[0.1, postHeight, 0.1]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.92} />
    </mesh>))}
    {/* 赤瓦屋頂：兩片斜屋面在中央屋脊交會（Λ），屋簷略伸出木柱外 */}
    {WORKSHOP_ROOF.panels.map((panel, index) => <mesh
      key={`workshop-roof-${index}`}
      position={panel.position}
      rotation={[0, 0, panel.rotationZ]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[width * 0.56, 0.09, depth + 0.5]} />
      <meshStandardMaterial color="#a83a2a" roughness={0.78} />
    </mesh>)}
    <mesh position={[0, WORKSHOP_ROOF.ridgeY, 0]} castShadow>
      <boxGeometry args={[0.14, 0.16, depth + 0.58]} />
      <meshStandardMaterial color="#6f4630" roughness={0.9} />
    </mesh>
    <PotteryWheel x={WORKSHOP.wheelLocal.x - centerX} z={WORKSHOP.wheelLocal.z - centerZ} baseY={deck.topLocalY} />
    <PotteryRack x={WORKSHOP.rackLocal.x - centerX} z={WORKSHOP.rackLocal.z - centerZ} baseY={deck.topLocalY} />
  </group>;
}

/** 壺屋通・陶藝工房：窯爐、窯口炊煙、やちむん展示架、拉坯工坊與成對門柱石獅子。 */
export function TsuboyaWorkshopLandmark() {
  return <group>
    <mesh position={[0, 0.05, 0]} receiveShadow>
      <boxGeometry args={[2.7, 0.1, 1.9]} />
      <meshStandardMaterial color="#cdbda1" roughness={0.98} />
    </mesh>

    {/* 陶藝窯爐 */}
    <group position={[KILN.x, 0.05, KILN.z]}>
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.52, 1.0, 10]} />
        <meshStandardMaterial color="#8d5b3e" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 1.06, 0]} castShadow>
        <coneGeometry args={[0.44, 0.42, 10]} />
        <meshStandardMaterial color="#6f4630" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0.02, 1.42, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 0.5, 6]} />
        <meshStandardMaterial color="#7a5138" roughness={0.95} />
      </mesh>
      <KilnMouth />
    </group>
    <KilnSmoke />

    {/* やちむん展示架：只擺陶器，石獅子全部退到入口門柱上 */}
    <group position={[0.62, 0.05, -0.15]}>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.08, 0.42]} />
        <meshStandardMaterial color="#6b4a35" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.92, 0.06, 0.36]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
      </mesh>
      {[-0.42, 0.42].map((dx) => <mesh key={`shelf-leg-${dx}`} position={[dx, 0.32, 0]} castShadow>
        <boxGeometry args={[0.06, 0.6, 0.06]} />
        <meshStandardMaterial color="#5a3a24" roughness={0.9} />
      </mesh>)}

      {[-0.32, 0.02, 0.34].map((dx, index) => <group key={`jar-${dx}`} position={[dx, 0.645, 0]}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <sphereGeometry args={[0.085 - index * 0.008, 12, 10]} />
          <meshStandardMaterial color={index % 2 ? '#a9552f' : '#5c6f7a'} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.19, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.045, 0.07, 10]} />
          <meshStandardMaterial color={index % 2 ? '#8f4526' : '#4a5b66'} roughness={0.7} />
        </mesh>
      </group>)}

      {[-0.3, 0, 0.3].map((dx, index) => <mesh key={`bowl-${dx}`} position={[dx, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.055, 0.06, 14]} />
        <meshStandardMaterial color={index % 2 ? '#e8dcc0' : '#7f8f74'} roughness={0.6} />
      </mesh>)}
    </group>

    <YachimunWorkshop />

    {/* 工房門口：僅保留這一對門柱石獅子，左閉口招福、右張口驅邪。
        群島總覽（進入學習模式前）的鏡頭與步道入口都在 +Z，舊版整組多轉了 180 度，
        尾巴與後腦捲毛朝向鏡頭；再補 180 度後臉、眼與表情才正面迎賓。 */}
    <ShisaGatePair position={[0.42, 0, 0.68]} rotation={TSUBOYA_GATE_YAW + SHISA_HALF_TURN_Y + Math.PI} scale={0.62} spacing={2.5} statueScale={0.7} />
  </group>;
}
