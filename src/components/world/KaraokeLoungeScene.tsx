'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Html, OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import CharacterModel from './CharacterModel';
import EasterEggCast from './EasterEggNpc';
import NpcSpeechBubble from './NpcSpeechBubble';
import { NIGHT_AMBER } from './nightLighting';

const ROOM_RADIUS = 13;
const WALK_RADIUS = 10.6;
const STAGE_Z = -7.2;
const SPAWN = new THREE.Vector3(0, 0, 7.4);

const SPOT_POINTS: { id: string; x: number; z: number }[] = [
  { id: 'karaoke-spot-1', x: 0, z: -4.6 },
  { id: 'karaoke-spot-2', x: -6, z: 4.35 },
  { id: 'karaoke-spot-3', x: 6, z: 4.35 },
];

const DANCE_COLORS = ['#ff6ec7', '#6a8dff', '#ffd35c', '#6ef2d0', '#c884ff', '#ff8a5c'];

/** 隨機彩蛋角色站位：舞池外圈與舞台兩側 */
const KARAOKE_EGG_SLOTS = [
  { x: -8.4, z: -3.4 },
  { x: 8.4, z: -3.4 },
  { x: 0, z: 5.4 },
];

const NPC_STYLES = [
  { body: '#ff8fb8', hair: '#2b2330', x: -4.4, z: 1.6, line: 'この曲、ノリノリだね！いっしょに歌おうよ！' },
  { body: '#6ec8ff', hair: '#33283d', x: 4.6, z: 2.2, line: 'マイクの気持ち、すごくいいよね！' },
  { body: '#ffd35c', hair: '#3a2c24', x: -5.2, z: -1.6, line: 'ふぅ…いい汗かいた！次はあなたの番だよ！' },
  { body: '#a4f0b8', hair: '#2b2330', x: 5.4, z: -1.2, line: '音痴でも大丈夫！楽しく歌えば 100 点！' },
];

function clampToRoom(x: number, z: number) {
  let nextX = x;
  let nextZ = z;
  if (nextZ < STAGE_Z + 2.9) nextZ = STAGE_Z + 2.9;
  const distance = Math.hypot(nextX, nextZ);
  if (distance > WALK_RADIUS) {
    nextX = (nextX / distance) * WALK_RADIUS;
    nextZ = (nextZ / distance) * WALK_RADIUS;
  }
  return { x: nextX, z: nextZ };
}

function LoungeShell() {
  return <group>
    <mesh position={[0, -0.22, 0]} receiveShadow>
      <cylinderGeometry args={[ROOM_RADIUS + 0.6, ROOM_RADIUS + 0.9, 0.44, 48]} />
      <meshStandardMaterial color="#1b1430" roughness={0.86} metalness={0.24} flatShading />
    </mesh>
    <mesh position={[0, 0, 0]} receiveShadow>
      <cylinderGeometry args={[ROOM_RADIUS, ROOM_RADIUS, 0.1, 48]} />
      <meshStandardMaterial color="#241a3d" roughness={0.42} metalness={0.36} />
    </mesh>
    <mesh position={[0, 4.6, 0]}>
      <cylinderGeometry args={[ROOM_RADIUS, ROOM_RADIUS, 9.2, 48, 1, true]} />
      <meshStandardMaterial color="#150f2b" roughness={0.92} side={THREE.BackSide} />
    </mesh>
    <mesh position={[0, 9.2, 0]}>
      <sphereGeometry args={[ROOM_RADIUS, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#0d0920" roughness={0.96} side={THREE.BackSide} />
    </mesh>
    {[2.2, 5.4, 8.4].map((height, index) => <mesh key={height} position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[ROOM_RADIUS - 0.08, 0.055, 6, 64]} />
      <meshStandardMaterial color={DANCE_COLORS[index]} emissive={DANCE_COLORS[index]} emissiveIntensity={1.5} toneMapped={false} />
    </mesh>)}
    {Array.from({ length: 16 }, (_, index) => {
      const angle = (index / 16) * Math.PI * 2;
      return <mesh key={`pillar-${index}`} position={[Math.cos(angle) * (ROOM_RADIUS - 0.4), 4.6, Math.sin(angle) * (ROOM_RADIUS - 0.4)]}>
        <boxGeometry args={[0.16, 9, 0.16]} />
        <meshStandardMaterial color={index % 2 ? '#3a2a6b' : '#5b2f68'} emissive={index % 2 ? '#6a5cff' : '#ff5fb2'} emissiveIntensity={0.55} />
      </mesh>;
    })}
  </group>;
}

function StarCeiling() {
  const geometry = useMemo(() => {
    const count = 220;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 * 5;
      const radius = ROOM_RADIUS * (0.25 + ((index * 7) % 11) / 16);
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = 8.2 + ((index * 13) % 10) / 14;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);
  const points = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    if (points.current) (points.current.material as THREE.PointsMaterial).opacity = 0.5 + Math.sin(clock.elapsedTime * 1.6) * 0.2;
  });
  return <points ref={points} geometry={geometry}>
    <pointsMaterial color="#dbe6ff" size={0.14} sizeAttenuation transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </points>;
}

