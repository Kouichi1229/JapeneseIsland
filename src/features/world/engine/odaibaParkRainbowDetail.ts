/**
 * 遠景「レインボーブリッジ（彩虹大橋）」的構造細節（純幾何推算，禁 three／React）。
 *
 * 舊版只有一片單層淺灰長方板、兩根光禿禿的方柱與兩條細線，遠看像一塊浮在海上的
 * 灰色積木。這裡補上真實彩虹大橋的五個辨識特徵：
 * ① 雙層橋面：上層高速道路（含防護牆與路燈柱）＋下層步道／軌道層（含欄杆與縱桁）；
 * ② A 字型主塔：塔柱從水面一路張開再收合，塔身有三層橫樑與塔頂 H 型頂帽；
 * ③ 兩端錨碇座（橋台墩座）把主纜拉回地面，側跨主纜不再斷在半空中；
 * ④ 主塔照明燈飾（沿塔柱的暖白燈球）；
 * ⑤ 塔頂紅色航空障礙燈（夜間一眼就認得出是彩虹大橋）。
 *
 * 尺寸讀 `data/world/odaibaParkBayLayout` 的 `ODAIBA_PARK_RAINBOW_DETAIL`，
 * 橋面平面走向仍讀 `odaibaParkRoads.ODAIBA_PARK_RAINBOW`，元件不寫死座標。
 */
import { ODAIBA_PARK_SURFACE } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_RAINBOW_DETAIL as DETAIL } from '../../../data/world/odaibaParkBayLayout';
import { ODAIBA_PARK_RAINBOW as RAINBOW } from '../../../data/world/odaibaParkRoads';
import type { PartPose, PartVec3 } from './districtParts';
import { segmentBarPose } from './odaibaParkRailing';
import { rainbowBridge } from './odaibaParkRoads';

const WATER_Y = ODAIBA_PARK_SURFACE.water;

export type BayPoint = { x: number; y: number; z: number };

const bar = (a: BayPoint, b: BayPoint, width: number, height: number): PartPose =>
  segmentBarPose([a.x, a.y, a.z] as PartVec3, [b.x, b.y, b.z] as PartVec3, width, height);

/** 橋軸方向、橫向法線與橋面中心線取點（橋面本身與細節共用同一份）。 */
export function rainbowAxes() {
  const bridge = rainbowBridge();
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  const dir = [dx / length, dz / length] as const;
  const normal = [-dir[1], dir[0]] as const;
  const at = (t: number, offset = 0): { x: number; z: number } => ({
    x: bridge.from[0] + dx * t + normal[0] * offset,
    z: bridge.from[1] + dz * t + normal[1] * offset,
  });
  return { bridge, length, dir, normal, at, yaw: Math.atan2(dx, dz) };
}

/** 上層高速道路橋面的高度（下層步道／軌道層固定在 `RAINBOW.deckY`）。 */
export const RAINBOW_UPPER_DECK_Y = RAINBOW.deckY + DETAIL.upperDeck.lift;

/** 雙層橋面：上層車道板與下層步道板，逐段鋪滿整座橋。 */
export function rainbowDeckTiers(segments = 18) {
  const { bridge, at, yaw } = rainbowAxes();
  const segmentLength = bridge.length / segments + 0.06;
  const upper: PartPose[] = [];
  const lower: PartPose[] = [];
  const columns: PartPose[] = [];
  for (let index = 0; index < segments; index += 1) {
    const point = at((index + 0.5) / segments);
    upper.push({
      position: [point.x, RAINBOW_UPPER_DECK_Y, point.z] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [DETAIL.upperDeck.width, DETAIL.upperDeck.thickness, segmentLength] as PartVec3,
    });
    lower.push({
      position: [point.x, RAINBOW.deckY, point.z] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [DETAIL.upperDeck.width - 0.4, RAINBOW.deckThickness, segmentLength] as PartVec3,
    });
    // 上下兩層之間的縱向桁架柱：每段一組，上層橋面才不是浮在下層上方的板子。
    const pair = at((index + 0.5) / segments);
    columns.push(
      bar(
        { x: pair.x, y: RAINBOW.deckY + RAINBOW.deckThickness / 2, z: pair.z },
        { x: pair.x, y: RAINBOW_UPPER_DECK_Y - DETAIL.upperDeck.thickness / 2, z: pair.z },
        0.28,
        0.28,
      ),
    );
  }
  return { upper, lower, columns };
}

