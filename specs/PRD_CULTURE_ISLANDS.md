# 太陽島ポカポカ｜日本文化探索三島嶼工程規格書

- **Repository:** `Kouichi1229/JapeneseIsland`
- **文件版本：** v1.1（Final Approved Baseline）
- **文件定位：** Engineering Specification / Single Source of Truth
- **開發對象：** OpenHands、前端工程師
- **技術基線：** Next.js App Router、TypeScript、Three.js / React Three Fiber、既有狀態管理與 LocalStorage

> 本文件規範新增「日本地理觀光島」、「神社與御朱印島」、「和風職人體驗島」。既有網站已具備 16 座島嶼、14 縣市特產店、360° Q 版換裝台及御朱印進度護照。既有系統的實際檔案路徑、欄位與 API 尚未經 repository 稽核確認，因此本文件定義的是新增模組契約；OpenHands 必須先盤點既有實作，再以 Adapter 整合，禁止猜測或直接重構舊系統。

---

## 1. 專案目標與設計原則

### 1.1 產品目標

將日語學習從單字／文法練習擴充為「地理認知 → 參拜禮儀 → 傳統工藝」的文化探索閉環：

1. 在地理島認識日本八大地方、47 都道府縣、景點、名產與輪廓特徵。
2. 在神社島學習一般參拜禮儀、認識八座代表神社，收藏遊戲原創示意御朱印。
3. 在工藝島體驗抹茶、藍染、和菓子，學習日語動作動詞與擬態語。
4. 將御朱印寫入既有護照，將工藝獎勵解鎖至既有 360° 換裝台。

### 1.2 工程原則

- **不重造舊系統：** 護照與衣櫃仍由既有系統擁有，新島嶼只能經 Adapter 讀寫。
- **資料與 UI 分離：** 靜態文化資料與地圖 SVG 集中在 `src/data/culture/`。
- **模組化：** 一座島、一種小遊戲、一個 Adapter 各自獨立。
- **前端優先：** 沿用現有 LocalStorage 與 Store，不新增後端服務。
- **可冪等：** 重複收藏或領獎不產生重複資料。
- **SSR 安全：** Server Component 不得直接讀取 `window` 或 `localStorage`。
- **低美術負擔：** Low-Poly 幾何、共用材質、SVG 程式化圖案。
- **授權合規與可追溯：** 匯入外部地理 SVG 資料必須固定上游版本並保留授權聲明（詳見第 4.7 節）。
- **文化正確：** 神社參拜方式有差異；通用教學必須標註「一般神社常見流程」，特殊神社需顯示例外。
- **原創示意：** 遊戲御朱印不得冒充神社官方印影或真實授與品。

### 1.3 範圍與非目標

- **本次交付：** 三座島、47 縣資料、47 縣獨立 SVG 輪廓向量、八座神社圖鑑、御朱印 SVG、三種工藝互動、護照與衣櫃連動、持久化、回歸測試。
- **不在範圍：** 雲端同步、真實交通導航、即時神社營業資訊、玩家上傳、排行榜、真實御朱印官方印影複製、複雜 3D 物理模擬。

---

## 2. 開發前既有系統盤點

PR 1A 必須先檢查並記錄：

1. `package.json`：Next.js、R3F、Three.js、Zustand、測試工具版本。
2. App Router 實際位置及島嶼路由規範。
3. 16 座島嶼的 registry、ID、進入／返回導航 API。
4. 14 縣市特產店的真實 ID 清單與傳送 API。
5. 御朱印護照的型別、Store、持久化 key、新增紀錄方法。
6. 換裝台配件 registry、slot 名稱、解鎖與穿戴 API。
7. R3F Canvas、相機、光源、材質與場景載入架構。
8. lint、typecheck、test、build 指令。

產出 `docs/cultural-islands/EXISTING_SYSTEM_AUDIT.md`。如果某 API 不存在，必須記錄並提出相容方案，不得用假成功 stub 代替。

---

## 3. 檔案架構

以下假設專案使用 `src/`。若 repository 既有慣例不同，沿用既有慣例並在 audit 文件註明，不可建立重複的 app tree。

```text
src/
├── app/
│   └── islands/
│       ├── japan-geography/page.tsx
│       ├── shrine-goshuin/page.tsx
│       └── traditional-crafts/page.tsx
├── components/
│   ├── islands/
│   │   ├── japan-geography/
│   │   │   ├── GeographyIslandScene.tsx
│   │   │   ├── JapanMiniatureMap.tsx
│   │   │   ├── RegionSelector.tsx
│   │   │   ├── PrefectureMarker.tsx
│   │   │   └── PrefectureInfoPanel.tsx
│   │   ├── shrine-goshuin/
│   │   │   ├── ShrineIslandScene.tsx
│   │   │   ├── ShrineApproach.tsx
│   │   │   ├── ShrineRitualFlow.tsx
│   │   │   ├── ShrineSelector.tsx
│   │   │   ├── GoshuinPreview.tsx
│   │   │   └── GoshuinCollectionButton.tsx
│   │   └── traditional-crafts/
│   │       ├── CraftsIslandScene.tsx
│   │       ├── CraftWorkshopSelector.tsx
│   │       ├── MatchaWorkshop.tsx
│   │       ├── IndigoWorkshop.tsx
│   │       └── WagashiWorkshop.tsx
│   ├── minigames/
│   │   ├── geography/
│   │   │   ├── GeographyQuiz.tsx
│   │   │   └── SilhouetteQuiz.tsx
│   │   ├── shrine/
│   │   │   ├── TemizuSequence.tsx
│   │   │   └── SanpaiSequence.tsx
│   │   └── crafts/
│   │       ├── MatchaWhiskGame.tsx
│   │       ├── IndigoDyeGame.tsx
│   │       └── WagashiSculptGame.tsx
│   └── culture/
│       ├── GoshuinSvg.tsx
│       ├── JapaneseDateLabel.tsx
│       └── CraftRewardToast.tsx
├── data/culture/
│   ├── regions.ts
│   ├── prefectures.ts
│   ├── prefectureShapes.ts
│   ├── shrines.ts
│   ├── crafts.ts
│   └── geographyQuiz.ts
├── features/culture/
│   ├── types.ts
│   ├── constants.ts
│   ├── selectors.ts
│   ├── hooks/useCultureProgress.ts
│   ├── date/japaneseEra.ts
│   ├── adapters/passportAdapter.ts
│   ├── adapters/avatarWardrobeAdapter.ts
│   └── persistence/
│       ├── cultureStorage.ts
│       └── cultureMigration.ts
└── tests/culture/
    ├── prefectures.test.ts
    ├── prefectureShapes.test.ts
    ├── goshuin.test.ts
    ├── japaneseEra.test.ts
    ├── craftUnlocks.test.ts
    └── persistence.test.ts

docs/cultural-islands/
├── EXISTING_SYSTEM_AUDIT.md
└── IMPLEMENTATION_NOTES.md
```

**模組責任：**

- `data/culture/`：純靜態資料與 SVG 向量路徑，不可匯入 React、Store 或 browser API。
- `features/culture/types.ts`：跨模組 TypeScript contract。
- `adapters/`：唯一允許接觸舊護照與衣櫃 API 的位置。
- `persistence/`：文化進度持久化與 migration。
- `components/islands/`：場景組合，不存放龐大資料。
- `components/minigames/`：每種互動獨立檔案。
- `page.tsx`：薄路由入口，沿用既有島嶼註冊方式。

島嶼 ID 建議使用 `japan-geography`、`shrine-goshuin`、`traditional-crafts`。若舊 registry 有固定命名規則，以舊規則為準，禁止建立第二套導航 registry。

---

## 4. TypeScript 型別與資料模型

### 4.1 核心型別

```ts
// src/features/culture/types.ts
export type JapanRegionId =

  | "hokkaido" | "tohoku" | "kanto" | "chubu"
  | "kinki" | "chugoku" | "shikoku" | "kyushu-okinawa";

export type PrefectureId =

  | "hokkaido" | "aomori" | "iwate" | "miyagi" | "akita" | "yamagata" | "fukushima"
  | "ibaraki" | "tochigi" | "gunma" | "saitama" | "chiba" | "tokyo" | "kanagawa"
  | "niigata" | "toyama" | "ishikawa" | "fukui" | "yamanashi" | "nagano" | "gifu" | "shizuoka" | "aichi"
  | "mie" | "shiga" | "kyoto" | "osaka" | "hyogo" | "nara" | "wakayama"
  | "tottori" | "shimane" | "okayama" | "hiroshima" | "yamaguchi"
  | "tokushima" | "kagawa" | "ehime" | "kochi"
  | "fukuoka" | "saga" | "nagasaki" | "kumamoto" | "oita" | "miyazaki" | "kagoshima" | "okinawa";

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
  /** 道廳／縣廳所在地，例如「青森市」「札幌市」。 */
  capitalJa: string;
  capitalZh: string;
  /** 面積（約略平方公里）與大約人口，例如「約 120 萬人」。 */
  areaKm2: number;
  populationApprox: string;
  /** 當地代表祭典／活動（1～3 項），供資訊卡「祭典與文化」分頁使用。 */
  festivals: PrefectureFestival[];
  hasSpecialtyShop: boolean;
  specialtyShopId?: string;
  specialtyFood?: LocalizedName & { descriptionZh: string };
  famousSpots: Array<LocalizedName & { quizHintJa: string; descriptionZh: string }>;
  /** 輪廓聯想提示（例如：北海道像「エイ（魟魚）」、千葉像「チーバくん」），無明確聯想可省略。 */
  silhouetteHintJa?: string;
  silhouetteHintZh?: string;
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

  | "fox" | "torii" | "sakura" | "wave"
  | "crest" | "shimenawa" | "circle" | "square";

export interface GoshuinSvgStyle {
  stampShape: GoshuinStampShape;
  primaryColor: `#${string}`;
  secondaryColor: `#${string}`;
  calligraphyText: string;
  sealText: string;
  motif: string;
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
}

export type CraftId = "matcha" | "indigo" | "wagashi";
export type CraftRewardSlot = "head" | "neck" | "handheld";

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

export interface GoshuinRecord {
  shrineId: string;
  collectedAtISO: string;
  eraLabel: string;
  designVersion: 1;
}

export interface CultureProgress {
  schemaVersion: 1;
  exploredPrefectureIds: PrefectureId[];
  visitedShrineIds: string[];
  collectedGoshuin: GoshuinRecord[];
  completedCraftIds: CraftId[];
  unlockedRewardIds: string[];
  geographyQuizBestStreak: number;
  silhouetteQuizBestStreak: number;
  geographyMasterGoshuinUnlocked: boolean;
}
```

### 4.2 八大地方與 47 都道府縣歸屬

```ts
// src/data/culture/regions.ts
import type { Region } from "@/features/culture/types";

