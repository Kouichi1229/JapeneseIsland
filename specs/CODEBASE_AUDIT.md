# JapeneseIsland 專案架構盤點與重構建議書

- **專案名稱：** 太陽島ポカポカ｜陪你日語旅行成長
- **GitHub：** https://github.com/Kouichi1229/JapeneseIsland
- **盤點日期：** 2026-12-21
- **盤點分支：** main
- **文件目的：** 第二階段程式碼整理與架構重構
- **本次範圍：** Read-only Audit，不修改任何既有程式碼。

---

# 第一部分：專案目錄與檔案職責總表

## 1.1 專案技術架構

| 技術 | 目前版本／使用方式 | 職責 |
|---|---|---|
| Next.js | 14.2.35 | App Router、頁面路由、網站框架 |
| React | 18.3.1 | UI 與元件生命週期 |
| TypeScript | 5.7.3 | 型別系統 |
| Three.js | 0.187.0 | 3D 場景、幾何體、材質 |
| React Three Fiber | 8.18.0 | React 與 Three.js 整合 |
| Drei | 9.122.0 | R3F 常用 3D 輔助元件 |
| Tailwind CSS | 3.4.17 | CSS 工具類別 |
| Lucide React | 1.91.0 | 圖示 |
| Playwright Core | 1.66.1 | 瀏覽器自動化相關依賴 |
| tsx | 4.23.16 | TypeScript 腳本與測試執行 |

**目前沒有在 package.json 中看到：**

- Zustand。
- Redux。
- React Query / TanStack Query。
- 獨立的 CSS Modules 架構。
- ESLint 執行腳本。

目前主要狀態管理以 React Hooks 和既有的 `useProgress` 為核心。

## 1.2 專案根目錄

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 目前狀態評估 |
|---|---|---|---|
| `package.json` | 套件、版本與執行指令 | Next.js、React、R3F | 正常 |
| `package-lock.json` | npm 依賴版本鎖定 | package.json | 正常 |
| `next.config.mjs` | Next.js 設定 | Next.js | 正常 |
| `tsconfig.json` | TypeScript 編譯設定及路徑別名 | src/ | 正常 |
| `tailwind.config.ts` | Tailwind 主題及掃描設定 | globals.css | 正常 |
| `postcss.config.mjs` | CSS 編譯設定 | Tailwind | 正常 |
| `next-env.d.ts` | Next.js 型別宣告 | TypeScript | 正常 |
| `.gitignore` | Git 忽略規則 | Git | 正常 |
| `PRD.md` | 專案主要產品需求文件 | specs/ | 正常 |

## 1.3 App Router：src/app/

這是整個網站的路由入口。

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 目前狀態評估 |
|---|---|---|---|
| `src/app/layout.tsx` | 全站根佈局、字體、導覽、背景音樂 Provider | BgmManager、ThemeSwitcher、SupportNav | 正常 |
| `src/app/page.tsx` | 主世界入口、主 Canvas、島嶼導覽及首頁互動 | WorldScene、islands、useProgress | 過於肥大 |
| `src/app/globals.css` | 全站樣式、主題、元件及響應式樣式 | layout.tsx、各頁面 | 過於肥大 |
| `src/app/island/[islandId]/page.tsx` | 動態島嶼學習頁面 | grammars、quizzes、useProgress | 過於肥大 |
| `src/app/progress/page.tsx` | 學習進度、成就、御朱印展示 | useProgress、culture/selectors | 過於肥大 |
| `src/app/review/page.tsx` | 複習系統、題目選取、答題流程 | quizzes、shuffle、useProgress | 過於肥大 |
| `src/app/manifest.ts` | PWA Manifest | Next.js Metadata | 正常 |
| `src/app/icon.png` | 網站圖示 | PWA | 正常 |
| `src/app/apple-icon.png` | Apple 裝置圖示 | PWA | 正常 |

### App Router 主要問題

目前 `page.tsx` 同時承擔首頁畫面、Canvas 初始化、島嶼狀態與導覽互動。

建議未來讓頁面只負責：

1. 載入主要功能元件。
2. 管理路由層級狀態。
3. 組合各個 UI 區塊。

將實際場景與資料邏輯移至獨立模組。

## 1.4 components：src/components/

### A. world/：主世界 3D 系統

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 目前狀態評估 |
|---|---|---|---|
| `WorldScene.tsx` | 主世界 3D 場景、島嶼、角色、互動及場景組裝 | CharacterModel、IslandWalkScene、islandLayout | 過於肥大 |
| `IslandWalkScene.tsx` | 島嶼探索場景 | CharacterModel、islandLayout | 過於肥大 |
| `CanalIslandWalkScene.tsx` | 四季網美運河島場景 | CanalYataiArt、CanalIslandWalk | 過於肥大 |
| `CanalIslandWalk.tsx` | 運河島探索及場景互動 | CanalIslandWalkScene | 正常 |
| `KaraokeLoungeScene.tsx` | 卡拉 OK 場景 | KaraokeGame、音訊系統 | 過於肥大 |
| `KaraokeIslandWalk.tsx` | 卡拉 OK 島探索 | KaraokeLoungeScene | 正常 |
| `CharacterModel.tsx` | 3D 角色模型及角色外觀 | characterArt、CharacterCustomizerModal | 過於肥大 |
| `CharacterCustomizerModal.tsx` | 角色換裝 UI | cosmetics、CharacterModel | 過於肥大 |
| `CosmeticThumbnail.tsx` | 換裝商品縮圖 | cosmetics | 正常 |
| `FaceThumbnail.tsx` | 臉部縮圖 | faceTexture | 正常 |
| `EasterEggNpc.tsx` | NPC 與彩蛋互動 | NpcSpeechBubble | 過於肥大 |
| `NpcSpeechBubble.tsx` | NPC 對話框 | React | 正常 |
| `TreasureField.tsx` | 場景寶物與探索互動 | dailyTreasure | 正常 |
| `CultureLandmarks.tsx` | 文化景點場景模型 | 文化島資料 | 過於肥大 |
| `KawagoeShrineFacilities.tsx` | 川越神社設施 | ShrineWalkFacilities | 正常 |
| `ShrineWalkFacilities.tsx` | 神社設施模型 | Three.js | 正常 |
| `KyotoNinenzaka.tsx` | 京都二年坂場景 | Three.js | 過於肥大 |
| `KyotoSlopeSandbox.tsx` | 京都斜坡測試場景 | Three.js | 過於肥大 |
| `ShirakawaVillage.tsx` | 白川鄉建築模型 | Three.js | 正常 |
| `CanalYataiArt.tsx` | 運河島屋台美術 | Three.js | 過於肥大 |
| `spotDistricts.tsx` | 場景區域與建築群組裝 | ShirakawaVillage、nightLighting | 過於肥大 |
| `islandLayout.ts` | 島嶼位置及空間配置 | islands、WorldScene | 過於肥大 |
| `characterArt.tsx` | 角色相關 3D 美術 | CharacterModel | 過於肥大 |
| `craftWorkshopModels.tsx` | 工藝工作坊 3D 模型 | CraftsIslandScene | 過於肥大 |
| `nightLighting.ts` | 夜間光照設定 | WorldScene、spotDistricts | 正常 |
| `WorldFloatLabel.tsx` | 3D 浮動標籤 | Drei Html | 正常 |
| `SpotLandmarkMesh.tsx` | 景點 Mesh 元件 | Three.js | 正常 |
| `SceneLoadingOverlay.tsx` | 3D 場景載入畫面 | React | 正常 |

