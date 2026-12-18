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

## 7. PR 2 實作紀錄（Geography Island・Quiz・Silhouette）

### 7.1 路由與入口

- 沿用既有 `src/app/island/[islandId]/page.tsx`，以 `if (islandId === 'japan-geography')` 分流到 `GeographyIslandPage`；**沒有**建立 `src/app/islands/...` 平行路由（見 `EXISTING_SYSTEM_AUDIT.md` §2）。
- 地理島以 `next/dynamic({ ssr: false })` 載入，避免 three.js 被打包進其他 16 座島的 route bundle（`/island/[islandId]` 首屏 JS 維持 71.1 kB）。
- 註冊：`src/data/islands.ts` 新增 `region: 'culture'`、`landmarkType: 'japan-map'`；文化三島只在彼此之間以木橋串聯（地理島 ↔ 神社島 ↔ 職人島），不與任何文法島相連；`src/types/index.ts` 擴充 `LandmarkType` 與 `Island.region` union。
- 主世界：`WorldScene` 新增 `japan-map` 地標（木座 + 4 座分色小島 + 迷你鳥居）；首頁導覽新增「🏯 文化」篩選；`/progress` 新增「文化探索群島」分組。

### 7.2 微縮地圖幾何（不新增 runtime 依賴）

- `src/features/culture/svg/prefectureGeometry.ts`：把既有 `prefectureShapes.ts` 的 path 字串解析成環（`parsePathRings`），提供 `parseViewBox`、`rotatePoint`、`expandViewBoxForRotation`、`viewBoxCenter`。純函式、無 DOM 依賴，供 3D 與驗證腳本共用。
- `miniatureGeometry.ts`：以單一仿射換算（`VIEWBOX_SCALE`）把 47 縣投影到 `24 × 28` 的世界座標，保留每個縣的 `viewBox` 比例；marker 取「環的面積加權質心」，並保證落在自身 bounds 內（驗證腳本會逐縣檢查）。
- `JapanMiniatureMap`（「開始學習」頁）：明亮白天版地圖，每個縣一個平面 `ShapeGeometry` 疊在淺藍海洋上，八大地方共用 8 個粉彩 `MeshStandardMaterial`（不隨元件重建），選取／聚焦時只切換 material 參考；縣界合併成單一 `LineSegments`。外部 3D 島嶼的全像投影仍由 `CultureLandmarks` 獨立繪製。
- 幾何預算：47 縣共 4,000 餘頂點（上限 8,000），47 個 marker 各為低面數大頭針（圓球針頭 + 金屬針 + 地面陰影 + 透明命中球），針頭材質與幾何為模組層級共用；`raycaster` 只對 marker 命中球與「點海面取消選取」的平面生效，不攔截 2D UI。

### 7.3 縣市資訊卡與特產店

- `PrefectureInfoPanel` 顯示日文名／讀音／中文名／八大地方／代表美食／名勝／關鍵字，掛載時呼叫 `markPrefectureExplored`。
- 「前往特產店」按鈕同時要求 `hasSpecialtyShop` 為 true **且** `specialtyShopId` 能通過 `findIslandShop()`；京都府多店以 `getSpecialtyShopIslandIds()` 列出並逐筆驗證。
- 傳送流程沿用既有商店：`/?shop=<islandId>` 深連結，由首頁 `useEffect` 讀取後開啟 `ShopModal` 並立即清除 query，不新增第二套商店 registry。

### 7.4 雙模式挑戰

- `GeographyQuiz`：題庫依 `specs/GUIDELINES.md` 重寫為「決定性線索 + 同級干擾項 + 逐項比較詳解」；連續答對 3 題呼叫 `recordGeographyAnswer`（更新 streak）與 `collectGeographyMasterGoshuin`（寫入 `geography-master-goshuin`）。
- 御朱印冪等：`useCultureProgress` 以 `shrineId` 去重，重複達標只回 `already-collected`，`jli-progress.culturalGoshuin` 永遠只有一筆。
- `SilhouetteQuiz`：以各縣獨立 `viewBox` 渲染純色 SVG；職人模式 0°–360° 隨機旋轉，外接框由 `expandViewBoxForRotation()` 依「旋轉後四角」重算並加 2% padding，`preserveAspectRatio` 保持完整不裁切；答對顯示 `silhouetteHintJa` 形狀聯想。

### 7.5 驗證

```bash
npm run verify:culture   # PASS: 1712/1712 checks passed
npx tsc --noEmit         # 0 error
npm run build            # 9/9 靜態頁
```

