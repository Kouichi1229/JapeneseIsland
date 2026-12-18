# Japanese Learning Islands — v2.1 遊戲化互動升級開發規格書

## 1. 升級目標與架構原則
* **核心痛點解決**：改善目前 `/island/[islandId]` 頁面中 `ComparisonTable` 與 `GrammarCard` 偏向靜態閱讀的枯燥感，將「語氣光譜差異」與「文法記憶」轉化為直覺的微互動體驗。
* **零額度浪費原則**：不修改 `src/data/` 下已建立的 14 座島嶼資料結構（所有新增欄位皆為 Optional），僅透過升級 `src/components/island/` 下的共用元件，讓全站 14 座島嶼自動套用新玩法。
* **效能與相容性**：純前端 CSS 動畫、SVG 互動與 Web Audio API 合成音效，不引入額外大型套件，確保手機端與 Vercel 靜態部署流暢運行。

---

## 2. 資料結構微調 (`src/types/index.ts`)
在現有 `GrammarItem` 介面中新增兩個**選填（Optional）**欄位，保持 100% 向後相容：

```typescript
export type InteractiveWidgetType = 
  | 'particle-spotlight'   // 助詞聚光燈 (如 は vs が)
  | 'giving-arrows'        // 授受視角方向箭頭 (あげる/くれる/もらう)
  | 'onomatopoeia-tactile' // 擬聲擬態詞觸覺 Q 彈按鈕
  | 'none';

export interface GrammarItem {
  // ...保留原有所有欄位 (id, islandId, pattern, jlptLevel, connection, nuanceTags, explanationZh, comparisonNote, restrictions, examples, relatedIds)
  
  // [v2.1 新增選填欄位]
  interactiveType?: InteractiveWidgetType; // 觸發專屬微物理互動小元件
  quickCheck?: {
    question: string;
    options: [string, string]; // 固定二選一，節奏明快
    correctIndex: 0 | 1;
    hint?: string;
  };
}
```

---

## 3. 分批推送任務拆解（共 3 個 PR，極度節省 OpenHands 額度）

### 🚀 推送批次 1（PR #1）：知識卡【翻牌蓋章挑戰】＋ 進度連動
* **目標檔案**：`src/types/index.ts`、`src/components/island/GrammarCard.tsx`
* **預計消耗額度**：2～3 次
* **功能規格**：
  1. **例句填空遮罩**：`GrammarCard` 正面的 `examples` 區塊，將例句中符合 `pattern` 核心字眼的部分加上點擊揭示（Blur/遮罩）開關，讓玩家先想一下再點開看答案。
  2. **卡片 3D 翻轉小測驗**：將原本的「標記為已學會」按鈕改為**「挑戰蓋章」**。點擊後卡片執行 CSS 3D 翻轉（`rotateY(180deg)`）。
     * **資料來源**：優先讀取 `item.quickCheck`；若該筆資料尚未設定 `quickCheck`，元件自動抓取 `item.examples[0].japanese` 挖空關鍵字，並從同島其他句型隨機抓 1 個作為干擾項，**自動生成二選一題目**（確保 14 座島立即可玩）。
  3. **實體蓋章回饋與存檔**：答對後播放輕脆的 Web Audio 合成蓋章音效（不需外部 mp3），卡片翻回正面並在右上角蓋上帶有微傾斜角度的「習得印章」Badge，同時呼叫 `useProgress()` 將 `item.id` 寫入 `completedGrammarIds`（並即時推進該島進度百分比）。

---

### 🚀 推送批次 2（PR #2）：語氣光譜【互動情境調音台】
* **目標檔案**：`src/components/island/ComparisonTable.tsx`
* **預計消耗額度**：2～3 次
* **功能規格**：
  1. **語氣調音滑桿（Tone Tuner Slider）**：在 `ComparisonTable` 頂部新增一個橫向拉桿（支援滑鼠拖曳與手機觸控滑動），刻度對應當前島嶼收錄的句型（依 `jlptLevel` 從 N5 到 N1 排列）。
  2. **即時情境氣泡（Dynamic Context Bubble）**：滑桿上方設置一個動態情境對話框：
     * 滑動時，高亮對應的表格列（自動平滑捲動對齊）。
     * 根據該句型的 `nuanceTags`（例如包含 `'口語'`、`'書面'`、`'正式'`、`'負面'`），動態切換對話框的**情境標籤與角色頭像狀態**（例如：`口語` 顯示「☕ 咖啡廳跟朋友聊天」、`書面/正式` 顯示「💼 商務會議／新聞社論」），並凸顯該句型的 `comparisonNote`（一句話差異重點）。

