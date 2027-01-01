/**
 * 文化探索三島嶼（地理／神社／工藝）跨模組型別契約。
 * 對應 specs/PRD_CULTURE_ISLANDS.md §4.1、§4.6、§5.2、§5.4。
 *
 * 本檔只包含型別，不含執行期程式碼，不得匯入 React、Store 或瀏覽器 API。
 *
 * 邊界：本檔只服務文化三島。全站共用型別（Island、CharacterAppearance、
 * JLPTLevel 等）留在 `src/types/`，測驗題庫型別在 `src/features/quiz/types.ts`；
 * 文化模組需要的共用型別一律單向從 `src/types/` 匯入，不反向定義。
 *
 * 御朱印的資料歸屬：持久化欄位是 `UserProgress.culturalGoshuin`
 * （`src/types/index.ts`），`CultureProgress.collectedGoshuin` 是文化模組的
 * 記憶體內檢視。兩者共用同一個 `GoshuinRecord` 結構，不可各自演化。
 */

export type JapanRegionId =
  | "hokkaido"
  | "tohoku"
  | "kanto"
  | "chubu"
  | "kinki"
  | "chugoku"
  | "shikoku"
  | "kyushu-okinawa";

export type PrefectureId =
  | "hokkaido"
  | "aomori"
  | "iwate"
  | "miyagi"
  | "akita"
  | "yamagata"
  | "fukushima"
  | "ibaraki"
  | "tochigi"
  | "gunma"
  | "saitama"
  | "chiba"
  | "tokyo"
  | "kanagawa"
  | "niigata"
  | "toyama"
  | "ishikawa"
  | "fukui"
  | "yamanashi"
  | "nagano"
  | "gifu"
  | "shizuoka"
  | "aichi"
  | "mie"
  | "shiga"
  | "kyoto"
  | "osaka"
  | "hyogo"
  | "nara"
  | "wakayama"
  | "tottori"
  | "shimane"
  | "okayama"
  | "hiroshima"
  | "yamaguchi"
  | "tokushima"
  | "kagawa"
  | "ehime"
  | "kochi"
  | "fukuoka"
  | "saga"
  | "nagasaki"
  | "kumamoto"
  | "oita"
  | "miyazaki"
  | "kagoshima"
  | "okinawa";

export interface Region {
  id: JapanRegionId;
  nameJa: string;
  nameZh: string;
  prefectureIds: PrefectureId[];
}

export interface Coordinates3D {
  /** 微縮地圖相對座標，不是經緯度。 */
  x: number;
  y: number;
  z: number;
}

export interface LocalizedName {
  nameJa: string;
  reading: string;
  nameZh: string;
}

/** 縣市代表祭典／活動；reading 為平假名讀音，供朗讀與假名標註使用。 */
export interface PrefectureFestival extends LocalizedName {
  descriptionZh: string;
}

export interface PrefectureCultureItem {
  id: PrefectureId;
  nameJa: string;
  reading: string;
  nameZh: string;
  regionId: JapanRegionId;
  coordinates3D: Coordinates3D;
  /** 道廳／縣廳所在地（日文），例如「青森市」「札幌市」。 */
  capitalJa: string;
  /** 道廳／縣廳所在地（繁中）。 */
  capitalZh: string;
  /** 面積（約略平方公里）。 */
  areaKm2: number;
  /** 大約人口，例如「約 120 萬人」。 */
  populationApprox: string;
  /** 當地代表祭典／活動（1～3 項）。 */
  festivals: PrefectureFestival[];
  hasSpecialtyShop: boolean;
  /**
   * 主題學習島 registry（src/data/islands.ts）的 key 是「島嶼 ID」而非縣市 ID，
   * 因此本欄位填島嶼 ID（例：`kana-island`），不可填 `kyoto` 這類縣市 ID。
   * 單一縣市對應多座島嶼的完整清單見 PREFECTURE_SHOP_ISLAND_IDS（例：北海道）。
   */
  specialtyShopId?: string;
  specialtyFood?: LocalizedName & { descriptionZh: string };
  famousSpots: Array<LocalizedName & { quizHintJa: string; descriptionZh: string }>;
  /** 輪廓聯想提示（例如：北海道像「エイ（魟魚）」、千葉像「チーバくん」），無明確聯想可省略。 */
  silhouetteHintJa?: string;
  silhouetteHintZh?: string;
  /** 相鄰都道府縣 ID 清單（無陸地相鄰如北海道、沖繩則為空陣列 []），供「鄰縣方位推理題」自動出題使用。 */
  neighbors?: PrefectureId[];
  /** 簡短地理方位線索（繁中），供地圖點擊測驗「方位與線索」題型使用。 */
  locationHintZh?: string;
  /** 簡短地理方位線索（日文），與 locationHintZh 對應。 */
  locationHintJa?: string;
  tags: string[];
}

