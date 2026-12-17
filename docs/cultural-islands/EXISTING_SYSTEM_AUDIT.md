# EXISTING_SYSTEM_AUDIT｜既有系統盤點（PR 1A）

- **對應規格：** `specs/PRD_CULTURE_ISLANDS.md` v1.1 §2（盤點 8 項）、§4.7（地圖授權）、§9 PR 1A
- **盤點基準 commit：** `3e02389`（`main`，Merge pull request #29）
- **盤點日期：** 2026-12-17
- **盤點方式：** 逐一閱讀 repository 實際檔案（不使用推測）；地圖授權段落另外實際抓取上游 repository 的 `README.md` 與 `map-full.svg` 驗證。
- **本 PR 範圍：** 僅新增本文件與 `src/features/culture/types.ts`、`src/features/culture/constants.ts`；**未修改任何既有功能、資料、Store、路由或樣式**。

> 本文件只記錄「現在真實存在什麼」。凡規格要求但 repository 不存在的 API，一律標記為 **GAP**，並在 §12 提出相容方案；不以假成功 stub 代替。

---

## 0. 結論摘要

| # | 盤點項目 | 結論 |
| :-- | :--- | :--- |
| 1 | 套件版本 | Next.js 14.2.35（App Router）、React 18.3.1、R3F 8.18、drei 9.122、three 0.187、TypeScript 5.7。**沒有 Zustand**、**沒有測試框架**、**沒有 ESLint 設定**。 |
| 2 | App Router 位置 | `src/app/`（單一 app tree，路徑別名 `@/* → src/*`）。島嶼頁面只有動態路由 `/island/[islandId]`，**沒有** `/islands/*` 目錄。 |
| 3 | 16 島 registry | `src/data/islands.ts` 的靜態陣列 `islands: Island[]`。**沒有 register/unregister API**，導覽靠 `islands.find` + `Link`。 |
| 4 | 14 特產店 ID | `src/data/islandShops.ts`，以 **`islandId`**（島嶼 ID）為 key，共 14 筆。**沒有縣市 ID 對應**，PRD §4.3 範例的 `specialtyShopId: "hokkaido"` 在既有 registry **不存在**（GAP）。 |
| 5 | 御朱印護照 | **不存在**。現有 `/progress` 的「御朱印集章牆」是由 quiz 掌握度即時推導的 16 島島章，沒有收藏紀錄、沒有日期、沒有 SVG、沒有新增 API（GAP）。 |
| 6 | 換裝台 | `src/data/cosmetics.ts`；slot 為 `headwear` / `outfit` / `pet`（+ `hairStyle` / `hairColor`），**沒有 `neck`、`handheld`**；3 個 craft reward ID 皆不存在；**沒有免費解鎖 API**（只有需扣金幣的 `purchaseCosmetic`）（GAP）。 |
| 7 | R3F 架構 | 主世界 Canvas 在 `src/app/page.tsx`，場景組裝在 `WorldScene.tsx`；主題 day/sunset/night 決定光源；DPR/GL 由 `utils/canvasQuality.ts` 依手機降級。 |
| 8 | 指令 | `dev` / `build` / `start` / `import:open-data` / `icons:normalize`。typecheck = `npx tsc --noEmit`。**沒有 lint 腳本、沒有 test 腳本**。 |

**跨模組三個關鍵限制（後續 PR 必讀）**

1. **狀態不是全域 Store：** `useProgress()` 是「每個呼叫端各自一份 `useState`」的 hook，寫入時同步 `localStorage`，但**沒有** Context／Zustand／`storage` 事件同步。任何 Adapter 都不能從 React 外部取得這份 state（§9）。
2. **既有 LocalStorage key 一律 `jli-*` 前綴、kebab-case、無 `schemaVersion` 欄位**（§10）。PRD §5.6 建議的 `japanese-island:culture-progress` 與既有慣例衝突，本 PR 決議改用 `jli-culture-progress` 並在 §12 記錄偏差理由。
3. **地圖向量上游是 GFDL，且幾何是 `<polygon points>`、每縣 `<g>` 帶 `translate()`**（§11）。PR 1B 不能直接複製貼上當成 `<path d>`，必須轉換並套用 transform。

---

## 1. `package.json`：Next.js／R3F／Three.js／Zustand／測試工具版本

檔案：`package.json`（無 lockfile 以外的工具設定）

| 類別 | 套件 | 版本 |
| :--- | :--- | :--- |
| Framework | `next` | `14.2.35` |
| UI | `react` / `react-dom` | `18.3.1` |
| 3D | `three` | `^0.187.0` |
| 3D | `@react-three/fiber` | `^8.18.0` |
| 3D | `@react-three/drei` | `^9.122.0` |
| 圖示 | `lucide-react` | `^1.91.0` |
| 型別 | `typescript` | `^5.7.3` |
| 型別 | `@types/react` / `@types/node` / `@types/three` | `^18.3.32` / `^20.19.43` / `^0.187.0` |
| 樣式 | `tailwindcss` / `postcss` / `autoprefixer` | `^3.4.17` / `^8.5.35` / `^10.7.1` |
| 狀態管理 | **Zustand** | **未安裝**（`dependencies` 無 `zustand`，程式碼亦無引用） |
| 測試 | **Jest / Vitest / Testing Library / Playwright** | **未安裝**（`devDependencies` 無任何測試套件） |
| Lint | **ESLint** | **未安裝、無 `.eslintrc*`／`eslint.config.*`、無 `lint` script** |

