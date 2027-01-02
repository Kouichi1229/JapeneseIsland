/**
 * 富良野島兩個打卡點街區的純幾何片段（森林精靈露台、風景牧場）。
 *
 * 座標以島嶼本地座標書寫，`furanoSpotParts` 會減掉打卡點位移後交給街區元件，
 * 因此小木屋、穀倉、牧草捲的位置與 `furanoLayout` 的碰撞完全一致。
 * 尖頂屋瓦一律走 `closedGableRoofParts`：前後山牆是實心三角形稜柱，
 * 屋簷向下包覆牆體，符合 `3D_MODELING_GUIDELINES.md` 的零透空鐵則。
 *
 * 富田農場的彩虹花丘不再有小木屋與木平台（花帶完整連續），
 * 經典荷蘭風車由地標（`furanoParts` ＋ `FuranoWindmill`）提供。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../../data/world/nightAmber';
import { closedGableRoofParts } from './wafuRoofParts';
import {
  FURANO_BOARDWALK,
  FURANO_CABINS,
  FURANO_CONIFERS,
  FURANO_FARM,
  FURANO_FOREST_FLOOR,
  boardwalkRiseAt,
  cabinMetrics,
  type FuranoCabin,
} from './furanoClusters';
import { FURANO_SPOT_OFFSETS, furanoFarmFencePosts } from './furanoLayout';
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

const WOOD = '#8A6246';
const WOOD_DARK = '#5A3E28';
const WOOD_LIGHT = '#C79A6A';
const SNOW = '#F5F3EE';

/** 屋簷下的小木燈：頂端接屋簷下緣、上方再拉一條短掛鉤，永不浮空。 */
function cabinLanternParts(cabin: FuranoCabin, night: boolean): PartGroup[] {
  const metrics = cabinMetrics(cabin);
  const top = metrics.roofBottomY + 0.03;
  const x = cabin.width / 2 + cabin.roofEave * 0.5;
  const z = cabin.depth / 2 + cabin.roofEave * 0.26;
  return mergeParts(
    part(geo.box(0.03, 0.12, 0.03), mat(WOOD_DARK, { roughness: 0.94 }), { position: [x, top + 0.06, z] as PartVec3 }),
    part(geo.box(0.14, 0.17, 0.14), mat(night ? '#FFE9C4' : '#F2D9A0', {
      emissive: night ? NIGHT_AMBER : '#FFB84D',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 0.85,
      roughness: 0.7,
      flatShading: true,
    }), { position: [x, top - 0.085, z] as PartVec3 }),
    part(geo.cone(0.12, 0.07, 4), mat(WOOD_DARK, { roughness: 0.92 }), { position: [x, top + 0.02, z] as PartVec3 }),
  );
}

