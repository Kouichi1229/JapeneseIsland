/**
 * 書寫山圓教寺的實體碰撞與佈局稽核（純計算）。
 *
 * 三條規則：
 * 1. 山門：兩根粗木柱與兩側實心木壁都是實體，玩家只能從中央門洞穿過。
 * 2. 摩尼殿懸空舞台：木柱群撐起的平台不可穿越，玩家只能站在台下仰望。
 * 3. 杉樹林：每棵杉木一根圓形碰撞，繞得過去但不會穿樹。
 * `engyojiAudit` 會確認整座古剎都落在打卡點周圍的島台草地內。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  ENGYOJI_CEDARS,
  ENGYOJI_GATE,
  ENGYOJI_MANIDEN,
  ENGYOJI_STEPS,
} from '../../../data/world/engyojiLayout';

export interface TempleObstacle {
  x: number;
  z: number;
  radius: number;
}

/** 古剎在島台本地座標的原點（＝打卡點 `verb-spot-3` 的 offset）。 */
export const ENGYOJI_ORIGIN: readonly [number, number] = [6, 4.35];

/** 玩家碰撞半徑（公尺）：與島上其它碰撞箱相同的緩衝。 */
export const ENGYOJI_CLEARANCE = 0.28;

/** 山門：兩根木柱與兩側實心木壁。 */
export function engyojiGateObstacles(origin = ENGYOJI_ORIGIN): TempleObstacle[] {
  const obstacles: TempleObstacle[] = [];
  for (const side of [-1, 1]) {
    obstacles.push({ x: origin[0] + side * ENGYOJI_GATE.halfWidth, z: origin[1] + ENGYOJI_GATE.z, radius: ENGYOJI_GATE.postThickness });
    obstacles.push({
      x: origin[0] + side * (ENGYOJI_GATE.halfWidth - ENGYOJI_GATE.wallWidth / 2 + 0.02),
      z: origin[1] + ENGYOJI_GATE.z,
      radius: ENGYOJI_GATE.wallWidth * 0.6,
    });
  }
  return obstacles;
}

/** 懸空舞台：沿舞台面寬排三顆圓形碰撞，整塊平台都踏不上去。 */
export function engyojiStageObstacles(origin = ENGYOJI_ORIGIN): TempleObstacle[] {
  const radius = ENGYOJI_MANIDEN.stageDepth * 0.42;
  return ENGYOJI_MANIDEN.pillarXs.map((x) => ({
    x: origin[0] + x,
    z: origin[1] + ENGYOJI_MANIDEN.z,
    radius,
  }));
}

/** 杉樹林：每棵杉木一根圓形碰撞。 */
export function engyojiCedarObstacles(origin = ENGYOJI_ORIGIN): TempleObstacle[] {
  return ENGYOJI_CEDARS.map((cedar) => ({
    x: origin[0] + cedar.x,
    z: origin[1] + cedar.z,
    radius: 0.2 * cedar.scale,
  }));
}

/** 書寫山圓教寺的全部實體碰撞（山門 ＋ 懸空舞台 ＋ 杉樹林）。 */
export function engyojiObstacles(origin = ENGYOJI_ORIGIN): TempleObstacle[] {
  return [
    ...engyojiGateObstacles(origin),
    ...engyojiStageObstacles(origin),
    ...engyojiCedarObstacles(origin),
  ];
}

export interface EngyojiAudit {
  ok: boolean;
  violations: string[];
}

/**
 * 佈局稽核：石階、山門、舞台與杉樹林都必須落在島台草地內，
 * 且石階參道（玩家走進山門的動線）不得被杉木擋住。
 */
export function engyojiAudit(islandRadius: number, origin = ENGYOJI_ORIGIN): EngyojiAudit {
  const violations: string[] = [];
  const outward = (x: number, z: number) => Math.hypot(origin[0] + x, origin[1] + z);
  const points: Array<{ id: string; x: number; z: number; radius: number }> = [
    { id: 'steps', x: 0, z: ENGYOJI_STEPS.startZ, radius: ENGYOJI_STEPS.width / 2 },
    {
      id: 'gate',
      x: 0,
      z: ENGYOJI_GATE.z,
      radius: Math.hypot(ENGYOJI_GATE.roofSpanX, ENGYOJI_GATE.roofSpanZ) / 2,
    },
    {
      id: 'maniden',
      x: 0,
      z: ENGYOJI_MANIDEN.z,
      radius: Math.hypot(ENGYOJI_MANIDEN.stageWidth, ENGYOJI_MANIDEN.stageDepth) / 2,
    },
    ...ENGYOJI_CEDARS.map((cedar, index) => ({ id: `cedar-${index}`, x: cedar.x, z: cedar.z, radius: 0.34 * cedar.scale })),
  ];
  for (const point of points) {
    if (outward(point.x, point.z) + point.radius > islandRadius + 1e-6) {
      violations.push(`${point.id} 越過島台邊緣（${(outward(point.x, point.z) + point.radius).toFixed(2)}m）`);
    }
  }
  // 參道中軸（x = 0）必須淨空：山門門洞與舞台前緣都不能被杉木擋住。
  for (const cedar of ENGYOJI_CEDARS) {
    if (Math.abs(cedar.x) < 0.7 && cedar.z > ENGYOJI_MANIDEN.z - 0.2) {
      violations.push(`cedar (${cedar.x}, ${cedar.z}) 擋住參道中軸`);
    }
  }
  return { ok: violations.length === 0, violations };
}

/** 參道中軸的走訪點：測試與導覽共用（由石階走到山門門洞）。 */
export function engyojiApproachPath(origin = ENGYOJI_ORIGIN): Array<{ x: number; z: number }> {
  return [
    { x: origin[0], z: origin[1] + ENGYOJI_STEPS.startZ + 0.4 },
    { x: origin[0], z: origin[1] + ENGYOJI_STEPS.startZ },
    { x: origin[0], z: origin[1] + ENGYOJI_GATE.z },
    // 舞台前緣再往前 0.45m：玩家可以走到懸空舞台下方仰望，但踏不上平台。
    { x: origin[0], z: origin[1] + ENGYOJI_MANIDEN.z + ENGYOJI_MANIDEN.stageDepth / 2 + 0.45 },
  ];
}
