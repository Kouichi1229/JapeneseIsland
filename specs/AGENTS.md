AGENTS.md — JapeneseIsland（太陽島ポカポカ）開發與架構規範

本文件為所有 AI 開發代理（OpenHands、Copilot、GPT、Claude 等）在本倉庫作業時的最高架構準則。在修改或新增任何程式碼前，請務必先閱讀本規範與 specs/CODEBASE_AUDIT.md。

- 動到任何 UI：先看「五、📱 全站雙端響應式強制規範」。
- 動到特定島嶼：先看 [`ISLAND_MODULES_ARCHIVE.md`](./ISLAND_MODULES_ARCHIVE.md) 對應章節。
- 動到 3D 場景：參考 [`MEMORY_AUDIT.md`](./MEMORY_AUDIT.md)（2027-01-01 健檢，列有尚未修復的問題）。

一、 核心架構分層（強制遵守）

本專案採用「職責分離」的領域模組化架構，嚴禁將資料、業務邏輯與 UI 畫面寫在同一個檔案中：
1. src/data/（純資料層）
	• 存放題庫、文法教材、島嶼設定、角色資料、商品與對話文本。
	• 限制：必須為純 TypeScript 資料結構，嚴禁引入 React、瀏覽器 API（如 window、localStorage）或 Three.js。
2. src/features/<領域名稱>/（業務邏輯與狀態層）
	• 每個獨立功能領域（如 progress、quiz、audio、culture 或未來的 romance）皆應建立專屬資料夾，並依職責細分：
		• types.ts：領域專屬型別契約。
		• constants.ts：常數、門檻與設定值。
		• persistence/：LocalStorage 讀寫與舊版資料遷移（僅限存檔模組接觸 localStorage）。
		• selectors/ 或 engine/：純函式計算、計分、篩選與遊戲規則。
		• hooks/：封裝狀態供 UI 呼叫的 React Hooks。
	• 標準範本：擴充新功能前，請先參考 src/features/culture/ 與 src/features/progress/ 的目錄結構。
3. src/components/（UI 與 3D 顯示層）
	• 僅負責畫面渲染、使用者互動事件綁定與 3D 場景組裝。
	• 複雜小遊戲或大型 3D 場景必須建立專屬子資料夾，拆分為「純資料／幾何運算／3D 場景／UI 控制面板」（參考 src/components/minigames/crafts/indigo/ 與 src/components/world/scenes/）。
4. src/styles/（樣式層）
	• 樣式依責任分區放置（tokens.css、themes.css、base.css、layout.css、components.css、games.css、responsive.css），並由 src/app/globals.css 依序匯入。
	• 新增樣式請放進對應的分區檔案，禁止無限制堆疊在單一檔案中。

二、 程式碼規模與重構紅線

1. 單檔 400 行上限原則：
	• 任何單一 .tsx 或 .ts 檔案（純靜態資料檔除外）建議控制在 400 行以內。
	• 若新增功能導致檔案即將超過 400～500 行，必須主動抽離子元件、自訂 Hook 或純函式工具。
2. 存檔與資料向下相容（最高安全紅線）：
	• 嚴禁隨意更改既有的 LocalStorage Key（如 jli-progress、jli-character、jli-daily-treasure:、jli-canal-yatai-tastings、jli-visited-islands、jli-site-theme、jli-bgm-on／jli-sfx-on／jli-bgm-volume-v2、jli-customizer-stage-theme、jli-kana-writing-done、jli-karaoke-records／jli-karaoke-offsets、jli-canal-island-unlocked 等）。
	• 擴充存檔欄位時，必須在 src/features/progress/persistence/progressMigration.ts 補上預設值與舊版資料相容處理，確保既有玩家的金幣、進度、換裝、御朱印與 JLI1- 存檔碼 100% 正常讀取。
	• 領域存檔擴充採 **Adapter 模式**：已獨立存於專屬 key 的模組（jli-okinawa、jli-love-island、love_island_player_profile、jli-culture-progress、jli_vocab_rpg_v1 等），應在各自的 features/<領域>/adapters（或 persistence）建立 `attachXxxState`／`splitXxxState` 純函式 adapter，再由 src/features/progress/persistence/saveCodeBundle.ts 統一掛進 `useProgress` 的匯出／匯入流程。嚴禁把這些選填欄位寫進 `jli-progress` 核心結構；`JLI1-` 包裝層缺少欄位的舊存檔碼必須維持本機既有資料不覆蓋，壞資料必須經對應 migration／sanitizer 回到安全預設值。