### B. islands/：三座文化探索島

#### japan-geography/

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `GeographyIslandPage.tsx` | 地理島頁面組裝 | GeographyIslandScene、JapanMiniatureMap | 正常 |
| `GeographyIslandScene.tsx` | 地理島 3D 場景 | Three.js | 正常 |
| `JapanMiniatureMap.tsx` | 日本微縮地圖 | prefectures、miniatureGeometry | 正常 |
| `PrefectureInfoPanel.tsx` | 縣市資訊面板 | prefectures | 正常 |
| `PrefectureMarker.tsx` | 縣市標記 | 地圖資料 | 正常 |
| `RegionSelector.tsx` | 地區選擇 | regions | 正常 |
| `miniatureGeometry.ts` | 地圖幾何轉換 | prefectureShapes | 正常 |
| `regionPalette.ts` | 地區顏色設定 | regions | 正常 |
| `DataSourceCredits.tsx` | 開放資料來源標示 | 資料授權文件 | 正常 |

#### shrine-goshuin/

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `ShrineIslandPage.tsx` | 神社島頁面組裝 | ShrineIslandScene、互動元件 | 過於肥大 |
| `ShrineIslandScene.tsx` | 神社島主要 3D 場景 | Three.js、CharacterModel | 過於肥大 |
| `ShrineEggScene.tsx` | 神社特殊彩蛋及互動場景 | R3F、CharacterModel | 過於肥大 |
| `ShrineLandmarks.tsx` | 神社景點與場景模型 | Three.js | 過於肥大 |
| `ShrineApproach.tsx` | 參拜入口 | ShrineIslandScene | 正常 |
| `ShrineRitualFlow.tsx` | 參拜儀式流程 | sanpaiRhythm | 正常 |
| `ShrineSelector.tsx` | 神社選擇 | shrines | 正常 |
| `ShrineSpecialEgg.tsx` | 特殊彩蛋 | ShrineEggScene | 正常 |
| `ShamushoStampRitual.tsx` | 御朱印授與互動 | GoshuinSvg、useCultureProgress | 正常 |
| `GoshuinPreview.tsx` | 御朱印預覽 | goshuinStyles | 正常 |
| `GoshuinCollectionButton.tsx` | 御朱印收藏操作 | useCultureProgress | 正常 |
| `OmikujiModal.tsx` | 御神籤互動 | omikuji | 正常 |
| `OmamoriShopModal.tsx` | 御守商店 | omamori | 正常 |
| `EmaWishModal.tsx` | 繪馬許願 | emaWishes | 正常 |
| `EmaPlaqueSvg.tsx` | 繪馬 SVG | React SVG | 正常 |
| `OmamoriSvg.tsx` | 御守 SVG | React SVG | 正常 |
| `emaPlaqueModel.tsx` | 繪馬 3D 模型 | Three.js | 正常 |
| `shrineSceneMaterials.ts` | 神社場景材質 | Three.js | 正常 |
| `ShrineRouteIcons.tsx` | 神社路線圖示 | Lucide | 正常 |

#### traditional-crafts/

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `CraftsIslandPage.tsx` | 工藝島頁面 | CraftsIslandScene | 正常 |
| `CraftsIslandScene.tsx` | 工藝島 3D 場景 | craftWorkshopModels | 正常 |
| `CraftWorkshopModal.tsx` | 工藝工作坊 UI | CraftsIslandPage | 正常 |
| `CraftWorkshopSelector.tsx` | 工藝項目選擇 | craftWorkshops | 正常 |
| `IndigoWorkshop.tsx` | 藍染工作坊入口 | IndigoDyeGame | 正常 |
| `MatchaWorkshop.tsx` | 抹茶工作坊入口 | MatchaWhiskGame | 正常 |
| `WagashiWorkshop.tsx` | 和菓子工作坊入口 | WagashiSculptGame | 正常 |

