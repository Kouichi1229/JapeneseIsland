'use client';

/**
 * 首里赤瓦古民家的屋內場景：榻榻米房、緣側走廊與暖黃燈籠。
 *
 * 與街上街景互斥掛載（進屋時整個街景卸載），因此全站仍只有一顆 WebGL Canvas。
 * 三幕的時間感由燈光與天色切換：傍晚暖橙 → 深夜藍 → 清晨淡金。
 */
import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import IslandCanvas from '../../../world/shared/IslandCanvas';
import CharacterModel from '../../../world/CharacterModel';
import ClampedHtml from '../../../world/ClampedHtml';
import type { CharacterAppearance } from '../../../../types';
import type { ActiveLocale } from '../../../../i18n/types';
import {
  OKINAWA_INN_HOSTESS_APPEARANCE,
  type OkinawaInnStayActId,
} from '../../../../data/okinawa/shuriInnStay';
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import { markSharedMaterials } from '../../../../utils/threeResources';
import { getOkinawaInnCopy } from './okinawaInnCopy';
import InnGuestFigure from './InnGuestFigure';
import InnBookmarkAcquisition from './InnBookmarkAcquisition';

const INN_MATS = {
  lantern: new THREE.MeshStandardMaterial({ color: '#ffe1a3', emissive: '#ffb24d', emissiveIntensity: 1.15, roughness: 0.6 }),
  scroll: new THREE.MeshStandardMaterial({ color: '#fbf3de', roughness: 0.92, emissive: '#fff5dd', emissiveIntensity: 0.16 }),
  futon: new THREE.MeshStandardMaterial({ color: '#fdf7ea', roughness: 0.96 }),
  blanket: new THREE.MeshStandardMaterial({ color: '#3f5f86', roughness: 0.94 }),
  goya: new THREE.MeshStandardMaterial({ color: '#5f8f3a', roughness: 0.8 }),
  egg: new THREE.MeshStandardMaterial({ color: '#f2cf62', roughness: 0.8 }),
  tofu: new THREE.MeshStandardMaterial({ color: '#f7f2e2', roughness: 0.85 }),
  umibudo: new THREE.MeshStandardMaterial({ color: '#8f6ba8', roughness: 0.55, emissive: '#4a2f66', emissiveIntensity: 0.18 }),
  tea: new THREE.MeshStandardMaterial({ color: '#8a6b3c', roughness: 0.5 }),
};
markSharedMaterials(Object.values(INN_MATS));

const MOOD: Record<OkinawaInnStayActId, {
  background: string;
  ambient: number;
  hemi: number;
  keyColor: string;
  keyIntensity: number;
}> = {
  welcome: { background: '#3a2c3f', ambient: 0.62, hemi: 0.5, keyColor: '#ffcf9a', keyIntensity: 1.25 },
  dinner: { background: '#101a2e', ambient: 0.44, hemi: 0.34, keyColor: '#ffbe7a', keyIntensity: 1.05 },
  farewell: { background: '#cfe7ee', ambient: 0.86, hemi: 0.8, keyColor: '#fff1c6', keyIntensity: 1.6 },
};

/** 固定機位：站在庭院往緣側看，讓走廊、燈籠與榻榻米房一次同框。 */
function InnCameraRig() {
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(0, 0.95, -0.8), []);
  useFrame(() => {
    camera.position.set(0, 2.15, 6.4);
    camera.lookAt(look);
  });
  return null;
}

