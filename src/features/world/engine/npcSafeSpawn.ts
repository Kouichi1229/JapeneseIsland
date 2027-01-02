/**
 * 動畫角色彩蛋 NPC 的「動態安全生成點」演算法（純計算）。
 *
 * 彩蛋 NPC 不再寫死座標：每次登島都拿當下的島嶼地形重新採樣，
 * 只有同時通過四重過濾的座標才允許生成。
 *
 * ① 在島嶼陸地安全半徑內：距海岸邊緣至少 `coastInset`（預設 1.5）內縮，不會站在懸崖外或海裡。
 * ② 零碰撞重疊（防活埋）：以「NPC 半徑 1.2 + 安全緩衝」檢查，不與任何建築、山體、岩石、
 *    樹木、圍欄、池塘、道具的碰撞圓重疊。
 * ③ 地面高度即時貼齊：`y` 一律取自 `heightAt(x, z)`（斜坡、廣場、橋面共用同一條走面），
 *    雙腳精準踩在地面上，不浮空也不半身陷地。
 * ④ 玩家可達性與防重疊：候選點必須落在從入口廣場 flood fill 得到的可走區域
 *    （一步高低差超過 `stepLimit` 的高台邊緣不算可達），並與玩家出生點、固定功能 NPC
 *    保持 `reservedGap`（預設 2.5）以上的間距。
 *
 * 隨機採樣（預設最多 50 次）若在極端地形未命中，退回「離入口廣場最近且無碰撞的可走點」，
 * 保證 100% 生得出來且絕不被埋沒。
 *
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

export interface SpawnCircle {
  x: number;
  z: number;
  radius: number;
}

export interface SpawnCandidate {
  x: number;
  z: number;
}

export interface SpawnBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * 立體排除區：整塊「禁止生成」的長方體。
 *
 * 彩蛋 NPC 一律站在地面，因此只要把「雪壁狹縫」與「車輛包圍盒（含車頂上方）」
 * 連同高度範圍一起列進來，就算某個高度函式回傳車頂或雪簷的高度，
 * 也不會有任何角色被生在車頂、雪簷或狹縫裡。
 */
export interface SpawnExclusion {
  /** 白話識別碼（測試訊息用）。 */
  label: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** 垂直範圍：`−Infinity`～`+Infinity` 代表整根柱子都禁止生成。 */
  minY: number;
  maxY: number;
}

/** 座標（含腳底高度）是否落在任何一塊排除區內。 */
export function insideSpawnExclusion(
  exclusions: readonly SpawnExclusion[] | undefined,
  x: number,
  z: number,
  y: number,
): boolean {
  if (!exclusions || exclusions.length === 0) return false;
  for (const zone of exclusions) {
    if (x < zone.minX || x > zone.maxX) continue;
    if (z < zone.minZ || z > zone.maxZ) continue;
    if (y < zone.minY || y > zone.maxY) continue;
    return true;
  }
  return false;
}

export interface SafeSpawnPoint {
  x: number;
  z: number;
  /** 該座標當下的實際地表高度（腳底高度）。 */
  y: number;
}

/** 海岸邊緣安全內縮距離（場景單位）。 */
export const SAFE_SPAWN_COAST_INSET = 1.5;
/** NPC 半徑含安全緩衝：小於 1.2 就擋不住活埋。 */
export const SAFE_SPAWN_NPC_RADIUS = 1.2;
/** 與玩家出生點、固定功能 NPC 的最小間距。 */
export const SAFE_SPAWN_RESERVED_GAP = 2.5;
/** 隨機採樣上限次數。 */
export const SAFE_SPAWN_ATTEMPTS = 50;
/** 玩家碰撞半徑（與 `islandLayout.ACTOR_RADIUS` 同值）。 */
export const SAFE_SPAWN_PLAYER_RADIUS = 0.28;
/** 一步允許的最大高低差：超過視為高台邊緣，不可達。 */
export const SAFE_SPAWN_STEP_LIMIT = 0.32;
/** 可達性 flood fill 的格點邊長。 */
export const SAFE_SPAWN_CELL_SIZE = 0.35;
/** 兩個彩蛋 NPC 之間的最小間距。 */
export const SAFE_SPAWN_MIN_GAP = 1.6;

export interface WalkableFieldOptions {
  /** 島嶼陸地半徑（圓形島嶼用；有 `bounds` 時只當取樣邊界）。 */
  landRadius: number;
  obstacles: readonly SpawnCircle[];
  heightAt: (x: number, z: number) => number;
  /** 入口廣場中心：flood fill 的起點，也是 Fallback 的基準。 */
  entrance: SpawnCandidate;
  /** 非圓形場地（例如運河長島）改用它判斷「這一步算不算陸地」。 */
  landTest?: (x: number, z: number) => boolean;
  /** 可走區域的外框；缺省為 `±(landRadius - coastInset)` 的方形。 */
  bounds?: SpawnBounds;
  /** 追加的立體禁止生成區（雪壁狹縫、車輛包圍盒含車頂上方等）。 */
  exclusions?: readonly SpawnExclusion[];
  coastInset?: number;
  playerRadius?: number;
  stepLimit?: number;
  cellSize?: number;
}