### C. minigames/：迷你遊戲

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `crafts/IndigoDyeGame.tsx` | 藍染遊戲、互動與繪製 | indigoDye、Three.js | 過於肥大 |
| `crafts/MatchaWhiskGame.tsx` | 抹茶刷茶遊戲 | matchaWhisk | 過於肥大 |
| `crafts/WagashiSculptGame.tsx` | 和菓子雕塑遊戲 | wagashiSculpt | 過於肥大 |
| `crafts/craftFeedback.tsx` | 工藝遊戲回饋 | craftMath | 正常 |
| `crafts/craftMath.ts` | 工藝數學運算 | 工藝遊戲 | 正常 |
| `geography/GeographyQuiz.tsx` | 地理問答 | geographyQuiz | 正常 |
| `geography/PrefectureMapQuiz.tsx` | 縣市地圖測驗 | prefectures、prefectureShapes | 過於肥大 |
| `geography/SilhouetteQuiz.tsx` | 縣市輪廓猜謎 | prefectureShapes | 正常 |
| `shrine/Sanpai3DStage.tsx` | 3D 參拜操作舞台 | SanpaiSequence | 過於肥大 |
| `shrine/SanpaiSequence.tsx` | 參拜步驟邏輯 | sanpaiRhythm | 過於肥大 |
| `shrine/Temizu3DStage.tsx` | 3D 手水舍舞台 | TemizuSequence | 過於肥大 |
| `shrine/TemizuSequence.tsx` | 手水舍操作流程 | shrineRituals | 正常 |

### D. games/、island/、quiz/

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `games/KaraokeGame.tsx` | 卡拉 OK 歌曲、播放、互動 | karaokeSongs、karaokeAudio | 過於肥大 |
| `games/VerbKarutaGame.tsx` | 動詞歌牌遊戲 | verbKarutaData、verbKarutaQuestions | 正常 |
| `island/CatComicPanel.tsx` | 貓咪漫畫互動面板 | islands | 過於肥大 |
| `island/ComparisonTable.tsx` | 文法比較表 | grammars | 正常 |
| `island/GrammarCard.tsx` | 文法卡片 | GrammarItem | 過於肥大 |
| `island/InteractiveWidget.tsx` | 島嶼互動工具 | Island 頁面 | 正常 |
| `island/KanaChart.tsx` | 五十音表 | kanaChartData | 正常 |
| `island/KanaWritingPractice.tsx` | 假名書寫練習 | kanaAudio | 正常 |
| `quiz/FillInQuiz.tsx` | 填空題 | QuizItem | 正常 |
| `quiz/FuriganaText.tsx` | 日文振假名顯示 | furigana | 正常 |
| `quiz/GlobalTrial.tsx` | 全站測驗 | quizzes | 正常 |
| `quiz/QuizFlashcard.tsx` | 測驗卡片 | QuizItem | 正常 |

### E. avatar/、audio/、layout/、shop/、ui/、culture/

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `avatar/AvatarUiIcons.tsx` | 角色換裝圖示與圖形 | SVG、CharacterCustomizerModal | 過於肥大 |
| `avatar/ChibiHeadAndHair.ts` | Q 版頭髮及頭部模型 | CharacterModel | 正常 |
| `avatar/headgearFactory.js` | 頭飾幾何模型工廠 | CharacterModel | 正常 |
| `audio/BgmManager.tsx` | 全站背景音樂 Provider | layout.tsx | 正常 |
| `layout/OnboardingModal.tsx` | 新手引導 | layout.tsx | 正常 |
| `layout/SupportNav.tsx` | 支援導覽 | layout.tsx | 正常 |
| `layout/ThemeSwitcher.tsx` | 主題切換 | globals.css | 正常 |
| `shop/ShopModal.tsx` | 商店 UI | islandShops、cosmetics | 正常 |
| `shop/SouvenirCollectionModal.tsx` | 紀念品收藏 | cosmetics | 正常 |
| `ui/GameIcons.tsx` | 遊戲圖示元件 | SVG、Lucide | 過於肥大 |
| `ui/ChangelogModal.tsx` | 更新日誌視窗 | changelog | 正常 |
| `ui/LandscapeGate.tsx` | 橫向畫面限制 | viewport hooks | 正常 |
| `ui/MobileActionButton.tsx` | 手機操作按鈕 | Tailwind | 正常 |
| `ui/OrientationHint.tsx` | 螢幕方向提示 | viewport hooks | 正常 |
| `ui/VirtualJoystick.tsx` | 虛擬搖桿 | WorldScene | 正常 |
| `culture/CraftRewardToast.tsx` | 工藝獎勵通知 | craft progress | 正常 |
| `culture/GoshuinSvg.tsx` | 御朱印 SVG | goshuinStyles | 正常 |
| `culture/JapaneseDateLabel.tsx` | 日本年號日期顯示 | japaneseEra | 正常 |

## 1.5 data/：資料層

這是未來最值得優先整理的區域之一。

### A. 主要遊戲與島嶼資料

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `data/islands.ts` | 16 座島嶼主資料與導覽 | WorldScene、page.tsx | 正常 |
| `data/islandShops.ts` | 特產商店資料 | ShopModal | 正常 |
| `data/cosmetics.ts` | 角色換裝與商品資料 | CharacterModel | 正常 |
| `data/changelog.ts` | 版本更新紀錄 | ChangelogModal | 正常 |
| `data/easterEggNpcs.ts` | NPC 彩蛋資料 | EasterEggNpc | 正常 |
| `data/kanaChartData.ts` | 假名教材資料 | KanaChart | 過於肥大 |
| `data/kanaKanjiReadings.ts` | 日文漢字讀音資料 | 教材元件 | 正常 |
| `data/karaokeSongs.ts` | 卡拉 OK 歌曲資料 | KaraokeGame | 過於肥大 |
| `data/verbKarutaData.ts` | 動詞活用資料及教材 | VerbKarutaGame | 過於肥大 |
| `data/verbKarutaQuestions.ts` | 動詞歌牌題庫 | VerbKarutaGame | 正常 |

### B. grammars/：文法教材

共 14 個島嶼教材檔案：

- adjective-island.ts
- condition-island.ts
- conjecture-island.ts
- contrast-island.ts
- extent-island.ts
- kana-island.ts
- keigo-island.ts
- n1-challenge-island.ts
- onomatopoeia-island.ts
- particle-island.ts
- reason-island.ts
- time-island.ts
- verb-island.ts
- voice-island.ts

職責：存放文法解說、範例與學習內容。

