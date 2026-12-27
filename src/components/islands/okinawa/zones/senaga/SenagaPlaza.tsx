'use client';

import { Suspense, useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import CharacterModel from '../../../../world/CharacterModel';
import {
  SENAGA_PLAZA_BENCHES,
  SENAGA_PLAZA_BINOCULARS,
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_EAST_RAILING,
  SENAGA_PLAZA_PARASOLS,
  SENAGA_PLAZA_TOURISTS,
  type SenagaPlazaTourist,
} from '../../../../../data/okinawa/senagaPlaza';
import { createOkinawaTouristAppearance } from '../../../../../features/okinawa/engine/okinawaTouristAppearance';
import { senagaPlazaTouristPoint } from '../../../../../features/okinawa/engine/okinawaSenagaGround';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { SenagaPlazaDecor } from './SenagaPlazaDecor';
import { SenagaShavedIceStand } from './SenagaShavedIceStand';
import { SENAGA_PLAZA_AVENUE_PARASOLS } from '../../../../../data/okinawa/senagaPlazaAvenue';
import { StoneBench } from '../okinawaStoneBench';
import { OkinawaGreetingBubble } from '../../casual/OkinawaGreetingBubble';
import { usePasserbyGreeting } from '../../casual/usePasserbyGreeting';
import type { ActiveLocale } from '../../../../../i18n/types';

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
  return <StoneBench x={x} z={z} rotation={rotation} width={1.6} />;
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
function PlazaTourist({ tourist, locale }: { tourist: SenagaPlazaTourist; locale: ActiveLocale }) {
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
  const pointAt = useCallback(
    (elapsed: number) => senagaPlazaTouristPoint(tourist, elapsed),
    [tourist],
  );
  const greeting = usePasserbyGreeting(tourist.id, locale, pointAt);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const point = senagaPlazaTouristPoint(tourist, clock.elapsedTime);
    groupRef.current.position.set(point.x, 0, point.z);
    groupRef.current.rotation.y = point.yaw;
  });

  return <group ref={groupRef} position={[tourist.from.x, 0, tourist.from.z]}>
    <Suspense fallback={null}>
      <CharacterModel appearance={appearance} moving={walking} showPet={false} />
    </Suspense>
    {greeting && <OkinawaGreetingBubble bubble={greeting} />}
  </group>;
}

/** 瀬長島海邊石板廣場：遮陽傘桌椅、刨冰攤車、打卡地標、休憩島、木棧舞台與 3 位觀光客。 */
export function SenagaPlaza({
  onSelectShavedIce,
  locale,
}: {
  onSelectShavedIce?: () => void;
  locale: ActiveLocale;
}) {
  return <group>
    {/* 單一層淺暖色石材廣場：整片矩形鋪面同時涵蓋露台前緣與東側大廣場，
        舊版圓形疊層與斜交灰石板條已全部移除，不再有兩層地板打架的 Z-fighting。 */}
    <mesh position={[SENAGA_PLAZA_EAST_PLAIN.x, 0.006, SENAGA_PLAZA_EAST_PLAIN.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight} receiveShadow>
      <planeGeometry args={[SENAGA_PLAZA_EAST_PLAIN.width, SENAGA_PLAZA_EAST_PLAIN.depth]} />
    </mesh>

    {SENAGA_PLAZA_PARASOLS.map((prop) => <ParasolTable key={`parasol-${prop.x}-${prop.z}`} {...prop} />)}
    {SENAGA_PLAZA_AVENUE_PARASOLS.map((prop) => <ParasolTable key={`avenue-parasol-${prop.x}-${prop.z}`} {...prop} />)}
    <SenagaShavedIceStand onSelect={onSelectShavedIce} />
    <SenagaPlazaDecor locale={locale} />
    {SENAGA_PLAZA_BINOCULARS.map((prop) => <CoinBinocular key={`binocular-${prop.x}-${prop.z}`} {...prop} />)}
    {SENAGA_PLAZA_BENCHES.map((prop) => <SeasideBench key={prop.id} {...prop} />)}

    <SeasideRailing />

    {SENAGA_PLAZA_TOURISTS.map((tourist) => <PlazaTourist key={tourist.id} tourist={tourist} locale={locale} />)}
  </group>;
}