2-1. 新增一個存檔 adapter 的標準流程（照抄即可，勿另創新寫法）：
	• 在 `src/features/<領域>/persistence/xxxSaveAdapter.ts` 匯出三個純函式：`attachXxxState(payload, storage?)`（匯出時把選填欄位附在進度物件上）、`splitXxxState(parsed)`（匯入時拆回欄位，缺欄位回傳 `present: false`）、`writeXxxState(value, storage?)`（寫回該領域獨立 key，`null` 代表清除）。
	• 所有讀寫函式都要能注入 `storage`（測試用記憶體儲存體），瀏覽器端預設 `window.localStorage`；無痕模式／壞 JSON／quota 一律回退安全預設值。
	• 在 `src/features/progress/persistence/saveCodeBundle.ts` 的 `attachAllModuleStates`／`splitAllModuleStates`／`persistSplitModuleStates` 依序掛上，並在 `SaveCodeStorages` 補對應欄位。
	• 匯入採**覆蓋**策略：`split` 得到 `null` 或 `present === false` 時不得覆蓋本機既有資料。
	• 在 `src/tests/progress/saveCodeBundle.test.ts` 補三種案例：舊碼缺欄位不覆蓋、新碼往返一致、壞資料回安全值；並確認新欄位不會寫進 `jli-progress`。
	• 現況：okinawa、love、loveProfile（`love_island_player_profile`）、culture、vocabRpg 皆已掛上，新增領域請比照辦理。

2-2. 共用 3D Canvas 與 Draco 單例：
	• 新的 3D 場景一律使用 `src/components/world/shared/IslandCanvas.tsx`，不要自己寫 `<Canvas>`。`profile`（standard／love／rpg）決定 dpr、`gl`、shadows 與 frameloop；分頁隱藏或彈窗開啟時傳 `paused`；同頁多個 3D 區塊時傳 `solo`（全站同時只允許一個 WebGLRenderer，名額狀態機在 `soloCanvasLock.ts`）；卸載要釋放整棵場景時傳 `cleanup`。
	• Canvas 設定本身是純函式（`islandCanvasSettings.ts`）：調整 dpr／antialias／shadows 請改設定表並同步 `src/tests/world/islandCanvasSettings.test.ts`，不要在元件內硬寫數字。
	• 模組層級共用資源（共用材質／幾何／模組快取貼圖）一律登記進 `src/utils/sharedResourceRegistry.ts`：`markSharedMaterials()`／`markSharedGeometries()` 與 `registerSharedResources()`（材質／幾何／貼圖通用）會自動登記；`SceneResourceCleanup`／`IslandCanvas` 在 Canvas 卸載、renderer 收攤後呼叫 `disposeSharedResources()` 解除舊 renderer 掛上的 dispose 監聽器。**場景仍在繪製時不得釋放共用資源**；卸載後必須放掉 renderer 綁定，否則切島會累積舊 WebGL context（見 `MEMORY_AUDIT.md` 第 2 節）。
	• 讀取 Draco 壓縮模型一律走 `src/utils/dracoLoader.ts` 的 `acquireDracoLoader()`／`releaseDracoLoader()`（引用計數單例）。**嚴禁在元件內 `new DRACOLoader()`**；每次 acquire 必須配對一次 release，最後一位使用者離開才會 dispose Worker。