function LedDanceFloor() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const columns = 6;
  const rows = 6;
  const count = columns * rows;
  const palette = useMemo(() => DANCE_COLORS.map((color) => new THREE.Color(color)), []);
  const dim = useMemo(() => new THREE.Color('#241a3d'), []);
  useLayoutEffect(() => {
    const current = mesh.current;
    if (!current) return;
    const dummy = new THREE.Object3D();
    for (let index = 0; index < count; index += 1) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      dummy.position.set((column - (columns - 1) / 2) * 1.32, 0, (row - (rows - 1) / 2) * 1.32);
      dummy.updateMatrix();
      current.setMatrixAt(index, dummy.matrix);
      current.setColorAt(index, palette[(column + row) % palette.length]);
    }
    current.instanceMatrix.needsUpdate = true;
    if (current.instanceColor) current.instanceColor.needsUpdate = true;
    current.computeBoundingSphere();
  }, [count, palette]);
  useFrame(({ clock }) => {
    const current = mesh.current;
    if (!current) return;
    const beat = Math.floor(clock.elapsedTime * 2.2);
    for (let index = 0; index < count; index += 1) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const lit = (column * 3 + row * 5 + beat) % 5 < 3;
      const color = lit ? palette[(column + row + beat) % palette.length] : dim;
      current.setColorAt(index, color);
    }
    if (current.instanceColor) current.instanceColor.needsUpdate = true;
  });
  return <group position={[0, 0.07, 1.4]}>
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1.24, 0.08, 1.24]} />
      <meshStandardMaterial emissiveIntensity={0.9} roughness={0.34} metalness={0.28} toneMapped={false} />
    </instancedMesh>
  </group>;
}

function MirrorBall() {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.42;
      group.current.rotation.x = Math.sin(group.current.rotation.y * 0.5) * 0.05;
    }
  });
  return <group position={[0, 7.4, 1.4]}>
    <mesh position={[0, 1.5, 0]}>
      <cylinderGeometry args={[0.035, 0.035, 2.6, 6]} />
      <meshStandardMaterial color="#8a8fa8" metalness={0.7} roughness={0.4} />
    </mesh>
    <group ref={group}>
      <mesh castShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#e8eef8" metalness={1} roughness={0.12} flatShading />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.12, 1]} />
        <meshBasicMaterial color="#b8d4ff" wireframe transparent opacity={0.32} toneMapped={false} />
      </mesh>
    </group>
    <pointLight position={[0, 0.4, 0]} color="#dfe8ff" intensity={2.4} distance={12} decay={2} />
    {[0, 1, 2].map((index) => <mesh key={index} position={[0, 0.2 + index * 0.06, 0]} rotation={[Math.PI / 2, 0, index * 0.7]}>
      <torusGeometry args={[1.35 + index * 0.12, 0.02, 4, 32]} />
      <meshBasicMaterial color={DANCE_COLORS[index]} transparent opacity={0.6} toneMapped={false} />
    </mesh>)}
  </group>;
}