**評估：** 資料與 UI 已有分離，基本方向正確。應保留獨立教材檔案，不建議將 14 個島嶼全部合併成單一大型檔案。

### C. quizzes/：測驗題庫

共 14 個島嶼題庫：

- adjective-island.ts
- condition-island.ts
- conjecture-island.ts
- contrast-island.ts
- extent-island.ts
- kana-island.ts
- keigo-island.ts
- n1-challenge-island.ts
- onomatopoeia-island.ts
- particle-island.ts
- reason-island.ts
- time-island.ts
- verb-island.ts
- voice-island.ts

其中 `n1-challenge-island.ts` 約 61 KB，是較大型的單一題庫。

**評估：** 保留各島獨立題庫，另外建立共用題庫型別、驗證器與查詢工具。

### D. culture/：文化島資料

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `culture/regions.ts` | 日本八大地區 | prefectures | 正常 |
| `culture/prefectures.ts` | 47 都道府縣文化資料 | JapanMiniatureMap | 過於肥大 |
| `culture/prefectureShapes.ts` | 47 縣輪廓向量 | miniatureGeometry、SilhouetteQuiz | 過於肥大（資料體積） |
| `culture/shrines.ts` | 神社資料 | ShrineSelector | 正常 |
| `culture/shrineRituals.ts` | 參拜儀式資料 | SanpaiSequence | 正常 |
| `culture/crafts.ts` | 工藝資料 | CraftsIslandPage | 正常 |
| `culture/craftWorkshops.ts` | 工藝工作坊資料 | CraftWorkshopSelector | 正常 |
| `culture/geographyQuiz.ts` | 地理測驗資料 | GeographyQuiz | 正常 |
| `culture/geographyQuizGenerator.ts` | 地理題目產生器 | GeographyQuiz | 正常 |
| `culture/omikuji.ts` | 御神籤資料 | OmikujiModal | 正常 |
| `culture/omamori.ts` | 御守資料 | OmamoriShopModal | 正常 |
| `culture/emaWishes.ts` | 繪馬願望資料 | EmaWishModal | 正常 |
| `culture/goshuinStyles.ts` | 御朱印樣式 | GoshuinPreview | 正常 |

## 1.6 features/culture/：文化系統業務邏輯

這個資料夾是目前專案中值得保留並作為未來模組化範本的架構。

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `types.ts` | 文化系統型別契約 | 所有 culture 模組 | 正常 |
| `constants.ts` | 常數與限制 | culture 模組 | 正常 |
| `selectors.ts` | 資料查詢與篩選 | culture data | 正常 |
| `keepsakes.ts` | 收藏品相關邏輯 | 文化系統 | 正常 |
| `shrineRitualGate.ts` | 參拜完成條件 | ShrineRitualFlow | 正常 |
| `adapters/passportAdapter.ts` | 御朱印護照整合 Adapter | useProgress | 正常 |
| `adapters/avatarWardrobeAdapter.ts` | 角色換裝整合 Adapter | cosmetics | 正常 |
| `crafts/craftCompletion.ts` | 工藝完成處理 | craft games | 正常 |
| `crafts/indigoDye.ts` | 藍染工藝運算 | IndigoDyeGame | 正常 |
| `crafts/matchaWhisk.ts` | 抹茶工藝運算 | MatchaWhiskGame | 正常 |
| `crafts/wagashiSculpt.ts` | 和菓子工藝運算 | WagashiSculptGame | 正常 |
| `date/japaneseEra.ts` | 日本年號換算 | JapaneseDateLabel | 正常 |
| `hooks/useCultureProgress.ts` | 文化進度 Hook | cultureStorage、useProgress | 正常 |
| `persistence/cultureStorage.ts` | 文化進度 LocalStorage | cultureMigration | 正常 |
| `persistence/cultureMigration.ts` | 進度資料版本遷移 | cultureStorage | 正常 |
| `shrine/sanpaiRhythm.ts` | 參拜節奏邏輯 | SanpaiSequence | 正常 |
| `svg/goshuinScene.ts` | 御朱印 SVG 場景繪製 | GoshuinSvg | 過於肥大 |
| `svg/prefectureGeometry.ts` | 縣市 SVG 幾何處理 | prefectureShapes | 正常 |
| `svg/prefectureHitTest.ts` | SVG 點擊判定 | PrefectureMapQuiz | 正常 |

## 1.7 hooks/：共用 React Hooks

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `useProgress.ts` | 全站學習進度、存檔、角色與遊戲狀態 | localStorage、types | 過於肥大 |
| `useFaceTexture.ts` | 臉部材質 Hook | faceTexture | 正常 |
| `useLandscapeViewport.ts` | 橫向視窗監測 | LandscapeGate | 正常 |
| `useMobileAutoCenter.ts` | 手機自動置中 | 手機畫面 | 正常 |
| `useMobileViewport.ts` | 手機視窗偵測 | page.tsx | 正常 |
| `usePageVisibility.ts` | 頁面可見性偵測 | 音訊及動畫 | 正常 |
| `usePortraitViewport.ts` | 直向視窗偵測 | OrientationHint | 正常 |

## 1.8 utils/：共用工具

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `canalIsland.ts` | 運河島工具邏輯 | CanalIslandWalk | 正常 |
| `canvasQuality.ts` | Canvas 畫質與 DPR 設定 | R3F Scenes | 正常 |
| `dailyTreasure.ts` | 每日寶物邏輯 | TreasureField | 正常 |
| `faceTexture.ts` | 臉部材質生成 | useFaceTexture | 正常 |
| `furigana.ts` | 振假名處理 | FuriganaText | 過於肥大 |
| `japaneseSpeech.ts` | 日語語音相關功能 | Speech API | 正常 |
| `kanaAudio.ts` | 五十音音訊 | KanaChart | 正常 |
| `karaokeAudio.ts` | 卡拉 OK 音訊處理 | KaraokeGame | 正常 |
| `karaokeIsland.ts` | 卡拉 OK 島邏輯 | KaraokeIslandWalk | 正常 |
| `quizQuestion.ts` | 測驗題目工具 | quiz components | 正常 |
| `shuffle.ts` | 隨機排序 | review、games | 正常 |
| `soundEffects.ts` | 遊戲音效 | 多個場景 | 過於肥大 |
| `threeResources.tsx` | Three.js GPU 資源釋放與 WebGL 清理 | R3F Scenes | 正常 |

