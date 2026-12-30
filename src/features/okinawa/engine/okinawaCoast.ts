/**
 * 沖繩海岸線的純幾何：竹富島沙灘扇區、海堤護欄缺口與沙灘取點。
 *
 * 3D 場景、可走半徑與測試共用同一組角度，沙灘、浪花與海堤護欄永遠對得上；
 * 護欄在沙灘正前方留出缺口，玩家才能真的走到海邊而不被木樁擋住。
 * 本檔為純計算，禁止引入 three／React。
 */
import { OKINAWA_SCENE_LAYOUT } from '../../../data/okinawaSceneLayout';
import {
  SENAGA_TERRACE,
  SENAGA_TERRACE_BACK_Z,
  senagaZonePoint,
} from './okinawaWalkSurface';

export const TWO_PI = Math.PI * 2;

/** 竹富島沙灘扇區的半角（弧度）；約等於海岸線上 34 度的開口。 */
export const OKINAWA_BEACH_HALF_ARC = 0.3;

/** 白沙範圍：從步道外側一路鋪到海岸砂圈，玩家可以直接踩在沙上。 */
export const OKINAWA_BEACH_SAND_INNER = 18.8;
export const OKINAWA_BEACH_SAND_OUTER = 21.5;

/** 淺藍浪花帶：從溼沙外緣延伸到海岸砂圈外緣。 */
export const OKINAWA_BEACH_SURF_INNER = 20.7;
export const OKINAWA_BEACH_SURF_OUTER = 22.6;

/** 海堤護欄半徑，與 `OkinawaWorldGround` 的實際木樁一致。 */
export const OKINAWA_COAST_RAIL_RADIUS = 22.0;

export interface CoastArc {
  from: number;
  to: number;
}

export function wrapAngle(angle: number): number {
  const wrapped = angle % TWO_PI;
  return wrapped < 0 ? wrapped + TWO_PI : wrapped;
}

/** 沙灘中心方位角（`atan2(z, x)`，與海堤護欄同一套參數化）。 */
export const OKINAWA_BEACH_CENTER_ANGLE = wrapAngle(
  Math.atan2(OKINAWA_SCENE_LAYOUT.starSandSpot[2], OKINAWA_SCENE_LAYOUT.starSandSpot[0]),
);

export const OKINAWA_BEACH_ARC: CoastArc = {
  from: wrapAngle(OKINAWA_BEACH_CENTER_ANGLE - OKINAWA_BEACH_HALF_ARC),
  to: wrapAngle(OKINAWA_BEACH_CENTER_ANGLE + OKINAWA_BEACH_HALF_ARC),
};

/**
 * 跨海木橋入口的護欄缺口：以橋面中線（x=0）的海岸點為中心，
 * 半角剛好框住「星砂の浜」牌樓與木棧道起點，讓麻繩與木樁整齊收邊在兩側，
 * 不再有一根細繩橫過橋頭或懸空突出。
 */
export const OKINAWA_BRIDGE_GAP_HALF_ARC = 0.21;

export const OKINAWA_BRIDGE_ARC: CoastArc = (() => {
  const center = wrapAngle(Math.atan2(-OKINAWA_COAST_RAIL_RADIUS, 0));
  return {
    from: wrapAngle(center - OKINAWA_BRIDGE_GAP_HALF_ARC),
    to: wrapAngle(center + OKINAWA_BRIDGE_GAP_HALF_ARC),
  };
})();

/** 實際鋪設麻繩的木樁間距（公尺）。 */
export const OKINAWA_COAST_RAIL_POST_SPACING = 1.05;

/** 瀨長島露台佔用的方位角區間（由沙盒落點的四個角落換算）；護欄在這裡留缺口。 */
const TERRACE_CORNER_ANGLES = [
  senagaZonePoint(SENAGA_TERRACE.x - SENAGA_TERRACE.halfWidth, SENAGA_TERRACE.z),
  senagaZonePoint(SENAGA_TERRACE.x + SENAGA_TERRACE.halfWidth, SENAGA_TERRACE.z),
  senagaZonePoint(SENAGA_TERRACE.x - SENAGA_TERRACE.halfWidth, SENAGA_TERRACE_BACK_Z),
  senagaZonePoint(SENAGA_TERRACE.x + SENAGA_TERRACE.halfWidth, SENAGA_TERRACE_BACK_Z),
].map((point) => Math.atan2(point.z, point.x));