export const JAPAN_REGIONS: Region[] = [
  { id: "hokkaido", nameJa: "北海道地方", nameZh: "北海道地方", prefectureIds: ["hokkaido"] },
  { id: "tohoku", nameJa: "東北地方", nameZh: "東北地方", prefectureIds: ["aomori", "iwate", "miyagi", "akita", "yamagata", "fukushima"] },
  { id: "kanto", nameJa: "関東地方", nameZh: "關東地方", prefectureIds: ["ibaraki", "tochigi", "gunma", "saitama", "chiba", "tokyo", "kanagawa"] },
  { id: "chubu", nameJa: "中部地方", nameZh: "中部地方", prefectureIds: ["niigata", "toyama", "ishikawa", "fukui", "yamanashi", "nagano", "gifu", "shizuoka", "aichi"] },
  { id: "kinki", nameJa: "近畿地方", nameZh: "近畿地方", prefectureIds: ["mie", "shiga", "kyoto", "osaka", "hyogo", "nara", "wakayama"] },
  { id: "chugoku", nameJa: "中国地方", nameZh: "中國地方", prefectureIds: ["tottori", "shimane", "okayama", "hiroshima", "yamaguchi"] },
  { id: "shikoku", nameJa: "四国地方", nameZh: "四國地方", prefectureIds: ["tokushima", "kagawa", "ehime", "kochi"] },
  { id: "kyushu-okinawa", nameJa: "九州・沖縄地方", nameZh: "九州・沖繩地方", prefectureIds: ["fukuoka", "saga", "nagasaki", "kumamoto", "oita", "miyazaki", "kagoshima", "okinawa"] },
];
```

採常見八地方教學分類；三重縣歸近畿、福井縣歸中部。47 縣 ID 必須完整且不可重複。下列提供 11 筆完整 Mock Data，其餘 36 筆也必須建立資料列，至少包含正確名稱、讀音、regionId、座標與 `hasSpecialtyShop`；未經查證的美食／景點欄位可省略，不得虛構。

### 4.3 重點都道府縣 Mock Data

```ts
// src/data/culture/prefectures.ts
import type { PrefectureCultureItem } from "@/features/culture/types";

