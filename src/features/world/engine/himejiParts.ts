/**
 * 姬路城「石垣基座 ＋ 護城河 ＋ 朱紅木橋 ＋ 白鷺天守」的純幾何片段。
 *
 * 所有尺寸讀 `data/world/himejiLayout`，高度函式讀 `himejiMoat`
 * （走面與外觀共用同一條曲線），一次回傳的片段由 `DistrictInstancedBatch`
 * 依「同幾何＋同材質」壓成少量 InstancedMesh：
 * 28 段石堤、9 塊橋板、8 根欄杆柱都只佔 1 個 draw call。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  HIMEJI_BRIDGE,
  HIMEJI_CASTLE_BASE,
  HIMEJI_LAWN_Y,
  HIMEJI_MOAT,
} from '../../../data/world/himejiLayout';
import {
  geo,
  mat,
  mergeParts,
  part,
  type PartGroup,
  type PartPose,
  type PartVec3,
} from './districtParts';
import { himejiBridgeDeckY } from './himejiMoat';

const WATER = HIMEJI_MOAT;

function ringPoses(radius: number, count: number, y: number, depth: number, overlap = 1.06): PartPose[] {
  const length = (Math.PI * 2 * radius / count) * overlap;
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    return {
      position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as PartVec3,
      rotation: [0, -(angle + Math.PI / 2), 0] as PartVec3,
    };
  }).map((pose) => ({ ...pose, scale: [length, 1, depth] as PartVec3 }));
}

/** 水面、漣漪與石砌河岸（外圈低石堤）。 */
function moatSurroundingsParts(): PartGroup[] {
  return mergeParts(
    part(geo.circle(WATER.outerRadius, 30), mat(WATER.waterColor, { roughness: 0.16, metalness: 0.22 }), {
      position: [0, WATER.waterY, 0],
      rotation: [-Math.PI / 2, 0, 0],
    }, { receiveShadow: true }),
    // 水底的深色河床：讓水帶邊緣有一圈深色，水色看起來有深度。
    part(geo.circle(WATER.outerRadius - 0.12, 30), mat(WATER.bottomColor, { roughness: 0.9 }), Array.from({ length: 2 }, (_, i) => ({
      position: [0, WATER.waterY - 0.02 - i * 0.005, 0] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
      scale: 1 - i * 0.06,
    }))),
    part(geo.torus(2.05, 0.022, 4, 30), mat(WATER.rippleColor, { transparent: true, opacity: 0.55, roughness: 0.4 }), [
      { position: [0, WATER.waterY + 0.006, 0], rotation: [-Math.PI / 2, 0, 0] },
    ]),
    part(geo.torus(3.25, 0.02, 4, 30), mat(WATER.rippleColor, { transparent: true, opacity: 0.42, roughness: 0.4 }), [
      { position: [0, WATER.waterY + 0.006, 0], rotation: [-Math.PI / 2, 0, 0] },
    ]),
    part(geo.box(1, WATER.bankHeight, 1), mat(WATER.bankColor, { roughness: 0.98, flatShading: true }), ringPoses(
      WATER.bankRadius,
      WATER.bankSegments,
      WATER.bankTopY - WATER.bankHeight / 2,
      WATER.bankHalfDepth * 2,
    ), { receiveShadow: true }),
    part(geo.box(1, 0.06, 1), mat(WATER.bankCapColor, { roughness: 0.96, flatShading: true }), ringPoses(
      WATER.bankRadius,
      WATER.bankSegments,
      WATER.bankTopY + 0.02,
      WATER.bankHalfDepth * 2 + 0.08,
    )),
  );
}