export interface WalkableField {
  /** 該座標是否走得到（含陸地內縮、障礙物與高台邊緣判定）。 */
  isWalkable: (x: number, z: number) => boolean;
  /** 可走區域的半徑（＝`landRadius - coastInset`）。 */
  walkRadius: number;
  /** 取樣外框（`findSafeSpawnPoints` 的隨機取樣範圍）。 */
  bounds: SpawnBounds;
}

export function circleOverlaps(circles: readonly SpawnCircle[], x: number, z: number, radius: number): boolean {
  for (const circle of circles) {
    if (Math.hypot(circle.x - x, circle.z - z) < circle.radius + radius) return true;
  }
  return false;
}

/**
 * 從入口廣場對「玩家實際能走的區域」做 flood fill：
 * 陸地外、障礙物內、以及一步高低差超過 `stepLimit` 的高台邊緣全部視為不可達。
 */
export function buildWalkableField({
  landRadius,
  obstacles,
  heightAt,
  entrance,
  landTest,
  bounds,
  exclusions,
  coastInset = SAFE_SPAWN_COAST_INSET,
  playerRadius = SAFE_SPAWN_PLAYER_RADIUS,
  stepLimit = SAFE_SPAWN_STEP_LIMIT,
  cellSize = SAFE_SPAWN_CELL_SIZE,
}: WalkableFieldOptions): WalkableField {
  const walkRadius = Math.max(0, landRadius - coastInset);
  const frame: SpawnBounds = bounds ?? {
    minX: -walkRadius,
    maxX: walkRadius,
    minZ: -walkRadius,
    maxZ: walkRadius,
  };
  const isLand = landTest ?? ((x: number, z: number) => Math.hypot(x, z) <= walkRadius);
  const cols = Math.max(1, Math.ceil((frame.maxX - frame.minX) / cellSize) + 1);
  const rows = Math.max(1, Math.ceil((frame.maxZ - frame.minZ) / cellSize) + 1);
  const blocked = new Uint8Array(cols * rows);
  const reachable = new Uint8Array(cols * rows);
  const heights = new Float32Array(cols * rows);
  const cellX = (ix: number) => frame.minX + ix * cellSize;
  const cellZ = (iz: number) => frame.minZ + iz * cellSize;
  const toCol = (x: number) => Math.min(cols - 1, Math.max(0, Math.round((x - frame.minX) / cellSize)));
  const toRow = (z: number) => Math.min(rows - 1, Math.max(0, Math.round((z - frame.minZ) / cellSize)));

  for (let ix = 0; ix < cols; ix += 1) {
    for (let iz = 0; iz < rows; iz += 1) {
      const x = cellX(ix);
      const z = cellZ(iz);
      const index = ix * rows + iz;
      heights[index] = heightAt(x, z);
      const insideObstacle = circleOverlaps(obstacles, x, z, playerRadius);
      const insideForbidden = insideSpawnExclusion(exclusions, x, z, heights[index]);
      blocked[index] = !isLand(x, z) || insideObstacle || insideForbidden ? 1 : 0;
    }
  }

  const startIndex = toCol(entrance.x) * rows + toRow(entrance.z);
  // 入口廣場若剛好被判定卡住（島嶼資料有誤），改從最近的空地起算，不會整片不可達。
  const seed = blocked[startIndex] ? nearestOpenCell(blocked, cols, rows, cellX, cellZ, entrance, isLand) : startIndex;
  const queue: number[] = [];
  if (seed >= 0) {
    reachable[seed] = 1;
    queue.push(seed);
  }
  while (queue.length) {
    const current = queue.pop() as number;
    const ix = Math.floor(current / rows);
    const iz = current % rows;
    const neighbours: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dz] of neighbours) {
      const nx = ix + dx;
      const nz = iz + dz;
      if (nx < 0 || nz < 0 || nx >= cols || nz >= rows) continue;
      const next = nx * rows + nz;
      if (reachable[next] || blocked[next]) continue;
      if (Math.abs(heights[next] - heights[current]) > stepLimit) continue;
      reachable[next] = 1;
      queue.push(next);
    }
  }

  const isWalkable = (x: number, z: number) => {
    if (x < frame.minX || x > frame.maxX || z < frame.minZ || z > frame.maxZ) return false;
    const index = toCol(x) * rows + toRow(z);
    return reachable[index] === 1 && blocked[index] === 0;
  };
  return { isWalkable, walkRadius, bounds: frame };
}

