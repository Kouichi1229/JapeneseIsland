/**
 * 練切和菓子小遊戲的純邏輯。
 *
 * 四季主題各自有固定的虛線塑形軌跡、壓紋圖樣與金箔位置；
 * 軌跡可用滑鼠沿線拖曳，也可直接點選節點（手機替代操作）。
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
  /** 200×200 座標系中的虛線塑形軌跡節點（依序連成花瓣輪廓）。 */
  targetPoints: WagashiPoint[];
  stampPatterns: WagashiStampPattern[];
  goldFlakes: WagashiPoint[];
}

export const WAGASHI_GOLD_TARGET = 3;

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

export interface WagashiState {
  seasonId: WagashiSeasonId;
  /** 已塑形的軌跡節點索引（依操作順序記錄，重複點擊不重複計算）。 */
  traced: number[];
  pressedPatternId: string | null;
  goldCount: number;
}

export function createWagashiState(seasonId: WagashiSeasonId): WagashiState {
  getWagashiSeason(seasonId);
  return { seasonId, traced: [], pressedPatternId: null, goldCount: 0 };
}

export function traceWagashiPoint(state: WagashiState, index: number): WagashiState {
  const season = getWagashiSeason(state.seasonId);
  if (!Number.isInteger(index) || index < 0 || index >= season.targetPoints.length) return state;
  if (state.traced.includes(index)) return state;
  return { ...state, traced: [...state.traced, index] };
}

/** 滑鼠拖曳：回傳最近的未塑形節點索引（超出容許距離回 null）。 */
export function findWagashiPointNear(
  state: WagashiState,
  point: WagashiPoint,
  radius = 16,
): number | null {
  const season = getWagashiSeason(state.seasonId);
  let bestIndex: number | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < season.targetPoints.length; index += 1) {
    if (state.traced.includes(index)) continue;
    const target = season.targetPoints[index];
    const distance = Math.hypot(target.x - point.x, target.y - point.y);
    if (distance <= radius && distance < bestDistance) {
      bestIndex = index;
      bestDistance = distance;
    }
  }
  return bestIndex;
}

export function pressWagashiPattern(state: WagashiState, patternId: string): WagashiState {
  const season = getWagashiSeason(state.seasonId);
  if (!season.stampPatterns.some((pattern) => pattern.id === patternId)) return state;
  return { ...state, pressedPatternId: patternId };
}

export function addWagashiGold(state: WagashiState): WagashiState {
  if (state.goldCount >= WAGASHI_GOLD_TARGET) return state;
  return { ...state, goldCount: state.goldCount + 1 };
}

export function isWagashiShaped(state: WagashiState): boolean {
  return state.traced.length === getWagashiSeason(state.seasonId).targetPoints.length;
}

export function isWagashiComplete(state: WagashiState): boolean {
  return isWagashiShaped(state)
    && Boolean(state.pressedPatternId)
    && state.goldCount >= WAGASHI_GOLD_TARGET;
}

/** 塑形進度 0–1，供 UI 顯示。 */
export function wagashiShapeProgress(state: WagashiState): number {
  const total = getWagashiSeason(state.seasonId).targetPoints.length;
  return Math.min(1, state.traced.length / total);
}
