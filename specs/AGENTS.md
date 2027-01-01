AGENTS.md — JapeneseIsland（太陽島ポカポカ）開發與架構規範

本文件為所有 AI 開發代理（OpenHands、Copilot、GPT、Claude 等）在本倉庫作業時的最高架構準則。在修改或新增任何程式碼前，請務必先閱讀本規範與 specs/CODEBASE_AUDIT.md。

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
	• 讀取 Draco 壓縮模型一律走 `src/utils/dracoLoader.ts` 的 `acquireDracoLoader()`／`releaseDracoLoader()`（引用計數單例）。**嚴禁在元件內 `new DRACOLoader()`**；每次 acquire 必須配對一次 release，最後一位使用者離開才會 dispose Worker。

2-3. 依賴方向與新檔案落點（PR4 起以 `src/tests/app/architectureLayering.test.ts` 守門）：
	• 允許方向：`components/` → `features/` → `data/`／`types/`。`features/` 不得 import `components/`；`data/` 不得 import `components/`、`features/`、`utils/`、`hooks/`（純 re-export 的相容 barrel 除外）。
	• `src/utils/` 只保留跨領域通用工具（shuffle、soundEffects、canvasQuality、dracoLoader 等），**不得再新增領域邏輯**；領域邏輯請放 `features/<領域>/`。`utils/vocabRpg/`、`utils/karaokeIsland.ts`、`utils/canalIsland.ts` 僅為相容 re-export。
	• 元件不得直接呼叫 `localStorage`；一律經 `features/<領域>/persistence/`（例如主題 `features/theme`、音訊偏好 `features/audio/persistence`、換裝色票 `features/wardrobe/persistence`、字帖 `features/writing/persistence`、造訪紀錄 `features/progress/persistence/visitedIslandsStorage.ts`）。

2-4. 沖繩旅行島（旅行島）五大觀光沙盒模組落點（PRD v2.0 PR A 起）：
        • 世界佈局與地形純計算：`features/okinawa/engine/okinawaWorldLayout.ts`（五區中心、首里丘陵、跨海木橋、露台落點）、`okinawaWalkSurface.ts`（`heightAt`／`resolve`／露台座標換算）、`okinawaCoast.ts`（海岸扇區與護欄缺口）、`okinawaFollowCamera.ts`（跟隨相機掩蔽收鏡）、`okinawaRadarTargets.ts`（導覽雷達傳送點與安全驗證）。以上一律純 TS，禁止 three／React。
        • 純資料：`data/okinawa/tourZones.ts`（五區文案）、`data/okinawa/worldProps.ts`（道具座標與碰撞箱，引擎直接共用）。舊呼叫端需要的 `data/okinawaRoute.ts`／`okinawaSceneLayout.ts` 保留原匯出形狀。
        • 3D 場景：`components/islands/okinawa/zones/` 依區域拆成 `NahaAirportZone`、`KokusaiDoriZone`、`ShuriStreetZone`、`SenagajimaZone`、`TaketomiBeachZone`，共用 `okinawaPalette.ts`（`markSharedMaterials` 標記的單例材質）與 `OkinawaStreetScene.tsx` 組裝；跟隨相機在 `okinawaPlayerRig.tsx`，導覽雷達在 `OkinawaGuideRadar.tsx`。
        • ゆいレール 乘車系統（PRD v2.0 PR B）：純資料 `data/okinawa/railStations.ts`（三站站名／假名／票價／句型／車內廣播／軌道控制點）；純計算 `features/okinawa/engine/okinawaYuiRailLayout.ts`（月台 2m、8 階梯、樑高）、`okinawaYuiRailPath.ts`（centripetal Catmull-Rom 弧長插值＋進站降樑）、`okinawaYuiRailPlatform.ts`（月台／階梯高度、登車點、到站落地點）、`okinawaYuiRailRide.ts`（乘車狀態機與列車座標）；UI 在 `components/islands/okinawa/rail/`（導軌、月台、紅白列車、路線圖彈窗、車內廣播條、SVG 圖標、文案）。`okinawaWalkSurface.ts` 以 `railPlatformHeightAt` 疊上月台高度，階梯是唯一上車路徑，月台側面靠高低差自動形成護欄。
        • 高架導軌外觀：`components/islands/okinawa/rail/yuiRailTrackCurve.ts` 以單一 `THREE.CatmullRomCurve3`（等弧長取樣點＋`railBeamHeightAt`）搭配 `THREE.ExtrudeGeometry`（`steps` 150）連續擠出暖灰白樑體（#E5E2DC）、樑底朱紅飾帶（#C93B2B）與樑頂雙走行軌（#3A3D40）；橋墩頂高與列車位置／俯仰一律查同一條曲線的 `getPointAt`／`getTangentAt`，嚴禁再用水平方塊階梯拼接。地面與道路分層常數集中在 `features/okinawa/engine/okinawaGroundLayers.ts`（基底 0／柏油 0.02／標線 0.035），3D 元件不得硬寫高度。
        • 軌道剖面與月台對齊（PR：修正空港駝峰／國際通穿屋／首里斜穿月台）：`railStations.ts` 的 `OKINAWA_RAIL_ROUTE` 只在站與站之間轉彎，三座月台前後各留 ≥4m 共線筆直段（`platformSide`／`stairEnd` 只管月台與階梯往哪一側長）；`railBeamHeightAt` 以「單跨一座平滑山脊」計算（跨距一半減 `OKINAWA_RAIL_BEAM_FLAT_M`＝月台平段，兩端 smoothstep 在跨距中點以零斜率交會），嚴禁再對多站取 `min`（會產生折角駝峰）；巡航樑高 `OKINAWA_RAIL_BEAM_TRANSIT_Y = 3.6`。牧志站停車點固定在國際通雙黃線 `x = 0` 上空，電線桿只拉同側電線、不得橫跨馬路。橋墩頂端用 `yuiRailBeamUnderYAt`（含樑底飾帶與俯仰餘弦）＋1cm 交疊精準頂住樑底；路線兩端以 `YUI_RAIL_TERMINAL_TAIL_M = 2.6m` 尾軌收邊，停穩的列車不會掉出軌道。`okinawaSceneHeightAt` 只認該地圖自己的車站月台（`okinawaTerrainHeightAt` + `railStationHeightAt`），避免別張地圖出現踩得到的幽靈月台。雨棚淨空與車頂高度共用 `OKINAWA_RAIL_CANOPY_UNDERSIDE_Y`／`YUI_RAIL_TRAIN_BODY_TOP`（車頂 3.34m ＜ 雨棚 3.83m）。
        • 乗車演出長度不寫死秒數：`features/okinawa/engine/okinawaBroadcastTiming.ts` 依車內廣播實測長度（`OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS`／`OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS`）排出「關門 → 巡航 → 進站減速」，收尾留 0.4 秒，廣播講完才停穩；無音檔（缺檔／Autoplay 被擋／玩家關音效）時改用字幕字數估算，演出照樣跑完。`npm run audio:measure-broadcast` 可重新量測音檔長度，`src/tests/okinawa/okinawaBroadcastTiming.test.ts` 會比對實際 MP3 守住這張表。
        • 瀬長島度假區地面與路人問候：純計算 `features/okinawa/engine/okinawaSenagaGround.ts`（度假區 `heightAt`：中央石板大廣場與外圍草地嚴格 `y = 0`，只保留白色露台石階與木棧台），`okinawaSceneMaps.okinawaSceneHeightAt(mapId, x, z)` 讓每張分區地圖只認自己島上的地形（角色、NPC、點擊落點都走這條）；純資料 `data/okinawa/passerbyGreetings.ts`（日文＋繁中＋英文問候）與純計算 `features/okinawa/travelChats/passerbyGreeting.ts`（3.8m 自動亮起、4.5m 淡出的感應狀態機），3D 在 `components/islands/okinawa/casual/`（`usePasserbyGreeting`＋`OkinawaGreetingBubble`）。
        • 守門測試：`src/tests/okinawa/okinawaWalkSurface.test.ts`（階梯／緩坡／木橋高度與碰撞）、`okinawaSenagaGroundCleanup.test.ts`（度假區零浮空高度與殘留石板清除）、`okinawaPasserbyGreeting.test.ts`（路人靠近問候氣泡的多語系與感應半徑）、`okinawaGuideRadar.test.ts`（傳送點皆為無碰撞空地）、`okinawaYuiRail.test.ts`（三站資料、軌道插值、乘車狀態機、月台與到站落地安全）、`okinawaYuiRailTrackGeometry.test.ts`（緩坡無駝峰、月台前後筆直、國際通馬路中央、樑體不撞店面／遮陽棚／電線桿、車頂低於雨棚、尾軌與幽靈月台）、`src/tests/app/okinawaSandboxLayering.test.ts`（≤400 行與分層）。