`scripts`（實際內容）：

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "import:open-data": "node scripts/import-open-data.mjs",
  "icons:normalize": "node scripts/normalize-app-icons.mjs"
}
```

其他設定：

- `tsconfig.json`：`strict: true`、`noEmit: true`、`moduleResolution: "bundler"`、`paths: { "@/*": ["src/*"] }`、`include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]`。
- `next.config.mjs`：`const nextConfig = {}`（無任何 plugin、無 `basePath`）。
- `tailwind.config.ts`：content 只掃 `./src/**/*.{js,ts,jsx,tsx,mdx}`，theme 無擴充。
- 既有程式碼 **大量使用 `src/app/globals.css` 手寫 class**，Tailwind 只用於少數 grid utility（例：`/progress` 的 `grid grid-cols-2 gap-3`）。

**對文化島的意義：** 新模組應維持「不新增依賴」；`@/` 別名可用，但既有檔案彼此多用相對路徑 import（兩種寫法並存）。

---

## 2. App Router 實際位置與島嶼路由規範

App Router 根目錄：`src/app/`

| 路由 | 檔案 | 型態 | 說明 |
| :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Client Component（`'use client'`） | 3D 群島主世界、島嶼預覽、商店 Modal、換裝 Modal、傳送門、每日漂流瓶 |
| `/island/[islandId]` | `src/app/island/[islandId]/page.tsx` | Client Component | 單島學習頁（文法圖鑑／測驗／歌牌），以 `useParams()` 取得 `islandId` |
| `/progress` | `src/app/progress/page.tsx` | Client Component | 冒險者護照、16 島御朱印集章牆、存檔匯出／匯入 |
| `/review` | `src/app/review/page.tsx` | Client Component | 錯題複習本 |
| `/manifest.webmanifest` | `src/app/manifest.ts` | Route handler | PWA manifest |
| 其他 | `src/app/layout.tsx`、`globals.css`、`icon.png`、`apple-icon.png` | — | 全域 layout、導覽列、頁尾授權宣告 |

**島嶼路由規範（現況）**

- 島嶼頁面是**單一動態路由**，不是每島一個資料夾：`/island/kana-island`、`/island/particle-island`……
- 島嶼 ID 必須存在於 `islands` 陣列，否則頁面顯示「找不到島嶼」（`if (!island) return ...`）。
- 島嶼頁面的 `grammarByIsland` / `quizzesByIsland` 是**手動維護的 `Record<string, ...>`**；沒有資料的島（例：`photogenic-canal-island`、`karaoke-island`）仍可開啟頁面，但文法／測驗清單為空。
- **沒有 `/islands/...` 目錄**，PRD §3 的 `src/app/islands/{japan-geography,shrine-goshuin,traditional-crafts}/page.tsx` 屬於新增路徑，**不會**與既有路由衝突（既有動態路由是 `/island/[islandId]` 單數）。

**與文化島的整合建議（不屬於本 PR 實作）：** 三座新島可選擇
(a) 沿用動態路由 `/island/japan-geography`（需要在島嶼頁加入新分支與資料來源），或
(b) 新增 `/islands/japan-geography` 等專用路由（PRD §3 形式）。
兩者皆可；**不可**另建第二套島嶼導覽 registry。決策留待 PR 2 於 PR 說明中確認。

---

## 3. 16 座島嶼的 registry、ID、進入／返回導航 API

### 3.1 registry 檔案與型別

- 檔案：`src/data/islands.ts`
- 匯出：`export const islands: Island[]`、`export const islandBridges: [string, string][]`
- 型別：`src/types/index.ts` 的 `interface Island`

`Island` 實際欄位：

```ts
interface Island {
  id: string;
  name: string;
  region: 'foundation' | 'semantic' | 'secret';
  subtitle: string;
  description: string;
  themeColor: string;
  radius?: number;
  position: [number, number, number];
  landmarkType: LandmarkType;
  landmarkName: string;
  season: IslandSeason;        // 'spring' | 'summer' | 'autumn' | 'winter'
  prefecture: string;          // 顯示字串，例如 '京都府・伏見'
  spots: IslandSpot[];         // { id, name, description, offset: [x, z], kind }
  hidden?: boolean;            // 無橋秘境，只能由港口傳送陣進入
  alwaysUnlocked?: boolean;    // 預設開放的無橋島
  shape?: 'round' | 'canal';
  size?: [number, number];
}
```

**沒有** `registerIsland()`、`getIsland()`、`islandById` Map 等 API；消費端一律 `islands.find((x) => x.id === id)` 或 `islands.map(...)`。`WorldScene.tsx` 內部自建 `islandById`（`new Map`）僅為效能用途，不對外匯出。

### 3.2 16 個真實島嶼 ID（依陣列順序）

| # | ID | 名稱 | region | hidden | 有特產店 |
| :-: | :--- | :--- | :--- | :-: | :-: |
| 1 | `kana-island` | 五十音初心島 | foundation | | ✅ |
| 2 | `particle-island` | 助詞航道島 | foundation | | ✅ |
| 3 | `verb-island` | 動詞鍛造島 | foundation | | ✅ |
| 4 | `adjective-island` | 形容詞花園島 | foundation | | ✅ |
| 5 | `reason-island` | 原因與理由島 | semantic | | ✅ |
| 6 | `contrast-island` | 逆接與讓步島 | semantic | | ✅ |
| 7 | `time-island` | 時間與契機島 | semantic | | ✅ |
| 8 | `condition-island` | 假設與條件島 | semantic | | ✅ |
| 9 | `conjecture-island` | 推測與傳聞島 | semantic | | ✅ |
| 10 | `extent-island` | 極限與強調島 | semantic | | ✅ |
| 11 | `voice-island` | 授受與使役被動島 | semantic | | ✅ |
| 12 | `onomatopoeia-island` | 擬聲擬態詞島 | semantic | | ✅ |
| 13 | `keigo-island` | 敬語與正式書面島 | semantic | | ✅ |
| 14 | `n1-challenge-island` | N1～N5 綜合試煉神殿 | semantic | | ✅ |
| 15 | `photogenic-canal-island` | 四季彩・網美運河長島 | secret | ✅ `hidden` + `shape: 'canal'` | ❌ |
| 16 | `karaoke-island` | 演歌與 J-POP 歌姬・歌王島 | secret | ✅ `hidden` + `alwaysUnlocked` | ❌ |

共 **16** 座；`ISLAND_TOTALS`（`src/data/cosmetics.ts`）只涵蓋前 14 座（有測驗的島）。

### 3.3 進入／返回導航 API（實際簽名）

全部位於 `src/app/page.tsx` 與 `WorldScene.tsx` 的 props，**沒有**獨立 navigation module：

| 行為 | 實作 | 簽名／用法 |
| :--- | :--- | :--- |
| 選取島嶼（預覽 + 相機聚焦 + 記錄已造訪） | `page.tsx` `select` | `select(id: string)`：`setSelected(id)`、`setFocus(island.position)`、寫入 `jli-visited-islands` |
| 進入島嶼漫遊（3D 步行） | `page.tsx` `enterWalk` | `enterWalk(id: string)`：傳給 `WorldScene` 的 `onEnterWalk` |
| 返回群島地圖 | `page.tsx` `exitWalk` | `exitWalk()`：清除 `walkIslandId` |
| 前往學習頁（換頁） | JSX | `<Link href={`/island/${current.id}`}>`（僅非 hidden 島顯示） |
| 島嶼頁返回 | `island/[islandId]/page.tsx` | `<Link href="/" className="back-link">← 返回群島地圖</Link>` |
| 3D 內點擊島嶼 | `WorldScene` prop | `pick: (id: string) => void`（實際綁定 `select`） |
| 傳送門（跨島快速移動） | `WorldScene` prop | `onOpenPortal: () => void` → `setPortalOpen(true)` |
| 商店開啟 | `WorldScene` prop | `onOpenShop: (islandId: string) => void` → `setShopIslandId` |

秘境鎖定判斷（`page.tsx`）：

```ts
const isIslandLocked = (island: Island) =>
  Boolean(island.hidden) && !island.alwaysUnlocked && !secretUnlocked;
