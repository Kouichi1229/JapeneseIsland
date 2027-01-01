/**
 * 文化探索三島嶼（地理／神社／工藝）共用常數契約。
 * 對應 specs/PRD_CULTURE_ISLANDS.md §4、§5.6、§4.7。
 *
 * 本檔不得匯入 React、Store 或瀏覽器 API；靜態資料列（47 縣、8 神社、3 工藝）
 * 屬 src/data/culture/，不在此檔重複定義。
 */

import type {
  CraftId,
  CraftRewardSlot,
  GoshuinIllustrationId,
  GoshuinSource,
  GoshuinStampShape,
  JapanRegionId,
  PrefectureId,
} from "./types";

/**
 * 文化進度專用 LocalStorage key。
 * 既有站體慣例為 `jli-*` kebab-case（見 EXISTING_SYSTEM_AUDIT.md §9.3），
 * 因此不採用 PRD §5.6 的 `japanese-island:` 前綴；偏差理由記錄於同一份盤點文件。
 */
export const CULTURE_STORAGE_KEY = "jli-culture-progress";

/** 文化進度持久化格式版本，寫入 CultureProgress.schemaVersion。 */
export const CULTURE_SCHEMA_VERSION = 1;

/** 御朱印日期一律採日本時區，避免跨日不一致（PRD §6.4）。 */
export const CULTURE_TIME_ZONE = "Asia/Tokyo";

/** 令和元年起始日；早於此日期不得標示令和。 */
export const REIWA_START_DATE_ISO = "2019-05-01";

/** 御朱印 SVG 設計版本，寫入 GoshuinRecord.designVersion。 */
export const GOSHUIN_DESIGN_VERSION = 1;

/** 八地方 ID（依 PRD §4.2 順序）。 */
export const JAPAN_REGION_IDS = [
  "hokkaido",
  "tohoku",
  "kanto",
  "chubu",
  "kinki",
  "chugoku",
  "shikoku",
  "kyushu-okinawa",
] as const satisfies readonly JapanRegionId[];

export const JAPAN_REGION_COUNT = JAPAN_REGION_IDS.length;

/** 47 都道府縣 ID（JIS 都道府縣代碼 1–47 順序，與地圖上游 data-code 一致）。 */
export const PREFECTURE_IDS = [
  "hokkaido",
  "aomori",
  "iwate",
  "miyagi",
  "akita",
  "yamagata",
  "fukushima",
  "ibaraki",
  "tochigi",
  "gunma",
  "saitama",
  "chiba",
  "tokyo",
  "kanagawa",
  "niigata",
  "toyama",
  "ishikawa",
  "fukui",
  "yamanashi",
  "nagano",
  "gifu",
  "shizuoka",
  "aichi",
  "mie",
  "shiga",
  "kyoto",
  "osaka",
  "hyogo",
  "nara",
  "wakayama",
  "tottori",
  "shimane",
  "okayama",
  "hiroshima",
  "yamaguchi",
  "tokushima",
  "kagawa",
  "ehime",
  "kochi",
  "fukuoka",
  "saga",
  "nagasaki",
  "kumamoto",
  "oita",
  "miyazaki",
  "kagoshima",
  "okinawa",
] as const satisfies readonly PrefectureId[];

export const PREFECTURE_COUNT = PREFECTURE_IDS.length;

/** 御朱印印章形狀白名單（PRD §4.1、§6.3）。 */
export const GOSHUIN_STAMP_SHAPES = [
  "fox",
  "torii",
  "sakura",
  "wave",
  "crest",
  "shimenawa",
  "circle",
  "square",
] as const satisfies readonly GoshuinStampShape[];

/** 御朱印和紙底圖插畫白名單（PRD §6.3 原創插畫）。 */
export const GOSHUIN_ILLUSTRATIONS = [
  "senbon-inari",
  "futaba-aoi",
  "kaminarimon",
  "sakura-branch",
  "dove-hydrangea",
  "shimenawa-rabbit",
  "rising-sun-cedar",
  "sea-torii",
  "geography-map",
] as const satisfies readonly GoshuinIllustrationId[];