/** 上下兩層橋面的護欄、路燈柱與縱向桁架（貼著橋面邊緣）。 */
export function rainbowDeckFurniture(segments = 18) {
  const { at, yaw, length } = rainbowAxes();
  const segmentLength = length / segments + 0.06;
  const parapets: PartPose[] = [];
  const lamps: PartPose[] = [];
  const rails: PartPose[] = [];
  const trusses: PartPose[] = [];
  const upperHalf = DETAIL.upperDeck.width / 2 - 0.12;
  const lowerHalf = DETAIL.lowerDeck.width / 2 - 0.1;
  for (let index = 0; index < segments; index += 1) {
    const t = (index + 0.5) / segments;
    for (const side of [-1, 1]) {
      const top = at(t, side * upperHalf);
      parapets.push({
        position: [top.x, RAINBOW_UPPER_DECK_Y + DETAIL.upperDeck.parapetHeight / 2, top.z] as PartVec3,
        rotation: [0, yaw, 0] as PartVec3,
        scale: [0.16, DETAIL.upperDeck.parapetHeight, segmentLength] as PartVec3,
      });
      const low = at(t, side * lowerHalf);
      rails.push({
        position: [low.x, RAINBOW.deckY + RAINBOW.deckThickness / 2 + DETAIL.lowerDeck.railHeight, low.z] as PartVec3,
        rotation: [0, yaw, 0] as PartVec3,
        scale: [0.1, 0.08, segmentLength] as PartVec3,
      });
      trusses.push({
        position: [low.x, RAINBOW.deckY + RAINBOW.deckThickness / 2 - 0.42, low.z] as PartVec3,
        rotation: [0, yaw, 0] as PartVec3,
        scale: [0.12, 0.5, segmentLength] as PartVec3,
      });
    }
    if (index % DETAIL.upperDeck.lampSpacing === 1) {
      const lamp = at(t, upperHalf - 0.3);
      lamps.push({
        position: [lamp.x, RAINBOW_UPPER_DECK_Y + DETAIL.upperDeck.parapetHeight + 0.62, lamp.z] as PartVec3,
        scale: [0.1, 1.24, 0.1] as PartVec3,
      });
    }
  }
  return { parapets, lamps, rails, trusses };
}