export const PREFECTURES: PrefectureCultureItem[] = [
  {
    id: "hokkaido", nameJa: "北海道", reading: "ほっかいどう", nameZh: "北海道",
    regionId: "hokkaido", coordinates3D: { x: 0, y: 0, z: -8 },
    hasSpecialtyShop: true, specialtyShopId: "hokkaido",
    specialtyFood: { nameJa: "海鮮丼", reading: "かいせんどん", nameZh: "海鮮丼", descriptionZh: "以新鮮海產鋪滿米飯的料理。" },
    famousSpots: [{ nameJa: "小樽運河", reading: "おたるうんが", nameZh: "小樽運河", quizHintJa: "レトロな倉庫と運河で有名です。", descriptionZh: "以運河與石造倉庫景觀聞名。" }],
silhouetteHintJa: "エイ（マンタ）が泳いでいるような形をしています。",
silhouetteHintZh: "輪廓像一隻正在游泳的魟魚（鬼蝠魟）。",
tags: ["雪景", "溫泉", "海鮮"],
},
{
id: "aomori", nameJa: "青森県", reading: "あおもりけん", nameZh: "青森縣",
regionId: "tohoku", coordinates3D: { x: -2, y: 0, z: -5 }, hasSpecialtyShop: false,
specialtyFood: { nameJa: "りんご", reading: "りんご", nameZh: "蘋果", descriptionZh: "青森是日本知名蘋果產地。" },
famousSpots: [{ nameJa: "弘前城", reading: "ひろさきじょう", nameZh: "弘前城", quizHintJa: "桜の名所として知られています。", descriptionZh: "以春季櫻花景觀聞名。" }],
tags: ["蘋果", "祭典", "櫻花"],
},
{
id: "miyagi", nameJa: "宮城県", reading: "みやぎけん", nameZh: "宮城縣",
regionId: "tohoku", coordinates3D: { x: 0, y: 0, z: -4 }, hasSpecialtyShop: false,
specialtyFood: { nameJa: "牛タン", reading: "ぎゅうたん", nameZh: "炭烤牛舌", descriptionZh: "仙台具代表性的料理之一。" },
famousSpots: [{ nameJa: "松島", reading: "まつしま", nameZh: "松島", quizHintJa: "多くの島々が浮かぶ景勝地です。", descriptionZh: "以群島海景聞名。" }],
tags: ["仙台", "海景", "牛舌"],
},
{
id: "tokyo", nameJa: "東京都", reading: "とうきょうと", nameZh: "東京都",
regionId: "kanto", coordinates3D: { x: 3, y: 0, z: 0 },
hasSpecialtyShop: true, specialtyShopId: "tokyo",
specialtyFood: { nameJa: "もんじゃ焼き", reading: "もんじゃやき", nameZh: "文字燒", descriptionZh: "東京下町常見的鐵板料理。" },
famousSpots: [{ nameJa: "東京タワー", reading: "とうきょうタワー", nameZh: "東京鐵塔", quizHintJa: "赤い展望塔がシンボルです。", descriptionZh: "東京代表性的紅色電波塔。" }],
silhouetteHintJa: "東西に細長く、南の海に多くの島々があります。",
silhouetteHintZh: "本土呈東西狹長形，南方海域包含許多離島。",
tags: ["都會", "博物館", "動漫"],
},
{
id: "kanagawa", nameJa: "神奈川県", reading: "かながわけん", nameZh: "神奈川縣",
regionId: "kanto", coordinates3D: { x: 3, y: 0, z: 1 },
hasSpecialtyShop: true, specialtyShopId: "kanagawa",
specialtyFood: { nameJa: "しらす丼", reading: "しらすどん", nameZh: "吻仔魚丼", descriptionZh: "湘南沿岸常見的海鮮丼。" },
famousSpots: [{ nameJa: "鎌倉大仏", reading: "かまくらだいぶつ", nameZh: "鎌倉大佛", quizHintJa: "鎌倉にある大きな仏像です。", descriptionZh: "鎌倉具代表性的佛像。" }],
tags: ["鎌倉", "湘南", "港灣"],
},
{
id: "yamanashi", nameJa: "山梨県", reading: "やまなしけん", nameZh: "山梨縣",
regionId: "chubu", coordinates3D: { x: 2, y: 0, z: 2 }, hasSpecialtyShop: false,
specialtyFood: { nameJa: "ほうとう", reading: "ほうとう", nameZh: "餺飥麵", descriptionZh: "以寬麵與蔬菜燉煮的鄉土料理。" },
famousSpots: [{ nameJa: "富士山", reading: "ふじさん", nameZh: "富士山", quizHintJa: "日本で一番高い山です。", descriptionZh: "山梨與靜岡交界的日本代表性名山。" }],
tags: ["富士山", "葡萄", "湖泊"],
},
{
id: "nagano", nameJa: "長野県", reading: "ながのけん", nameZh: "長野縣",
regionId: "chubu", coordinates3D: { x: 1, y: 0, z: -1 }, hasSpecialtyShop: false,
specialtyFood: { nameJa: "信州そば", reading: "しんしゅうそば", nameZh: "信州蕎麥麵", descriptionZh: "長野具代表性的蕎麥麵文化。" },
famousSpots: [{ nameJa: "善光寺", reading: "ぜんこうじ", nameZh: "善光寺", quizHintJa: "長野市にある有名なお寺です。", descriptionZh: "長野市的重要佛教寺院。" }],
tags: ["山岳", "滑雪", "蕎麥"],
},
{
id: "kyoto", nameJa: "京都府", reading: "きょうとふ", nameZh: "京都府",
regionId: "kinki", coordinates3D: { x: 1, y: 0, z: 3 },
hasSpecialtyShop: true, specialtyShopId: "kyoto",
specialtyFood: { nameJa: "八つ橋", reading: "やつはし", nameZh: "八橋", descriptionZh: "京都具代表性的和菓子。" },
famousSpots: [{ nameJa: "清水寺", reading: "きよみずでら", nameZh: "清水寺", quizHintJa: "清水の舞台で有名です。", descriptionZh: "以清水舞台聞名的寺院。" }],
tags: ["寺社", "和菓子", "傳統街區"],
},
{
id: "kagawa", nameJa: "香川県", reading: "かがわけん", nameZh: "香川縣",
regionId: "shikoku", coordinates3D: { x: 0, y: 0, z: 5 }, hasSpecialtyShop: false,
specialtyFood: { nameJa: "讃岐うどん", reading: "さぬきうどん", nameZh: "讚岐烏龍麵", descriptionZh: "香川最具代表性的地方麵食。" },
famousSpots: [{ nameJa: "栗林公園", reading: "りつりんこうえん", nameZh: "栗林公園", quizHintJa: "高松市にある大名庭園です。", descriptionZh: "高松市的日本庭園。" }],
silhouetteHintJa: "日本で一番面積が小さい県で、半月のような形です。",
silhouetteHintZh: "日本面積最小的縣，輪廓呈半月形並伴隨瀨戶內海小島。",
tags: ["烏龍麵", "庭園", "瀨戶內海"],
},
{
id: "hiroshima", nameJa: "広島県", reading: "ひろしまけん", nameZh: "廣島縣",
regionId: "chugoku", coordinates3D: { x: -1, y: 0, z: 3 },
hasSpecialtyShop: true, specialtyShopId: "hiroshima",
specialtyFood: { nameJa: "広島風お好み焼き", reading: "ひろしまふうおこのみやき", nameZh: "廣島風大阪燒", descriptionZh: "以分層方式製作的廣島代表料理。" },
famousSpots: [{ nameJa: "厳島神社", reading: "いつくしまじんじゃ", nameZh: "嚴島神社", quizHintJa: "海に浮かぶような大鳥居で有名です。", descriptionZh: "以海上鳥居景觀聞名。" }],
tags: ["和平紀念", "瀨戶內海", "牡蠣"],
},
{
id: "okinawa", nameJa: "沖縄県", reading: "おきなわけん", nameZh: "沖繩縣",
regionId: "kyushu-okinawa", coordinates3D: { x: 5, y: 0, z: 9 },
hasSpecialtyShop: true, specialtyShopId: "okinawa",
specialtyFood: { nameJa: "沖縄そば", reading: "おきなわそば", nameZh: "沖繩麵", descriptionZh: "沖繩具代表性的麵食。" },
famousSpots: [{ nameJa: "首里城", reading: "しゅりじょう", nameZh: "首里城", quizHintJa: "琉球王国と関係の深い城です。", descriptionZh: "琉球王國歷史的重要象徵。" }],
tags: ["琉球文化", "海島", "傳統音樂"],
},
];
```
其餘 36 筆需補齊正式名稱與讀音。完整性測試必須驗證 PREFECTURES.length === 47、ID 無重複、每個 region 的聯集恰為 47 個，且每筆 regionId 與 region list 相符。coordinates3D 是視覺布局座標，不得宣稱為精準行政地圖。

4.4 八座神社與御朱印 SVG 參數

```ts
// src/data/culture/shrines.ts
import type { ShrineCultureItem } from "@/features/culture/types";
export const SHRINES: ShrineCultureItem[] = [
{
id: "fushimi-inari", prefectureId: "kyoto", nameJa: "伏見稲荷大社", reading: "ふしみいなりたいしゃ", nameZh: "伏見稻荷大社",
locationJa: "京都府京都市", locationZh: "京都府京都市", blessings: ["商売繁盛", "五穀豊穣"],
triviaZh: "以連綿的朱紅色鳥居參道聞名。", etiquetteNoteZh: "參道行走時留意通行禮節。",
goshuinStyle: { stampShape: "fox", primaryColor: "#B83232", secondaryColor: "#D9A441", calligraphyText: "稲荷大神", sealText: "伏見", motif: "稻穗與狐狸" }, isOriginalIllustration: true,
},
{
id: "shimogamo", prefectureId: "kyoto", nameJa: "下鴨神社", reading: "しもがもじんじゃ", nameZh: "下鴨神社",
locationJa: "京都府京都市", locationZh: "京都府京都市", blessings: ["縁結び", "安産"],
triviaZh: "位於糺之森一帶，是京都歷史悠久的神社之一。", etiquetteNoteZh: "進入境內請尊重祭祀空間。",
goshuinStyle: { stampShape: "crest", primaryColor: "#8B3030", secondaryColor: "#547A58", calligraphyText: "賀茂御祖神社", sealText: "下鴨", motif: "雙葉葵" }, isOriginalIllustration: true,
},
{
id: "asakusa", prefectureId: "tokyo", nameJa: "浅草神社", reading: "あさくさじんじゃ", nameZh: "淺草神社",
locationJa: "東京都台東区", locationZh: "東京都台東區", blessings: ["家内安全", "商売繁盛"],
triviaZh: "位於淺草寺旁，與三社祭有深厚關聯。", etiquetteNoteZh: "神社與寺院是不同宗教設施。",
goshuinStyle: { stampShape: "torii", primaryColor: "#A93232", secondaryColor: "#D7B36A", calligraphyText: "浅草神社", sealText: "三社", motif: "鳥居與祭典" }, isOriginalIllustration: true,
},
{
id: "sakura-jingu", prefectureId: "tokyo", nameJa: "桜神宮", reading: "さくらじんぐう", nameZh: "櫻神宮",
locationJa: "東京都世田谷区", locationZh: "東京都世田谷區", blessings: ["縁結び", "開運"],
triviaZh: "以櫻花意象及季節性授與品受到旅人關注。", etiquetteNoteZh: "季節限定內容可能變動。",
goshuinStyle: { stampShape: "sakura", primaryColor: "#C65B78", secondaryColor: "#E7B8C5", calligraphyText: "桜神宮", sealText: "桜", motif: "櫻花枝" }, isOriginalIllustration: true,
},
{
id: "tsurugaoka-hachimangu", prefectureId: "kanagawa", nameJa: "鶴岡八幡宮", reading: "つるがおかはちまんぐう", nameZh: "鶴岡八幡宮",
locationJa: "神奈川県鎌倉市", locationZh: "神奈川縣鎌倉市", blessings: ["勝運", "仕事運"],
triviaZh: "是鎌倉重要的歷史與信仰中心。", etiquetteNoteZh: "參拜前請依現場指示使用手水舍。",
goshuinStyle: { stampShape: "crest", primaryColor: "#A93434", secondaryColor: "#C7A45A", calligraphyText: "八幡宮", sealText: "鶴岡", motif: "鳩與神紋幾何" }, isOriginalIllustration: true,
},
{
id: "izumo-taisha", prefectureId: "shimane", nameJa: "出雲大社", reading: "いずもおおやしろ", nameZh: "出雲大社",
locationJa: "島根県出雲市", locationZh: "島根縣出雲市", blessings: ["縁結び", "良縁"],
triviaZh: "以結緣信仰及巨大的注連繩意象聞名。", etiquetteNoteZh: "出雲大社參拜拍手次數有其特色，依官方指引。",
goshuinStyle: { stampShape: "shimenawa", primaryColor: "#9D3434", secondaryColor: "#B79B63", calligraphyText: "出雲大社", sealText: "出雲", motif: "注連繩" }, isOriginalIllustration: true,
},
{
id: "ise-jingu", prefectureId: "mie", nameJa: "伊勢神宮", reading: "いせじんぐう", nameZh: "伊勢神宮",
locationJa: "三重県伊勢市", locationZh: "三重縣伊勢市", blessings: ["国家安泰", "家内安全"],
triviaZh: "由皇大神宮與豐受大神宮等宮社構成，具有重要地位。", etiquetteNoteZh: "境內規範依各區域公告為準。",
goshuinStyle: { stampShape: "circle", primaryColor: "#8E3030", secondaryColor: "#B9A16D", calligraphyText: "神宮", sealText: "伊勢", motif: "鳥居與日輪" }, isOriginalIllustration: true,
},
{
id: "itsukushima", prefectureId: "hiroshima", nameJa: "嚴島神社", reading: "いつくしまじんじゃ", nameZh: "嚴島神社",
locationJa: "広島県廿日市市", locationZh: "廣島縣廿日市市", blessings: ["海上安全", "交通安全"],
triviaZh: "以海上社殿與大鳥居景觀聞名。", etiquetteNoteZh: "潮汐與參觀動線可能影響景觀，遵循現場安全指示。",
goshuinStyle: { stampShape: "wave", primaryColor: "#A33A36", secondaryColor: "#547D91", calligraphyText: "嚴島神社", sealText: "嚴島", motif: "海浪與鳥居" }, isOriginalIllustration: true,
},
];
```
所有御朱印均為網站原創示意。blessings 是文化信仰標籤，不得寫成保證效果。八座神社資料需通過 ID 唯一、縣市 ID 有效、SVG shape 白名單及色碼格式測試。

4.5 三種工藝與配件 ID 對照

```ts
// src/data/culture/crafts.ts
import type { CraftDefinition } from "@/features/culture/types";
export const CRAFTS: CraftDefinition[] = [
{
id: "matcha", nameJa: "抹茶", nameZh: "抹茶點茶", workshopNameZh: "竹林茶室",
vocabulary: [
{ ja: "茶筅", reading: "ちゃせん", zh: "茶筅" },
{ ja: "点てる", reading: "たてる", zh: "刷茶／點茶" },
{ ja: "ふわふわ", reading: "ふわふわ", zh: "蓬鬆綿密" },
{ ja: "苦い", reading: "にがい", zh: "苦的" },
],
steps: ["add-powder", "pour-water", "whisk"],
reward: { id: "reward-matcha-bowl", slot: "handheld", nameJa: "抹茶茶碗", nameZh: "手作抹茶碗", avatarItemId: "avatar_prop_matcha_bowl" },
},
{
id: "indigo", nameJa: "藍染", nameZh: "藍染體驗", workshopNameZh: "木造染坊",
vocabulary: [
{ ja: "折る", reading: "おる", zh: "折疊" },
{ ja: "縛る", reading: "しばる", zh: "綁緊" },
{ ja: "浸す", reading: "ひたす", zh: "浸泡" },
{ ja: "濃い", reading: "こい", zh: "深／濃" },
],
steps: ["fold-fabric", "tie-rubber-band", "dye-fabric", "reveal-pattern"],
reward: { id: "reward-indigo-scarf", slot: "neck", nameJa: "藍染スカーフ", nameZh: "手作藍染圍巾", avatarItemId: "avatar_accessory_indigo_scarf" },
},
{
id: "wagashi", nameJa: "和菓子", nameZh: "練切和菓子", workshopNameZh: "町家菓子屋",
vocabulary: [
{ ja: "練り切り", reading: "ねりきり", zh: "練切" },
{ ja: "丸める", reading: "まるめる", zh: "搓圓" },
{ ja: "押す", reading: "おす", zh: "按壓" },
{ ja: "季節感", reading: "きせつかん", zh: "季節感" },
],
steps: ["choose-season", "shape-dough", "press-pattern", "add-decoration"],
reward: { id: "reward-sakura-wagashi-hairpin", slot: "head", nameJa: "桜の練切髪飾り", nameZh: "櫻花練切髮飾", avatarItemId: "avatar_head_sakura_wagashi" },
},
];
```
上述 avatarItemId 是建議穩定 ID，不代表現有衣櫃已存在。PR 1A/1B 必須查驗 registry；不存在就要新增配件定義或明確 mapping，並驗證可實際穿戴，不可僅寫入字串就顯示解鎖成功。

4.6 地理挑戰題目範例

```ts
export interface GeographyQuestion {
id: string;
promptJa: string;
promptZh: string;
choices: PrefectureId[];
answer: PrefectureId;
explanationZh: string;
}
export const GEOGRAPHY_QUESTIONS: GeographyQuestion[] = [
{
id: "winter-onsen-crab",
promptJa: "寒いところで温泉に入って、カニが食べたいです。",
promptZh: "想去寒冷的地方泡溫泉、吃螃蟹。",
choices: ["hokkaido", "okinawa", "tokyo", "kagawa"],
answer: "hokkaido",
explanationZh: "北海道以冬季雪景、溫泉與海鮮聞名。",
},
{
id: "kagawa-direction",
promptJa: "四国の北東にあり、うどんで有名な県は？",
promptZh: "位於四國北部、以烏龍麵聞名的縣是？",
choices: ["kagawa", "kochi", "ehime", "tokushima"],
answer: "kagawa",
explanationZh: "香川縣位於四國北部，以讚岐烏龍麵聞名。",
},
];
```
正式上線題庫至少 10 題；以上兩題是串接與測試範例。

4.7 開源地圖向量來源與授權合規規範

為支援「地理島微縮地圖」與「輪廓剪影猜謎（都道府県シルエットクイズ）」，47 都道府縣的 SVG 向量路徑統一集中於 src/data/culture/prefectureShapes.ts：
1. 指定來源與授權更正：
	• 採用開源專案 geolonia/japanese-prefectures 作為指定縣市輪廓幾何來源。
	• 授權更正聲明： 該專案的日本地圖 SVG 基於 Wikipedia 資源，授權條款為 GFDL（GNU Free Documentation License），並非 MIT，不得在文件或程式碼中誤標為 MIT。
	• 匯入與合規要求： 匯入時必須固定上游 commit/version，在 prefectureShapes.ts 頂部與 docs/cultural-islands/IMPLEMENTATION_NOTES.md 明確保留上游來源 URL 與 GFDL 授權聲明。若專案政策要求純 MIT / CC0（Public Domain），必須在 PR 1B 前改用 Natural Earth（Public Domain）或國土地理院地球地圖（CC BY 4.0）轉換之向量資料，不得未經確認直接忽略 GFDL 條件。
2. 獨立 viewBox 邊界框計算規範：
	• 47 筆資料皆不可共用全日本大地圖的單一 viewBox。
	• 必須依據各縣市 svgPaths 實際的最小外接矩形（Bounding Box，含離島或針對本土主島建立合理框選，避免離島距離過遠導致主島縮小）加上約 10% padding，計算出該縣市專屬的 viewBox: "minX minY width height"。
	• 單元測試必須驗證東京都（tokyo）、香川縣（kagawa）等小面積縣市之 viewBox 寬高比例合理，確保單獨渲染時能清楚置中放大。

5. 跨系統狀態整合


5.1 資料擁有權


資料	唯一擁有者	新島嶼存取方式
御朱印收藏	既有御朱印護照	passportAdapter
配件定義、解鎖與穿戴	既有換裝台	avatarWardrobeAdapter
縣市探索、工藝完成、答題 streak	culture feature	useCultureProgress
神社／縣市／工藝／SVG 靜態內容	src/data/culture/	唯讀

CultureProgress 不可複製整份護照收藏或衣櫃狀態，只存本模組需要的完成紀錄與外部 ID。

5.2 Adapter 介面契約

```ts
// passportAdapter.ts
export interface PassportAdapter {
hasGoshuin(id: string): boolean;
addGoshuin(input: {
id: string;
title: string;
collectedAtISO: string;
imageSvg: string;
source: "culture-island" | "geography-master";
}): Promise;
}
// avatarWardrobeAdapter.ts
export interface AvatarWardrobeAdapter {
isUnlocked(itemId: string): boolean;
unlockItem(itemId: string): Promise;
getUnlockedItemIds(): string[];
}
```
介面是新模組的目標契約；實作時依 audit 結果包裝既有 Store。若舊系統 API 不同，只在 Adapter 轉換，不得要求全站重命名。

5.3 Hook 消費端契約

```ts
// src/features/culture/hooks/useCultureProgress.ts
export interface CultureProgressActions {
markPrefectureExplored(id: PrefectureId): void;
markShrineVisited(id: string): void;
collectGoshuin(shrineId: string): Promise<{ ok: boolean; reason?: string }>;
completeCraft(craftId: CraftId): Promise<{ ok: boolean; rewardItemId?: string; reason?: string }>;
recordGeographyAnswer(isCorrect: boolean): void;
recordSilhouetteAnswer(isCorrect: boolean): void;
}
export interface CultureProgressView extends CultureProgress {
isGoshuinCollected(shrineId: string): boolean;
isCraftCompleted(craftId: CraftId): boolean;
isRewardUnlocked(itemId: string): boolean;
}
```
UI 只使用 useCultureProgress()，不得直接操作 passport／wardrobe Store。

5.4 御朱印收藏流程

1. 驗證 shrine ID 存在於 SHRINES。
2. 查詢 Passport Adapter；已收藏則回傳 already-collected，不重複寫入。
3. 取得當下時間（建議注入 clock 方便測試）。
4. 產生令和日期標籤與 SVG。
5. 呼叫 Passport Adapter 寫入護照。
6. Adapter 成功後才更新 culture progress。
7. 寫入失敗不得顯示成功或永久標記已收藏；提供重試。
8. 地理達人御朱印使用獨立 ID／source，不可假裝成八座神社之一。

5.5 工藝獎勵流程

1. 驗證 craft ID。
2. 從 CRAFTS 取得 avatarItemId。
3. 查詢衣櫃；已解鎖時可重玩，但不重複發獎。
4. 呼叫 Avatar Adapter 解鎖。
5. 確認配件 registry 可查到該項目。
6. 成功後更新 completedCraftIds 與 unlockedRewardIds。
7. ID 不存在或 Adapter 失敗時回傳錯誤，不得顯示領獎成功。
8. 提供沿用既有路由／事件的「前往換裝台」入口。

5.6 LocalStorage 與 SSR

• 建議新 key：japanese-island:culture-progress；若專案有 key 命名規範則沿用。
• 持久化格式含 schemaVersion: 1。
• 不可在 Server Component render 期間讀取 LocalStorage。
• 使用既有 persist middleware 或 client-side hydration；首屏使用穩定預設值避免 hydration mismatch。
• JSON 壞損、欄位缺漏、未知版本時回退安全預設值並記錄診斷，不可白屏。
• 不得覆寫舊 passport／wardrobe key，也不得複製其完整資料到 culture key。

6. 3D 效能與視覺防呆


6.1 Low-Poly 幾何預算


物件	作法	目標上限
茶室／染坊／菓子屋	Box + roof mesh	每棟約 500 triangles
鳥居	Box 組合	300 triangles
石燈籠	Cylinder + Box	250 triangles
櫻花樹	低面數樹幹與葉團	500 triangles
富士山／山體	Cone 或低面數 mesh	300 triangles
微縮地形	平面 ShapeGeometry（47 縣）＋合併深色底板	8,000 triangles
全像投影底座／光束	Cylinder + Ring + Box 低面數組合	1,500 triangles
單島場景	靜態幾何優先	目標 25,000 triangles

以上為效能預算目標，不是美術品質保證。重複物件使用 InstancedMesh 或合併幾何，避免每個花瓣、marker 都建立獨立高成本 mesh。

6.2 材質與載入

• 共用材質集中管理；相同顏色與 roughness 不重複 new material。
• render loop 不得反覆建立 geometry/material。
• 優先純色與程序幾何；必要貼圖先控制在 512×512 以下。
• 除非必要，不開即時陰影；可用簡單平面假陰影。
• 動態載入島嶼，沿用既有世界 Canvas，不建立互相覆蓋的全螢幕 Canvas。
• 靜態物件用 useMemo 或模組常數建立。
• 低效能模式降低 DPR、停用非必要陰影／粒子，並保留 2D 資訊卡 fallback。
• 重複進出島嶼不得持續累積 GPU geometry/material；不再使用時 dispose。
• 手機互動不可只依賴 hover；marker 要有足夠 hit area。

6.3 SVG 御朱印與輪廓渲染安全

• 使用 React SVG 元素或安全 SVG builder；不以 dangerouslySetInnerHTML 注入不可信字串。
• stampShape 僅能從 union 白名單選擇。
• 色碼必須通過 hex 驗證；題字與 svgPaths 只取自本地靜態資料。
• SVG 必須有 viewBox 與必要尺寸，匯入護照後可獨立顯示。
• 筆觸以少量 SVG path、stroke-linecap、stroke-linejoin 表現，不大量生成隨機節點。
• 日文字體須確認開源授權與部署方式；優先自託管或系統 fallback，不依賴不穩定 CDN。
• 御朱印畫面標示「遊戲原創示意，非神社官方授與品」。

6.4 西元轉令和

令和元年從 2019-05-01 開始；2019-04-30 以前不可標示令和。2026 年為令和八年。御朱印日期統一採 Asia/Tokyo，避免台灣與日本跨日造成日期不一致。
```ts
// src/features/culture/date/japaneseEra.ts
export function toReiwaLabel(date: Date): string {
const parts = new Intl.DateTimeFormat("en-CA", {
timeZone: "Asia/Tokyo",
year: "numeric", month: "2-digit", day: "2-digit",
}).formatToParts(date);
const get = (type: string) => parts.find((p) => p.type === type)?.value;
const year = Number(get("year"));
const month = Number(get("month"));
const day = Number(get("day"));
const valid = year > 2019 || (year === 2019 && (month > 5 || (month === 5 && day >= 1)));
if (!valid) throw new RangeError("Date is before Reiwa era.");
const reiwaYear = year - 2018;
const yearText = reiwaYear === 1 ? "元年" : ${toKanji(reiwaYear)}年;
return 令和${yearText}${toKanji(month)}月${toKanji(day)}日;
}
function toKanji(n: number): string {
const d = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
if (n <= 0 || n >= 100) throw new RangeError("Unsupported number");
if (n < 10) return d[n];
if (n === 10) return "十";
if (n < 20) return 十${d[n % 10]};
return ${d[Math.floor(n / 10)]}十${n % 10 ? d[n % 10] : ""};
}
```
使用 formatToParts() 取日期欄位，不可依賴 locale 輸出字串順序。測試至少涵蓋 2019-04-30、2019-05-01、2020-01-01、2026-12-17。若未來要支援令和以前日期，需另做完整年號 formatter，不可硬轉令和。

7. 三島功能與互動規格


7.1 A 島：日本地理觀光島

場景（「開始學習」頁）： 明亮清新的白天標準日本地圖——清澈淺藍海洋上平鋪八大地方粉彩分色的 47 縣地形，白色縣界，沒有深色全像底座、光束或掃描線；每個縣市插一根立體大頭針（圓球針頭＋金屬針尖，選取時轉為金色並顯示地面光環），點擊針頭即可查看縣市資訊；精選縣市上方可放富士山、東京鐵塔、鳥居、雪人等低面數地標。地圖需標示「學習用示意地圖」，不可宣稱行政界線或座標精準。外部 3D 島嶼的全像投影地標（WorldScene / CultureLandmarks）維持不變。
探索： 點擊 marker 顯示日文名稱、讀音、中文名稱、地方、美食、景點。資訊卡以 Tab 分頁呈現（基本情報：道廳／面積／人口；美食與名勝；祭典與文化），切換縣市時自動回到「基本情報」，新增分頁只需在 INFO_TABS 陣列插入一項。只有 hasSpecialtyShop 為 true 且 specialtyShopId 能在既有 registry 查到時，才顯示「前往特產店」。
挑戰一 & 二（旅遊願望與方位線索問答）：
• 題型一：閱讀旅行願望，例如「寒いところで温泉に入って、カニが食べたいです」，選北海道。
• 題型二：方位線索，例如「四国の北東にあり、うどんで有名な県は？」選香川縣。
• 每輪固定 5 題；答完最後一題顯示「挑戰結算」（本輪答對題數、本輪最高連勝、歷史最佳連勝、御朱印解鎖狀態），提供「再挑戰一次」與「返回島嶼」兩個出口，不無限循環。
• 答題後顯示正誤與解釋；答錯 streak 歸零，可重試。
• 連續答對 3 題解鎖地理達人限定御朱印；重玩不得重複新增護照紀錄。
• 題庫正式上線至少 10 題。
挑戰三（進階輪廓剪影猜謎｜都道府県シルエットクイズ）：
• 玩法機制： 畫面隱藏地名與周邊鄰縣，僅以 prefectureShapes.ts 中的獨立 viewBox 渲染單一縣市的純色 SVG 輪廓剪影，並提供四選一選項。
• 難度切換：
	• 一般模式（正擺）： 保持正北朝上。
	• 職人困難模式（隨機旋轉）： 隨機套用 0° 至 360° 旋轉角度（須確保旋轉後外接框仍在 SVG 容器可視範圍內，不被裁切）。
• 日語文化結合： 答題後顯示正確縣市名稱、讀音、所屬八大地方，若該縣市具備 silhouetteHintJa（例如北海道像魟魚、香川像半月），一併顯示該形狀趣味聯想日語。

7.2 B 島：神社與御朱印島

場景動線： 入口鳥居 → 手水舍 → 拜殿（賽錢箱與鈴緒）→ 社務所。周圍以櫻花樹、石燈籠點綴。
一般參拜教學：
• 鳥居前一禮；提示參道中央通常視為神明通行處，依神社規範行走。
• 手水：左手 → 右手 → 漱口 → 清潔勺柄／立起勺子。
• 一般神社常見流程：賽錢 → 搖鈴（若有）→ 二拜二拍手一拜。
• 五円「ご縁」是諧音文化趣味，不是必須支付，也不保證結緣。
• 出雲大社等有不同拍手習俗，必須顯示例外提示；不能把通用流程說成所有神社一致。
• 順序錯誤時由 NPC 親切提示並允許重試，不扣永久進度。
圖鑑與收藏： 收錄伏見稻荷大社、下鴨神社、淺草神社、櫻神宮、鶴岡八幡宮、出雲大社、伊勢神宮、嚴島神社。玩家可在圖鑑選擇模擬巡禮對象；收藏時生成紅色印章 SVG、毛筆題字與日本日期，透過 Passport Adapter 存入既有護照。不可宣稱玩家真的到訪該神社。

7.3 C 島：和風職人體驗島

三棟低面數工坊：竹林茶室、木造染坊、町家菓子屋。點擊建築開啟 2D Modal／Canvas／DOM 動畫，不需建立複雜 3D 物理。
抹茶：
1. 在碗內點擊／拖曳篩入抹茶粉。
2. 按住碗口注熱水（お湯を注ぐ）。
3. 按住並快速來回刷動茶筅：以移動速度與 X／Y 方向折返次數判定，不看計時。
4. 成功顯示「ふわふわ」泡沫與茶筅、点てる、苦い等詞彙。
5. 互動區使用 Pointer Events 與 `touch-action:none`，桌機滑鼠與手機直向觸控一致。
藍染：
1. 選三角折或蛇腹折。
2. 由布的一側拖曳到另一側綁上橡皮筋（1–3 條），放開時回彈並在布面產生凹陷。
3. 按住布塊拖入染缸並維持按壓，0–5 秒即時由淺藍漸變為深藍（2 秒淺藍、4.2 秒深藍）。
4. 展開 SVG 對稱花紋，防染白紋依實際橡皮筋位置、角度與緊度鏡射成對。
5. 圖案由 foldType + dyeLevel + 橡皮筋陣列決定，必須 deterministic。
和菓子：
1. 選春櫻、夏花火、秋楓、冬雪。
2. 按住麵團畫圈揉捏，累計繞行角度使不規則麵團收斂成圓球。
3. 由中心向外滑動三角棒，最多 5 道凹痕雕出五瓣立體花紋。
4. 點擊或拖曳自由擺放 3 片金箔，完成後以和風木盤盛裝。
5. 互動區使用 Pointer Events 與 `touch-action:none`，小螢幕直向可操作。
獎勵對照：

Craft ID	配件 ID	槽位	顯示名稱
matcha	avatar_prop_matcha_bowl	handheld	手作抹茶碗
indigo	avatar_accessory_indigo_scarf	neck	手作藍染圍巾
wagashi	avatar_head_sakura_wagashi	head	櫻花練切髮飾

完成後顯示解鎖提示與「前往換裝台」。是否解鎖以既有 wardrobe adapter 查詢結果為準。

8. 測試與 Definition of Done


8.1 單元測試

• 47 都道府縣數量、ID 唯一、八地方歸屬完整。
• 47 筆 PrefectureShape 數量完整、svgPaths 非空、獨立 viewBox 合法，且東京都、香川縣等小面積縣市具備合理縮放比例。
• 八座神社 ID 唯一、prefecture ID 有效、SVG style 合法。
• 三種 craft reward ID 唯一且 slot 合法。
• 年號邊界日期正確。
• 重複 collectGoshuin 不重複新增。
• 重複 completeCraft 不重複發獎。
• Adapter 失敗時不更新成功狀態。
• LocalStorage 無資料、壞 JSON、舊 schema、未知版本均安全啟動。

8.2 整合測試

• 主世界可進入三島並返回。
• 特產店快捷按鈕只對有效 registry ID 顯示，且導向正確。
• 輪廓剪影猜謎在正擺與 0°–360° 旋轉模式下皆可正常渲染且無裁切。
• 御朱印收藏可在既有護照 UI 顯示。
• 工藝獎勵可在既有換裝台找到並穿戴。
• 重新整理後文化進度、護照收藏與配件解鎖保留。
• 原有 16 島、14 特產店、歌牌、運河、Karaoke 無回歸錯誤。

8.3 裝置與效能

• 桌機滑鼠、鍵盤焦點可操作。
• 手機觸控、直向畫面、Modal 捲動正常，Canvas 不攔截 UI 點擊。
• 低效能模式可完成核心流程。
• SVG 在護照縮圖、放大檢視與輪廓猜謎中顯示正常。
• 反覆進出場景不累積 GPU 資源。

8.4 DoD

• repository 現有 lint、typecheck、test、production build 全部通過。
• 無未處理 console error。
• 不新增未使用套件；新增依賴需在 PR 說明理由與 bundle impact。
• 不改變既有 LocalStorage key 語意。
• 三島可進入、返回、重新整理後保留進度。
• PR 附桌機／手機截圖、測試結果與驗收 checklist。
• 文件與實作一致；偏差先更新文件並在 PR 說明。

9. OpenHands 五階段 PR 任務拆解

PR 必須依序合併。每個 PR 都需保持可 build、可 review，不得把所有功能塞進單一 PR。

PR 1A --- Legacy System Audit & Type Contracts

目標： 完成既有系統盤點並建立文化擴充的 TypeScript 介面契約，不更動舊系統行為。
目標檔案：
• docs/cultural-islands/EXISTING_SYSTEM_AUDIT.md
• src/features/culture/types.ts
• src/features/culture/constants.ts
實作步驟：
1. 完成第 2 節 8 項盤點，記錄真實 Store、registry、欄位、路由與指令。
2. 查驗 14 縣市特產店真實 ID 與換裝台配件 slot/registry 結構。
3. 建立完整的 types.ts（含 PrefectureShape）與 constants.ts。
Acceptance Criteria：
• EXISTING_SYSTEM_AUDIT.md 完整回答第 2 節所有問題，無推測或假 stub。
• 確認 geolonia/japanese-prefectures（GFDL）或替代向量來源的授權條件紀錄。
• typecheck 與 lint 通過，零既有功能變更。

PR 1B --- Culture Datasets, SVG Shapes, Adapters & Persistence

目標： 建立 47 縣文化資料、獨立 viewBox 輪廓向量、Adapters、持久化邏輯與單元測試。
目標檔案：
• docs/cultural-islands/IMPLEMENTATION_NOTES.md
• src/data/culture/regions.ts
• src/data/culture/prefectures.ts
• src/data/culture/prefectureShapes.ts
• src/data/culture/shrines.ts
• src/data/culture/crafts.ts
• src/data/culture/geographyQuiz.ts
• src/features/culture/selectors.ts
• src/features/culture/adapters/passportAdapter.ts
• src/features/culture/adapters/avatarWardrobeAdapter.ts
• src/features/culture/persistence/cultureStorage.ts
• src/features/culture/persistence/cultureMigration.ts
• src/features/culture/hooks/useCultureProgress.ts
• src/tests/culture/prefectures.test.ts
• src/tests/culture/prefectureShapes.test.ts
• src/tests/culture/craftUnlocks.test.ts
• src/tests/culture/persistence.test.ts
實作步驟：
1. 補齊 47 縣資料列、八神社、三工藝與至少 10 題地理題庫。
2. 匯入固定版本之日本都道府縣 SVG 向量至 prefectureShapes.ts，計算各縣市獨立 viewBox 並保留完整授權聲明。
3. 依據 PR 1A audit 結果實作 passportAdapter 與 avatarWardrobeAdapter。
4. 建立 CultureProgress 預設值、schemaVersion、LocalStorage hydration 與 useCultureProgress hook。
5. 撰寫資料完整性、小面積縣市 viewBox 比例、Adapter mock 與 LocalStorage 容錯單元測試。
Acceptance Criteria：
• PREFECTURES 與 PREFECTURE_SHAPES 皆正好 47 筆、ID 無重複、八地方涵蓋完整。
• 東京都、香川縣等小面積縣市具備獨立縮放 viewBox，不共用全日本大框。
• 來源授權標註正確（GFDL 聲明或已核准之 CC0 替代來源，不得誤標 MIT）。
• Reward ID 與實際 wardrobe registry 對應已驗證可穿戴。
• 舊使用者無 culture key、壞 JSON 或舊版本資料時安全啟動，且不覆寫舊護照／衣櫃資料。
• typecheck、lint、test、build 全數通過。

PR 2 --- Geography Island, Quiz & Silhouette Challenge

目標： 完成地理島、微縮地圖、縣市資訊卡、特產店快捷傳送、旅遊方位問答及輪廓剪影猜謎。
目標檔案：
• src/app/islands/japan-geography/page.tsx
• src/components/islands/japan-geography/GeographyIslandScene.tsx
• src/components/islands/japan-geography/JapanMiniatureMap.tsx
• src/components/islands/japan-geography/RegionSelector.tsx
• src/components/islands/japan-geography/PrefectureMarker.tsx
• src/components/islands/japan-geography/PrefectureInfoPanel.tsx
• src/components/minigames/geography/GeographyQuiz.tsx
• src/components/minigames/geography/SilhouetteQuiz.tsx
• 對應測試檔案
實作步驟：
1. 使用既有 island registry 註冊地理島。
2. 使用 regions / prefectures 資料產生八地方與 47 markers。
3. 點擊 marker 顯示資訊卡，僅當 specialty shop registry 確認有效才顯示快捷傳送。
4. 實作旅遊願望／方位問答（GeographyQuiz.tsx），連續答對 3 題透過 passport adapter 寫入獨立地理達人御朱印。
5. 實作輪廓剪影猜謎（SilhouetteQuiz.tsx），支援正擺與 0°–360° 隨機旋轉模式，並確保旋轉後不被 SVG 容器裁切。
6. 加入手機觸控與低效能 fallback。
Acceptance Criteria：
• 47 個縣市 marker 可選取，資訊正確，地圖標示「學習用示意地圖」。
• 快捷傳送只顯示於有效特產店，且目的地正確。
• 輪廓剪影猜謎在東京都、香川縣等小面積縣市及隨機旋轉模式下皆清晰可辨且無裁切。
• 連續答對 3 題只解鎖一次地理達人御朱印。
• 手機可操作，無明顯 FPS／記憶體退化，既有 16 島導航回歸測試通過。

PR 3 --- Shrine Island, Ritual Learning & Goshuin Passport

目標： 完成參道場景、參拜禮儀小遊戲、八神社圖鑑、SVG 御朱印與護照整合。
目標檔案：
• src/app/islands/shrine-goshuin/page.tsx
• src/components/islands/shrine-goshuin/ShrineIslandScene.tsx
• src/components/islands/shrine-goshuin/ShrineApproach.tsx
• src/components/islands/shrine-goshuin/ShrineRitualFlow.tsx
• src/components/islands/shrine-goshuin/ShrineSelector.tsx
• src/components/islands/shrine-goshuin/GoshuinPreview.tsx
• src/components/islands/shrine-goshuin/GoshuinCollectionButton.tsx
• src/components/minigames/shrine/TemizuSequence.tsx
• src/components/minigames/shrine/SanpaiSequence.tsx
• src/components/culture/GoshuinSvg.tsx
• src/components/culture/JapaneseDateLabel.tsx
• src/features/culture/date/japaneseEra.ts
• src/tests/culture/goshuin.test.ts
• src/tests/culture/japaneseEra.test.ts
實作步驟：
1. 使用既有 island registry 註冊神社島。
2. 以共用 Low-Poly 模組組成鳥居、手水舍、拜殿、社務所。
3. 建立可重試的手水與一般參拜流程，並為出雲大社等特殊參拜習俗提供例外提示。
4. 依神社資料渲染原創 SVG 御朱印，以 Intl.DateTimeFormat(...).formatToParts()（Asia/Tokyo）取得日本日期並轉令和。
5. 收藏時經 Passport Adapter 寫入護照，具冪等與錯誤回復，UI 明確標示遊戲原創示意。
Acceptance Criteria：
• 參道流程可操作，錯誤可提示重試；特殊神社例外提示明確。
• 八神社介紹與 SVG 樣式正確；2026 顯示令和八年，2019-05-01 邊界正確。
• 重複收藏不產生重複紀錄，既有護照可看到新增項目且原收藏不受影響。
• 桌機、手機與回歸測試通過。

PR 4 --- Traditional Craft Island & Avatar Rewards

目標： 完成三種工藝互動、日語詞彙教學、完成狀態及配件解鎖。
目標檔案：
• src/app/islands/traditional-crafts/page.tsx
• src/components/islands/traditional-crafts/CraftsIslandScene.tsx
• src/components/islands/traditional-crafts/CraftWorkshopSelector.tsx
• src/components/islands/traditional-crafts/MatchaWorkshop.tsx
• src/components/islands/traditional-crafts/IndigoWorkshop.tsx
• src/components/islands/traditional-crafts/WagashiWorkshop.tsx
• src/components/minigames/crafts/MatchaWhiskGame.tsx
• src/components/minigames/crafts/IndigoDyeGame.tsx
• src/components/minigames/crafts/WagashiSculptGame.tsx
• src/components/culture/CraftRewardToast.tsx
• 對應測試檔案
實作步驟：
1. 使用既有 island registry 註冊工藝島。
2. 建立三棟 Low-Poly 工坊，點擊開啟 2D Modal。
3. 抹茶：篩粉 → 按住注水 → 以移動速度與 X／Y 方向折返次數判定刷茶（無計時），全程 Pointer Events 觸控操作。
4. 藍染：兩折法、拖曳綁 1–3 條橡皮筋、按住 0–5 秒控時浸染及 deterministic SVG 花紋。
5. 和菓子：四季主題、畫圈揉捏、三角棒五道壓紋及自由點綴 3 片金箔。
6. 完成後呼叫 Wardrobe Adapter 解鎖正確配件並驗證可實際穿戴，顯示完成提示與換裝台快捷入口。
Acceptance Criteria：
• 三種工藝皆可完成並呈現日語詞彙；滑鼠與觸控均可操作。
• 相同藍染輸入產生相同圖案。
• 三種 craft 對應正確配件 ID 與槽位，並可在既有 360° 換裝台找到並穿戴。
• 重複完成不重複發獎，Adapter 失敗或配件不存在時不顯示領獎成功。
• 全站回歸測試通過。

10. OpenHands 執行守則

每個 PR 開始前：
1. 閱讀本文件與 EXISTING_SYSTEM_AUDIT.md。
2. 檢查 branch、工作目錄與未提交變更，不覆蓋使用者工作。
3. 僅實作該 PR 範圍。
4. 先找現有元件與 API，不複製既有系統。
5. 不得猜測 passport、wardrobe、island registry 欄位或函式名稱。
6. 執行 repository 實際存在的 lint、typecheck、test、build。
7. 若遇到未定義且影響資料相容性的決策，先在 PR 提出問題，不得自行做破壞性決策。
每個 PR 描述必須附：目標與範圍、檔案清單、Adapter 整合方式、測試指令與結果、桌機／手機截圖、已知限制、確認未修改非本 PR 範圍功能。

11. 風險與待確認事項


風險	處理方式
護照不接受非神社御朱印	Adapter 使用明確 source/type，不偽裝成神社
衣櫃沒有預定配件 ID	盤點 registry，新增配件定義或 mapping 並驗證可穿戴
47 縣微縮座標不精準	標示學習用示意地圖
小面積縣市輪廓過小	計算各縣市獨立 SVG viewBox 並驗證縮放比例
Geolonia SVG 授權為 GFDL	固定版本、保留來源與 GFDL 聲明，或取得核准改用 CC0 來源
神社參拜禮儀不同	通用流程與特殊神社例外分開
日文字體授權不明	使用授權明確的自託管字體或系統 fallback
LocalStorage 舊格式不一致	版本化 migration，不覆寫舊 key
行動裝置拖曳不便	提供點選／按鈕替代
3D 場景影響 FPS	動態載入、共用材質、Low-Poly、降級模式

PR 1A 必須確認：
• 16 島 registry API 與 ID。
• 14 特產店實際 ID。
• 護照型別與新增紀錄 API。
• 衣櫃配件 registry、slot 與 unlock API。
• Zustand 或其他 Store 實際使用方式。
• LocalStorage key、版本與 hydration。
• R3F Canvas／場景載入架構。
• lint、typecheck
、test、build 指令。

12. 最終交付定義

五個 PR（1A、1B、2、3、4）全部合併後，玩家可以：
1. 探索八大地方與 47 都道府縣，並前往已存在的特產店，還能挑戰進階「看輪廓猜縣市」。
2. 學習一般參拜禮儀、認識八座神社，將遊戲原創御朱印收藏至既有護照。
3. 完成抹茶、藍染、和菓子體驗並學習相關日語。
4. 將工藝成果轉成 Q 版角色配件，並在既有 360° 換裝台實際穿戴。
5. 重新整理或重新進入網站後，進度仍存在，舊島嶼、護照與衣櫃資料完整。
最終工程原則： 三座文化島嶼是既有太陽島世界的擴充，不是平行系統。跨系統資料交換必須經 Adapter；靜態內容必須資料化；完成狀態必須可測試、可持久化、可冪等重試。

---

## 13. 擴充規格：和風職人體驗島 3D 互動工坊升級（v2.0 體驗強化）

> **背景與目標：** 既有第 7.3 節之職人島小遊戲採用純 2D 俯視畫面，互動與完成後的立體展示感不足。本節規範在不更動 `CRAFTS` 資料契約、日語詞彙教學、獎勵解鎖（`avatarWardrobeAdapter`）與單元測試的前提下，將三項工藝升級為 **3D 互動工坊（Three.js / React Three Fiber）**，導入類似《愛里的心動料理（愛里のわくわく★クッキング）》之「斜角立體特寫、動作節奏特效、3D 成品 360° 鑑賞展示台」體驗。

### 13.1 共通 3D 互動與效能規範（沿用第 6 節預算）
*   **局部 Canvas 隔離：** 僅在開啟該工坊 Modal 時動態掛載輕量 `<Canvas>`（低面數幾何、共計 < 6,000 triangles，關閉即時高解析陰影），關閉 Modal 時必須完整 `dispose` 幾何與材質，避免累積 GPU 記憶體。
*   **跨裝置統一操作：** 互動區必須同時支援滑鼠拖曳與手機直向觸控（`Pointer Events` + `touch-action: none`），3D 旋轉鑑賞與工藝操作手勢不得衝突（操作步驟中鎖定鏡頭，進入「完成鑑賞」步驟後自動解鎖 OrbitControls 360° 旋轉）。
*   **低效能降級（Fallback）：** 若 WebGL 初始化失敗或處於低效能模式，可回退至既有 2D 互動模式完成領獎，確保不阻斷學習與換裝解鎖流程。

---

### 13.2 抹茶點茶 3D 升級規格（`MatchaWhiskGame.tsx`）
*   **目標檔案：** `src/components/minigames/crafts/MatchaWhiskGame.tsx`、`src/components/islands/traditional-crafts/MatchaWorkshop.tsx`
*   **3D 場景與鏡頭：**
    *   採用 **45° 斜角特寫視角** 俯瞰和風木桌上的一隻立體樂燒黑茶碗（Low-Poly 車削幾何）與竹製茶筅（Chasen）。
*   **三階段立體互動流程：**
    1.  **篩粉（`add-powder`）**：茶篩在茶碗上方左右晃動，觸發綠色抹茶粉粒子（`InstancedMesh` / Points）飄落碗底形成粉堆。
    2.  **注熱水（`pour-water`）**：3D 湯杓傾斜倒入熱水，碗內綠色茶湯液面上升，並升起半透明白色熱氣粒子。
    3.  **料理節奏刷茶（`whisk`）**：
        *   保留既有「移動速度與 X／Y 方向折返次數」判定邏輯（不看計時）。
        *   玩家按住指標快速來回刷動時，3D 茶筅同步前後傾斜高速擺動，碗內液面產生波紋，**立體翡翠色綿密泡沫層隨完成度（0% → 100%）逐漸長高覆蓋茶湯**。
        *   節奏達標時在茶碗周圍彈出漫畫風日文擬聲詞特效（`シャカシャカ！`、`ふわふわ！`）。
*   **完成特寫（`completed`）**：鏡頭自動拉近並緩慢環繞茶碗一圈，展示表面綿密茶沫與和風茶托，允許玩家手動拖曳旋轉欣賞並領取「手作抹茶碗」。

---

### 13.3 練切和菓子 3D 升級規格（`WagashiSculptGame.tsx`）
*   **目標檔案：** `src/components/minigames/crafts/WagashiSculptGame.tsx`、`src/components/islands/traditional-crafts/WagashiWorkshop.tsx`
*   **3D 場景與鏡頭：**
    *   木製和菓子作業台中央放置一顆高細分度立體練切麵團（`SphereGeometry` 壓扁變形），鏡頭採 **35° 俯視特寫**。
*   **四階段立體捏塑流程：**
    1.  **選季節（`choose-season`）**：春櫻（粉白漸層）、夏花火（水藍白漸層）、秋楓（橙紅漸層）、冬雪（純白淡藍漸層），即時切換 3D 麵團頂點漸層著色（Vertex Colors）。
    2.  **畫圈揉捏（`shape-dough`）**：沿用既有累計繞行角度判定，3D 麵團隨揉捏進度從不規則起伏平滑收斂為飽滿圓潤的扁球體，木台同步旋轉。
    3.  **三角棒立體壓紋（`press-pattern`）**：玩家從中心向外滑動壓出最多 5 道花瓣溝槽時，**動態修改 3D 網格頂點高度（Vertex Displacement）**，在和菓子表面真實壓出立體凹痕與花瓣稜線，並顯示立體木製三角棒沿路徑滑過。
    4.  **點綴金箔（`add-decoration`）**：點擊或拖曳將 3 片立體金色薄片（帶微弱金屬反光材質）精準貼合在 3D 和菓子表面曲面法線上。
*   **360° 和風漆器展示台（`completed`）**：完成後自動盛裝於和風黑漆木盤上，解鎖全角度 **360° 自由旋轉與縮放鑑賞**，讓玩家多角度欣賞親手壓出的花瓣立體陰影與金箔光澤。

---

### 13.4 藍染體驗 3D 升級規格（`IndigoDyeGame.tsx`）
*   **目標檔案：** `src/components/minigames/crafts/IndigoDyeGame.tsx`、`src/components/islands/traditional-crafts/IndigoWorkshop.tsx`
*   **3D 場景與鏡頭：**
    *   染坊木地板上設置一座立體木箍大染缸（內含深靛藍染液面）與後方竹製晾布架。
*   **四階段沉浸染布流程：**
    1.  **摺布（`fold-fabric`）**：3D 白布塊隨選擇呈現「三角折（立體三角柱）」或「蛇腹折（手風琴波浪褶皺）」幾何造型。
    2.  **綁橡皮筋（`tie-rubber-band`）**：沿用既有 1–3 條橡皮筋拖曳位置、角度與緊度參數，在 3D 摺疊布塊對應位置束上立體橡皮筋環並產生局部向內緊縮變形。
    3.  **按住浸入 3D 染缸（`dye-fabric`）**：
        *   玩家按住布塊往下拖入 3D 染缸液面下，觸發靛藍色液面波紋擴散；按住 0–5 秒期間（2 秒淺藍、4.2 秒深藍），布塊材質顏色即時由純白漸變為深靛藍。
    4.  **展開並掛上 3D 晾布架飄動（`reveal-pattern`）**：
        *   保留既有 deterministic 對稱花紋演算法（`foldType + dyeLevel + 橡皮筋陣列`），將生成的 SVG／Canvas 花紋輸出為 `CanvasTexture`。
        *   拆開橡皮筋後，鏡頭拉遠至染坊竹架，**將這塊帶有玩家專屬花紋的藍染方巾掛上 3D 竹竿，並以簡易正弦波頂點動畫（Wind Sway）隨微風輕輕飄動**，同時支援拖曳旋轉檢視布料正反面與花紋細節。

---

### 13.5 職人島 3D 升級 PR 拆解（PR 5A / 5B / 5C）
為避免單一 PR 修改量過大導致錯誤，必須拆分為三個獨立小 PR 依序合併：
*   **PR 5A（抹茶 3D 料理特寫版）**：僅修改 `MatchaWhiskGame.tsx` 與 `MatchaWorkshop.tsx`。
*   **PR 5B（和菓子 3D 立體壓紋＋360° 展示台）**：僅修改 `WagashiSculptGame.tsx` 與 `WagashiWorkshop.tsx`。
*   **PR 5C（藍染 3D 染缸浸染＋竹架飄動展示）**：僅修改 `IndigoDyeGame.tsx` 與 `IndigoWorkshop.tsx`。
*   **驗收標準**：每個 PR 合併前皆須通過 `npx tsc --noEmit`、`npm run test`（確保 `craftUnlocks.test.ts` 零回歸）與 `npm run build`。


---

## 14. 擴充規格：地理觀光島開源資料補齊、動態題庫與地圖點擊測驗（v2.1 內容與互動升級）

> **背景與目標：** 既有第 7.1 節之地理觀光島僅有 11 筆完整 Mock Data（其餘 36 縣市資訊卡顯示「資料整理中」）、固定 14 題靜態問答，且「純黑剪影猜謎（`SilhouetteQuiz.tsx`）」對學習者難度過高、缺乏空間與文化線索。本節規範在不破壞既有 `PrefectureCultureItem` 契約、Passport Adapter 與單元測試的前提下，導入結構化開源文化資料補齊 47 縣市資訊卡，建立動態多類別題庫生成器，並新增類似《ひなテックGames 都道府県クイズ》之「**看日文漢字＋平假名＋文化線索 → 直接點擊八大地方分色地圖**」互動測驗模式。

---

### 14.1 開源資料與地圖資源清單（含授權與網站前台標示規範）

為符合第 1.2 節「授權合規與可追溯」與第 4.7 節規範，本擴充導入以下開源資料集作為參考與轉譯來源，且**必須在網站前台明確標示來源出處**：

| 資源名稱 | 上游來源 URL | 授權條款 | 在本專案中的用途 |
| :--- | :--- | :--- | :--- |
| **geolonia/japanese-prefectures** | `https://github.com` | **GFDL**（GNU Free Documentation License） | 47 都道府縣 SVG 輪廓向量與八大地方分色互動地圖底圖。 |
| **kijtra/prefectures.json** | `https://github.com` | 開源公開資料（Gist） | 校對 47 都道府縣標準代碼（`01`～`47`）、日文漢字、平假名讀音、八大地方歸屬及**相鄰縣市清單（`neighbors`）**。 |
| **ひなテックGames 都道府県クイズ** | `https://hinata-ya.tech` | 公開教學網頁原始碼參考 | 參考出題分類架構（位置、縣廳、特產、名勝、世界遺產）與日本地方文化知識點，重新編撰為本網站繁體中文＋日語學習資料。 |
| **日本總務省統計局／國土地理院公開數據** | `https://stat.go.jp` / `https://gsi.go.jp` | 政府公開資料（CC BY 4.0 相容） | 補齊 47 都道府縣之縣廳所在地（`capitalJa` / `capitalZh`）、約略面積（`areaKm2`）與人口概數（`populationApprox`）。 |

