'use client';

import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import CharacterModel from '../../../../world/CharacterModel';
import {
  SENAGA_PLAZA_BENCHES,
  SENAGA_PLAZA_BINOCULARS,
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_EAST_RAILING,
  SENAGA_PLAZA_PARASOLS,
  SENAGA_PLAZA_PAVING,
  SENAGA_PLAZA_SIGN,
  SENAGA_PLAZA_TOURISTS,
  SENAGA_PLAZA_TRUCK,
  type SenagaPlazaTourist,
} from '../../../../../data/okinawa/senagaPlaza';
import { createOkinawaTouristAppearance } from '../../../../../features/okinawa/engine/okinawaTouristAppearance';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';

/** 藍白遮陽傘＋木桌＋兩張椅子＋冰飲，一組就是一席海景座位。 */
function ParasolTable({ x, z, rotation }: { x: number; z: number; rotation: number }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.05, 0]} material={M.woodLight} castShadow><cylinderGeometry args={[0.045, 0.055, 2.1, 6]} /></mesh>
    <mesh position={[0, 2.02, 0]} material={M.white} castShadow><coneGeometry args={[1.08, 0.44, 12]} /></mesh>
    <mesh position={[0, 2.0, 0]} material={M.aegean}><torusGeometry args={[0.88, 0.035, 5, 16]} /></mesh>
    <mesh position={[0, 0.36, 0]} material={M.woodLight} castShadow receiveShadow><cylinderGeometry args={[0.44, 0.44, 0.07, 12] } /></mesh>
    <mesh position={[0, 0.18, 0]} material={M.woodDark}><cylinderGeometry args={[0.06, 0.08, 0.36, 6] } /></mesh>
    {[-1, 1].map((side) => <group key={`seat-${side}`} position={[0, 0, side * 0.74]} rotation={[0, side > 0 ? Math.PI : 0, 0]}>
      <mesh position={[0, 0.22, 0]} material={M.wood} castShadow><boxGeometry args={[0.44, 0.06, 0.44]} /></mesh>
      <mesh position={[0, 0.42, -0.19]} material={M.wood} castShadow><boxGeometry args={[0.44, 0.4, 0.06]} /></mesh>
    </group>)}
    <mesh position={[-0.16, 0.52, 0.06]} material={M.skyBlue}><cylinderGeometry args={[0.07, 0.06, 0.22, 8]} /></mesh>
    <mesh position={[0.15, 0.5, -0.05]} material={M.clothYellow}><cylinderGeometry args={[0.07, 0.06, 0.18, 8]} /></mesh>
  </group>;
}

/** 南國冷飲餐車：白藍車身、遮陽棚、刨冰燈箱與外帶窗口。 */
function ShavedIceTruck({ x, z, rotation }: { x: number; z: number; rotation: number }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.95, 0]} material={M.white} castShadow receiveShadow><boxGeometry args={[2.3, 1.5, 1.2]} /></mesh>
    <mesh position={[0, 1.35, 0]} material={M.aegean}><boxGeometry args={[2.32, 0.26, 1.22]} /></mesh>
    <mesh position={[0, 0.62, 0.62]} material={M.aegeanDeep}><boxGeometry args={[1.1, 0.62, 0.04]} /></mesh>
    <mesh position={[0, 0.62, 0.64]} material={M.glass}><boxGeometry args={[0.96, 0.5, 0.02]} /></mesh>
    <mesh position={[0, 1.78, 0]} material={M.white} castShadow><boxGeometry args={[2.5, 0.08, 1.5]} /></mesh>
    {[-0.72, 0.72].map((side) => <mesh key={`truck-wheel-${side}`} position={[side, 0.2, 0.55]} rotation={[Math.PI / 2, 0, 0]} material={M.dark}>
      <cylinderGeometry args={[0.22, 0.22, 0.16, 10]} />
    </mesh>)}
    {[-0.72, 0.72].map((side) => <mesh key={`truck-wheel-back-${side}`} position={[side, 0.2, -0.55]} rotation={[Math.PI / 2, 0, 0]} material={M.dark}>
      <cylinderGeometry args={[0.22, 0.22, 0.16, 10]} />
    </mesh>)}
    <Billboard text="かき氷・冷たいジュース" color="#1f6fb2" width={2.1} height={0.4} position={[0, 2.0, 0.24]} rotation={0} fontSize={40} />
  </group>;
}