/** 和風石垣基座：上窄下寬的斜牆、三層築石帶與貼齊走面的平台蓋石。 */
function castleBaseParts(): PartGroup[] {
  const base = HIMEJI_CASTLE_BASE;
  const height = base.topY - base.bottomY;
  const bands = Array.from({ length: base.bandCount }, (_, index) => {
    const t = (index + 1) / (base.bandCount + 1);
    const radius = base.radiusBottom + (base.radiusTop - base.radiusBottom) * t;
    return {
      position: [0, base.bottomY + height * t, 0] as PartVec3,
      scale: [radius / base.radiusTop, 1, radius / base.radiusTop] as PartVec3,
    };
  });
  return mergeParts(
    part(geo.cylinder(base.radiusTop, base.radiusBottom, height, 20), mat(base.wallColor, { roughness: 0.98, flatShading: true }), {
      position: [0, base.bottomY + height / 2, 0],
    }, { castShadow: true, receiveShadow: true }),
    part(geo.cylinder(base.radiusTop, base.radiusTop, 0.07, 20), mat(base.wallDarkColor, { roughness: 0.98, flatShading: true }), bands),
    part(geo.cylinder(base.capRadius, base.capRadius, base.capHeight, 20), mat(base.capColor, { roughness: 0.96, flatShading: true }), {
      position: [0, base.topY - base.capHeight / 2, 0],
    }, { receiveShadow: true }),
  );
}

/** 朱紅木橋：橋板沿走面曲線拱起，兩側實體扶手與水中石墩。 */
function bridgeParts(): PartGroup[] {
  const bridge = HIMEJI_BRIDGE;
  const span = bridge.outerZ - bridge.innerZ;
  const spacing = span / bridge.plankCount;
  const slopeAt = (z: number) => (
    (himejiBridgeDeckY(z + 0.01) - himejiBridgeDeckY(z - 0.01)) / 0.02
  );
  const planks = Array.from({ length: bridge.plankCount }, (_, index) => {
    const z = bridge.outerZ - spacing * (index + 0.5);
    const tilt = Math.atan(-slopeAt(z));
    return {
      position: [0, himejiBridgeDeckY(z) - 0.03, z] as PartVec3,
      rotation: [tilt, 0, 0] as PartVec3,
    };
  });
  const flatRailZ = (bridge.rampInnerZ + bridge.innerZ) / 2;
  const flatRailLength = bridge.rampInnerZ - bridge.innerZ;
  const rampRailLength = Math.hypot(bridge.rampOuterZ - bridge.rampInnerZ, bridge.deckY - HIMEJI_LAWN_Y);
  const rampTilt = Math.atan((bridge.deckY - HIMEJI_LAWN_Y) / (bridge.rampOuterZ - bridge.rampInnerZ));
  const railX = bridge.halfWidth;
  const railY = (z: number) => himejiBridgeDeckY(z) + bridge.railHeight;
  const rampRailZ = (bridge.rampOuterZ + bridge.rampInnerZ) / 2;
  const postZ = Array.from({ length: bridge.postCount }, (_, index) => (
    bridge.innerZ + (span * (index + 0.5)) / bridge.postCount
  ));
  return mergeParts(
    part(geo.box(bridge.halfWidth * 2, 0.08, spacing * 1.08), mat(bridge.deckColor, { roughness: 0.94, flatShading: true }), planks, { receiveShadow: true }),
    part(geo.box(bridge.halfWidth * 2, 0.05, spacing * 1.04), mat(bridge.deckColorAlt, { roughness: 0.92, flatShading: true }), planks.map((pose) => ({
      ...pose,
      position: [0, pose.position[1] + 0.06, pose.position[2]] as PartVec3,
    }))),
    part(geo.box(bridge.railThickness, bridge.railThickness, flatRailLength), mat(bridge.color, { roughness: 0.8, flatShading: true }), [
      { position: [-railX, railY(flatRailZ), flatRailZ] },
      { position: [railX, railY(flatRailZ), flatRailZ] },
    ], { castShadow: true }),
    part(geo.box(bridge.railThickness, bridge.railThickness, rampRailLength), mat(bridge.color, { roughness: 0.8, flatShading: true }), [
      { position: [-railX, railY(rampRailZ), rampRailZ], rotation: [rampTilt, 0, 0] },
      { position: [railX, railY(rampRailZ), rampRailZ], rotation: [rampTilt, 0, 0] },
    ], { castShadow: true }),
    part(geo.box(bridge.postThickness, bridge.railHeight, bridge.postThickness), mat(bridge.colorDark, { roughness: 0.86, flatShading: true }), postZ.flatMap((z) => [
      { position: [-railX, railY(z) - bridge.railHeight / 2, z] as PartVec3 },
      { position: [railX, railY(z) - bridge.railHeight / 2, z] as PartVec3 },
    ])),
    part(geo.box(0.18, 0.34, 0.18), mat(bridge.pierColor, { roughness: 0.98, flatShading: true }), [3.95, 2.95].flatMap((z) => [
      { position: [-0.42, WATER.waterY + 0.05, z] as PartVec3 },
      { position: [0.42, WATER.waterY + 0.05, z] as PartVec3 },
    ])),
  );
}

