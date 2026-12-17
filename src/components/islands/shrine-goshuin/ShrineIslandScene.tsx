"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import type { ShrineStationId } from "@/data/culture/shrineRituals";

export interface ShrineIslandSceneProps {
  mobile: boolean;
  /** 任一 2D Modal 開啟時停用 render loop，避免背景持續耗電。 */
  active: boolean;
  selectedStation: ShrineStationId | null;
  onSelectStation: (station: ShrineStationId) => void;
}

/**
 * 神社島 Low-Poly 參道場景：入口鳥居 → 手水舍 → 拜殿 → 社務所。
 *
 * 全部使用 Box／Cylinder／Cone／Icosahedron 等低面數幾何與模組層級共用材質，
 * 不在 render loop 內建立材質或幾何；不開即時陰影，改用淡色地面與自發光燈籠。
 */
const MATERIALS = {
  ground: new THREE.MeshStandardMaterial({ color: "#d8cbb3", roughness: 1, flatShading: true }),
  path: new THREE.MeshStandardMaterial({ color: "#e7e1d4", roughness: 1 }),
  gravel: new THREE.MeshStandardMaterial({ color: "#cdbfa4", roughness: 1, flatShading: true }),
  vermilion: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.75, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: "#8b5e3c", roughness: 0.9, flatShading: true }),
  darkWood: new THREE.MeshStandardMaterial({ color: "#5b3f2c", roughness: 0.9, flatShading: true }),
  roof: new THREE.MeshStandardMaterial({ color: "#4a5a52", roughness: 0.95, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: "#f0e7d6", roughness: 0.95 }),
  sakura: new THREE.MeshStandardMaterial({ color: "#f2b6c6", roughness: 0.95, flatShading: true }),
  sakuraLight: new THREE.MeshStandardMaterial({ color: "#f8d3dd", roughness: 0.95, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: "#6d4c3d", roughness: 1, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: "#b7b3a8", roughness: 1, flatShading: true }),
  water: new THREE.MeshStandardMaterial({ color: "#8ec9d8", roughness: 0.25, metalness: 0.1 }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a94a", roughness: 0.35, metalness: 0.5 }),
  glow: new THREE.MeshStandardMaterial({ color: "#ffe9bd", emissive: "#ffb347", emissiveIntensity: 1.1, roughness: 0.6 }),
  rope: new THREE.MeshStandardMaterial({ color: "#d8c08a", roughness: 1, flatShading: true }),
};

const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