/** 主塔的 A 字塔柱、多層橫樑、塔頂 H 型頂帽、塔身照明與航空障礙燈。 */
export function rainbowTowers() {
  const { bridge, normal } = rainbowAxes();
  const legs: PartPose[] = [];
  const beams: PartPose[] = [];
  const caps: PartPose[] = [];
  const lamps: PartPose[] = [];
  const aviation: PartPose[] = [];
  const deckShoulder = RAINBOW.deckY + RAINBOW.deckThickness / 2;
  const spreadAt = (y: number) => {
    if (y <= deckShoulder) return DETAIL.tower.legSpread;
    const t = Math.min(1, Math.max(0, (y - deckShoulder) / (bridge.towers[0].topY - deckShoulder)));
    return DETAIL.tower.legSpread + (DETAIL.tower.legTopSpread - DETAIL.tower.legSpread) * t;
  };
  for (const tower of bridge.towers) {
    const footY = WATER_Y;
    for (const side of [-1, 1]) {
      // 兩段塔柱：水面到橋面維持外張，橋面以上一路收合（A 字塔）。
      const basePoint = { x: tower.x + normal[0] * side * spreadAt(footY), y: footY, z: tower.z + normal[1] * side * spreadAt(footY) };
      const shoulderPoint = { x: tower.x + normal[0] * side * spreadAt(deckShoulder), y: deckShoulder, z: tower.z + normal[1] * side * spreadAt(deckShoulder) };
      const topPoint = { x: tower.x + normal[0] * side * DETAIL.tower.legTopSpread, y: tower.topY, z: tower.z + normal[1] * side * DETAIL.tower.legTopSpread };
      legs.push(bar(basePoint, shoulderPoint, DETAIL.tower.legRadius * 2, DETAIL.tower.legRadius * 2));
      legs.push(bar(shoulderPoint, topPoint, DETAIL.tower.legRadius * 1.7, DETAIL.tower.legRadius * 1.7));
      // 塔身照明：沿橋面以上那段塔柱等距的暖白燈球。
      for (let index = 1; index <= DETAIL.lamps.count; index += 1) {
        const t = index / (DETAIL.lamps.count + 1);
        const y = deckShoulder + (tower.topY - deckShoulder) * t;
        const spread = spreadAt(y);
        lamps.push({
          position: [tower.x + normal[0] * side * spread, y, tower.z + normal[1] * side * spread] as PartVec3,
          scale: [DETAIL.lamps.radius, DETAIL.lamps.radius, DETAIL.lamps.radius] as PartVec3,
        });
      }
    }
    for (const level of DETAIL.tower.beamLevels) {
      const y = deckShoulder + (tower.topY - deckShoulder) * level;
      const spread = spreadAt(y);
      beams.push(bar(
        { x: tower.x - normal[0] * spread, y, z: tower.z - normal[1] * spread },
        { x: tower.x + normal[0] * spread, y, z: tower.z + normal[1] * spread },
        DETAIL.tower.beamDepth,
        DETAIL.tower.beamHeight,
      ));
    }
    caps.push({
      position: [tower.x, tower.topY - DETAIL.tower.capHeight / 2, tower.z] as PartVec3,
      rotation: [0, bridge.yaw, 0] as PartVec3,
      scale: [DETAIL.tower.capWidth, DETAIL.tower.capHeight, DETAIL.tower.beamDepth] as PartVec3,
    });
    aviation.push({
      position: [tower.x, tower.topY + DETAIL.aviation.size / 2, tower.z] as PartVec3,
      scale: [DETAIL.aviation.size, DETAIL.aviation.size, DETAIL.aviation.size] as PartVec3,
    });
  }
  return { legs, beams, caps, lamps, aviation };
}

/** 兩端錨碇座（橋台墩座）與側跨主纜：主纜從塔頂一路拉回巨大的混凝土墩座。 */
export function rainbowAnchorages() {
  const { bridge, at, yaw, normal } = rainbowAxes();
  const bodies: PartPose[] = [];
  const caps: PartPose[] = [];
  const sideCables: PartPose[] = [];
  const ends: Array<{ t: number; inward: number }> = [
    { t: 0, inward: 1 },
    { t: 1, inward: -1 },
  ];
  const [firstTower, lastTower] = bridge.towers;
  for (const end of ends) {
    const point = at(end.t);
    const topY = WATER_Y + DETAIL.anchorage.height;
    bodies.push({
      position: [point.x, WATER_Y + DETAIL.anchorage.height / 2, point.z] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [DETAIL.anchorage.width, DETAIL.anchorage.height, DETAIL.anchorage.length] as PartVec3,
    });
    caps.push({
      position: [point.x, topY + DETAIL.anchorage.capHeight / 2, point.z] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [DETAIL.anchorage.width + 1.2, DETAIL.anchorage.capHeight, DETAIL.anchorage.length * 0.7] as PartVec3,
    });
    const tower = end.inward > 0 ? firstTower : lastTower;
    const anchor = at(end.t + end.inward * (DETAIL.anchorage.length / bridge.length) * 0.5);
    sideCables.push(bar(
      { x: tower.x + normal[0] * DETAIL.tower.beamDepth / 2, y: tower.topY - 0.4, z: tower.z + normal[1] * DETAIL.tower.beamDepth / 2 },
      { x: anchor.x, y: topY, z: anchor.z },
      0.2,
      0.2,
    ));
  }
  return { bodies, caps, sideCables };
}