---

### 🚀 推送批次 3（PR #3）：三大痛點島【微物理互動沙盒】
* **目標檔案**：新增 `src/components/island/InteractiveWidget.tsx`，並嵌入 `GrammarCard.tsx`
* **預計消耗額度**：3～4 次
* **功能規格**：
  根據 `item.interactiveType`（或自動偵測 `islandId` 與 `pattern`）在 `GrammarCard` 內渲染對應的輕量互動元件：
  1. **助詞聚光燈 (`particle-spotlight`)**：適用於 `particle-island` 的 `は` 與 `が`。提供雙切換鈕，點擊 `は` 顯示柔和廣角背景光（強調主題）；點擊 `が` 顯示強烈聚光燈與角色彈跳動畫（強調主語焦點）。
  2. **授受視角方向箭頭 (`giving-arrows`)**：適用於 `voice-island` 的 `あげる / くれる / もらう`。繪製「我（私）」與「對方（相手）」兩個 SVG 節點，點擊不同動詞時，中間的動態虛線箭頭會切換流向與顏色（綠色代表往外給、金色代表流入我方）。
  3. **擬聲擬態詞觸覺按鈕 (`onomatopoeia-tactile`)**：適用於 `onomatopoeia-island`。點擊詞彙按鈕時，依據語意觸發不同的 CSS Spring 動畫（如 `ふわふわ` 軟綿綿會果凍般 Q 彈壓扁、`ドキドキ` 會規律跳動）並呼叫手機端 `navigator.vibrate?.(50)` 觸覺回饋。

  ---

## 4. 推送批次 4（PR #4）：自動出題智慧防呆 ＋ 動漫校園／家庭「使役受身」小劇場

### 4.1 修復 `GrammarCard` 自動出題邏輯（解決分類型卡片出題怪異）
* **問題原因**：部分知識卡屬於「規則與分類概念」（如 `五段動詞`、`一段動詞`、`清音` 等，或例句中無法成功挖空 `pattern`），強制用例句配 `pattern` 當選項會不自然。
* **智慧判斷邏輯**：
  1. **優先使用手動 `quickCheck`**：有寫專屬題庫就直接顯示。
  2. **檢查能否有效挖空**：若自動出題時，發現 `pattern` 無法在 `examples[0].japanese` 中成功挖空成 `＿＿`（例如規則分類卡、動詞變化卡），則**自動改用「核心語意／差異重點配對題」**：
     * 題目改為：`「{item.pattern}」的核心用法或語氣特色是下列哪一項？`
     * 正確選項：自動擷取 `item.comparisonNote`（或 `item.explanationZh` 的前 22 個字）。
     * 干擾選項：從同島其他句型的 `comparisonNote` 隨機抽取 1 個。
  3. **可選關閉測驗**：新增 `disableQuiz?: boolean` 欄位，若某些純概念卡片不想考選擇題，可設定為 `true`，按鈕直接顯示「蓋章已讀」。

### 4.2 新增微物理模組：動漫校園／家庭日常「使役受身小劇場」(`causative-passive-theater`)
* **適用位置**：`voice-island`（授受與使役被動島）中包含 `使役`、`受身`、`させられる`、`られる` 的卡片。
* **互動舞台設計（SVG 角色動畫 ＋ 情境切換按鈕）**：
  提供 4 顆動漫日常視角按鈕，點擊後上方漫畫舞台會播放對應的 SVG 角色表情、箭頭光波與日劇/動漫台詞：
  1. **【主動形】自己決定**：`ピーマンを食べる`（我自己吃青椒）— 角色開心自己夾菜。
  2. **【使役形】媽媽下令**：`ママが子供にピーマンを食べさせる`（媽媽逼小孩吃青椒）— 媽媽雙手叉腰發出金色指令波 ➔ 小孩冒汗。
  3. **【受身形】無辜躺槍**：`先生に廊下に立たされる／叱られる`（被老師罵／罰站）— 老師冒出怒氣符號發出紅色閃電 ⚡ 砸中學生，學生嚇到跳起。
  4. **【使役受身】被迫受害（重點！）**：`嫌いなピーマンを食べさせられる`（被迫吃討厭的青椒）— 兩段式動畫：先出現媽媽的金色指令波，接著小孩苦瓜臉流淚張嘴吞下，背景飄出「食べたくない…（好不想吃…）」彈幕，強化「90% 帶有不情願、受害情緒」的語感記憶。

