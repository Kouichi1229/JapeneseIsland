/**
 * 御台場海濱公園西段「雙層木棧道・高架木棧空橋（Sky Walk）」的走面推導
 * （純計算，禁 three／React）。
 *
 * 上層＝繞著自由女神像後方與左右兩側的寬闊弧形木棧橋（橋面淨寬 2.9m）
 * ＋與橋面平齊的觀景木平台；兩端各有一座方形轉角平台，東端接平緩斜坡、
 * 西端接連續木階梯回到下層甲板。`getOdaibaSkywalkHeight` 回傳的就是玩家雙腳的
 * 高度：弧形橋面、觀景平台、轉角平台、斜坡與階梯全部註冊在同一份函式裡，
 * 3D 幾何（`odaibaParkSkywalkParts`）與守門測試都只讀這一份，不得各寫一套。
 */
import {
  ODAIBA_PARK_SKYWALK as SKY,
  ODAIBA_PARK_WEST_GREEN as GREEN,
} from '../../../data/world/odaibaParkWestLayout';
import {
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';

const [CX, CZ] = SKY.center;
/** 走道半寬。 */
export const SKYWALK_HALF_WIDTH = SKY.width / 2;
/** 上層橋面高度（玩家雙腳踩的木板）。 */
export const SKYWALK_DECK_Y = SKY.deckY;
/** 轉角平台高度（只比橋面低 2mm，兩塊木板不共面才不會 Z-Fighting）。 */
export const SKYWALK_LANDING_Y = SKY.deckY - SKY.landingDrop;
/** 下層木棧道甲板高度（斜坡與階梯的落點）。 */
export const SKYWALK_LOWER_Y = ODAIBA_PARK_SURFACE.deck;
/** 斜坡與階梯的總爬升量。 */
export const SKYWALK_RISE = SKY.deckY - ODAIBA_PARK_SURFACE.deck;
/** 斜坡坡度（爬升 ÷ 全長）：≤0.28 才算「平緩斜坡」。 */
export const SKYWALK_RAMP_SLOPE = SKYWALK_RISE / SKY.ramp.length;
/** 弧形橋板的角步幅。 */
export const SKYWALK_STEP = (SKY.arcEnd - SKY.arcStart) / SKY.segments;

const cos = Math.cos;
const sin = Math.sin;

/** 弧形棧橋中心線上的一個點（預設在走道中心線半徑上）。 */
export function skywalkArcPoint(angle: number, radius: number = SKY.radius) {
  return { x: CX + cos(angle) * radius, z: CZ + sin(angle) * radius };
}

/** 該座標相對橋心的極座標（半徑、角度：−π～π，弧形段落在 0～π）。 */
export function skywalkPolar(x: number, z: number) {
  return { radius: Math.hypot(x - CX, z - CZ), angle: Math.atan2(z - CZ, x - CX) };
}

/** 弧形橋板的每一段（中心點、弦長、切線朝向、兩端角度）。 */
export function skywalkSegments() {
  return Array.from({ length: SKY.segments }, (_, index) => {
    const start = SKY.arcStart + index * SKYWALK_STEP;
    const end = start + SKYWALK_STEP;
    const mid = (start + end) / 2;
    const point = skywalkArcPoint(mid);
    return {
      start,
      end,
      mid,
      x: point.x,
      z: point.z,
      /** 弦長（多留 2cm 交疊，板與板之間不會透光）。 */
      chord: 2 * SKY.radius * sin(SKYWALK_STEP / 2) + 0.02,
      /** 橋板繞 Y 軸的朝向：讓盒子的本地 +Z 對齊圓弧切線。 */
      yaw: Math.atan2(-sin(mid), cos(mid)),
    };
  });
}

/** 兩端的方形轉角平台（只比橋面低 2mm）。 */
export function skywalkEnds() {
  const half = SKY.landingSize / 2;
  const build = (angle: number) => {
    const point = skywalkArcPoint(angle);
    return {
      angle,
      x: point.x,
      z: point.z,
      minX: point.x - half,
      maxX: point.x + half,
      minZ: point.z - half,
      maxZ: point.z + half,
      y: SKYWALK_LANDING_Y,
    };
  };
  return { east: build(SKY.arcStart), west: build(SKY.arcEnd) };
}

/**
 * 觀景木平台的實際矩形：東緣刻意咬進東端轉角平台 4cm，
 * 平台與轉角平台永遠連通（玩家不會踩到兩塊木板之間的縫）。
 */
export function skywalkPlatform() {
  const { east } = skywalkEnds();
  return { ...SKY.platform, maxX: Math.max(SKY.platform.maxX, east.minX + 0.04) };
}

/** 斜坡與階梯的矩形範圍（斜坡從東端轉角平台往東、階梯從西端往西）。 */
export function skywalkAccessRamp() {
  const { east } = skywalkEnds();
  const half = SKY.ramp.width / 2;
  return {
    minX: east.maxX,
    maxX: east.maxX + SKY.ramp.length,
    minZ: east.z - half,
    maxZ: east.z + half,
    fromY: SKY.deckY,
    toY: SKYWALK_LOWER_Y,
  };
}

export function skywalkAccessStairs() {
  const { west } = skywalkEnds();
  const half = SKY.stairs.width / 2;
  const steps = SKY.stairs.steps;
  const run = steps * SKY.stairs.tread;
  return {
    minX: west.minX - run,
    maxX: west.minX,
    minZ: west.z - half,
    maxZ: west.z + half,
    steps,
    rise: SKYWALK_RISE / steps,
    tread: SKY.stairs.tread,
    fromY: SKY.deckY,
    toY: SKYWALK_LOWER_Y,
  };
}

/** 階梯第 `index` 階（0＝最上面一階）的頂面高度與 X 範圍。 */
export function skywalkStairStep(index: number) {
  const stairs = skywalkAccessStairs();
  const clamped = Math.min(stairs.steps - 1, Math.max(0, index));
  const top = stairs.fromY - (clamped + 1) * stairs.rise;
  return {
    top,
    minX: stairs.maxX - (clamped + 1) * stairs.tread,
    maxX: stairs.maxX - clamped * stairs.tread,
  };
}

const inRect = (rect: { minX: number; maxX: number; minZ: number; maxZ: number }, x: number, z: number) =>
  x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;

/** 弧形橋面：半徑落在走道寬度內、角度落在高架段內。 */
export function skywalkArcHeightAt(x: number, z: number): number | null {
  const { radius, angle } = skywalkPolar(x, z);
  if (radius < SKY.radius - SKYWALK_HALF_WIDTH || radius > SKY.radius + SKYWALK_HALF_WIDTH) return null;
  if (angle < SKY.arcStart || angle > SKY.arcEnd) return null;
  return SKY.deckY;
}

/** 觀景木平台（與橋面平齊）。 */
export function skywalkPlatformHeightAt(x: number, z: number): number | null {
  return inRect(skywalkPlatform(), x, z) ? SKY.deckY : null;
}

/** 兩端轉角平台（只比橋面低 2mm，兩塊木板不共面才不會閃爍）。 */
export function skywalkLandingHeightAt(x: number, z: number): number | null {
  const ends = skywalkEnds();
  return inRect(ends.east, x, z) || inRect(ends.west, x, z) ? SKYWALK_LANDING_Y : null;
}

/** 東端平緩斜坡：沿 X 軸線性下降。 */
export function skywalkRampHeightAt(x: number, z: number): number | null {
  const ramp = skywalkAccessRamp();
  if (!inRect(ramp, x, z)) return null;
  const t = (ramp.maxX - x) / (ramp.maxX - ramp.minX);
  return ramp.toY + (ramp.fromY - ramp.toY) * Math.min(1, Math.max(0, t));
}

/** 西端連續木階梯：逐階下降，每階高度一致。 */
export function skywalkStairsHeightAt(x: number, z: number): number | null {
  const stairs = skywalkAccessStairs();
  if (!inRect(stairs, x, z)) return null;
  const index = Math.floor((stairs.maxX - x) / stairs.tread);
  return skywalkStairStep(index).top;
}

/**
 * 高架木棧空橋的全部走面高度（弧形橋面、觀景平台、轉角平台、斜坡、階梯）。
 * 回傳 `null` 代表這個座標不在上層木棧橋的任何走面上。
 */
export function getOdaibaSkywalkHeight(x: number, z: number): number | null {
  return skywalkArcHeightAt(x, z)
    ?? skywalkPlatformHeightAt(x, z)
    ?? skywalkLandingHeightAt(x, z)
    ?? skywalkRampHeightAt(x, z)
    ?? skywalkStairsHeightAt(x, z);
}

/**
 * 圓柱橋墩的落點（沿弧形棧橋等距配置，底部落在下層甲板上）。
 * 只有乾淨的圓柱與一道橫樑，沒有斜撐木棍（去 AI 化）。
 */
export function skywalkPiers() {
  const arcLength = SKY.radius * (SKY.arcEnd - SKY.arcStart);
  const count = Math.max(2, Math.round(arcLength / SKY.pierSpacing));
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = SKY.arcStart + (index / count) * (SKY.arcEnd - SKY.arcStart);
    const point = skywalkArcPoint(angle);
    return {
      angle,
      x: point.x,
      z: point.z,
      baseY: ODAIBA_PARK_SURFACE.deck,
      topY: SKY.deckY - SKY.deckThickness,
      yaw: Math.atan2(-sin(angle), cos(angle)),
    };
  });
}

