
specs/ODAIBA_SCENE_AND_CUTSCENES.md — お台場うわさ島 實境融合與過場運鏡規劃書


1. 核心設計原則（最大化實境景色價值）

• 無黑屏切換（Seamless Camera）：開啟對話或「語氣調音台」時，不切換至全黑獨立畫面，而是將 3D 攝影機平滑平移至「玩家與 NPC 斜側面雙人構圖（Over-the-Shoulder）」，讓東京灣、彩虹大橋與建築群持續作為動態背景。
• 零骨架演戲動畫：所有回憶大戰、天色突變與全島反應，皆透過 「攝影機運鏡（Camera Tween）＋ 粒子特效（Particles）＋ 2D 畫面濾鏡（CSS Overlay）＋ 燈光色溫插值」 呈現，嚴禁製作複雜的 3D 怪獸打鬥或人物表情變形動畫。
• 可跳過機制：所有過場運鏡（Cutscene）右上角統一顯示 [ 跳過 / Skip ] 按鈕（最長不超過 4.5 秒），確保玩家二刷或測試時流暢不卡頓。

2. 場景細修時的「運鏡錨點（Camera Anchors）」預留清單

請在細修台場 3D 場景時，於以下 7 個關鍵地標記下精準的攝影機 position: [x, y, z] 與 lookAt: [x, y, z] 座標：

錨點 ID	對應地標區域	構圖取景目標（細修場景時重點美化處）	用途
cam_intro_overview	お台場海浜公園駅 → Decks 前	俯瞰車站出口、Decks 建築立面與自動販賣機旁光點通道	序章進島開場運鏡
cam_beach_footprints	おだいばビーチ（金色沙灘）	沙灘上的方格數位腳印、海浪邊緣與遠景彩虹大橋	第一章調查線索特寫
cam_statue_sky	自由女神像木棧道	自由女神像側面剪影＋海面上方天空盒（預留烏雲飄入空間）	第一章突變天色（樣態 そうだ）
cam_aquacity_cross	Aqua City ／ Hilton 前路口	現代玻璃帷幕建築與十字路口（對齊當年數據裂縫線框圖）	第二章 3D 視角錯位重疊解謎
cam_pier_horizon	海上バス船着場棧橋	棧橋欄杆、東京灣水面與高空數據裂縫粒子生成區	第三章老船員回憶運鏡
cam_battery_bush	台場公園・砲台跡深處	古老石垣、發光草叢與休眠數據種子（預留小怪物現身空地）	終章小怪物現身特寫
cam_info_board	台場公園入口電子看板	電子看板正面特寫（確保看板網格 UV 正對鏡頭無遮擋）	終章改寫全島傳聞特寫

2. 場景細修時的「運鏡錨點（Camera Anchors）」預留清單匯出到試算表

3. 五大關鍵過場動畫分鏡與程式規格（Cutscene Sequences）


Cutscene 01：序章・閃過的光點（cs_01_intro）

• 觸發條件：玩家首次進入「お台場海浜公園駅」出生點。
• 運鏡與特效（總長 3.5 秒）：
	1. 0.0s - 1.5s：鏡頭從 cam_intro_overview 高角度平滑推進（EaseOutCubic）至玩家身後。
	2. 1.5s - 2.8s：一團半透明藍色光點粒子沿著地面路徑快速竄過販賣機後方消失，留下 3 顆靜態微光數據碎片。
	3. 2.8s - 3.5s：交還玩家自由移動控制權，站前高中生（npc_station_student）頭頂冒出 ❗ 泡泡。
• 音效聯動：淡入 odaiba_exploration.mp3 ＋ 播放 odaiba_radar_beep.mp3。

Cutscene 02：第一章・突變的天色（cs_02_weather）

• 觸發條件：與自由女神像前遊客完成 ch1_s2 後自動觸發（ch1_s3 前置）。
• 運鏡與特效（總長 2.5 秒）：
	1. 0.0s - 1.2s：鏡頭轉向 cam_statue_sky 仰望海面天空。
	2. 0.5s - 2.0s：場景主光源（DirectionalLight）強度從 1.0 線性降至 0.55，天空色溫轉為陰鬱灰藍（#64748B），一朵深灰色雲層 Mesh 從海面平移飄至女神像上方。
	3. 2.0s - 2.5s：開啟 StemAssemblyUI（削去 ます 組裝 雨が降りそうだ）。答對後光線與雲層於 1.5s 內恢復晴朗。