function LaserBeams() {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.18;
  });
  return <group ref={group} position={[0, 7.4, 1.4]}>
    {Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * Math.PI * 2;
      const color = DANCE_COLORS[index % DANCE_COLORS.length];
      return <group key={index} rotation={[0, angle, 0]}>
        <mesh position={[0, -2.6, 3.4]} rotation={[Math.PI * 0.34, 0, 0]}>
          <coneGeometry args={[0.22, 8.4, 8, 1, true]} />
          <meshBasicMaterial color={color} transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh position={[0, -1.1, 1.7]} rotation={[Math.PI * 0.32, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 6.4, 5]} />
          <meshBasicMaterial color={color} transparent opacity={0.42} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </group>;
    })}
  </group>;
}

function Stage({ onOpenKaraoke, showLabel }: { onOpenKaraoke: () => void; showLabel: boolean }) {
  const glow = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (glow.current) glow.current.rotation.y = clock.elapsedTime * 0.5;
  });
  return <group position={[0, 0, STAGE_Z]}>
    <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
      <boxGeometry args={[9.4, 0.44, 4.4]} />
      <meshStandardMaterial color="#3b2456" roughness={0.52} metalness={0.4} />
    </mesh>
    <mesh position={[0, 0.46, 0]}>
      <boxGeometry args={[9.0, 0.06, 4.0]} />
      <meshStandardMaterial color="#ffd35c" emissive="#ffb52e" emissiveIntensity={0.55} roughness={0.4} metalness={0.6} />
    </mesh>
    {/* 紅白歌合戰巨型金色麥克風 */}
    <group position={[0, 0.5, 0.2]}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.3, 2.6, 12]} />
        <meshStandardMaterial color="#f6d06a" metalness={0.92} roughness={0.18} emissive="#a97a17" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 3.02, 0]} castShadow>
        <sphereGeometry args={[0.66, 20, 16]} />
        <meshStandardMaterial color="#ffe08a" metalness={0.95} roughness={0.14} emissive="#c8952a" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 3.02, 0]}>
        <sphereGeometry args={[0.7, 14, 10]} />
        <meshBasicMaterial color="#ffe9b0" wireframe transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.9, 0]}>
        <torusGeometry args={[0.42, 0.05, 6, 24]} />
        <meshStandardMaterial color="#fff0b8" emissive="#ffcf5a" emissiveIntensity={1.8} metalness={0.8} roughness={0.2} />
      </mesh>
      <group ref={glow} position={[0, 1.7, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.5, 0.04, 5, 32]} />
          <meshBasicMaterial color="#ffd35c" transparent opacity={0.55} toneMapped={false} />
        </mesh>
      </group>
    </group>
    {/* DJ 音響塔 */}
    {[-3.6, 3.6].map((x) => <group key={x} position={[x, 0.44, 0.6]}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.9, 2.2, 0.8]} />
        <meshStandardMaterial color="#1f1834" roughness={0.7} metalness={0.3} />
      </mesh>
      {[0.5, 1.05, 1.6].map((y) => <mesh key={y} position={[0, y, 0.42]}>
        <cylinderGeometry args={[0.24, 0.24, 0.1, 12]} />
        <meshStandardMaterial color="#4c3d72" emissive={NIGHT_AMBER} emissiveIntensity={0.25} />
      </mesh>)}
    </group>)}
    {[-4.1, 4.1].map((x) => <mesh key={`spot-${x}`} position={[x, 6.4, -0.6]} rotation={[0.42, 0, x > 0 ? -0.24 : 0.24]}>
      <coneGeometry args={[0.5, 8.4, 10, 1, true]} />
      <meshBasicMaterial color="#ffd9f0" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>)}
    <group
      position={[0, 0.5, 2.6]}
      onClick={(event) => { event.stopPropagation(); onOpenKaraoke(); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.5, 1.95, 40]} />
        <meshBasicMaterial color="#ffd35c" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
      </mesh>
      {showLabel && <Html position={[0, 2.1, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
        <button type="button" className="karaoke-stage-label" onClick={(event) => { event.stopPropagation(); onOpenKaraoke(); }}>
          🎤 紅白歌合戰主舞台<small>點擊／走近按 E 開始卡拉 OK</small>
        </button>
      </Html>}
    </group>
  </group>;
}

function DjBooth() {
  return <group position={[6.4, 0, 4.2]} rotation={[0, -Math.PI * 0.35, 0]}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <boxGeometry args={[2.6, 1.1, 1.1]} />
      <meshStandardMaterial color="#241a3d" roughness={0.6} metalness={0.4} />
    </mesh>
    <mesh position={[0, 1.14, 0]}>
      <boxGeometry args={[2.8, 0.1, 1.3]} />
      <meshStandardMaterial color="#ff6ec7" emissive="#ff3fa8" emissiveIntensity={0.9} roughness={0.4} />
    </mesh>
    {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 1.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
      <meshStandardMaterial color="#e9ecf5" metalness={0.6} roughness={0.3} emissive="#7f8cff" emissiveIntensity={0.4} />
    </mesh>)}
    <mesh position={[0, 2.4, -0.3]}>
      <boxGeometry args={[2.2, 0.9, 0.12]} />
      <meshStandardMaterial color="#120d22" emissive="#5f9bd6" emissiveIntensity={0.6} />
    </mesh>
  </group>;
}

