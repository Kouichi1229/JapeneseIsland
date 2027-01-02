/**
 * 分區⑤：台場公園砲台半島外圍「一體式弧形石砌胸牆」（純數學，禁 three／React）。
 *
 * 施工單要求外圍不能再是「一塊一塊分開排隊的鋸齒石墩」：
 * ① 每一塊砌石的長軸**沿著圓弧切線**排（舊版 `yaw = −angle` 把長軸寫成徑向，
 *    整圈砌石因此像一圈朝外伸的牙齒，遠看就是鋸齒狀）；
 * ② 砌石長度取實際弧長再交疊 8cm，段段相連、沒有縫；
 * ③ 壓頂石比牆身再外凸 5cm、同樣段段相連，頂面高度完全一致（連續一體的弧形胸牆）；
 * ④ 石階方向的豁口兩端各補一根門柱石，收邊乾淨。
 *
 * 碰撞圓（`fortParapetColliders()`）維持原本的密度與豁口角度：玩家最遠只能走到砲台區。
 */
import { ODAIBA_PARK_FORT } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_PARAPET as PARAPET } from '../../../data/world/odaibaParkRoads';
import { odaibaParkFortStairAxis } from './odaibaParkTerrain';

/** 弧形胸牆的砌石尺寸：單塊弧長、相鄰交疊、壓頂石外凸與門柱石。 */
export const ODAIBA_PARK_FORT_PARAPET_SEGMENT = {
  blockLength: 0.6,
  blockOverlap: 0.08,
  capBite: PARAPET.capBite,
  gatePostSize: 0.44,
  gatePostLift: 0.14,
} as const;

/** 圓弧上某一點的切線方向（逆時針）：長軸沿本地 +X 時的 `yaw`。 */
export function fortParapetTangentYaw(angle: number): number {
  return -(angle + Math.PI / 2);
}

/** 胸牆所在的半徑（石垣外緣往內縮 `PARAPET.inset`）。 */
export function fortParapetRadius(): number {
  return ODAIBA_PARK_FORT.wallRadius - PARAPET.inset;
}

/** 石階豁口的角度（正對陸橋→石階軸線）。 */
export function fortParapetGateAngle(): number {
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  return Math.atan2(axisZ, axisX);
}

/**
 * 弧形胸牆的砌石：每一塊的長軸都落在圓弧切線上、長度＝弧長＋交疊量，
 * 整圈（石階方向留一道豁口）是一條連續、平滑、同高的石砌護欄。
 */
export function fortParapetBlocks() {
  const radius = fortParapetRadius();
  const gateAngle = fortParapetGateAngle();
  const segment = ODAIBA_PARK_FORT_PARAPET_SEGMENT;
  const circumference = 2 * Math.PI * radius;
  const count = Math.max(24, Math.round(circumference / (segment.blockLength + segment.blockOverlap)));
  const spacing = circumference / count;
  const blocks: Array<{ x: number; z: number; angle: number; yaw: number; length: number; radius: number }> = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const delta = Math.atan2(Math.sin(angle - gateAngle), Math.cos(angle - gateAngle));
    if (Math.abs(delta) <= PARAPET.gateHalfAngle) continue;
    blocks.push({
      x: ODAIBA_PARK_FORT.center[0] + Math.cos(angle) * radius,
      z: ODAIBA_PARK_FORT.center[1] + Math.sin(angle) * radius,
      angle,
      yaw: fortParapetTangentYaw(angle),
      length: spacing + segment.blockOverlap,
      radius,
    });
  }
  return blocks;
}

/** 胸牆的碰撞圓（每 0.42m 一顆、半徑 0.26m，彼此重疊，玩家鑽不過去）。 */
export function fortParapetColliders() {
  const radius = fortParapetRadius();
  const gateAngle = fortParapetGateAngle();
  const count = Math.max(24, Math.round((2 * Math.PI * radius) / PARAPET.colliderSpacing));
  const colliders: Array<{ x: number; z: number; radius: number }> = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const delta = Math.atan2(Math.sin(angle - gateAngle), Math.cos(angle - gateAngle));
    if (Math.abs(delta) <= PARAPET.gateHalfAngle) continue;
    colliders.push({
      x: ODAIBA_PARK_FORT.center[0] + Math.cos(angle) * radius,
      z: ODAIBA_PARK_FORT.center[1] + Math.sin(angle) * radius,
      radius: PARAPET.colliderRadius,
    });
  }
  return colliders;
}

