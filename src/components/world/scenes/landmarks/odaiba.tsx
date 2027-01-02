'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ISLAND_SURFACE_Y,
  ODAIBA_BAY,
  ODAIBA_BOARDWALK,
  ODAIBA_BRIDGE,
  ODAIBA_COVE,
  odaibaBridgeCableY,
} from '../../islandLayout';
import { NIGHT_AMBER } from '../../nightLighting';
import { DistrictInstancedBatch } from '../../districts/DistrictInstancedBatch';
import { fujiTvParts } from '@/features/world/engine/odaibaFujiTvParts';
import {
  odaibaSeasidePortalFrame,
  odaibaSeasidePortalParts,
  odaibaSeasidePortalRing,
} from '@/features/world/engine/odaibaSeasidePortal';
import { ODAIBA_BOARDWALK_BENCHES, ODAIBA_SEASIDE_PARK as PARK, type OdaibaBenchSpec } from '@/data/world/odaibaLayout';
import { odaibaBenchSurfaceY } from '@/features/world/engine/odaibaBoardwalkProps';
import { FujiTvBoard, SeasideParkBoard } from './odaibaSigns';
import { playPortalWarp } from '@/utils/soundEffects';

/** 水平護欄：等距立柱＋上下橫桿，座落於指定高度；夜間沿扶手亮起暖光。 */
export function RailRun({ from, to, y, height = 0.52, night = false }: { from: [number, number]; to: [number, number]; y: number; height?: number; night?: boolean }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.max(2, Math.round(length / 0.55) + 1);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return <group position={[(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    {Array.from({ length: count }, (_, index) => <mesh key={index} position={[0, height / 2, -length / 2 + (length / (count - 1)) * index]}>
      <boxGeometry args={[0.05, height, 0.05]} />
      <meshStandardMaterial color="#f2f6f8" roughness={0.55} metalness={0.25} />
    </mesh>)}
    <mesh position={[0, height, 0]}><boxGeometry args={[0.07, 0.06, length]} /><meshStandardMaterial color="#fbfdfe" roughness={0.45} metalness={0.3} /></mesh>
    <mesh position={[0, height * 0.55, 0]}><boxGeometry args={[0.035, 0.035, length]} /><meshStandardMaterial color="#e2e8ec" roughness={0.6} /></mesh>
    {night && <mesh position={[0, height + 0.045, 0]}>
      <boxGeometry args={[0.085, 0.03, length]} />
      <meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={1.7} toneMapped={false} />
    </mesh>}
  </group>;
}

/* ------------------------------------------------------------------ *
 * 木棧道觀景長椅：座標、朝向與尺寸全部讀 `ODAIBA_BOARDWALK_BENCHES`，
 * 由 `odaibaBenchClearance` 保證與自由女神像石座、四邊欄杆至少 0.4m 淨距。
 * ------------------------------------------------------------------ */

export function OdaibaBoardwalkBench({ bench, surfaceY }: { bench: OdaibaBenchSpec; surfaceY: number }) {
  return <group position={[bench.x, surfaceY + 0.2, bench.z]} rotation={[0, bench.yaw, 0]}>
    <mesh castShadow><boxGeometry args={[bench.width, 0.07, bench.depth - 0.01]} /><meshStandardMaterial color="#a9764a" roughness={0.92} /></mesh>
    <mesh position={[0, 0.24, -0.12]} rotation={[-0.18, 0, 0]}><boxGeometry args={[bench.width, 0.24, 0.05]} /><meshStandardMaterial color="#a9764a" roughness={0.92} /></mesh>
    {[-bench.width * 0.36, bench.width * 0.36].map((bx) => <mesh key={bx} position={[bx, -0.1, 0]}>
      <boxGeometry args={[0.06, 0.2, 0.24]} />
      <meshStandardMaterial color="#7d5a3c" roughness={0.95} />
    </mesh>)}
  </group>;
}

/* ------------------------------------------------------------------ *
 * 御台場海濱公園入口：木質雙柱拱門 ＋ 指示牌 ＋ 地面發光互動光圈。
 * 座標、柱高與觸發半徑全部讀 `features/world/engine/odaibaSeasidePortal`，
 * 是「御台場海濱公園＆台場公園」實境沙盒的標準入口觸發點。
 * ------------------------------------------------------------------ */

export function OdaibaSeasideParkPortal({ baseY, night }: { baseY: number; night: boolean }) {
  const parts = useMemo(() => odaibaSeasidePortalParts({ baseY }), [baseY]);
  const ring = useMemo(() => odaibaSeasidePortalRing(baseY), [baseY]);
  const frame = useMemo(() => odaibaSeasidePortalFrame(baseY), [baseY]);
  const ringRef = useRef<THREE.Mesh>(null);
  const [armed, setArmed] = useState(false);
  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const pulse = 0.72 + Math.sin(clock.elapsedTime * 2.1) * 0.18;
    const material = ringRef.current.material as THREE.MeshStandardMaterial;
    material.emissiveIntensity = (night ? 1.9 : 1.1) * pulse;
    ringRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.1) * 0.035);
  });
  const enter = () => {
    setArmed(true);
    playPortalWarp();
    window.setTimeout(() => setArmed(false), 1200);
  };
  return <group
    name="odaiba-seaside-park-portal"
    onClick={(event) => { event.stopPropagation(); enter(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    userData={{ portalTriggerRadius: PARK.triggerRadius, portalTarget: 'odaiba-seaside-park-1f1' }}
  >
    <DistrictInstancedBatch groups={parts} />
    <SeasideParkBoard baseY={baseY} />
    {/* 地面發光互動光圈 */}
    <mesh ref={ringRef} position={ring.position} rotation={ring.rotation as [number, number, number]}>
      <torusGeometry args={[PARK.ringRadius, PARK.ringTube, 8, 40]} />
      <meshStandardMaterial
        color={PARK.colors.glow}
        emissive={PARK.colors.glow}
        emissiveIntensity={1.4}
        roughness={0.3}
        toneMapped={false}
      />
    </mesh>
    {/* 光圈內的柔光面：站在圈內的玩家一眼就知道這是入口 */}
    <mesh position={[PARK.x, frame.ringY - 0.002, PARK.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[PARK.ringRadius * 0.94, 32]} />
      <meshBasicMaterial
        color={armed ? PARK.colors.glowWarm : PARK.colors.glow}
        transparent
        opacity={armed ? 0.42 : 0.2}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
    {/* 導覽標示：光圈上方的三道浮動箭頭，指向拱門後方的海濱步道 */}
    {[0, 1, 2].map((index) => <mesh
      key={`arrow-${index}`}
      position={[PARK.x, baseY + 0.62 + index * 0.26, PARK.z + 0.55]}
      rotation={[0, PARK.yaw, Math.PI]}
    >
      <coneGeometry args={[0.09, 0.16, 3]} />
      <meshStandardMaterial
        color={PARK.colors.glowWarm}
        emissive={PARK.colors.glowWarm}
        emissiveIntensity={1.5}
        toneMapped={false}
        transparent
        opacity={0.85 - index * 0.16}
      />
    </mesh>)}
  </group>;
}

/* ------------------------------------------------------------------ *
 * 東京・台場（推測與傳聞島）
 * 左半區御台場海濱公園：東京灣沙灘、木棧道觀景台與自由女神像；
 * 右半區彩虹大橋：白色雙主塔懸索橋，橋面可直接走上展望端；
 * 正後方保留富士電視台鋼骨與球體展望室。座標與 islandLayout 共用。
 * ------------------------------------------------------------------ */

export function OdaibaSeasidePark({ night }: { night: boolean }) {
  const deck = ODAIBA_BOARDWALK;
  const bay = ODAIBA_BAY;
  const left = deck.x - deck.halfWidth;
  const right = deck.x + deck.halfWidth;
  const back = deck.z - deck.halfDepth;
  const front = deck.z + deck.halfDepth;
  const plankCount = 8;
  return <group>
    {/* 東京灣沙灘與海水：沙環外緣銜接島面草地 */}
    <mesh position={[bay.x, 0.563, bay.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[bay.sandRadius, 30]} />
      <meshStandardMaterial color="#eadfc2" roughness={0.98} flatShading />
    </mesh>
    <mesh position={[bay.x, 0.572, bay.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[bay.waterRadius, 30]} />
      <meshStandardMaterial color="#4fb2cf" roughness={0.12} metalness={0.32} transparent opacity={0.94} />
    </mesh>
    {[0.62, 0.82].map((ratio) => <mesh key={ratio} position={[bay.x, 0.576, bay.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[bay.waterRadius * ratio, bay.waterRadius * ratio + 0.05, 30]} />
      <meshStandardMaterial color="#e6f8ff" transparent opacity={0.45} roughness={0.2} />
    </mesh>)}
    {/* 木棧道觀景台 */}
    <group position={[deck.x, deck.y, deck.z]}>
      <mesh position={[0, -0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[deck.halfWidth * 2, 0.14, deck.halfDepth * 2]} />
        <meshStandardMaterial color="#b5854f" roughness={0.94} flatShading />
      </mesh>
      {Array.from({ length: plankCount }, (_, index) => <mesh key={`plank-${index}`} position={[0, 0.005, -deck.halfDepth + 0.26 + (index * (deck.halfDepth * 2 - 0.52)) / (plankCount - 1)]}>
        <boxGeometry args={[deck.halfWidth * 2 - 0.08, 0.03, 0.36]} />
        <meshStandardMaterial color={index % 2 ? '#d3a267' : '#c4955c'} roughness={0.9} flatShading />
      </mesh>)}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`post-${sx}-${sz}`} position={[sx * (deck.halfWidth - 0.28), -0.35, sz * (deck.halfDepth - 0.28)]}>
        <cylinderGeometry args={[0.07, 0.09, 0.46, 6]} />
        <meshStandardMaterial color="#7d5a3c" roughness={0.95} />
      </mesh>))}
      <RailRun from={[-deck.halfWidth, -deck.halfDepth]} to={[-deck.halfWidth, deck.halfDepth]} y={0} night={night} />
      <RailRun from={[-deck.halfWidth, -deck.halfDepth]} to={[deck.halfWidth, -deck.halfDepth]} y={0} night={night} />
      <RailRun from={[-deck.halfWidth, deck.halfDepth]} to={[-deck.stairHalfWidth, deck.halfDepth]} y={0} night={night} />
      <RailRun from={[deck.stairHalfWidth, deck.halfDepth]} to={[deck.halfWidth, deck.halfDepth]} y={0} night={night} />
      {/* 海濱燈柱（長椅改由 `OdaibaBoardwalkBench` 依淨距表獨立擺放） */}
      {[[-deck.halfWidth + 0.35, -deck.halfDepth + 0.35], [deck.halfWidth - 0.4, -deck.halfDepth + 0.35]].map(([lx, lz]) => <group key={`lamp-${lx}`} position={[lx, 0, lz]}>
        <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.035, 0.045, 1.24, 6]} /><meshStandardMaterial color="#5f6a70" metalness={0.4} roughness={0.5} /></mesh>
        <mesh position={[0, 1.3, 0]}><sphereGeometry args={[0.12, 10, 8]} /><meshStandardMaterial color="#fff6dd" emissive={night ? NIGHT_AMBER : '#ffe2a1'} emissiveIntensity={night ? 2.2 : 0.55} toneMapped={false} /></mesh>
      </group>)}
    </group>
    {/* 入口斜坡 */}
    <mesh
      position={[(deck.x), (deck.y + ISLAND_SURFACE_Y) / 2 - 0.05, (deck.stairStartZ + deck.stairEndZ) / 2]}
      rotation={[Math.atan2(deck.y - ISLAND_SURFACE_Y, deck.stairStartZ - deck.stairEndZ), 0, 0]}
      castShadow
    >
      <boxGeometry args={[deck.stairHalfWidth * 2, 0.1, Math.hypot(deck.stairStartZ - deck.stairEndZ, deck.y - ISLAND_SURFACE_Y)]} />
      <meshStandardMaterial color="#c4955c" roughness={0.92} flatShading />
    </mesh>
    <mesh position={[deck.x, 0.565, front + 1.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[4.6, 2.6]} />
      <meshStandardMaterial color="#d8d2c4" roughness={0.98} />
    </mesh>
    {left < right && <mesh position={[(left + right) / 2, 0.566, front + 2.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[4.7, 0.8]} />
      <meshStandardMaterial color="#cfc8b8" roughness={0.98} />
    </mesh>}
    {/* 自由女神像旁的海濱步道入口：雙柱拱門、指示牌與發光互動光圈 */}
    <OdaibaSeasideParkPortal baseY={deck.y} night={night} />
    {/* 觀景長椅：甲板右側一張、階梯下方入口廣場一張（皆與石座保持 ≥0.4m 淨距） */}
    {ODAIBA_BOARDWALK_BENCHES.map((bench) => <OdaibaBoardwalkBench
      key={bench.id}
      bench={bench}
      surfaceY={odaibaBenchSurfaceY(bench, deck.y, ISLAND_SURFACE_Y)}
    />)}
    {/* 台階下方的海濱步道鋪面：把拱門光圈接到入口廣場（貼地，不浮空） */}
    <mesh position={[PARK.x, ISLAND_SURFACE_Y + 0.006, deck.stairStartZ + 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[1.6, 0.8]} />
      <meshStandardMaterial color="#d3a267" roughness={0.94} flatShading />
    </mesh>
  </group>;
}

/** 御台場自由女神像：薄荷綠長袍、七道光芒皇冠、高舉金色火炬與左手書板。 */
export function OdaibaLibertyStatue({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const bronze = '#9ecbb8';
  const bronzeLight = '#b7dbca';
  const bronzeDark = '#7fae9d';
  return <group position={position} rotation={[0, rotation, 0]} scale={1.06}>
    {/* 花崗岩基座 */}
    <mesh position={[0, 0.13, 0]} castShadow receiveShadow><boxGeometry args={[1.04, 0.26, 1.04]} /><meshStandardMaterial color="#b9b3a4" roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.29, 0]}><boxGeometry args={[1.18, 0.1, 1.18]} /><meshStandardMaterial color="#cfc9ba" roughness={0.94} flatShading /></mesh>
    <mesh position={[0, 0.44, 0]}><boxGeometry args={[0.84, 0.22, 0.84]} /><meshStandardMaterial color="#a8a293" roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.96, 0.08, 0.96]} /><meshStandardMaterial color="#c3bdae" roughness={0.94} flatShading /></mesh>
    {/* 長袍：由下擺收束至肩部，外加一層衣褶 */}
    <mesh position={[0, 1.44, 0]} castShadow><cylinderGeometry args={[0.26, 0.46, 1.72, 9]} /><meshStandardMaterial color={bronze} roughness={0.72} flatShading /></mesh>
    <mesh position={[0, 1.38, 0.03]} scale={[0.66, 1, 0.66]}><cylinderGeometry args={[0.27, 0.47, 1.6, 9]} /><meshStandardMaterial color={bronzeDark} roughness={0.78} flatShading /></mesh>
    <mesh position={[0, 0.68, 0]} rotation={[0, Math.PI / 9, 0]}><cylinderGeometry args={[0.46, 0.5, 0.16, 9]} /><meshStandardMaterial color={bronzeDark} roughness={0.8} flatShading /></mesh>
    {/* 肩、胸與垂墜衣褶 */}
    <mesh position={[0, 2.3, 0]}><sphereGeometry args={[0.26, 10, 8]} /><meshStandardMaterial color={bronzeLight} roughness={0.7} flatShading /></mesh>
    <mesh position={[0, 2.2, 0.2]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.3, 0.5, 0.06]} /><meshStandardMaterial color={bronzeLight} roughness={0.7} /></mesh>
    <mesh position={[-0.2, 1.6, 0.2]} rotation={[0, 0, 0.08]}><boxGeometry args={[0.12, 1.2, 0.05]} /><meshStandardMaterial color={bronzeDark} roughness={0.78} /></mesh>
    {/* 頸與頭 */}
    <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.09, 0.11, 0.12, 8]} /><meshStandardMaterial color={bronzeLight} roughness={0.68} /></mesh>
    <mesh position={[0, 2.7, 0]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color={bronzeLight} roughness={0.68} flatShading /></mesh>
    {/* 七道光芒皇冠 */}
    <mesh position={[0, 2.84, 0]}><cylinderGeometry args={[0.18, 0.19, 0.09, 10]} /><meshStandardMaterial color={bronzeDark} roughness={0.65} /></mesh>
    {Array.from({ length: 7 }, (_, index) => {
      const angle = (index / 7) * Math.PI * 2;
      return <mesh key={`ray-${index}`} position={[Math.cos(angle) * 0.18, 2.98, Math.sin(angle) * 0.18]} rotation={[0, -angle, 0]}>
        <coneGeometry args={[0.032, 0.24, 4]} />
        <meshStandardMaterial color={bronzeLight} roughness={0.6} flatShading />
      </mesh>;
    })}
    {/* 右手高舉火炬 */}
    <group position={[0.22, 2.36, 0.02]} rotation={[0, 0, -0.26]}>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.075, 0.085, 0.42, 6]} /><meshStandardMaterial color={bronze} roughness={0.72} flatShading /></mesh>
      <mesh position={[0, 0.46, 0]}><cylinderGeometry args={[0.05, 0.06, 0.14, 6]} /><meshStandardMaterial color="#d8b25c" metalness={0.65} roughness={0.3} /></mesh>
      <mesh position={[0, 0.62, 0]}><icosahedronGeometry args={[0.11, 0]} /><meshStandardMaterial color="#ffd45e" emissive="#ffab21" emissiveIntensity={2.4} toneMapped={false} /></mesh>
      <mesh position={[0, 0.62, 0]} scale={3.2}><sphereGeometry args={[0.11, 10, 8]} /><meshBasicMaterial color="#ffd27a" transparent opacity={0.26} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
    </group>
    {/* 左手書板 */}
    <group position={[-0.26, 2.12, 0.1]} rotation={[0, 0, 0.14]}>
      <mesh position={[0, 0.02, 0]} rotation={[0, 0.18, 0]}><boxGeometry args={[0.28, 0.42, 0.07]} /><meshStandardMaterial color={bronzeLight} roughness={0.68} flatShading /></mesh>
      <mesh position={[0.14, 0.12, 0.02]} rotation={[0, 0.18, 0]}><boxGeometry args={[0.06, 0.16, 0.08]} /><meshStandardMaterial color={bronze} roughness={0.7} /></mesh>
    </group>
  </group>;
}

