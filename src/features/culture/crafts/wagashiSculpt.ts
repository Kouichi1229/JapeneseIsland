/**
 * 練切和菓子小遊戲的純邏輯。
 *
 * 塑形改為「繞中心揉捏」：累計指標繞行角度，麵團隨進度從不規則收斂成正圓。
 * 壓紋改為「三角棒由中心向外劃過」：每道凹痕吸附到五瓣之一，最多 5 道。
 * 金箔由玩家自由落點，最多 3 片。
 *
 * 所有幾何皆為決定性計算，四季主題共用同一份程式，驗證腳本可直接驅動。
 */

export type WagashiSeasonId = "spring" | "summer" | "autumn" | "winter";

export interface WagashiPoint {
  x: number;
  y: number;
}

export interface WagashiStampPattern {
  id: string;
  nameJa: string;
  nameZh: string;
}

export interface WagashiSeason {
  id: WagashiSeasonId;
  nameJa: string;
  nameZh: string;
  motifZh: string;
  petalColor: string;
  accentColor: string;
  vocabulary: { ja: string; reading: string; zh: string };
  /** 200×200 座標系中的參考輪廓節點（作為麵團不規則形狀的靈感來源）。 */
  targetPoints: WagashiPoint[];
  stampPatterns: WagashiStampPattern[];
  /** 建議金箔落點（玩家仍可自由點擊其他位置）。 */
  goldFlakes: WagashiPoint[];
}

export const WAGASHI_GOLD_TARGET = 3;
/** 完成塑形需要繞中心累計的圈數。 */
export const WAGASHI_KNEAD_TURNS = 2.25;
/** 壓紋道數＝花瓣數。 */
export const WAGASHI_PRESS_TARGET = 5;
/** 由中心向外至少要劃過這個比例（0–1）才算一道凹痕。 */
export const WAGASHI_PRESS_MIN_LENGTH = 0.3;
export const WAGASHI_DOUGH_RADIUS = 56;
export const WAGASHI_CENTER: WagashiPoint = { x: 100, y: 100 };
export const WAGASHI_PETAL_BASE_ANGLE = -90;

export const WAGASHI_SEASONS: WagashiSeason[] = [
  {
    id: "spring",
    nameJa: "春・桜",
    nameZh: "春櫻",
    motifZh: "五瓣櫻花練切，粉白漸層配上鹽漬櫻花。",
    petalColor: "#f6c6d4",
    accentColor: "#e58aa8",
    vocabulary: { ja: "桜", reading: "さくら", zh: "櫻花" },
    targetPoints: [
      { x: 100, y: 52 }, { x: 136, y: 82 }, { x: 122, y: 124 },
      { x: 78, y: 124 }, { x: 64, y: 82 },
    ],
    stampPatterns: [
      { id: "sakura", nameJa: "桜紋", nameZh: "櫻花壓紋" },
      { id: "petal", nameJa: "花びら", nameZh: "花瓣壓紋" },
    ],
    goldFlakes: [{ x: 96, y: 78 }, { x: 112, y: 96 }, { x: 86, y: 104 }],
  },
  {
    id: "summer",
    nameJa: "夏・花火",
    nameZh: "夏花火",
    motifZh: "深藍錦玉羹裡綻放金線花火，清涼透亮。",
    petalColor: "#9fd0e8",
    accentColor: "#3f7fae",
    vocabulary: { ja: "花火", reading: "はなび", zh: "煙火" },
    targetPoints: [
      { x: 100, y: 46 }, { x: 148, y: 74 }, { x: 138, y: 130 },
      { x: 100, y: 152 }, { x: 62, y: 130 }, { x: 52, y: 74 },
    ],
    stampPatterns: [
      { id: "hanabi", nameJa: "花火紋", nameZh: "花火壓紋" },
      { id: "wave", nameJa: "波紋", nameZh: "水波壓紋" },
    ],
    goldFlakes: [{ x: 100, y: 96 }, { x: 120, y: 112 }, { x: 80, y: 112 }],
  },
  {
    id: "autumn",
    nameJa: "秋・紅葉",
    nameZh: "秋楓",
    motifZh: "橙紅楓葉練切，撒上金箔像午後斜陽。",
    petalColor: "#f0a86a",
    accentColor: "#b9542f",
    vocabulary: { ja: "紅葉", reading: "もみじ", zh: "紅葉" },
    targetPoints: [
      { x: 100, y: 50 }, { x: 142, y: 82 }, { x: 126, y: 132 },
      { x: 74, y: 132 }, { x: 58, y: 82 },
    ],
    stampPatterns: [
      { id: "momiji", nameJa: "紅葉紋", nameZh: "楓葉壓紋" },
      { id: "leaf", nameJa: "葉脈", nameZh: "葉脈壓紋" },
    ],
    goldFlakes: [{ x: 104, y: 84 }, { x: 90, y: 108 }, { x: 118, y: 112 }],
  },
  {
    id: "winter",
    nameJa: "冬・雪",
    nameZh: "冬雪",
    motifZh: "白練切揉入柚子香，點上雪花與金箔。",
    petalColor: "#f2f6fb",
    accentColor: "#8fb2cd",
    vocabulary: { ja: "雪", reading: "ゆき", zh: "雪" },
    targetPoints: [
      { x: 100, y: 48 }, { x: 140, y: 72 }, { x: 132, y: 120 },
      { x: 100, y: 146 }, { x: 68, y: 120 }, { x: 60, y: 72 },
    ],
    stampPatterns: [
      { id: "yuki", nameJa: "雪紋", nameZh: "雪花壓紋" },
      { id: "yuzu", nameJa: "柚子", nameZh: "柚子壓紋" },
    ],
    goldFlakes: [{ x: 100, y: 74 }, { x: 88, y: 106 }, { x: 114, y: 100 }],
  },
];