#### 網站前台來源標示強制規範（UI Attribution）
1. **地理觀光島主畫面與地圖底部：** 必須於地圖容器下方固定顯示可讀之資料來源與授權小字：
   * `學習用示意地圖｜地圖輪廓資料：geolonia/japanese-prefectures (GFDL)｜文化與題庫參考：kijtra/prefectures.json、ひなテックGames 都道府県クイズ及日本政府公開統計資料`
2. **「資料來源與授權說明」彈窗（Credits Modal）：** 在地理島標題列或資訊卡底部提供「資料來源與開源授權」按鈕，點擊後列出上述 4 項來源名稱、完整上游連結與授權說明，確保完全符合開源引用規範。

---

### 14.2 47 都道府縣資料結構擴充（`src/data/culture/prefectures.ts`）

在維持既有 `PrefectureCultureItem` 必填欄位完全向後相容的前提下，於 `src/features/culture/types.ts` 新增以下選填擴充欄位，並將 **全部 47 筆資料填滿（消除所有「資料整理中」空缺）**：

```ts
// src/features/culture/types.ts 新增欄位（向後相容）
export interface PrefectureCultureItem {
  // ...既有欄位維持不變...

  /** 相鄰都道府縣 ID 清單（無陸地相鄰如北海道、沖繩則為空陣列 []），供「鄰縣方位推理題」自動出題使用。 */
  neighbors?: PrefectureId[];
  /** 簡短地理方位線索（例如：「四國地方北東部，面向瀨戶內海」），供地圖點擊測驗「方位與線索」題型使用。 */
  locationHintZh?: string;
  locationHintJa?: string;
}
```