function nearestOpenCell(
  blocked: Uint8Array,
  cols: number,
  rows: number,
  cellX: (ix: number) => number,
  cellZ: (iz: number) => number,
  entrance: SpawnCandidate,
  isLand: (x: number, z: number) => boolean,
): number {
  let best = -1;
  let bestGap = Infinity;
  for (let ix = 0; ix < cols; ix += 1) {
    for (let iz = 0; iz < rows; iz += 1) {
      const index = ix * rows + iz;
      if (blocked[index]) continue;
      const x = cellX(ix);
      const z = cellZ(iz);
      if (!isLand(x, z)) continue;
      const gap = Math.hypot(x - entrance.x, z - entrance.z);
      if (gap < bestGap) {
        bestGap = gap;
        best = index;
      }
    }
  }
  return best;
}

export interface SafeSpawnOptions extends WalkableFieldOptions {
  /** 需要幾個安全生成點。 */
  count: number;
  /** 玩家出生點與固定功能 NPC 等不可靠近的位置。 */
  reserved?: readonly SpawnCircle[];
  /** 優先嘗試的候選點（例如景點旁），仍必須通過四重過濾。 */
  preferred?: readonly SpawnCandidate[];
  random?: () => number;
  attempts?: number;
  npcRadius?: number;
  reservedGap?: number;
  /** 兩個生成點之間的最小間距。 */
  minGap?: number;
}

export interface SafeSpawnResult {
  points: SafeSpawnPoint[];
  /** 是否動用了 Fallback（極端地形隨機採樣未命中）。 */
  fallback: boolean;
}

export interface SafeSpawnChecker {
  /** 單一座標是否通過全部四重過濾（不含與其他生成點的間距）。 */
  isSafe: (x: number, z: number) => boolean;
  walkable: WalkableField;
}

/** 建立四重過濾檢查器：① 陸地內縮 ② 零碰撞 ③ 貼齊高度 ④ 可達且遠離保留點。 */
export function createSafeSpawnChecker(options: SafeSpawnOptions): SafeSpawnChecker {
  const {
    obstacles,
    reserved = [],
    npcRadius = SAFE_SPAWN_NPC_RADIUS,
    reservedGap = SAFE_SPAWN_RESERVED_GAP,
  } = options;
  const walkable = buildWalkableField(options);
  const isSafe = (x: number, z: number) => {
    if (insideSpawnExclusion(options.exclusions, x, z, options.heightAt(x, z))) return false;
    if (circleOverlaps(obstacles, x, z, npcRadius)) return false;
    if (circleOverlaps(reserved, x, z, reservedGap)) return false;
    return walkable.isWalkable(x, z);
  };
  return { isSafe, walkable };
}

/**
 * 求出 `count` 個安全生成點。
 * 先試優先點與隨機採樣，全部落空才退回「離入口廣場最近的可走點」。
 */
export function findSafeSpawnPoints(options: SafeSpawnOptions): SafeSpawnResult {
  const {
    count,
    heightAt,
    entrance,
    preferred = [],
    random = Math.random,
    attempts = SAFE_SPAWN_ATTEMPTS,
    minGap = SAFE_SPAWN_MIN_GAP,
  } = options;
  const { isSafe, walkable } = createSafeSpawnChecker(options);
  const { bounds } = walkable;
  const points: SafeSpawnPoint[] = [];
  const accept = (x: number, z: number) => {
    if (points.length >= count) return;
    if (!isSafe(x, z)) return;
    if (points.some((point) => Math.hypot(point.x - x, point.z - z) < minGap)) return;
    points.push({ x, z, y: heightAt(x, z) });
  };

  for (const candidate of preferred) accept(candidate.x, candidate.z);

  for (let attempt = 0; attempt < attempts && points.length < count; attempt += 1) {
    accept(
      bounds.minX + random() * (bounds.maxX - bounds.minX),
      bounds.minZ + random() * (bounds.maxZ - bounds.minZ),
    );
  }

  let fallback = false;
  if (points.length < count) {
    fallback = true;
    const step = 0.4;
    const reach = walkable.walkRadius * 2 + step;
    for (let radius = step; radius <= reach && points.length < count; radius += step) {
      const ringSteps = Math.max(12, Math.round((Math.PI * 2 * radius) / step));
      for (let index = 0; index < ringSteps && points.length < count; index += 1) {
        const angle = (index / ringSteps) * Math.PI * 2;
        accept(entrance.x + Math.cos(angle) * radius, entrance.z + Math.sin(angle) * radius);
      }
    }
  }

  return { points, fallback };
}
