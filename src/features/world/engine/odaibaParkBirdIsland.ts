/**
 * 東京灣海面的「鳥島（鳥の島 / 第六台場跡）」人工島礁（純幾何推算，禁 three／React）。
 *
 * 第六台場是真實存在的江戶時代砲台島，就在彩虹大橋與第三台場跡之間的海域，
 * 現在只剩石垣基座與濃密樹林，是海鷗與水鳥的繁殖地、不開放登島。
 * 這裡把島礁拆成三層：
 * ① 六角形石垣基座：分層收分的砌石外圈＋一層壓頂石，整座沉在深水裡；
 * ② 頂面濃密深綠樹林：三層收尖的針葉樹沿兩圈錯落排列，遠看是一顆綠色島頭；
 * ③ 海鷗棲息的礁岩：石垣腳邊散落的浪蝕岩，浪花打在岩石上。
 *
 * 純遠景地標：不註冊碰撞、不開放登島，整座島礁必須 100% 落在可行走範圍之外的海面。
 */
import { ODAIBA_PARK_BOUNDS, ODAIBA_PARK_SURFACE } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_BIRD_ISLAND as ISLAND } from '../../../data/world/odaibaParkBayLayout';
import { ODAIBA_PARK_FORT } from '../../../data/world/odaibaParkFortLayout';
import { ODAIBA_PARK_RAINBOW } from '../../../data/world/odaibaParkRoads';
import type { PartPose, PartVec3 } from './districtParts';
import { isOdaibaParkWater, odaibaParkShoreZ } from './odaibaParkTerrain';

const WATER_Y = ODAIBA_PARK_SURFACE.water;

/** 石垣某一層的半徑（底層最寬，往上逐層收分）。 */
export function birdIslandCourseRadius(layer: number): number {
  return ISLAND.radius * Math.pow(ISLAND.courseTaper, layer);
}

/** 石垣某一層的頂面高度。 */
export function birdIslandCourseTopY(layer: number): number {
  return WATER_Y + ISLAND.courseHeight * (layer + 1);
}

/** 島頂（石垣最上層頂面）的高度：樹林就長在這片平台上。 */
export const BIRD_ISLAND_TOP_Y = birdIslandCourseTopY(ISLAND.courses - 1);

/** 六角石垣分層、壓頂石與頂面綠地。 */
export function birdIslandBase() {
  const courses: PartPose[] = [];
  const caps: PartPose[] = [];
  for (let layer = 0; layer < ISLAND.courses; layer += 1) {
    const radius = birdIslandCourseRadius(layer);
    // 底層往水面下多沉 0.6m，整座島礁坐進海床、不會浮在水上。
    const bottom = layer === 0 ? WATER_Y - 0.6 : birdIslandCourseTopY(layer - 1);
    const height = birdIslandCourseTopY(layer) - bottom;
    courses.push({
      position: [ISLAND.x, bottom + height / 2, ISLAND.z] as PartVec3,
      rotation: [0, ISLAND.rotation, 0] as PartVec3,
      scale: [radius, height, radius] as PartVec3,
    });
    caps.push({
      position: [ISLAND.x, birdIslandCourseTopY(layer) + 0.06, ISLAND.z] as PartVec3,
      rotation: [0, ISLAND.rotation, 0] as PartVec3,
      scale: [birdIslandCourseRadius(layer + 1) + 0.18, 0.12, birdIslandCourseRadius(layer + 1) + 0.18] as PartVec3,
    });
  }
  const soil: PartPose[] = [{
    position: [ISLAND.x, BIRD_ISLAND_TOP_Y + 0.09, ISLAND.z] as PartVec3,
    rotation: [0, ISLAND.rotation, 0] as PartVec3,
    scale: [birdIslandCourseRadius(ISLAND.courses - 1) - 0.2, 0.18, birdIslandCourseRadius(ISLAND.courses - 1) - 0.2] as PartVec3,
  }];
  return { courses, caps, soil };
}

/** 島頂濃密深綠樹林：兩圈錯落的三層收尖針葉樹（樹幹深埋進綠地）。 */
export function birdIslandForest() {
  const trunks: PartPose[] = [];
  const crowns: PartPose[] = [];
  const { count, ringRadius, treeHeight, crownRadius } = ISLAND.forest;
  for (let index = 0; index < count; index += 1) {
    const ring = index % 2;
    const angle = (index / count) * Math.PI * 2 + ring * 0.42;
    const radius = ring === 0 ? ringRadius * 0.56 : ringRadius;
    const x = ISLAND.x + Math.cos(angle) * radius;
    const z = ISLAND.z + Math.sin(angle) * radius;
    const scale = ring === 0 ? 1 : 0.86;
    const height = treeHeight * scale;
    trunks.push({
      position: [x, BIRD_ISLAND_TOP_Y + height * 0.2, z] as PartVec3,
      scale: [0.16, height * 0.5, 0.16] as PartVec3,
    });
    for (let tier = 0; tier < 3; tier += 1) {
      const tierRadius = crownRadius * scale * (1 - tier * 0.24);
      crowns.push({
        position: [x, BIRD_ISLAND_TOP_Y + height * (0.42 + tier * 0.22), z] as PartVec3,
        rotation: [0, angle + tier * 0.5, 0] as PartVec3,
        scale: [tierRadius, height * 0.42, tierRadius] as PartVec3,
      });
    }
  }
  return { trunks, crowns };
}