## 1.9 types/：共用型別

| 檔案路徑 | 主要功能說明 | 核心依賴／關聯檔案 | 狀態 |
|---|---|---|---|
| `src/types/index.ts` | 全站核心型別，例如 Island、QuizItem、CharacterAppearance、UserProgress | hooks、components、data | 正常，但需檢查與 features/culture/types.ts 的邊界 |

注意：目前存在兩套主要型別來源：

1. `src/types/index.ts`
2. `src/features/culture/types.ts`

這不是必然的重複。兩者應分別負責全站共用領域與文化功能領域，但需要檢查是否有重複定義相同的資料結構。

## 1.10 tests/：測試

目前已存在文化系統測試：

- `src/tests/culture/geographyQuizGenerator.test.ts`
- `src/tests/culture/prefectureHitTest.test.ts`
- `src/tests/culture/prefectures.test.ts`

目前測試覆蓋範圍偏向文化島純邏輯，尚不足以保護主世界、進度存檔及大型互動場景的重構。

## 1.11 specs/、docs/、scripts/

### specs/

| 檔案 | 用途 |
|---|---|
| `GUIDELINES.md` | 開發規範 |
| `AUDIO_SYSTEM_SPEC.md` | 音訊系統規格 |
| `CHANGELOG_MODAL_SPEC.md` | 更新日誌規格 |
| `CHARACTER_UPGRADE_SPEC.md` | 角色升級規格 |
| `KARAOKE_ISLAND_SPEC.md` | 卡拉 OK 島規格 |
| `KARUTA_GAME_SPEC.md` | 歌牌遊戲規格 |
| `OPEN_DATA_IMPORT_SPEC.md` | 開放資料匯入規格 |
| `PHOTOGENIC_CANAL_ISLAND_SPEC.md` | 運河島規格 |
| `PRD_CULTURE_ISLANDS.md` | 文化探索三島完整 PRD |
| `PRD_v2.1_Interactive_Upgrade.md` | 互動升級規格 |
| `SHOP_SYSTEM_SPEC.md` | 商店系統規格 |
| `SHRINE_IMMERSIVE_PRD.md` | 神社沉浸式體驗規格 |
| `audit-report.md` | 題庫品質稽核報告 |

### docs/

- `docs/cultural-islands/EXISTING_SYSTEM_AUDIT.md`
- `docs/cultural-islands/IMPLEMENTATION_NOTES.md`

這兩份文件很重要，已記錄文化島擴充時的既有系統盤點與實作決策。

注意：`EXISTING_SYSTEM_AUDIT.md` 的盤點基準是 2026-12-17 的 commit `3e02389`，不能直接當作 12/21 的完整現況。

### scripts/

目前包含：

- `import-open-data.mjs`
- `generate-prefecture-shapes.mjs`
- `generate-kana-audio.mjs`
- `normalize-app-icons.mjs`
- `verify-culture-data.mts`
- `verify-shrine-eggs.mjs`
- `check-quiz-quality.mjs`
- `import-from-materials.md`

建議保留 scripts 作為資料生成、匯入及驗證專用區，不要把這些功能混入 React 元件。

---

# 第二部分：架構痛點與可整理方向

## 2.1 第一級問題：大型檔案職責過度集中

以下是目前最值得優先關注的檔案。

### P0：主世界與核心場景

| 檔案 | 目前規模 | 問題 | 建議拆分方向 |
|---|---:|---|---|
| `src/components/world/WorldScene.tsx` | 約 4,118 行 | 場景、島嶼、角色、互動及燈光集中 | Scene、Lighting、NPC、Landmarks、Interactions |
| `src/app/globals.css` | 約 567 KB | 全站樣式集中在一個檔案 | styles/tokens、components、world、responsive |
| `src/components/world/CanalIslandWalkScene.tsx` | 約 1,961 行 | 運河場景與互動集中 | CanalEnvironment、CanalInteractions、CanalNPC |
| `src/components/world/spotDistricts.tsx` | 約 1,225 行 | 大量建築與區域場景集中 | 建築模型、區域配置、材質 |
| `src/components/world/islandLayout.ts` | 約 68 KB | 島嶼空間配置與資料混合風險 | Layout Data、Layout Helpers |

### P1：文化島與互動遊戲

| 檔案 | 目前規模 | 問題 | 建議拆分方向 |
|---|---:|---|---|
| `src/components/islands/shrine-goshuin/ShrineEggScene.tsx` | 約 1,620 行 | 彩蛋場景與互動集中 | Egg Models、Egg Interactions、Egg Scene |
| `src/components/islands/shrine-goshuin/ShrineIslandScene.tsx` | 約 1,033 行 | 3D 場景與操作流程混合 | ShrineEnvironment、ShrineObjects、ShrineController |
| `src/components/minigames/crafts/IndigoDyeGame.tsx` | 約 1,910 行 | 遊戲 UI、繪製、狀態與運算混合 | IndigoCanvas、DyeLogic、DyeState、DyeUI |
| `src/components/minigames/crafts/WagashiSculptGame.tsx` | 約 1,804 行 | 3D 雕塑與遊戲規則集中 | SculptGeometry、SculptRules、SculptUI |
| `src/components/minigames/crafts/MatchaWhiskGame.tsx` | 約 1,311 行 | 動畫、操作與計分混合 | WhiskAnimation、WhiskLogic、WhiskUI |
| `src/components/games/KaraokeGame.tsx` | 約 2,116 行 | 歌曲播放、音訊、UI 與進度混合 | KaraokePlayer、Lyrics、Scoring、Controls |

### P2：資料與進度

