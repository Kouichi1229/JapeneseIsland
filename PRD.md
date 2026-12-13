Japanese Learning Islands（日語學習群島）

Product Requirements Document — PRD v2.0（定案版）

• 產品名稱： Japanese Learning Islands（日語學習群島）
• 產品代號： JLI
• 文件版本： v2.0（整合「語意主題分類＋跨級別同島比較」核心架構）
• 產品類型： Gamified Japanese Learning Platform / Interactive 3D Educational Web
• 目標平台： Desktop Web、Tablet Web、Mobile Web（RWD 自適應）
• 目標使用者： 日語零基礎初學者、JLPT N5～N1 考生、追求語感系統化的日語自學者
• 開發策略： MVP First，資料與 UI 嚴格解耦的可擴充架構
• 技術選型： Next.js (App Router)、TypeScript、Tailwind CSS、Three.js (@react-three/fiber / @react-three/drei)、Lucide Icons
• 預計部署： Vercel（純靜態／前端優先架構，進度存於 LocalStorage）

1. Product Vision｜產品願景與核心定位

1.1 解決痛點與產品概念

傳統日語教材多按照 JLPT 等級（N5 → N4 → N3 → N2 → N1）線性切割，導致學習者學到 N1 時，往往只背了零散的高階句型，卻無法將「意思相近、但語氣或書面程度不同的表現」串聯比較。
Japanese Learning Islands 打破檢定級別壁壘，採用**「語意功能＋學習痛點分島，島內由初級（N5）到高階（N1）縱向貫通」**的設計：
• 初學者：可從「基礎根基群島」（如五十音島、助詞島）無痛起步。
• 中高階／N1 考生：可直接進入「語意與痛點主題群島」（如原因與理由島、授受與使役被動島、擬聲擬態詞島），透過熟悉的初級句型喚起語感，再一路延伸至 N1 高階用法，並在同一張光譜表中看懂彼此的細微差異。

1.2 核心設計原則

1. 打破等級壁壘，保留程度標籤：不設「N5 文法島」、「N1 文法島」等死板分級島；每座語意島內皆同時收錄 N5～N1 句型，但每個條目仍保留精確的 JLPT 程度標籤與篩選功能。
2. 橫向語氣光譜對比：同島句型必須提供並排比較（口語 vs. 書面、客觀原因 vs. 主觀辯解、正面 vs. 負面語氣）。
3. 學習效率優先於遊戲裝飾：3D 浮空群島負責提供空間記憶與探索樂趣；進入課程後，2D 閱讀介面必須清晰、輕量、支援一鍵跳轉相關知識（如從 N1 複合助詞跳回基礎助詞解析）。
4. 低壓力互動強化記憶：隨堂練習不設倒數計時與懲罰機制，答錯自動收入錯題本並提供詳解。

5. World Architecture｜世界地圖與 14 座島嶼藍圖

世界地圖由 兩大浮空群島聚落（共 14 座主題島） 組成，所有島嶼皆可自由點擊飛行進入，不設強制解鎖門檻：

2.1 區域 A：基礎根基群島（Foundation Archipelago — 4 座）

專為建立日語底層骨架設計，同時涵蓋該領域從入門到高階的延伸用法。

島嶼 ID 島嶼名稱 核心定位與收錄範圍（由淺入深） 3D 視覺意象
kana-island
五十音初心島 平假名、片假名、清音、濁音、半濁音、拗音、長音與促音規則。 陽光沙灘、鳥居與假名石碑
particle-island
助詞航道島 【入門】 は/が、に/で、を/へ/と/から/まで辨析
【進階】 〜ばかり、〜だけ、〜ほど、〜くせに
【N1】 〜をよそに、〜をもって、〜に即して、〜にあって 多座橋樑與燈塔交織的港口
verb-island
動詞鍛造島 五段／上下一段／カ變サ變分類；ます形、て形、ない形、辭書形、た形、意向形、命令形、可能形變化規則。 齒輪工坊與鍛造爐
adjective-island
形容詞花園島 い形容詞、な形容詞的肯定／否定／過去／連用（副詞化）與名詞化（〜さ／〜み）變化。 四季花卉與色彩溫室

2.2 區域 B：語意與痛點主題群島（Semantic & Pain-Point Archipelago — 10 座）

涵蓋 N1 所有核心文法與考生最大痛點，每座島內部皆同時包含 N5/N4（打底）→ N3/N2（進階）→ N1（高階）的同類表現。