2-5. 世界群島沉浸式主島量體（戀愛心動島／單字冒險島）：
        • 島基半徑、建築包圍盒、覆蓋率與入口落點全部集中在 `src/features/world/engine/islandLandmarkPlan.ts`（純 TS，禁 three／React）；3D 地標與 `src/tests/world/islandLandmarkPresentation.test.ts` 共用同一份計畫，禁止在元件內另寫一套尺寸。
        • `entrance` 必須等於 `islandSpawnPoint(island.radius)`，且不可被 `structure`／`grove` 量體佔住；`surfaceY` 要和島面高度一致，玩家點擊島嶼移動時才會自然站在入口。
        • 覆蓋率門檻：戀愛島 ≥ 75%、單字冒險島 ≥ 70%（以島基圓面積格點取樣計算），避免建築再次縮成中央一小撮。

2-6. 金澤茶街店面室內與進店流程：
        • **只有前四間町家（和菓子処／茶屋／町家旅館／老舖商談処）有室內房間**；`ShopInteriorId = Exclude<TeaStreetStationId, 'board'>`，第五站「河岸佈告欄」是純戶外互動，機位與感應圈在 `features/world/engine/teaStreetBoardFocus.ts`，不得再有第五間室內房間或 `shop5` 截圖機位。
        • 前四間店面幾何計畫全在 `features/world/engine/teaStreetShopInteriorSpec.ts`（`SHOP_ROOM` 淨尺寸、型別、`makeShop`／`counter`／`backShelf` 產生器）與 `teaStreetShopInteriorData.ts`（四間店面資料：地板材質、櫃檯型態、貨架商品、座位、燈籠、招牌道具、店員穿著）。`teaStreetShopInteriors.ts` 只留查詢與換算（`getShopInterior`、`resolveShopInteriorPosition`、`shopEntryPose`、`shopInteriorCameraSetup`、`parseShopInteriorView`），一律純 TS，禁止 three／React。
        • 房間必須長在町家量體內（`roomInsideMachiya`：`minX > MACHIYA_ROW.facadeX` 且 `maxX < backX`），店員站在櫃檯與背牆之間（`npcInsideRoom`），玩家走動一律走 `resolveShopInteriorPosition` 夾回走道並推出座位／座卓。
        • 店員穿著：`wagashi`／`tea-house`／`inn`／`meeting` 四位和服主色互不相同，店員 3D 模組在 `components/world/tea-street/interior/ShopInteriorNpc.tsx`（含名牌藥丸）。店員一律只在室內，街上不得出現任何店面人偶或戶外餐桌（`TEA_STREET_OBSTACLES` 只剩路燈與佈告欄）。
        • 街面標示：四塊深焦茶木框橫式匾額（`和菓子処`／`茶屋`／`町家旅館`／`老舖商談処`）＋暖簾＋拉門熱區全部集中在 `features/world/engine/teaStreetShopFronts.ts`（`TEA_STREET_SIGNBOARD` 貼齊 `smallEaveY` 屋簷、`TEA_STREET_WASHI_SIGN_Z` 錯開直式燈箱），3D 在 `components/world/tea-street/TeaStreetShopFronts.tsx`（CanvasTexture 明朝體匾額、點門板／暖簾／匾額都進店）。
        • 導引箭頭：`features/world/engine/teaStreetGuideArrow.ts` 只對當前見習進度的店舖回傳機位，3D 在 `TeaStreetGuideArrow.tsx`（金色立體 ▼ 上下浮動），佈告欄與已完成站點不顯示。
        • 同行朋友（女角）：與玩家共用 Q 版頭部模組 `components/world/character/ChibiHead.tsx` 與三頭身比例（`KEIGO_FRIEND_RIG`），造型配色集中在 `data/keigo/friendLook.ts`，3D 在 `components/world/tea-street/TeaStreetFriend.tsx`；站位在 `TEA_STREET_FRIEND`（佈告欄旁、面向街道、腳底接觸陰影）。
        • 進店狀態機在 `features/world/engine/teaStreetShopVisit.ts`（street→entering→inside→exiting）：`shopVisitVeil` 只在進門最後 0.42 秒壓黑幕、出店前 30% 時間壓滿，`shopVisitSettled` 讓沙盒收掉 rAF；3D 只在 `visit.stage !== 'street'` 掛 `components/world/tea-street/interior/`（Room／Furniture／Stage），街景（地面、町家、站點、返回點）在店內與出店動畫期間整組收掉（`showStreet`），否則鏡頭穿過街景時會有假人糊在畫面上。
        • 敬語對話浮層 `components/world/tea-street/KeigoDialogueOverlay.tsx` 比照沖繩中央磨砂浮層：置中面板、無 NPC 圖片欄、台詞與選項置中、右上 ✕（標題留 44px 左右內距，兩者不重疊）。繁中字串一律放 `data/keigo/ui.ts` 的 `KEIGO_UI`，`.tsx` 不得留中文常值（`src/tests/i18n/en-residue.vitest.ts` 會擋）。
        • 站點題號區間（PR：修復第一家店跑完 11 題）：純邏輯在 `features/keigo/engine/keigoStationFlow.ts`，和菓子店 1～2、茶屋 3～4、町家旅館 5～6、老舖會客席 7～8、河岸佈告欄 9～11；`startKeigoStation` 只開本站那一幕，最後一題答對後 `advanceKeigo` 停在 `act-complete`，沙盒立刻結算「見習進度 +1」並關掉浮層，**不得**再呼叫 `advanceToNextKeigoAct`（該函式只留給全劇本預覽）。已完成／未解鎖的店員只顯示寒暄或引導句（`data/keigo/shopChats.ts` ＋ `KeigoShopChatOverlay.tsx`），不會重跑也不會偷跑題目。
        • 店內待機機位：尺寸集中在 `SHOP_CAMERA`（`teaStreetShopInteriorSpec.ts`），機位離四面牆與天花板都留 `clearance` 淨距，`shopCameraSafe`／`shopCameraClearances` 供測試守門。店內 OrbitControls 一律關閉（`enabled={visit.stage === 'street'}`），`ShopInteriorStage` 每幀把相機鎖回待機機位，關掉對話框或拖曳都不會把鏡頭推進米色牆體。
        • 玩家可見文案禁用「沙盒／Sandbox」「幕次／Act」：街上標題是「茶屋街實境體驗 / Chaya District Immersion」、進度是「見習進度 X / 5 / Apprentice Progress X / 5」、第四站是「老舖會客席 / Merchant Salon」。
        • 第五站流程：點佈告欄／朋友或 HUD 站點時 `boardCallToken` 讓玩家走到 `TEA_STREET_BOARD_APPROACH`，鏡頭由 `components/world/tea-street/teaStreetBoardCameraRig.ts` 依 `boardFocusBlend`／`boardFocusEase` 平滑對焦，**不壓黑幕、不進室內**，第 9～11 題與朋友結尾（`keigo-friend-end`）直接在戶外播完；走近感應圈只在本站為當前進度時自動開對話，離開外圈才重新武裝。
        • 學習輔助與完結公告：每題的情境標籤（對誰說／想達成什麼）、白話公式（例句用【】標出關鍵敬語）與實境動作徽章全部集中在 `data/keigo/coaching.ts`，純查詢與切分在 `features/keigo/engine/keigoCoaching.ts`（禁 three／React）；浮層拆成 `KeigoContextPill`／`KeigoFormulaCard`／`KeigoActionBadge`／`KeigoNoticeBoard`（和紙毛筆公告＋朱紅見習修了印＋朋友頭像＋重聽語音），樣式在 `styles/keigoCoaching.css` 與 `styles/keigoBoard.css`。選項文字不得夾帶括號劇透，錯因一律寫進 `hintZh`／`hintEn`。
        • 兩階段進度（首輪引導 ➔ 全街自由複習）：`features/keigo/engine/keigoStationFlow.ts` 的 `keigoFreeReviewUnlocked`（五站全完成才為 true）、`keigoStationEntry`（`locked`／`guided`／`greeting`／`replay`）與 `keigoStationReplayable` 是唯一判斷來源，沙盒的 `talkToKeeper` 只照這個結果決定寒暄、開題或重玩；自由複習狀態一律由記憶體裡的見習進度推導，**不得**新增 LocalStorage key 或改存檔結構。
        • 手機一屏免滑動：對話浮層的「重聽語音」是並排在 NPC 台詞列（`.keigo-frost-line-row`）裡的膠囊，`styles/keigo.css` 的 `@media (max-width: 900px)` 與 `@media (max-height: 540px)` 負責壓縮標頭、台詞、選項與「繼續」按鈕，`styles/keigoCoaching.css` 同步壓縮情境標籤／公式卡／動作徽章，讓三個選項與作答後的「繼續」在手機橫屏同一屏內完整呈現。
        • 店內出口雙保險：左上角操作卡片（`TeaStreetHud.tsx`）在店內只留「和店員說話」與醒目的「🚪 走出店面」，**不得**放「返回敬語島」；返回群島收在右上角收合式 `TeaStreetMenu.tsx`（含二次確認）。室內門口另有出口光圈與懸浮金色 ▼（純幾何在 `features/world/engine/teaStreetShopExit.ts`，3D 在 `interior/ShopInteriorExit.tsx`），踩進 `triggerRadius` 或點箭頭／光圈都會走出店面，玩家走近門口時 `shopExitCamera`／`shopExitPeekWeight` 會把鏡頭轉向門洞，光圈一定看得到。
        • 玩家手持道具與禮儀動作：站點對應集中在 `features/world/engine/teaStreetPlayerGesture.ts`（`TEA_STREET_STATION_PROPS`：和菓子店托盤、茶屋抹茶碗、老舖禮盒；`bowTilt`／`bowReach`／`bowLift` 是 2 秒、15° 的鞠躬曲線），模型工廠 `teaStreetHandProps.ts` 只用純幾何（不動 `public/`），`TeaStreetAdventurer.tsx` 復用 `CharacterModel` 的 `cheerHandsRef` 雙手錨點把道具捧在雙手之間，出店自動卸除。
        • 新增文案一律放 `data/keigo/ui.ts` 的中英成對常數 `KEIGO_UI_TEXT`（配 `keigoUiText`），`.tsx` 不得留中文常值。
        • 守門測試：`src/tests/world/teaStreetShopInteriors.test.ts`（四間對應、房間在町家內、四色和服、走動夾制、進店落點、機位）、`teaStreetShopVisit.test.ts`（狀態機、黑幕曲線、收斂、對話鎖）、`teaStreetOutdoorFlow.test.ts`（室外零擺設、匾額貼屋簷、燈箱錯位、箭頭浮動、佈告欄對焦與朋友站位）、`teaStreetShopExit.test.ts`（出口光圈位置、踩入判定、門口機位與箭頭浮動）、`teaStreetPlayerGesture.test.ts`（道具對應、15° 鞠躬曲線）、`teaStreetMobileLayout.test.ts`（一屏免滑動 CSS、店內出口按鈕與選單二次確認）、`src/tests/keigo/keigoFreeReview.test.ts`（兩階段進度）、`src/tests/app/keigoExperienceLayering.test.ts`（≤400 行與分層）。