/** 投幣式觀景望遠鏡：面向大海的立柱＋雙筒鏡身與投幣燈。 */
function CoinBinocular({ x, z, rotation }: { x: number; z: number; rotation: number }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.62, 0]} material={M.metal} castShadow><cylinderGeometry args={[0.06, 0.08, 1.24, 6]} /></mesh>
    <mesh position={[0, 1.32, 0.12]} rotation={[0.32, 0, 0]} material={M.aegeanDeep} castShadow>
      <cylinderGeometry args={[0.1, 0.14, 0.62, 10]} />
    </mesh>
    <mesh position={[0, 1.5, 0.28]} material={M.glass}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
    <mesh position={[0.12, 1.02, 0]} material={M.glow}><boxGeometry args={[0.05, 0.1, 0.02]} /></mesh>
  </group>;
}

/** 海邊木長椅。 */
function SeasideBench({ x, z, rotation }: { x: number; z: number; rotation: number }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.42, 0]} material={M.wood} castShadow receiveShadow><boxGeometry args={[1.6, 0.08, 0.44]} /></mesh>
    <mesh position={[0, 0.62, -0.18]} rotation={[-0.14, 0, 0]} material={M.woodLight} castShadow><boxGeometry args={[1.6, 0.34, 0.06]} /></mesh>
    {[-0.62, 0.62].map((side) => <mesh key={`bench-leg-${side}`} position={[side, 0.2, 0]} material={M.woodDark}><boxGeometry args={[0.09, 0.4, 0.34]} /></mesh>)}
  </group>;
}

/** 石板平原海側的藍白矮欄杆：白色立柱＋愛琴海藍扶手，觀光客在此看海拍照。 */
function SeasideRailing() {
  const { z, minX, maxX, height } = SENAGA_PLAZA_EAST_RAILING;
  const length = maxX - minX;
  const postCount = Math.round(length / 1.05) + 1;
  return <group position={[(minX + maxX) / 2, 0, z]}>
    {Array.from({ length: postCount }, (_, index) => -length / 2 + (index / (postCount - 1)) * length).map((offset) => <mesh
      key={`east-rail-post-${offset.toFixed(2)}`}
      position={[offset, height / 2, 0]}
      material={M.white}
      castShadow
    >
      <boxGeometry args={[0.09, height, 0.09]} />
    </mesh>)}
    <mesh position={[0, height, 0]} material={M.aegean} castShadow>
      <boxGeometry args={[length + 0.12, 0.08, 0.14]} />
    </mesh>
    <mesh position={[0, height * 0.55, 0]} material={M.white}>
      <boxGeometry args={[length, 0.06, 0.1]} />
    </mesh>
  </group>;
}

/** 沿石板廣場來回散步的觀光客；站定的遊客面向海面看海拍照。 */
function PlazaTourist({ tourist }: { tourist: SenagaPlazaTourist }) {
  const groupRef = useRef<Group>(null);
  const appearance = useMemo(() => {
    let seed = tourist.seed >>> 0;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    return createOkinawaTouristAppearance(random);
  }, [tourist.seed]);
  const walking = tourist.periodSeconds > 0;
  const direction = Math.atan2(tourist.to.x - tourist.from.x, tourist.to.z - tourist.from.z);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (!walking) {
      groupRef.current.position.set(tourist.from.x, 0, tourist.from.z);
      groupRef.current.rotation.y = tourist.facing;
      return;
    }
    const t = (clock.elapsedTime / tourist.periodSeconds) % 1;
    const pingPong = t < 0.5 ? t * 2 : (1 - t) * 2;
    groupRef.current.position.set(
      tourist.from.x + (tourist.to.x - tourist.from.x) * pingPong,
      0,
      tourist.from.z + (tourist.to.z - tourist.from.z) * pingPong,
    );
    groupRef.current.rotation.y = t < 0.5 ? direction : direction + Math.PI;
  });

  return <group ref={groupRef} position={[tourist.from.x, 0, tourist.from.z]}>
    <Suspense fallback={null}>
      <CharacterModel appearance={appearance} moving={walking} showPet={false} />
    </Suspense>
  </group>;
}

