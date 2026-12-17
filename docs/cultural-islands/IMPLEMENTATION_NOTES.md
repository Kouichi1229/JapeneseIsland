# PR 1B 實作筆記：Culture Datasets, SVG Shapes, Adapters & Persistence

> 對應 PRD v1.1 §9 PR 1B。本 PR 只新增資料、型別契約、Adapter 與持久化層，**不建立任何頁面、不註冊島嶼、不改動既有遊玩流程**。

## 1. 本次交付檔案

| 檔案 | 角色 |
| :--- | :--- |
| `src/data/culture/regions.ts` | 8 地方與 47 縣歸屬 |
| `src/data/culture/prefectures.ts` | 47 縣文化資料 + `PREFECTURE_SHOP_ISLAND_IDS` |
| `src/data/culture/prefectureShapes.ts` | 47 縣輪廓向量（產生檔，勿手改） |
| `src/data/culture/shrines.ts` | 8 座神社與原創御朱印樣式 |
| `src/data/culture/crafts.ts` | 3 種工藝（slot 對齊既有換裝台） |
| `src/data/culture/geographyQuiz.ts` | 14 題地理挑戰題庫 |
| `src/features/culture/selectors.ts` | 唯讀查詢與有效性檢查 |
| `src/features/culture/date/japaneseEra.ts` | 令和年號轉換 |
| `src/features/culture/adapters/passportAdapter.ts` | 御朱印護照 Adapter（純邏輯） |
| `src/features/culture/adapters/avatarWardrobeAdapter.ts` | 換裝台 Adapter（純邏輯） |
| `src/features/culture/persistence/cultureStorage.ts` | `jli-culture-progress` 讀寫 |
| `src/features/culture/persistence/cultureMigration.ts` | schema 正規化與容錯 |
| `src/features/culture/hooks/useCultureProgress.ts` | UI 唯一入口（注入既有 `useProgress`） |
| `scripts/generate-prefecture-shapes.mjs` | 輪廓向量產生器（可重現） |
| `scripts/verify-culture-data.mts` | 資料與契約驗證腳本 |

既有檔案僅做「擴充」，沒有改寫既有邏輯：

- `src/features/culture/types.ts`：`CraftRewardSlot` 改為 `headwear`／`outfit`／`pet`；新增 Adapter 與 hook 介面；`GoshuinInput.imageSvg` 改為選用。
- `src/features/culture/constants.ts`：`CRAFT_REWARD_SLOTS` 同步三槽位；`PREFECTURE_SHAPE_SOURCE` 改為 Natural Earth（Public Domain）。
- `src/types/index.ts`：新增 `CharacterHeadwear`／`CharacterOutfit`／`CharacterPet` 各一個活動限定值，與 `UserProgress.culturalGoshuin?`。
- `src/data/cosmetics.ts`：新增 3 件 `eventLimited` 道具與 `EVENT_LIMITED_COSMETIC_IDS`。
- `src/components/world/CharacterModel.tsx`：補上新頭飾／羽織／茶碗精靈的 mesh 分支。
- `src/hooks/useProgress.ts`：新增 `grantCosmetic`、`collectCulturalGoshuin`；`purchaseCosmetic` 拒絕活動限定道具。
- `package.json`／`tsconfig.json`：新增 `verify:culture` 腳本與 devDependency `tsx`，`tsconfig` 的 `include` 加入 `**/*.mts`。

## 2. 地圖向量：來源、授權與轉換

### 2.1 為何不用 geolonia/japanese-prefectures

PR 1A 盤點發現該專案以 GFDL 授權，但 repository 內沒有 LICENSE 檔、README 也沒指定 GFDL 版本。GFDL 的衍生檔（改作後的 SVG）仍受 GFDL 拘束，對本專案的散布條件不明確，因此改用授權最寬鬆的來源。

### 2.2 採用的來源