| 檔案 | 目前規模 | 問題 | 建議拆分方向 |
|---|---:|---|---|
| `src/hooks/useProgress.ts` | 約 729 行 | 多種進度與 LocalStorage 邏輯集中 | useProgress、progressStorage、progressMigration、progressSelectors |
| `src/app/page.tsx` | 約 1,340 行 | 首頁與場景初始化混合 | WorldPage、WorldCanvas、WorldHUD |
| `src/app/review/page.tsx` | 約 643 行 | 題目選取、作答及 UI 混合 | ReviewEngine、ReviewSession、ReviewUI |
| `src/app/progress/page.tsx` | 約 547 行 | 統計、成就、御朱印展示混合 | ProgressStats、AchievementPanel、PassportPanel |
| `src/data/verbKarutaData.ts` | 約 3,392 行 | 大型教材資料 | 維持生成資料，考慮依資料域分片 |
| `src/data/culture/prefectures.ts` | 約 847 行 | 47 縣文化資料 | 保持資料與查詢邏輯分離 |
| `src/features/culture/svg/goshuinScene.ts` | 約 33 KB | SVG 繪製邏輯集中 | SVG primitives、Stamp Layout、Scene Renderer |

以上行數是依 GitHub 目前可取得的檔案內容計算；globals.css 以檔案大小列示，未宣稱其精確行數。

## 2.2 第二級問題：UI 與業務邏輯混合

目前最需要注意的四種混合情況：

### A. LocalStorage 與 UI 混合

主要位置：

- `src/hooks/useProgress.ts`
- `src/features/culture/hooks/useCultureProgress.ts`
- `src/features/culture/persistence/cultureStorage.ts`

文化系統已經有相對完整的持久化層，但原有 `useProgress` 仍然相當龐大。

建議建立：

```text
src/features/progress/
├── hooks/
│   └── useProgress.ts
├── persistence/
│   ├── progressStorage.ts
│   └── progressMigration.ts
├── selectors/
│   └── progressSelectors.ts
├── adapters/
│   └── progressAdapter.ts
└── types.ts
```

原本 `useProgress` 保留向 UI 提供統一入口的角色。

重要原則：

- 不改變既有 LocalStorage Key。
- 不改變既有資料格式。
- 不直接覆蓋舊版使用者資料。
- 先抽離邏輯，再考慮資料格式升級。
- 必須確保文化島與既有進度系統的相容性。

### B. 題庫資料與測驗邏輯混合

目前題庫已經與元件分開，但不同測驗畫面可能各自處理：

- 題目亂數。
- 選項亂數。
- 答題判斷。
- 答案解析。
- 答題紀錄。
- 進度更新。

建議建立：

```text
src/features/quiz/
├── engine/
│   ├── questionSelector.ts
│   ├── answerEvaluator.ts
│   ├── optionShuffler.ts
│   └── quizSession.ts
├── hooks/
│   └── useQuizSession.ts
├── selectors/
│   └── quizSelectors.ts
└── types.ts
```

題庫本身仍保留在 `src/data/`。

不要讓教材資料依賴 React，也不要讓題庫資料直接操作 LocalStorage。

### C. Three.js 場景與互動邏輯混合

這是目前影響最大的技術債。

例如：

- WorldScene.tsx
- CanalIslandWalkScene.tsx
- ShrineIslandScene.tsx
- IndigoDyeGame.tsx

建議建立場景專屬模組：

```text
src/features/world/
├── components/
│   ├── WorldEnvironment.tsx
│   ├── WorldLighting.tsx
│   ├── WorldLandmarks.tsx
│   └── WorldNPCs.tsx
├── hooks/
│   ├── useWorldInteraction.ts
│   └── useWorldNavigation.ts
├── config/
│   ├── worldLighting.ts
│   └── worldCamera.ts
├── data/
│   └── worldLayout.ts
└── types.ts
```

注意：這是建議的新架構，不代表目前已經存在這些檔案。

場景元件只負責渲染與場景生命週期，遊戲規則則應該放在獨立邏輯模組。

### D. 音訊播放與遊戲畫面混合

目前有：

- `BgmManager.tsx`
- `soundEffects.ts`
- `kanaAudio.ts`
- `karaokeAudio.ts`
- `japaneseSpeech.ts`

建議整理成：

```text
src/features/audio/
├── providers/
│   └── AudioProvider.tsx
├── services/
│   ├── bgmService.ts
│   ├── soundEffectService.ts
│   └── speechService.ts
├── hooks/
│   ├── useBgm.ts
│   └── useSoundEffect.ts
└── types.ts
```

不必急著合併所有音訊功能。背景音樂、音效、語音及卡拉 OK 仍可保留各自獨立的播放策略。

## 2.3 第三級問題：重複程式碼與型別管理

以下是值得檢查的重複風險，不代表已經確認每一處都是重複實作。

| 檢查項目 | 涉及檔案 | 可能問題 | 建議 |
|---|---|---|---|
| 進度型別 | types/index.ts、features/culture/types.ts | 相似資料結構可能重複 | 明確區分全站與文化領域型別 |
| 3D DPR 設定 | canvasQuality.ts、各 Scene | 是否有重複的 Canvas 設定 | 統一 Canvas 設定入口 |
| WebGL 清理 | threeResources.tsx、各 Scene | 是否有手動 dispose 重複實作 | 統一資源生命週期管理 |
| 手機視窗偵測 | 多個 viewport hooks | resize、orientation 事件處理可能重複 | 建立共用 viewport service |
| 題目亂數 | shuffle.ts、各測驗元件 | 排序邏輯可能分散 | 統一題目選取工具 |
| 音訊播放 | soundEffects、kanaAudio、karaokeAudio | AudioContext 管理可能重複 | 檢查是否需要共用 AudioContext |
| SVG 圖示 | GameIcons、AvatarUiIcons、各 SVG | 圖示繪製方式分散 | 統一圖示規範，不強制合併所有圖形 |
| 樣式 | globals.css、元件內樣式 | 相同樣式可能重複 | 建立 Design Tokens |

### 特別需要注意：型別重構

