'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import CharacterModel from '../../../../world/CharacterModel';
import {
  SENAGA_PLAZA_BUSKER,
  SENAGA_PLAZA_FLOWER_WALLS,
  SENAGA_PLAZA_FOUNTAIN_PALMS,
  SENAGA_PLAZA_PHOTO_FRAME,
  SENAGA_PLAZA_REST_BENCHES,
  SENAGA_PLAZA_REST_ISLAND,
  SENAGA_PLAZA_STAGE,
  SENAGA_PLAZA_PAVILION,
} from '../../../../../data/okinawa/senagaPlazaDecor';
import { SENAGA_PLAZA_SIGN } from '../../../../../data/okinawa/senagaPlaza';
import { SENAGA_FOUNTAIN_STONE_BENCHES } from '../../../../../data/okinawa/stoneBenches';
import { createOkinawaTouristAppearance } from '../../../../../features/okinawa/engine/okinawaTouristAppearance';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';
import { Hibiscus, PalmTree } from '../../okinawaModels';
import { StoneBench } from '../okinawaStoneBench';
import { OkinawaGreetingBubble } from '../../casual/OkinawaGreetingBubble';
import { usePasserbyGreeting } from '../../casual/usePasserbyGreeting';
import { OKINAWA_PLAZA_BUSKER_GREETING_ID } from '../../../../../data/okinawa/passerbyGreetings';
import type { ActiveLocale } from '../../../../../i18n/types';
import { createHipRoofGeometry } from '../shuri/shuriHipRoof';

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