/**
 * 上層木棧橋的護欄線段（弧形兩側、觀景平台三面、轉角平台外緣、斜坡與階梯兩側）。
 * 每段都帶頭尾座標與頭尾高度，3D 幾何直接照這份清單長出傾斜的扶手，
 * 測試則用它檢查「欄杆沿著木板邊緣、平台通往轉角平台的門洞保持暢通」。
 */
export type SkywalkRailRun = {
  from: readonly [number, number];
  to: readonly [number, number];
  fromY: number;
  toY: number;
  height: number;
};

export function skywalkRailingRuns(): SkywalkRailRun[] {
  const runs: SkywalkRailRun[] = [];
  const { east, west } = skywalkEnds();
  const ramp = skywalkAccessRamp();
  const stairs = skywalkAccessStairs();
  const platform = skywalkPlatform();
  const height = SKY.railHeight;
  const offset = SKYWALK_HALF_WIDTH - 0.08;
  const flat = (from: readonly [number, number], to: readonly [number, number], y: number) =>
    runs.push({ from, to, fromY: y, toY: y, height });
  for (const segment of skywalkSegments()) {
    for (const side of [-1, 1]) {
      const radius = SKY.radius + side * offset;
      const from = skywalkArcPoint(segment.start, radius);
      const to = skywalkArcPoint(segment.end, radius);
      flat([from.x, from.z], [to.x, to.z], SKY.deckY);
    }
  }
  // 斜坡與階梯兩側的扶手（跟著坡度傾斜）。
  for (const side of [-1, 1]) {
    const rampZ = ramp.minZ + (side < 0 ? 0.06 : SKY.ramp.width - 0.06);
    runs.push({ from: [ramp.minX, rampZ], to: [ramp.maxX, rampZ], fromY: ramp.fromY, toY: ramp.toY, height });
    const stairZ = stairs.minZ + (side < 0 ? 0.06 : SKY.stairs.width - 0.06);
    runs.push({ from: [stairs.maxX, stairZ], to: [stairs.minX, stairZ], fromY: stairs.fromY, toY: stairs.toY, height });
  }
  // 觀景平台：西、南、北三面整段；東面只在「沒有接轉角平台」的那一段設欄杆，
  // 通往東端轉角平台的門洞保持淨空（玩家走得到平台上）。
  flat([platform.minX, platform.maxZ], [platform.minX, platform.minZ], SKY.deckY);
  flat([platform.minX, platform.minZ], [platform.maxX, platform.minZ], SKY.deckY);
  flat([platform.maxX, platform.maxZ], [platform.minX, platform.maxZ], SKY.deckY);
  flat([platform.maxX, platform.minZ], [platform.maxX, east.minZ], SKY.deckY);
  // 兩端轉角平台的內陸側外緣（南北兩條），東西兩側分別接斜坡、階梯與弧形橋面。
  for (const end of [east, west]) {
    flat([end.minX, end.minZ], [end.maxX, end.minZ], end.y);
    flat([end.minX, end.maxZ], [end.maxX, end.maxZ], end.y);
  }
  return runs.filter((run) => Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]) > 0.05);
}