```

`secretUnlocked` 由 `utils/canalIsland.ts` 的 `canalUnlockStatus(progress)` 三選一條件推導，並以 `jli-canal-island-unlocked = '1'` 永久保存。

**對文化島的意義：** 新島若要出現在主世界，必須新增 `islands` 陣列項目（含 `landmarkType`——目前 `LandmarkType` union 沒有地理／神社／工藝專用值，需擴充或沿用現有值），並在 `WorldScene` 的 `IslandView` 提供對應地標；這些都屬 PR 2 之後範圍。

### 3.4 GAP：島嶼 ID 命名慣例與 PRD 建議值衝突

- 既有 16 個島嶼 ID **全部**以 `-island` 結尾（`kana-island` … `karaoke-island`）。
- PRD §3 建議新島使用 `japan-geography`、`shrine-goshuin`、`traditional-crafts`（**無** `-island` 後綴），但同時要求「若舊 registry 有固定命名規則，以舊規則為準，禁止建立第二套導覽 registry」。
- 這是需要維護者裁決的命名決策（`japan-geography` vs `japan-geography-island`），**本 PR 不在 `constants.ts` 寫死島嶼 ID**，以免把未定案的命名變成契約。PR 2 必須在 PR 說明記錄最終選擇，並同步更新本文件。

---

## 4. 14 縣市特產店的真實 ID 清單與傳送 API

### 4.1 registry

- 檔案：`src/data/islandShops.ts`
- 匯出：
  - `islandShops: IslandShop[]`（14 筆）
  - `shopByIslandId: Record<string, IslandShop>`（`Object.fromEntries`）
  - `findIslandShop(islandId: string): IslandShop | undefined`
  - `findSouvenir(id: string): { shop, souvenir } | undefined`
  - `SHOP_COSMETIC_IDS: string[]`、`SOUVENIR_IDS: string[]`

```ts
interface IslandShop {
  islandId: string;           // ← 真實 key 是「島嶼 ID」，不是縣市 ID
  shopName: string;
  prefecture: string;         // 顯示字串，例：'京都府・伏見'
  tagline: string;
  boothStyle: 'shrine' | 'snow' | 'modern';
  cosmetic: { id; kind: 'headwear' | 'outfit'; value; label; icon; price; description };
  souvenir: { id; name; kana; romaji; chineseName; emoji; price; description; exampleJa; exampleZh };
}
```

### 4.2 14 筆真實 ID

| # | `islandId`（key） | `prefecture` 顯示字串 | cosmetic id | souvenir id |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `kana-island` | 京都府・伏見 | `headwear:fushimi-fox-mask` | `souvenir:kitsune-senbei` |
| 2 | `particle-island` | 廣島縣・宮島 | `headwear:momiji-hairpin` | `souvenir:shamoji` |
| 3 | `verb-island` | 兵庫縣・姬路 | `headwear:shirasagi-kabuto` | `souvenir:tamatsubaki` |
| 4 | `adjective-island` | 北海道・富良野 | `headwear:lavender-wreath` | `souvenir:melon-soft` |
| 5 | `reason-island` | 京都府・洛北 | `outfit:gold-haori` | `souvenir:gold-matcha` |
| 6 | `contrast-island` | 奈良縣・奈良市 | `headwear:deer-antler` | `souvenir:shika-senbei` |
| 7 | `time-island` | 埼玉縣・川越 | `headwear:edo-tenugui` | `souvenir:imo-koi` |
| 8 | `condition-island` | 岐阜縣・白川鄉 | `outfit:shirakawa-cloak` | `souvenir:snow-dome` |
| 9 | `conjecture-island` | 東京都・台場 | `headwear:silver-goggles` | `souvenir:hachitama-model` |
| 10 | `extent-island` | 富山縣・立山黑部 | `headwear:snow-beanie` | `souvenir:raicho` |
| 11 | `voice-island` | 京都府・嵐山 | `headwear:bamboo-hat` | `souvenir:take-yokan` |
| 12 | `onomatopoeia-island` | 神奈川縣・箱根 | `outfit:hakone-yukata` | `souvenir:kuro-tamago` |
| 13 | `keigo-island` | 京都府・宇治 | `headwear:eboshi` | `souvenir:uji-gyokuro` |
| 14 | `n1-challenge-island` | 靜岡縣・富士山 | `headwear:fuji-goraiko-crown` | `souvenir:fuji-yokan` |

### 4.3 「傳送 API」實況

**沒有** 任何 `openShop(islandId)`、`teleportToShop(prefectureId)` 或 URL query 參數 API。實際只有兩條 UI 路徑：

1. **主世界：** `page.tsx` `setShopIslandId(id)` → `const shop = shopIslandId ? findIslandShop(shopIslandId) ?? null : null` → `<ShopModal shop={shop} ... />`。也就是**只對 `shopByIslandId` 存在的 key 生效**，其他 ID 直接 `null`（Modal 不渲染）。
2. **島嶼頁：** `island/[islandId]/page.tsx` `const shop = findIslandShop(islandId)`；存在時顯示「🏪 逛當地名產店」按鈕 → `setShopOpen(true)`。

`ShopModal`（`src/components/shop/ShopModal.tsx`）是純呈現元件：

```ts
interface ShopModalProps {
  shop: IslandShop | null;
  coins: number;
  unlockedSet: Set<string>;
  purchasedSouvenirIds: string[];
  onClose: () => void;
  onBuyCosmetic: (id: string, price: number) => boolean;
  onBuySouvenir: (id: string, price: number) => boolean;
  onEquip: (kind: 'headwear' | 'outfit', value: string) => void;
}
```

### 4.4 GAP：PRD 範例的 `specialtyShopId` 不存在

PRD §4.3 範例寫 `specialtyShopId: "hokkaido"`、`"tokyo"`、`"kanagawa"`、`"kyoto"`、`"hiroshima"`、`"okinawa"`。
**這 6 個字串在 `islandShops` 全部查不到**（registry key 是島嶼 ID）。若直接照抄，PR 2 的「前往特產店」快捷會全部失效或永遠不顯示。

**相容方案（PR 1B/2 實作，需在 PR 說明確認）：** 在 `src/data/culture/prefectures.ts` 的 `specialtyShopId` 一律填**島嶼 ID**（真實 registry key），並保留一份「47 縣 → 島嶼 ID」的明確 mapping 表；`hasSpecialtyShop` 必須以 `findIslandShop(specialtyShopId) !== undefined` 為準，禁止只寫死 boolean。

依 `prefecture` 顯示字串可推出的對應關係：14 筆特產店分佈在 **11 個都道府縣**（京都府 4 店，其餘 10 縣各 1 店），其餘 36 縣無特產店：

| 都道府縣 ID | 對應島嶼 ID（特產店 key） |
| :--- | :--- |
| `kyoto` | `kana-island`（伏見）、`reason-island`（洛北）、`voice-island`（嵐山）、`keigo-island`（宇治）— 4 店，需擇一或全部列出 |
| `hiroshima` | `particle-island` |
| `hyogo` | `verb-island` |
| `hokkaido` | `adjective-island` |
| `nara` | `contrast-island` |
| `saitama` | `time-island` |
| `gifu` | `condition-island` |
| `tokyo` | `conjecture-island` |
| `toyama` | `extent-island` |
| `kanagawa` | `onomatopoeia-island` |
| `shizuoka` | `n1-challenge-island` |

> 注意：`prefecture` 是自由字串（`'京都府・伏見'`），不是結構化欄位，因此 mapping 只能由人工維護一次並以測試鎖定；不可在 runtime 以字串模糊比對猜測。

---

## 5. 御朱印護照的型別、Store、持久化 key、新增紀錄方法

### 5.1 結論：**不存在**御朱印收藏護照

全 repository 搜尋 `御朱印` / `goshuin` / `passport`：

- `御朱印` 只出現在 `src/app/progress/page.tsx`（標題、稱號「御朱印收藏家」、集章牆文案）。
- `passport` 只出現在 CSS class（`.passport-hud`、`.passport-stat`）與文案「冒險者護照」，是**學習進度 HUD**，與神社御朱印無關。
- **沒有** `GoshuinRecord`、`goshuinRecords`、`PassportStore`、`addGoshuin()`、`collectGoshuin()` 等任何型別或函式。

### 5.2 現在真正存在的「御朱印集章牆」是什麼

檔案：`src/app/progress/page.tsx`（純 Client Component，無獨立 store）

- 資料來源：`useProgress()` 的 `UserProgress`
- 島章判定（`stamped`）：
  - 有測驗的 14 島：`earnedBadgeIslandIds.includes(island.id)`（該島全部測驗答對時由 `markQuiz` 寫入）
  - 無測驗的 2 座秘境島：`island.spots` 全部出現在 `visitedSpotIds`
- **完全即時推導**，不保存任何「御朱印紀錄」：沒有神社 ID、沒有收藏時間、沒有日期標籤、沒有 SVG、沒有 `designVersion`。
- 因此**不能**當作 PRD §5.4 的護照使用，也不能把「島章」誤標成神社御朱印（PRD §5.4 第 8 點要求地理達人御朱印使用獨立 ID／source）。

### 5.3 既有「護照／進度」持久化實況

| 項目 | 實值 |
| :--- | :--- |
| Store 形式 | React hook `useProgress()`（`src/hooks/useProgress.ts`），`useState<UserProgress>` + `useRef` 鏡像 |
| 主要 key | `jli-progress`（JSON，`UserProgress`） |
| 次要 key | `jli-character`（只存 `appearance`，向後相容用鏡像） |
| 版本欄位 | **無** `schemaVersion`；只有 `updatedAt: string`（ISO） |
| 讀取時機 | `useEffect(..., [])`（client only） |
| 寫入方式 | 每個 action 內 `save(updater)`：同步 `localStorage.setItem` |
| 損壞處理 | `try/catch` 後回退 `initial`（無診斷輸出） |
| 匯出／匯入 | `exportProgress()`、`exportSaveCode()`（`JLI1-` + base64）、`importProgress(raw)` |

`UserProgress` 實際欄位（`src/types/index.ts`）：

```ts
interface UserProgress {
  completedGrammarIds: string[];
  completedQuizIds: string[];
  incorrectQuizIds: string[];
  earnedBadgeIslandIds: string[];
  visitedSpotIds: string[];
  coins: number;
  unlockedCosmetics: string[];
  purchasedSouvenirIds: string[];
  appearance: CharacterAppearance;
  dailyBottleCompletions: number;
  updatedAt: string;
}
```

### 5.4 GAP 與相容方案（不在本 PR 實作）

- **GAP-1：** 沒有可包裝的護照 Store／API。PRD §5.2 的 `PassportAdapter.addGoshuin()` 無既有實作可 wrap。
- **GAP-2：** `UserProgress` 沒有御朱印欄位。
- **選項 A（建議，PR 3 實作）：** 在 `UserProgress` **新增選用欄位** `goshuinRecords?: GoshuinRecord[]`（既有 key `jli-progress` 不變、舊存檔缺欄位時視為 `[]`），`useProgress` 新增 `collectGoshuin(record)`，並在 `/progress` 顯示。優點：真正沿用「既有護照」，不新增第二套收藏；缺點：需動 `src/types/index.ts` 與 `useProgress.ts`（屬 PR 3 範圍，本 PR 不動）。
- **選項 B：** 另開 `jli-culture-goshuin` key。**不建議**——會變成平行收藏系統，違反 PRD §5.1「護照為唯一擁有者」。
- **GAP-3：** `PassportAdapter.addGoshuin(): Promise`（PRD 原文無泛型）→ 實作時明確定義為 `Promise<{ ok: true } | { ok: false; reason: string }>`，不得回傳假成功。
- **GAP-4：** 地理達人御朱印需要獨立 ID／source；既有系統完全沒有對應概念，PR 2 必須以 `GEOGRAPHY_MASTER_GOSHUIN_ID`（已定義於 `src/features/culture/constants.ts`）與 `source: "geography-master"` 寫入，且不得佔用八神社 ID。

---

## 6. 換裝台配件 registry、slot 名稱、解鎖與穿戴 API

### 6.1 registry 與 slot

檔案：`src/data/cosmetics.ts`

```ts
interface CosmeticItem {
  id: string;                                  // 例 'headwear:eboshi'、'outfit:gold-haori'、'pet:shiba'
  category: 'headwear' | 'outfit' | 'pet';     // ← 真正的 slot 名稱
  value: string;                               // 對應 CharacterAppearance 欄位的值
  label: string;
  icon: string;
  unlockHint: string;
  starter?: boolean;
  shopIslandId?: string;                       // 商店商品才有
}
```

`CharacterAppearance`（穿戴狀態，存於 `jli-progress.appearance` 與 `jli-character`）：

```ts
interface CharacterAppearance {
  headwear: CharacterHeadwear;   // 'none' | 'straw-hat' | ... | 'fuji-goraiko-crown'（共 20 值）
  hairStyle: CharacterHairstyle; // 'short' | 'bob' | 'ponytail' | 'double-bun'
  hairColor: CharacterHairColor; // 'chestnut' | 'charcoal' | 'milk-tea' | 'sakura'
  outfit: CharacterOutfit;       // 'indigo-haori' | ... | 'hakone-yukata'（共 9 值）
  shirtColor: string;            // 由 shirtColorForOutfit(outfit) 推導
  pet: CharacterPet;             // 'none' | 'shiba' | 'rabbit' | 'seagull' | 'kitsune'
}
```

**slot 對照 PRD `CraftRewardSlot`（`head` / `neck` / `handheld`）：**

| PRD slot | 既有 slot | 可行性 |
| :--- | :--- | :--- |
| `head` | `headwear` | ✅ 可直接對應（需新增 headwear 值 + 3D mesh） |
| `neck` | **不存在** | ❌ 需新增 slot（`CharacterAppearance.neck`）、registry category、`CharacterModel` 繪製與 UI fieldset |
| `handheld` | **不存在** | ❌ 同上（且需處理與既有手持物件的渲染衝突） |

### 6.2 三個 craft reward ID 是否存在

| PRD `avatarItemId` | 既有 registry | 結論 |
| :--- | :--- | :--- |
| `avatar_prop_matcha_bowl` | 查無 | **GAP**（需新增） |
| `avatar_accessory_indigo_scarf` | 查無 | **GAP**（需新增） |
| `avatar_head_sakura_wagashi` | 查無 | **GAP**（需新增） |

既有 ID 命名慣例是 `"<category>:<value>"`（例：`headwear:eboshi`、`outfit:gold-haori`）。PRD 的 `avatar_*` 命名與慣例不一致，建議 PR 4 在 adapter 內做明確 mapping（例 `avatar_head_sakura_wagashi → headwear:sakura-wagashi`），並同步在 `CharacterHeadwear` union、`Headwear` 元件 `switch`（`src/components/world/CharacterModel.tsx` 第 119 行起）新增對應 mesh；**只寫入字串不會顯示，也不算解鎖成功**。

### 6.3 解鎖與穿戴 API（實際簽名）

全部來自 `src/hooks/useProgress.ts`：

| 行為 | API | 備註 |
| :--- | :--- | :--- |
| 查詢是否已解鎖 | `progress.unlockedCosmetics.includes(id)` | 消費端常見 `new Set(progress.unlockedCosmetics)` |
| 購買解鎖 | `purchaseCosmetic(id: string, price: number): boolean` | **需金幣**；`id` 必須存在於 `COSMETIC_ITEMS`，否則 `false` |
| 穿戴 | `setAppearance(appearance: CharacterAppearance)` | 全物件覆寫 |
| 商店購買＋穿戴 | `ShopModal` 的 `onBuyCosmetic` / `onEquip` | `onEquip` 只處理 `'headwear' \| 'outfit'` |
| 題目／里程碑解鎖 | `markQuiz()` 內部 `RARE_UNLOCK_ORDER`、`claimDailyBottleReward()` | 無公開的「免費發放指定配件」API |
| ID 正規化 | `normalizeCosmeticId(id)`（舊 `shirt:#xxxxxx` → `outfit:*`） | `mergeUnlocked()` 每次寫入都套用 |
| 型別守衛 | `isHeadwearValue`、`isOutfitValue`、`isPetValue`、`isHairstyleValue`、`isHairColorValue` | 值必須存在於 registry |
| 顯示名稱 | `findCosmeticLabel(id)` | 找不到回傳原 id |

