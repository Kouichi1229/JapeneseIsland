太陽島三大島嶼架構健康度審查與重構計畫
2026年12月25日 · @Kouichi Wang
基準：Kouichi1229/JapeneseIsland main，commit 1faf6cd（2026-12-25）。規範依據為 specs/AGENTS.md 與 specs/CODEBASE_AUDIT.md。本次只讀程式碼，沒有修改 repo。
標示：【查證】 讀程式碼或實際執行確認；【推論】 由程式結構推得，未量測；【未知】 目前無法判斷。
結論
1.  【查證】 最急的問題不是架構，而是存檔：JLI1- 存檔碼不含單字 RPG 存檔。換裝置後，jli-progress 的金幣已扣，買到的裝備卻不會帶過去。
2.  【查證】 沖繩島的兩個 Canvas 沒套用專案自己的手機防護。
3.  【推論】 戀愛島最大的手機風險是 NPC 模型面數與每隻各建一個 Draco 解碼器，需實機量測。
4.  【查證】 超過 400 行的非資料 .ts/.tsx 有 45 個。三大島嶼中，單字 RPG 沒有任何一個超標。
5.  建議 3 個 PR：存檔補洞 → 純邏輯抽離 → 畫面與效能。
基準驗證【查證】： npx tsc --noEmit 通過；npm test 通過（node:test 600、vitest 290）。npm run build 在沙盒因無法連到 Google Fonts 而失敗，改用 Next 的字型 mock 後通過。未跑 verify:eggs，未做任何實機或瀏覽器測試。
需要先修正的前提
• 【查證】單字 RPG 沒有行走、地形或 NPC 距離感應。 地形／碰撞／感應的共用底座只適用旅遊島與戀愛島。
• 【查證】角色外觀與定情信物已經共用。 各島都走 CharacterModel（信物由 appearance.equippedKeepsake 傳入），不需要再抽一層。
• 【查證】useGLTF 只用在一個模型（chibi-base.glb，約 109 KB）。戀愛島 NPC 走 GLTFLoader 並自行 dispose，所以「切島清 useGLTF」不是主要記憶體槓桿。
• 【查證】400 行在 AGENTS.md 是「建議」；即將超過 400～500 行時才是「必須主動抽離」。
• 【查證】CODEBASE_AUDIT.md（12-21）已過時。 例如它列 WorldScene.tsx 約 4,118 行，現在已低於 400 行。
• 【推論】「旅遊島」的範圍我依你的括號解讀為主世界＋文化島＋小遊戲，並一併檢查沖繩旅行島。
• 【查證】 沖繩島與單字 RPG 目前是站長預覽（有鎖），戀愛島需解鎖碼，因此上述風險現在的曝險面較小。解鎖碼寫死在前端，公開 repo 任何人都讀得到。
一、四層架構違規
【查證】 src/data/ 沒有 React、Three.js、localStorage 或 window 的實際使用（搜到的都是註解或英文台詞）。
嚴重度	位置	問題	修法
高	app/page.tsx（360、419、462、503–509、571、579、664、925 行）	頁面直接讀寫每日瓶、造訪紀錄、版本提示、主題	各自移入 features/*/persistence
中	app/island/[islandId]/page.tsx（270–271）	重複處理 jli-visited-islands，另有 useVisitedIslandIds	合併成單一模組
中	components/ 的 ThemeSwitcher、BgmManager、CharacterCustomizerModal、KanaWritingPractice	元件直接碰 localStorage	抽 persistence，key 不改
中	features/okinawa/engine/followAlong.ts（11–12）	features 反向 import components/games/karaoke	把比對純函式移到 features/karaoke
中	components/world/love/loveLayout.ts、components/world/islandLayout.ts	地形高度與碰撞純函式放在顯示層	移到 features/love、features/world，原路徑 re-export
中	LoveIslandScene、LoveNpc、okinawaPlayerRig、VocabRpgIslandPage.finishBattle	互動判定、NPC AI、移動、結算規則寫在元件內	抽成 engine／selectors
低	utils/vocabRpg/、utils/karaokeIsland.ts、utils/canalIsland.ts	領域邏輯與存檔放在 utils/，不符 features/<領域> 結構	搬移即可，key 不改
低	data/culture/geographyQuizGenerator.ts（455 行）	出題邏輯放在資料層	移到 features/culture
低	data/changelog.ts；data/vocabRpg、data/love	data 反向 import 上層型別或常數	型別與常數下沉到 types.ts
二、400 行體檢（45 檔）
範圍：src/ 下非 data/、i18n/、tests/ 的 .ts/.tsx。【推論】 拆法是依各檔的頂層符號規劃；單一巨型元件（標 ※）的內部我沒有逐行讀，動手前要細讀。路徑省略 src/。
旅遊島：主世界與共用
行數	檔案	拆法
1550	app/page.tsx ※	useDailyMystery、useUnlockCodes、useWalkSession、WorldHud、IslandQuickNav
1505	components/world/islandLayout.ts	各島常數放 layout/<島>.ts，高度／碰撞函式放 features/world/engine
1114	components/world/characterArt.tsx	CharacterFace、CharacterHair、CharacterClothing、幾何建構
952	components/world/IslandWalkScene.tsx	WalkFx、EntrancePlaza、TouristNpcs、useWalkController
917	components/world/CharacterModel.tsx	buildChibiBody、ChibiHead、ChibiBody、PetCompanion
767	components/world/KyotoSlopeSandbox.tsx	KyotoSlopeProps、KyotoSlopeScene、外殼
729	components/world/CharacterCustomizerModal.tsx	PreviewStage、EyeMouthThumbs、useStageTheme
694	components/world/craftWorkshopModels.tsx	材質、建築零件、三個工坊
601	components/world/KaraokeLoungeScene.tsx	LoungeShell、StageProps、useLoungeWalker
570	components/world/CultureLandmarks.tsx	地理全像、神社兩檔
565	components/world/scenes/landmarks/beppu.tsx	植栽、池泉、吊橋
563	components/world/KyotoNinenzaka.tsx	instancing、KyotoBuildings、KyotoStreetProps
561	components/avatar/ChibiHeadAndHair.ts	臉部貼圖、頭部 mesh、髮型群組
559	components/world/EasterEggNpc.tsx	EasterEggFigure、互動外殼、slot 選擇函式
499	components/world/CanalYataiArt.tsx	暖簾貼圖、食物模型、展示台
493	components/world/scenes/landmarks/fuji.tsx	神社、自然景觀、火山
422	components/world/KawagoeShrineFacilities.tsx	風鈴、鯛魚箱
405	components/world/scenes/landmarks/kanazawa.tsx	依景點四檔
旅遊島：文化島與小遊戲
行數	檔案	拆法
1225	components/games/KaraokeGame.tsx ※	useKaraokePlayback、useKaraokeScoring、選曲面板、歌詞舞台
866	components/islands/particle-game/ParticleGameScenes.tsx	標籤與說明移 data/、CSS 移 styles/、各場景分檔
851	components/islands/shrine-goshuin/ShrineLandmarks.tsx	依神社分檔＋renderer 對照表
841	components/minigames/geography/PrefectureMapQuiz.tsx	mapViewport（純函式）、useMapPanZoom、地圖 SVG
722	features/culture/svg/goshuinScene.ts	驗證、primitives、插畫、序列化
708	components/minigames/shrine/Sanpai3DStage.tsx	道具、手勢特效、CameraRig
621	components/minigames/shrine/Temizu3DStage.tsx	水盤、柄杓、水特效
598	components/games/VerbKarutaGame.tsx ※	useKarutaMatch、KarutaCard、設定畫面
585	components/minigames/shrine/SanpaiSequence.tsx ※	useSanpaiSteps、手勢 Hook、提示 UI
562	components/minigames/crafts/wagashi/three/WagashiScene.tsx	麵糰、季節裝飾、工具
557	components/islands/shrine-goshuin/ShrineIslandPage.tsx ※	useShrineFlow、彈窗堆疊元件
512	components/islands/verb-dojo/VerbDojoScene.tsx	道場、人偶、紙飛機＋軌跡函式
461	components/minigames/crafts/matcha/three/MatchaScene.tsx	茶具、茶湯特效
401	components/minigames/crafts/IndigoDyeGame.tsx ※	useIndigoSession
其他頁面、教材與工具
行數	檔案	拆法
1663	components/avatar/AvatarUiIcons.tsx	依髮型／頭飾／寵物／紀念品分檔
671	components/island/CatComicPanel.tsx	貓姿勢、道具、場景
668	utils/furigana.ts	READINGS 字典移 data/
662	app/island/[islandId]/page.tsx	LandscapeQuizCard、useIslandStudy
626	app/review/page.tsx	parseQuestion 併入 features/quiz、呈現元件分出
594	app/progress/page.tsx	統計、稱號、存檔碼面板
565	components/ui/GameIcons.tsx	圖示本體分組
510	components/island/GrammarCard.tsx	buildQuiz 移 features/grammar、兩種卡片分檔
476	components/island/KanaWritingPractice.tsx	存檔、畫布函式、UI
417	features/culture/types.ts	純型別，可暫緩
409	components/island/InteractiveWidget.tsx	四種互動分檔
戀愛島
行數	檔案	拆法
408	features/love/audio/loveAudioManager.ts	loveSynth（和弦）、loveFade、對外控制
406	components/world/love/LoveIslandScene.tsx	useLoveWalker、findLoveTarget（純函式）
三、共用底座
【查證】 旅遊島（主世界、IslandWalk、沖繩）與戀愛島各自寫了鍵盤輸入、距離判定與移動限制。三大島嶼都有自己的 Canvas 設定。
建議介面（草案）：
// features/world/engine（純函式，不 import three）
interface WalkSurface {
  heightAt(x: number, z: number): number;
  resolve(fromX: number, fromZ: number, toX: number, toZ: number): { x: number; z: number };
}
interface Target { id: string; x: number; z: number; radius: number }
function findNearest(actor: { x: number; z: number }, targets: Target[]): Target | null;

// features/world/hooks
function useWalkInput(virtualMoveRef?): { current: { x: number; z: number } };

// features/audio/lifecycle
function useIslandAudio(o: { enter(): void; leave(): void; suspend(): void; resume(): void }): void;

// components/three
<IslandCanvas profile="standard" | "love" paused={boolean} solo={boolean}>
項目	建議	注意
地形與碰撞	各島實作 WalkSurface，不合併地形資料	戀愛島有滑牆判定，沖繩是圓形邊界，行為要原樣保留
距離感應	共用 findNearest	邊界用 <，半徑維持原值
IslandCanvas	效益最高。統一 frameloop、dpr、gl、context guard、cleanup	把 useSoloWebGLCanvas 從 vocabRpg/ 上移
音訊生命週期	共用切分頁守衛，BGM 引擎不合併	戀愛島守衛另處理 blur／pagehide；exampleVoice 本身沒有可見性監聽
對話框與立繪	暫不抽	泡泡已有 NpcSpeechBubble；立繪劇場只有戀愛島使用
資源釋放	RPG 的 4 份手寫 disposer 改用 disposeSceneResources	手寫版不釋放貼圖、不略過共用材質；RPG 目前沒有用 canvas 貼圖
四、手機 WebGL 記憶體與效能
優先	發現	建議
P1	【推論】 戀愛島同時 3 位 NPC，每個模型 12.5～17.5 萬三角形（ren 27.5～32.5 萬，範圍由現有測試保證），且預設投射陰影，陰影通道會再畫一次	實機量測；優先試關閉 NPC 即時陰影（改接地圓影），再考慮進一步減面
P1	【查證】 LoveNpc.tsx（87–90）每位 NPC 各建一個 DRACOLoader，卸載時才 dispose。官方建議建立單一實例重複使用	模組級單例，最後一個使用者離開時 dispose
P1	【查證】 OkinawaStreetScene.tsx（135）沒有切分頁或彈窗暫停、dpr 上限 1.75（專案註解的硬上限是 1.5）、手機仍開抗鋸齒、沒有 guardWebGLContext	換用 canvasDpr／canvasGl／usePageHidden
P1	【查證】 SouvenirRewardModal.tsx（52）在街景 Canvas 仍存在時再開第二個 Canvas	開啟時卸載或暫停街景，或改用靜態圖
P2	【推論】 晝夜切換（含劇場改時段）會換掉整組 NPC 並重新載入模型	量測切換瞬間的記憶體峰值
P2	【查證】 戀愛島的模組級共用幾何與材質沒有登記 markSharedMaterials，離島時會被 SceneResourceCleanup 一併 dispose，與 AGENTS.md 紅線字面不符。【推論】 下次使用會重新配置 GPU 資源，不致閃退	決定「離島釋放」或「保留」，寫清楚並加測試
P2	【查證】 jli-webgl-lost 只有 app/page.tsx 監聽，/vocab-rpg 路由沒有遺失後的提示	抽成 Hook 共用
已做得好的部分【查證】： 戀愛島只有 1 盞平行光、無點光源、使用 InstancedMesh、dpr 上限 1.25；單字 RPG 有單一 Canvas 鎖、low-power 與卸載清理。RPG 沒用 InstancedMesh，道具屋有 2 盞點光源。【推論】 目前不必優先處理。
【未知】 哪一項會讓特定手機閃退。沒有實機的記憶體與幀率數據，無法排定確切門檻。
五、三個 PR
每個 PR 都要跑 npx tsc --noEmit、npm test、npm run build，且可單獨 revert。
PR 1：存檔碼補洞（純邏輯）
• 比照 attachLoveState／splitLoveState，為 jli_vocab_rpg_v1 與 jli-culture-progress 加 adapter，掛進 useProgress 的匯出匯入（273–294 行）。
• 不改任何 key、不改 jli-progress 結構；存檔碼只多選填欄位。
• love_island_player_profile、卡拉 OK 紀錄等其他 key 也不在存檔碼內，是否納入由你決定。
• 需要你決定： 匯入時覆蓋還是合併。建議覆蓋，與戀愛島、沖繩一致。
• AGENTS.md 要求擴充欄位寫在 progressMigration.ts，但現行戀愛／沖繩用 adapter。建議沿用 adapter，並同步更新規範。
必補測試：
• 舊 JLI1- 碼（無新欄位）匯入後，本機 RPG 與文化進度完全不變。
• 新碼匯出再匯入，裝備、道具、通關星數、錯題、文化進度一致。
• 壞資料經 progressMigration／cultureMigration 回到安全值。
• 新欄位不會被寫進 jli-progress。
PR 2：純邏輯抽離（畫面不變）
• 抽 findNearest、WalkSurface；loveLayout 的碰撞函式移到 features/love，原路徑 re-export。
• 抽 RPG 戰鬥結算（finishBattle）為 reducer。
• 修 followAlong 的反向相依。
必補測試：
• 動手前先用現行函式產生座標取樣的 golden 值（橋、階梯、沙灘、斷崖、邊界），搬移後逐點相同。
• findNearest：剛好在半徑上、多目標同時在範圍、空清單。
• 結算：勝利取最高星數、撤退產生特訓題、錯題淨化只移除答對者。
• 跟讀比對搬移前後結果一致。
PR 3：畫面與手機效能
• 導入 IslandCanvas，先套沖繩兩個 Canvas 與 RPG。
• DRACOLoader 改單例。
• 拆 LoveIslandScene 與 loveAudioManager 到 400 行內。
必補測試：
• IslandCanvas 的設定解析（paused、hidden、mobile、profile）抽成純函式測試。
• solo 鎖：先到先得、釋放後接手。
• Draco 單例：重複取得同一實例，全部釋放後才 dispose。
• loveMemoryBudget.test.ts 以正規式比對原始碼文字，搬動 LoveNpc 或場景會讓它失敗；要同步改斷言，不能直接刪掉。
• 手動驗收：低記憶體手機進出戀愛島 10 次、切晝夜、切分頁、沖繩領獎彈窗。
不在這三個 PR 內： page.tsx、islandLayout.ts、KaraokeGame.tsx 等大檔拆分。它們風險較高，建議之後一檔一個 PR。
