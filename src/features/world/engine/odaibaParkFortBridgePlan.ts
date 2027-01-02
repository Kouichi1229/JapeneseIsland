/**
 * 分區⑤：台場公園「連接陸橋」的橋面、支撐樁與兩側石砌護欄推算（純數學，禁 three／React）。
 *
 * 三個施工紅線都集中在這裡：
 * ① 橋頭與海濱大道石磚**同高**（`deckTopY`），入口是平的，沒有任何橫著封死橋頭的灰石塊；
 * ② 橋下支撐樁的頂面嚴格鎖在**橋面木板底面以下**（`pileTopY ≤ plankBottomY`），
 *    木樁不會再從木板中央冒出兩個深咖啡色圓點；
 * ③ 兩側護欄是**一整條沿橋面傾角連續延伸的石砌矮護欄**（只有兩段，段長＝整座橋長），
 *    不再是「一階一階往上疊的灰白方塊」。
 *
 * 走面高度（`odaibaParkTerrain.odaibaParkBridgeHeight`）與幾何讀同一份算式。
 */
import {
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_BRIDGE_PARAPET as PARAPET,
  ODAIBA_PARK_TRUNK as TRUNK,
  ODAIBA_PARK_ROAD_LAYER as LAYER,
} from '../../../data/world/odaibaParkRoads';
import { geo, type PartPose, type PartVec3 } from './districtParts';
import { railBarPose, type RailRun } from './odaibaParkRailing';

/** 橋面木板（含每段 3cm 交疊）與橋下支撐樁的尺寸。 */
export const ODAIBA_PARK_BRIDGE_DECK = {
  /** 木板厚度：樁頂必須低於這個厚度扣掉的安全間隙。 */
  thickness: 0.12,
  /** 相鄰橋板交疊 3cm（板與板之間沒有縫）。 */
  segmentOverlap: 0.03,
  segments: 12,
} as const;

export const ODAIBA_PARK_BRIDGE_PILE = {
  count: 3,
  radiusTop: 0.16,
  radiusBottom: 0.18,
  /** 樁頂與木板底面的安全間隙（≥2cm，圓樁頭絕不會穿出橋面）。 */
  topGap: 0.03,
} as const;

/** 海濱大道石磚頂面（＝橋頭走面高度）：磚層中心 `LAYER.brick`、磚厚 0.016。 */
export const ODAIBA_PARK_PROMENADE_TOP = ODAIBA_PARK_SURFACE.ground + LAYER.brick + 0.008;

/** 陸橋的軸向（起點＝海濱大道側、終點＝石垣平台側）。 */
export function odaibaParkBridgeAxis() {
  const bridge = ODAIBA_PARK_BRIDGE;
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  return {
    from: bridge.from,
    to: bridge.to,
    dx,
    dz,
    length,
    unitX: dx / length,
    unitZ: dz / length,
    /** 兩側護欄的法線（沿橋寬方向）。 */
    sideX: dz / length,
    sideZ: -dx / length,
    yaw: Math.atan2(dx, dz),
  } as const;
}

/** 橋面走面高度：`t = 0` 是海濱大道端、`t = 1` 是石垣平台端。 */
export function odaibaParkBridgeDeckTopAt(t: number): number {
  const start = ODAIBA_PARK_BRIDGE.deckTopY;
  return start + (ODAIBA_PARK_SURFACE.terrace - start) * Math.min(1, Math.max(0, t));
}

/** 某一段橋板的頂面與底面高度（木樁頂面一律要低於 `bottomY`）。 */
export function odaibaParkBridgeDeckAt(t: number) {
  const topY = odaibaParkBridgeDeckTopAt(t);
  return { topY, bottomY: topY - ODAIBA_PARK_BRIDGE_DECK.thickness } as const;
}

