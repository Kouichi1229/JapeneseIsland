/**
 * 攝影師大叔身旁黑色三腳架的姿態（純計算）。
 *
 * 紅線：三隻腳的腳尖落在雪地 `y = 0` 並向外張開，三隻腳在頂端收束成一點，
 * 水平雲台在 `headY ≈ 1.35m` 上支撐單眼相機；嚴禁出現「腳朝天、雲台插地」的倒立姿態。
 * 3D 元件只讀這裡的腳尖／頂端／長度與四元數，不得在元件內另寫一套角度。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
export const SHIRAKAWA_TRIPOD = {
  legCount: 3,
  /** 三隻腳收束的頂端高度（公尺）。 */
  apexY: 1.3,
  /** 腳尖張開的半徑（公尺）：三隻腳穩穩踩在雪地上。 */
  footRadius: 0.34,
  /** 腳管半徑（公尺）。 */
  legRadius: 0.014,
  /** 水平雲台高度（公尺）。 */
  headY: 1.35,
  headWidth: 0.22,
  headDepth: 0.14,
  /** 雲台上的單眼相機機身高度（公尺）。 */
  cameraY: 1.43,
  /** 相機鏡頭長度（公尺）。 */
  lensLength: 0.09,
  /** 三腳架相對 NPC 的位置（公尺）：站在大叔右手邊的雪地上。 */
  offset: { x: 0.62, z: 0.12 },
} as const;

export interface ShirakawaTripodLeg {
  index: number;
  /** 腳尖（雪地）世界座標。 */
  foot: [number, number, number];
  /** 收束頂端座標。 */
  apex: [number, number, number];
  /** 腳管中點：圓柱 mesh 的 `position`。 */
  center: [number, number, number];
  length: number;
  /** 讓 +Y 圓柱沿「腳尖 → 頂端」立起來的四元數 `[x, y, z, w]`。 */
  quaternion: [number, number, number, number];
}

/** 把 +Y 轉到單位向量 `d` 的最短弧四元數（`d` 必須已正規化）。 */
function quaternionFromUp(dx: number, dy: number, dz: number): [number, number, number, number] {
  // cross((0,1,0), d) = (dz, 0, -dx)：旋轉軸落在水平面上。
  const axisX = dz;
  const axisZ = -dx;
  const axisLength = Math.hypot(axisX, axisZ);
  if (axisLength < 1e-9) return dy >= 0 ? [0, 0, 0, 1] : [1, 0, 0, 0];
  const angle = Math.atan2(axisLength, dy);
  const half = angle / 2;
  const scale = Math.sin(half) / axisLength;
  return [axisX * scale, 0, axisZ * scale, Math.cos(half)];
}

/** 三隻腳的腳尖、頂端、長度與朝向；腳尖一律貼地、頂端一定在腳尖上方。 */
export function shirakawaTripodLegs(count = SHIRAKAWA_TRIPOD.legCount): ShirakawaTripodLeg[] {
  const { apexY, footRadius } = SHIRAKAWA_TRIPOD;
  return Array.from({ length: count }, (_, index) => {
    // 從 +z 方向起算，第一隻腳朝玩家，三隻腳平均張開。
    const angle = (index / count) * Math.PI * 2;
    const foot: [number, number, number] = [Math.sin(angle) * footRadius, 0, Math.cos(angle) * footRadius];
    const apex: [number, number, number] = [0, apexY, 0];
    const dx = apex[0] - foot[0];
    const dy = apex[1] - foot[1];
    const dz = apex[2] - foot[2];
    const length = Math.hypot(dx, dy, dz);
    return {
      index,
      foot,
      apex,
      center: [(foot[0] + apex[0]) / 2, (foot[1] + apex[1]) / 2, (foot[2] + apex[2]) / 2],
      length,
      quaternion: quaternionFromUp(dx / length, dy / length, dz / length),
    };
  });
}

/** 三腳架最高的量體（相機頂端），供場景淨空與測試使用。 */
export function shirakawaTripodTopY(): number {
  return SHIRAKAWA_TRIPOD.cameraY + SHIRAKAWA_TRIPOD.headDepth / 2;
}