function Torii({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    {[-1.6, 1.6].map((x) => <mesh key={`torii-pillar-${x}`} position={[x, 1.9, 0]} material={MATERIALS.vermilion}>
      <cylinderGeometry args={[0.18, 0.22, 3.8, 6]} />
    </mesh>)}
    <mesh position={[0, 3.9, 0]} material={MATERIALS.vermilion}>
      <boxGeometry args={[4.4, 0.3, 0.4]} />
    </mesh>
    <mesh position={[0, 3.45, 0]} material={MATERIALS.vermilion}>
      <boxGeometry args={[3.9, 0.22, 0.3]} />
    </mesh>
    <mesh position={[0, 2.55, 0]} material={MATERIALS.vermilion}>
      <boxGeometry args={[3.4, 0.18, 0.26]} />
    </mesh>
  </group>;
}

function Temizuya({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    {[[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]].map(([x, z]) => <mesh key={`temizu-post-${x}-${z}`} position={[x, 1.15, z]} material={MATERIALS.wood}>
      <boxGeometry args={[0.16, 2.3, 0.16]} />
    </mesh>)}
    <mesh position={[0, 2.4, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[3.4, 0.16, 2.5]} />
    </mesh>
    <mesh position={[0, 2.55, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[2.6, 0.16, 1.9]} />
    </mesh>
    <mesh position={[0, 0.55, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[2.2, 0.7, 1.1]} />
    </mesh>
    <mesh position={[0, 0.92, 0]} material={MATERIALS.water}>
      <boxGeometry args={[1.9, 0.06, 0.8]} />
    </mesh>
    {[-0.7, 0, 0.7].map((x) => <mesh key={`ladle-${x}`} position={[x, 1.05, 0.18]} rotation={[0, 0, Math.PI / 2.4]} material={MATERIALS.darkWood}>
      <cylinderGeometry args={[0.045, 0.045, 0.7, 5]} />
    </mesh>)}
  </group>;
}

function Haiden({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.35, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[6.4, 0.7, 4.6]} />
    </mesh>
    <mesh position={[0, 1.55, -0.3]} material={MATERIALS.plaster}>
      <boxGeometry args={[5.2, 1.8, 3.4]} />
    </mesh>
    {[-2.2, 0, 2.2].map((x) => <mesh key={`haiden-post-${x}`} position={[x, 1.6, 1.5]} material={MATERIALS.vermilion}>
      <cylinderGeometry args={[0.13, 0.13, 2.1, 6]} />
    </mesh>)}
    <mesh position={[0, 2.75, -0.2]} rotation={[0.06, 0, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[6.6, 0.24, 4.4]} />
    </mesh>
    <mesh position={[0, 3.15, -0.2]} material={MATERIALS.roof}>
      <boxGeometry args={[5.2, 0.22, 3.4]} />
    </mesh>
    {/* 賽錢箱 */}
    <mesh position={[0, 1.0, 1.9]} material={MATERIALS.darkWood}>
      <boxGeometry args={[2.2, 0.8, 0.8]} />
    </mesh>
    {[-0.6, -0.2, 0.2, 0.6].map((x) => <mesh key={`saisen-slat-${x}`} position={[x, 1.42, 1.9]} material={MATERIALS.wood}>
      <boxGeometry args={[0.12, 0.06, 0.66]} />
    </mesh>)}
    {/* 鈴緒與鈴 */}
    <mesh position={[0, 2.5, 1.35]} material={MATERIALS.gold}>
      <sphereGeometry args={[0.3, 10, 8]} />
    </mesh>
    <mesh position={[0, 1.75, 1.35]} material={MATERIALS.rope}>
      <cylinderGeometry args={[0.06, 0.06, 1.4, 5]} />
    </mesh>
    <mesh position={[0, 2.15, 1.15]} material={MATERIALS.rope}>
      <boxGeometry args={[1.9, 0.16, 0.16]} />
    </mesh>
  </group>;
}

function Shamusho({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.9, 0]} material={MATERIALS.plaster}>
      <boxGeometry args={[4.2, 1.8, 3]} />
    </mesh>
    <mesh position={[0, 1.95, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[4.8, 0.2, 3.6]} />
    </mesh>
    <mesh position={[0, 2.25, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[3.6, 0.18, 2.8]} />
    </mesh>
    <mesh position={[0, 0.95, 1.55]} material={MATERIALS.wood}>
      <boxGeometry args={[2.6, 0.16, 0.5]} />
    </mesh>
    <mesh position={[0, 0.55, 1.55]} material={MATERIALS.darkWood}>
      <boxGeometry args={[2.4, 0.7, 0.4]} />
    </mesh>
    <mesh position={[0, 1.45, 1.52]} material={MATERIALS.plaster}>
      <boxGeometry args={[1.4, 0.5, 0.08]} />
    </mesh>
  </group>;
}

function SakuraTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.9, 0]} material={MATERIALS.trunk}>
      <cylinderGeometry args={[0.16, 0.24, 1.8, 5]} />
    </mesh>
    <mesh position={[0, 2.15, 0]} material={MATERIALS.sakura}>
      <icosahedronGeometry args={[1.0, 0]} />
    </mesh>
    <mesh position={[-0.55, 1.85, 0.3]} material={MATERIALS.sakuraLight}>
      <icosahedronGeometry args={[0.62, 0]} />
    </mesh>
    <mesh position={[0.5, 2.5, -0.25]} material={MATERIALS.sakuraLight}>
      <icosahedronGeometry args={[0.55, 0]} />
    </mesh>
  </group>;
}

function StoneLantern({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.12, 0]} material={MATERIALS.stone}>
      <cylinderGeometry args={[0.3, 0.36, 0.24, 6]} />
    </mesh>
    <mesh position={[0, 0.62, 0]} material={MATERIALS.stone}>
      <cylinderGeometry args={[0.12, 0.16, 0.8, 6]} />
    </mesh>
    <mesh position={[0, 1.1, 0]} material={MATERIALS.glow}>
      <boxGeometry args={[0.34, 0.34, 0.34]} />
    </mesh>
    <mesh position={[0, 1.34, 0]} material={MATERIALS.stone}>
      <coneGeometry args={[0.36, 0.3, 4]} />
    </mesh>
  </group>;
}

function StationHitArea({
  station,
  position,
  radius,
  onSelect,
}: {
  station: ShrineStationId;
  position: [number, number, number];
  radius: number;
  onSelect: (station: ShrineStationId) => void;
}) {
  return <mesh
    position={position}
    material={HIT_MATERIAL}
    onClick={(event) => {
      event.stopPropagation();
      onSelect(station);
    }}
  >
    <cylinderGeometry args={[radius, radius, 4.2, 8]} />
  </mesh>;
}

function StationMarker({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 3.3, 0]} rotation={[Math.PI, 0, 0]} material={MATERIALS.gold}>
      <coneGeometry args={[0.32, 0.7, 5]} />
    </mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MATERIALS.gold}>
      <ringGeometry args={[0.9, 1.05, 24]} />
    </mesh>
  </group>;
}

const STATION_ANCHORS: Record<ShrineStationId, [number, number, number]> = {
  torii: [0, 1.4, 14],
  temizuya: [-4, 1.4, 5],
  haiden: [0, 1.4, -6],
  shamusho: [4.4, 1.4, -16],
};

export default function ShrineIslandScene({ mobile, active, selectedStation, onSelectStation }: ShrineIslandSceneProps) {
  const camera = useMemo(() => ({
    position: (mobile ? [0, 14, 30] : [0, 12, 26]) as [number, number, number],
    fov: mobile ? 56 : 46,
  }), [mobile]);

  return <div className={`shrine-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      camera={camera}
    >
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#f7fbff", "#cbbda4", 0.75]} />
      <directionalLight position={[10, 18, 8]} intensity={1.15} />
      <directionalLight position={[-8, 10, -12]} intensity={0.35} color="#ffd9b0" />

      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.2, -1]} material={MATERIALS.ground}>
          <boxGeometry args={[24, 0.4, 42]} />
        </mesh>
        <mesh position={[0, 0.02, -1]} material={MATERIALS.path}>
          <boxGeometry args={[5, 0.1, 38]} />
        </mesh>
        <mesh position={[0, 0.03, -1]} material={MATERIALS.gravel}>
          <boxGeometry args={[1.6, 0.12, 38]} />
        </mesh>

        <Torii position={[0, 0.1, 14]} />
        <Temizuya position={[-4, 0, 5]} />
        <Haiden position={[0, 0, -6]} />
        <Shamusho position={[4.4, 0, -16]} />

        {[
          [-8.5, 0, 12], [8.5, 0, 10], [-8.8, 0, 1], [8.8, 0, -1],
          [-8.5, 0, -9], [8.5, 0, -12], [-8, 0, -18], [8.2, 0, -21],
        ].map(([x, y, z], index) => <SakuraTree
          key={`sakura-${x}-${z}`}
          position={[x, y, z]}
          scale={index % 2 === 0 ? 1 : 0.82}
        />)}

        {[
          [-2.9, 0, 10], [2.9, 0, 10], [-2.9, 0, 2], [2.9, 0, 2],
          [-2.9, 0, -3], [2.9, 0, -3], [-2.9, 0, -12], [2.9, 0, -12],
        ].map(([x, y, z]) => <StoneLantern key={`lantern-${x}-${z}`} position={[x, y, z]} />)}

        <StationHitArea station="torii" position={[0, 2, 14]} radius={2.6} onSelect={onSelectStation} />
        <StationHitArea station="temizuya" position={[-4, 1.4, 5]} radius={2.1} onSelect={onSelectStation} />
        <StationHitArea station="haiden" position={[0, 1.6, -6]} radius={3.6} onSelect={onSelectStation} />
        <StationHitArea station="shamusho" position={[4.4, 1.4, -16]} radius={2.6} onSelect={onSelectStation} />

        {selectedStation && <StationMarker position={STATION_ANCHORS[selectedStation]} />}
      </group>

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={16}
        maxDistance={54}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2.15}
        target={[0, 1.6, -1]}
      />
    </Canvas>
    <p className="shrine-scene-hint">🖱️ 拖曳旋轉視角，點擊鳥居、手水舍、拜殿或社務所查看說明。</p>
  </div>;
}