#### 47 縣市資料補齊驗收標準（`src/tests/culture/prefectures.test.ts`）
*   47 筆資料之 `capitalJa`、`capitalZh`、`areaKm2`、`populationApprox`、`neighbors` 皆不可為空或 `undefined`。
*   47 筆資料之 `specialtyFood`、`famousSpots`（每縣至少 1 筆）、`festivals`（每縣至少 1 筆）皆須完整填寫，畫面渲染時不得出現「資料整理中」預設字樣。

---

### 14.3 互動式「日本地圖點擊測驗」與動態題庫規格（取代／升級純剪影猜謎）

保留原有 `GeographyQuiz.tsx` 與 `SilhouetteQuiz.tsx` 作為進階挑戰入口，並新增更直覺、適合日語與地理空間學習的 **地圖點擊測驗元件（`PrefectureMapQuiz.tsx`）**，參考《ひなテックGames 都道府県クイズ》之互動體驗：

#### 1. 畫面版面與回合進度設計
*   **頂部狀態列（4 格資訊卡 ＋ 進度條）：**
    *   `分數（スコア）`｜`經過時間（経過時間）`｜`問題進度（問題 1 / 10 或 20）`｜`最佳紀錄（ベスト）`
    *   下方配置動態進度條，提供明確的單局破關感（支援「10 題快速局」與「20 題完整局」切換，不無限循環）。