/** 瀬長島海邊石板廣場：遮陽傘桌椅、刨冰餐車、望遠鏡、海景長椅與 3 位觀光客。 */
export function SenagaPlaza() {
  return <group>
    <mesh position={[SENAGA_PLAZA_PAVING.x, 0.006, SENAGA_PLAZA_PAVING.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stone} receiveShadow>
      <circleGeometry args={[SENAGA_PLAZA_PAVING.radius, 40]} />
    </mesh>
    <mesh position={[SENAGA_PLAZA_PAVING.x, 0.008, SENAGA_PLAZA_PAVING.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight} receiveShadow>
      <ringGeometry args={[SENAGA_PLAZA_PAVING.radius - 0.55, SENAGA_PLAZA_PAVING.radius, 40]} />
    </mesh>
    <mesh position={[SENAGA_PLAZA_PAVING.x, 0.01, SENAGA_PLAZA_PAVING.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneDark}>
      <ringGeometry args={[SENAGA_PLAZA_PAVING.ringRadius - 0.08, SENAGA_PLAZA_PAVING.ringRadius, 40]} />
    </mesh>

    {SENAGA_PLAZA_PARASOLS.map((prop) => <ParasolTable key={`parasol-${prop.x}-${prop.z}`} {...prop} />)}
    <ShavedIceTruck {...SENAGA_PLAZA_TRUCK} />
    {SENAGA_PLAZA_BINOCULARS.map((prop) => <CoinBinocular key={`binocular-${prop.x}-${prop.z}`} {...prop} />)}
    {SENAGA_PLAZA_BENCHES.map((prop) => <SeasideBench key={`bench-${prop.x}-${prop.z}`} {...prop} />)}

    {/* 露台右側的開闊石板步道平原：鋪面、滾邊與海側藍白矮欄杆 */}
    <mesh position={[SENAGA_PLAZA_EAST_PLAIN.x, 0.006, SENAGA_PLAZA_EAST_PLAIN.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stone} receiveShadow>
      <circleGeometry args={[SENAGA_PLAZA_EAST_PLAIN.radius, 36]} />
    </mesh>
    <mesh position={[SENAGA_PLAZA_EAST_PLAIN.x, 0.008, SENAGA_PLAZA_EAST_PLAIN.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight} receiveShadow>
      <ringGeometry args={[SENAGA_PLAZA_EAST_PLAIN.radius - 0.5, SENAGA_PLAZA_EAST_PLAIN.radius, 36]} />
    </mesh>
    <mesh position={[SENAGA_PLAZA_EAST_PLAIN.x, 0.01, SENAGA_PLAZA_EAST_PLAIN.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneDark}>
      <ringGeometry args={[SENAGA_PLAZA_EAST_PLAIN.ringRadius - 0.07, SENAGA_PLAZA_EAST_PLAIN.ringRadius, 36]} />
    </mesh>

    <SeasideRailing />

    <Billboard text="瀬長島 ビーチテラス" color="#2f9fb5" width={1.9} height={0.38} position={[SENAGA_PLAZA_SIGN.x, 1.35, SENAGA_PLAZA_SIGN.z]} rotation={SENAGA_PLAZA_SIGN.rotation} fontSize={42} />
    <mesh position={[SENAGA_PLAZA_SIGN.x, 0.57, SENAGA_PLAZA_SIGN.z]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.08, 1.14, 0.08]} />
    </mesh>

    {SENAGA_PLAZA_TOURISTS.map((tourist) => <PlazaTourist key={tourist.id} tourist={tourist} />)}
  </group>;
}