2-3. 依賴方向與新檔案落點（PR4 起以 `src/tests/app/architectureLayering.test.ts` 守門）：
	• 允許方向：`components/` → `features/` → `data/`／`types/`。`features/` 不得 import `components/`；`data/` 不得 import `components/`、`features/`、`utils/`、`hooks/`（純 re-export 的相容 barrel 除外）。
	• `src/utils/` 只保留跨領域通用工具（shuffle、soundEffects、canvasQuality、dracoLoader 等），**不得再新增領域邏輯**；領域邏輯請放 `features/<領域>/`。`utils/vocabRpg/`、`utils/karaokeIsland.ts`、`utils/canalIsland.ts` 僅為相容 re-export。
	• 元件不得直接呼叫 `localStorage`；一律經 `features/<領域>/persistence/`（例如主題 `features/theme`、音訊偏好 `features/audio/persistence`、換裝色票 `features/wardrobe/persistence`、字帖 `features/writing/persistence`、造訪紀錄 `features/progress/persistence/visitedIslandsStorage.ts`）。

2-4. 島嶼模組實作紀錄（修改前必讀對應章節，原 2-4～2-8 的限制與守門測試仍然有效）：
	• [沖繩旅行島](./ISLAND_MODULES_ARCHIVE.md)（原 2-4）｜[世界群島主島量體](./ISLAND_MODULES_ARCHIVE.md)（原 2-5）｜[金澤茶街](./ISLAND_MODULES_ARCHIVE.md)（原 2-6）｜[白川鄉合掌村](./ISLAND_MODULES_ARCHIVE.md)（原 2-7）｜[神社島・古剎島](./ISLAND_MODULES_ARCHIVE.md)（原 2-8）
	• 新的島嶼實作細節一律寫進 `ISLAND_MODULES_ARCHIVE.md`，本檔只放跨模組的全站準則。

2-5. 跨模組通用鐵則（由各島紀錄歸納）：
	• `data/` 與 `features/<領域>/engine/` 一律純 TS，禁止引入 three／React。
	• 玩家可見文案在 `data/` 成對提供繁中與英文，`.tsx` 不得留中文常值（`src/tests/i18n/en-residue.vitest.ts` 會擋）。

3. Three.js / React Three Fiber 效能與資源安全：
	• 拆分或新增 3D 場景時，必須確保 dispose() 正確釋放動態建立的幾何與材質；**場景仍在繪製時不得釋放模組層級的共用材質／幾何／貼圖（如 WORLD_SHARED_MATERIALS），但 Canvas 卸載時必須經 `sharedResourceRegistry` 的 `disposeSharedResources()` 放掉舊 renderer 綁定的監聽器與 GPU 資源**（Three.js 物件下次繪製會自動重新上傳，外觀不變）。
	• 新增模組快取貼圖比照共用資源登記（`registerSharedResources([texture])`），不要讓 dispose 監聽器留在模組快取上。
	• 手機端方向光陰影貼圖一律讀 `canvasShadowMapSize(mobile)`（512²），不得在場景內寫死 1024／768。
	• 注意手機版 WebGL 效能與 RWD 橫直向操作體驗。

三、 標準開發與 PR 流程

1. 獨立分支作業：每次任務皆從最新同步的 main 切出獨立分支（如 feat/<功能> 或 fix/<問題>），一次只專注完成一個明確目標。
2. 先邏輯、後畫面：開發大型新系統時，優先實作 data/ 與 features/ 純邏輯並附上測試；驗證通過後再實作 components/ 畫面組裝。
3. 單元測試要求：凡新增或修改 features/ 底下的純計算、抽題規則或存檔遷移邏輯，必須在 src/tests/ 補上對應的單元測試。
4. 交付前必跑驗證（強制執行）：
	• npx tsc --noEmit（TypeScript 型別零錯誤）
	• npm test（所有單元測試全數通過）
	• npm run build（Next.js 正式打包成功）
	• (註：在無頭沙盒環境中若遇 WebGL 逾時，可跳過 verify:eggs，但純邏輯腳本如 npm run verify:culture 應盡量執行確認。)

