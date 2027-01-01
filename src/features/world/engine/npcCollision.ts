/**
 * 路人 NPC 的漫遊碰撞與「玩家 ↔ NPC」實體碰撞（純計算）。
 *
 * 三條規則，玩家與 NPC 共用同一份資料：
 * 1. 建築碰撞：NPC 的每一步都先過 `resolve`（島上與玩家完全相同的
 *    `resolveIslandPosition`／專用走面），不會走穿大本堂、鐘樓或石階牆壁。
 * 2. 高台邊緣防墜：一步高低差超過 `NPC_STEP_LIMIT` 就退回原點，
 *    路人只會在各自的平坦廣場與參道散步，不會從高台側邊飄下去。
 * 3. 玩家 ↔ NPC：以 `playerRadius + npcRadius` 的圓形推出（`pushCircleOutOfCircle`），
 *    玩家走近 NPC 會自然停在身旁，兩者永不重疊。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
export interface NpcCircle {
  x: number;
  z: number;
  radius: number;
}

export interface NpcPoint {
  x: number;
  z: number;
}

/** 路人 NPC 的身體半徑（公尺）：比玩家略胖，擦身而過時有明顯的間距。 */
export const NPC_BODY_RADIUS = 0.34;

/** 一步允許的最大高低差：超過就當作高台邊緣／牆面，原地退回。 */
export const NPC_STEP_LIMIT = 0.32;

/** 推出時多留的細縫（公尺），避免貼在圓周上又被判定成重疊。 */
const PUSH_MARGIN = 1e-4;

/**
 * 把站在 `(x, z)` 的半徑 `selfRadius` 圓推出另一個圓。
 * 兩圓心完全重合時沿 +Z 推開（沒有方向資訊時仍保證推得出去）。
 */
export function pushCircleOutOfCircle(
  x: number,
  z: number,
  circle: NpcCircle,
  selfRadius: number,
): NpcPoint & { pushed: boolean } {
  const min = circle.radius + selfRadius;
  const dx = x - circle.x;
  const dz = z - circle.z;
  const distance = Math.hypot(dx, dz);
  if (distance >= min) return { x, z, pushed: false };
  const nx = distance > 1e-6 ? dx / distance : 0;
  const nz = distance > 1e-6 ? dz / distance : 1;
  const push = min + PUSH_MARGIN;
  return { x: circle.x + nx * push, z: circle.z + nz * push, pushed: true };
}

/** 連續推出多個 NPC 的圓：兩輪之後即使被夾在人群中央也一定分得開。 */
export function pushActorOutOfCircles(
  point: NpcPoint,
  circles: readonly NpcCircle[],
  selfRadius: number,
  passes = 2,
): NpcPoint & { hit: boolean } {
  let px = point.x;
  let pz = point.z;
  let hit = false;
  for (let pass = 0; pass < passes; pass += 1) {
    for (const circle of circles) {
      const next = pushCircleOutOfCircle(px, pz, circle, selfRadius);
      if (!next.pushed) continue;
      hit = true;
      px = next.x;
      pz = next.z;
    }
  }
  return { x: px, z: pz, hit };
}

/** NPC 這一步的高低差是否可以承受（高台邊緣與陡牆一律擋下）。 */
export function npcStepAllowed(fromY: number, toY: number, limit = NPC_STEP_LIMIT): boolean {
  return Math.abs(toY - fromY) <= limit;
}

export interface NpcRoamStepInput {
  /** 目前站位（含腳底高度）。 */
  from: { x: number; z: number; y: number };
  /** 這一幀想走到的位置（尚未套用碰撞）。 */
  to: NpcPoint;
  /** 該座標的腳底高度（與玩家共用同一條走面曲線）。 */
  heightAt: (x: number, z: number) => number;
  /** 建築／島緣推出（與玩家共用同一條規則）；缺省代表自由走動。 */
  resolve?: (x: number, z: number) => NpcPoint;
}

export interface NpcRoamStepResult {
  x: number;
  z: number;
  y: number;
  /** 這一幀是否真的前進（被牆擋住或高低差過大都是 false）。 */
  moved: boolean;
  /** 是否被高台邊緣／陡坡擋下（呼叫端據此換下一個巡迴點）。 */
  blocked: boolean;
}

/**
 * NPC 的一步位移：先套建築碰撞，再看高低差。
 * 被擋下時回傳原點，路人寧可停下來拍照，也不會穿牆或飄下高台。
 */
export function npcRoamStep({ from, to, heightAt, resolve }: NpcRoamStepInput): NpcRoamStepResult {
  const resolved = resolve ? resolve(to.x, to.z) : to;
  const y = heightAt(resolved.x, resolved.z);
  if (!npcStepAllowed(from.y, y)) {
    return { x: from.x, z: from.z, y: from.y, moved: false, blocked: true };
  }
  const moved = Math.hypot(resolved.x - from.x, resolved.z - from.z) > 1e-4;
  if (!moved) return { x: from.x, z: from.z, y: from.y, moved: false, blocked: false };
  return { x: resolved.x, z: resolved.z, y, moved: true, blocked: false };
}