島嶼 ID 島嶼名稱 同島跨級別句型收錄範例（初級 → N1） 3D 視覺意象
reason-island
原因與理由島 【N5】〜から、〜ので → 【N4】〜ために → 【N3】〜ことから → 【N2】〜ばかりに → 【N1】〜ゆえに、〜とあって 因果天平與古籍圖書館
contrast-island
逆接與讓步島 【N5】〜けど → 【N4】〜のに、〜ても → 【N2】〜ものの、〜ながらも → 【N1】〜とはいえ、〜ものを、〜ながらに 雙面懸崖與風車
time-island
時間與契機島 【N5】〜とき、〜てから → 【N3】〜うちに、〜たとたん → 【N1】〜が早いか、〜や否や、〜そばから、〜なり 巨型日晷與沙漏遺跡
condition-island
假設與條件島 【N4】〜たら、〜ば、〜なら、〜と → 【N2】〜さえ〜ば → 【N1】〜とあれば、〜であれ、〜ないまでも、〜を限りに 分岔迷宮與羅盤塔
conjecture-island
推測與傳聞島 【N4】〜そうだ → 【N3】〜ようだ、〜らしい、〜みたい → 【N2】〜に違いない → 【N1】〜きらいがある、〜に難くない、〜んばかりだ 觀星台與雲海燈塔
extent-island
極限與強調島 【N5】〜も、〜だけ → 【N2】〜ばかりか、〜にすぎない → 【N1】〜だに、〜すら、〜きわまりない、〜の至り 險峻雪峰與雲端祭壇
voice-island
授受與使役被動島 【N5-N4】やる／あげる／くれる／もらう → 【N4】使役形、被動形、使役被動形 → 【N2-N1】敬語授受（差し上げる／いただく／くださる）、〜てやまない 雙向交匯的空中走廊
onomatopoeia-island
擬聲擬態詞島 【日常】ぐっすり、うっかり、すっきり → 【進階】しみじみ、ばったり → 【N1高頻】まざまざと、すんなり、うやむや、しぶしぶ 音樂森林與風鈴神社
keigo-island
敬語與正式書面島 【N4】尊敬語・謙讓語・丁重語基礎 → 【N2】商業書信敬語 → 【N1】新聞評論書面語（〜に至る、〜を踏まえ、〜をもって） 典雅和風宮殿與茶室
n1-challenge-island
N1 綜合試煉神殿 跨島易混淆句型大亂鬥、高頻考點辨析、綜合挑戰任務。 浮空神殿與試煉大門

3. Core Learning Experience & UI/UX｜核心學習體驗與介面規範

3.1 首頁：3D 浮空群島世界地圖 (/)

• 視覺分區：畫面清楚呈現「基礎根基群島（溫暖綠意自然風）」與「語意與痛點群島（天空神殿與山岳風）」兩大聚落。
• 地圖互動：
• 支援滑鼠拖曳旋轉、滾輪縮放、手機觸控操作。
• 點擊任一座島嶼，鏡頭平滑聚焦，側邊滑出「島嶼資訊預覽卡」（顯示島名、一句話定位、收錄級別範圍、學習進度條、「登島學習」按鈕）。
• 無障礙與效能降級：右上角固定提供「切換 2D 群島總覽」按鈕，讓低效能手機或想快速查閱的使用者一鍵切換為卡片網格清單。

3.2 島嶼學習主頁 (/island/[islandId])

進入任一座島後，以高閱讀效率的 2D 介面呈現，包含四大核心區塊：

1. 程度篩選器（Level Filter）：
   • 提供 [全部顯示 (N5～N1)]（預設）、[僅看基礎 (N5-N4)]、[僅看進階 (N3-N2)]、[僅看衝刺 (N1)] 切換按鈕，讓初學者不被 N1 嚇到，也讓 N1 考生能快速聚焦或回顧初級。
2. 【核心亮點】同島語氣光譜比較表（Nuance Comparison Matrix）：
   • 位於島嶼頁面頂部（可收合/展開），將該島所有句型依程度由淺入深並排，清楚列出：
   • 句型名稱 | JLPT 級別 | 語氣標籤（口語/書面/正式/負面） | 核心語意與一句話差異解析
3. 句型／知識點詳細卡片（Knowledge Cards）：
   • 標題與標籤：句型名稱、JLPT 徽章、語氣屬性標籤。
   • 接續公式：清晰標示詞性接續（如：V辞書形 ＋ が早いか）。
   • 中文解析與使用限制：說明語意、後句限制（例如「後句不可接意志、命令表現」）。
   • 情境例句：日文例句＋中文翻譯＋簡短對話/文章語境說明。
   • 知識關聯跳轉（Knowledge Links）：顯示「前置基礎（如：連回『助詞航道島』的『を』）」與「同島近義句型」，點擊可直接跳轉或開啟預覽。
4. 無壓力隨堂練習區（Interactive Quiz）：
   • 選擇題（Multiple Choice）：四選一，點擊立即判斷對錯並顯示詳解。
   • 簡單打字填空（Fill-in-the-Blank）：輸入關鍵字詞，自動處理全半形轉換、去除前後空白，支援多組可接受答案。
   • 回饋與收藏：答對累加島嶼進度；答錯自動將題目加入「錯題複習本」，並允許立即重試。