*   **題目焦點區：**
    *   上方顯示題型分類標籤（如 `🗺️ 位置與讀音`、`🍜 代表美食`、`⛩️ 名勝與祭典`、`🧭 方位與鄰縣`）。
    *   中央以大字清晰呈現目標題目（例如：**滋賀県** / **しがけん**，或 **牛タン（ぎゅうたん）**）。
*   **互動無標籤分色地圖區：**
    *   使用 `geolonia/japanese-prefectures` 渲染八大地方粉彩分色 SVG 地圖，**作答期間隱藏所有 47 個縣名文字標籤**。
    *   支援滑鼠懸停（Hover）高亮邊框與手機觸控放大／點擊（沖繩與離島區塊加上清晰引導框線，確保手機直向畫面好點擊）。

#### 2. 四大動態題型生成器（`src/data/culture/geographyQuizGenerator.ts`）
不再依賴少數寫死的題目，而是直接從 `PREFECTURES`（47 筆完整資訊卡）動態組裝出 **超過 150+ 題變化題庫**：

| 題型分類標籤 | 出題資料來源欄位 | 題目呈現方式範例 | 互動與日語學習回饋 |
| :--- | :--- | :--- | :--- |
| **`🗺️ 位置與讀音`** | `nameJa` + `reading` | 顯示「**滋賀県**（しがけん）」，請在地圖上點擊位置。 | 點對時播放音效、該縣轉為翠綠色並自動寫入「已探索縣市」；點錯時閃紅燈提示「這是京都府，再試一次！」。 |
| **`🍜 代表美食`** | `specialtyFood` | 顯示「**牛タン**（ぎゅうたん）｜炭烤牛舌」，請點擊產地縣市。 | 答對後顯示完整縣名（宮城県）與美食小百科，強化單字與產地連結。 |
| **`⛩️ 名勝與祭典`** | `famousSpots` / `festivals` | 顯示「**仙台七夕まつり**（せんだいたなばたまつり）」，請點擊舉辦縣市。 | 訓練閱讀日本祭典與名勝漢字讀音，答對可一鍵展開該縣資訊卡。 |
| **`🧭 方位與鄰縣`** | `regionId` + `neighbors` + `capitalJa` | 顯示「位於**東北地方**、縣廳為**仙台市**，與福島縣相鄰的是？」 | 結合八大地方顏色分區與相鄰縣市邏輯推理，答錯時在地圖上閃爍提示相鄰縣位置作為線索。 |

