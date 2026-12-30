/**
 * 木道沿線植物清冊與木道參數（純資料層）。
 *
 * 每一株長在木道附近的植物都登記在這裡，3D 場景只負責把清冊畫出來，
 * 淨空掃描（`features/okinawa/engine/okinawaBoardwalkClearance`）與測試也讀同一份清冊；
 * 植物不得寫死在元件裡，否則掃描看不到、板面上就會再長出花叢。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

export type OkinawaPlantKind = 'palm' | 'hibiscus' | 'pandanus' | 'grass' | 'flower';

/** 各類植物的地面佔地半徑（公尺）：含樹冠與灌木實際壓到地面的範圍。 */
export const OKINAWA_PLANT_FOOTPRINT: Record<OkinawaPlantKind, number> = {
  palm: 0.55,
  hibiscus: 0.45,
  pandanus: 0.5,
  grass: 0.3,
  flower: 0.3,
};

/** 竹富島・星砂海灘的麻繩木道：沿沙灘徑向鋪設（沙灘極座標）。 */
export const TAKETOMI_BEACH_BOARDWALK = {
  angleOffset: 0,
  legacyRadius: 8.5,
  length: 2.7,
  width: 1.15,
} as const;

/** 星砂沙洲上的麻繩木道：沙洲本地座標（原點為沙洲中心）。 */
export const TAKETOMI_ISLET_BOARDWALK = {
  x: 0,
  z: -3.2,
  rotation: Math.PI,
  length: 3.4,
  width: 1.2,
} as const;

export interface BeachPlantSpec {
  id: string;
  kind: OkinawaPlantKind;
  /** 沙灘方位偏移（弧度）。 */
  angleOffset: number;
  /** 舊版砂圈半徑（6.6～10.4m），換算方式見 `beachLegacyRadius`。 */
  legacyRadius: number;
  scale: number;
  rotation?: number;
}

/**
 * 星砂海灘沿線的植物（棕櫚、紅花灌木、露兜樹）。
 *
 * 原本沿沙灘弧線擺了 3 叢紅花灌木、2 棵棕櫚與 2 棵露兜樹，但海岸木棧道
 * （瀬長島海岸木棧道）正好從沙灘這一側穿過：3 叢灌木與 2 棵棕櫚壓在板面或
 * 兩側 0.5m 緩衝帶上，另一棵露兜樹也擦到緩衝帶。依站長指示「相交直接刪除、
 * 不微調位置」，這 6 株已全部刪除，只留下不在緩衝帶內的 `beach-pandanus-2`。
 */
export const TAKETOMI_BEACH_PLANTS: readonly BeachPlantSpec[] = [
  { id: 'beach-pandanus-2', kind: 'pandanus', angleOffset: 0.25, legacyRadius: 7.1, scale: 0.8, rotation: -0.4 },
];

export interface IsletPlantSpec {
  id: string;
  kind: OkinawaPlantKind;
  /** 沙洲本地座標（原點為沙洲中心）。 */
  x: number;
  z: number;
  scale: number;
  rotation?: number;
}

/** 星砂沙洲上的植物（本地座標）。 */
export const TAKETOMI_ISLET_PLANTS: readonly IsletPlantSpec[] = [
  { id: 'islet-pandanus', kind: 'pandanus', x: 2.4, z: 1.6, scale: 0.85, rotation: 0.7 },
];