2-7. 白川鄉假設島「合掌村實境體驗」四大分區：
        • 純資料 `src/data/shirakawa/`：`zones.ts`（四區機位、抵達點、展望台高度）、`worldProps.ts`（道具碰撞盒、雪道走廊、合掌屋 6m×5m×7m／60 度、三小屋 2m 棟距）、`interactions.ts`（站牌、雪階、大門、點燈開關）、`busRoute.ts`（四站站名與車內廣播稿）、`ui.ts`（繁中／英文介面文案）。
        • 純計算 `src/features/shirakawa/engine/`：`shirakawaGeometry.ts`（旋轉矩形 SAT）、`shirakawaCollisionAudit.ts`（植物不卡建築、雪道走廊零植物、招牌貼地垂直）、`shirakawaSceneMaps.ts`（分區查詢與走面）、`shirakawaInterior.ts`（和田家房間、圍爐裏、0.55m 機位淨距）、`shirakawaBusRide.ts`（3.4 秒接駁狀態機）、`shirakawaIllumination.ts`（近到遠點燈時序）、`shirakawaInteractions.ts`（熱點感應）。以上禁 three／React。
        • 3D 在 `src/components/islands/shirakawa/`：`zones/` 四張獨立分區（巴士站＆展望台、和田家、八幡神社三小屋、相逢橋）、`ShirakawaPropField` 依資料組裝道具、`ShirakawaInterior` 室內圍爐裏、`ShirakawaHotspots` 金色光環、`ShirakawaCameraRig` 環景機位、`ShirakawaHud` 與 `ShirakawaBusOverlay`。
        • 入口：`src/app/shirakawa/page.tsx`（動態載入 3D，`ssr: false`）；假設與條件島 `src/app/island/[islandId]/page.tsx` 掛 `ShirakawaEntrance` 入口卡。不新增 LocalStorage key、不改存檔結構、不動 `public/`。
        • 主島入口（施工單 2/3）：`data/shirakawa/portal.ts`（假設與條件島「合掌村へ」站牌與光圈、和田家室內出口光圈的幾何）、`features/shirakawa/engine/shirakawaPortal.ts`／`shirakawaInteriorExit.ts`（踩入判定與箭頭浮動），3D 在 `components/world/scenes/shirakawaPortal.tsx`（由 `IslandWalkScene` 依 `onEnterShirakawa` 掛載）與 `components/islands/shirakawa/ShirakawaInteriorExit.tsx`。
        • 冬夜 NPC（施工單 2/3）：純資料 `data/shirakawa/npcs.ts`（7 位 NPC 的身高 1.65／1.58／1.45m、站位、面向、配色、道具、日文提示與中英日寒暄、主線站點 1～6；神社巫女為自由互動 NPC）；純計算 `features/shirakawa/engine/shirakawaNpcMotion.ts`（idle／bow／nod／stepBack／tiltHead 曲線）、`shirakawaNpcPlacement.ts`（腳底貼地、橋面高度 `SHIRAKAWA_BRIDGE_DECK_Y`、站點查詢與穿模稽核 `shirakawaNpcAudit`）、`shirakawaGuideArrow.ts`（頭頂金色 ▼）；3D 在 `components/islands/shirakawa/npcs/`（`ShirakawaNpcBody`＋`ShirakawaNpcProps`＋`ShirakawaNpcActor`，朋友復用 `ChibiHead`）與 `ShirakawaNpcField`／`ShirakawaGuideArrow`，寒暄確認框 `ShirakawaNpcDialog`。
        • 室內出口雙保險：`ShirakawaHud` 在店內只留左上角「🚪 走出和田家」主按鈕，「返回假設島／返回群島地圖」收進右上角 `ShirakawaMenu`（≡ 選單，二次確認）；門口光圈與金色 ▼ 點擊或踩入皆可出屋。
        • 和田家室內說明卡手機收合：`@media (max-width: 900px), (max-height: 540px)` 把 `.shirakawa-interior-card` 壓成單行迷你膠囊（`max-height: 40px`，矮視口 34px），長篇說明收進 `.shirakawa-interior-hint-toggle`（「? 提示」，`aria-expanded`）展開態 `.is-expanded` 才顯示，女將、圍爐裏與門口光圈在手機橫屏完整露出。文案在 `data/shirakawa/uiView.ts` 的 `interiorHintToggle`。
        • 村長語序拼圖手機操作：`ShirakawaScrambleBoard` 只用 Pointer 事件（`onPointerDown/Move/Up`＋`touch-action: none`），嚴禁原生 HTML5 `draggable`；點積木後作答區每兩塊之間（含句尾）出現「＋」插入點（`.shirakawa-scramble-slot`），交給 `insertScrambleTile` 精準插進中間，點上方積木仍可直接退回。文案 `scrambleInsertHint`／`scrambleInsertSlot` 在 `uiView.ts`，守門在 `shirakawaScramble.test.ts` 與 `shirakawaScrambleBoard.vitest.ts`。
        • 玩家自由走動與過肩跟隨鏡頭（施工單 4）：設定 `data/shirakawa/player.ts`（碰撞半徑 0.3m、行走 3.1／點擊走位 3.9 m/s、鏡頭距離 4.6m、俯仰範圍）；純計算 `features/shirakawa/engine/shirakawaWalkSurface.ts`（木棧雪階連續斜坡、相逢橋 0.8m 緩坡、建築推出、莊川只留橋面走廊、分區邊界）、`shirakawaWalkMotion.ts`（相機相對移動意圖與一步位移）、`shirakawaFollowCamera.ts`（跟隨機位與平滑係數）、`shirakawaInteriorWalk.ts`（室內走道夾制與注視混合）；3D 在 `components/islands/shirakawa/ShirakawaPlayer.tsx`（Q 版主角＋腳底接觸陰影）與 `ShirakawaWalkRig.tsx`（鍵盤／搖桿／點擊走位＋OrbitControls 過肩鏡頭，室內改用固定安全機位）。點 NPC／互動熱點一律先走到定位再觸發，`ShirakawaScene` 的隱形雪地／榻榻米點擊層負責點擊走位；HUD「走上城跡展望台」只在分區 1 出現並以 `climbToken` 讓玩家沿雪階走上去。手機搖桿用 `components/ui/VirtualJoystick.tsx`，由 `ShirakawaIslandPage` 以 `useMobileViewport` 掛載。
        • 屋頂剖面與木牌尺寸：純計算 `features/shirakawa/engine/shirakawaRoofProfile.ts`（合掌屋 60 度人字屋頂、神社本殿倒 V 屋頂、三角形山牆縮放、閣樓木樑與暖窗比例、屋脊棟木與積雪層）與 `shirakawaSignLayout.ts`（支柱頂端鎖在 `boardBottomY`、窄牌立柱自動內收）；3D 只讀這份剖面，不得在元件內另寫角度。合掌屋前後山牆 `#3B2820`＋兩扇 `#FFB84D` 閣樓窗、神社本殿屋頂改為中央最高的人字屋頂。
        • 主島入口（施工單 4）：`data/shirakawa/portal.ts` 的 `SHIRAKAWA_ISLAND_PORTAL` 是登島廣場正前方的和風冠木門（門柱 3.1m、覆雪橫樑、深藍底金字橫匾、木框和紙燈籠、雙環暖金光圈、`triggerRadius` 1.15m），3D 在 `components/world/scenes/shirakawaPortal.tsx`，不得再掛發光球體或重複的懸浮文字膠囊。
        • 最終體驗打磨（施工單 5）：純資料 `data/shirakawa/walkBounds.ts`（和田家聚落可通行矩形，玩家在雪道邊緣被平滑夾制）、`data/shirakawa/uiView.ts`（望遠鏡賞景與語塊拖曳的中英文案）；純計算 `features/shirakawa/engine/shirakawaTripod.ts`（三隻腳腳尖貼地 y=0、頂端收束、雲台 1.35m）、`shirakawaBinocularView.ts`（目鏡長焦機位、環視夾制與拖曳／方向鍵換算）。展望台木護欄列入玩家碰撞（`SHIRAKAWA_PLAYER_BLOCKING_KINDS` 比 `SHIRAKAWA_SOLID_KINDS` 多一個 `fence`，仍不動 `data/` 的建築量體清單），語塊自由拖曳的中間插入與左右調換在 `shirakawaScramble`（`insertScrambleTile`／`moveScrambleTile`／`scrambleInsertIndex`）。3D 在 `ShirakawaBinocularCamera`／`ShirakawaBinocularOverlay`，狀態 hooks 在 `useShirakawaBinocular`／`useShirakawaToast`；賞景期間 `ShirakawaWalkRig` 保持掛載但整幀讓給目鏡相機，結束後鏡頭直接回到角色後上方。手機對話浮層在 `styles/keigo.css` 與 `styles/shirakawaKasetsu.css` 的 `max-width: 900px`／`max-height: 540px` 改成 78%～84% 寬、80dvh 高的半透明磨砂和紙懸浮視窗（`rgba(250, 245, 235, 0.86)` ＋ `blur(8px)`）。
        • 最終微調（施工單 6）：村長九題頒獎的「金色合掌達人印章」不再高舉過頭，改由 `SHIRAKAWA_GOLD_SEAL_HOLD`（胸口 `Y = 0.85m`、身體前方 `0.38m`、微微前傾 `-0.14` 弧度）定義，`shirakawaGoldSealHoldPose` 回傳位置／傾角／頂端高度，`shirakawaGoldSealClearanceTopY` 必須低於 `data/shirakawa/worldProps.ts` 的 `SHIRAKAWA_PAVILION_EAVE_Y`（木亭屋簷 2.0m，3D 亭頂直接讀這個常數）；頒獎鏡頭改平視胸口與臉部（`lift 1.02`／`targetHeight 0.95`）。玩家姿勢走共用的 `CharacterPose` 新增值 `hold`（`ChibiBody` 的 `HOLD_ARM_ANGLE`／`HOLD_ARM_FORWARD` 把雙臂收到胸前），`ShirakawaGoldSealShowcase` 不再讀 `cheerHandsRef`。
        • 望遠鏡賞景操控（施工單 6）：`features/shirakawa/engine/shirakawaBinocularView.ts` 的 `binocularCameraPose(pan, pitch, zoom)` 同時支援左右環視（`panLimit` ±24°）、上下俯仰（`pitchLimit` ±26°，正值抬頭）與 1.0x～2.5x 倍率（`binocularFov` = 基準 26° ÷ 倍率）；滾輪、雙指捏合與右下角 ＋／－ 按鈕一律走 `binocularZoomFromWheel`／`binocularPinchZoom`／`binocularZoomStep`。浮層的「✕ 結束眺望」必須維持 `z-index: 60`，且拖曳起點先以 `event.target !== event.currentTarget` 排除按鈕後才 `setPointerCapture`（否則指標捕獲會把 click 併吞，按鈕點不動、手機沒鍵盤就出不去）。
        • 守門測試：`src/tests/shirakawa/shirakawaLayout.test.ts`（尺寸、三小屋棟距、碰撞排除區、7 位 NPC 穿模稽核、雪松 7.5～9.5m、路牌文字）、`shirakawaWalk.test.ts`（雪階／橋面走面、建築與河岸碰撞、NPC 搭話站位、移動意圖與跟隨鏡頭）、`shirakawaRoofProfile.test.ts`（倒 V 屋頂、山牆與閣樓窗）、`shirakawaSignLayout.test.ts`（支柱零貫穿牌面）、`shirakawaInterior.test.ts`（室內機位淨距與室內走道）、`shirakawaBusRide.test.ts`（乘車狀態機）、`shirakawaIllumination.test.ts`（點燈時序）、`shirakawaNpc.test.ts`（NPC 資料、貼地、站點、箭頭與微動作）、`shirakawaPortal.test.ts`（冠木門尺寸、光圈與室內出口判定）、`shirakawaGoldSeal.test.ts`（胸前捧印章高度、屋簷淨空、3D 姿勢接線）、`shirakawaBinocularControls.test.ts`（俯仰／倍率純計算、✕ 按鈕層級與指標捕獲、操作提示雙語）、`shirakawaLayering.test.ts`（≤400 行、分層、雙語零殘留、場景掛載）。

