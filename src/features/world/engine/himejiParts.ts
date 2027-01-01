/**
 * 姬路城「石垣基座 ＋ 護城河 ＋ 朱紅木橋」的純幾何片段。
 *
 * 所有尺寸讀 `data/world/himejiLayout`，高度函式讀 `himejiMoat`
 * （走面與外觀共用同一條曲線，所以橋板永遠踩得到、也永遠看得見）。
 * 一次回傳的片段由 `DistrictInstancedBatch` 依「同幾何＋同材質」壓成少量
 * InstancedMesh：28 段石堤、11 塊橋板、8 根欄杆柱都只佔 1 個 draw call。
 * 大天守的量體在 `himejiKeepParts`，整組城郭的圓心位移在 `HIMEJI_CASTLE_CENTER`。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  HIMEJI_BRIDGE,
  HIMEJI_CASTLE_BASE,
  HIMEJI_MOAT,
} from '../../../data/world/himejiLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { himejiBridgeDeckY } from './himejiMoat';
import { himejiCastleKeepParts } from './himejiKeepParts';

const WATER = HIMEJI_MOAT;

function ringPoses(radius: number, count: number, y: number, depth: number, overlap = 1.06): PartPose[] {
  const length = (Math.PI * 2 * radius / count) * overlap;
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    return {
      position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as PartVec3,
      rotation: [0, -(angle + Math.PI / 2), 0] as PartVec3,
      scale: [length, 1, depth] as PartVec3,
    };
  });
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
    part(geo.torus(WATER.rippleRadii[0], 0.022, 4, 30), mat(WATER.rippleColor, { transparent: true, opacity: 0.55, roughness: 0.4 }), [
      { position: [0, WATER.waterY + 0.006, 0], rotation: [-Math.PI / 2, 0, 0] },
    ]),
    part(geo.torus(WATER.rippleRadii[1], 0.02, 4, 30), mat(WATER.rippleColor, { transparent: true, opacity: 0.42, roughness: 0.4 }), [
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

/** 扇坡石垣基座：上窄下寬的青灰花崗岩斜牆、三層築石帶與貼齊走面的平台蓋石。 */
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
    part(geo.cylinder(base.radiusTop, base.radiusBottom, height, 22), mat(base.wallColor, { roughness: 0.98, flatShading: true }), {
      position: [0, base.bottomY + height / 2, 0],
    }, { castShadow: true, receiveShadow: true }),
    part(geo.cylinder(base.radiusTop, base.radiusTop, 0.07, 22), mat(base.wallDarkColor, { roughness: 0.98, flatShading: true }), bands),
    part(geo.cylinder(base.capRadius, base.capRadius, base.capHeight, 22), mat(base.capColor, { roughness: 0.96, flatShading: true }), {
      position: [0, base.topY - base.capHeight / 2, 0],
    }, { receiveShadow: true }),
  );
}

/** 朱紅木橋：橋板沿走面曲線拱起，兩側扶手逐段跟著曲面走，水中立石墩。 */
function bridgeParts(): PartGroup[] {
  const bridge = HIMEJI_BRIDGE;
  const span = bridge.outerZ - bridge.deckInnerZ;
  const spacing = span / bridge.plankCount;
  const slopeAt = (z: number) => (himejiBridgeDeckY(z + 0.01) - himejiBridgeDeckY(z - 0.01)) / 0.02;
  const planks = Array.from({ length: bridge.plankCount }, (_, index) => {
    const z = bridge.outerZ - spacing * (index + 0.5);
    return {
      position: [0, himejiBridgeDeckY(z) - 0.036, z] as PartVec3,
      rotation: [Math.atan(-slopeAt(z)), 0, 0] as PartVec3,
    };
  });
  // 橋板頂面＝走曲面（沒有高低差），第二層只是染深的板縫條。
  const seam = planks.map((pose) => ({
    position: [0, pose.position[1] + 0.062, pose.position[2]] as PartVec3,
    rotation: pose.rotation,
    scale: [1, 0.8, 0.94] as PartVec3,
  }));
  const railX = bridge.halfWidth - bridge.railThickness / 2;
  const railSegments = bridge.railSegments;
  const segmentSpan = (bridge.outerZ - bridge.deckInnerZ) / railSegments;
  const rails: PartPose[] = [];
  const posts: PartPose[] = [];
  for (let index = 0; index < railSegments; index += 1) {
    const z0 = bridge.deckInnerZ + segmentSpan * index;
    const z1 = z0 + segmentSpan;
    const midZ = (z0 + z1) / 2;
    const tilt = Math.atan((himejiBridgeDeckY(z1) - himejiBridgeDeckY(z0)) / (z1 - z0));
    const length = Math.hypot(z1 - z0, himejiBridgeDeckY(z1) - himejiBridgeDeckY(z0));
    for (const side of [-1, 1]) {
      rails.push({
        position: [side * railX, himejiBridgeDeckY(midZ) + bridge.railHeight, midZ] as PartVec3,
        rotation: [-tilt, 0, 0] as PartVec3,
        scale: [1, 1, length / segmentSpan] as PartVec3,
      });
      posts.push({
        position: [side * railX, himejiBridgeDeckY(z0) + bridge.railHeight / 2, z0] as PartVec3,
      });
    }
  }
  const lastZ = bridge.deckInnerZ + segmentSpan * railSegments;
  for (const side of [-1, 1]) {
    posts.push({ position: [side * railX, himejiBridgeDeckY(lastZ) + bridge.railHeight / 2, lastZ] as PartVec3 });
  }
  return mergeParts(
    part(geo.box(bridge.halfWidth * 2, 0.08, spacing * 1.22), mat(bridge.deckColor, { roughness: 0.94, flatShading: true }), planks, { receiveShadow: true }),
    part(geo.box(bridge.halfWidth * 1.94, 0.02, spacing * 1.1), mat(bridge.deckColorAlt, { roughness: 0.92, flatShading: true }), seam),
    part(geo.box(bridge.railThickness, bridge.railThickness, segmentSpan * 1.04), mat(bridge.color, { roughness: 0.8, flatShading: true }), rails, { castShadow: true }),
    part(geo.box(bridge.postThickness, bridge.railHeight, bridge.postThickness), mat(bridge.colorDark, { roughness: 0.86, flatShading: true }), posts),
    // 橋墩：立在護城河水裡，撐住橋面中段。
    part(geo.box(0.2, 0.34, 0.2), mat(bridge.pierColor, { roughness: 0.98, flatShading: true }), bridge.pierZ.flatMap((z) => [
      { position: [-0.42, WATER.waterY + 0.05, z] as PartVec3 },
      { position: [0.42, WATER.waterY + 0.05, z] as PartVec3 },
    ]), { castShadow: true }),
  );
}

/** 姬路島中央的完整量體：石垣基座 ＋ 護城河 ＋ 朱紅木橋 ＋ 白鷺天守。 */
export function himejiMoatedCastleParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    moatSurroundingsParts(),
    castleBaseParts(),
    bridgeParts(),
    himejiCastleKeepParts({ night }),
  );
}
