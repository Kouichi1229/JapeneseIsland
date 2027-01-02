/**
 * 富良野島地標（彩虹花丘、十勝岳連峰、美瑛白金青池、環島石板路、荷蘭風車）的純幾何片段。
 *
 * 座標是島嶼本地座標（草地 Y = `FURANO_LAWN_Y`），尺寸全部讀 `furanoLayout`，
 * 由 `DistrictInstancedBatch` 依「同幾何＋同材質」壓成少量 InstancedMesh。
 * 十勝岳連峰是三條山腳互相重疊的稜線，殘雪逐峰斜向偏移，不是一排對稱圓錐。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

import {
  FURANO_HILL_MOUNDS,
  FURANO_LAWN_Y,
  FURANO_PATHS,
  FURANO_POND,
  FURANO_RAINBOW,
  FURANO_RIDGE,
  FURANO_RIDGE_PEAKS,
  FURANO_WINDMILL,
  furanoTerrainHeight,
  moundHeight,
  type FuranoMound,
} from './furanoLayout';
import { furanoRidgeSnowPlacements } from './furanoRidges';
import { furanoWindmillBodyParts } from './furanoWindmill';
import { geo, mat, mergeParts, nestedPose, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

/** 圓台丘陵：底部埋進草地 0.04m，頂面就是 `moundHeight` 回報的平台。 */
function moundParts(mound: FuranoMound): PartGroup[] {
  const height = mound.height + 0.04;
  return [
    part(geo.cylinder(mound.topRadius, mound.bottomRadius, height, 18), mat('#6FA05A', { roughness: 0.98, flatShading: true }), {
      position: [mound.x, FURANO_LAWN_Y + mound.height / 2 - 0.02, mound.z] as PartVec3,
    }, { receiveShadow: true, castShadow: true }),
  ];
}

/** 7 道沿坡面鋪設的彩虹花毯 ＋ 逐實例顏色的立體花叢（山頂平台也鋪滿，不再被木屋擋住）。 */
export function furanoRainbowParts(): PartGroup[] {
  const mound = FURANO_HILL_MOUNDS[0];
  const arc = (FURANO_RAINBOW.arcDegrees * Math.PI) / 180;
  const bandCount = FURANO_RAINBOW.colors.length;
  const bandArc = arc / bandCount;
  const radiusStart = FURANO_RAINBOW.crestInset;
  const radiusEnd = mound.bottomRadius - 0.14;
  const steps = FURANO_RAINBOW.steps;
  const slope = Math.atan2(mound.height, mound.bottomRadius - mound.topRadius);
  const bands: PartPose[] = [];
  const flowers: PartPose[] = [];
  for (let band = 0; band < bandCount; band += 1) {
    const color = FURANO_RAINBOW.colors[band];
    const angle = -arc / 2 + bandArc * (band + 0.5);
    for (let step = 0; step < steps; step += 1) {
      const radius = radiusStart + ((radiusEnd - radiusStart) * (step + 0.5)) / steps;
      const x = mound.x + Math.sin(angle) * radius;
      const z = mound.z + Math.cos(angle) * radius;
      const y = FURANO_LAWN_Y + moundHeight(mound, x, z);
      const width = Math.max(0.2, radius * bandArc * 0.94);
      const depth = ((radiusEnd - radiusStart) / steps) * 1.14;
      bands.push(nestedPose({ position: [x, y + FURANO_RAINBOW.bandLift, z], rotation: [0, angle, 0] }, {
        rotation: [slope, 0, 0],
        scale: [width, 0.05, depth],
        color,
      }));
      for (let flower = 0; flower < FURANO_RAINBOW.flowersPerStep; flower += 1) {
        const along = (flower + 0.5) / FURANO_RAINBOW.flowersPerStep - 0.5;
        const fx = x + Math.cos(angle) * width * along * 0.8;
        const fz = z - Math.sin(angle) * width * along * 0.8;
        flowers.push({
          position: [fx, FURANO_LAWN_Y + moundHeight(mound, fx, fz) + FURANO_RAINBOW.flowerLift, fz],
          scale: 0.85 + ((band + flower) % 3) * 0.14,
          color,
        });
      }
    }
  }
  return mergeParts(
    part(geo.box(1, 1, 1), mat('#ffffff', { roughness: 0.98, flatShading: true }), bands, { receiveShadow: true }),
    part(geo.dodecahedron(0.085, 0), mat('#ffffff', { roughness: 0.86, flatShading: true }), flowers),
  );
}