四、 戀愛心動島資產與記憶體守則

1. 六位角色只載入 `public/models/love/{id}.glb`；禁止再引入 Mixamo `.fbx`（UV 錯位且占空間）。
2. GLB 一律維持「512² JPEG 貼圖＋約 30% 面數＋Draco」：修改模型後執行 `npm run optimize:love-models`，勿把未壓縮原始檔直接覆蓋進版控。`ren.glb` 為避免側臉下巴過度減面，於 `SIMPLIFY_OVERRIDES` 單獨保留 60% 面數。
3. 戀愛島只允許 `ambientLight`、`hemisphereLight` 與 1 盞 `directionalLight`（512² 陰影）；裝飾燈籠／路燈一律用 `emissive` 加 `GlowOrb` 或 `LoveStreetLamps`，不得新增 `PointLight`／`SpotLight`。
4. 重複裝飾物（花田、樹木、灌木、欄杆、路燈、燈串、木板）一律走 `loveInstancing.tsx` 的 `LoveInstanced`，共用 `LOVE_GEO` 與 `loveStandardMaterial`；共享資源的 mesh 必須 `dispose={null}`。
5. 戀愛島 Canvas 固定 `dpr={LOVE_CANVAS_DPR}`（1～1.25）；NPC 模型卸載時要 dispose，離開島時呼叫 `useGLTF.clear()`。
6. 記憶體與效能的靜態契約測試在 `src/tests/love/loveMemoryBudget.test.ts`，調整資產或光照設定時必須同步更新。
7. 心動劇場必須保留即時 3D 實景，只允許 0.4s 黑幕轉場與上下 Letterbox；立繪一律用去背透明 PNG，事件 BGM 透過 `loveAudioManager.ts` 的雙軌道淡入淡出切換。

五、📱 全站雙端響應式強制規範（Desktop + Mobile Landscape First）

適用範圍：新增或修改任何 UI 面板、對話框、彈窗或小遊戲。

1. 同一個 PR 交付雙端：**必須同時完成桌面版與手機橫屏版適配，嚴禁只做桌面版而遺漏手機樣式。**
	• 兩個斷點都要處理：`@media (max-width: 900px)` 與 `@media (max-height: 540px)`。
2. 彈窗：手機橫屏總高度控制在 `85vh` 以內，一屏免滑動；作答後自動收合未選選項。
3. 對話框：採微縮半透明磨砂懸浮窗，寬度 `≤ 84%`，不遮擋 3D 場景。
4. 常駐說明卡：手機橫屏收合為單行迷你膠囊或 `?` 鈕。
5. 側邊欄：必須設 `touch-action: pan-y`，可順滑捲動。
6. 排序／拼圖互動：嚴禁只用原生 HTML5 Drag，必須同時提供 Pointer 拖曳與點擊快捷操作。
7. 交付檢查：以手機橫屏（例如 844×390）與桌面各看過一次，PR 附兩端截圖。

參考實作見 `ISLAND_MODULES_ARCHIVE.md`：白川鄉（說明卡收合、語序拼圖）、金澤茶街（一屏免滑動）、古剎（側欄捲動）。

六、🧭 御台場沙盒（お台場海浜公園＆台場公園）模組落點速查

