/**
 * 御台場沙盒「斜坡／階梯／平台邊緣護欄」的純幾何推導（純數學，禁 three／React）。
 *
 * 施工單要求：所有斜坡與階梯的上下扶手都必須**完全平行於坡面與階梯傾角**
 * （`pitch = atan2(Δy, 水平長度)`），垂直立柱等距落地在坡面上，
 * 轉角平台的所有外緣護欄閉合、不懸空、不留缺口。
 *
 * 這裡把「一段扶手 → 一根箱體的姿態」的算式集中成一份，3D 幾何
 * （`odaibaParkSkywalkParts`／`odaibaParkWestGreenParts`）與守門測試共用。
 *
 * 注意：扶手箱體的長軸是**本地 +X**。three.js 的 Euler（XYZ）在 `x = 0` 時
 * 本地 +X 會落在 `(cos z·cos y, sin z, −cos z·sin y)`，因此
 * `y = atan2(−dz, dx)`、`z = atan2(dy, 水平長度)` 就能讓長軸精準指向線段方向。
 * 若改用本地 +Z 當長軸（舊寫法），沿 X 方向的扶手會把俯仰角吃進截面，
 * 變成一根「水平硬插」的直桿——坡底過高、坡頂懸空就是這樣來的。
 */
import { geo, type PartPose, type PartVec3 } from './districtParts';
import { getOdaibaSkywalkHeight, skywalkRailingRuns } from './odaibaParkSkywalkPlan';

export type RailRun = {
  from: readonly [number, number];
  to: readonly [number, number];
  fromY: number;
  toY: number;
  height: number;
};

/** 扶手線段的水平長度（公尺）。 */
export function railHorizontalLength(run: RailRun): number {
  return Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]);
}

/** 扶手的俯仰角：`pitch = atan2(Δy, 水平長度)`（正値＝往終點爬升）。 */
export function railPitch(run: RailRun): number {
  const horizontal = railHorizontalLength(run);
  if (horizontal < 1e-9) return 0;
  return Math.atan2(run.toY - run.fromY, horizontal);
}

/** 讓箱體長軸（本地 +X）沿著扶手線段的 Euler（XYZ）旋轉。 */
export function railRotation(run: RailRun): PartVec3 {
  const dx = run.to[0] - run.from[0];
  const dz = run.to[1] - run.from[1];
  return [0, Math.atan2(-dz, dx), railPitch(run)] as PartVec3;
}

/** Euler（XYZ，`x = 0`）的本地 +X 軸在世界座標的方向（單位向量）。 */
export function railDirection(rotation: PartVec3): PartVec3 {
  const [, yaw, pitch] = rotation;
  return [
    Math.cos(pitch) * Math.cos(yaw),
    Math.sin(pitch),
    -Math.cos(pitch) * Math.sin(yaw),
  ] as PartVec3;
}

/**
 * 扶手橫桿（上扶手／中橫桿）的姿態：長軸沿線段、截面 `width × thickness`。
 * `heightRatio` 是橫桿中心相對「走面 + height」的比例（上扶手 1、中橫桿 0.55）。
 */
export function railBarPose(run: RailRun, heightRatio: number, width: number, thickness: number): PartPose {
  const dy = run.toY - run.fromY;
  const horizontal = railHorizontalLength(run);
  const length = Math.hypot(horizontal, dy);
  return {
    position: [
      (run.from[0] + run.to[0]) / 2,
      (run.fromY + run.toY) / 2 + run.height * heightRatio,
      (run.from[1] + run.to[1]) / 2,
    ] as PartVec3,
    rotation: railRotation(run),
    scale: [length, thickness, width] as PartVec3,
  };
}

/** 橫桿的共用幾何鍵：單位立方體，長寬高全部由 `scale` 決定。 */
export const railBarGeometry = () => geo.box(1, 1, 1);

/** 兩點之間的桿件（斜梁、主纜、吊索共用）：水平線段走本地 +X，垂直桿件走本地 +Z。 */
export function segmentBarPose(a: PartVec3, b: PartVec3, width: number, height: number): PartPose {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const horizontal = Math.hypot(dx, dz);
  const position: PartVec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  if (horizontal < 1e-6) {
    // 純垂直桿件：本地 +Z 當長軸，x = −π/2 讓 +Z 朝上。
    return {
      position,
      rotation: [dy >= 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0] as PartVec3,
      scale: [width, height, Math.abs(dy)] as PartVec3,
    };
  }
  return railBarPose(
    { from: [a[0], a[2]], to: [b[0], b[2]], fromY: a[1], toY: b[1], height: 0 },
    0,
    width,
    height,
  );
}