/** 中央南國太陽花鐘噴水池：石砌水池＋四向水柱＋金色太陽花鐘。 */
function SunflowerFountain() {
  const island = SENAGA_PLAZA_REST_ISLAND;
  const petals = Array.from({ length: 12 }, (_, index) => (index / 12) * Math.PI * 2);
  return <group position={[island.x, 0, island.z]}>
    <mesh position={[0, island.wallHeight / 2, 0]} material={M.stone} castShadow receiveShadow>
      <cylinderGeometry args={[island.radius, island.radius + 0.04, island.wallHeight, 28]} />
    </mesh>
    <mesh position={[0, island.wallHeight + 0.01, 0]} material={M.stoneLight} castShadow>
      <cylinderGeometry args={[island.radius - 0.05, island.radius - 0.05, 0.08, 28]} />
    </mesh>
    <mesh position={[0, island.waterY, 0]} material={M.skyBlue}>
      <cylinderGeometry args={[island.radius - 0.14, island.radius - 0.14, 0.05, 28]} />
    </mesh>
    {petals.filter((_, index) => index % 3 === 0).map((angle) => <group key={`fountain-jet-${angle.toFixed(2)}`} position={[Math.sin(angle) * 1.12, island.waterY, Math.cos(angle) * 1.12]}>
      <mesh position={[0, 0.16, 0]} material={M.white}>
        <cylinderGeometry args={[0.03, 0.045, 0.32, 6]} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={M.glass}>
        <sphereGeometry args={[0.07, 8, 6]} />
      </mesh>
    </group>)}
    <mesh position={[0, 0.78, 0]} material={M.stoneLight} castShadow>
      <cylinderGeometry args={[0.34, 0.5, 1.1, 16]} />
    </mesh>
    <mesh position={[0, 1.36, 0]} material={M.stone} castShadow>
      <cylinderGeometry args={[0.62, 0.4, 0.12, 18]} />
    </mesh>
    {/* 金色太陽花鐘：十二片花瓣環繞鐘面，正面朝向海風大道 */}
    <group position={[0, island.fountainTopY, 0]}>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.gold} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.08, 24]} />
      </mesh>
      {petals.map((angle, index) => <mesh
        key={`sunflower-petal-${index}`}
        position={[Math.sin(angle) * 0.5, 0, Math.cos(angle) * 0.5]}
        rotation={[0, angle, 0]}
        material={index % 2 ? M.gold : M.clothYellow}
        castShadow
      >
        <boxGeometry args={[0.14, 0.05, 0.22]} />
      </mesh>)}
      <mesh position={[0, 0.05, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={M.white}>
        <cylinderGeometry args={[0.34, 0.34, 0.04, 24]} />
      </mesh>
      <mesh position={[0, 0.12, 0.06]} rotation={[0, 0, 0.5]} material={M.stoneDark}>
        <boxGeometry args={[0.04, 0.24, 0.02]} />
      </mesh>
      <mesh position={[0.08, 0.12, 0.07]} rotation={[0, 0, -1.1]} material={M.stoneDark}>
        <boxGeometry args={[0.03, 0.16, 0.02]} />
      </mesh>
    </group>
  </group>;
}

/** 中央南國花圃休憩島：太陽花鐘噴水池＋兩側棕櫚＋一圈白色石砌長椅。 */
function RestIsland() {
  return <>
    <SunflowerFountain />
    {SENAGA_PLAZA_FOUNTAIN_PALMS.map((palm, index) => <PalmTree
      key={`fountain-palm-${index}`}
      position={[palm.x, 0, palm.z]}
      scale={palm.scale}
    />)}
    {SENAGA_FOUNTAIN_STONE_BENCHES.map((bench) => <StoneBench
      key={bench.id}
      x={bench.x}
      z={bench.z}
      rotation={bench.rotation}
      width={bench.width}
    />)}
    <Hibiscus position={[SENAGA_PLAZA_REST_ISLAND.x + 1.3, 0.03, SENAGA_PLAZA_REST_ISLAND.z - 1.1]} scale={0.5} />
    <Hibiscus position={[SENAGA_PLAZA_REST_ISLAND.x - 1.4, 0.03, SENAGA_PLAZA_REST_ISLAND.z + 1.0]} scale={0.45} />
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
function StreetBusker({ locale }: { locale: ActiveLocale }) {
  const groupRef = useRef<Group>(null);
  const appearance = useMemo(() => {
    let seed = SENAGA_PLAZA_BUSKER.seed >>> 0;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    return createOkinawaTouristAppearance(random);
  }, []);
  const standPoint = useMemo(() => ({ x: SENAGA_PLAZA_BUSKER.x, z: SENAGA_PLAZA_BUSKER.z }), []);
  const greeting = usePasserbyGreeting(OKINAWA_PLAZA_BUSKER_GREETING_ID, locale, () => standPoint);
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
    {greeting && <OkinawaGreetingBubble bubble={greeting} />}
  </group>;
}

/** 沖繩紅瓦海風涼亭：四根木柱、四坡赤瓦屋頂與木桌椅休憩區。 */
function SeasidePavilion() {
  const p = SENAGA_PLAZA_PAVILION;
  const roof = useMemo(() => createHipRoofGeometry(
    p.width + 0.7,
    p.depth + 0.7,
    p.width / 2 - 0.5,
    p.postHeight,
    p.postHeight + p.roofHeight,
  ), [p]);
  useEffect(() => () => roof.dispose(), [roof]);
  const postXs = [-p.width / 2 + 0.3, p.width / 2 - 0.3];
  const postZs = [-p.depth / 2 + 0.3, p.depth / 2 - 0.3];
  return <group position={[p.x, 0, p.z]}>
    <mesh position={[0, 0.1, 0]} material={M.stoneLight} castShadow receiveShadow>
      <boxGeometry args={[p.width, 0.2, p.depth]} />
    </mesh>
    {postXs.flatMap((x) => postZs.map((z) => <mesh key={`pavilion-post-${x}-${z}`} position={[x, p.postHeight / 2, z]} material={M.woodDark} castShadow>
      <boxGeometry args={[p.postSize, p.postHeight, p.postSize]} />
    </mesh>))}
    <mesh geometry={roof} position={[0, 0, 0]} castShadow receiveShadow>
      <meshStandardMaterial color="#a83a2a" roughness={0.76} side={2} />
    </mesh>
    <mesh position={[0, p.postHeight + p.roofHeight + 0.16, 0]} material={M.white} castShadow>
      <boxGeometry args={[p.width * 0.5, 0.14, 0.22]} />
    </mesh>
    <mesh position={[0, 0.46, 0]} material={M.wood} castShadow receiveShadow>
      <boxGeometry args={[1.2, 0.1, 0.78]} />
    </mesh>
    {[[-0.45, -0.28], [0.45, -0.28], [-0.45, 0.28], [0.45, 0.28]].map(([x, z], index) => <mesh key={`pavilion-table-leg-${index}`} position={[x, 0.24, z]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.08, 0.46, 0.08]} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`pavilion-bench-${side}`} position={[0, 0.3, side * 0.68]} material={M.woodLight} castShadow receiveShadow>
      <boxGeometry args={[1.1, 0.1, 0.32]} />
    </mesh>)}
    <Hibiscus position={[p.width / 2 - 0.25, 0.03, 0]} scale={0.55} />
    <Hibiscus position={[-p.width / 2 + 0.25, 0.03, 0]} scale={0.5} />
  </group>;
}

/** 瀬長島右側石板廣場的觀光設施：打卡地標、花圃休憩島、木棧舞台與街頭藝人。 */
export function SenagaPlazaDecor({ locale }: { locale: ActiveLocale }) {
  return <group>
    <PhotoFrameGate />
    <RestIsland />
    <SeasidePavilion />
    <SeasideStage />
    <PlazaSignGate />
    <StreetBusker locale={locale} />
  </group>;
}