新增驗證：47 縣地形與 marker（唯一、落在自身 bounds、最密間距 > 0.3）、地形頂點預算、47 縣 × 10 個角度（0/15/45/90/137/180/225/270/315/359）旋轉後所有頂點仍在 viewBox 內、0°/360° 保持原 viewBox。

### 7.6 與 PRD 的偏差

| 項目 | PRD 原文 | 實作 | 理由 |
| :--- | :--- | :--- | :--- |
| 地理島入口 | 可能暗示獨立 route | 既有 `/island/[islandId]` 動態路由 | 遵循 `EXISTING_SYSTEM_AUDIT.md`，不建立平行 app tree |
| 主世界「制霸」分母 | 全部非隱藏島 | 只計有 `ISLAND_TOTALS` 的島 | 地理島以景點打卡／文化進度呈現，不參與文法測驗制霸 |
| 手機資訊卡 | 未指定 | 選取後自動捲到資訊卡 | 手機為單欄，避免點擊後誤以為沒反應 |

## 8. PR 3 實作紀錄（Shrine Island・Ritual Learning・Goshuin Passport）

### 8.1 路由、島嶼註冊與 BGM

- 於 `src/data/islands.ts` 註冊 `shrine-goshuin`（`region: "culture"`、`landmarkType: "shrine-goshuin"`、座標 `[-40, 0, -34]`），並新增跨海橋 `japan-geography → shrine-goshuin`；主世界沿用既有 `WorldScene` 的 landmark switch 新增低面數鳥居、拜殿與櫻花石燈籠。
- 頁面沿用既有 `/island/[islandId]` 動態路由：`page.tsx` 以 `next/dynamic({ ssr: false })` 載入 `ShrineIslandPage`，不建立 `src/app/islands/*` 平行 tree。
- 不新增任何音檔：BGM 由既有 `BgmManager` 的 `islands` 場景播放；手水、拍手、搖鈴、蓋章皆呼叫 `src/utils/soundEffects.ts` 既有函式（`playIslandTap`、`playKarutaHit`、`playUiClick`、`playKarutaVictory`、`playDangoChime`）。

### 8.2 參道 3D 場景（`ShrineIslandScene`）

- 共用 `MeshStandardMaterial`（`flatShading`、`opacity 0` 的隱形點擊材質）與低面數幾何體（`box`／`cylinder`／`cone`／`icosahedron`／`sphere`），縱向動線：入口鳥居 → 手水舍 → 拜殿（賽錢箱、鈴緒、注連繩）→ 社務所；兩側櫻花樹、石燈籠與境內玉垣。
- 點擊站點用 raycast 命中隱形 `mesh`，呼叫 `onSelectStation` 同步右側參道面板；`OrbitControls` 限制俯仰角與距離，`canvasDpr` / `canvasGl` 沿用既有品質設定。
- Modal（參拜流程、御朱印預覽）開啟時 `active=false`，`Canvas` 切換為 `frameloop="never"` 並關閉 `OrbitControls`，避免背景持續渲染。

### 8.3 參拜禮儀流程（`TemizuSequence` / `SanpaiSequence`）

- 站點資料集中在 `src/data/culture/shrineRituals.ts`：`SHRINE_STATIONS`（4 站）、`TEMIZU_STEPS`（左手 → 右手 → 漱口 → 立起勺子）、`SHRINE_RITUAL_VARIANTS` 與 `getSanpaiSteps()`（賽錢 → 搖鈴 → 二拜 → 二拍手 → 許願 → 一拜）。
- 出雲大社以 `clapCount: 4` 覆寫並帶 `noteZh`；`isSanpaiVariantException()` 讓 UI 顯示例外提示，預設流程明示「一般神社常見流程」。
- 順序錯誤不阻斷：由神職人員 NPC 提示「現在先做哪一步」，按鈕維持可重試；賽錢 5 円標註「ご縁」諧音趣味，並聲明非強制、不保證願望實現。

### 8.4 御朱印 SVG 與令和日期

- `buildGoshuinScene()` 產生白名單化的純資料場景（`rect`／`path`／`circle`／`text`），顏色須為 `#RRGGBB`、`stampShape` 僅限 `GOSHUIN_STAMP_SHAPES`，未知值直接丟 `RangeError`；`serializeGoshuinScene()` 自行轉義 `& < > " '`，全程不使用 `dangerouslySetInnerHTML`。
- `GoshuinSvg` 以 React 元素渲染同一份場景；字體採 `"Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif`，未自託管字型時由系統明朝體 fallback。
- 日期一律經 `toReiwaLabel()`（`Intl.DateTimeFormat("ja-JP-u-ca-japanese")` + `Asia/Tokyo`）：`2019-04-30T15:00:00Z` → 令和元年五月一日、`2026-12-17` → 令和八年十二月十七日、早於令和 → 「令和以前」。
- 御朱印畫面固定標示「遊戲原創示意，非神社官方授與品」。

