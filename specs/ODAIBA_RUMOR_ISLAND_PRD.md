
PRD: お台場うわさ島 — 語氣調音台與互動解謎系統


1. 系統概述與開發原則

• 目標：為「お台場うわさ島」實作一套不依賴純文字選擇題的日語學習互動系統，透過「語氣調音台（Tone Tuner）」與「現場證據拼圖」完成 14 個推測／傳聞句型的劇情推進。
• 核心限制（必須遵守）：
	1. UI 層分離：所有「調音台滑桿、詞幹拆解、證據拖曳、電子看板改寫」皆實作在 2D HTML/React UI 覆蓋層，不更動底層 3D 角色骨架動畫。
	2. 表現規範：玩家台詞僅顯示純文字（不呼叫 TTS 語音生成）；NPC 僅以頭頂的「泡泡 emoji」與對話框文字反應，不程式化修改 3D 臉部表情。
	3. 無懲罰機制：選錯語氣不扣分、不觸發 Game Over，NPC 顯示困惑/吐槽 emoji 與提示後，保留在原步驟重試。

2. 核心狀態機與資料結構（State & Schema）


2.1 島嶼進度狀態 (OdaibaRumorState)

typescript
interface ClueCard {
  id: string;               // e.g., "clue_small_footprint"
  titleJa: string;          // e.g., "小さな光の足跡"
  titleZh: string;          // e.g., "微小的發光腳印"
  sourceType: 'hearsay' | 'visual' | 'evidence' | 'historical';
  unlocked: boolean;
}

interface GrammarNode {
  index: number;            // 1 ~ 15 (對應 14 個句型，そうだ拆傳聞/樣態)
  pattern: string;          // e.g., "〜そうだ（伝聞）"
  jlpt: 'N5' | 'N3' | 'N2' | 'N1';
  certaintyLevel: 1 | 2 | 3 | 4 | 5; // 調音台刻度 (1:純傳聞 -> 5:鐵證確信)
  unlocked: boolean;
  exampleJa: string;
}

interface OdaibaQuestState {
  currentChapter: 0 | 1 | 2 | 3 | 4; // 0:序章 ~ 4:終章
  currentStepId: string;
  collectedClues: string[];          // 已解碼的 ClueCard ID 列表
  unlockedPatterns: number[];        // 已點亮的 GrammarNode index
  boardRewritten: boolean;           // 終章電子看板是否已改寫
}
請謹慎使用程式碼。

2.2 15 個劇情節點與調音刻度對照表


Step ID	句型	調音刻度 (certaintyLevel)	互動類型 (mechanicType)	所需線索 ID
ch0_s1	〜そうだ（傳聞）	1（純聽說）	TUNER_SLIDER	clue_light_dots
ch1_s1	〜らしい	2（依跡象）	TUNER_SLIDER	clue_beach_print
ch1_s2	〜みたいだ	2（口語直覺）	TUNER_SLIDER	clue_tourist_photo
ch1_s3	〜そうだ（樣態）	3（眼看要發生）	STEM_ASSEMBLY（削ます＋そうだ）	clue_dark_clouds
ch1_s4	〜ようだ	3（客觀證據）	EVIDENCE_SLOT（雙證據槽）	clue_beach_print, clue_water_ripple
ch2_s1	〜かのようだ	3（宛如）	CAMERA_ALIGN（3D 視角重疊）	clue_crack_shadow
ch2_s2	〜んばかりだ	4（幾乎要）	TUNER_SLIDER	clue_crack_shadow
ch2_s3	〜かねない	4（危機預測）	TIMED_TUNER（10秒倒數）	clue_broken_signal
ch2_s4	〜まい	4（否定推測）	TUNER_SLIDER	clue_broken_signboard
ch3_s1	〜とばかりに	4（態度擬人）	TUNER_SLIDER	clue_sailor_log
ch3_s2	〜と言わんばかりに	4（進階擬人）	TUNER_SLIDER	clue_sky_rift
ch3_s3	〜に違いない	5（強確信）	EVIDENCE_SLOT（三證據拼圖）	clue_sky_rift, clue_net_log, clue_light_dots
ch3_s4	〜に難くない	5（書面推論）	TUNER_SLIDER	clue_park_plaque
ch3_s5	〜きらいがある	4（傾向點題）	TUNER_SLIDER	clue_park_plaque
ch3_s6	〜に相違ない	5（正式鐵證）	EVIDENCE_SLOT（新舊腳印重疊）	clue_beach_print, clue_old_photo
ch4_end	〜そうだ（傳聞改寫）	1（新傳聞廣播）	BOARD_REWRITE（撕貼標籤）	clue_tiny_monster

2.2 15 個劇情節點與調音刻度對照表匯出到試算表

3. 五大互動模組實作規格


模組 A：語氣調音台 (ToneTunerUI)