/** 石階豁口兩端的收邊門柱石（兩根一樣高，框出入口但不擋動線）。 */
export function fortParapetGatePosts() {
  const radius = fortParapetRadius();
  const gateAngle = fortParapetGateAngle();
  const segment = ODAIBA_PARK_FORT_PARAPET_SEGMENT;
  return [-1, 1].map((side) => {
    const angle = gateAngle + side * PARAPET.gateHalfAngle;
    return {
      x: ODAIBA_PARK_FORT.center[0] + Math.cos(angle) * radius,
      z: ODAIBA_PARK_FORT.center[1] + Math.sin(angle) * radius,
      yaw: fortParapetTangentYaw(angle),
      width: segment.gatePostSize,
      height: PARAPET.height + segment.gatePostLift,
      thickness: PARAPET.thickness + 0.08,
    };
  });
}

/** 弧形胸牆的牆身與壓頂石姿態（3D 幾何直接吃這一份）。 */
export function fortParapetPoses() {
  const blocks = fortParapetBlocks();
  return {
    blocks,
    wall: blocks.map((block) => ({
      position: [block.x, PARAPET.height / 2, block.z] as const,
      rotation: [0, block.yaw, 0] as const,
      scale: [block.length, PARAPET.height, PARAPET.thickness] as const,
    })),
    cap: blocks.map((block) => ({
      position: [block.x, PARAPET.height + PARAPET.capHeight / 2, block.z] as const,
      rotation: [0, block.yaw, 0] as const,
      scale: [block.length + 0.02, PARAPET.capHeight, PARAPET.thickness + ODAIBA_PARK_FORT_PARAPET_SEGMENT.capBite * 2] as const,
    })),
    posts: fortParapetGatePosts(),
  } as const;
}

/**
 * 弧形胸牆稽核（守門測試要求空陣列）：
 * ① 砌石彼此交疊（`length ≥ 弧長`）→ 連續石砌護欄，不是排隊的方塊；
 * ② 砌石長軸沿著圓弧切線（不得徑向朝外變成鋸齒）；
 * ③ 只有一道豁口，正對石階軸線，兩側門柱石收邊；
 * ④ 牆身高度一致、壓頂石連續。
 */
export function odaibaParkFortParapetAudit(): string[] {
  const problems: string[] = [];
  const blocks = fortParapetBlocks();
  const radius = fortParapetRadius();
  const spacing = (2 * Math.PI * radius) / Math.max(1, Math.round((2 * Math.PI * radius) / (ODAIBA_PARK_FORT_PARAPET_SEGMENT.blockLength + ODAIBA_PARK_FORT_PARAPET_SEGMENT.blockOverlap)));
  if (blocks.length < 24) problems.push(`弧形胸牆的砌石太少（${blocks.length} 塊），圍不成一圈`);
  for (const block of blocks) {
    if (block.length < spacing - 1e-9) problems.push('弧形胸牆的砌石有縫，不是連續護欄');
    const tangent = [-Math.sin(block.angle), Math.cos(block.angle)] as const;
    const along = [Math.cos(block.yaw), -Math.sin(block.yaw)] as const;
    const dot = tangent[0] * along[0] + tangent[1] * along[1];
    if (dot < 0.999) problems.push(`砌石長軸沒有沿著圓弧切線（鋸齒狀，dot=${dot.toFixed(3)}）`);
  }
  const gateAngle = fortParapetGateAngle();
  const stillOpen = blocks.some((block) => Math.abs(Math.atan2(Math.sin(block.angle - gateAngle), Math.cos(block.angle - gateAngle))) <= PARAPET.gateHalfAngle);
  if (stillOpen) problems.push('弧形胸牆的豁口被砌石擋住');
  const posts = fortParapetGatePosts();
  if (posts.length !== 2) problems.push('豁口兩端沒有成對的門柱石');
  if (Math.abs(posts[0].height - posts[1].height) > 1e-9) problems.push('豁口兩端的門柱石不等高');
  return problems;
}