export interface PrefectureShape {
  prefectureId: PrefectureId;
  /** 該縣市獨立的 SVG viewBox ("minX minY width height")，確保小面積縣市可自動置中放大。 */
  viewBox: string;
  /** 單一或多重 SVG <path d="..."> 字串（含離島如沖繩、長崎、鹿兒島等）。 */
  svgPaths: string[];
  sourceAttribution: string;
}

export type GoshuinStampShape =
  | "fox"
  | "torii"
  | "sakura"
  | "wave"
  | "crest"
  | "shimenawa"
  | "circle"
  | "square";

/** 御朱印底圖的水彩／刺繡插畫主題，依神社配置不同圖案。 */
export type GoshuinIllustrationId =
  | "senbon-inari"
  | "futaba-aoi"
  | "kaminarimon"
  | "sakura-branch"
  | "dove-hydrangea"
  | "shimenawa-rabbit"
  | "rising-sun-cedar"
  | "sea-torii"
  | "geography-map";

export interface GoshuinSvgStyle {
  stampShape: GoshuinStampShape;
  primaryColor: `#${string}`;
  secondaryColor: `#${string}`;
  calligraphyText: string;
  sealText: string;
  motif: string;
  /** 和紙底圖的專屬插畫；未指定時依 stampShape 選預設圖案。 */
  illustration?: GoshuinIllustrationId;
}

/** 參道地面材質主題（對應 3D 場景的碎石、青苔石板、木棧道、海面等）。 */
export type ShrineGroundThemeId =
  | "vermilion-gravel"
  | "moss-stone"
  | "edo-paving"
  | "sakura-petal"
  | "white-gravel"
  | "pine-sand"
  | "tamagaki-white"
  | "sea-boardwalk";

/** 各神社的標誌性 3D 造景模組。 */
export type ShrineLandmarkId =
  | "senbon-torii"
  | "fox-statues"
  | "omokaru-stone"
  | "tadasu-forest"
  | "mitarashi-stream"
  | "maiden-hall"
  | "water-fortune-table"
  | "kaminarimon-lantern"
  | "nakamise-stalls"
  | "jokoro-incense"
  | "omikuji-stall"
  | "kawazu-sakura"
  | "petal-drift"
  | "copper-irimoya"
  | "enmusubi-rail"
  | "shiraishi-path"
  | "odan-dan-stairs"
  | "two-story-roumon"
  | "bushi-ema-rack"
  | "great-shimenawa"
  | "chigi-roof"
  | "inaba-rabbit"
  | "shinmei-hall"
  | "white-maku"
  | "tamagaki-gravel"
  | "ancient-cedar"
  | "sea-surface"
  | "overwater-corridor"
  | "hirabutai-stage"
  | "offshore-torii";

/** 專屬彩蛋的互動型別，決定 ShrineSpecialEgg 要渲染哪一個小遊戲。 */
export type ShrineEggKind =
  | "lift-stone"
  | "water-fortune"
  | "shake-omikuji"
  | "tie-ribbon"
  | "climb-view"
  | "four-clap"
  | "gravel-listen"
  | "photo-spot";

/** 參道上的專屬文化彩蛋：觸發座標、互動型別與日語文化小知識。 */
export interface ShrineSpecialEgg {
  id: string;
  kind: ShrineEggKind;
  nameJa: string;
  nameZh: string;
  actionLabelZh: string;
  /** 3D 參道場景中的彩蛋觸發點（相對場景原點，x 為左右、z 為前後）。 */
  anchor: { x: number; z: number };
  /** 日語文化小知識，於彩蛋完成後顯示。 */
  triviaJa: string;
  triviaZh: string;
}

/** 神社場景主題：地面材質、地標組合、配色與專屬彩蛋。 */
export interface ShrineSceneTheme {
  groundTheme: ShrineGroundThemeId;
  landmarks: ShrineLandmarkId[];
  accentColor: `#${string}`;
  skyTint: `#${string}`;
  specialEgg: ShrineSpecialEgg;
}

export interface ShrineCultureItem {
  id: string;
  prefectureId: PrefectureId;
  nameJa: string;
  reading: string;
  nameZh: string;
  locationJa: string;
  locationZh: string;
  blessings: string[];
  triviaZh: string;
  etiquetteNoteZh: string;
  goshuinStyle: GoshuinSvgStyle;
  isOriginalIllustration: true;
  scene: ShrineSceneTheme;
}

export type CraftId = "matcha" | "indigo" | "wagashi";

/**
 * 工藝獎勵槽位，對齊既有 360° 換裝台的三個槽位（見 EXISTING_SYSTEM_AUDIT.md §6）。
 * 既有換裝台沒有 neck / handheld，因此不採用 PRD 初稿的 head / neck / handheld。
 */
export type CraftRewardSlot = "headwear" | "outfit" | "pet";

export interface CraftReward {
  id: string;
  slot: CraftRewardSlot;
  nameJa: string;
  nameZh: string;
  avatarItemId: string;
}

export interface CraftDefinition {
  id: CraftId;
  nameJa: string;
  nameZh: string;
  workshopNameZh: string;
  vocabulary: Array<{ ja: string; reading: string; zh: string }>;
  steps: string[];
  reward: CraftReward;
}

