/**
 * 分區①：Sky Walk 東段「下橋石階」（Marine House マリンハウス旁）——純數學，禁 three／React。
 *
 * 西端走緩坡上橋 → 高架長廊漫步 → 東端這座連續石階下橋逛沙灘與砲台，
 * 形成完整的環狀動線（舊版只有西端一組上下橋，東段走到底是斷頭路）。
 *
 * 石階從橋面北緣（海側）往 −Z 下降，每階高度由 `(deckY − ground − 淨空) / steps`
 * 反推（0.197m ≤0.22m），走面高度與幾何、碰撞、測試全部讀這一份。
 */
import { ODAIBA_PARK_SURFACE } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYWALK as SKY } from '../../../data/world/odaibaParkWestLayout';

/** 東段下橋石階的走面矩形與逐階高度。 */
export function odaibaParkSkywalkEastStair() {
  const stair = SKY.eastStair;
  const lower = ODAIBA_PARK_SURFACE.ground;
  const toY = lower + SKY.accessFootClearance;
  const run = stair.steps * stair.tread;
  const maxZ = SKY.centerZ - SKY.width / 2;
  return {
    minX: stair.centerX - stair.width / 2,
    maxX: stair.centerX + stair.width / 2,
    minZ: maxZ - run,
    maxZ,
    steps: stair.steps,
    tread: stair.tread,
    /** 每階高度（＝總爬升 ÷ 階數，0.197m）。 */
    rise: (SKY.deckY - toY) / stair.steps,
    fromY: SKY.deckY,
    toY,
  } as const;
}

/** 指定座標是不是踩在東段下橋石階上（回傳 null 代表不在石階範圍）。 */
export function odaibaParkSkywalkEastStairHeightAt(x: number, z: number): number | null {
  const stair = odaibaParkSkywalkEastStair();
  if (x < stair.minX || x > stair.maxX || z < stair.minZ || z > stair.maxZ) return null;
  const index = Math.min(stair.steps - 1, Math.max(0, Math.floor((stair.maxZ - z) / stair.tread)));
  return stair.fromY - (index + 1) * stair.rise;
}

/** 東段石階兩側隨坡傾斜的碰撞護欄線段（`from` → `to` 的水平座標＋兩端高度）。 */
export function odaibaParkSkywalkEastStairRailRuns() {
  const stair = odaibaParkSkywalkEastStair();
  return [-1, 1].map((side) => ({
    from: [stair.minX + (side < 0 ? 0.06 : stair.maxX - stair.minX - 0.06), stair.maxZ] as readonly [number, number],
    to: [stair.minX + (side < 0 ? 0.06 : stair.maxX - stair.minX - 0.06), stair.minZ] as readonly [number, number],
    fromY: stair.fromY,
    toY: stair.toY,
    height: SKY.railHeight,
    kind: 'slope' as const,
  }));
}