2-8. 神佛文化雙島：⛩️「神社與御朱印島」與 🏯「古剎・除夜鐘島」（世界海域第 24 座島，施工單「神社與古寺分島」）。
        • 分島原則：古寺場景、108 除夜鐘與四大古剎圖鑑全部搬到獨立島 `temple-joya`（`/island/temple-joya`）；神社島只留鳥居、手水舍、拜殿、社務所、繪馬掛所與八座名社圖鑑，右側面板不再混入任何寺廟按鈕。全站島嶼總數 24（基礎 4／語意 10／文化體驗 6／秘境 4），文化體驗海域依序為神社島 → 古剎島 → 地理島 → 職人島，三座木橋串成一線。
        • 純資料：`src/data/culture/templeIsland.ts`（`TEMPLE_ISLAND` 東側獨立圓角島台、`TEMPLE_ISLAND_ARRIVAL` 登島落點、五大地標與 `TEMPLE_BLOCKS`／`TEMPLE_PROPS`／`TEMPLE_PALETTE`；不再有海峽與連通橋）、`src/data/culture/shrineIslandDeck.ts`（`SHRINE_PLATEAU` 恢復左右對稱 40×54 的完整神社島台）、`templeSensojiPlan.ts`（淺草寺中軸線：仲見世棚架剖面、寶藏門、五重塔分層、本堂屋頂剖面、松樹林與石燈籠座標，供島內場景與首頁縮圖共用）、`templeIslandCopy.ts`／`templeRitualCopy.ts`／`templeGoshuinCopy.ts`（中英成對，`.tsx` 不得留中文常值）。
        • 純計算 `src/features/culture/temple/engine/`：`templeIslandGeometry.ts`（圓角矩形內外、圓與矩形交集）、`templeIslandWalk.ts`（島台走面 0／鐘樓 0.9m 與大本堂 0.45m 只能走正面石階、`TEMPLE_STEP_LIMIT` 0.4m、`TEMPLE_SPAWN` 登島落點、`templeStepAllowed(fromY, toY)`）、`templeIslandCollision.ts`（碰撞排除區稽核）、`templeSignLayout.ts`、`templeWorshipMode.ts`（五步狀態機，不含跨島模式判定）。以上禁 three／React。
        • 3D 在 `src/components/islands/temple-joya/`：`scene/TempleIslandTerrace`（獨立島台、石板參道、枯山水）、`scene/TempleSanmon`（CanvasTexture 毛筆「風雷門」巨型和紙燈籠，不再掛浮動白牌）、`scene/TempleCenser`、`scene/TempleBellTower`（`useTempleBellRig` 的 `bellRef`／`strikerRef` ＋ `strikeToken` 聲波光環）、`scene/TempleHondo`、`scene/TempleNakamise`（仲見世通紅白棚架四座）、`scene/TempleHozomon`（寶藏門二重門，門牌朝參道）、`scene/TemplePagoda`（朱紅五重塔，塔簷逐層內縮＋金色相輪）、`scene/TemplePineGrove`（InstancedMesh 圓潤松樹林）、`scene/TempleNokyosho`＋`scene/TempleMonk`（復用 `ChibiNpcBody`／`ChibiNpcHead`）、`scene/TemplePropField`、`scene/TempleStepMarkers`、`scene/TempleIslandScene`；舞台 `TempleJoyaScene`（`IslandCanvas`）＋`scenes/TempleJoyaSceneContents`＋`scenes/useTempleWalker`＋`scenes/templeCameraRig`；頁面 `TempleIslandPage` 只掛 `panels/TemplePilgrimagePanel`（古寺五步＋108 鐘入口）、`panels/TempleBellQuestPanel`、`panels/TempleStepPanel`、`panels/TempleSelector`／`TempleGoshuinModal`（四大古剎圖鑑與五款御朱印，同步寫進冒險者護照）。
        • 神社島：`ShrineSceneContents` 不再組裝古寺，`useShrineWalker` 只用 `SHRINE_PLATEAU` 島緣淨距＋建築碰撞盒；`ShrineCatalogPanel` 只展示八座名社圖鑑；社務所御朱印由 `features/culture/shrine/shamushoGoshuin.ts`（`shrineGoshuinCount`／`shrineGoshuinComplete`／冪等 `applyGoshuinMirror`）計算與補寫，`ShamushoStampRitual` 在 `gateState === "ready"` 開窗瞬間自動入冊並勾第 5 步，關窗不回滾。
        • 五款御朱印 SVG 的書法質感：`components/culture/templeGoshuin/TempleGoshuinFrame.tsx` 的 `<text>` **不得**再掛 `feTurbulence`／`feDisplacementMap` 位移濾鏡（會在「百八煩悩」等筆畫邊緣撕出鋸齒破洞），文字只靠 `TEMPLE_GOSHUIN_SERIF` 明朝體堆＋`font-weight: 900`＋0.9 墨色描邊做飽滿墨韻；紙纖維雜訊只留在底紙的 `PaperGrain` 圖層。SVG 內**不得**放 `<title>`（原生灰框會蓋住中央毛筆字），無障礙名稱一律走 `<svg role="img" aria-label>`。守門在 `src/tests/app/templeGoshuin.test.ts`（渲染後零 `feDisplacementMap`、零 `<title>`、每個 `<text>` 無 `filter`）。
        • 世界地圖：`data/worldArchipelagoLayout.ts` 的 `temple-joya` 座標與 `islandBridges`（神社島 ↔ 古剎島）、`WorldLandmarks` 的 `case 'temple-joya'` 讀 `components/world/scenes/landmarks/templeJoya.tsx`（雷門 → 仲見世通 → 寶藏門 → 常香爐 → 大本堂的中軸縮圖）＋`templeJoyaParts.tsx`（屋頂、山門、大本堂、鐘樓、五重塔、松楓與石燈籠）＋`templeJoyaAxis.tsx`（仲見世棚架、寶藏門、常香爐）。
        • 守門測試：`src/tests/culture/templeIsland.test.ts`（獨立島台、登島落點、走面與高低差、扶手碰撞、碰撞排除區、雙語零殘留）、`templePilgrimage.test.ts`（五步狀態機與感應圈落在島內）、`templeRitualUi.vitest.ts`（右側面板五步＋108 鐘入口、英文零殘留）、`templeGestureAdvance.test.ts`／`templeStepNextClickable.vitest.ts`（演出 3D 禮儀動作後「下一步 →」永不禁用）、`templeSensojiAxis.test.ts`（中軸線、燈籠貼門楣、五重塔內縮、松樹圓冠、建築量體零相交）、`src/tests/world/templeJoyaAxis.test.ts`（首頁縮圖中軸線與方位）、`src/tests/app/templeIslandLayering.test.ts`（≤400 行、分層、神社島零寺廟殘留、獨立頁面掛載、不動存檔與 `public/`）、`src/tests/world/worldArchipelagoLayout.test.ts`／`compactLayout.vitest.ts`（24 島、文化四島三橋、包圍圈不重疊）。
        • 一鍵走到底：自動走位只在 `engine/templeAutoWalk.ts`（純計算，禁 three／React）實作，`useTempleWalker` 只負責把結果寫回角色。規則：① `TEMPLE_ARRIVE_DISTANCE = 0.25m` 是唯一的停步條件（走進定點半徑才回報抵達並自動開窗），② 不得再有任何「走一小段就停」的短逾時或單段步長上限，③ `TEMPLE_MAX_STEP = 0.35m` 只是防低幀率一步跨過定點的收斂上限，不是里程上限，④ 一步不會越過轉角（`stepLength = min(speed × delta, 到轉角距離, TEMPLE_MAX_STEP)`），⑤ 貼牆時先試單軸滑動、再試切線滑開，真的動不了才 `needsReplan` 重算路徑。守門在 `src/tests/culture/templeAutoWalkFlow.test.ts`（相鄰各站單次按鍵即抵達、登島落點走完五站、回頭重看上一站、低幀率 0.2s／幀仍收斂、被推離參道可補回、原始碼不得留 0.16m 停步或短逾時）。
        • 五站特寫機位：`engine/templeGestureCamera.ts` 以「絕對座標」定義 `TEMPLE_GESTURE_SHOTS`（每站 `actorPos`／`actorFacing`／`cameraPos`／`lookHeight`／`headHeight`），禁止再用「相對角色偏移」推算鏡頭（會被常香爐、鐘樓木柱、大本堂屋簷擋住）。山門 1.55m、常香爐 1.55m（風雷山門內側、寶藏門與常香爐之間的開闊參道 `x = 27.48`，正面斜角 40°）、鐘樓 1.8m（木柱圈外側）、大本堂 1.75m（階梯下仰拍）、納經所 1.55m。`templeShotSightBlockers`／`templeShotProblems` 做視線遮蔽稽核，`templeCameraRig` 依 `gestureStep` 在軌道鏡頭與定點機位間平滑混合；守門在 `src/tests/culture/templeGestureCamera.test.ts`。
        • 108 除夜鐘與手機一屏：`styles/templeRitual.css` 的 `.temple-bell-options` 固定 `repeat(2, minmax(0, 1fr))` 2 × 2 網格（桌面與手機同一套，不得退回單欄），並同步壓縮 `.temple-bell-modal` 內距、標題、模式切換鈕與進度條，讓標題／模式切換／進度條／日文＋中文題目／四個選項一屏免滑動。參拜作法 `@media (max-width:900px), (max-height:540px)` 走緊湊版：縮內距與行高、日文祈福語卡片減 padding、`演出 3D 禮儀動作` 與 `下一步 →` 以 `repeat(2, minmax(0, 1fr))` 並排；守門在 `src/tests/culture/templeMobileLayout.test.ts`。
        • 四座古剎整座建築群切換（施工單「四座古剎獨立建築切換」）：純資料 `src/data/culture/templeGroups.ts`（`templeBuildingGroup`／`templePaving`、京都／奈良／鎌倉的門與本堂量體、環島林位與花木配色，禁 three／React），3D 拆成四組彼此獨立的輕量子元件：`scene/AsakusaTempleGroup`（雷門 → 仲見世通 → 寶藏門 → 大本堂 ＋ 弁天山鐘樓 ＋ 五重塔 ＋ 松林）、`scene/KyotoTempleGroup`（仁王門 → 懸空清水舞台 ＋ 音羽三泉 ＋ 楓林）、`scene/NaraTempleGroup`（南大門 → 金銅八角燈籠 → 重簷大佛殿 ＋ 大佛鼻孔木柱）、`scene/KamakuraTempleGroup`（山門 → 紫陽花參道 → 露天青銅大佛），共用 `scene/TempleTerrace`（大本堂基壇／鐘樓高台／靜態鐘樓）、`scene/TempleGroupHall`（本堂量體）、`scene/TempleGroupTrees`（圓冠林木）。`scene/TempleIslandScene` 依 `templeBuildingGroup(templeId)` 條件渲染整組建築，**只有淺草有雷門、仲見世通與寶藏門**，常香爐與納經所是四座共用設施。左上角 HUD 的 `panels/TempleHudSwitcher`（`🏯 目前古剎 ▾`，桌面掛在 `shrine-quick-actions`、手機掛在狀態膠囊列）讀 `TEMPLE_SHRINE_GOSHUIN` 列出四座古剎與御朱印收集狀態，文案在 `src/data/culture/templeSwitchCopy.ts`。手機右側「參拜動線・古寺五步」面板在 `styles/templeRitual.css` 加上 `overflow-y:auto`／`-webkit-overflow-scrolling:touch`／`touch-action:pan-y`／`max-height:86vh`，底部「專屬文化體驗」卡片與按鈕 `flex-shrink:0`、間距 8px。守門測試：`src/tests/app/templeIslandLayering.test.ts`、`src/tests/culture/templeSignatureRitual.test.ts`、`templeSensojiAxis.test.ts`、`templeMobileLayout.test.ts`、`templeGestureCamera.test.ts`。

3. Three.js / React Three Fiber 效能與資源安全：
	• 拆分或新增 3D 場景時，必須確保 dispose() 正確釋放動態建立的幾何與材質，同時嚴禁誤釋放模組層級的共用材質（如 WORLD_SHARED_MATERIALS）。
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