| 項目 | 值 |
| :--- | :--- |
| 資料集 | Natural Earth 10m Admin 1 – States, Provinces |
| 檔案 | `geojson/ne_10m_admin_1_states_provinces.geojson`（約 40 MB，不進版控） |
| 授權 | **Public Domain**（<https://www.naturalearthdata.com/about/terms-of-use/>） |
| 下載 | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson` |
| 產生指令 | `node scripts/generate-prefecture-shapes.mjs <geojson 路徑>` |
| 產物 | `src/data/culture/prefectureShapes.ts`（47 筆、約 80 KB、5,017 個頂點） |

Public Domain 不要求署名，但為了可追溯性，每筆 `PrefectureShape.sourceAttribution` 仍保留來源字串；`constants.ts` 的 `PREFECTURE_SHAPE_SOURCE` 記錄完整出處。**不得把這批資料標成 MIT 或 GFDL。**

### 2.3 轉換規則（與產生器一致）

1. 只取 `adm0_a3 === "JPN"` 的 47 筆，用 ISO 3166-2（`JP-01`…`JP-47`）對應專案 `PrefectureId`。
2. 投影：`x = lon × cos35°`、`y = 46 − lat`，取 2 位小數。等距圓柱近似，只為視覺輪廓，**不是精確測繪**。
3. 離島取捨：
   - 面積 < 全縣 1%（沖繩 2%）的環直接捨棄（礁岩、小島）。
   - 面積 ≥ 主島 25% 的主要離島一律保留（如石垣島、對馬）。
   - 其餘需距主島 ≤ 1.6 倍主島對角線；沖繩不設距離上限（島鏈本身即輪廓特徵）、鹿兒島放寬至 4 倍（含奄美群島）、東京收緊至 0.6 倍（只留本土）。
4. Douglas–Peucker 簡化，起始 tolerance 0.006°，必要時遞增到單縣 ≤ 240 個頂點。
5. 每縣用**自己的點集**計算 bbox，再加 10% padding 產生獨立 `viewBox`。東京、香川、大阪等小縣因此自動放大，不會被全日本框壓成小點。

### 2.4 已知限制（必須在 UI 標示「學習用示意地圖」）

- Natural Earth 把**奄美群島畫在沖繩縣**，本專案依實際行政歸屬改歸鹿兒島縣（產生器 `isAmamiGroup`）。
- 東京都的伊豆群島、小笠原群島不在輪廓內（避免主島被壓縮）；長崎、鹿兒島、沖繩保留主要離島。
- 精度 2 位小數（約 1 km）＋ 簡化，縣界不精確，不可作為行政界線或面積依據。
- `MAP_DISCLAIMER_ZH`（「學習用示意地圖」）必須顯示在地理島畫面。

## 3. 架構決策

### 3.1 Adapter 是純邏輯，React 只負責注入

`createPassportAdapter(store)` / `createAvatarWardrobeAdapter(store)` 不 import React、不碰 `localStorage`，store 由呼叫端提供。`useCultureProgress()` 是唯一把它們接到 `useProgress()` 的地方，因此：

- UI 只呼叫 `useCultureProgress()`，符合 PRD §5.3。
- 驗證腳本可以在 Node 直接測 Adapter 的冪等性，不需要 jsdom。
- Adapter 以 store 的「寫入／授予」回傳值為準，**不在寫入後立刻讀回驗證**：React 的 `setState` 是非同步的，立即讀回會拿到舊狀態而誤報失敗。驗證腳本用「拒絕寫入」的假 store 覆蓋 `write-failed`／`grant-rejected` 分支。

### 3.2 御朱印沿用既有 `jli-progress`

- `UserProgress` 新增選用欄位 `culturalGoshuin?: GoshuinRecord[]`；舊存檔沒有此欄位時視為空陣列，`importProgress`／`save` 都會補 `?? []`。
- 寫入一律經 `useProgress().collectCulturalGoshuin`（依 `shrineId` 冪等），`passportAdapter` 不另存一份。
- 地理達人御朱印使用獨立 ID `geography-master-goshuin` 與 `source: "geography-master"`，不佔用 8 座神社的額度（PRD §5.4 第 8 點）。Adapter 會擋下「source 與 ID 不符」的寫入。

### 3.3 換裝台：三槽位與免費解鎖

- slot 只有 `headwear`／`outfit`／`pet`；PRD 初稿的 `head`／`neck`／`handheld` 已移除（既有換裝台沒有這些槽位）。
- 對應：`wagashi → headwear:sakura-wagashi`、`indigo → outfit:indigo-dye-haori`、`matcha → pet:matcha-bowl`。
- 三件道具都標 `eventLimited: true`；`purchaseCosmetic` 直接拒絕，`grantCosmetic` 也只接受 `eventLimited` 道具，避免繞過金幣經濟。
- `unlockItem` 是冪等的：已解鎖回 `{ ok: true, reason: "already-unlocked" }`，不重複授予。

### 3.4 文化進度存於獨立 key

- `jli-culture-progress`（`CULTURE_STORAGE_KEY`），與既有 `jli-progress` 分離；文化進度壞掉不會拖垮既有存檔，反之亦然。
- `migrateCultureProgress` 對壞 JSON、缺 `schemaVersion`、未知版本、非法縣市／工藝 ID、重複御朱印都會回退或清洗並回報診斷，不拋例外。
- 連續答對數（streak）只存在記憶體，`geographyQuizBestStreak`／`silhouetteQuizBestStreak` 才是持久化欄位。

### 3.5 特產店 ID 對齊真實島嶼

`prefectures.ts` 的 `specialtyShopId` 一律填既有 `islandShops` 的島嶼 ID（例：京都 → `kana-island`），不是縣市 ID。京都府有 4 間店，完整清單放 `PREFECTURE_SHOP_ISLAND_IDS`，查詢用 `getSpecialtyShopIslandIds()`，它會再用 `findIslandShop()` 驗證，確保傳送連結 100% 有效。

## 4. 驗證方式

專案沒有測試框架，本 PR 以 `tsx`（devDependency，僅開發期使用，不進 bundle）執行驗證腳本：

```bash
npm run verify:culture   # PASS: 906/906 checks passed
npx tsc --noEmit         # 0 error
npm run build            # 9/9 靜態頁，路由表與 PR 1A 相同
```

驗證涵蓋：47 縣與 8 地方一致性、47 筆輪廓一對一與座標落在 `viewBox` 內、小縣獨立放大、特產店 ID 可解析（14 間店）、神社／工藝／題庫契約、令和邊界（2019-04-30 23:59 JST 必須丟 `RangeError`）、Adapter 冪等與錯誤碼、持久化與遷移容錯。

> 注意：`npm run build` 的 bundle 沒有變大，因為文化島頁面尚未建立，資料檔目前沒有被任何 route import。

## 5. 與 PRD 的偏差（依 §8.4 先記錄）

| 項目 | PRD 原文 | 實作 | 理由 |
| :--- | :--- | :--- | :--- |
| 工藝獎勵槽位 | `head`／`neck`／`handheld` | `headwear`／`outfit`／`pet` | 對齊既有換裝台，避免新增不存在的槽位 |
| 獎勵道具 ID | 未指定 | `headwear:sakura-wagashi` 等 3 個 registry ID | 必須是既有 `COSMETIC_ITEMS` 可解析的 ID |
| `collectGoshuin` 回傳 | `{ ok: boolean }` | `{ ok: boolean; reason?: string }` | 需要區分 `already-collected`／`before-reiwa` |
| `imageSvg` | `addGoshuin` 必填 | 選用，且不持久化 | `GoshuinRecord` 沒有 SVG 欄位；御朱印由 `goshuinStyle` 決定性重繪 |
| 地圖來源 | geolonia GFDL | Natural Earth Public Domain | 避開無 LICENSE 檔的 GFDL 風險（見 §2） |
| 座標 | PRD 範例值 | 等距圓柱網格統一換算 | 範例值彼此矛盾（北海道在青森以西），改用一致布局 |
| `tsx` | 未提及 | 新增 devDependency | 讓驗證腳本可執行；僅開發期，不影響 runtime |

## 6. PR 2 待辦（不在本 PR）

1. 在 `src/data/islands.ts` 註冊三座文化島，並擴充 `LandmarkType` union。
2. 用 `getPrefectureShape()` 建立地理島微縮地圖與輪廓剪影題。
3. 建立御朱印 SVG 元件（`goshuinStyle` → 決定性 SVG），接上 `collectGoshuin`。
4. 建立工藝步驟 UI，完成後呼叫 `completeCraft`。
5. 在 `src/app/layout.tsx` 的 `<details className="license-box">` 加入 Natural Earth 授權條目。
