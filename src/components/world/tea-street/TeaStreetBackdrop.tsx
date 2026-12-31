'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import {
  MACHIYA_ROW,
  REVETMENT,
  RIVER_BANK,
  TEA_STREET,
} from '../../../features/world/engine/teaStreetLayout';
import {
  TEA_STREET_BACKDROP,
  backdropFadeRange,
  backdropLampZs,
  backdropMachiyaUnits,
  backdropMistAt,
  backdropRevetmentBox,
} from '../../../features/world/engine/teaStreetBackdrop';
import InstancedBoxes, { type BoxInstance } from './teaStreetInstancing';

const BACKDROP = TEA_STREET_BACKDROP;
const ROOF_ANGLE = Math.atan2(MACHIYA_ROW.ridgeHeight - MACHIYA_ROW.roofEaveY, MACHIYA_ROW.ridgeX - 2);

/** 遠景米黃石板路：一整條淡一階的石板，上面再壓幾道橫向石縫。 */
function BackdropPaving() {
  const grooves = useMemo(() => {
    const items: BoxInstance[] = [];
    for (let z = BACKDROP.startZ - 0.6; z > BACKDROP.endZ; z -= 0.82) {
      items.push({ position: [0.05, BACKDROP.pavingY + 0.002, z], scale: [3.9, 0.01, 0.05] });
    }
    return items;
  }, []);
  const grooveMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: BACKDROP.colors.pavingGroove, roughness: 1 }),
    [],
  );
  return <group>
    <mesh position={[0.05, BACKDROP.pavingY, (BACKDROP.startZ + BACKDROP.endZ) / 2]} receiveShadow>
      <boxGeometry args={[3.96, 0.05, BACKDROP.length]} />
      <meshStandardMaterial color={BACKDROP.colors.paving} roughness={1} />
    </mesh>
    <InstancedBoxes items={grooves} material={grooveMaterial} castShadow={false} receiveShadow />
  </group>;
}

/** 遠景町家排屋：立面線、開間與主街完全相同，只把細節收成低面數方塊。 */
function BackdropMachiya() {
  const units = useMemo(() => backdropMachiyaUnits(), []);
  const bodies = useMemo<BoxInstance[]>(() => units.map((unit) => ({
    position: [5.2, 2.25, unit.z],
    scale: [MACHIYA_ROW.depth, 4.5, MACHIYA_ROW.unitWidth - 0.04],
  })), [units]);
  const eaves = useMemo<BoxInstance[]>(() => units.map((unit) => ({
    position: [2.0, MACHIYA_ROW.smallEaveY, unit.z],
    scale: [0.74, 0.1, MACHIYA_ROW.unitWidth],
  })), [units]);
  const lattices = useMemo(() => {
    const items: BoxInstance[] = [];
    for (const unit of units) {
      for (let dz = -2.2; dz <= 2.2; dz += 0.32) {
        items.push({ position: [2.16, 1.5, unit.z + dz], scale: [0.05, 1.8, 0.04] });
      }
      for (const y of [0.62, 2.4]) {
        items.push({ position: [2.16, y, unit.z], scale: [0.07, 0.07, 4.9] });
      }
    }
    return items;
  }, [units]);
  const shoji = useMemo<BoxInstance[]>(() => units.map((unit) => ({
    position: [2.14, 1.5, unit.z],
    scale: [0.02, 1.7, 2.9],
  })), [units]);
  const roofs = useMemo<BoxInstance[]>(() => units.flatMap((unit) => {
    const scale: [number, number, number] = [4.04, 0.14, MACHIYA_ROW.unitWidth];
    return [
      { position: [3.6, 5.775, unit.z], scale, rotation: [0, 0, ROOF_ANGLE] as [number, number, number] },
      { position: [6.8, 5.775, unit.z], scale, rotation: [0, 0, -ROOF_ANGLE] as [number, number, number] },
    ];
  }), [units]);

  const bodyMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: BACKDROP.colors.machiyaBody, roughness: 0.94 }), []);
  const woodMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: BACKDROP.colors.machiyaWood, roughness: 0.92 }), []);
  const roofMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: BACKDROP.colors.machiyaRoof, roughness: 0.9, flatShading: true }), []);
  const shojiMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ffe0b0', emissive: BACKDROP.colors.machiyaShoji, emissiveIntensity: 0.5, roughness: 0.9 }),
    [],
  );
  return <group>
    <InstancedBoxes items={bodies} material={bodyMaterial} castShadow receiveShadow />
    <InstancedBoxes items={shoji} material={shojiMaterial} castShadow={false} />
    <InstancedBoxes items={lattices} material={woodMaterial} />
    <InstancedBoxes items={eaves} material={roofMaterial} />
    <InstancedBoxes items={roofs} material={roofMaterial} castShadow />
    <mesh position={[MACHIYA_ROW.ridgeX, 7.06, (BACKDROP.startZ + BACKDROP.endZ) / 2]} material={roofMaterial}>
      <boxGeometry args={[0.3, 0.18, BACKDROP.length]} />
    </mesh>
  </group>;
}