/** 白鷺天守：三層白壁＋黑瓦收分，兩側小天守與窗格。 */
function castleKeepParts({ night }: { night: boolean }): PartGroup[] {
  const baseY = HIMEJI_CASTLE_BASE.topY;
  const tiers = [0, 1, 2].map((index) => ({
    y: baseY + index * 0.72,
    width: 2.45 - index * 0.55,
    depth: 2.1 - index * 0.5,
    roofWidth: 1.62 - index * 0.32,
  }));
  return mergeParts(
    part(geo.box(1, 1, 1), mat('#EEE9DC', { roughness: 0.86, flatShading: true }), tiers.slice(0, 1).map((tier) => ({
      position: [0, tier.y + 0.36, 0] as PartVec3,
      scale: [tier.width, 0.72, tier.depth] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(1, 1, 1), mat('#FFFAF0', { roughness: 0.86, flatShading: true }), tiers.slice(1).map((tier) => ({
      position: [0, tier.y + 0.36, 0] as PartVec3,
      scale: [tier.width, 0.72, tier.depth] as PartVec3,
    })), { castShadow: true }),
    // 每層黑瓦都是 45° 旋轉的四角錐，逐層內縮收分。
    part(geo.cone(1, 1, 4), mat('#263E59', { roughness: 0.78, flatShading: true }), tiers.map((tier) => ({
      position: [0, tier.y + 0.91, 0] as PartVec3,
      rotation: [0, Math.PI / 4, 0] as PartVec3,
      scale: [tier.roofWidth * 0.78, 0.42, tier.roofWidth * 0.78] as PartVec3,
    })), { castShadow: true }),
    // 金色相輪（避雷針）。
    part(geo.cone(1, 1, 5), mat('#D1A84E', { metalness: 0.32, roughness: 0.5 }), tiers.map((tier) => ({
      position: [0, tier.y + 1.16, 0] as PartVec3,
      scale: [0.1, 0.28, 0.1] as PartVec3,
    }))),
    part(geo.box(1, 1, 1), mat('#3D4652', {
      roughness: 0.7,
      emissive: night ? '#FFE9C4' : '#000000',
      emissiveIntensity: night ? 1 : 0,
    }), tiers.flatMap((tier, index) => [-1, 1].map((side) => ({
      position: [side * (0.52 - index * 0.1), tier.y + 0.94, 1.06 - index * 0.25] as PartVec3,
      scale: [0.26, 0.3, 0.03] as PartVec3,
    })))),
    part(geo.box(1, 1, 1), mat('#F7F2E8', { roughness: 0.9, flatShading: true }), [-1, 1].map((side) => ({
      position: [side * 1.5, baseY + 0.24, 0.25] as PartVec3,
      scale: [0.58, 0.68, 0.72] as PartVec3,
    })), { castShadow: true }),
    part(geo.cone(1, 1, 4), mat('#263E59', { roughness: 0.78, flatShading: true }), [-1, 1].map((side) => ({
      position: [side * 1.5, baseY + 0.72, 0.25] as PartVec3,
      rotation: [0, Math.PI / 4, 0] as PartVec3,
      scale: [0.52, 0.26, 0.52] as PartVec3,
    }))),
  );
}

/** 姬路島中央的完整量體：石垣基座 ＋ 護城河 ＋ 朱紅木橋 ＋ 白鷺天守。 */
export function himejiMoatedCastleParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    moatSurroundingsParts(),
    castleBaseParts(),
    bridgeParts(),
    castleKeepParts({ night }),
  );
}
