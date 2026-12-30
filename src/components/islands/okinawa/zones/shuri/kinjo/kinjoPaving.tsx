'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  KINJO_STONE_PATH_LAYOUT,
  KINJO_STONE_PATH_TURN_FILL_SLABS,
} from '../../../../../../features/okinawa/engine/kinjoStonePath';
import { KINJO_STONE_PATH_LANDINGS } from '../../../../../../features/okinawa/engine/kinjoStonePathProfile';
import { KINJO_MATS } from './kinjoMaterials';
import { KinjoInstances, type KinjoInstance } from './kinjoInstancing';

const SLAB_SIDES = [5, 6, 7] as const;

function wobble(seed: number, index: number): number {
  const value = Math.imul(seed * 2654435761 + index * 40503 + 12345, 2246822519) >>> 0;
  return (value % 10000) / 10000;
}

/** 每塊石板極小的 Y 軸錯位，避免相鄰石板共面而產生 Z-fighting 閃爍。 */
function slabLift(index: number): number {
  return ((index * 0.61803398875) % 1) * 0.005;
}

interface RenderSlab {
  sides: number;
  tone: number;
  x: number;
  z: number;
  topY: number;
  yaw: number;
  width: number;
  depth: number;
  thickness: number;
}

/**
 * 扁平的不規則石灰岩板：5～7 邊的低多邊形圓盤，頂點半徑隨機微調，
 * 再以每塊石板的寬深等比壓扁。厚度只有 0.04～0.08，完全貼在苔綠底板上。
 */
function irregularSlabGeometry(sides: number): THREE.CylinderGeometry {
  const geometry = new THREE.CylinderGeometry(1, 1, 1, sides, 1);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const sectorAngle = (Math.PI * 2) / sides;
  const radii = Array.from({ length: sides }, (_, index) => 0.9 + wobble(sides, index + 1) * 0.1);
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const z = position.getZ(index);
    if (Math.hypot(x, z) < 1e-6) continue;
    const angle = ((Math.atan2(z, x) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const sector = Math.round(angle / sectorAngle) % sides;
    const factor = radii[sector];
    position.setX(index, x * factor);
    position.setZ(index, z * factor);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/** 圓形石台上的放射狀石板（不超出石台半徑）。 */
const LANDING_STONES = [
  { dx: 0, dz: 0, width: 1.05, depth: 0.8, yaw: 0.12, tone: 0 },
  { dx: -0.62, dz: 0.34, width: 0.7, depth: 0.58, yaw: -0.42, tone: 1 },
  { dx: 0.6, dz: 0.38, width: 0.72, depth: 0.56, yaw: 0.48, tone: 2 },
  { dx: -0.58, dz: -0.46, width: 0.74, depth: 0.6, yaw: 0.62, tone: 1 },
  { dx: 0.6, dz: -0.44, width: 0.68, depth: 0.6, yaw: -0.58, tone: 2 },
] as const;

export function KinjoPaving() {
  const slabGeometries = useMemo(
    () => new Map(SLAB_SIDES.map((sides) => [sides, irregularSlabGeometry(sides)] as const)),
    [],
  );
  const boxGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  useEffect(() => () => {
    slabGeometries.forEach((geometry) => geometry.dispose());
    boxGeometry.dispose();
  }, [slabGeometries, boxGeometry]);

  const slabGroups = useMemo(() => {
    const buckets = new Map<string, {
      geometry: THREE.BufferGeometry;
      material: THREE.Material;
      items: KinjoInstance[];
    }>();
    const addSlab = (slab: RenderSlab, lift: number) => {
      const geometry = slabGeometries.get(slab.sides as (typeof SLAB_SIDES)[number]) ?? slabGeometries.get(6)!;
      const material = KINJO_MATS.slabs[slab.tone] ?? KINJO_MATS.slabs[0];
      const key = `${slab.sides}-${slab.tone}`;
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { geometry, material, items: [] };
        buckets.set(key, bucket);
      }
      bucket.items.push({
        position: [slab.x, slab.topY - slab.thickness / 2 + lift, slab.z],
        rotation: [0, slab.yaw, 0],
        scale: [slab.width / 2, slab.thickness, slab.depth / 2],
      });
    };
    KINJO_STONE_PATH_LAYOUT.slabs.forEach((slab, index) => addSlab(slab, slabLift(index)));
    KINJO_STONE_PATH_TURN_FILL_SLABS.forEach((slab, index) => addSlab(slab, slabLift(index + 500)));
    return [...buckets.entries()].map(([key, bucket]) => ({ key, ...bucket }));
  }, [slabGeometries]);

  const mossBed = useMemo<KinjoInstance[]>(
    () => KINJO_STONE_PATH_LAYOUT.bases
      .filter((base) => base.topY > 0.004)
      .map((base) => ({
        position: [base.x, base.topY / 2, base.z],
        rotation: [0, base.yaw, 0],
        scale: [base.width, base.topY, base.depth],
      })),
    [],
  );

  const curbs = useMemo<KinjoInstance[]>(
    () => KINJO_STONE_PATH_LAYOUT.curbs.map((curb) => ({
      position: [curb.x, curb.topY / 2, curb.z],
      rotation: [0, curb.yaw, 0],
      scale: [curb.width, curb.topY, curb.length],
    })),
    [],
  );

  return <group>
    <KinjoInstances items={mossBed} geometry={boxGeometry} material={KINJO_MATS.moss} castShadow={false} />
    {slabGroups.map((group) => <KinjoInstances
      key={`kinjo-slab-group-${group.key}`}
      items={group.items}
      geometry={group.geometry}
      material={group.material}
    />)}
    <KinjoInstances items={curbs} geometry={boxGeometry} material={KINJO_MATS.curb} />
    {KINJO_STONE_PATH_LANDINGS.map((landing) => <group key={`kinjo-landing-${landing.id}`} position={[landing.x, 0, landing.z]}>
      <mesh position={[0, Math.max(0.002, landing.y - 0.05) / 2, 0]} material={KINJO_MATS.moss} receiveShadow>
        <cylinderGeometry args={[landing.radius, landing.radius, Math.max(0.004, landing.y - 0.05), 28]} />
      </mesh>
      {LANDING_STONES.map((stone, index) => <mesh
        key={`kinjo-landing-stone-${landing.id}-${index}`}
        position={[stone.dx, landing.y - 0.03 + 0.002 + index * 0.0008, stone.dz]}
        rotation={[0, stone.yaw, 0]}
        scale={[1, 1, stone.depth / stone.width]}
        material={KINJO_MATS.slabs[stone.tone]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[stone.width / 2, stone.width / 2, 0.06, 6]} />
      </mesh>)}
    </group>)}
  </group>;
}
