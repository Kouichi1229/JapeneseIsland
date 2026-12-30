'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { KINJO_STONE_PATH_LANE as LANE } from '../../../../../../data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_FENCE_PARTS,
  KINJO_STONE_PATH_IVY_CLUSTERS,
  KINJO_STONE_PATH_WALL_SEGMENTS,
  type KinjoLaneWallSegment,
} from '../../../../../../features/okinawa/engine/kinjoStonePathLane';
import { KINJO_MATS } from './kinjoMaterials';
import { KinjoInstances, type KinjoInstance } from './kinjoInstancing';
import { IshigantoStone } from './kinjoStoneMark';

/** 石垣本地座標 → 世界座標（與場景其餘組件共用同一組 Y 軸旋轉）。 */
function toWorld(segment: KinjoLaneWallSegment, localX: number, localZ: number) {
  const cos = Math.cos(segment.yaw);
  const sin = Math.sin(segment.yaw);
  return {
    x: segment.x + localX * cos + localZ * sin,
    z: segment.z - localX * sin + localZ * cos,
  };
}

const PLASTER_BOTTOM = LANE.left.baseHeight - 0.04;
const ROOF_BOTTOM = PLASTER_BOTTOM + LANE.left.plasterHeight;

function useKinjoGeometries() {
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const tile = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 7), []);
  const leaf = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  useEffect(() => () => {
    box.dispose();
    tile.dispose();
    leaf.dispose();
  }, [box, tile, leaf]);
  return { box, tile, leaf };
}

/** 左側石垣：不規則石灰岩矮牆 → 白色灰泥牆 → 帶波浪瓦片的紅瓦屋簷。 */
function PlasterWalls() {
  const { box, tile } = useKinjoGeometries();
  const plasterSegments = useMemo(
    () => KINJO_STONE_PATH_WALL_SEGMENTS.filter((segment) => segment.kind === 'plaster'),
    [],
  );

  const [limeBlocks, darkBlocks] = useMemo(() => {
    const lime: KinjoInstance[] = [];
    const dark: KinjoInstance[] = [];
    for (const segment of plasterSegments) {
      const count = Math.max(2, Math.round(segment.length / 0.55));
      const blockLength = segment.length / count;
      for (let index = 0; index < count; index += 1) {
        const localZ = -segment.length / 2 + blockLength * (index + 0.5);
        const point = toWorld(segment, (index % 3 - 1) * 0.02, localZ);
        const height = PLASTER_BOTTOM + 0.03 + (index % 4) * 0.016;
        const target = index % 2 === 0 ? lime : dark;
        target.push({
          position: [point.x, height / 2, point.z],
          rotation: [0, segment.yaw + (index % 5 - 2) * 0.012, 0],
          scale: [LANE.thickness + (index % 3) * 0.02, height, blockLength * 1.02],
        });
      }
    }
    return [lime, dark];
  }, [plasterSegments]);

  const roofTiles = useMemo<KinjoInstance[]>(() => {
    const items: KinjoInstance[] = [];
    for (const segment of plasterSegments) {
      const count = Math.max(3, Math.round(segment.length / LANE.left.tilePitch));
      for (let index = 0; index < count; index += 1) {
        const localZ = -segment.length / 2 + ((index + 0.5) / count) * segment.length;
        for (const localX of [-0.26, 0, 0.26]) {
          const point = toWorld(segment, localX, localZ);
          items.push({
            position: [point.x, ROOF_BOTTOM + LANE.left.roofThickness + LANE.left.tileRadius * 0.5, point.z],
            rotation: [Math.PI / 2, 0, 0],
            scale: [LANE.left.tileRadius, LANE.left.tilePitch * 0.94, LANE.left.tileRadius],
          });
        }
      }
    }
    return items;
  }, [plasterSegments]);

  return <group>
    <KinjoInstances items={limeBlocks} geometry={box} material={KINJO_MATS.limestone} />
    <KinjoInstances items={darkBlocks} geometry={box} material={KINJO_MATS.limestoneDark} />
    {plasterSegments.map((segment) => <group key={`kinjo-plaster-${segment.id}`} position={[segment.x, 0, segment.z]} rotation={[0, segment.yaw, 0]}>
      <mesh position={[0, PLASTER_BOTTOM + LANE.left.plasterHeight / 2, 0]} material={KINJO_MATS.plaster} castShadow receiveShadow>
        <boxGeometry args={[LANE.thickness * 0.92, LANE.left.plasterHeight, segment.length]} />
      </mesh>
      <mesh position={[0, ROOF_BOTTOM + LANE.left.roofThickness / 2, 0]} material={KINJO_MATS.tile} castShadow receiveShadow>
        <boxGeometry args={[LANE.thickness + LANE.left.roofOverhang * 2, LANE.left.roofThickness, segment.length + 0.08]} />
      </mesh>
      <mesh
        position={[0, ROOF_BOTTOM + LANE.left.roofThickness + LANE.left.roofRise / 2, 0]}
        material={KINJO_MATS.tileDark}
        castShadow
      >
        <boxGeometry args={[0.16, LANE.left.roofRise, segment.length + 0.1]} />
      </mesh>
    </group>)}
    <KinjoInstances items={roofTiles} geometry={tile} material={KINJO_MATS.tile} castShadow={false} />
  </group>;
}