/** 御朱印寫入來源白名單（PRD §5.2、§5.4）。 */
export const GOSHUIN_SOURCES = [
  "culture-island",
  "geography-master",
  "temple-island",
] as const satisfies readonly GoshuinSource[];

/**
 * 地理達人限定御朱印的獨立 ID。
 * 不得與 SHRINES 的八座神社 ID 重複，也不得偽裝成神社御朱印（PRD §5.4 第 8 點）。
 */
export const GEOGRAPHY_MASTER_GOSHUIN_ID = "geography-master-goshuin";

/** 連續答對題數門檻，達標解鎖地理達人御朱印（PRD §7.1）。 */
export const GEOGRAPHY_MASTER_STREAK_TARGET = 3;

/** 三種工藝 ID。 */
export const CRAFT_IDS = [
  "matcha",
  "indigo",
  "wagashi",
] as const satisfies readonly CraftId[];

/** 工藝獎勵 slot 白名單：對齊既有換裝台的三個槽位。 */
export const CRAFT_REWARD_SLOTS = [
  "headwear",
  "outfit",
  "pet",
] as const satisfies readonly CraftRewardSlot[];

/**
 * 都道府縣輪廓向量來源與授權。
 *
 * 來源為 Natural Earth 10m Admin 1 – States, Provinces（**Public Domain**），
 * 經 scripts/generate-prefecture-shapes.mjs 簡化後產生 prefectureShapes.ts。
 * 未採用 geolonia/japanese-prefectures：該專案為 GFDL 且 repository 內無 LICENSE 檔，
 * 授權條件不明確（見 EXISTING_SYSTEM_AUDIT.md §10）。
 */
export const PREFECTURE_SHAPE_SOURCE = {
  dataset: "Natural Earth 10m Admin 1 – States, Provinces",
  datasetUrl: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/",
  repositoryUrl: "https://github.com/nvkelso/natural-earth-vector",
  sourceFile: "geojson/ne_10m_admin_1_states_provinces.geojson",
  licenseId: "Public Domain",
  licenseUrl: "https://www.naturalearthdata.com/about/terms-of-use/",
  generator: "scripts/generate-prefecture-shapes.mjs",
} as const;

/**
 * 每筆 PrefectureShape.sourceAttribution 使用的組版字串。
 * 保留來源與授權標示；此資料為 Public Domain，不得標成 MIT 或 GFDL。
 */
export const PREFECTURE_SHAPE_ATTRIBUTION =
  "Natural Earth 10m Admin 1 – States, Provinces（Public Domain）を簡略化して生成";

/** 微縮地圖必須標示為學習用示意圖，不得宣稱行政界線或座標精準（PRD §7.1）。 */
export const MAP_DISCLAIMER_ZH = "學習用示意地圖";

/** 御朱印畫面必須標示為遊戲原創示意（PRD §6.3、§1.2）。 */
export const GOSHUIN_DISCLAIMER_ZH = "遊戲原創示意，非神社官方授與品";

type Assert<T extends true> = T;

type IsExhaustive<Union extends string, List extends readonly Union[]> =
  Exclude<Union, List[number]> extends never ? true : false;

export type RegionIdListIsExhaustive = Assert<IsExhaustive<JapanRegionId, typeof JAPAN_REGION_IDS>>;
export type PrefectureIdListIsExhaustive = Assert<IsExhaustive<PrefectureId, typeof PREFECTURE_IDS>>;
export type CraftIdListIsExhaustive = Assert<IsExhaustive<CraftId, typeof CRAFT_IDS>>;
export type GoshuinStampShapeListIsExhaustive = Assert<
  IsExhaustive<GoshuinStampShape, typeof GOSHUIN_STAMP_SHAPES>
>;
export type GoshuinIllustrationListIsExhaustive = Assert<
  IsExhaustive<GoshuinIllustrationId, typeof GOSHUIN_ILLUSTRATIONS>
>;
export type CraftRewardSlotListIsExhaustive = Assert<
  IsExhaustive<CraftRewardSlot, typeof CRAFT_REWARD_SLOTS>
>;
export type GoshuinSourceListIsExhaustive = Assert<IsExhaustive<GoshuinSource, typeof GOSHUIN_SOURCES>>;