/**
 * 十勝岳連峰：三條稜線的山腳丘陵連成一整片山體，
 * 稜線控制點的岩峰高低錯落，殘雪只覆蓋山頭一角並沿背風側斜向滑落。
 */
export function furanoRidgeParts(): PartGroup[] {
  const baseY = FURANO_LAWN_Y - 0.1;
  const snow = furanoRidgeSnowPlacements();
  const yawOf = (index: number) => (index * 1.7) % (Math.PI * 2);
  return mergeParts(
    part(geo.cone(1, 1, 6), mat(FURANO_RIDGE.footColor, { roughness: 0.98, flatShading: true }), FURANO_RIDGE_PEAKS.map((peak, index) => ({
      position: [peak.x, baseY + FURANO_RIDGE.footHeight / 2, peak.z] as PartVec3,
      rotation: [0, yawOf(index), 0] as PartVec3,
      scale: [
        peak.baseRadius * FURANO_RIDGE.footScale,
        FURANO_RIDGE.footHeight,
        peak.baseRadius * FURANO_RIDGE.footScale * 0.92,
      ] as PartVec3,
    })), { castShadow: true }),
    part(geo.cone(1, 1, 5), mat(FURANO_RIDGE.rockColor, { roughness: 0.96, flatShading: true }), FURANO_RIDGE_PEAKS.map((peak, index) => ({
      position: [peak.x, baseY + peak.height / 2, peak.z] as PartVec3,
      rotation: [0, yawOf(index) + 0.4, 0] as PartVec3,
      scale: [peak.baseRadius, peak.height, peak.baseRadius * 0.94] as PartVec3,
    })), { castShadow: true }),
    part(geo.cone(1, 1, 5), mat(FURANO_RIDGE.snowColor, { roughness: 0.94, flatShading: true }), snow.map((patch) => ({
      position: [patch.x, baseY + patch.y + patch.height / 2, patch.z] as PartVec3,
      rotation: [patch.tilt, patch.yaw, patch.tilt * 0.6] as PartVec3,
      scale: [patch.width, patch.height, patch.width * 0.86] as PartVec3,
    }))),
    // 背風側再補一小片殘雪，讓雪線沿斜坡斜向延伸而不是平切一圈白帽。
    part(geo.cone(1, 1, 5), mat(FURANO_RIDGE.snowColor, { roughness: 0.94, flatShading: true }), snow.map((patch) => ({
      position: [
        patch.x + Math.cos(patch.yaw) * patch.width * 0.9,
        baseY + patch.y - patch.height * 0.62,
        patch.z + Math.sin(patch.yaw) * patch.width * 0.9,
      ] as PartVec3,
      rotation: [patch.tilt * 1.6, patch.yaw, patch.tilt * 1.2] as PartVec3,
      scale: [patch.width * 0.55, patch.height * 0.5, patch.width * 0.5] as PartVec3,
    }))),
  );
}

/** 白樺樹：銀白樹幹 ＋ 淡綠樹冠，池畔共用。 */
function birchTreeParts(scale: number): PartGroup[] {
  const lift = FURANO_LAWN_Y;
  return mergeParts(
    part(geo.cylinder(0.05 * scale, 0.075 * scale, 1.5 * scale, 6), mat('#E9E5DA', { roughness: 0.92, flatShading: true }), {
      position: [0, lift + 0.75 * scale, 0] as PartVec3,
    }, { castShadow: true }),
    part(geo.box(0.14 * scale, 0.035 * scale, 0.14 * scale), mat('#5B5750', { roughness: 0.94 }), [
      { position: [0, lift + 0.5 * scale, 0] as PartVec3 },
      { position: [0, lift + 1.1 * scale, 0] as PartVec3 },
    ]),
    part(geo.icosahedron(0.42 * scale, 0), mat('#8FB75C', { roughness: 0.88, flatShading: true }), {
      position: [0, lift + 1.68 * scale, 0] as PartVec3,
    }, { castShadow: true }),
    part(geo.dodecahedron(0.27 * scale, 0), mat('#A6C96C', { roughness: 0.88, flatShading: true }), {
      position: [0.16 * scale, lift + 1.98 * scale, 0.06 * scale] as PartVec3,
    }),
  );
}