不要為了讓資料夾看起來整齊，就將所有型別塞進單一 `types/index.ts`。

建議：

- 全站共用型別：`src/types/`
- 文化系統型別：`src/features/culture/types.ts`
- 測驗領域型別：`src/features/quiz/types.ts`
- 世界場景型別：`src/features/world/types.ts`

這樣可以避免全站型別檔案變成另一個大型集中式模組。

## 2.4 第四級問題：疑似過度集中或需要確認的檔案

以下不應直接刪除：

| 檔案 | 檢查原因 | 建議 |
|---|---|---|
| `KyotoSlopeSandbox.tsx` | 名稱包含 Sandbox | 確認是否仍被正式場景引用 |
| `headgearFactory.js` | 與其他 TypeScript 模組並存 | 評估是否需要遷移至 TypeScript |
| `specs/PRD_v2.1_Interactive_Upgrade.md` | 可能與新版本 PRD 有部分內容重疊 | 確認文件版本與現行功能對應 |
| `docs/cultural-islands/EXISTING_SYSTEM_AUDIT.md` | 舊盤點文件 | 更新現況，而非刪除歷史紀錄 |
| `src/data/quizzes/*.ts` | 部分題庫有歷史品質稽核紀錄 | 重新驗證題庫品質，不要直接刪除 |
| `src/components/avatar/AvatarUiIcons.tsx` | 圖示檔案較大 | 檢查是否有未使用的圖示 |
| `src/app/globals.css` | 全站樣式高度集中 | 檢查未使用樣式與重複規則 |

**目前沒有足夠的完整引用分析證據，可以將上述任何檔案判定為確定廢棄。**

---

# 第三部分：第二階段優化執行順序

## 3.1 重構基本原則

本次重構採取四個原則：

1. 不一次重寫整個專案。
2. 不改變使用者既有進度資料。
3. 不改變既有 URL、遊戲流程及 UI 行為。
4. 每一批重構都必須可以獨立驗證、獨立回退。

建議每一個 Step 都建立獨立 GitHub Branch 與 Pull Request。

## Step 1：抽離純資料與型別

<badge color="success">最低風險</badge>

**目標：先整理不涉及 UI、React 狀態與瀏覽器 API 的部分。**

處理範圍：

- 共用型別。
- 題庫型別。
- 文法教材資料。
- 島嶼設定。
- 角色商品資料。
- 純運算工具。
- 資料驗證器。

建議目錄：

```text
src/
├── data/
├── types/
├── features/
│   ├── quiz/
│   │   └── types.ts
│   └── world/
│       └── types.ts
└── utils/
```

施工內容：

1. 檢查 `src/types/index.ts`。
2. 檢查文化系統型別是否有重複定義。
3. 將題庫共用型別集中。
4. 將純資料處理函式與 React 元件分開。
5. 保留現有題庫檔案的匯出介面。
6. 不改變教材內容及題目答案。

驗收條件：

- `npx tsc --noEmit` 通過。
- 原有資料匯入位置仍正常。
- 測驗題目數量不變。
- 不影響任何島嶼頁面。

## Step 2：抽離共用工具與存檔邏輯

<badge color="success">低風險</badge>

**目標：讓 UI 不再直接承擔資料儲存、資料遷移與共用業務邏輯。**

優先處理：

- `src/hooks/useProgress.ts`
- `src/utils/soundEffects.ts`
- `src/utils/furigana.ts`
- `src/utils/karaokeAudio.ts`
- `src/utils/kanaAudio.ts`

新增建議：

```text
src/features/
├── progress/
│   ├── hooks/
│   ├── persistence/
│   ├── selectors/
│   └── types.ts
├── quiz/
│   ├── engine/
│   └── hooks/
└── audio/
    ├── services/
    └── hooks/
```

施工順序：

1. 先分析 `useProgress` 的所有職責與外部呼叫點。
2. 抽離 LocalStorage 讀取與寫入。
3. 抽離資料正規化及遷移邏輯。
4. 抽離進度統計與查詢函式。
5. 保留 `useProgress` 作為相容入口。
6. 整理音訊與題庫共用工具。

特別要求：

- 保留既有 `jli-progress` 等存檔識別。
- 不更動舊版 JSON 結構。
- 不將同步存檔改為非同步而造成呼叫端行為改變。
- 確保文化島的 `useCultureProgress` 不受影響。

驗收條件：

- 新使用者能正常建立進度。
- 舊使用者能正常讀取既有進度。
- 遊戲完成後正確保存紀錄。
- 重新整理後資料仍存在。
- 文化島收藏與御朱印不遺失。

## Step 3：拆分大型 UI 與 3D 場景

<badge color="warning">中高風險</badge>

**目標：將大型元件轉換成可獨立維護的功能模組。**

建議先從非核心的文化島開始，再處理主世界。

第一批：

- IndigoDyeGame.tsx
- MatchaWhiskGame.tsx
- WagashiSculptGame.tsx
- ShrineEggScene.tsx

第二批：

- ShrineIslandScene.tsx
- CanalIslandWalkScene.tsx
- spotDistricts.tsx
- CharacterModel.tsx

第三批：

- WorldScene.tsx
- IslandWalkScene.tsx
- page.tsx

建議架構：

```text
src/components/world/
├── WorldScene.tsx
├── scenes/
│   ├── WorldEnvironment.tsx
│   ├── WorldLighting.tsx
│   └── WorldLandmarks.tsx
├── characters/
│   ├── CharacterModel.tsx
│   └── CharacterAnimation.tsx
├── interactions/
│   ├── WorldInteraction.tsx
│   └── WorldNavigation.tsx
└── ui/
    ├── WorldHUD.tsx
    └── WorldLabels.tsx
```

注意事項：

- 不要在拆分時改變 Three.js 幾何體。
- 不要任意更改 Mesh 的位置、旋轉及縮放。
- 不要改變 React Three Fiber 的掛載及卸載順序。
- 注意 useFrame、useMemo 與 useRef 的生命週期。
- 不要重複建立 GPU 資源。
- 必須確認 dispose 不會釋放仍在使用的共用材質。
- 每次只拆分一個大型場景。