### 6.4 GAP：沒有 `unlockItem()` 免費解鎖 API

PRD §5.2 要求 `AvatarWardrobeAdapter.unlockItem(itemId): Promise`。既有系統唯一能「新增到 unlockedCosmetics」的公開路徑是 `purchaseCosmetic`（要扣金幣、且必須在 `COSMETIC_ITEMS` 內）。工藝獎勵不應扣金幣。

**相容方案（PR 4 實作，需在 PR 說明確認）：**
1. 在 `useProgress` 新增 `grantCosmetic(id: string): boolean`（冪等、不扣幣、仍驗證 registry 存在）。
2. 在 `src/features/culture/adapters/avatarWardrobeAdapter.ts` 以「注入的 store 存取器」包裝：`isUnlocked` → `unlockedCosmetics.includes`、`unlockItem` → `grantCosmetic`、`getUnlockedItemIds` → 回傳陣列。
3. 因為 `useProgress` 是 hook（非 module-level store），adapter 必須由 React 層注入（例如 `useAvatarWardrobeAdapter()` 回傳以 `useProgress()` 建構的物件），**不可**在 adapter 內直接讀寫 `localStorage` 複製一份邏輯。
4. 穿戴驗證：`setAppearance` 後由 `CharacterModel` 實際渲染；若新增 slot，需同步 `CharacterCustomizerModal` 的 fieldset 與 CSS。