/** 主纜與吊索：吊索下緣精準落在上層車道板，不會穿過橋面。 */
export function rainbowSuspension() {
  const { bridge } = rainbowAxes();
  const cables: PartPose[] = [];
  const hangers: PartPose[] = [];
  for (let index = 1; index < bridge.cables.length; index += 1) {
    const previous = bridge.cables[index - 1];
    const point = bridge.cables[index];
    cables.push(bar(
      { x: previous.x, y: previous.y, z: previous.z },
      { x: point.x, y: point.y, z: point.z },
      0.22,
      0.22,
    ));
  }
  const deckTop = RAINBOW_UPPER_DECK_Y + DETAIL.upperDeck.thickness / 2;
  for (const hanger of bridge.hangers) {
    hangers.push(bar(
      { x: hanger.x, y: hanger.topY, z: hanger.z },
      { x: hanger.x, y: deckTop, z: hanger.z },
      0.07,
      0.07,
    ));
  }
  return { cables, hangers };
}

/**
 * 彩虹大橋細節稽核（守門測試要求空陣列）。
 *
 * ① 雙層橋面：上層車道板必須比下層步道板高 ≥2m，而且每段都有桁架柱撐著；
 * ② 主塔：每座至少三層橫樑＋H 型頂帽，塔柱底部比塔頂張得開（A 字型）；
 * ③ 兩端都有錨碇座，側跨主纜從塔頂接到墩座；
 * ④ 每座塔都有塔身照明與紅色航空障礙燈；
 * ⑤ 全部結構都在海面之上（沒有沉進水裡的橋體）。
 */
export function odaibaParkRainbowAudit(): string[] {
  const problems: string[] = [];
  const tiers = rainbowDeckTiers();
  const towers = rainbowTowers();
  const anchors = rainbowAnchorages();
  if (RAINBOW_UPPER_DECK_Y - RAINBOW.deckY < 2) problems.push('上層車道板與下層步道層沒有明顯分層');
  if (tiers.columns.length !== tiers.upper.length) problems.push('雙層橋面缺少縱向桁架柱');
  for (const pose of [...tiers.lower, ...tiers.upper]) {
    const y = (pose.position as PartVec3)[1];
    if (y <= WATER_Y) problems.push('橋面沉到海面以下');
  }
  const beamCount = towers.beams.length / Math.max(1, rainbowAxes().bridge.towers.length);
  if (beamCount < 3) problems.push(`主塔橫樑只有 ${beamCount} 層（要求 ≥3）`);
  if (towers.legs.length < rainbowAxes().bridge.towers.length * 4) problems.push('主塔塔柱不是 A 字型（每座塔應有四段塔柱）');
  if (towers.caps.length !== rainbowAxes().bridge.towers.length) problems.push('主塔缺少 H 型塔頂橫樑');
  if (towers.aviation.length !== rainbowAxes().bridge.towers.length) problems.push('主塔缺少紅色航空障礙燈');
  if (towers.lamps.length < rainbowAxes().bridge.towers.length * DETAIL.lamps.count) problems.push('主塔缺少塔身照明燈飾');
  if (anchors.bodies.length !== 2) problems.push('彩虹大橋兩端缺少錨碇座');
  if (anchors.sideCables.length !== 2) problems.push('側跨主纜沒有接上錨碇座');
  for (const pose of anchors.bodies) {
    if ((pose.position as PartVec3)[1] - DETAIL.anchorage.height / 2 > WATER_Y + 1e-9) problems.push('錨碇座浮在海面上');
  }
  const spreadBase = DETAIL.tower.legSpread;
  const spreadTop = DETAIL.tower.legTopSpread;
  if (Math.abs(spreadBase) <= Math.abs(spreadTop)) problems.push('主塔不是 A 字型（塔柱沒有下寬上窄）');
  return problems;
}