export function OdaibaRainbowBridge({ night }: { night: boolean }) {
  const bridge = ODAIBA_BRIDGE;
  const deckLength = bridge.modelEndX - bridge.rampStartX;
  const deckMidX = (bridge.rampStartX + bridge.modelEndX) / 2;
  const rampAngle = Math.atan2(bridge.deckY - ISLAND_SURFACE_Y, bridge.rampEndX - bridge.rampStartX);
  const cables = useMemo(() => {
    const samples = 30;
    return [-1, 1].map((side) => new THREE.CatmullRomCurve3(Array.from({ length: samples + 1 }, (_, index) => {
      const x = bridge.rampStartX + (deckLength * index) / samples;
      return new THREE.Vector3(x, odaibaBridgeCableY(x), bridge.z + side * (bridge.halfWidth - 0.12));
    })));
  }, [bridge, deckLength]);
  const hangers = useMemo(() => {
    const xs: number[] = [];
    for (let x = bridge.rampEndX + 0.3; x < bridge.modelEndX - 0.15; x += 0.5) {
      if (bridge.towers.some((tower) => Math.abs(tower - x) < 0.32)) continue;
      xs.push(x);
    }
    return xs;
  }, [bridge]);
  const rainbow = ['#e2554f', '#f0a13e', '#f2d24e', '#6fbf74', '#5b9bd5', '#9b7bc4'];
  return <group>
    {/* 橋面、護欄與引道 */}
    <mesh position={[deckMidX, bridge.deckY - 0.08, bridge.z]} castShadow receiveShadow>
      <boxGeometry args={[deckLength, 0.16, bridge.halfWidth * 2]} />
      <meshStandardMaterial color="#dde3e6" roughness={0.72} metalness={0.15} flatShading />
    </mesh>
    {Array.from({ length: 16 }, (_, index) => <mesh key={`deck-panel-${index}`} position={[bridge.rampStartX + (deckLength * (index + 0.5)) / 16, bridge.deckY + 0.005, bridge.z]}>
      <boxGeometry args={[deckLength / 16 - 0.06, 0.02, bridge.halfWidth * 2 - 0.08]} />
      <meshStandardMaterial color={index % 2 ? '#e8edef' : '#d7dee1'} roughness={0.66} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`girder-${side}`} position={[deckMidX, bridge.deckY - 0.2, bridge.z + side * (bridge.halfWidth - 0.05)]}>
      <boxGeometry args={[deckLength, 0.26, 0.12]} />
      <meshStandardMaterial color="#c9d2d6" roughness={0.6} metalness={0.25} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`light-strip-${side}`} position={[deckMidX, bridge.deckY + 0.03, bridge.z + side * (bridge.halfWidth - 0.02)]}>
      <boxGeometry args={[deckLength, 0.035, 0.05]} />
      <meshStandardMaterial color={night ? '#fff3cf' : '#f6f7f5'} emissive={night ? '#ffd98a' : '#c8d4da'} emissiveIntensity={night ? 1.6 : 0.25} toneMapped={false} />
    </mesh>)}
    {rainbow.map((color, index) => {
      const segment = deckLength / rainbow.length;
      const x = bridge.rampStartX + segment * (index + 0.5);
      return [-1, 1].map((side) => <mesh key={`rainbow-${index}-${side}`} position={[x, bridge.deckY - 0.3, bridge.z + side * (bridge.halfWidth + 0.02)]}>
        <boxGeometry args={[segment * 0.86, 0.05, 0.05]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={night ? 1.5 : 0.4} toneMapped={false} />
      </mesh>);
    })}
    <RailRun from={[bridge.rampStartX, bridge.z - bridge.halfWidth]} to={[bridge.modelEndX, bridge.z - bridge.halfWidth]} y={bridge.deckY} night={night} />
    <RailRun from={[bridge.rampStartX, bridge.z + bridge.halfWidth]} to={[bridge.modelEndX, bridge.z + bridge.halfWidth]} y={bridge.deckY} night={night} />
    {/* 引道兩側的斜護欄 */}
    {[-1, 1].map((side) => {
      const rampLength = Math.hypot(bridge.rampEndX - bridge.rampStartX, bridge.deckY - ISLAND_SURFACE_Y);
      return <group key={`ramp-rail-${side}`} position={[(bridge.rampStartX + bridge.rampEndX) / 2, (bridge.deckY + ISLAND_SURFACE_Y) / 2, bridge.z + side * bridge.halfWidth]} rotation={[0, 0, rampAngle]}>
        <RailRun from={[-rampLength / 2, 0]} to={[rampLength / 2, 0]} y={0} night={night} />
      </group>;
    })}
    <mesh position={[(bridge.rampStartX + bridge.rampEndX) / 2, (bridge.deckY + ISLAND_SURFACE_Y) / 2 - 0.06, bridge.z]} rotation={[0, 0, rampAngle]} castShadow>
      <boxGeometry args={[Math.hypot(bridge.rampEndX - bridge.rampStartX, bridge.deckY - ISLAND_SURFACE_Y), 0.12, bridge.halfWidth * 2]} />
      <meshStandardMaterial color="#d5dcdf" roughness={0.72} flatShading />
    </mesh>
    {/* 兩座 H 型白色主塔 */}
    {bridge.towers.map((towerX) => <group key={towerX} position={[towerX, 0, bridge.z]}>
      {[-1, 1].map((side) => <mesh key={`leg-${side}`} position={[0, bridge.towerTopY / 2, side * (bridge.halfWidth - 0.16)]} castShadow>
        <boxGeometry args={[0.26, bridge.towerTopY, 0.26]} />
        <meshStandardMaterial color="#f4f5f1" roughness={0.5} metalness={0.12} />
      </mesh>)}
      {[bridge.deckY + 0.52, bridge.deckY + 1.32, bridge.towerTopY - 0.34].map((y) => <mesh key={`beam-${y}`} position={[0, y, 0]} castShadow>
        <boxGeometry args={[0.22, 0.16, bridge.halfWidth * 2 - 0.32]} />
        <meshStandardMaterial color="#e9ece7" roughness={0.55} />
      </mesh>)}
      <mesh position={[0, bridge.towerTopY, 0]}><boxGeometry args={[0.3, 0.16, bridge.halfWidth * 2]} /><meshStandardMaterial color="#f7f8f4" roughness={0.45} /></mesh>
      {[-1, 1].map((side) => <mesh key={`beacon-${side}`} position={[0, bridge.towerTopY + 0.13, side * (bridge.halfWidth - 0.16)]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshStandardMaterial color="#ff6a5a" emissive="#ff2d22" emissiveIntensity={night ? 2.4 : 0.8} toneMapped={false} />
      </mesh>)}
    </group>)}
    {/* 主纜與吊索 */}
    {cables.map((curve, index) => <mesh key={`cable-${index}`}>
      <tubeGeometry args={[curve, 64, 0.027, 5, false]} />
      <meshStandardMaterial color="#f6f6f1" roughness={0.42} metalness={0.28} />
    </mesh>)}
    {hangers.flatMap((x) => [-1, 1].map((side) => {
      const top = odaibaBridgeCableY(x);
      const height = Math.max(0.06, top - bridge.deckY);
      return <mesh key={`hanger-${x}-${side}`} position={[x, bridge.deckY + height / 2, bridge.z + side * (bridge.halfWidth - 0.12)]}>
        <cylinderGeometry args={[0.014, 0.014, height, 4]} />
        <meshStandardMaterial color="#eef2f4" roughness={0.5} />
      </mesh>;
    }))}
    {/* 島緣錨碇端與灣岸水面 */}
    <mesh position={[bridge.modelEndX - 0.34, 0.96, bridge.z]} castShadow receiveShadow>
      <boxGeometry args={[1.0, 0.86, bridge.halfWidth * 2 + 0.36]} />
      <meshStandardMaterial color="#e6e8e3" roughness={0.7} flatShading />
    </mesh>
    <mesh position={[bridge.modelEndX - 0.34, 1.44, bridge.z]} castShadow>
      <boxGeometry args={[1.06, 0.14, bridge.halfWidth * 2 + 0.42]} />
      <meshStandardMaterial color="#f2f4ef" roughness={0.62} flatShading />
    </mesh>
    <mesh position={[ODAIBA_COVE.x, 0.566, ODAIBA_COVE.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[ODAIBA_COVE.waterRadius, 26]} />
      <meshStandardMaterial color="#4fb2cf" roughness={0.12} metalness={0.3} transparent opacity={0.94} />
    </mesh>
    <mesh position={[ODAIBA_COVE.x, 0.562, ODAIBA_COVE.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[ODAIBA_COVE.sandRadius, 26]} />
      <meshStandardMaterial color="#eadfc2" roughness={0.98} flatShading />
    </mesh>
    {/* 入口廣場銜接橋面引道的步道：一路鋪到 rampStartX，玩家不會踩在草地上橋 */}
    <mesh position={[bridge.rampStartX / 2 - 0.1, 0.566, bridge.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[bridge.rampStartX + 0.4, 1.6]} />
      <meshStandardMaterial color="#d8d2c4" roughness={0.98} />
    </mesh>
  </group>;
}

/**
 * 富士電視台本社大樓：左右兩棟對稱的銀白網格高樓、三層橫向空中走廊、
 * 正中央高空的 Hachitama 球體展望室（含赤道環形觀景窗帶）、
 * 寬闊的台階廣場與「FUJI TV／フジテレビ」門牌。
 *
 * 幾何全部由 `features/world/engine/odaibaFujiTvParts` 的純片段產生，
 * 由下往上（台階 → 塔身 → 空中走廊 → 球體托環 → 球體）實體相連，零懸空。
 */
export function FujiTvTower({ night }: { night: boolean }) {
  const parts = useMemo(() => fujiTvParts({ night }), [night]);
  return <group name="fuji-tv-tower">
    <DistrictInstancedBatch groups={parts} />
    <FujiTvBoard />
  </group>;
}