驗收條件：

- 場景視覺與原版本一致。
- 角色移動與互動正常。
- NPC、彩蛋及傳送正常。
- 手機及桌面均能正常執行。
- Canvas 卸載後沒有明顯 GPU 資源洩漏。
- 不發生 WebGL Context 遺失或重複建立問題。

## Step 4：統一樣式與品質驗證

<badge color="warning">整合階段</badge>

**目標：整理最後的共用樣式、工具及品質檢查機制。**

主要處理：

1. `src/app/globals.css`
2. `src/components/ui/GameIcons.tsx`
3. `src/components/avatar/AvatarUiIcons.tsx`
4. 重複的響應式樣式。
5. 共用的 Canvas 設定。
6. 未使用的元件與函式。

建議樣式目錄：

```text
src/styles/
├── tokens.css
├── themes.css
├── typography.css
├── layout.css
├── components.css
├── world.css
└── responsive.css
```

施工注意：

- 不要一次拆除所有 globals.css。
- 先建立樣式責任區域。
- 每次搬移一組樣式並比對前後畫面。
- 保留現有 CSS Class 名稱，除非有充分理由修改。
- 確認手機直向、橫向及桌面版。
- 檢查深色與淺色主題。

品質驗收：

- `npm run build` 成功。
- `npx tsc --noEmit` 成功。
- `npm test` 通過。
- `npm run verify:culture` 通過。
- `npm run verify:eggs` 通過。
- 主要 16 座島嶼可以正常進入。
- 地理島、神社島、工藝島功能正常。
- 學習紀錄、商店、角色換裝與音訊正常。

---

# 第四部分：重構管理與風險控管

## 4.1 建議 GitHub PR 拆分

| PR | 工作內容 | 風險 | 建議 |
|---|---|---|---|
| PR-01 | 純型別與資料整理 | 低 | 最先執行 |
| PR-02 | 純函式與共用工具整理 | 低 | 獨立驗收 |
| PR-03 | Progress / LocalStorage 抽離 | 中 | 必須驗證舊資料 |
| PR-04 | Quiz / Audio 模組整理 | 中 | 確認行為一致 |
| PR-05 | 文化島大型元件拆分 | 中高 | 每個場景獨立 PR |
| PR-06 | 主世界場景拆分 | 高 | 最後處理 |
| PR-07 | CSS 與全站 UI 整理 | 中 | 最後整合 |

## 4.2 重構期間禁止事項

- 不得直接刪除尚未確認未使用的檔案。
- 不得一次重寫 `WorldScene.tsx`。
- 不得將所有 3D 元件合併成單一場景。
- 不得為了簡化程式碼而改變遊戲規則。
- 不得更改 LocalStorage Key。
- 不得直接修改既有使用者存檔格式。
- 不得同時進行大型 UI 改版與程式碼重構。
- 不得在沒有畫面驗收的情況下修改 CSS。
- 不得在未確認 GPU 資源所有權時統一 dispose。

## 4.3 建議補強的測試

目前已有文化島純邏輯測試，下一階段建議補上：

| 測試類別 | 測試內容 | 優先程度 |
|---|---|---|
| Progress | 舊版存檔讀取及寫入 | P0 |
| Progress | 壞 JSON 與未知版本容錯 | P0 |
| Quiz | 題目選取及答案判斷 | P0 |
| Quiz | 選項亂數與題目數量 | P1 |
| Culture | 御朱印收藏及工藝獎勵 | P0 |
| World | 島嶼導覽與傳送 | P1 |
| Audio | 背景音樂切換與音效播放 | P1 |
| Three.js | 場景卸載與 GPU 資源清理 | P1 |
| Responsive | 手機直向與橫向 | P1 |

---

# 第五部分：最終架構目標

重構完成後，建議維持以下職責分層：

```text
src/
│
├── app/                    # Next.js 路由與頁面組裝
│
├── components/             # 可重複使用的 UI 與 3D 顯示元件
│
├── features/               # 各功能領域的業務邏輯
│   ├── progress/
│   ├── quiz/
│   ├── world/
│   ├── audio/
│   └── culture/
│
├── data/                   # 純資料、教材與題庫
│
├── hooks/                  # 跨功能共用 Hooks
│
├── types/                  # 全站共用型別
│
├── utils/                  # 跨領域純工具
│
├── styles/                 # 樣式與設計系統
│
└── tests/                  # 測試
│
specs/                      # 產品與技術規格
docs/                       # 開發紀錄及架構文件
scripts/                    # 自動化工具與資料生成
public/                     # 靜態圖片、音訊、模型
```

## 最重要的架構原則

**App 負責組裝、Components 負責顯示、Features 負責業務邏輯、Data 負責資料、Utils 負責通用工具。**

3D 場景則額外區分：

- Scene：場景組裝。
- Environment：環境與背景。
- Models：3D 模型。
- Interactions：互動行為。
- Controllers：控制與狀態。
- Config：場景設定。

這樣未來即使增加新的日本文化島嶼，也不需要反覆修改主世界核心程式。

---

# 最終盤點結論

目前 JapeneseIsland 已經具備相當完整的產品功能，並非需要推倒重來的專案。

真正的問題在於：

1. 主世界場景過度集中於大型 TSX。
2. 全站進度系統仍然承擔太多職責。
3. 3D 場景、互動與遊戲規則尚有拆分空間。
4. 全站 CSS 過度集中。
5. 題庫與音訊系統需要更明確的共用邏輯邊界。
6. 自動化測試尚不足以全面保護大型重構。

**我的建議是：不要先重構 WorldScene.tsx。**

先從 Step 1 的純資料與型別開始，再處理進度儲存系統，最後才動主世界 3D 場景。

這樣可以在維持現有遊戲功能的前提下，逐步降低技術債。

**本文件為架構盤點與施工規劃，不構成任何程式碼已完成重構的聲明。**