### 8.5 護照整合與 `/progress` 集章牆

- 收藏走 `useCultureProgress().collectGoshuin(shrineId)` → `passportAdapter.addGoshuin()`；以 `shrineId` 去重，重複收藏回 `already-collected` 且不寫入第二筆，寫入失敗時按鈕顯示可重試訊息。
- `selectors.ts` 新增 `getGoshuinDisplayItem()`，同時解析八社與 PR 2 的 `geography-master-goshuin`（`source` 明確區分 `culture-island` / `geography-master`，不偽裝成神社御朱印）。
- `/progress` 新增「文化御朱印收藏」牆：獨立預覽每枚 SVG、顯示令和收藏日期，點擊可放大檢視；原 18 島集章牆不受影響。

### 8.6 驗證

```bash
npx tsc --noEmit         # 0 error
npm run verify:culture   # PASS: 1877/1877 checks passed
npm run build            # 9/9 靜態頁；/island/[islandId] First Load JS 71.2 kB
```

新增驗證（§12–§14）：參道與手水順序、一般／出雲拍手次數、例外標記、八社 SVG 的 viewBox／逐字題字／無 `script`／無事件屬性／無 `foreignObject`、八份 SVG 互不相同、惡意標題轉義、非法顏色與印形被拒、八社逐筆收藏與重複收藏冪等（8 次寫入後維持 8 筆，地理達人另計第 9 筆）。

### 8.7 與 PRD 的偏差

| 項目 | PRD 原文 | 實作 | 理由 |
| :--- | :--- | :--- | :--- |
| 頁面路徑 | `src/app/islands/shrine-goshuin/page.tsx` | 既有 `/island/[islandId]` 動態路由 + `dynamic({ ssr: false })` | 遵循 `EXISTING_SYSTEM_AUDIT.md` §2，不建立平行 app tree |
| 測試檔 | `src/tests/culture/*.test.ts` | `scripts/verify-culture-data.mts`（`npm run verify:culture`） | 專案沒有 test runner，沿用 PR 2 的驗證腳本 |
| 音效 | 未指定 | 重用 `soundEffects.ts` 既有合成音 | 不新增外部音檔，符合音效規範 |

## 9. PR 4 實作紀錄（Traditional Craft Island・Minigames・Avatar Rewards）

### 9.1 路由、島嶼註冊與音效

- `src/data/islands.ts` 新增 `traditional-crafts`（`region: "culture"`、`landmarkType: "craft-workshops"`、座標 `[-40, 0, -68]`），並新增跨海橋 `shrine-goshuin → traditional-crafts`；主世界 `WorldScene` 的 landmark switch 新增低面數竹林茶室、染坊與町家菓子屋。
- 頁面沿用既有 `/island/[islandId]` 動態路由：`page.tsx` 以 `next/dynamic({ ssr: false })` 載入 `CraftsIslandPage`，不建立 `src/app/islands/*` 平行 tree；`/island/[islandId]` 首屏 JS 維持 71.3 kB。
- 不新增任何音檔：BGM 由既有 `BgmManager` 的 `islands` 場景播放；加粉、注水、綁橡皮筋、壓紋、完成等回饋全部呼叫 `src/utils/soundEffects.ts` 既有函式（`playIslandTap`、`playUiClick`、`playDangoChime`、`playBeatHit`、`playKarutaVictory`）。

### 9.2 Low-Poly 工坊場景（`CraftsIslandScene`）

- 三棟工坊：竹林茶室（石基、木柱、茅草錐頂、竹叢與茶碗）、木造染坊（染甕、晾布架與三色藍布）、町家菓子屋（格子拉門、暖簾、招牌與練切展示櫃）。
- 模組層級共用材質、低面數幾何；點擊以 `opacity 0` 的隱形命中柱體 raycast，`OrbitControls` 限制俯仰角與距離；任一工坊 Modal 開啟時 `active=false`，`Canvas` 切換 `frameloop="never"`。
- 工坊位置與名稱集中在 `src/data/culture/craftWorkshops.ts`，3D 場景與 2D 入口卡共用同一份資料。

### 9.3 三種工藝小遊戲（滑鼠＋觸控替代）