/** 石垣腳邊的海鷗礁岩（半沉在水面，浪花打在岩石上）。 */
export function birdIslandRocks() {
  return ISLAND.rocks.map(([angle, radius, size]) => ({
    position: [
      ISLAND.x + Math.cos(angle) * radius,
      WATER_Y + size * 0.26,
      ISLAND.z + Math.sin(angle) * radius,
    ] as PartVec3,
    rotation: [0, angle, 0] as PartVec3,
    scale: [size, size * 0.62, size * 0.86] as PartVec3,
  }));
}

/**
 * 鳥島稽核（守門測試要求空陣列）。
 *
 * ① 整座島礁（含礁岩）必須 100% 落在海面上，而且離沙灘水際線 ≥20m；
 * ② 島礁要落在彩虹大橋與第三台場跡之間的海域（不是貼在岸邊、也不是浮在橋上）；
 * ③ 整座島礁落在可行走範圍（`ODAIBA_PARK_BOUNDS`）之外：玩家走不到、也沒有碰撞；
 * ④ 石垣逐層收分、有壓頂石與頂面綠地，樹林密度足以把島頭蓋成一片深綠。
 */
export function odaibaParkBirdIslandAudit(): string[] {
  const problems: string[] = [];
  const base = birdIslandBase();
  const forest = birdIslandForest();
  const rocks = birdIslandRocks();
  const outer = ISLAND.radius + 1.2;
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const x = ISLAND.x + Math.cos(angle) * outer;
    const z = ISLAND.z + Math.sin(angle) * outer;
    if (!isOdaibaParkWater(x, z)) problems.push(`鳥島邊緣（${x.toFixed(1)}, ${z.toFixed(1)}）不在海面上`);
    if (z > odaibaParkShoreZ(x) - 20) problems.push('鳥島離沙灘水際線不足 20m（會像擱淺在岸邊）');
  }
  for (const rock of rocks) {
    const [x, y, z] = rock.position;
    if (!isOdaibaParkWater(x, z)) problems.push(`鳥島礁岩（${x.toFixed(1)}, ${z.toFixed(1)}）壓在陸地上`);
    if (y <= WATER_Y) problems.push('鳥島礁岩整顆沉進海面下');
  }
  const bridgeZ = (ODAIBA_PARK_RAINBOW.from[1] + ODAIBA_PARK_RAINBOW.to[1]) / 2;
  if (!(ISLAND.z > bridgeZ && ISLAND.z < ODAIBA_PARK_FORT.center[1])) {
    problems.push('鳥島沒有落在彩虹大橋與第三台場跡之間的海域');
  }
  const nearest = Math.hypot(
    ISLAND.x - ODAIBA_PARK_FORT.center[0],
    ISLAND.z - ODAIBA_PARK_FORT.center[1],
  );
  if (nearest < ISLAND.radius + ODAIBA_PARK_FORT.wallRadius + 6) problems.push('鳥島離第三台場跡太近（兩座島礁會黏在一起）');
  if (ISLAND.z + outer > ODAIBA_PARK_BOUNDS.minZ) problems.push('鳥島跑進可行走範圍內（玩家會走到島上）');
  for (let layer = 1; layer < ISLAND.courses; layer += 1) {
    if (birdIslandCourseRadius(layer) >= birdIslandCourseRadius(layer - 1)) problems.push('鳥島石垣沒有上窄下寬');
  }
  if (base.caps.length !== ISLAND.courses) problems.push('鳥島石垣缺少壓頂石');
  if (base.soil.length !== 1) problems.push('鳥島頂面缺少綠地');
  if (forest.crowns.length < ISLAND.forest.count * 3) problems.push('鳥島樹林不夠濃密（每棵樹要有三層樹冠）');
  for (const crown of forest.crowns) {
    if ((crown.position as PartVec3)[1] <= BIRD_ISLAND_TOP_Y) problems.push('鳥島樹冠沉進石垣裡');
  }
  return problems;
}