• 視覺構成：底部彈出式 2D 面板，包含一條 5 段刻度的橫向滑桿（1: 聽說傳聞 ～ 5: 鐵證無疑）、一個即時顯示接續變化的句子預覽框、以及「發送報告」按鈕。
• 互動邏輯：
	• 玩家拖動滑桿時，預覽框內的句尾語氣即時切換（例如：いるそうだ ↔ いるらしい ↔ いるようだ ↔ いるに違いない）。
	• 點擊發送後比對 selectedLevel === step.certaintyLevel：
		• 成功：播放清脆確認音效，NPC 頭頂觸發 ✨ 或 ❤️ emoji，點亮「うわさメモ」對應句型卡，推進 currentStepId。
		• 失敗：NPC 頭頂觸發 ❓ 或 💦 emoji，顯示針對該錯誤刻度的提示句（例如選太高時提示：「證據還不夠充分，不能說得這麼肯定喔」）。

模組 B：詞幹拆解組裝 (StemAssemblyUI)

• 應用場景：第一章自由女神像前（ch1_s3 樣態 〜そうだ 對比序章傳聞 〜そうだ）。
• 互動邏輯：
	• 畫面上顯示動詞原形方塊 [ 降ります ] 與目標語氣方塊 [ そうだ ]。
	• 玩家必須點擊或拖曳剪刀圖示，將 [ ます ] 削掉使其變成 [ 降り ]，才能把 [ そうだ ] 吸附上去。
	• 若未去 ます 直接硬接，方塊彈回並顯示接續提示：「樣態的 そうだ 要接在ます形去ます後面喔！」。

模組 C：現場光點探測與亂碼解碼 (ClueScanner)

• 3D 場景配置：在指定座標放置發光粒子特效（藍色數據光點）。
• 距離感應：當玩家 3D 座標距離未解鎖線索 < 8m 時，右上角「うわさメモ」圖示開始閃爍並發出微弱提示音；< 3m 時顯示互動按鈕 [ 調查數據殘留 ]。
• 解碼動畫：點擊後彈出 2D 卡片，文字從隨機片假名／符號亂碼（ﾃﾞｰﾀｴﾗｰ...）於 0.8 秒內逐字收斂為清晰日文線索，加入 collectedClues。

模組 D：3D 視角錯位重疊 (CameraAlignPuzzle)

• 應用場景：第二章 Aqua City 前回憶當年大戰（ch2_s1 〜かのようだ）。
• 互動邏輯：
	• 玩家走入地上發光圓圈後，2D 畫面疊加一層半透明「當年數據裂縫與建築殘影」線框圖。
	• 系統持續計算目前 3D 攝影機 yaw（水平角）與 pitch（仰角）與目標角度的誤差：
		• 當 abs(yaw - targetYaw) < 5° 且 abs(pitch - targetPitch) < 5° 維持 0.5 秒，自動鎖定視角、播放當年警報音效，並開啟 ToneTunerUI。

模組 E：終章電子看板改寫 (RumorBoardRewriteUI)

• 應用場景：終章於台場公園入口電子看板（ch4_end）。
• 互動邏輯：
	• 顯示看板畫面：【速報】台場には [ 怖い怪物 ] がいるそうだ。
	• 玩家拖曳「橡皮擦／撕除手勢」移除 [ 怖い怪物 ] 紅色標籤。
	• 從下方證據欄拖入 [ こわくないデータモンスター ] 綠色標籤，點擊「全島廣播」。
	• 廣播後全島 NPC 頭頂同步冒出 ❤️ emoji，觸發通關結算並發放冒險者護照「うわさメモ完成卡」。

4. 支線干擾項：「吹牛路人」規格 (BoastfulNPC)

• 在地圖放置 2 名支線 NPC（例如：沙灘邊的墨鏡觀光客、Decks 前的誇張攝影師），不計入主線強制進度。
• 互動方式：NPC 說出明顯語氣錯誤的台詞（如沒證據卻說 ゴジラに違いない），玩家可點擊 [ 出示證據吐槽 ] 並選擇對應的 ClueCard 反駁。成功反駁後 NPC 冒出 😅 emoji 並給予「謠言終結者」趣味貼紙。

5. 驗收標準（Acceptance Criteria）

1. 進度持久化：刷新頁面後，OdaibaQuestState（已收集線索、已點亮句型、當前章節）能正確從 localStorage 或既有存檔系統還原。
2. 無死鎖保證：所有需要線索卡才能開啟的調音台步驟，若玩家尚未撿取該線索，NPC 對話會明確提示前往哪個地標尋找，不會卡住無法推進。
3. 資源規範：確認無呼叫任何語音 API 產生玩家台詞音檔；所有 3D 粒子與光圈在離開台場島時正確銷毀釋放記憶體。