#### 3. 既有剪影猜謎（`SilhouetteQuiz.tsx`）難度優化
針對既有 `SilhouetteQuiz.tsx` 過難的問題進行體驗微調：
*   **移除技術除錯字串：** 隱藏畫面上原本顯示給開發者看的 `原 viewBox 0.88×0.70`、`外接框已擴張，不會裁切` 等字樣，改為簡潔的**動態指北針圖示（🧭 N）**（旋轉模式下指北針同步旋轉提供方位線索）。
*   **增加「漸進式線索按鈕（不扣分）」：** 提供「提示 1：所屬八大地方」、「提示 2：代表美食／名勝關鍵字」、「提示 3：形狀聯想日語（`silhouetteHintJa`）」三個按鈕，降低盲猜挫敗感。

---

### 14.4 地理島資料與測驗升級 PR 拆解（PR 6A / 6B / 6C）
為維持穩定開發節奏，本擴充拆分為三個獨立 PR 依序合併：
*   **PR 6A（47 都道府縣開源資料補齊與來源授權標示）**：
    *   擴充 `types.ts`（新增 `neighbors`、`locationHintZh`），補齊 `prefectures.ts` 全部 47 縣市之縣廳、面積、人口、美食、名勝、祭典與鄰縣資料，消除所有「資料整理中」。
    *   於地理島地圖下方與資訊卡新增開源資料來源標示與授權說明彈窗，並更新 `prefectures.test.ts` 驗證 47 筆資料完整性。