---

## 7. R3F Canvas、相機、光源、材質與場景載入架構

### 7.1 Canvas 佈局

| Canvas | 位置 | 何時存在 |
| :--- | :--- | :--- |
| 主世界 | `src/app/page.tsx`（`<Canvas shadows frameloop={worldFrameloop} ...>`） | `/` 且非 2D 列表、非漫遊中 |
| 島嶼漫遊 | `src/app/page.tsx`（第二個 `<Canvas>`，`IslandWalkScene`） | `walkIsland` 存在且非運河／歌牌秘境 |
| 運河島 | `src/components/world/CanalIslandWalk.tsx`（自帶 Canvas／場景） | `walkIsland.id === 'photogenic-canal-island'` |
| 歌牌巨蛋 | `src/components/world/KaraokeLoungeScene.tsx` / `KaraokeIslandWalk.tsx` | `walkIsland.id === 'karaoke-island'` |

主世界與漫遊 Canvas 是**條件式互斥渲染**（同一時間只有一個在 DOM），沒有兩個全螢幕 Canvas 互相覆蓋——符合 PRD §6.2 的要求，新島應沿用此模式。

### 7.2 主 Canvas 參數（實值）

```tsx
<Canvas
  shadows
  frameloop={overlayOpen || pageHidden ? 'never' : 'always'}
  dpr={canvasDpr(mobile)}          // 手機 [1, 1.25] / 桌機 [1, 1.5]
  gl={canvasGl(mobile)}            // 手機 { alpha:true, antialias:false, powerPreference:'low-power' }
  camera={{
    position: mobile ? [0, 72, 200] : [0, 62, 180],
    fov: mobile ? 50 : 48,
  }}
>
```

- `mobile` 來自 `src/hooks/useMobileViewport.ts`：`matchMedia('(max-width: 767px), (pointer: coarse)')`。
- `overlayOpen` 為任一 Modal／漫遊開啟時為 `true` → `frameloop='never'`（省電、避免背景運算）。
- 漫遊 Canvas：`camera={{ position: [0, 7, 12], fov: 46 }}`。

### 7.3 光源與主題

`WorldScene.tsx`（約 1257–1410 行）：

```tsx
const colors = theme === 'night'
  ? { sky:'#8da4e0', ground:'#2d365c', ambient:0.25, directional:0.8 }
  : theme === 'sunset'
    ? { sky:'#ffe0b4', ground:'#a37972', ambient:0.5, directional:1.4 }
    : { sky:'#e5faff', ground:'#a4b990', ambient:0.65, directional:2.5 };

<fog attach="fog" args={[night ? NIGHT_FOG : sunset ? '#ed9a9d' : '#d8eef5', 110, 260]} />
<SkyDome theme={theme} />
<hemisphereLight args={[colors.sky, colors.ground, 1.7]} />
<ambientLight intensity={colors.ambient} />
{/* 全場景唯一的投影光源 */}
<directionalLight castShadow position={[-10, 20, 10]} intensity={colors.directional}
  color={night ? '#cfe0ff' : sunset ? '#ffc08b' : '#fff4dc'}
  shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
{theme === 'night' && <pointLight ref={nightLight} color={NIGHT_AMBER} intensity={1.7} distance={17} decay={1.9} />}
<OrbitControls ref={controls} enableDamping minDistance={10} maxDistance={260} ... />
```