/**
 * 美瑛・白金青池：乳白寶石藍水面、池畔石堤、岸邊 3 塊灰白岩石與 2 棵完整樹冠的白樺。
 * 池中央不再有任何銀白枯木長桿。
 */
export function furanoPondParts(): PartGroup[] {
  const { x, z, radius, waterY, stoneY, waterColor, deepColor, rippleColor, bankColor, stoneColor } = FURANO_POND;
  return mergeParts(
    part(geo.circle(radius, 26), mat(waterColor, { roughness: 0.14, metalness: 0.24 }), {
      position: [x, waterY, z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.circle(radius * 0.62, 22), mat(deepColor, { roughness: 0.12, metalness: 0.3 }), {
      position: [x, waterY + 0.004, z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
    part(geo.torus(radius * 0.72, 0.035, 4, 30), mat(rippleColor, { transparent: true, opacity: 0.5, roughness: 0.4 }), {
      position: [x, waterY + 0.012, z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
    part(geo.torus(radius * 0.94, 0.05, 4, 30), mat(rippleColor, { transparent: true, opacity: 0.38, roughness: 0.4 }), {
      position: [x, waterY + 0.014, z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
    part(geo.torus(radius + 0.05, 0.11, 5, 30), mat(bankColor, { roughness: 0.98, flatShading: true }), {
      position: [x, waterY + 0.05, z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }, { receiveShadow: true }),
    FURANO_POND.grove.map((tree) => {
      const parts = birchTreeParts(tree.scale);
      return parts.map((group) => ({
        ...group,
        poses: group.poses.map((pose) => nestedPose({ position: [x + tree.x, 0, z + tree.z] }, pose)),
      }));
    }),
    part(geo.dodecahedron(0.3, 0), mat(stoneColor, { roughness: 0.98, flatShading: true }), FURANO_POND.stones.map((stone) => ({
      position: [x + stone.x, stoneY + 0.05 * stone.scale, z + stone.z] as PartVec3,
      rotation: [0, stone.x * 2.4, 0.2] as PartVec3,
      scale: [stone.scale, stone.scale * 0.72, stone.scale * 0.9] as PartVec3,
    })), { receiveShadow: true, castShadow: true }),
  );
}

/** 入口廣場通往三大景點的碎石路：兩色石板交替，貼著走面高度鋪設。 */
export function furanoPathParts(): PartGroup[] {
  const slabs: PartPose[][] = [[], []];
  FURANO_PATHS.forEach((path, pathIndex) => {
    for (let index = 0; index < path.length - 1; index += 1) {
      const [ax, az] = path[index];
      const [bx, bz] = path[index + 1];
      const length = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(1, Math.round(length / 0.62));
      const yaw = Math.atan2(bx - ax, bz - az);
      for (let step = 0; step < steps; step += 1) {
        const t = (step + 0.5) / steps;
        const px = ax + (bx - ax) * t;
        const pz = az + (bz - az) * t;
        slabs[(pathIndex + index + step) % 2].push({
          position: [px, furanoTerrainHeight(px, pz) + 0.012, pz] as PartVec3,
          rotation: [-Math.PI / 2, 0, yaw + Math.PI / 2] as PartVec3,
          scale: [1, 1.35, 1] as PartVec3,
        });
      }
    }
  });
  return mergeParts(
    part(geo.circle(0.36, 6), mat('#CFC7B8', { roughness: 0.98, flatShading: true }), slabs[0], { receiveShadow: true }),
    part(geo.circle(0.36, 6), mat('#B3AA99', { roughness: 0.98, flatShading: true }), slabs[1], { receiveShadow: true }),
  );
}

/** 地標全部景觀片段（花丘、連峰、青池、石板路、荷蘭風車塔身）。 */
export function furanoLandmarkParts(): PartGroup[] {
  return mergeParts(
    FURANO_HILL_MOUNDS.map(moundParts),
    furanoRainbowParts(),
    furanoRidgeParts(),
    furanoPondParts(),
    furanoPathParts(),
    furanoWindmillBodyParts(),
  );
}

/** 風車基座的世界座標（地標元件與測試共用）。 */
export const FURANO_WINDMILL_POSITION: PartVec3 = [FURANO_WINDMILL.x, FURANO_LAWN_Y, FURANO_WINDMILL.z];
