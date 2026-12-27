'use client';

import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import CharacterModel from '../../../../world/CharacterModel';
import {
  SENAGA_PLAZA_BUSKER,
  SENAGA_PLAZA_FLOWER_WALLS,
  SENAGA_PLAZA_PHOTO_FRAME,
  SENAGA_PLAZA_REST_BENCHES,
  SENAGA_PLAZA_REST_ISLAND,
  SENAGA_PLAZA_STAGE,
} from '../../../../../data/okinawa/senagaPlazaDecor';
import { SENAGA_PLAZA_SIGN } from '../../../../../data/okinawa/senagaPlaza';
import { createOkinawaTouristAppearance } from '../../../../../features/okinawa/engine/okinawaTouristAppearance';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';
import { Hibiscus, PalmTree } from '../../okinawaModels';

/** 海景白框打卡地標：純白拱門＋懸掛的幸福海風鐘，兩側是花圃矮牆。 */
function PhotoFrameGate() {
  const frame = SENAGA_PLAZA_PHOTO_FRAME;
  const half = frame.width / 2;
  return <group>
    <group position={[frame.x, 0, frame.z]}>
      {[-1, 1].map((side) => <mesh
        key={`photo-pillar-${side}`}
        position={[side * half, frame.height / 2, 0]}
        material={M.white}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[frame.pillarSize, frame.height, frame.pillarSize]} />
      </mesh>)}
      <mesh position={[0, frame.height + frame.beamHeight / 2, 0]} material={M.white} castShadow>
        <boxGeometry args={[frame.width + frame.pillarSize, frame.beamHeight, frame.pillarSize]} />
      </mesh>
      {/* 幸福海風鐘：黃銅鐘身＋白色鐘繩，掛在拱門正中央 */}
      <mesh position={[0, frame.height - 0.06, 0]} material={M.white}>
        <boxGeometry args={[0.06, 0.06, 0.06]} />
      </mesh>
      <mesh position={[0, frame.bellY + 0.12, 0]} material={M.woodLight}>
        <cylinderGeometry args={[0.012, 0.012, 0.24, 6]} />
      </mesh>
      <mesh position={[0, frame.bellY, 0]} material={M.gold} castShadow>
        <sphereGeometry args={[frame.bellRadius, 12, 10, 0, Math.PI * 2, 0, Math.PI / 1.6]} />
      </mesh>
      <mesh position={[0, frame.bellY - frame.bellRadius * 0.72, 0]} material={M.gold}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 8]} />
      </mesh>
    </group>
    {SENAGA_PLAZA_FLOWER_WALLS.map((wall) => <group key={wall.id} position={[wall.x, 0, wall.z]}>
      <mesh position={[0, 0.22, 0]} material={M.stoneLight} castShadow receiveShadow>
        <boxGeometry args={[wall.width, 0.44, wall.depth]} />
      </mesh>
      <mesh position={[0, 0.46, 0]} material={M.leaf}>
        <boxGeometry args={[wall.width - 0.12, 0.1, wall.depth - 0.12]} />
      </mesh>
      <Hibiscus position={[-0.18, 0.5, 0]} scale={0.5} />
      <Hibiscus position={[0.2, 0.5, 0.1]} scale={0.42} />
    </group>)}
  </group>;
}

/** 中央南國棕櫚花圃休憩島：圓形石砌花圃＋棕櫚，兩側各一張木長椅。 */
function RestIsland() {
  const island = SENAGA_PLAZA_REST_ISLAND;
  return <>
    <group position={[island.x, 0, island.z]}>
      <mesh position={[0, island.wallHeight / 2, 0]} material={M.stone} castShadow receiveShadow>
        <cylinderGeometry args={[island.radius, island.radius, island.wallHeight, 20]} />
      </mesh>
      <mesh position={[0, island.wallHeight + 0.01, 0]} material={M.stoneLight}>
        <cylinderGeometry args={[island.radius - 0.06, island.radius - 0.06, 0.06, 20]} />
      </mesh>
      <mesh position={[0, island.wallHeight + 0.04, 0]} material={M.leaf}>
        <cylinderGeometry args={[island.radius - 0.18, island.radius - 0.18, 0.04, 18]} />
      </mesh>
      <PalmTree position={[0, island.wallHeight, 0]} scale={island.palmScale} />
      <Hibiscus position={[0.5, island.wallHeight + 0.03, 0.3]} scale={0.5} />
      <Hibiscus position={[-0.45, island.wallHeight + 0.03, -0.25]} scale={0.45} />
    </group>
    {SENAGA_PLAZA_REST_BENCHES.map((bench) => <group key={bench.id} position={[bench.x, 0, bench.z]} rotation={[0, bench.rotation, 0]}>
      <mesh position={[0, 0.42, 0]} material={M.wood} castShadow receiveShadow><boxGeometry args={[1.3, 0.08, 0.44]} /></mesh>
      <mesh position={[0, 0.62, -0.18]} rotation={[-0.14, 0, 0]} material={M.woodLight} castShadow><boxGeometry args={[1.3, 0.34, 0.06]} /></mesh>
      {[-0.5, 0.5].map((side) => <mesh key={`rest-bench-leg-${side}`} position={[side, 0.2, 0]} material={M.woodDark}>
        <boxGeometry args={[0.09, 0.4, 0.34]} />
      </mesh>)}
    </group>)}
  </>;
}

