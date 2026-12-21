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
	• 嚴禁隨意更改既有的 LocalStorage Key（如 jli-progress、jli-character、jli-daily-treasure:、jli-canal-yatai-tastings 等）。
	• 擴充存檔欄位時，必須在 src/features/progress/persistence/progressMigration.ts 補上預設值與舊版資料相容處理，確保既有玩家的金幣、進度、換裝、御朱印與 JLI1- 存檔碼 100% 正常讀取。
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