- 主題 `WorldTheme = 'day' | 'sunset' | 'night'`，由 `page.tsx` 的按鈕切換，並與站體主題（`jli-site-theme`）連動。
- 夜間額外元件：`TwinkleStars`、`SunsetReflection`、`nightLighting.ts` 的 `NightModeContext`。

### 7.4 場景組裝與相機控制

- 場景內容全在 `WorldScene.tsx`：`Ocean`、`IslandBridge`（`islandBridges` 逐條）、`TransferGate`、`Clouds`、`Birds`、`TourBalloons`、`Boat`×3、`Sailboat`×5、`ReefWaves`、`IsletLighthouse`、`DistantRidge`、`CelestialBody`、`IslandView`（每島一個）、`Adventurer`、`TeleportEffect`。
- 相機移動：`useFrame` 內對 `camera.position` 與 `OrbitControls.target` 做 `lerp`（`alpha = 1 - Math.exp(-delta * k)`）；`focus` / `autoCruise` / `followTraveler` 三種模式。
- 鍵盤移動：`w/a/s/d` 與方向鍵（`modalOpen` 時停用），手機由 `virtualDirection`（方向鍵 UI）驅動。
- 材質：大量 inline `<meshStandardMaterial ... flatShading />`（每 mesh 一個材質實例），顏色以常數字串給定；**沒有**集中式材質快取，也沒有 `dispose` 管理。新模組若要遵守 PRD §6.2（共用材質、避免累積 GPU 資源），需自行建立 `useMemo` 材質表，不可再複製既有寫法。

### 7.5 島嶼幾何與佈局工具

- `src/components/world/islandLayout.ts`：`SEASON_STYLE`（四季配色）、`treeLayout(radius, spots)`、`islandShopPosition(radius)`、`islandNpcPosition(radius)`、`islandSpawnPoint`、`resolveIslandPosition`、`islandAt`、`nearestBridgeRoute` 等。
- `src/components/world/spotDistricts.tsx`、`SpotLandmarkMesh.tsx`：景點與地標 mesh（依 `LandmarkType` / `SpotKind` switch）。
- `src/components/world/nightLighting.ts`：`NightModeContext`。

**對文化島的意義：** 三座新島若走「3D 場景 + 2D Modal」路線，可直接沿用 `page.tsx` 的 Canvas 與主題光源；若另建專用路由，需自帶 `<Canvas>` 並沿用 `canvasDpr/canvasGl` 與 `frameloop` 省電策略。

---

## 8. lint、typecheck、test、build 指令

| 需求 | 實際可用指令 | 狀態 |
| :--- | :--- | :--- |
| typecheck | `npx tsc --noEmit` | ✅ 可用（`tsconfig.json` `noEmit: true`、`strict: true`） |
| build | `npm run build`（= `next build`） | ✅ 可用；baseline 通過（見下方實測） |
| dev | `npm run dev` | ✅ |
| start | `npm run start` | ✅ |
| lint | — | ❌ **不存在**：無 `lint` script、無 ESLint 依賴、無設定檔。`next build` 會印「Linting and checking validity of types」，但沒有 ESLint 設定時不做實際規則檢查 |
| test | — | ❌ **不存在**：無測試框架、無測試檔（`src/tests/` 不存在） |
| 其他 | `node scripts/check-quiz-quality.mjs` | 存在但**未註冊到 `package.json`**，是題庫品質檢查腳本，不是測試框架 |

**PR 1A 實測（baseline，改動前）：**

```
$ npx tsc --noEmit          → exit 0（無錯誤）
$ npm run build             → ✓ Compiled successfully / ✓ Generating static pages (9/9)
Route (app)
┌ ○ /                       352 kB   485 kB
├ ○ /_not-found
├ ○ /apple-icon.png
├ ○ /icon.png
├ ƒ /island/[islandId]      70.1 kB  241 kB
├ ○ /manifest.webmanifest
├ ○ /progress               5.2 kB   115 kB
└ ○ /review                 5.43 kB  174 kB
```

**對 PRD §8.1 單元測試的影響：** PRD 假設 repository 有測試框架（`src/tests/culture/*.test.ts`），但**現在沒有**。PR 1B 若要新增測試，必須先引入測試框架（例如 `vitest`）——這屬於「新增依賴」，依 PRD §8.4 必須在 PR 說明理由與 bundle impact，且需維護者同意。**本 PR 不新增任何測試依賴。**

---

## 9. 狀態管理與 LocalStorage／hydration 實況（PRD §11 要求確認）

### 9.1 沒有 Zustand；`useProgress` 是「每呼叫端一份 state」

- `src/hooks/useProgress.ts`：`const [progress, set] = useState<UserProgress>(initial)`，以 `useEffect` 在掛載時讀 `localStorage`，每個 action 內同步寫回。
- **沒有** React Context Provider、沒有 module-level store、沒有 `window.addEventListener('storage', ...)`。
- 目前 6 個呼叫端：`app/page.tsx`、`app/island/[islandId]/page.tsx`、`app/progress/page.tsx`、`app/review/page.tsx`、`components/quiz/GlobalTrial.tsx`、`components/island/GrammarCard.tsx`。
- 後果：同一頁面內多個呼叫端各自持有快照；A 元件寫入後 B 元件不會即時更新（重新掛載才會讀到新值）。既有頁面因多為單一路由層級呼叫，未見明顯問題，但**新模組不可假設跨元件即時同步**。

### 9.2 hydration 模式

- 所有資料頁面都是 `'use client'`；讀取 localStorage 一律在 `useEffect` 內（首屏用 `initial` 穩定預設值），符合 PRD §5.6「Server Component 不得讀取 localStorage」。
- `/progress` 另以 `const [mounted, setMounted] = useState(false)` + `useEffect(() => setMounted(true), [])` 避免時間字串 hydration mismatch。**新模組建議沿用此模式。**

### 9.3 LocalStorage key 清單（全站實值）

| key | 內容 | 寫入者 | 版本欄位 |
| :--- | :--- | :--- | :--- |
| `jli-progress` | `UserProgress` JSON | `useProgress.save()` | 無（只有 `updatedAt`） |
| `jli-character` | `CharacterAppearance` JSON（相容鏡像） | `useProgress.save()` | 無 |
| `jli-visited-islands` | `string[]` 島嶼 ID | `page.tsx`、`island/[islandId]/page.tsx` | 無 |
| `jli-daily-mystery` | `{ lastOpenedDate, streak, claimedDate, exp, stamps }` | `page.tsx` | 無 |
| `jli-site-theme` | `'milk-tea' \| 'night-sea'` | `ThemeSwitcher.tsx` | 無 |
| `jli-last-seen-version` | changelog 版本字串 | `page.tsx` | — |
| `jli-bgm-on` / `jli-sfx-on` | `'1'` / `'0'` | `BgmManager.tsx` | — |
| `jli-canal-island-unlocked` | `'1'` | `utils/canalIsland.ts` | — |
| `jli-onboarding-done` | `'1'` | `utils/canalIsland.ts` | — |
| `jli-karaoke-records` / `jli-karaoke-offsets` | JSON | `utils/karaokeIsland.ts` | — |