/** 海風小型木棧舞台：低矮木台＋兩根涼亭立柱，上方保持淨空不掛招牌。 */
function SeasideStage() {
  const stage = SENAGA_PLAZA_STAGE;
  return <group position={[stage.x, 0, stage.z]}>
    <mesh position={[0, stage.height / 2, 0]} material={M.woodLight} castShadow receiveShadow>
      <boxGeometry args={[stage.width, stage.height, stage.depth]} />
    </mesh>
    {Array.from({ length: 5 }, (_, index) => <mesh
      key={`stage-plank-${index}`}
      position={[0, stage.height + 0.005, -stage.depth / 2 + 0.16 + index * 0.29]}
      material={index % 2 ? M.wood : M.woodLight}
    >
      <boxGeometry args={[stage.width, 0.02, 0.27]} />
    </mesh>)}
    {stage.postOffsetXs.map((offset) => <mesh
      key={`stage-post-${offset}`}
      position={[offset, stage.postHeight / 2, stage.postOffsetZ]}
      material={M.woodDark}
      castShadow
    >
      <boxGeometry args={[stage.postSize, stage.postHeight, stage.postSize]} />
    </mesh>)}
    <mesh position={[0, stage.postHeight, stage.postOffsetZ]} material={M.woodDark} castShadow>
      <boxGeometry args={[stage.postOffsetXs[1] - stage.postOffsetXs[0] + stage.postSize, 0.1, 0.12]} />
    </mesh>
  </group>;
}

/** 石板平原入口的藍白立牌：兩根木柱鎖住牌面兩端，不壓在舞台上。 */
function PlazaSignGate() {
  const sign = SENAGA_PLAZA_SIGN;
  return <group position={[sign.x, 0, sign.z]}>
    {[-1, 1].map((side) => <mesh
      key={`plaza-sign-post-${side}`}
      position={[side * sign.postOffsetX, sign.postHeight / 2, 0]}
      material={M.woodDark}
      castShadow
    >
      <boxGeometry args={[sign.postSize, sign.postHeight, sign.postSize]} />
    </mesh>)}
    <Billboard
      text="瀬長島 ビーチテラス"
      color="#2f9fb5"
      width={sign.width}
      height={sign.height}
      position={[0, sign.y, 0]}
      rotation={sign.rotation}
      fontSize={40}
    />
  </group>;
}

/** 舞台上抱著三線琴的街頭藝人：固定種子外觀，隨節拍輕輕搖擺。 */
function StreetBusker() {
  const groupRef = useRef<Group>(null);
  const appearance = useMemo(() => {
    let seed = SENAGA_PLAZA_BUSKER.seed >>> 0;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    return createOkinawaTouristAppearance(random);
  }, []);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.03;
  });
  return <group
    ref={groupRef}
    position={[SENAGA_PLAZA_BUSKER.x, SENAGA_PLAZA_STAGE.height, SENAGA_PLAZA_BUSKER.z]}
    rotation={[0, SENAGA_PLAZA_BUSKER.facing, 0]}
    scale={SENAGA_PLAZA_BUSKER.scale}
  >
    <Suspense fallback={null}>
      <CharacterModel appearance={appearance} handProp="sanshin" showPet={false} />
    </Suspense>
  </group>;
}

/** 瀬長島右側石板廣場的觀光設施：打卡地標、花圃休憩島、木棧舞台與街頭藝人。 */
export function SenagaPlazaDecor() {
  return <group>
    <PhotoFrameGate />
    <RestIsland />
    <SeasideStage />
    <PlazaSignGate />
    <StreetBusker />
  </group>;
}
