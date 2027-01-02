/**
 * 御台場沙盒南側天際線「富士電視台本社大樓」的幾何推算（純數學，禁 three／React）。
 *
 * 雙塔＋三層空中走廊＋Hachitama 球體展望室的每一層高度、寬度與球體半徑，
 * 全部由 `ODAIBA_PARK_FUJI_TV` 推導（元件不得自己寫死座標）。
 * 球體下方有環形托座、托座坐在最上層走廊上、走廊兩端咬進塔身，
 * 由下往上每一層都實體相連，沒有任何懸空結構。
 */
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_PROMENADE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_MONORAIL } from '../../../data/world/odaibaParkRoads';
import { ODAIBA_PARK_FUJI_TV as TV, ODAIBA_PARK_SKYLINE_GROUND as GROUND } from '../../../data/world/odaibaParkSkyline';

/** 台階廣場頂面（＝雙塔底面）。 */
export const FUJI_TV_PODIUM_TOP = TV.podium.height;
/** 塔身最低一層的高度（空中走廊不得低於台階廣場頂面）。 */
const FRAME_FLOOR_MIN = FUJI_TV_PODIUM_TOP;

/** 富士電視台本社大樓的骨架：雙塔、走廊、球體與門牌的唯一座標來源。 */
export function odaibaParkFujiTvFrame() {
  const tower = TV.tower;
  const innerFace = tower.halfSpan - tower.width / 2;
  const topCorridorY = TV.corridors[TV.corridors.length - 1];
  return {
    podiumTop: FUJI_TV_PODIUM_TOP,
    towerTop: FUJI_TV_PODIUM_TOP + tower.height,
    totalHeight: TV.sphere.centerY + TV.sphere.radius,
    towers: [TV.x - tower.halfSpan, TV.x + tower.halfSpan] as [number, number],
    corridorSpan: innerFace * 2,
    corridorYs: TV.corridors,
    collarBottom: topCorridorY,
    collarTop: topCorridorY + TV.sphere.collarHeight,
    sphereBottom: TV.sphere.centerY - TV.sphere.radius,
    sign: {
      x: TV.sign.x,
      z: TV.sign.z,
      baseY: TV.sign.baseY,
      postHeight: TV.sign.postHeight,
      boardCenterY: TV.sign.baseY + TV.sign.postHeight + TV.sign.boardHeight / 2,
    },
  } as const;
}

/** 富士電視台門牌的文字面姿態（貼在牌框正面，外推 ≥0.02）。 */
export function odaibaParkFujiTvSignPose() {
  const frame = odaibaParkFujiTvFrame();
  return {
    position: [frame.sign.x, frame.sign.boardCenterY, frame.sign.z - TV.sign.boardThickness / 2 - 0.03] as [number, number, number],
    rotation: [0, Math.PI, 0] as [number, number, number],
    width: TV.sign.boardWidth * 0.9,
    height: TV.sign.boardHeight * 0.74,
  } as const;
}

/**
 * 遠景大樓稽核（守門測試要求空陣列）：
 * ① 站在城市地基上（基座底緣貼齊地基頂面）；② 三層走廊都落在塔身高度內；
 * ③ 球體下緣低於托座頂面（實體相接）；④ 球體探出商場天際線；
 * ⑤ 整座大樓落在玩家走不到的遠景區（越過外環道路與百合海鷗號廊道）。
 */
export function odaibaParkFujiTvAudit(): string[] {
  const problems: string[] = [];
  const frame = odaibaParkFujiTvFrame();
  const podium = TV.podium;
  if (Math.abs(GROUND.topY) > 1e-9) problems.push('遠景地基頂面不在 Y=0');
  if (podium.height <= 0) problems.push('台階廣場沒有厚度');
  if (podium.halfWidth < TV.tower.halfSpan + TV.tower.width / 2) problems.push('雙塔沒有完整落在台階廣場上');
  if (podium.halfDepth < TV.tower.depth / 2 + 0.5) problems.push('塔身比台階廣場還深');
  for (const y of TV.corridors) {
    if (y <= FRAME_FLOOR_MIN || y >= frame.towerTop - TV.corridor.height) problems.push(`空中走廊 Y=${y} 沒有落在塔身高度內`);
  }
  if (frame.corridorSpan <= 0) problems.push('兩塔之間沒有淨跨距');
  if (frame.collarTop <= frame.collarBottom) problems.push('球體托座沒有厚度');
  if (frame.sphereBottom >= frame.collarTop) problems.push('球體沒有坐進托座（懸空）');
  if (frame.totalHeight <= ODAIBA_PARK_AQUA_CITY.height + 4) problems.push('球體展望室沒有探出商場天際線');
  // 遠景區：地基整塊都在玩家走不到的地方（外環道路以南、越過百合海鷗號廊道）。
  const farSouth = Math.max(ODAIBA_PARK_PROMENADE.boulevardZ + ODAIBA_PARK_PROMENADE.depth / 2, ODAIBA_PARK_MONORAIL.z);
  if (GROUND.minZ <= farSouth) problems.push('遠景地基壓在外環道路或百合海鷗號廊道上');
  if (GROUND.minZ < ODAIBA_PARK_BOUNDS.maxZ) problems.push('遠景地基伸進玩家可行走範圍');
  if (TV.z - podium.halfDepth < GROUND.minZ + 0.5) problems.push('大樓基座沒有完整站在遠景地基上');
  if (TV.z + podium.halfDepth > GROUND.maxZ) problems.push('大樓基座超出遠景地基');
  if (TV.x - podium.halfWidth < GROUND.minX || TV.x + podium.halfWidth > GROUND.maxX) problems.push('大樓基座左右超出遠景地基');
  // 台階廣場正面三階：每一階都要往北（−Z）退，形成真正走得上去的階梯。
  if (TV.steps.count < 2) problems.push('台階廣場的正面階梯不足');
  if (TV.steps.height > 0.25) problems.push('台階廣場階高超過 0.25m');
  if (TV.sign.baseY < TV.podium.height - 1e-9) problems.push('門牌立柱沒有站在台階廣場上');
  return problems;
}