**命名慣例：** `jli-` 前綴 + kebab-case；**沒有任何 key 使用 `schemaVersion`**。

### 9.4 文化進度 key 決議

PRD §5.6 建議 `japanese-island:culture-progress`，但同時允許「若專案有 key 命名規範則沿用」。本專案慣例明確為 `jli-*`，故決議：

```ts
// src/features/culture/constants.ts
export const CULTURE_STORAGE_KEY = "jli-culture-progress";
```

理由：與既有 12 個 key 一致、易於清理與匯出、避免同一站出現兩套前綴。**偏差已記錄於本文件與 PR 說明**（PRD §8.4 要求偏差先更新文件）。

---

## 10. 地圖向量來源與授權條件（PRD §4.7、§9 PR 1A AC）

### 10.1 上游實測結果（2026-12-17）

| 項目 | 實測值 |
| :--- | :--- |
| Repository | `https://github.com/geolonia/japanese-prefectures` |
| 觀測到的 `master` HEAD commit | `90c5b4b8260de058d3db61b3cb8bfb6f67a81f9a`（僅供追溯；**PR 1B 匯入時必須固定實際採用的 commit**） |
| 授權檔 | **repository 內沒有 `LICENSE` / `LICENSE.md`**（GitHub license API 回 404） |
| 授權聲明位置 | 僅見於 `README.md` 的「ライセンス」段落 |
| 授權原文（節錄） | 「この SVG データは、Wikipedia の [日本地図.svg](https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%A1%E3%82%A4%E3%83%AB:%E6%97%A5%E6%9C%AC%E5%9C%B0%E5%9B%B3.svg) をベースにしており、ライセンスは GFDL とします。」 |
| 授權結論 | **GFDL（GNU Free Documentation License）**。**不是 MIT、不是 CC0**。PRD §4.7 的「授權更正聲明」與上游一致。 |
| 授權版本 | README **未指定** GFDL 版本（未寫 1.2／1.3）；無 LICENSE 檔可對照。**需在 PR 1B 與維護者確認採用條款**。 |
| 出處 | 幾何衍生自日文版 Wikipedia `日本地図.svg`；`<desc>` 標示 `Created by Geolonia (https://geolonia.com/)`。 |

### 10.2 GFDL 帶來的實務義務（必須遵守）

1. **保留作者與來源標示**：文件與程式碼需保留 Geolonia 與 Wikipedia 出處（含 URL）。
2. **保留授權聲明**：`src/data/culture/prefectureShapes.ts` 檔頭與 `docs/cultural-islands/IMPLEMENTATION_NOTES.md` 必須載明 GFDL 與授權全文取得位置。
3. **不可改標為 MIT**：不得在 `package.json`、頁尾授權清單、README 或程式註解中把這批向量標成 MIT／CC0。
4. **衍生檔案同樣受 GFDL 約束**：本專案對 `svgPaths` 的裁切、轉換、viewBox 重算屬於衍生作品，不能單方面改以 MIT 釋出。
5. **每筆 `PrefectureShape.sourceAttribution`** 需帶可讀字串（本 PR 已在 `constants.ts` 提供 `PREFECTURE_SHAPE_SOURCE` 與 `PREFECTURE_SHAPE_ATTRIBUTION_ZH` 供 PR 1B 直接引用）。

### 10.3 上游 SVG 結構實測（直接影響 PR 1B 匯入作法）

實測檔案：`map-full.svg`（30,477 bytes）

| 觀察 | 內容 | 對 PR 1B 的影響 |
| :--- | :--- | :--- |
| 根元素 | `<svg class="geolonia-svg-map" viewBox="0 0 1000 1000">` | 全日本共用一個 viewBox → **不可**直接沿用（PRD §4.7 第 2 點禁止） |
| 縣市群組 | `<g class="<slug> [region classes] prefecture" data-code="<JIS code>" transform="translate(x, y)">` | 取幾何時**必須套用 `translate`**，否則 bbox 全錯 |
| class token 數 | 2～4 個（例：`hokkaido prefecture`、`tokyo kanto prefecture`、`kagoshima kyushu kyushu-okinawa prefecture`） | slug 永遠是第一個 token；解析不可寫死 token 數 |
| 幾何元素 | `<polygon points="...">` **52 個**、`<path d="...">` **17 個** | PRD `PrefectureShape.svgPaths` 要求 `path d` 字串 → **必須把 polygon points 轉成 `M x y L ... Z`** |
| 縣市數量 | `data-code` 共 **47** 個（1–47 連續） | 可完整對應 47 都道府縣 |
| 離島 | README 明言「縦横比の都合上、小笠原諸島等の一部の離島は省略」 | 東京都、長崎縣、鹿兒島縣、沖繩縣的離島不完整；PR 1B 必須在 `IMPLEMENTATION_NOTES.md` 記錄此限制，不可聲稱地理精確 |
| slug 對照 | 與 PRD `PrefectureId` 拼音一致（`hokkaido`、`aomori` … `okinawa`） | ID 可直接沿用 slug；`data-code` 可作為交叉驗證 |

實測 `data-code → slug` 對照（47 筆，供 PR 1B 建立 mapping 與測試）：

```text
1:hokkaido 2:aomori 3:iwate 4:miyagi 5:akita 6:yamagata 7:fukushima
8:ibaraki 9:tochigi 10:gunma 11:saitama 12:chiba 13:tokyo 14:kanagawa
15:niigata 16:toyama 17:ishikawa 18:fukui 19:yamanashi 20:nagano 21:gifu 22:shizuoka 23:aichi
24:mie 25:shiga 26:kyoto 27:osaka 28:hyogo 29:nara 30:wakayama
31:tottori 32:shimane 33:okayama 34:hiroshima 35:yamaguchi
36:tokushima 37:kagawa 38:ehime 39:kochi
40:fukuoka 41:saga 42:nagasaki 43:kumamoto 44:oita 45:miyazaki 46:kagoshima 47:okinawa
```

### 10.4 授權決策（需在 PR 1B 開始前定案）

| 選項 | 授權 | 優點 | 缺點／條件 |
| :--- | :--- | :--- | :--- |
| **A. 採用 geolonia（現行 PRD 指定）** | GFDL | 與 PRD 一致、slug 對應乾淨、體積小（30 KB） | 衍生檔需 GFDL；repo 無 LICENSE 檔可佐證版本；離島不完整；需自行 polygon→path 與 viewBox 重算 |
| **B. Natural Earth** | Public Domain | 無授權負擔、可自由改作 | 需自行簡化／對齊縣界（Natural Earth 只到國界層級，需另找行政區資料）、幾何較粗略 |
| **C. 国土地理院 地球地図** | CC BY 4.0 | 官方資料、可商用 | 需標示出處與授權連結；需大幅簡化幾何以符合 Low-Poly 與體積預算 |