function TatamiRoom() {
  const matsX = [-2.34, -0.78, 0.78, 2.34];
  const matsZ = [-1.9, 0.1];
  return <group>
    <mesh position={[0, -0.05, -0.35]} material={M.woodDark} receiveShadow>
      <boxGeometry args={[6.3, 0.1, 5.1]} />
    </mesh>
    {matsX.map((x) => matsZ.map((z) => <group key={`mat-${x}-${z}`}>
      <mesh position={[x, 0.02, z]} material={M.tatami} receiveShadow>
        <boxGeometry args={[1.5, 0.06, 1.94]} />
      </mesh>
      <mesh position={[x, 0.055, z]} material={M.tatamiTrim}>
        <boxGeometry args={[1.54, 0.012, 1.98]} />
      </mesh>
    </group>))}
    <mesh position={[0, 2.42, -0.35]} material={M.wood}>
      <boxGeometry args={[6.3, 0.1, 5.1]} />
    </mesh>
    {[-2.2, 0, 2.2].map((x) => <mesh key={`beam-${x}`} position={[x, 2.32, -0.35]} material={M.woodDark}>
      <boxGeometry args={[0.14, 0.14, 5.1]} />
    </mesh>)}
    {/* 後方障子牆 */}
    <mesh position={[0, 1.22, -2.9]} material={M.plaster} receiveShadow>
      <boxGeometry args={[6.3, 2.44, 0.1]} />
    </mesh>
    {[-2.25, -0.75, 0.75, 2.25].map((x) => <group key={`shoji-${x}`} position={[x, 1.28, -2.84]}>
      <mesh material={M.shojiPaper}>
        <boxGeometry args={[1.38, 1.8, 0.04]} />
      </mesh>
      {[-0.46, 0, 0.46].map((bar) => <mesh key={`sv-${bar}`} position={[bar, 0, 0.03]} material={M.woodDark}>
        <boxGeometry args={[0.035, 1.8, 0.03]} />
      </mesh>)}
      {[-0.6, -0.2, 0.2, 0.6].map((bar) => <mesh key={`sh-${bar}`} position={[0, bar, 0.03]} material={M.woodDark}>
        <boxGeometry args={[1.38, 0.032, 0.03]} />
      </mesh>)}
    </group>)}
    {/* 左右側牆 */}
    {[-1, 1].map((side) => <mesh key={`wall-${side}`} position={[side * 3.1, 1.22, -0.35]} material={M.plaster} receiveShadow>
      <boxGeometry args={[0.1, 2.44, 5.1]} />
    </mesh>)}
    {/* 床の間：掛軸與一枝花 */}
    <group position={[-2.62, 0, -2.7]}>
      <mesh position={[0, 0.34, 0]} material={M.woodDark}>
        <boxGeometry args={[0.94, 0.68, 0.42]} />
      </mesh>
      <mesh position={[0, 1.16, -0.06]} material={INN_MATS.scroll}>
        <boxGeometry args={[0.44, 1.02, 0.04]} />
      </mesh>
      <mesh position={[0, 1.16, -0.02]} material={M.woodDark}>
        <boxGeometry args={[0.5, 0.06, 0.05]} />
      </mesh>
      <mesh position={[0, 0.5, 0.08]} material={M.skyBlue}>
        <cylinderGeometry args={[0.07, 0.1, 0.24, 10]} />
      </mesh>
      {[-0.06, 0.05].map((tilt, index) => <mesh key={`branch-${index}`} position={[tilt, 0.78, 0.08]} rotation={[0, 0, tilt * 3]} material={M.leafLight}>
        <cylinderGeometry args={[0.012, 0.016, 0.42, 6]} />
      </mesh>)}
    </group>
    {/* 房內暖黃燈籠：吊燈籠與兩座行燈，只用自發光紙罩，不加點光源。 */}
    <HangingLantern position={[0.15, 1.82, -1.0]} />
    <Andon position={[2.55, 0, -2.15]} />
    <Andon position={[-2.55, 0, -0.6]} />
  </group>;
}