- 純邏輯抽到 `src/features/culture/crafts/`，React 只負責渲染與輸入；驗證腳本直接驅動同一份函式。
- `MatchaWhiskGame`：加粉 → 注熱水 → 刷茶。力道閒置時指數回落到基線 0.35（低於綠色區間 0.45–0.78），因此必須維持約 0.4–1.0 秒一次的節奏；累計綠色區間 5 秒完成。滑鼠可按住上下刷動，手機可用「節奏點擊」按鈕或鍵盤 Space／Enter。
- `IndigoDyeGame`：三角折／蛇腹折 → 綁橡皮筋（依折法 3／4 圈）→ 點一下浸染、再點一下取出（<1.2 秒視為沒吃色，3 秒淺藍、6 秒深藍）→ 展開 SVG。花紋由 `buildIndigoPattern()` 產生，種子取自「折法 + 量化後的染色深淺 + 橡皮筋數」，同輸入必得同圖案。
- `WagashiSculptGame`：四季主題（春櫻／夏花火／秋楓／冬雪）→ 沿虛線軌跡塑形（滑鼠拖曳命中最近節點，或直接點選節點）→ 選壓紋 → 點金箔位置或按鈕撒滿 3 片 → 完成。四季的節點、壓紋與金箔位置全部資料化。

### 9.4 換裝台免費解鎖與冪等

- `completeCraftWithStore()`（`src/features/culture/crafts/craftCompletion.ts`）是唯一完成流程：`useCultureProgress().completeCraft()` 與驗證腳本共用它。
- 流程：未知工藝 → `unknown-craft`；已完成 → `already-completed`（不重複授予）；配件不在 `COSMETIC_ITEMS` → `missing-avatar-item`；Adapter 授予失敗 → `grant-rejected`；成功才寫入 `completedCraftIds`／`unlockedRewardIds`。
- 授予走既有 `useProgress().grantCosmetic()`（僅接受 `eventLimited` 道具，不扣金幣、不繞過金幣經濟）；對應 `matcha → pet:matcha-bowl`、`indigo → outfit:indigo-dye-haori`、`wagashi → headwear:sakura-wagashi`。
- `CraftRewardToast` 只在 Adapter 回報成功時顯示「已解鎖」，並提供「前往換裝台」按鈕；按鈕以 `/?customize=1` 深連結直接開啟既有 360° 換裝台 Modal（首頁讀取後立即清除 query）。失敗時顯示原因並可重試，不會誤顯示領獎成功。

### 9.5 驗證

```bash
npx tsc --noEmit         # 0 error
npm run verify:culture   # PASS: 1987/1987 checks passed
npm run build            # 9/9 靜態頁；/island/[islandId] First Load JS 71.3 kB
```

新增驗證（§15–§16）：工藝島註冊與跨海橋、三棟工坊資料；抹茶綠色區間邊界、閒置不累計、穩定節奏可完成、亂刷太快／太慢不完成；藍染 3／6 秒分級、相同輸入逐位元相同、不同折法／深淺不同、三角折旋轉 180° 與蛇腹折上下鏡射對稱、座標落在畫布內；和菓子四季節點、拖曳命中、重複點擊不重複計算、壓紋與金箔上限；`completeCraftWithStore` 三種工藝首次解鎖、重複完成不重複授予、配件不存在／授予被拒不標記完成。

### 9.6 與 PRD 的偏差

| 項目 | PRD 原文 | 實作 | 理由 |
| :--- | :--- | :--- | :--- |
| 頁面路徑 | `src/app/islands/traditional-crafts/page.tsx` | 既有 `/island/[islandId]` 動態路由 + `dynamic({ ssr: false })` | 遵循 `EXISTING_SYSTEM_AUDIT.md` §2，不建立平行 app tree |
| 獎勵配件 ID | `avatar_prop_matcha_bowl`／`avatar_accessory_indigo_scarf`／`avatar_head_sakura_wagashi` | `pet:matcha-bowl`／`outfit:indigo-dye-haori`／`headwear:sakura-wagashi` | PR 1B 已對齊既有換裝台 registry 與三個槽位 |
| 測試檔 | `src/tests/culture/*.test.ts` | `scripts/verify-culture-data.mts`（`npm run verify:culture`） | 專案沒有 test runner，沿用 PR 2／PR 3 的驗證腳本 |
| 藍染圖案輸入 | foldType + dyeDuration | foldType + 量化後的深淺（3 秒／6 秒）＋橡皮筋數 | 避免 3001ms 與 3002ms 產生不同圖案，重播仍可重現 |
| 抹茶力道 | 按住或上下刷動維持綠色區間 | 上下刷動／節奏點擊皆為脈衝，力道會回落到基線 | 純加成模型會一路飽和到上限，無法穩定停在區間 |