**本 PR 決議：** 先採 **選項 A（GFDL）**，並在 `constants.ts` 的 `PREFECTURE_SHAPE_SOURCE` 明確標示 `licenseId: "GFDL"`（**不得標 MIT**），同時把「GFDL 版本未指定、repo 無 LICENSE 檔」列為 PR 1B 待確認事項；若維護者要求純 MIT/CC0，才切換 B 或 C，且必須在 PR 1B 前更新 PRD §4.7 與本文件。

> **PR 1B 補充決議（2026-12-17，取代上表選項 A）：** 維護者要求避開「GFDL 但 repo 無 LICENSE 檔」的授權風險，因此改用 **選項 B 的實作變體：Natural Earth 10m Admin 1（Public Domain）**。實際作法、轉換規則與已知限制見 `docs/cultural-islands/IMPLEMENTATION_NOTES.md`；`constants.ts` 的 `PREFECTURE_SHAPE_SOURCE` 已改為 `licenseId: "Public Domain"`，`prefectureShapes.ts` 每筆資料都帶 `sourceAttribution`。本節 §10.1–§10.3 的 geolonia 實測紀錄保留為歷史依據（未採用其資料）。

---

## 11. 其他既有資產（供文化島重用評估）

| 資產 | 路徑 | 可重用性 |
| :--- | :--- | :--- |
| 音效播放 | `src/utils/soundEffects.ts`（`playPortalWarp`、`playSpotCheckIn`、`playUiClick`） | 可直接重用（需在 client 端） |
| BGM 場景切換 | `src/components/audio/BgmManager.tsx`（`useBgm().setScene('islands' \| 'canal' \| 'karaoke')`） | 新島可新增 scene 值，但需改動既有 union（PR 2+） |
| 手機偵測 | `src/hooks/useMobileViewport.ts` | 直接重用 |
| Canvas 品質 | `src/utils/canvasQuality.ts` | 直接重用 |
| 決定性洗牌 | `src/utils/shuffle.ts`（`deterministicShuffle`） | 可重用於題目選項排列 |
| 開源授權頁尾 | `src/app/layout.tsx` 的 `<details className="license-box">` | PR 1B 需在此新增 GFDL／地圖來源條目（目前只有 3 筆語言資料授權） |
| 角色模型 | `src/components/world/CharacterModel.tsx`（`Headwear` / `Outfit` 以 `switch` 逐值繪製） | 新增配件必須加 `case`，否則穿戴無效果 |
| 換裝 UI | `src/components/world/CharacterCustomizerModal.tsx`（fieldset：髮型／髮色／頭飾／服裝／跟班） | 新增 slot 需同步此 UI |
| 出題規範 | `specs/GUIDELINES.md`（語感與場面限制出題原則）、`specs/audit-report.md`（題庫品質體檢） | 規範的是**題目內容品質**，適用於 PR 2 地理題庫（≥10 題）撰寫；與 PR 1A 型別契約無關，本 PR 未涉及題目內容 |

---

## 12. GAP 總表與相容方案（PR 1B 之後執行，本 PR 不實作）

| ID | GAP | 影響 PR | 相容方案（不在本 PR 實作） |
| :--- | :--- | :--- | :--- |
| G-01 | 無御朱印護照 store／API | PR 3 | 在 `UserProgress` 新增選用 `goshuinRecords?: GoshuinRecord[]`（沿用 `jli-progress`），`useProgress` 新增冪等 `collectGoshuin`；`PassportAdapter` 包裝它 |
| G-02 | 無 `unlockItem` 免費解鎖 API | PR 4 | `useProgress` 新增 `grantCosmetic(id)`（不扣幣、驗證 registry）；`AvatarWardrobeAdapter` 由 React 層注入 |
| G-03 | 無 `neck` / `handheld` slot | PR 4 | 擴充 `CharacterAppearance`、`COSMETIC_ITEMS.category`、`CharacterModel`、`CharacterCustomizerModal`；或改用既有 slot 並在 PR 說明變更理由 |
| G-04 | 3 個 craft reward ID 不存在 | PR 4 | 新增 3 個 `headwear:*` / `neck:*` / `handheld:*` 項目並實測可穿戴；`avatar_*` → 新 ID 的 mapping 寫在 adapter |
| G-05 | 特產店 key 是島嶼 ID，非縣市 ID | PR 1B / 2 | `prefectures.ts` 的 `specialtyShopId` 填島嶼 ID；`hasSpecialtyShop` 以 `findIslandShop()` 結果為準；建立 47 縣→店 mapping 並以測試鎖定 |
| G-06 | 無測試框架 | PR 1B | 先取得維護者同意再新增（例如 `vitest`），於 PR 說明依賴理由與 bundle impact；否則以 `tsc` + build + 手動驗收替代並記錄 |
| G-07 | 無 lint 腳本 | 全部 | 不新增 lint 設定（維持零既有功能變更）；以 `npx tsc --noEmit` 作為型別閘門，並在 PR 說明註明 lint 不可用 |
| G-08 | `useProgress` 無跨元件同步 | PR 3 / 4 | Adapter 由單一 React 層注入；必要時以 `storage` 事件或 Context 統一，但**不得**改變既有 key 語意 |
| G-09 | `LandmarkType` 無地理／神社／工藝地標值 | PR 2~4 | 擴充 `LandmarkType` union 並在 `WorldScene` / `SpotLandmarkMesh` 加對應 mesh；或新島使用獨立路由不進主世界 |
| G-10 | 上游地圖為 polygon + translate，且離島不全 | PR 1B | 匯入腳本套用 `translate`、polygon→path、逐縣 bbox + 10% padding；限制寫入 `IMPLEMENTATION_NOTES.md` |
| G-11 | GFDL 版本未指定、上游無 LICENSE 檔 | PR 1B | 在 `IMPLEMENTATION_NOTES.md` 記錄並向維護者確認；或改用 Natural Earth／國土地理院 |

---

## 13. 本 PR 未變更範圍聲明

- 未修改 `src/app/**`、`src/components/**`、`src/data/**`、`src/hooks/**`、`src/utils/**`、`src/types/**` 任何既有檔案。
- 未新增／修改任何 LocalStorage key、未改動既有 key 語意。
- 未新增依賴、未修改 `package.json`、`tsconfig.json`、`next.config.mjs`、`tailwind.config.ts`。
- 未新增路由；`src/features/culture/` 只新增 `types.ts` 與 `constants.ts`，目前**沒有任何檔案匯入它們**（純契約，零 runtime 影響）。
- 已實測 `npx tsc --noEmit` 與 `npm run build` 於改動後仍通過（結果見 PR 說明）。