/** 陡斜尖頂木屋：石砌基座 → 原木牆體 → 實心三角山牆 → 雙坡屋瓦 → 屋簷小木燈。 */
export function furanoCabinParts(cabin: FuranoCabin, night: boolean): PartGroup[] {
  const metrics = cabinMetrics(cabin);
  const halfDepth = cabin.depth / 2;
  const windowGlow = night ? '#FFE9C4' : '#FFD98F';
  const body = mergeParts(
    part(geo.box(cabin.width + 0.16, metrics.footingTop - metrics.footingBottom, cabin.depth + 0.16), mat('#8D887E', {
      roughness: 0.98,
      flatShading: true,
    }), { position: [0, (metrics.footingTop + metrics.footingBottom) / 2, 0] as PartVec3 }, { receiveShadow: true }),
    part(geo.box(cabin.width, cabin.wallHeight, cabin.depth), mat(cabin.wallColor, {
      roughness: 0.94,
      flatShading: true,
    }), { position: [0, (metrics.wallBottom + metrics.wallTop) / 2, 0] as PartVec3 }, { castShadow: true }),
    part(geo.box(cabin.width + 0.02, 0.035, cabin.depth + 0.02), mat(cabin.trimColor, { roughness: 0.95 }),
      [0.3, 0.62, 0.92].map((t) => ({ position: [0, metrics.wallBottom + cabin.wallHeight * t, 0] as PartVec3 }))),
    part(geo.box(0.42, 0.64, 0.03), mat('#3E2C20', { roughness: 0.9 }), { position: [0, metrics.wallBottom + 0.32, halfDepth + 0.02] as PartVec3 }),
    part(geo.box(0.3, 0.26, 0.03), mat(windowGlow, {
      emissive: night ? NIGHT_AMBER : '#FFB84D',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 0.55,
      roughness: 0.8,
    }), [-1, 1].map((side) => ({
      position: [side * (cabin.width / 2 + 0.02), metrics.wallBottom + cabin.wallHeight * 0.55, 0] as PartVec3,
      rotation: [0, (side * Math.PI) / 2, 0] as PartVec3,
    }))),
    transformParts(closedGableRoofParts({
      width: cabin.width + 0.02,
      depth: cabin.depth,
      height: cabin.roofHeight,
      tileColor: cabin.roofColor,
      gableColor: cabin.wallColor,
      trimColor: cabin.trimColor,
      eave: cabin.roofEave,
      thickness: cabin.roofThickness,
      gableThickness: 0.05,
    }), { position: [0, metrics.wallTop, 0] }),
    cabinLanternParts(cabin, night),
  );
  return transformParts(body, { position: [cabin.x, 0, cabin.z], rotation: [0, cabin.rotation, 0] });
}

/** 蝦夷松／落葉松：降高後的單株三層針葉，7 株只佔 4 個 draw call。 */
function coniferParts(): PartGroup[] {
  const trunks: PartPose[] = [];
  const layers: PartPose[][] = [[], [], []];
  const tones = ['#2F5B3C', '#3A6B45', '#467A4E'];
  for (const conifer of FURANO_CONIFERS) {
    const { x, z, height, radius } = conifer;
    trunks.push({ position: [x, height * 0.2 - 0.06, z] as PartVec3, scale: [1, height * 0.42, 1] as PartVec3 });
    const tier = [
      { y: 0.42, r: 1, h: 0.5 },
      { y: 0.62, r: 0.72, h: 0.42 },
      { y: 0.8, r: 0.45, h: 0.34 },
    ];
    tier.forEach((entry, index) => {
      layers[index].push({
        position: [x, height * entry.y, z] as PartVec3,
        rotation: [0, x * 1.7 + z, 0] as PartVec3,
        scale: [radius * entry.r, height * entry.h, radius * entry.r] as PartVec3,
      });
    });
  }
  return mergeParts(
    part(geo.cylinder(0.09, 0.14, 1, 5), mat('#4A3628', { roughness: 0.96, flatShading: true }), trunks, { castShadow: true }),
    layers.map((poses, index) => part(geo.cone(1, 1, 7), mat(tones[index], {
      roughness: 0.94,
      flatShading: true,
    }), poses, { castShadow: true })),
  );
}

/**
 * 架高木棧道：木棧板、兩端斜坡、支撐樁與兩側原木護欄。
 * 橋板高度＝`boardwalkRiseAt` 回報的走面高度，玩家雙腳永遠貼齊木板；
 * 護欄內緣切齊橋板邊緣，走道淨寬足以讓角色通過而不穿欄杆。
 */