export const OKINAWA_TERRACE_ARC: CoastArc = {
  from: wrapAngle(Math.min(...TERRACE_CORNER_ANGLES)),
  to: wrapAngle(Math.max(...TERRACE_CORNER_ANGLES)),
};

export function angleInArc(angle: number, arc: CoastArc): boolean {
  const span = wrapAngle(arc.to - arc.from);
  return wrapAngle(angle - arc.from) <= span;
}

/** 海堤護欄的缺口：露台、沙灘與跨海木橋入口都不鋪木樁與麻繩。 */
export function coastRailGapAt(angle: number): boolean {
  return angleInArc(angle, OKINAWA_TERRACE_ARC)
    || angleInArc(angle, OKINAWA_BEACH_ARC)
    || angleInArc(angle, OKINAWA_BRIDGE_ARC);
}

/** 三個缺口的聯集（重疊處合併），供 3D 場景與測試共用。 */
export function coastRailGapArcs(): CoastArc[] {
  const spans = [OKINAWA_TERRACE_ARC, OKINAWA_BEACH_ARC, OKINAWA_BRIDGE_ARC]
    .map((arc) => ({ from: arc.from, to: arc.from + wrapAngle(arc.to - arc.from) }))
    .sort((a, b) => a.from - b.from);

  const merged: CoastArc[] = [];
  for (const span of spans) {
    const last = merged[merged.length - 1];
    if (last && span.from <= last.to) last.to = Math.max(last.to, span.to);
    else merged.push({ ...span });
  }
  return merged;
}

/** 實際要鋪麻繩的弧段：缺口以外的部分依序切開，繩子絕不橫過沙灘或木橋入口。 */
export function coastRailArcs(): CoastArc[] {
  const arcs: CoastArc[] = [];
  let cursor = 0;
  for (const gap of coastRailGapArcs()) {
    if (gap.from > cursor) arcs.push({ from: cursor, to: gap.from });
    cursor = Math.max(cursor, gap.to);
  }
  if (cursor < TWO_PI) arcs.push({ from: cursor, to: TWO_PI });
  return arcs;
}

/**
 * 木樁角度：每段麻繩的兩端一定有立柱收邊，繩尾不會懸空。
 * 回傳的角度皆落在缺口之外，兩兩距離約一根樁的間距。
 */
export function coastRailPostAngles(
  spacing = OKINAWA_COAST_RAIL_POST_SPACING,
  radius = OKINAWA_COAST_RAIL_RADIUS,
): number[] {
  return coastRailArcs().flatMap((arc) => {
    const span = arc.to - arc.from;
    const count = Math.max(1, Math.round((span * radius) / spacing));
    return Array.from({ length: count + 1 }, (_, index) => arc.from + (span * index) / count);
  });
}

/** 舊版砂圈半徑（6.6～10.4m）換算成新海岸砂圈的實際半徑。 */
export function beachLegacyRadius(legacy: number): number {
  const span = OKINAWA_BEACH_SAND_OUTER - OKINAWA_BEACH_SAND_INNER;
  return OKINAWA_BEACH_SAND_INNER + ((legacy - 6.6) / 3.8) * span;
}

/** 沙灘座標：以島心為圓心，`angleOffset` 為相對沙灘中心的方位偏移。 */
export function beachPoint(angleOffset: number, radius: number): [number, number] {
  const angle = OKINAWA_BEACH_CENTER_ANGLE + angleOffset;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}

/** 站在沙灘上、面向外海時的 y 軸旋轉（local +z 指向外海）。 */
export function beachFacing(angleOffset = 0): number {
  return Math.PI / 2 - (OKINAWA_BEACH_CENTER_ANGLE + angleOffset);
}