/** 緣側前方的石庭：讓站在庭院往內看的機位有地面可踩，不停在半空中。 */
function GardenForeground() {
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 5.3]} receiveShadow>
      <planeGeometry args={[8.4, 3.4]} />
      <meshStandardMaterial color="#54493d" roughness={0.95} />
    </mesh>
    {[[-1.5, 4.6], [0.9, 5.3], [-0.4, 6.1]].map(([x, z], index) => <mesh key={`garden-step-${index}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, z]}>
      <circleGeometry args={[0.42, 14]} />
      <meshStandardMaterial color="#8d8577" roughness={0.9} />
    </mesh>)}
    <mesh position={[2.9, 0.28, 4.9]} castShadow>
      <boxGeometry args={[0.3, 0.56, 0.3]} />
      <meshStandardMaterial color="#7c756a" roughness={0.92} />
    </mesh>
    <mesh position={[2.9, 0.62, 4.9]}>
      <boxGeometry args={[0.42, 0.12, 0.42]} />
      <meshStandardMaterial color="#a9a294" roughness={0.88} />
    </mesh>
  </group>;
}

function HangingLantern({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.34, 0]} material={M.woodDark}>
      <cylinderGeometry args={[0.012, 0.012, 0.52, 6]} />
    </mesh>
    <mesh material={INN_MATS.lantern}>
      <cylinderGeometry args={[0.17, 0.17, 0.32, 14]} />
    </mesh>
    <mesh position={[0, 0.19, 0]} material={M.woodDark}>
      <cylinderGeometry args={[0.1, 0.1, 0.05, 10]} />
    </mesh>
    <mesh position={[0, -0.19, 0]} material={M.woodDark}>
      <cylinderGeometry args={[0.1, 0.1, 0.05, 10]} />
    </mesh>
  </group>;
}

function EngawaCorridor() {
  const planks = Array.from({ length: 11 }, (_, index) => -3.0 + index * 0.6);
  return <group>
    <mesh position={[0, 0.03, 2.95]} material={M.wood} receiveShadow>
      <boxGeometry args={[6.3, 0.08, 1.5]} />
    </mesh>
    {planks.map((x) => <mesh key={`plank-${x.toFixed(2)}`} position={[x, 0.075, 2.95]} material={M.woodLight}>
      <boxGeometry args={[0.06, 0.01, 1.5]} />
    </mesh>)}
    {[-3.0, 3.0].map((x) => <mesh key={`post-${x}`} position={[x, 0.1, 3.62]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.16, 2.4, 0.16]} />
    </mesh>)}
    <mesh position={[0, 0.92, 3.62]} material={M.wood}>
      <boxGeometry args={[6.3, 0.1, 0.12]} />
    </mesh>
    <mesh position={[0, 2.34, 3.62]} material={M.wood}>
      <boxGeometry args={[6.3, 0.14, 0.14]} />
    </mesh>
    {[-2.1, 0, 2.1].map((x) => <mesh key={`baluster-${x}`} position={[x, 0.5, 3.62]} material={M.woodLight}>
      <boxGeometry args={[0.07, 0.9, 0.07]} />
    </mesh>)}
    {[-2.1, 2.1].map((x) => <Andon key={`andon-${x}`} position={[x, 0, 3.3]} />)}
  </group>;
}

/** 暖黃燈籠：自發光紙罩＋木框，不加任何 PointLight，維持手機效能。 */
function Andon({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.06, 0]} material={M.woodDark}>
      <boxGeometry args={[0.42, 0.08, 0.42]} />
    </mesh>
    {[[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].map(([x, z], index) => (
      <mesh key={`andon-post-${index}`} position={[x, 0.44, z]} material={M.wood}>
        <boxGeometry args={[0.035, 0.72, 0.035]} />
      </mesh>
    ))}
    <mesh position={[0, 0.44, 0]} material={INN_MATS.lantern}>
      <boxGeometry args={[0.3, 0.56, 0.3]} />
    </mesh>
    <mesh position={[0, 0.86, 0]} material={M.woodDark}>
      <boxGeometry args={[0.44, 0.08, 0.44]} />
    </mesh>
  </group>;
}

/** 送餐用的矮桌：ゴーヤーチャンプルー、海ぶどう、さんぴん茶。 */
function MealTable({ served }: { served: boolean }) {
  return <group position={[0, 0, 0.15]}>
    {[[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]].map(([x, z], index) => (
      <mesh key={`chabudai-leg-${index}`} position={[x, 0.16, z]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.08, 0.32, 0.08]} />
      </mesh>
    ))}
    <mesh position={[0, 0.35, 0]} material={M.woodLight} castShadow receiveShadow>
      <boxGeometry args={[1.5, 0.07, 1.1]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`zabuton-${side}`} position={[side * 1.05, 0.055, 0.15]} material={M.clothRed} receiveShadow>
      <boxGeometry args={[0.72, 0.08, 0.72]} />
    </mesh>)}
    {served && <group>
      <mesh position={[0, 0.39, 0]} material={M.wood}>
        <boxGeometry args={[1.1, 0.03, 0.72]} />
      </mesh>
      {/* ゴーヤーチャンプルー */}
      <mesh position={[-0.3, 0.46, 0.1]} material={M.white}>
        <cylinderGeometry args={[0.21, 0.16, 0.1, 16]} />
      </mesh>
      {[-0.11, 0, 0.11].map((dx) => <mesh key={`goya-${dx}`} position={[-0.3 + dx, 0.505, 0.1]} material={INN_MATS.goya}>
        <boxGeometry args={[0.07, 0.035, 0.05]} />
      </mesh>)}
      {[[-0.22, -0.02], [-0.38, 0.19]].map(([dx, dz], index) => <mesh key={`egg-${index}`} position={[-0.3 + dx, 0.5, 0.1 + dz]} material={INN_MATS.egg}>
        <boxGeometry args={[0.06, 0.03, 0.045]} />
      </mesh>)}
      <mesh position={[-0.3, 0.5, 0.24]} material={INN_MATS.tofu}>
        <boxGeometry args={[0.05, 0.03, 0.04]} />
      </mesh>
      {/* 海ぶどう */}
      <mesh position={[0.32, 0.415, 0.08]} material={M.woodDark}>
        <cylinderGeometry args={[0.2, 0.2, 0.03, 16]} />
      </mesh>
      {Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2;
        return <mesh key={`umibudo-${index}`} position={[0.32 + Math.cos(angle) * 0.09, 0.46, 0.08 + Math.sin(angle) * 0.09]} material={INN_MATS.umibudo}>
          <sphereGeometry args={[0.035, 6, 5]} />
        </mesh>;
      })}
      {/* さんぴん茶 */}
      <mesh position={[0.28, 0.5, -0.2]} material={M.skyBlue}>
        <cylinderGeometry args={[0.07, 0.08, 0.16, 12]} />
      </mesh>
      <mesh position={[0.28, 0.58, -0.2]} material={M.woodDark}>
        <cylinderGeometry args={[0.072, 0.072, 0.015, 12]} />
      </mesh>
      <mesh position={[0.28, 0.6, -0.2]} material={M.woodDark}>
        <sphereGeometry args={[0.026, 8, 6]} />
      </mesh>
      <mesh position={[0.18, 0.42, -0.24]} material={INN_MATS.tea}>
        <cylinderGeometry args={[0.05, 0.04, 0.06, 10]} />
      </mesh>
    </group>}
  </group>;
}

function Futon() {
  return <group position={[-2.25, 0, -1.75]} rotation={[0, Math.PI / 2, 0]}>
    <mesh position={[0, 0.1, 0]} material={INN_MATS.futon} receiveShadow>
      <boxGeometry args={[1.1, 0.18, 2.0]} />
    </mesh>
    <mesh position={[0, 0.21, 0.62]} material={INN_MATS.futon}>
      <boxGeometry args={[0.62, 0.12, 0.34]} />
    </mesh>
    <mesh position={[0, 0.2, -0.16]} material={INN_MATS.blanket} receiveShadow>
      <boxGeometry args={[1.16, 0.07, 1.2]} />
    </mesh>
  </group>;
}

/** 右前方的格柵拉門：點擊即走出民宿，回到島上。 */
function InnExitDoor({ locale, onExit }: { locale: ActiveLocale; onExit: () => void }) {
  const copy = getOkinawaInnCopy(locale);
  const slide = useRef<THREE.Mesh>(null);
  const opened = useRef(false);
  useFrame((_, delta) => {
    if (!slide.current || !opened.current) return;
    slide.current.position.x = Math.min(slide.current.position.x + delta * 2.4, 3.4);
  });
  return <group>
    <mesh position={[3.1, 1.24, 1.55]} material={M.woodDark}>
      <boxGeometry args={[0.16, 2.3, 0.16]} />
    </mesh>
    <mesh ref={slide} position={[2.2, 1.24, 2.18]}
      onClick={(event) => {
        event.stopPropagation();
        if (opened.current) return;
        opened.current = true;
        window.setTimeout(onExit, 260);
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      <boxGeometry args={[1.7, 2.16, 0.06]} />
      <meshStandardMaterial color="#f6eed6" emissive="#ffd79a" emissiveIntensity={0.42} roughness={0.85} />
    </mesh>
    {[-0.55, 0, 0.55].map((offset) => <mesh key={`exit-frame-${offset}`} position={[2.2 + offset, 1.24, 2.22]} material={M.woodDark}>
      <boxGeometry args={[0.04, 2.16, 0.03]} />
    </mesh>)}
    <mesh position={[1.52, 1.24, 2.22]} material={M.wood}>
      <boxGeometry args={[0.12, 2.3, 0.14]} />
    </mesh>
    <mesh position={[2.2, 1.24, 2.22]} material={M.gold}>
      <boxGeometry args={[0.05, 0.3, 0.02]} />
    </mesh>
    <ClampedHtml position={[2.2, 2.5, 2.3]} distanceFactor={9} minScale={0.62} maxScale={1}>
      <div className="okinawa-inn-door-pill">{copy.finish}</div>
    </ClampedHtml>
  </group>;
}

function InnLighting({ actId }: { actId: OkinawaInnStayActId }) {
  const mood = MOOD[actId];
  return <>
    <ambientLight intensity={mood.ambient} color="#ffe6c2" />
    <hemisphereLight args={['#fff0d2', '#6b4a32', mood.hemi]} />
    <directionalLight position={[2.6, 3.4, 4.2]} intensity={mood.keyIntensity} color={mood.keyColor} />
  </>;
}

export default function ShuriInnInteriorStage({
  appearance,
  locale,
  actId,
  onExit,
}: {
  appearance: CharacterAppearance;
  locale: ActiveLocale;
  actId: OkinawaInnStayActId;
  onExit: () => void;
}) {
  const mood = MOOD[actId];
  const served = actId !== 'welcome';
  const [bookmarkHeld, setBookmarkHeld] = useState(false);
  return <div className="okinawa-inn-stage">
    <IslandCanvas profile="standard" cleanup camera={{ position: [0, 2.15, 6.4], fov: 58, near: 0.1, far: 40 }}>
      <color attach="background" args={[mood.background]} />
      <InnCameraRig />
      <InnLighting actId={actId} />
      <GardenForeground />
      <TatamiRoom />
      <EngawaCorridor />
      <MealTable served={served} />
      {served && <Futon />}
      <InnExitDoor locale={locale} onExit={onExit} />
      <InnBookmarkAcquisition active={actId === 'farewell'} onAcquired={() => setBookmarkHeld(true)} />
      <Suspense fallback={null}>
        <CharacterModel
          appearance={OKINAWA_INN_HOSTESS_APPEARANCE}
          position={[0.95, 0, 0.35]}
          rotation={-1.1}
          wave={actId === 'welcome'}
          showPet={false}
        />
        <InnGuestFigure
          appearance={appearance}
          faceCamera={actId === 'farewell'}
          heldBookmark={bookmarkHeld}
        />
      </Suspense>
    </IslandCanvas>
  </div>;
}