function boardwalkParts(): PartGroup[] {
  const { x, zStart, zEnd, halfWidth, deckRise, deckThickness, railOffset, railHeight, ramp } = FURANO_BOARDWALK;
  const length = zEnd - zStart;
  const plankCount = Math.round(length / 0.3);
  const plankStep = length / plankCount;
  const plankPose = (parity: number): PartPose[] => Array.from({ length: plankCount }, (_, index) => (index % 2 === parity
    ? { position: [x, deckRise - deckThickness / 2, zStart + (index + 0.5) * plankStep] as PartVec3 }
    : null)).filter(Boolean) as PartPose[];
  const posts: PartPose[] = [];
  const rails: PartPose[] = [];
  // 支撐樁一路插進地面，架高木棧道不會被看成浮空平台。
  const supports: PartPose[] = [];
  for (let z = zStart + 0.4; z <= zEnd - 0.3; z += 1.2) {
    for (const side of [-1, 1]) supports.push({ position: [x + side * (halfWidth - 0.14), 0.045, z] as PartVec3 });
  }
  for (let z = zStart; z <= zEnd + 1e-6; z += 0.72) {
    for (const side of [-1, 1]) {
      posts.push({ position: [x + side * railOffset, deckRise + railHeight / 2, z] as PartVec3 });
      rails.push({ position: [x + side * railOffset, deckRise + railHeight * 0.55, z + 0.36] as PartVec3 });
    }
  }
  // 兩端斜坡：斜板角度與 `boardwalkRiseAt` 的線性走面完全一致，
  // 斜板中心再往下沉半個板厚的法向量，板面剛好貼齊走面（雙腳踩在木板上）。
  const slopeAngle = Math.atan2(deckRise, ramp);
  const rampLength = Math.hypot(ramp, deckRise);
  const rampDrop = (deckThickness / 2) / Math.cos(slopeAngle);
  const rampPlanks: PartPose[] = [
    { position: [x, deckRise / 2 - rampDrop, zStart - ramp / 2] as PartVec3, rotation: [-slopeAngle, 0, 0] as PartVec3 },
    { position: [x, deckRise / 2 - rampDrop, zEnd + ramp / 2] as PartVec3, rotation: [slopeAngle, 0, 0] as PartVec3 },
  ];
  return mergeParts(
    part(geo.box(halfWidth * 2, deckThickness, plankStep * 0.9), mat(WOOD, { roughness: 0.94, flatShading: true }), plankPose(0), { receiveShadow: true }),
    part(geo.box(halfWidth * 2, deckThickness, plankStep * 0.9), mat(WOOD_LIGHT, { roughness: 0.94, flatShading: true }), plankPose(1), { receiveShadow: true }),
    part(geo.box(halfWidth * 2, deckThickness, rampLength), mat(WOOD_LIGHT, { roughness: 0.94, flatShading: true }), rampPlanks, { receiveShadow: true }),
    part(geo.box(0.09, 0.09, 1), mat(WOOD_DARK, { roughness: 0.92 }), [
      { position: [x - halfWidth * 0.7, deckRise - deckThickness, zStart + length / 2] as PartVec3, scale: [1, 1, length] as PartVec3 },
      { position: [x + halfWidth * 0.7, deckRise - deckThickness, zStart + length / 2] as PartVec3, scale: [1, 1, length] as PartVec3 },
    ]),
    part(geo.box(0.1, 0.17, 0.1), mat(WOOD_DARK, { roughness: 0.92 }), supports),
    part(geo.box(0.1, railHeight, 0.1), mat(WOOD_DARK, { roughness: 0.92 }), posts, { castShadow: true }),
    part(geo.box(0.06, 0.06, 0.78), mat(WOOD, { roughness: 0.92 }), rails),
  );
}