export function getWagashiSeason(seasonId: WagashiSeasonId): WagashiSeason {
  const season = WAGASHI_SEASONS.find((entry) => entry.id === seasonId);
  if (!season) throw new RangeError(`Unknown wagashi season: ${seasonId}`);
  return season;
}

export interface WagashiPressStroke {
  /** 0–4 的花瓣槽位。 */
  slot: number;
  /** 該槽位的角度（度）。 */
  angle: number;
  /** 0–1 由中心向外的劃痕長度。 */
  length: number;
}

export interface WagashiState {
  seasonId: WagashiSeasonId;
  /** 累計繞行角度（弧度，含正負號）。 */
  kneadAngle: number;
  /** 累計繞行圈數（取絕對值）。 */
  kneadTurns: number;
  pressStrokes: WagashiPressStroke[];
  goldPlacements: WagashiPoint[];
}

export function createWagashiState(seasonId: WagashiSeasonId): WagashiState {
  getWagashiSeason(seasonId);
  return { seasonId, kneadAngle: 0, kneadTurns: 0, pressStrokes: [], goldPlacements: [] };
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/** 累計揉捏角度；單次位移夾在 ±0.55 弧度，避免指標跳點造成瞬間完成。 */
export function accumulateWagashiKnead(state: WagashiState, deltaRadians: number): WagashiState {
  if (!Number.isFinite(deltaRadians)) return state;
  const delta = Math.max(-0.55, Math.min(0.55, deltaRadians));
  const kneadAngle = state.kneadAngle + delta;
  return {
    ...state,
    kneadAngle: round(kneadAngle, 4),
    kneadTurns: round(Math.abs(kneadAngle) / (Math.PI * 2), 4),
  };
}

export function wagashiKneadProgress(state: WagashiState): number {
  return Math.min(1, state.kneadTurns / WAGASHI_KNEAD_TURNS);
}

export function isWagashiShaped(state: WagashiState): boolean {
  return state.kneadTurns >= WAGASHI_KNEAD_TURNS;
}

export function getWagashiPetalAngles(): number[] {
  const step = 360 / WAGASHI_PRESS_TARGET;
  return Array.from({ length: WAGASHI_PRESS_TARGET }, (_, slot) => WAGASHI_PETAL_BASE_ANGLE + step * slot);
}

/** 找出最接近且尚未使用的花瓣槽位；全滿時回傳 null。 */
export function findWagashiPressSlot(angleDeg: number, usedSlots: number[]): number | null {
  if (!Number.isFinite(angleDeg)) return null;
  const step = 360 / WAGASHI_PRESS_TARGET;
  const base = normalizeDegrees(WAGASHI_PETAL_BASE_ANGLE);
  const index = Math.round(normalizeDegrees(angleDeg - base) / step) % WAGASHI_PRESS_TARGET;
  const isFree = (slot: number) => !usedSlots.includes(slot);
  if (isFree(index)) return index;
  for (let offset = 1; offset < WAGASHI_PRESS_TARGET; offset += 1) {
    const left = (index - offset + WAGASHI_PRESS_TARGET) % WAGASHI_PRESS_TARGET;
    const right = (index + offset) % WAGASHI_PRESS_TARGET;
    if (isFree(left)) return left;
    if (isFree(right)) return right;
  }
  return null;
}

/** 三角棒由中心向外劃出一道凹痕；未塑形、太短或已滿 5 道都會被忽略。 */
export function addWagashiPress(state: WagashiState, angleDeg: number, length: number): WagashiState {
  if (!isWagashiShaped(state)) return state;
  if (state.pressStrokes.length >= WAGASHI_PRESS_TARGET) return state;
  if (!Number.isFinite(length) || length < WAGASHI_PRESS_MIN_LENGTH) return state;
  const slot = findWagashiPressSlot(angleDeg, state.pressStrokes.map((stroke) => stroke.slot));
  if (slot === null) return state;
  const step = 360 / WAGASHI_PRESS_TARGET;
  return {
    ...state,
    pressStrokes: [
      ...state.pressStrokes,
      {
        slot,
        angle: round(WAGASHI_PETAL_BASE_ANGLE + step * slot, 2),
        length: round(Math.min(1, Math.max(WAGASHI_PRESS_MIN_LENGTH, length)), 3),
      },
    ],
  };
}

export function wagashiPressProgress(state: WagashiState): number {
  return Math.min(1, state.pressStrokes.length / WAGASHI_PRESS_TARGET);
}

/** 把金箔夾到菓子表面；超出菓子範圍的落點會被夾回內圈。 */
export function placeWagashiGold(state: WagashiState, point: WagashiPoint): WagashiState {
  if (state.goldPlacements.length >= WAGASHI_GOLD_TARGET) return state;
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return state;
  const maxRadius = WAGASHI_DOUGH_RADIUS - 8;
  const dx = point.x - WAGASHI_CENTER.x;
  const dy = point.y - WAGASHI_CENTER.y;
  const distance = Math.hypot(dx, dy);
  const scale = distance > maxRadius ? maxRadius / distance : 1;
  return {
    ...state,
    goldPlacements: [
      ...state.goldPlacements,
      { x: round(WAGASHI_CENTER.x + dx * scale, 2), y: round(WAGASHI_CENTER.y + dy * scale, 2) },
    ],
  };
}

/** 鍵盤／備援操作：依序落在季節建議位置。 */
export function addWagashiGold(state: WagashiState): WagashiState {
  if (state.goldPlacements.length >= WAGASHI_GOLD_TARGET) return state;
  const season = getWagashiSeason(state.seasonId);
  const fallback = season.goldFlakes[state.goldPlacements.length] ?? WAGASHI_CENTER;
  return placeWagashiGold(state, fallback);
}

export function isWagashiComplete(state: WagashiState): boolean {
  return isWagashiShaped(state)
    && state.pressStrokes.length >= WAGASHI_PRESS_TARGET
    && state.goldPlacements.length >= WAGASHI_GOLD_TARGET;
}

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function smoothClosedPath(points: WagashiPoint[]): string {
  const total = points.length;
  const mid = (a: WagashiPoint, b: WagashiPoint): WagashiPoint => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = mid(points[total - 1], points[0]);
  let d = `M ${round(start.x)} ${round(start.y)}`;
  for (let index = 0; index < total; index += 1) {
    const current = points[index];
    const nextMid = mid(current, points[(index + 1) % total]);
    d += ` Q ${round(current.x)} ${round(current.y)} ${round(nextMid.x)} ${round(nextMid.y)}`;
  }
  return `${d} Z`;
}

/**
 * 依揉捏進度產生麵團輪廓：progress 0 為不規則麵團，1 為正圓。
 * 形狀由季節 ID 決定，四季各自不同但完全決定性。
 */
export function buildWagashiDoughPath(seasonId: WagashiSeasonId, progress: number): string {
  getWagashiSeason(seasonId);
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const seed = hashSeed(seasonId);
  const lobes = 3 + (seed % 3);
  const phase = ((seed >>> 3) % 360) * (Math.PI / 180);
  const steps = 24;
  const points: WagashiPoint[] = [];
  for (let index = 0; index < steps; index += 1) {
    const angle = (index / steps) * Math.PI * 2;
    const irregular = Math.sin(angle * lobes + phase) * 0.16
      + Math.sin(angle * (lobes + 2) + phase * 1.7) * 0.07;
    const radius = WAGASHI_DOUGH_RADIUS * (1 + irregular * (1 - clamped));
    points.push({
      x: WAGASHI_CENTER.x + Math.cos(angle) * radius,
      y: WAGASHI_CENTER.y + Math.sin(angle) * radius,
    });
  }
  return smoothClosedPath(points);
}