Cutscene 03：第二章・幾年前的那一天（cs_03_flashback）

• 觸發條件：玩家在 Aqua City 前完成 CameraAlignPuzzle（3D 視角重疊對齊）。
• 運鏡與特效（總長 3.0 秒）：
	1. 0.0s - 0.3s：鎖定攝影機於 cam_aquacity_cross，畫面套上 2D CSS 懷舊濾鏡（grayscale(85%) contrast(120%) ＋ 橫向掃描線雜訊）。
	2. 0.3s - 2.5s：空中生成兩道青藍色發光裂縫粒子，攝影機執行微幅高頻震動（Camera Shake 振幅 0.08m，持續 1.2s），模擬當年大樓搖晃。
	3. 2.5s - 3.0s：濾鏡淡出恢復彩色現代景色，自動開啟商場資深店員對話（ch2_s1）。

Cutscene 04：終章・砲台跡的相遇（cs_04_monster_appear）

• 觸發條件：玩家走近台場公園砲台跡發光草叢並點擊 [ 撥開草叢 ]。
• 運鏡與特效（總長 3.5 秒）：
	1. 0.0s - 1.0s：全局燈光平滑切換為夕陽暖橘色溫（#FDBA74），鏡頭推近至 cam_battery_bush。
	2. 1.0s - 2.0s：草叢模型執行左右微幅擺動（Rotation Z ±8°），npc_tiny_data_monster 設為 visible: true 並以彈性動畫（Spring Scale 0 -> 1）探出頭，雙手抱著半個御飯糰。
	3. 2.0s - 3.5s：小怪物頭頂天線亮起微弱暖黃光，冒出 💦 泡泡，開啟終章對話。
• 音效聯動：odaiba_exploration.mp3 淡出，無縫淡入夕陽鋼琴曲 odaiba_epilogue.mp3。

Cutscene 05：終章・改寫全島傳聞（cs_05_finale_broadcast）

• 觸發條件：玩家在電子看板完成 RumorBoardRewriteUI 並點擊「全島廣播」。
• 運鏡與特效（總長 4.5 秒）：
	1. 0.0s - 1.0s：鏡頭特寫 cam_info_board，看板貼圖瞬間切換為暖黃色【データモンスターは、こわくないそうだよ！】。
	2. 1.0s - 3.4s：快速多機位蒙太奇（每處停留 0.8s）：
		• 鏡頭 A：站前高中生頭頂冒出 ✨
		• 鏡頭 B：沙灘工作人員頭頂冒出 ❤️
		• 鏡頭 C：自由女神像前遊客頭頂冒出 ✨
	3. 3.4s - 4.5s：鏡頭切回砲台跡，小怪物開心跳躍一下，身旁的「休眠數據種子」亮起微光，彈出通關獎勵卡「真実の伝達者」。
• 音效聯動：播放 odaiba_board_broadcast.mp3（車站廣播鐘聲＋閃光音）。

4. 場景實境互動埋點清單（給地圖配置用）

在細修 3D 場景時，請在以下座標放置對應的互動觸發器（Trigger Zone，半徑 2.5m）：
1. 數據光點探測器（ClueScanner 藍光粒子）：
	• 序章自動販賣機旁（解鎖 clue_light_dots）
	• 沙灘入口處（解鎖 clue_beach_print）
	• Marine House 前浪花線（解鎖 clue_water_ripple）
	• 台場公園紀念碑旁（解鎖 clue_park_plaque）
2. 地上拍照取景腳印貼花（Photo Spot Decal）：
	• 自由女神像木棧道正前方（玩家站上去可啟動「相機取景框 UI」，拍下帶彩虹大橋的影子照片）
3. 視角對齊光圈（CameraAlignPuzzle 發光地環）：
	• Aqua City 前十字路口人行道邊緣（朝向商場玻璃帷幕方向）