/** 12 段水平橋板（第一段是石砌入口踏板，其餘是木板；每段自己貼齊走面高度）。 */
export function odaibaParkBridgePlanks() {
  const axis = odaibaParkBridgeAxis();
  const bridge = ODAIBA_PARK_BRIDGE;
  const segmentLength = axis.length / ODAIBA_PARK_BRIDGE_DECK.segments;
  return Array.from({ length: ODAIBA_PARK_BRIDGE_DECK.segments }, (_, index) => {
    const t = (index + 0.5) / ODAIBA_PARK_BRIDGE_DECK.segments;
    const deck = odaibaParkBridgeDeckAt(t);
    return {
      index,
      t,
      x: bridge.from[0] + axis.dx * t,
      z: bridge.from[1] + axis.dz * t,
      /** 板心高度（頂面往上扣掉半個板厚）。 */
      y: deck.topY - ODAIBA_PARK_BRIDGE_DECK.thickness / 2,
      topY: deck.topY,
      bottomY: deck.bottomY,
      length: segmentLength + ODAIBA_PARK_BRIDGE_DECK.segmentOverlap,
      yaw: axis.yaw,
      /** 第一段是石砌入口踏板（與海濱大道石磚齊平），不是橫著封路的石塊。 */
      stone: index === 0,
    };
  });
}

/** 兩側護欄的線段：各一段走完整座橋，俯仰角＝橋面傾角。 */
export function odaibaParkBridgeParapetRuns(): RailRun[] {
  const axis = odaibaParkBridgeAxis();
  const bridge = ODAIBA_PARK_BRIDGE;
  const offset = bridge.width / 2 + PARAPET.thickness / 2;
  return [-1, 1].map((side) => ({
    from: [bridge.from[0] + axis.sideX * side * offset, bridge.from[1] + axis.sideZ * side * offset] as [number, number],
    to: [bridge.to[0] + axis.sideX * side * offset, bridge.to[1] + axis.sideZ * side * offset] as [number, number],
    fromY: odaibaParkBridgeDeckAt(0).topY,
    toY: odaibaParkBridgeDeckAt(1).topY,
    height: PARAPET.height,
  }));
}

/** 石砌矮護欄的牆身與連續壓頂石姿態（沿橋面傾角傾斜，段段相連）。 */
export function odaibaParkBridgeParapetPoses() {
  const runs = odaibaParkBridgeParapetRuns();
  const wall: PartPose[] = runs.map((run) => {
    const pose = railBarPose(run, 0, PARAPET.thickness, PARAPET.height);
    const position = pose.position as PartVec3;
    return {
      position: [position[0], position[1] + PARAPET.height / 2, position[2]] as PartVec3,
      rotation: pose.rotation,
      scale: pose.scale,
    };
  });
  const cap: PartPose[] = runs.map((run) => {
    const pose = railBarPose(run, 0, PARAPET.thickness + PARAPET.capBite * 2, PARAPET.capHeight);
    const position = pose.position as PartVec3;
    return {
      position: [position[0], position[1] + PARAPET.height + PARAPET.capHeight / 2, position[2]] as PartVec3,
      rotation: pose.rotation,
      scale: pose.scale,
    };
  });
  const yoke = geo.box(1, 1, 1);
  return { wall, cap, geometry: yoke } as const;
}

/** 橋下支撐樁：頂面鎖在木板底面以下、樁底沉在海水裡。 */
export function odaibaParkBridgePiles() {
  const axis = odaibaParkBridgeAxis();
  const bridge = ODAIBA_PARK_BRIDGE;
  const { count, radiusTop, radiusBottom, topGap } = ODAIBA_PARK_BRIDGE_PILE;
  return Array.from({ length: count }, (_, index) => {
    const t = (index + 1) / (count + 1);
    const deck = odaibaParkBridgeDeckAt(t);
    const topY = deck.bottomY - topGap;
    const baseY = ODAIBA_PARK_SURFACE.water - 0.4;
    return {
      t,
      x: bridge.from[0] + axis.dx * t,
      z: bridge.from[1] + axis.dz * t,
      baseY,
      topY,
      height: topY - baseY,
      centerY: (topY + baseY) / 2,
      radiusTop,
      radiusBottom,
      plankBottomY: deck.bottomY,
    };
  });
}