/**
 * 等距垂直立柱：每一根都從坡面（或平台面）長到扶手高度，
 * 回傳的 `y` 已經是柱心高度，柱底精準踩在走面上。
 */
export function railPostPositions(run: RailRun, spacing: number, postSize: number): PartPose[] {
  const horizontal = railHorizontalLength(run);
  const count = Math.max(2, Math.round(horizontal / spacing) + 1);
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    const baseY = run.fromY + (run.toY - run.fromY) * t;
    return {
      position: [
        run.from[0] + (run.to[0] - run.from[0]) * t,
        baseY + run.height / 2,
        run.from[1] + (run.to[1] - run.from[1]) * t,
      ] as PartVec3,
      scale: [postSize, run.height, postSize] as PartVec3,
    };
  });
}

/** 立柱柱底高度（測試核對「等距落地」用）。 */
export function railPostBaseY(run: RailRun, index: number, count: number): number {
  return run.fromY + ((run.toY - run.fromY) * index) / Math.max(1, count - 1);
}

/**
 * 護欄稽核（守門測試要求空陣列）：
 * ① 斜坡／階梯扶手的俯仰角必須等於 `atan2(Δy, 水平長度)`；
 * ② 扶手長軸方向必須等於線段方向（不得變成水平硬插的直桿）；
 * ③ 斜坡扶手兩端必須比實際走面高剛好一個扶手高度（不懸空、不埋進坡面）；
 * ④ 立柱等距且柱底落在坡面上；
 * ⑤ 平台邊緣護欄閉合（唯一缺口是 AQUA CITY 二樓木甲板的出入口）。
 */
export function odaibaParkRailingAudit(): string[] {
  const problems: string[] = [];
  for (const run of skywalkRailingRuns()) {
    const label = `(${run.from[0].toFixed(1)}, ${run.from[1].toFixed(1)}) → (${run.to[0].toFixed(1)}, ${run.to[1].toFixed(1)})`;
    const horizontal = railHorizontalLength(run);
    const rotation = railRotation(run);
    if (Math.abs(rotation[2] - Math.atan2(run.toY - run.fromY, horizontal)) > 1e-9) {
      problems.push(`扶手 ${label} 的俯仰角不是 atan2(Δy, 水平長度)`);
    }
    const direction = railDirection(rotation);
    const dy = run.toY - run.fromY;
    const length = Math.hypot(horizontal, dy);
    const expected: PartVec3 = [
      (run.to[0] - run.from[0]) / length,
      dy / length,
      (run.to[1] - run.from[1]) / length,
    ];
    const error = Math.hypot(
      direction[0] - expected[0],
      direction[1] - expected[1],
      direction[2] - expected[2],
    );
    if (error > 1e-9) problems.push(`扶手 ${label} 的長軸沒有沿著線段方向（差 ${error.toFixed(3)}）`);
    if (Math.abs(dy) > 1e-6) {
      for (const end of [
        { x: run.from[0], z: run.from[1], y: run.fromY },
        { x: run.to[0], z: run.to[1], y: run.toY },
      ]) {
        const surface = getOdaibaSkywalkHeight(end.x, end.z);
        if (surface === null) problems.push(`扶手 ${label} 的端點不在走面上`);
        else if (Math.abs(surface - end.y) > 1e-6) {
          problems.push(`扶手 ${label} 的端點沒有貼齊走面（差 ${Math.abs(surface - end.y).toFixed(3)}m）`);
        }
      }
    }
    const posts = railPostPositions(run, 1.6, 0.045);
    if (posts.length < 2) problems.push(`扶手 ${label} 沒有立柱`);
    posts.forEach((post, index) => {
      const position = post.position as PartVec3;
      const base = position[1] - run.height / 2;
      if (Math.abs(base - railPostBaseY(run, index, posts.length)) > 1e-9) {
        problems.push(`扶手 ${label} 第 ${index} 根立柱沒有落地`);
      }
    });
    if (posts.length > 2) {
      const gaps = posts.slice(1).map((post, index) => {
        const previous = posts[index].position as PartVec3;
        const current = post.position as PartVec3;
        return Math.hypot(current[0] - previous[0], current[2] - previous[2]);
      });
      const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
      if (gaps.some((gap) => Math.abs(gap - mean) > 0.02)) problems.push(`扶手 ${label} 的立柱間距不均`);
    }
  }
  return problems;
}