3.3 學習進度與錯題複習中心 (/review & /progress)

• 錯題複習本：集中列出所有答錯過的題目，支援依島嶼或 JLPT 級別篩選重練，答對後可手動移除或標記已掌握。
• 學習儀表板：顯示已探索島嶼數、已掌握句型數、已獲得島章、各島完成度百分比，並提供 JSON 進度匯出／匯入功能。

4. Data Architecture｜資料結構設計 (src/types/index.ts)

嚴格遵守「資料與 UI 分離」原則，所有教材存放於 src/data/，未來擴充 N1 題庫無需修改元件程式碼。
typescript
export type JLPTLevel = 'pre-jlpt' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface Island {
id: string;
name: string;
region: 'foundation' | 'semantic';
subtitle: string;
description: string;
themeColor: string;
position: [number, number, number]; // 3D 空間座標
}

export interface GrammarExample {
japanese: string;
chinese: string;
context?: string; // 使用情境說明（如：商務書信、日常對話）
}

export interface GrammarItem {
id: string;
islandId: string;
pattern: string;
jlptLevel: JLPTLevel;
connection: string; // 接續方式
nuanceTags: string[]; // 語氣標籤，如 ['口語', '客觀原因'] 或 ['書面', '硬派正式']
explanationZh: string;
comparisonNote: string; // 用於「同島語氣比較表」的一句話差異重點
restrictions?: string; // 文法使用限制（如：後句不能接意志表現）
examples: GrammarExample[];
relatedIds: string[]; // 關聯知識 ID（可跨島連回助詞島或同島近義句型）
}

export interface QuizItem {
id: string;
islandId: string;
grammarId: string;
type: 'multiple-choice' | 'fill-in';
question: string;
options?: string[]; // 選擇題選項
correctAnswers: string[]; // 支援多個正確答案（用於填空題容錯）
explanation: string; // 詳解
jlptLevel: JLPTLevel;
}

export interface UserProgress {
completedGrammarIds: string[];
completedQuizIds: string[];
incorrectQuizIds: string[];
earnedBadgeIslandIds: string[];
updatedAt: string;
}
請謹慎使用程式碼。

5. Project Directory Structure｜專案目錄規範

text
src/
├── app/
│ ├── page.tsx # 首頁（3D 浮空群島地圖 + 2D 切換視圖）
│ ├── island/[islandId]/page.tsx # 島嶼學習主頁（篩選器 + 比較表 + 卡片 + 測驗）
│ ├── review/page.tsx # 錯題複習本
│ └── progress/page.tsx # 學習進度總覽與 JSON 匯出/匯入
├── components/
│ ├── world/ # 3D 場景元件 (IslandScene, FloatingIslandMesh, MapControls)
│ ├── island/ # 島嶼介面元件 (ComparisonTable, GrammarCard, LevelFilter)
│ ├── quiz/ # 互動測驗元件 (MultipleChoiceQuiz, FillInQuiz)
│ └── layout/ # 導覽列、進度條、2D/3D 切換開關
├── data/
│ ├── islands.ts # 14 座島嶼的基礎定義與 3D 座標
│ ├── grammars/ # 依島嶼拆分的文法與知識資料檔
│ └── quizzes/ # 依島嶼拆分的測驗題庫資料檔
├── hooks/
│ └── useProgress.ts # LocalStorage 狀態管理與匯出/匯入邏輯
└── types/
└── index.ts # TypeScript 核心型別定義
請謹慎使用程式碼。

6. MVP Execution Scope｜第一階段開發驗收標準

第一階段（MVP）需先建立完整可運行的架構與核心體驗，並填入高品質真實日語教材（嚴禁使用假字）：

1. 完整建置 14 座島嶼骨架，在 3D 世界地圖中清楚呈現兩大聚落並可正常點擊導航。
2. 優先填滿 6 座核心示範島的完整教材與測驗（每島至少 5～6 個涵蓋 N5～N1 的條目 ＋ 3～4 題隨堂測驗）：
   • kana-island（五十音初心島）
   • particle-island（助詞航道島：涵蓋 は/が、に/で 到 N1 的 〜をよそに、〜をもって、〜に即して）
   • reason-island（原因與理由島：〜から、〜ので、〜ために、〜ことから、〜ばかりに、〜ゆえに）
   • contrast-island（逆接與讓步島：〜けど、〜のに、〜ものの、〜ながらも、〜とはいえ）
   • voice-island（授受與使役被動島：あげる/くれる/もらう、使役/被動/使役被動、敬語授受）
   • onomatopoeia-island（擬聲擬態詞島：ぐっすり、うっかり、しみじみ、まざまざと、すんなり）
3. 其餘 8 座島先建立完整的島嶼頁面與 1～2 筆精選 N1/基礎對照範例，確保全站無死連結。
4. 確保 npm run build 與 npm run dev 零錯誤通過，手機與桌機皆可流暢操作。