/**
 * 陸側橋台：一整塊石砌橋墩**坐進岸邊土裡**，頂面鎖在木板底面以下。
 *
 * 舊版是一根 3.2m 寬的實心灰長方塊「橫著蓋在橋面上」（頂面比橋板高 35cm），
 * 玩家一走上橋就被它擋住，兩側還與砌石胸牆互相穿模。
 */
export function odaibaParkBridgeAbutment() {
  const axis = odaibaParkBridgeAxis();
  const bridge = ODAIBA_PARK_BRIDGE;
  const deck = odaibaParkBridgeDeckAt(0);
  const topY = deck.bottomY - 0.01;
  return {
    x: bridge.from[0] + axis.dx * 0.02,
    z: bridge.from[1] + axis.dz * 0.02,
    width: bridge.width + 0.5,
    depth: 0.8,
    topY,
    bottomY: ODAIBA_PARK_SURFACE.water - 0.6,
    yaw: axis.yaw,
  } as const;
}

/**
 * 陸橋幾何稽核（守門測試要求空陣列）：
 * ① 橋頭與海濱大道同高、石板沒有壓到石磚主幹道；
 * ② 支撐樁頂面全部低於木板底面（`pileTopY ≤ plankBottomY`）；
 * ③ 兩側護欄是兩段連續斜向石砌（俯仰角＝橋面傾角，沒有分段方塊）；
 * ④ 橋台與橋墩都收在木板底面以下（橋面 100% 平整）。
 */
export function odaibaParkBridgeAudit(): string[] {
  const problems: string[] = [];
  const bridge = ODAIBA_PARK_BRIDGE;
  const head = odaibaParkBridgeDeckAt(0);
  if (Math.abs(head.topY - ODAIBA_PARK_PROMENADE_TOP) > 0.005) {
    problems.push(`橋頭走面 ${head.topY.toFixed(3)}m 與海濱大道石磚 ${ODAIBA_PARK_PROMENADE_TOP.toFixed(3)}m 不同高`);
  }
  if (bridge.from[1] > TRUNK.z - TRUNK.width / 2 + 1e-9) problems.push('陸橋橋頭壓在海濱大道石磚主幹道上');
  for (const pile of odaibaParkBridgePiles()) {
    if (pile.topY > pile.plankBottomY - 0.02 + 1e-9) problems.push('支撐樁頂面穿出橋面木板');
    if (pile.baseY > ODAIBA_PARK_SURFACE.water) problems.push('支撐樁沒有沉進海水裡');
    if (pile.height <= 0) problems.push('支撐樁高度為零');
  }
  const runs = odaibaParkBridgeParapetRuns();
  if (runs.length !== 2) problems.push(`兩側護欄不是連續的兩段（實際 ${runs.length} 段）`);
  for (const run of runs) {
    const horizontal = Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]);
    if (Math.abs(horizontal - odaibaParkBridgeAxis().length) > 1e-6) problems.push('護欄沒有走完整座橋（被切成一段段方塊）');
    const pitch = Math.atan2(run.toY - run.fromY, horizontal);
    const deckPitch = Math.atan2(
      odaibaParkBridgeDeckAt(1).topY - odaibaParkBridgeDeckAt(0).topY,
      odaibaParkBridgeAxis().length,
    );
    if (Math.abs(pitch - deckPitch) > 1e-9) problems.push('護欄的俯仰角與橋面傾角不一致');
  }
  const abutment = odaibaParkBridgeAbutment();
  if (abutment.topY > head.bottomY) problems.push('陸側橋台凸出橋面木板（會變成擋路的橫石塊）');
  const parapets = odaibaParkBridgeParapetPoses();
  for (const pose of parapets.wall) {
    const position = pose.position as PartVec3;
    if (position[1] - PARAPET.height / 2 > head.topY + (ODAIBA_PARK_SURFACE.terrace - head.topY) + 1e-6) {
      problems.push('護欄牆身浮在橋面之上');
    }
  }
  return problems;
}