/** 右側垂藤石牆：石灰岩石牆＋三種深淺綠的藤蔓葉簇＋一段原木柵欄。 */
function IvyWalls() {
  const { box, leaf } = useKinjoGeometries();
  const ivySegments = useMemo(
    () => KINJO_STONE_PATH_WALL_SEGMENTS.filter((segment) => segment.kind === 'ivy'),
    [],
  );

  const ivyTones = useMemo(() => {
    const buckets: KinjoInstance[][] = [[], [], []];
    for (const cluster of KINJO_STONE_PATH_IVY_CLUSTERS) {
      const shrub = Number.parseInt(cluster.id.slice(-1), 10) % 6 === 0;
      const scale = shrub ? cluster.scale * 1.7 : cluster.scale;
      buckets[cluster.tone % 3].push({
        position: [cluster.x, cluster.y, cluster.z],
        rotation: [0, cluster.yaw, 0],
        scale: [scale * 0.52, scale * (shrub ? 0.9 : 0.78), scale * 1.05],
      });
    }
    return buckets;
  }, []);

  const fence = useMemo<KinjoInstance[]>(
    () => KINJO_STONE_PATH_FENCE_PARTS.map((part) => ({
      position: [part.x, part.y, part.z],
      rotation: [0, part.yaw, 0],
      scale: [part.width, part.height, part.depth],
    })),
    [],
  );

  return <group>
    {ivySegments.map((segment) => <group key={`kinjo-ivy-wall-${segment.id}`} position={[segment.x, 0, segment.z]} rotation={[0, segment.yaw, 0]}>
      <mesh position={[0, LANE.right.baseHeight / 2, 0]} material={KINJO_MATS.limestoneDark} castShadow receiveShadow>
        <boxGeometry args={[LANE.thickness, LANE.right.baseHeight, segment.length]} />
      </mesh>
      <mesh position={[0, LANE.right.baseHeight + LANE.right.capThickness / 2, 0]} material={KINJO_MATS.curb} castShadow>
        <boxGeometry args={[LANE.thickness + 0.06, LANE.right.capThickness, segment.length + 0.04]} />
      </mesh>
    </group>)}
    {ivyTones.map((items, tone) => <KinjoInstances
      key={`kinjo-ivy-tone-${tone}`}
      items={items}
      geometry={leaf}
      material={KINJO_MATS.ivy[tone]}
      castShadow={false}
    />)}
    <KinjoInstances items={fence} geometry={box} material={KINJO_MATS.fence} />
  </group>;
}

/** 兩側夾道景觀的總組裝：紅瓦白漆石垣＋石敢當、垂藤石牆＋木柵欄。 */
export function KinjoLane() {
  return <group>
    <PlasterWalls />
    <IvyWalls />
    <IshigantoStone />
  </group>;
}