/** 遠景石砌矮河堤、木扶手與暗綠鑄鐵街燈。 */
function BackdropRevetment() {
  const box = useMemo(() => backdropRevetmentBox(), []);
  const lamps = useMemo(() => backdropLampZs(), []);
  const joints = useMemo(() => {
    const items: BoxInstance[] = [];
    for (let z = box.maxZ - 2.4; z > box.minZ; z -= 2.4) {
      items.push({ position: [REVETMENT.innerX + 0.005, -0.42, z], scale: [0.02, 2.6, 0.025] });
    }
    for (let y = -1.55; y < 0.85; y += 0.48) {
      items.push({ position: [REVETMENT.innerX + 0.005, y, box.centerZ], scale: [0.02, 0.025, box.depth - 0.1] });
    }
    return items;
  }, [box]);
  const posts = useMemo(() => {
    const items: BoxInstance[] = [];
    for (let z = box.maxZ - 3; z > box.minZ; z -= 4.5) {
      items.push({ position: [REVETMENT.railX, 1.26, z], scale: [0.09, 0.62, 0.09] });
    }
    return items;
  }, [box]);
  const jointMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6c675d', roughness: 1 }), []);
  const wallMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: BACKDROP.colors.revetmentWall, roughness: 0.98, flatShading: true }), []);
  const capMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: BACKDROP.colors.revetmentCap, roughness: 0.96, flatShading: true }), []);
  const woodMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3b2a1d', roughness: 0.88 }), []);
  return <group>
    <mesh position={[box.centerX, (TEA_STREET.riverY + REVETMENT.topY) / 2, box.centerZ]} receiveShadow castShadow>
      <boxGeometry args={[box.maxX - box.minX, REVETMENT.topY - TEA_STREET.riverY, box.depth]} />
      <primitive object={wallMaterial} attach="material" />
    </mesh>
    <mesh position={[box.centerX, REVETMENT.topY + 0.03, box.centerZ]} receiveShadow>
      <boxGeometry args={[0.7, 0.12, box.depth]} />
      <primitive object={capMaterial} attach="material" />
    </mesh>
    <InstancedBoxes items={joints} material={jointMaterial} castShadow={false} />
    <InstancedBoxes items={posts} material={woodMaterial} />
    {[REVETMENT.railLowY, REVETMENT.railHighY].map((y) => <mesh key={`backdrop-handrail-${y}`} position={[REVETMENT.railX, y, box.centerZ]}>
      <boxGeometry args={[0.08, 0.08, box.depth - 0.1]} />
      <primitive object={woodMaterial} attach="material" />
    </mesh>)}
    <mesh position={[(RIVER_BANK.minX + RIVER_BANK.maxX) / 2, RIVER_BANK.topY - 0.8, box.centerZ]} receiveShadow>
      <boxGeometry args={[Math.abs(RIVER_BANK.maxX - RIVER_BANK.minX), 1.6, box.depth]} />
      <meshStandardMaterial color="#6d7459" roughness={1} flatShading />
    </mesh>
    {lamps.map((z) => <group key={`backdrop-lamp-${z}`} position={[-2.32, REVETMENT.topY, z]}>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 1.55, 8]} />
        <meshStandardMaterial color={BACKDROP.colors.lampPost} roughness={0.72} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.68, 0]}>
        <cylinderGeometry args={[0.2, 0.24, 0.4, 6]} />
        <meshStandardMaterial color="#ffe1a5" emissive={BACKDROP.colors.lampGlow} emissiveIntensity={1.35} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.92, 0]}>
        <coneGeometry args={[0.3, 0.2, 6]} />
        <meshStandardMaterial color={BACKDROP.colors.lampPost} roughness={0.8} metalness={0.25} />
      </mesh>
    </group>)}
  </group>;
}

/** 柔和山嵐：兩層半透明霧牆沿街道往北疊淡，盡頭自然消失在夜霧裡。 */
function BackdropMist() {
  const fade = useMemo(() => backdropFadeRange(), []);
  const layers = useMemo(() => [0, 1, 2].map((index) => {
    const z = BACKDROP.startZ - 3 - index * (BACKDROP.length / 3);
    return { z, opacity: 0.16 + backdropMistAt(z) * 0.5, width: 34 + index * 6, height: 14 + index * 2 };
  }), []);
  return <group>
    {layers.map((layer) => <mesh key={`backdrop-mist-${layer.z}`} position={[2, layer.height / 2 - 1.4, layer.z]}>
      <planeGeometry args={[layer.width, layer.height]} />
      <meshBasicMaterial
        color={BACKDROP.colors.mist}
        transparent
        opacity={layer.opacity}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>)}
    <mesh position={[2, 6, fade.far]} rotation={[0, 0, 0]}>
      <planeGeometry args={[46, 26]} />
      <meshBasicMaterial color={BACKDROP.colors.mist} transparent opacity={0.72} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>;
}

/** 攝影棚街道遠景延伸：石板路、町家排屋、矮河堤與鑄鐵街燈一路往北收進夜霧。 */
export default function TeaStreetBackdrop() {
  return <group>
    <BackdropPaving />
    <BackdropMachiya />
    <BackdropRevetment />
    <BackdropMist />
  </group>;
}