1. 尺寸一律放 `src/data/world/odaibaPark*.ts`（`odaibaParkLayout`／`odaibaParkStructures`／`odaibaParkWestLayout`／`odaibaParkRoads`／`odaibaParkSignage`），元件內不得硬寫座標。
2. 純計算放 `src/features/world/engine/odaibaPark*.ts`（`odaibaParkTerrain`／`odaibaParkCollision`／`odaibaParkSkywalkPlan`／`odaibaParkRoads`／`odaibaParkMarquee`／`odaibaParkKit`／`odaibaParkRailing`／`odaibaParkSignView`／`odaibaParkLamps`），**不得 import three 或 react**。
3. 幾何片段放同層的 `*Parts.ts`（`odaibaParkWestParts`／`odaibaParkWestGreenParts`／`odaibaParkSouthParts`／`odaibaParkFortParts`／`odaibaParkRoadParts`／`odaibaParkSkywalkDetailParts`／`odaibaParkPierStructures`／`odaibaParkMallTerraceParts`／`odaibaParkFortDetailParts`），全部回傳 `PartGroup[]` 給 `OdaibaParkScene` 的 `DistrictInstancedBatch`。
4. 新增路面一律先查 `odaibaParkRoads.trunkCoversX()`／`getOdaibaSkywalkHeight()`：既有海濱主幹道（z＝−8.1）、外環道路（z＝21.2）、商場地基廣場與高架木棧橋的走面都已佔位，重複鋪一層會共面閃爍。
5. 台場公園砲台半島的外圍是實體邊界（`fortParapetColliders()`），玩家最遠只能走到砲台區；所有新設施不得在外海側開洞。
6. 對外書寫文字一律走 `odaibaParkSignage`：**3D 場景內的招牌與 LED 看板只准「日文＋英文」，嚴禁任何中文字**（`ODAIBA_PARK_SIGNS` 的 `ja`／`en` 兩行）；中文只留在 HUD 文案 `ODAIBA_PARK_UI`。
7. 所有扶手、斜梁、吊索一律用 `odaibaParkRailing` 的 `railBarPose()`／`segmentBarPose()`（長軸沿本地 +X，`pitch = atan2(Δy, 水平長度)`）；舊版把長軸寫在本地 +Z，沿 X 鋪的扶手會變成水平硬插、長桿會橫躺穿過步道。
8. 招牌文字面法線固定 `(sin yaw, cos yaw)`，正前方 2.5m／左右 40° 扇形內不得有樹木、灌木、路燈或礁岩（`odaibaParkSignView`）。
9. 雙柱導覽牌**一律雙面文字**：姿態走 `odaibaParkKit.doublePostSignFaces()`（正反兩面各外推 ≥0.02），`doublePostSign()` 的 `doubleSided` 預設就是 `true`，稽核見 `odaibaParkSignFaces.odaibaParkSignFaceAudit()`。
10. 遠景（彩虹大橋細節／對岸天際線立面／鳥島＝第六台場跡）尺寸在 `data/world/odaibaParkBayLayout.ts`，推算在 `engine/odaibaParkRainbowDetail.ts`／`odaibaParkSkylineFacade.ts`／`odaibaParkBirdIsland.ts`，幾何片段在 `engine/odaibaParkBayParts.ts`；水上巴士放大倍率與泊位由 `ODAIBA_PARK_SEA_BUS.hotaluna.scale` 與 `odaibaParkWaterBusAudit()` 把關。
11. 新模組速查（第三輪收尾後）：陸橋尺寸與走面走 `engine/odaibaParkFortBridgePlan`（樁頂必須 ≤ 木板底面、第一段是與大道齊平的石砌踏板），半島外圍胸牆走 `engine/odaibaParkFortParapet`（砌石長軸沿外弧切線、段段交疊），火藥庫跡走 `engine/odaibaParkMagazinePlan`＋`odaibaParkMagazineAudit`＋`odaibaParkFortMagazineParts`，咖啡廳座椅一律走 `engine/odaibaParkCafeChair`（四支椅腳→椅墊→兩根椅背支柱→靠背板），招牌文字縮字一律走 `odaibaParkFacadeSigns.facadeSignTextFit()`（左右各 ≥18% 安全內邊距），二樓門口走 `odaibaParkMallDoor`（`odaibaParkMallDoorWalkLane()`／`odaibaParkMallThresholdLips()`）；新增設施不得在露台走面高度上橫放平板（會把玩家雙腿埋進去）。