/**
 * 御朱印寫入來源；地理達人御朱印不得偽裝成八座神社之一（PRD §5.4 第 8 點），
 * 古剎御朱印（施工單 3/3）也走獨立來源，同樣寫進既有的護照收藏陣列。
 */
export type GoshuinSource = "culture-island" | "geography-master" | "temple-island";

export interface GoshuinRecord {
  shrineId: string;
  collectedAtISO: string;
  eraLabel: string;
  designVersion: 1;
}

/** 繪馬圖案：鳥居、狐狸、櫻花、達摩。 */
export type EmaMotif = "torii" | "fox" | "sakura" | "daruma";

/** 玩家掛在繪馬架上的願望（寫入既有 `jli-progress`）。 */
export interface EmaWish {
  id: string;
  motif: EmaMotif;
  /** 玩家輸入的日語或中文願望，1–80 字。 */
  text: string;
  createdAtISO: string;
}

/** 日本神籤運勢等級；由大吉到凶共六種。 */
export type OmikujiFortuneId = "daikichi" | "chukichi" | "shokichi" | "kichi" | "suekichi" | "kyo";

/** 玩家綁在神社綁籤架上的白色紙籤（寫入既有 `jli-progress`）。 */
export interface OmikujiTie {
  id: string;
  fortune: OmikujiFortuneId;
  createdAtISO: string;
}

/** 御守錦袋的圖紋主題，對應原創 SVG 插畫。 */
export type OmamoriMotif = "study" | "matchmaking" | "traffic" | "exam" | "fortune";

/** 社務所御守資料；皆為遊戲原創示意，不是真實授與品。 */
export interface OmamoriItem {
  id: string;
  nameJa: string;
  reading: string;
  nameZh: string;
  blessingZh: string;
  price: number;
  descriptionZh: string;
  motif: OmamoriMotif;
  primaryColor: `#${string}`;
  secondaryColor: `#${string}`;
  accentColor: `#${string}`;
}

export interface CultureProgress {
  schemaVersion: 1;
  exploredPrefectureIds: PrefectureId[];
  visitedShrineIds: string[];
  /** 已完成參道專屬彩蛋的神社 ID（每座神社一個彩蛋）。 */
  completedShrineEggIds: string[];
  collectedGoshuin: GoshuinRecord[];
  completedCraftIds: CraftId[];
  unlockedRewardIds: string[];
  geographyQuizBestStreak: number;
  silhouetteQuizBestStreak: number;
  geographyMasterGoshuinUnlocked: boolean;
}

export interface GeographyQuestion {
  id: string;
  promptJa: string;
  promptZh: string;
  choices: PrefectureId[];
  answer: PrefectureId;
  explanationZh: string;
}

/** 御朱印寫入參數（由 UI 產生日期與 SVG 後交給 PassportAdapter）。 */
export interface GoshuinInput {
  id: string;
  title: string;
  collectedAtISO: string;
  /** UI 產生的 SVG 標記；不持久化（御朱印由 goshuinStyle 決定性重繪），僅在提供時檢查非空。 */
  imageSvg?: string;
  source: GoshuinSource;
}

/** 成功可附帶 idempotent 原因（already-collected / already-unlocked）。 */
export type AdapterResult = { ok: true; reason?: string } | { ok: false; reason: string };

/** 御朱印護照介面；實作包裝既有 `jli-progress`（`useProgress`），不建立第二套收藏。 */
export interface PassportAdapter {
  hasGoshuin(id: string): boolean;
  addGoshuin(input: GoshuinInput): Promise<AdapterResult>;
  getGoshuinRecords(): GoshuinRecord[];
}

/** 換裝台介面；實作包裝既有 `useProgress` 的 `unlockedCosmetics` 與免費解鎖方法。 */
export interface AvatarWardrobeAdapter {
  isUnlocked(itemId: string): boolean;
  hasItem(itemId: string): boolean;
  unlockItem(itemId: string): Promise<AdapterResult>;
  getUnlockedItemIds(): string[];
}

/** 文化進度寫入動作（PRD §5.3）。 */
export interface CultureProgressActions {
  markPrefectureExplored(id: PrefectureId): void;
  markShrineVisited(id: string): void;
  markShrineEggCompleted(id: string): void;
  collectGoshuin(shrineId: string): Promise<{ ok: boolean; reason?: string }>;
  completeCraft(craftId: CraftId): Promise<{ ok: boolean; rewardItemId?: string; reason?: string }>;
  recordGeographyAnswer(isCorrect: boolean): void;
  recordSilhouetteAnswer(isCorrect: boolean): void;
}

/** 文化進度唯讀檢視（PRD §5.3）。 */
export interface CultureProgressView extends CultureProgress {
  isGoshuinCollected(shrineId: string): boolean;
  isCraftCompleted(craftId: CraftId): boolean;
  isRewardUnlocked(itemId: string): boolean;
}