/** 森林精靈露台：腐植土地面 ＋ 降高針葉林 ＋ 架高木棧道 ＋ 4 間尖頂小木屋。 */
export function furanoForestParts(night: boolean): PartGroup[] {
  const floor = FURANO_FOREST_FLOOR;
  return mergeParts(
    part(geo.circle(floor.radius, 20), mat('#4A3B2C', { roughness: 1, flatShading: true }), {
      position: [floor.x, floor.lift, floor.z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.dodecahedron(0.09, 0), mat('#6B5638', { roughness: 1, flatShading: true }), Array.from({ length: 26 }, (_, index) => {
      const angle = index * 2.399963;
      const radius = 0.6 + ((index * 7) % 11) * 0.24;
      return {
        position: [floor.x + Math.cos(angle) * radius, floor.lift + 0.02, floor.z + Math.sin(angle) * radius] as PartVec3,
        rotation: [0, angle, 0] as PartVec3,
      };
    })),
    boardwalkParts(),
    coniferParts(),
    FURANO_CABINS.map((cabin) => furanoCabinParts(cabin, night)),
  );
}

/** 風景牧場：紅頂圓筒穀倉 ＋ 木造牛舍 ＋ 2 個牧草捲 ＋ 黑白乳牛 ＋ 圍欄（零穿模）。 */
export function furanoFarmParts(night: boolean): PartGroup[] {
  const { silo, barn, hayBales, cows, fence } = FURANO_FARM;
  const siloBase = 0.18;
  const fencePosts = furanoFarmFencePosts();
  const fenceRails: PartPose[] = [];
  const gateX = (fence.minX + fence.maxX) / 2;
  for (let x = fence.minX; x <= fence.maxX + 1e-6; x += fence.postSpacing) {
    fenceRails.push({ position: [x, 0.34, fence.minZ] as PartVec3, rotation: [0, Math.PI / 2, 0] as PartVec3 });
    if (Math.abs(x - gateX) > fence.gateHalfWidth) {
      fenceRails.push({ position: [x, 0.34, fence.maxZ] as PartVec3, rotation: [0, Math.PI / 2, 0] as PartVec3 });
    }
  }
  for (let z = fence.minZ; z <= fence.maxZ + 1e-6; z += fence.postSpacing) {
    for (const x of [fence.minX, fence.maxX]) fenceRails.push({ position: [x, 0.34, z] as PartVec3 });
  }
  return mergeParts(
    part(geo.circle(2.6, 16), mat('#C6BF9A', { roughness: 1, flatShading: true }), {
      position: [gateX, 0.016, (fence.minZ + fence.maxZ) / 2] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }, { receiveShadow: true }),
    // 紅頂磚紅圓筒穀倉：混凝土基座 → 磚紅筒身 → 白色箍環 → 暗紅圓錐頂 → 通風帽。
    part(geo.cylinder(silo.radius + 0.1, silo.radius + 0.14, siloBase + 0.14, 14), mat('#9E978A', { roughness: 0.98, flatShading: true }), {
      position: [silo.x, (siloBase - 0.14) / 2, silo.z] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.cylinder(silo.radius, silo.radius, silo.height, 14), mat(silo.body, { roughness: 0.9, flatShading: true }), {
      position: [silo.x, siloBase + silo.height / 2, silo.z] as PartVec3,
    }, { castShadow: true }),
    part(geo.cylinder(silo.radius + 0.03, silo.radius + 0.03, 0.06, 14), mat(silo.trim, { roughness: 0.9 }), [0.32, 0.66].map((t) => ({
      position: [silo.x, siloBase + silo.height * t, silo.z] as PartVec3,
    }))),
    part(geo.cylinder(silo.radius + 0.07, silo.radius + 0.07, 0.08, 14), mat(silo.trim, { roughness: 0.9 }), {
      position: [silo.x, siloBase + silo.height, silo.z] as PartVec3,
    }),
    part(geo.cone(silo.radius + 0.07, silo.capHeight, 14), mat(silo.cap, { roughness: 0.88, flatShading: true }), {
      position: [silo.x, siloBase + silo.height + silo.capHeight / 2, silo.z] as PartVec3,
    }, { castShadow: true }),
    part(geo.cylinder(0.08, 0.11, 0.2, 8), mat(silo.trim, { roughness: 0.9 }), {
      position: [silo.x, siloBase + silo.height + silo.capHeight + 0.07, silo.z] as PartVec3,
    }),
    part(geo.box(0.34, 0.42, 0.05), mat('#3E2C20', { roughness: 0.92 }), {
      position: [silo.x, siloBase + 0.45, silo.z + silo.radius - 0.01] as PartVec3,
    }),
    furanoCabinParts(barn, night),
    part(geo.cylinder(0.42, 0.42, 0.82, 12), mat('#D8B45C', { roughness: 0.96, flatShading: true }), hayBales.map((bale) => ({
      position: [bale.x, 0.44, bale.z] as PartVec3,
      rotation: [0, bale.yaw, Math.PI / 2] as PartVec3,
    })), { castShadow: true }),
    part(geo.circle(0.4, 12), mat('#C29A42', { roughness: 0.98, flatShading: true }), hayBales.map((bale) => ({
      position: [bale.x + Math.cos(bale.yaw) * 0.43, 0.44, bale.z - Math.sin(bale.yaw) * 0.43] as PartVec3,
      rotation: [0, bale.yaw + Math.PI / 2, 0] as PartVec3,
    }))),
    cows.map((cow) => cowParts(cow.x, cow.z, cow.yaw)),
    part(geo.box(0.11, 0.5, 0.11), mat(WOOD_DARK, { roughness: 0.94 }), fencePosts.map((post) => ({
      position: [post.x, 0.26, post.z] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(0.05, 0.05, 0.92), mat(WOOD, { roughness: 0.94 }), fenceRails),
  );
}

/** 黑白乳牛：白身黑斑的北海道乳牛，四腳踩地不浮空。 */
function cowParts(x: number, z: number, yaw: number): PartGroup[] {
  return transformParts(mergeParts(
    part(geo.box(0.78, 0.42, 0.38), mat(SNOW, { roughness: 0.92, flatShading: true }), { position: [0, 0.62, 0] as PartVec3 }, { castShadow: true }),
    part(geo.box(0.26, 0.22, 0.4), mat('#2E2C2A', { roughness: 0.92, flatShading: true }), [
      { position: [-0.16, 0.72, 0] as PartVec3 },
      { position: [0.22, 0.56, 0] as PartVec3 },
    ]),
    part(geo.box(0.26, 0.24, 0.26), mat(SNOW, { roughness: 0.92, flatShading: true }), { position: [0.48, 0.72, 0] as PartVec3 }),
    part(geo.box(0.12, 0.1, 0.22), mat('#E7A9AE', { roughness: 0.9, flatShading: true }), { position: [0.6, 0.66, 0] as PartVec3 }),
    part(geo.box(0.1, 0.1, 0.06), mat('#2E2C2A', { roughness: 0.9 }), [
      { position: [0.4, 0.86, 0.16] as PartVec3 },
      { position: [0.4, 0.86, -0.16] as PartVec3 },
    ]),
    part(geo.cylinder(0.05, 0.05, 0.44, 5), mat(SNOW, { roughness: 0.92 }), [
      { position: [-0.28, 0.22, 0.13] as PartVec3 },
      { position: [-0.28, 0.22, -0.13] as PartVec3 },
      { position: [0.28, 0.22, 0.13] as PartVec3 },
      { position: [0.28, 0.22, -0.13] as PartVec3 },
    ]),
    part(geo.cylinder(0.03, 0.03, 0.34, 4), mat('#2E2C2A', { roughness: 0.92 }), {
      position: [-0.44, 0.66, 0] as PartVec3,
      rotation: [0, 0, 0.4] as PartVec3,
    }),
  ), { position: [x, 0, z], rotation: [0, yaw, 0] });
}

/**
 * 依打卡點取得街區片段（已換算成打卡點本地座標）。
 * 富田農場（`adj-spot-1`）不再有小木屋與木平台，花海由地標統一繪製。
 */
export function furanoSpotParts(spotId: string, night = false): PartGroup[] {
  const offset = FURANO_SPOT_OFFSETS[spotId];
  if (!offset) return [];
  if (spotId === 'adj-spot-1') return [];
  const parts = spotId === 'adj-spot-2' ? furanoForestParts(night) : furanoFarmParts(night);
  return transformParts(parts, { position: [-offset[0], 0, -offset[1]] });
}

/** 木棧道走面高度（給測試與其他模組查詢）。 */
export { boardwalkRiseAt };