function DancingNpc({ index, showBubble }: { index: number; showBubble: boolean }) {
  const style = NPC_STYLES[index % NPC_STYLES.length];
  const group = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (group.current) {
      group.current.position.y = 0.08 + Math.abs(Math.sin(time * 3 + index)) * 0.1;
      group.current.rotation.y = Math.sin(time * 1.6 + index) * 0.5;
    }
    if (arm.current) arm.current.rotation.z = -1.6 + Math.sin(time * 5 + index) * 0.5;
  });
  return <group ref={group} position={[style.x, 0.08, style.z]}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <capsuleGeometry args={[0.2, 0.34, 4, 8]} />
      <meshStandardMaterial color={style.body} roughness={0.8} flatShading />
    </mesh>
    <mesh position={[0, 0.95, 0]} castShadow>
      <sphereGeometry args={[0.28, 14, 12]} />
      <meshStandardMaterial color="#f4cba7" roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.04, -0.02]}>
      <sphereGeometry args={[0.29, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      <meshStandardMaterial color={style.hair} roughness={0.85} flatShading />
    </mesh>
    {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.97, 0.26]}>
      <sphereGeometry args={[0.035, 6, 5]} />
      <meshStandardMaterial color="#2b1e1a" />
    </mesh>)}
    <group ref={arm} position={[0.24, 0.62, 0]}>
      <mesh position={[0, 0.18, 0]}>
        <capsuleGeometry args={[0.06, 0.26, 3, 6]} />
        <meshStandardMaterial color={style.body} flatShading />
      </mesh>
    </group>
    <mesh position={[-0.24, 0.5, 0]} rotation={[0, 0, 0.5]}>
      <capsuleGeometry args={[0.06, 0.26, 3, 6]} />
      <meshStandardMaterial color={style.body} flatShading />
    </mesh>
    {showBubble && <NpcSpeechBubble tone="karaoke" distanceFactor={12}>{style.line}</NpcSpeechBubble>}
  </group>;
}

function SpotHalo({ spot, position, visited }: { spot: IslandSpot; position: [number, number, number]; visited: boolean }) {
  const ring = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    ring.current.rotation.z = clock.elapsedTime * 0.7;
    ring.current.position.y = Math.sin(clock.elapsedTime * 1.6) * 0.05;
  });
  return <group position={position}>
    <group ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[1.0, 1.26, 32]} />
        <meshBasicMaterial color={visited ? '#8ee6b0' : '#ffd98a'} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
    <Html position={[0, 1.5, 0]} center distanceFactor={18} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`karaoke-spot-label ${visited ? 'visited' : ''}`}>{visited ? '✅' : '📸'} {spot.name}</span>
    </Html>
  </group>;
}