/** 下層甲板（斜坡與階梯的落點）必須容得下整條動線。 */
function deckCovers(rect: { minX: number; maxX: number; minZ: number; maxZ: number }) {
  return rect.minX >= ODAIBA_PARK_DECK.minX && rect.maxX <= ODAIBA_PARK_DECK.maxX
    && rect.minZ >= ODAIBA_PARK_DECK.minZ && rect.maxZ <= ODAIBA_PARK_DECK.maxZ;
}

/**
 * 幾何稽核（守門測試用）：
 * ① 橋面淨寬 ≥2.8m、斜坡夠平緩、階梯每階不超過 0.22m；② 走面沿動線連續；
 * ③ 弧形棧橋與自由女神像石座保持淨距；④ 斜坡與階梯都落在下層甲板內；
 * ⑤ 觀景平台與東端轉角平台連通。
 */
export function odaibaParkSkywalkAudit() {
  const problems: string[] = [];
  if (SKY.width < 2.8) problems.push(`橋面只有 ${SKY.width.toFixed(2)}m 寬，不足 2.8m`);
  if (SKYWALK_RAMP_SLOPE > 0.28) problems.push(`斜坡太陡（${SKYWALK_RAMP_SLOPE.toFixed(2)} > 0.28）`);
  const stairs = skywalkAccessStairs();
  if (stairs.rise > 0.22) problems.push(`木階梯每階 ${stairs.rise.toFixed(2)}m，超過 0.22m`);
  if (SKYWALK_DECK_Y - SKYWALK_LOWER_Y < 0.9) problems.push('上層橋面與下層甲板的高差不足，稱不上雙層木棧道');
  if (!deckCovers(skywalkAccessRamp())) problems.push('平緩斜坡跑到下層甲板之外（下方沒有支撐）');
  if (!deckCovers(skywalkAccessStairs())) problems.push('連續木階梯跑到下層甲板之外（下方沒有支撐）');
  const platform = skywalkPlatform();
  if (!deckCovers(platform)) problems.push('觀景木平台跑到下層甲板之外');
  // 弧形棧橋的內緣必須比女神像石座的外角更外側（至少 0.05m 淨距）。
  const half = ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
  const inner = SKY.radius - SKYWALK_HALF_WIDTH;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cornerX = ODAIBA_PARK_LIBERTY.x + sx * half;
      const cornerZ = ODAIBA_PARK_LIBERTY.z + sz * half;
      const distance = Math.hypot(cornerX - CX, cornerZ - CZ);
      if (distance > inner - 0.05 && distance < SKY.radius + SKYWALK_HALF_WIDTH) {
        problems.push(`弧形棧橋壓在女神像石座上（角點距離 ${distance.toFixed(2)}m）`);
      }
    }
  }
  if (inRect(platform, ODAIBA_PARK_LIBERTY.x, ODAIBA_PARK_LIBERTY.z)) problems.push('觀景木平台壓在女神像石座上');
  // 走面連續性：從斜坡底端一路走到階梯底端，逐步取樣不得出現 0.3m 以上的落差。
  const path: Array<readonly [number, number]> = [];
  const ramp = skywalkAccessRamp();
  for (let x = ramp.maxX; x >= ramp.minX; x -= 0.05) path.push([x, ramp.minZ + SKY.ramp.width / 2]);
  for (let angle = SKY.arcStart; angle <= SKY.arcEnd; angle += 0.02) {
    const point = skywalkArcPoint(angle);
    path.push([point.x, point.z]);
  }
  for (let x = stairs.maxX; x >= stairs.minX; x -= 0.05) path.push([x, stairs.minZ + SKY.stairs.width / 2]);
  let previous: number | null = null;
  for (const [x, z] of path) {
    const height = getOdaibaSkywalkHeight(x, z);
    if (height === null) { problems.push(`走面在（${x.toFixed(2)}, ${z.toFixed(2)}）中斷`); break; }
    if (previous !== null && Math.abs(height - previous) > 0.3) {
      problems.push(`走面在（${x.toFixed(2)}, ${z.toFixed(2)}）出現 ${Math.abs(height - previous).toFixed(2)}m 落差`);
      break;
    }
    previous = height;
  }
  // 觀景平台 → 東端轉角平台：兩塊木板必須實體重疊，玩家走得到平台上。
  if (platform.maxX < skywalkEnds().east.minX) problems.push('觀景木平台與東端轉角平台之間有縫');
  // 樹木與長椅不得壓在高架木棧橋的橋面或斜坡上。
  for (const [x, z] of GREEN.evergreens) {
    if (getOdaibaSkywalkHeight(x, z) !== null) problems.push(`常綠樹（${x}, ${z}）壓在高架木棧橋上`);
  }
  for (const [x, z] of GREEN.pines) {
    if (getOdaibaSkywalkHeight(x, z) !== null) problems.push(`松樹（${x}, ${z}）壓在高架木棧橋上`);
  }
  return problems;
}