*   **PR 6B（動態多領域題庫生成器與互動地圖點擊測驗 `PrefectureMapQuiz.tsx`）**：
    *   實作 `geographyQuizGenerator.ts`（支援 4 大題型動態出題，共 150+ 題變化）與 `PrefectureMapQuiz.tsx`（頂部 4 格計分與進度條、無標籤分色地圖點擊判定、答錯提示與答對自動解鎖地理護照探索紀錄）。
    *   串接既有 `useCultureProgress` 與地理達人御朱印解鎖條件。
*   **PR 6C（剪影猜謎 UI 淨化與漸進式線索優化）**：
    *   清理 `SilhouetteQuiz.tsx` 畫面上的 `viewBox` 技術除錯文字，加入動態指北針與 3 段式文化／地方提示按鈕，確保手機與桌機體驗流暢並通過全站回歸測試。
---

### 14.5 縣市資訊卡（`PrefectureInfoPanel.tsx`）UI 排版、字體與手機版優化

針對既有縣市資訊卡出現的「括號斷行錯位」、「中日文重複顯示」及手機版版面狹窄問題，本節規範一併納入 `PR 6A` / `PR 6C` 進行視覺重構：

#### 1. 修正文字並排與括號斷行破裂（消除 `（` 單獨換行）
*   **日文與讀音排版改用 `<ruby>` 或 Flex 膠囊並排：**
    *   嚴禁將括號 `（` 與 `）` 拆成跨行區塊元素。
    *   名稱與平假名讀音統一採用標準日語振假名標籤 `<ruby>松島<rt>まつしま</rt></ruby>`，或使用 `inline-flex flex-wrap items-baseline gap-x-1.5` 並搭配 `whitespace-nowrap` 讓讀音膠囊（如 `まつしま`）完整顯示於日文名稱右側或正上方，絕不出現孤立括號換行。
*   **智慧去重顯示（Deduplication）：**
    *   當 `nameJa === nameZh` 或 `capitalJa === capitalZh` 時（例如「東北地方」、「仙台市」），**僅顯示單一標題，不重複渲染兩次相同文字**。
    *   移除「祭典與文化」分頁底部多餘的重複「地方」區塊（頂部已有地方標籤）。
*   **分項卡片化呈現：**
    *   「美食與名勝」與「祭典與文化」中的每個項目改為獨立的微圓角內嵌小卡（`bg-white/60 rounded-xl p-3`），將日文名稱（含讀音）、中文譯名與一句話簡介分層排列，提升閱讀呼吸感。

#### 2. 日文與繁體中文字體（Typography）階層調整
*   **字體家族設定：** 資訊卡與測驗介面導入清晰的日繁雙語無襯線字體堆疊（優先使用專案自託管或系統原生高可讀字體，如 `'Noto Sans JP', 'Noto Sans TC', 'Hiragino Sans', 'PingFang TC', sans-serif`），避免日文假名與繁體中文混排時出現字高跳動或預設明朝體過細的問題。
*   **字級與字重階層：**
    *   縣市主標題（日文漢字）：`text-2xl font-bold tracking-wide text-stone-800`
    *   平假名讀音：`text-sm font-medium text-amber-800/90`
    *   分區小標題（如「代表美食」、「名勝」）：`text-xs font-semibold tracking-wider text-stone-500 uppercase`
    *   內文說明：`text-sm leading-relaxed text-stone-700`（確保行高至少 `1.6`）。

#### 3. 手機版（Mobile `< 768px`）專屬互動與版面規範
*   **手機版底部抽屜（Bottom Sheet）模式：**
    *   桌機版維持右側固定資訊卡片；**手機版點擊縣市 Marker 時，改由螢幕下方滑出圓角底部抽屜（最高佔螢幕高度 `65vh`，支援內部平滑捲動 `overflow-y-auto` 與頂部拖曳指示條）**，避免資訊卡遮住整張日本地圖或被擠壓成極窄欄位。
*   **觸控熱區與分頁按鈕優化：**
    *   三大分頁按鈕（`基本情報`、`美食與名勝`、`祭典與文化`）與「前往特產店」按鈕高度至少 `44px`（符合行動端無障礙觸控標準），防止手指誤觸。
*   **地圖點擊測驗（`PrefectureMapQuiz.tsx`）手機適配：**
    *   手機直向螢幕下，頂部 4 格狀態卡改為 `2×2` 緊湊網格排列，將更多垂直空間留給互動日本地圖；針對東京、香川、大阪、沖繩等小面積縣市，擴大 SVG 隱形點擊感應熱區（`pointer-events` 透明外擴邊框），確保手機單手拇指點擊精準不誤判。

### 14.6 規格修訂：正名並同步最新 14 座主題學習島傳送連動

*   **名詞與 UI 正名：** 原規格書中之「既有特產店（`hasSpecialtyShop` / `specialtyShopId`）」實際對應網站既有之**主題日語學習島嶼**（非商業販售商店）。UI 顯示文案統一正名為：**「此縣市設有主題學習島」**，按鈕文字改為**「前往〔島嶼名稱〕（〔景點名稱〕）→」**，避免玩家誤以為是購物商店。
*   **同步最新島嶼城鎮分布（修正舊版京都重複問題）：**
    *   依據最新《群島快速傳送門》設定，更新 `src/data/culture/prefectures.ts` 中各縣市與既有島嶼之連動對照（特別補上新調整至**福井縣**的「原因與理由島」、**石川縣**的「敬語與正式書面島」、**大分縣**的「授受與使役被動島」，並移除已遷移出京都的舊連動）。
    *   若單一縣市對應多座島嶼（如北海道對應「形容詞花園島」與「四季彩・網美運河長島」），資訊卡下方可支援渲染多個島嶼傳送按鈕。





## 授權紅線補充（2026-12-23）

- Geolonia 日本地圖為 GFDL 授權（衍生自維基百科日本地圖，部分離島如小笠原諸島有省略），不是 MIT，不得誤標。
- 正式合併地圖資料前，需確認 GFDL 再散布條款合規，或改用完全寬鬆授權替代圖資：日本國土地理院（GSI）開放資料（頁尾標註「出典：国土地理院」）、CC0 / MIT 的 Japan GeoJSON（例如 dataofjapan/land）。
- 給 OpenHands 的指令須加：地圖輪廓資料不可使用 GFDL 授權的 Geolonia 檔案，請改用 CC0 / MIT 授權的日本行政區 GeoJSON 或國土地理院資料並標註來源（除非站長另行核准 GFDL 合規方案）。