function FloorClickCatcher({ onClick }: { onClick: (x: number, z: number) => void }) {
  return <mesh
    position={[0, 0.12, 0]}
    rotation={[-Math.PI / 2, 0, 0]}
    onClick={(event) => { event.stopPropagation(); onClick(event.point.x, event.point.z); }}
    onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <circleGeometry args={[ROOM_RADIUS - 0.4, 48]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
  </mesh>;
}

function LoungeDancer({ actor, moving, direction, appearance }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    const time = clock.elapsedTime;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(time * 11)) * 0.04 : 0;
    root.current.rotation.y = moving.current ? direction.current : Math.sin(time * 0.6) * 0.3;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} />
  </group>;
}

export default function KaraokeLoungeScene({
  island,
  appearance,
  visitedSpotIds = [],
  onVisitSpot,
  onNpcMessage,
  modalOpen = false,
  virtualDirection = null,
  actionSignal = 0,
  onBack,
  onOpenKaraoke,
  showLabels = true,
}: {
  island: Island;
  appearance: CharacterAppearance;
  visitedSpotIds?: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  modalOpen?: boolean;
  virtualDirection?: string | null;
  actionSignal?: number;
  onBack: () => void;
  onOpenKaraoke: () => void;
  showLabels?: boolean;
}) {
  const actor = useRef(SPAWN.clone());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const spotStatus = useRef<Record<string, boolean>>({});
  const handledAction = useRef(0);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(SPAWN.x, 1.15, SPAWN.z));
  const [nearStage, setNearStage] = useState(false);
  const [nearNpc, setNearNpc] = useState<number | null>(null);
  const nearNpcRef = useRef<number | null>(null);
  const nearStageRef = useRef(false);

  const spotPoints = useMemo(() => SPOT_POINTS.flatMap((point) => {
    const spot = island.spots.find((entry) => entry.id === point.id);
    return spot ? [{ ...point, spot }] : [];
  }), [island.spots]);

  const walkTo = useCallback((x: number, z: number) => {
    const resolved = clampToRoom(x, z);
    walkTarget.current = new THREE.Vector3(resolved.x, 0, resolved.z);
  }, []);

  const doAction = useCallback(() => {
    if (nearStageRef.current) {
      onOpenKaraoke();
      return;
    }
    onNpcMessage('🎤 走近紅白歌合戰主舞台（前方金色麥克風）就能開始卡拉 OK 練唱！');
    walkTarget.current = new THREE.Vector3(0, 0, STAGE_Z + 3.4);
  }, [onNpcMessage, onOpenKaraoke]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledAction.current) return;
    handledAction.current = actionSignal;
    doAction();
  }, [actionSignal, doAction]);

  useEffect(() => {
    const current = controls.current;
    if (!current) return;
    current.target.copy(followTarget.current);
    current.update();
  }, []);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onBack(); return; }
      if (modalOpen) return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'INPUT' || targetElement?.tagName === 'TEXTAREA') return;
      if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
        event.preventDefault();
        doAction();
        return;
      }
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? movementKeys[key] : key;
      if (normalized) keys.current.delete(normalized);
    };
    const onBlur = () => keys.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [doAction, modalOpen, onBack]);

  useFrame(({ camera }, delta) => {
    const input = new THREE.Vector2(
      Number(keys.current.has('d') || virtualDirection === 'd') - Number(keys.current.has('a') || virtualDirection === 'a'),
      Number(keys.current.has('s') || virtualDirection === 's') - Number(keys.current.has('w') || virtualDirection === 'w'),
    );
    let moveX = 0;
    let moveZ = 0;
    let running = false;
    if (input.lengthSq() && !modalOpen) {
      input.normalize();
      walkTarget.current = null;
      moveX = input.x;
      moveZ = input.y;
    } else if (walkTarget.current && !modalOpen) {
      const dx = walkTarget.current.x - actor.current.x;
      const dz = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.2) {
        moveX = dx / distance;
        moveZ = dz / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 6.6 : 4.8;
      const resolved = clampToRoom(actor.current.x + moveX * speed * delta, actor.current.z + moveZ * speed * delta);
      actor.current.set(resolved.x, 0, resolved.z);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    for (const point of spotPoints) {
      const nearSpot = Math.hypot(actor.current.x - point.x, actor.current.z - point.z) < 3.0;
      if (nearSpot && !spotStatus.current[point.id]) onVisitSpot(point.spot);
      spotStatus.current[point.id] = nearSpot;
    }

    const stageDistance = Math.hypot(actor.current.x, actor.current.z - (STAGE_Z + 2.4));
    const stageNow = stageDistance < 3.6;
    if (stageNow !== nearStageRef.current) {
      nearStageRef.current = stageNow;
      setNearStage(stageNow);
      if (stageNow) onNpcMessage('🎤 舞台就在眼前！按 E 或點擊金色麥克風開始卡拉 OK。');
    }

    let nearestNpc: number | null = null;
    NPC_STYLES.forEach((style, index) => {
      if (Math.hypot(actor.current.x - style.x, actor.current.z - style.z) < 2.1) nearestNpc = index;
    });
    if (nearestNpc !== nearNpcRef.current) {
      nearNpcRef.current = nearestNpc;
      setNearNpc(nearestNpc);
      if (nearestNpc !== null) onNpcMessage(`🗣️ ${NPC_STYLES[nearestNpc].line}`);
    }

    const current = controls.current;
    if (!current) return;
    const desired = new THREE.Vector3(actor.current.x, 1.15, actor.current.z);
    const smoothing = 1 - Math.exp(-delta * 6.5);
    const next = followTarget.current.clone().lerp(desired, smoothing);
    const shift = next.clone().sub(followTarget.current);
    camera.position.add(shift);
    current.target.add(shift);
    followTarget.current.copy(next);
    current.update();
  });

  return <>
    <color attach="background" args={['#0a0618']} />
    <fog attach="fog" args={['#0a0618', 26, 48]} />
    <hemisphereLight args={['#7a6bc4', '#160f2b', 1.15]} />
    <ambientLight intensity={0.5} />
    <directionalLight castShadow position={[6, 14, 8]} intensity={0.8} color="#cdb8ff" shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <pointLight position={[0, 4.2, 6]} color="#ff7ad0" intensity={1.6} distance={22} decay={2} />
    <pointLight position={[0, 5.5, -4]} color="#7f8cff" intensity={1.4} distance={20} decay={2} />
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.12}
      enablePan={false}
      minDistance={4.5}
      maxDistance={26}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI * 0.47}
    />
    <LoungeShell />
    <StarCeiling />
    <LedDanceFloor />
    <MirrorBall />
    <LaserBeams />
    <Stage onOpenKaraoke={onOpenKaraoke} showLabel={showLabels} />
    <DjBooth />
    {NPC_STYLES.map((_, index) => <DancingNpc key={index} index={index} showBubble={nearNpc === index} />)}
    <EasterEggCast islandId={island.id} slots={KARAOKE_EGG_SLOTS} player={actor} groundY={0.06} onNpcMessage={onNpcMessage} bubbleDistance={2.2} distanceFactor={10} />
    {showLabels && spotPoints.map((point) => <SpotHalo
      key={point.id}
      spot={point.spot}
      position={[point.x, 0.14, point.z]}
      visited={visitedSpotIds.includes(point.id)}
    />)}
    <FloorClickCatcher onClick={walkTo} />
    <LoungeDancer actor={actor} moving={moving} direction={direction} appearance={appearance} />
    {nearStage && showLabels && <Html position={[0, 2.1, STAGE_Z + 2.4]} center distanceFactor={12} zIndexRange={[12, 0]} style={{ pointerEvents: 'auto' }}>
      <button type="button" className="karaoke-stage-prompt" onClick={onOpenKaraoke}>🎤 按 E 開始卡拉 OK</button>
    </Html>}
  </>;
}
