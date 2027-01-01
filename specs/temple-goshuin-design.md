規劃書：《神社與寺院文化島（左神社・右古寺）》擴建與「除夜 108 鐘」實境體驗

一、 專案背景與核心定位

1. 設計動機：現有「神社與御朱印島」已具備成熟的 3D 參道走位、右側步驟引導面板與名社御朱印收藏系統。本企劃在不破壞首頁 23 島四大海域佈局的前提下，將原本的神社島向右側擴建一塊「古剎寺院區」，升級為「⛩️ 神社・寺院文化島（神佛並立雙區體驗）」。
2. 核心教育價值（神佛文化對比）：
   • 讓玩家在同一座島上透過 3D 建築外觀、參拜禮儀動作與日文詞彙，直觀分辨日本「神社（神道教）」與「寺廟（佛教）」的四大核心差異：1. 入口建築：鳥居（とりい） vs 山門（さんもん）2. 淨身儀式：手水舍（ちょうずや） vs 常香爐（じょうこうろ・撥煙祈福）3. 參拜禮儀：二拜二拍手一拜（拍手） vs 合掌一禮（合掌不拍手）4. 跨年與御朱印：初詣・社務所御朱印 vs 除夜の鐘（108 煩惱淨化）・納經所御朱印
3. 版權與合規基準：
   • 沿用全站合規紅線，四座古剎採用致敬日本知名古寺意象的原創名稱（浅草・金龍古寺、京都・音羽古寺、奈良・大佛古寺、鎌倉・長谷古寺），並於圖鑑區標註「本島為日語文化學習原創示意，非寺院官方授權商品」。

二、 3D 空間擴建與建築幾何規劃（左神社・右古寺）

1. 島嶼領土擴建與動線佈局（俯視座標規劃）

在現有神社島右側海面擴建一塊同高度的六角／圓角和風島台（Y = 0），中央以一座和風石板連通橋（無護欄穿模、兩側配矮石欄杆）銜接左右兩區：

<svg width="780" height="420" viewBox="0 0 780 420" xmlns="http://w3.org">
  <!-- 背景海洋 -->
  <rect width="780" height="420" rx="16" fill="#73B9C7" />
  <rect x="8" y="8" width="764" height="404" rx="12" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2" />

  <!-- 標題 -->
  <text x="390" y="36" text-anchor="middle" fill="#183A4A" font-size="18" font-weight="bold" font-family="sans-serif">
    神社・寺院文化島｜左神社・右古寺 俯視空間擴建與動線圖
  </text>

  <!-- 左側：現有神社領土島台 (X < 0) -->
  <polygon points="60,115 190,65 320,115 320,315 190,365 60,315" fill="#98C379" stroke="#5C8244" stroke-width="4" />
  <text x="190" y="96" text-anchor="middle" fill="#274718" font-size="14" font-weight="bold">【左區】現有神社領土 (X &lt; 0)</text>

  <!-- 左區節點 -->
  <rect x="135" y="120" width="110" height="36" rx="6" fill="#4A3525" />
  <text x="190" y="143" text-anchor="middle" fill="#FAF5EB" font-size="13" font-weight="bold">神社拜殿（拍手）</text>

  <rect x="105" y="175" width="75" height="30" rx="6" fill="#FAF5EB" stroke="#4A3525" stroke-width="2" />
  <text x="142" y="194" text-anchor="middle" fill="#3B2820" font-size="12">手水舍</text>

  <rect x="200" y="175" width="80" height="30" rx="6" fill="#FAF5EB" stroke="#4A3525" stroke-width="2" />
  <text x="240" y="194" text-anchor="middle" fill="#3B2820" font-size="12">社務所・繪馬</text>

  <rect x="135" y="255" width="110" height="34" rx="6" fill="#B83228" />
  <text x="190" y="277" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="bold">一之鳥居（入口）</text>

  <!-- 中央：和風石板連通橋 -->
  <rect x="316" y="218" width="118" height="36" fill="#D8D2C5" stroke="#4A3525" stroke-width="3" />
  <line x1="316" y1="224" x2="434" y2="224" stroke="#B83228" stroke-width="3" />
  <line x1="316" y1="248" x2="434" y2="248" stroke="#B83228" stroke-width="3" />
  <text x="375" y="208" text-anchor="middle" fill="#183A4A" font-size="12" font-weight="bold">和風連通橋</text>
  <text x="375" y="241" text-anchor="middle" fill="#3B2820" font-size="12" font-weight="bold">⇄ 神佛往來</text>

  <!-- 右側：擴建古寺領土島台 (X > 0) -->
  <polygon points="430,105 585,58 730,105 730,325 585,375 430,325" fill="#E6DFD3" stroke="#8C8275" stroke-width="4" />
  <text x="580" y="88" text-anchor="middle" fill="#3B2820" font-size="14" font-weight="bold">【右區】擴建古寺領土 (X &gt; 0)</text>

  <!-- 右區石板參道 -->
  <rect x="562" y="145" width="36" height="155" fill="#A8AEB2" />
  <line x1="580" y1="236" x2="645" y2="236" stroke="#A8AEB2" stroke-width="18" />

  <!-- 右區 5 大節點 -->
  <!-- Step 4: 大本堂 -->
  <rect x="515" y="108" width="130" height="40" rx="6" fill="#26292E" />
  <text x="580" y="133" text-anchor="middle" fill="#FFB84D" font-size="13" font-weight="bold">④ 大本堂（合掌不拍手）</text>

  <!-- Step 5: 納經所 -->
  <rect x="448" y="155" width="98" height="36" rx="6" fill="#FAF5EB" stroke="#4A3525" stroke-width="2" />
  <text x="497" y="178" text-anchor="middle" fill="#3B2820" font-size="12" font-weight="bold">⑤ 納經所（僧侶）</text>

  <!-- Step 2: 常香爐 -->
  <circle cx="580" cy="215" r="24" fill="#3A4A42" stroke="#FFB84D" stroke-width="2" />
  <text x="580" y="219" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="bold">②常香爐</text>

  <!-- Step 3: 弁天山鐘樓 (108除夜鐘) -->
  <rect x="625" y="212" width="96" height="48" rx="8" fill="#4A3525" stroke="#FFB84D" stroke-width="2.5" />
  <text x="673" y="233" text-anchor="middle" fill="#FFB84D" font-size="12" font-weight="bold">③ 弁天山鐘樓</text>
  <text x="673" y="250" text-anchor="middle" fill="#FAF5EB" font-size="11">108 除夜鐘</text>

  <!-- Step 1: 風雷山門 -->
  <rect x="515" y="294" width="130" height="38" rx="6" fill="#B83228" />
  <text x="580" y="318" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="bold">① 風雷山門（大紅燈籠）</text>
</svg>

### 古寺御朱印示意圖

# 四大古剎原創御朱印 SVG 設計稿（`specs/temple-goshuin-design.md`）

## 1. 浅草・金龍古寺（`asakusa-kinryu`）

<svg width="160" height="220" viewBox="0 0 160 220" xmlns="http://w3.org">
  <rect width="160" height="220" rx="8" fill="#FAF5EB" stroke="#4A3525" stroke-width="3" />
  <rect x="6" y="6" width="148" height="208" rx="4" fill="none" stroke="#B83228" stroke-width="1" stroke-opacity="0.4" />
  <!-- 朱紅蓮花輪印 -->
  <circle cx="80" cy="110" r="46" fill="none" stroke="#B83228" stroke-width="3.5" stroke-opacity="0.85" />
  <circle cx="80" cy="110" r="38" fill="none" stroke="#B83228" stroke-width="1.5" stroke-opacity="0.7" />
  <ellipse cx="80" cy="82" rx="8" ry="18" fill="none" stroke="#B83228" stroke-width="2" />
  <ellipse cx="80" cy="138" rx="8" ry="18" fill="none" stroke="#B83228" stroke-width="2" />
  <ellipse cx="52" cy="110" rx="18" ry="8" fill="none" stroke="#B83228" stroke-width="2" />
  <ellipse cx="108" cy="110" rx="18" ry="8" fill="none" stroke="#B83228" stroke-width="2" />
  <!-- 左上朱紅方印：金龍山 -->
  <rect x="18" y="20" width="28" height="44" rx="2" fill="none" stroke="#B83228" stroke-width="2" />
  <text x="32" y="34" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">金</text>
  <text x="32" y="46" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">龍</text>
  <text x="32" y="58" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">山</text>
  <!-- 中央毛筆直書：参拝記念・金龍古寺 -->
  <text x="80" y="64" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">金</text>
  <text x="80" y="94" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">龍</text>
  <text x="80" y="124" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">古</text>
  <text x="80" y="154" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">寺</text>
  <!-- 右側直書：浅草・風雷門 -->
  <text x="132" y="42" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">浅</text>
  <text x="132" y="58" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">草</text>
  <!-- 右下朱紅落款印 -->
  <rect x="114" y="164" width="28" height="28" rx="3" fill="#B83228" fill-opacity="0.9" />
  <text x="128" y="176" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">納経</text>
  <text x="128" y="187" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">之印</text>
</svg>

## 2. 京都・音羽古寺（`kyoto-otowa`）

<svg width="160" height="220" viewBox="0 0 160 220" xmlns="http://w3.org">
  <rect width="160" height="220" rx="8" fill="#FAF5EB" stroke="#4A3525" stroke-width="3" />
  <rect x="6" y="6" width="148" height="208" rx="4" fill="none" stroke="#B83228" stroke-width="1" stroke-opacity="0.4" />
  <!-- 朱紅三重波紋印（象徵音羽三泉） -->
  <circle cx="80" cy="110" r="46" fill="none" stroke="#B83228" stroke-width="3.5" stroke-opacity="0.85" />
  <path d="M44 102 Q62 92 80 102 T116 102" fill="none" stroke="#B83228" stroke-width="2.5" />
  <path d="M44 114 Q62 104 80 114 T116 114" fill="none" stroke="#B83228" stroke-width="2.5" />
  <path d="M48 126 Q64 118 80 126 T112 126" fill="none" stroke="#B83228" stroke-width="2.5" />
  <!-- 左上朱紅方印：音羽山 -->
  <rect x="18" y="20" width="28" height="44" rx="2" fill="none" stroke="#B83228" stroke-width="2" />
  <text x="32" y="34" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">音</text>
  <text x="32" y="46" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">羽</text>
  <text x="32" y="58" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">山</text>
  <!-- 中央毛筆直書：音羽古寺 -->
  <text x="80" y="64" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">音</text>
  <text x="80" y="94" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">羽</text>
  <text x="80" y="124" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">古</text>
  <text x="80" y="154" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">寺</text>
  <!-- 右側直書：京都 -->
  <text x="132" y="42" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">京</text>
  <text x="132" y="58" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">都</text>
  <!-- 右下朱紅落款印 -->
  <rect x="114" y="164" width="28" height="28" rx="3" fill="#B83228" fill-opacity="0.9" />
  <text x="128" y="176" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">慈悲</text>
  <text x="128" y="187" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">之印</text>
</svg>

## 3. 奈良・大佛古寺（`nara-daibutsu`）

<svg width="160" height="220" viewBox="0 0 160 220" xmlns="http://w3.org">
  <rect width="160" height="220" rx="8" fill="#FAF5EB" stroke="#4A3525" stroke-width="3" />
  <rect x="6" y="6" width="148" height="208" rx="4" fill="none" stroke="#B83228" stroke-width="1" stroke-opacity="0.4" />
  <!-- 朱紅八瓣蓮華寶印 -->
  <circle cx="80" cy="110" r="46" fill="none" stroke="#B83228" stroke-width="3.5" stroke-opacity="0.85" />
  <polygon points="80,68 92,98 122,110 92,122 80,152 68,122 38,110 68,98" fill="none" stroke="#B83228" stroke-width="2" />
  <!-- 左上朱紅方印：華嚴宗 -->
  <rect x="18" y="20" width="28" height="44" rx="2" fill="none" stroke="#B83228" stroke-width="2" />
  <text x="32" y="34" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">南</text>
  <text x="32" y="46" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">都</text>
  <text x="32" y="58" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">大</text>
  <!-- 中央毛筆直書：大佛古寺 -->
  <text x="80" y="64" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">大</text>
  <text x="80" y="94" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">佛</text>
  <text x="80" y="124" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">古</text>
  <text x="80" y="154" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">寺</text>
  <!-- 右側直書：奈良 -->
  <text x="132" y="42" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">奈</text>
  <text x="132" y="58" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">良</text>
  <!-- 右下朱紅落款印 -->
  <rect x="114" y="164" width="28" height="28" rx="3" fill="#B83228" fill-opacity="0.9" />
  <text x="128" y="176" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">蓮華</text>
  <text x="128" y="187" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">寶印</text>
</svg>

## 4. 鎌倉・長谷古寺（`kamakura-hase`）

<svg width="160" height="220" viewBox="0 0 160 220" xmlns="http://w3.org">
  <rect width="160" height="220" rx="8" fill="#FAF5EB" stroke="#4A3525" stroke-width="3" />
  <rect x="6" y="6" width="148" height="208" rx="4" fill="none" stroke="#B83228" stroke-width="1" stroke-opacity="0.4" />
  <!-- 朱紅雙圓佛光印 -->
  <circle cx="80" cy="110" r="46" fill="none" stroke="#B83228" stroke-width="3.5" stroke-opacity="0.85" />
  <circle cx="80" cy="110" r="32" fill="none" stroke="#B83228" stroke-width="2" stroke-dasharray="6 4" />
  <!-- 左上朱紅方印：海光山 -->
  <rect x="18" y="20" width="28" height="44" rx="2" fill="none" stroke="#B83228" stroke-width="2" />
  <text x="32" y="34" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">海</text>
  <text x="32" y="46" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">光</text>
  <text x="32" y="58" text-anchor="middle" fill="#B83228" font-size="10" font-weight="bold" font-family="serif">山</text>
  <!-- 中央毛筆直書：長谷古寺 -->
  <text x="80" y="64" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">長</text>
  <text x="80" y="94" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">谷</text>
  <text x="80" y="124" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">古</text>
  <text x="80" y="154" text-anchor="middle" fill="#1F1916" font-size="22" font-weight="bold" font-family="serif">寺</text>
  <!-- 右側直書：鎌倉 -->
  <text x="132" y="42" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">鎌</text>
  <text x="132" y="58" text-anchor="middle" fill="#1F1916" font-size="13" font-weight="bold" font-family="serif">倉</text>
  <!-- 右下朱紅落款印 -->
  <rect x="114" y="164" width="28" height="28" rx="3" fill="#B83228" fill-opacity="0.9" />
  <text x="128" y="176" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">佛光</text>
  <text x="128" y="187" text-anchor="middle" fill="#FAF5EB" font-size="9" font-weight="bold" font-family="serif">之印</text>
</svg>

## 5. 特別紀念印：除夜百八鐘・心願成就（`joya-108-bell`）

<svg width="160" height="220" viewBox="0 0 160 220" xmlns="http://w3.org">
  <rect width="160" height="220" rx="8" fill="#FAF5EB" stroke="#B83228" stroke-width="3.5" />
  <rect x="6" y="6" width="148" height="208" rx="4" fill="none" stroke="#C88A3B" stroke-width="1.5" />
  <!-- 朱紅梵鐘輪廓印 -->
  <path d="M56 125 L62 88 Q80 76 98 88 L104 125 Z" fill="none" stroke="#B83228" stroke-width="3" />
  <line x1="50" y1="125" x2="110" y2="125" stroke="#B83228" stroke-width="3.5" />

2. 右區「古寺建築群」3D 幾何與材質規格（去 AI 化工藝風）

• 地坪與參道：淺青灰和風石板參道（#8C9094）搭配深色勾縫，兩側鋪設枯山水白砂礫（#E8E4DC）與青苔石燈籠，嚴格加入碰撞排除測試（植物與石燈籠不擋參道走廊、不卡入建築）。
• ① 風雷山門（入口地標）：
• 雙柱朱紅木構（#B83228）＋ 煙燻黑瓦歇山頂（#26292E），中央懸掛一盞巨型朱紅和紙燈籠（燈籠正面以 CanvasTexture 繪製和風毛筆字「風雷門」）。
• ② 常香爐（薰香祈福互動點）：
• 位於山門與大本堂之間參道中央，八角形青銅色底座（#3A4A42）＋ 雙耳香爐鼎，上方持續飄出柔和半透明白色香煙上升粒子。
• ③ 弁天山鐘樓（核心亮點建築）：
• 位於古寺區右側高台（附帶正面兩側設有實體碰撞扶手的石階），四根粗壯深焦茶木柱（#3B2820）支撐黑瓦屋頂。
• 屋樑正中央懸吊一座青銅大梵鐘（#4A5D52），鐘身側旁橫吊一根原木撞木（しゅもく）與白色麻繩。
• 撞鐘物理與視覺動畫：玩家點擊撞木或發動敲鐘時，撞木向後蓄力擺動再向前撞擊梵鐘，大鐘隨之微幅搖晃，並以鐘身中心向外擴散三圈暖金色聲波光環（#FFB84D）。
• ④ 大本堂 ＆ 納經所（參拜與領印終點）：
• 大本堂：寬闊石階平台＋深棕木格柵拉門＋大跨度黑瓦屋頂，門前擺放大型木製賽錢箱與紅色祈福布幔。
• 納經所：設於大本堂左側，和風木造櫃檯與「納経所」木牌，駐守一位寺廟僧侶（動森 Q 版三頭身骨架，灰色僧衣＋光頭／笠帽造型，頭頸鎖死不分離）。

三、 學習內容與互動機制規劃

1. 右側「參拜動線」面板無縫切換（神佛雙模式）

當玩家走過連通橋進入右側古寺區（或於下方圖鑑切換選擇任一座古剎）時，右側「參道動線」面板自動切換為古寺 5 步驟互動引導：

步驟 參拜節點 玩家 3D 動作演出 核心日文學習內容
Step 1 山門（さんもん） 玩家在山門前停下，行「一禮（鞠躬 20°）」 學習「神社是鳥居（とりい）、寺廟是山門（さんもん）」，跨門檻不踩門檻（敷居を踏まない）。
Step 2 常香爐（じょうこうろ） 玩家走到香爐前，雙手做出「把香煙往頭頂與肩膀撥（煙を浴びる）」的可愛循環動作 學習常用祈福語：頭が良くなりますように（祈求變聰明）、体が丈夫になりますように（祈求身體健康）。
Step 3 弁天山鐘樓（除夜の鐘） 玩家雙手拉動麻繩撞擊大鐘，觸發青銅鐘聲波紋與煩惱消散粒子 進行「108 煩惱淨化」（詳見下方兩種模式），每敲響一次就淨化一組日文煩惱詞彙。
Step 4 大本堂（ほんどう） 玩家在賽錢箱前雙手胸前合十（合掌一禮），特別標註不拍手 關鍵文化考題：「神社是二拜二拍手一拜，寺廟參拜時要『靜靜合掌（合掌一禮）』，不可拍手」。
Step 5 納經所（のうきょうしょ） 僧侶點頭致意，頒發古寺專屬御朱印 領取該古剎的毛筆蓮花御朱印，正式寫入「冒險者護照」收藏室並發放旅行金幣。

1. 右側「參拜動線」面板無縫切換（神佛雙模式）匯出到試算表

2. 「敲響 108 除夜鐘・淨化煩惱」雙模式玩法設計

為了兼顧趣味性與日文學習深度，鐘樓提供兩種自由選擇的互動方式：
• 模式 ①：「百八煩惱淨化・日文快問快答」（10 題精華版，累計 108 鐘聲）
• 題庫涵蓋兩大類：1. 神佛文化與參拜日文（例如：寺廟領御朱印的地方叫什麼？ 納経所；參拜寺廟時要不要拍手？ 拍手しない）。2. 108 煩惱情緒單字淨化（例如：迷い 迷惘、焦り 焦躁、執着 執著、嫉妬 嫉妒、怠け心 惰性）。
• 每答對 1 題自動敲響 10～11 下鐘聲（進度條從 0 / 108 推進至 107 / 108），最後第 108 下留給玩家在新年鐘聲特效中親手敲下，達成「除夜煩惱全消」！
• 模式 ②：「親手連敲・除夜苦行僧彩蛋」
• 玩家在鐘樓上隨時可以直接點擊撞木親手敲鐘，每次敲鐘都會彈出一個日文煩惱詞彙化為金光消散；若玩家真的親手點滿 108 下，立即解鎖隱藏稱號「🔔 除夜苦行僧・百八達成」與 +108 旅行金幣獎勵！

3. 下方圖鑑與「冒險者護照」整合

• 圖鑑擴充：在現有「八座名社圖鑑（0/8）」旁新增切換分頁（或下方並列區塊）：「四大古剎圖鑑（0/4）」，收錄：1. 浅草・金龍古寺（東京｜風雷山門與 108 除夜鐘）2. 京都・音羽古寺（京都｜懸空木舞台與音羽三泉）3. 奈良・大佛古寺（奈良｜南大門與盧舍那大佛殿）4. 鎌倉・長谷古寺（鎌倉｜露天青銅大佛與紫陽花參道）
• 護照連動：收集到的古剎御朱印與「除夜百八鐘・心願成就御朱印」復用既有護照收藏陣列寫入，不新增任何 LocalStorage key。

四、 安全派單執行順序（拆分為 3 張獨立施工單，嚴格遵守 ≤ 400 行 紅線）

為了確保每次派單給 OpenHands 或 Antigravity 都能一次過關、不觸發檔案超行或複雜耦合，建議嚴格按照以下 三步順序 依序派發：

1. 【寺廟施工單 1/3】寫入規劃書 ＋ 擴建右側古寺 3D 領土與建築群
   • 將本規劃書存入 specs/shrine-temple-island-plan.md。
   • 在現有神社島右側擴建古寺島台與石板連通橋，蓋出「風雷山門（巨型紅燈籠）、青銅常香爐（白煙粒子）、弁天山鐘樓（青銅大梵鐘＋撞木＋階梯護欄碰撞）、黑瓦大本堂、納經所與動森 Q 版僧侶 NPC」，並通過碰撞排除區測試。
2. 【寺廟施工單 2/3】實裝古寺 5 步驟參拜動線、撥煙／合掌動作演出與「108 除夜鐘撞鐘互動」
   • 右側參拜動線面板支援神佛雙區自動切換。
   • 實裝常香爐「雙手撥煙」、大本堂「合掌不拍手」3D 角色動作，以及鐘樓撞木擺動、金色聲波光環、10 題百八煩惱淨化快答與親手敲滿 108 下隱藏彩蛋。
3. 【寺廟施工單 3/3】擴充「四大古剎圖鑑」、古剎御朱印寫入冒險者護照與 v2.11 更新日誌
   • 圖鑑區新增「四大古剎圖鑑（0/4）」與 4 款古剎專屬 SVG 御朱印預覽／收藏，完成參拜後正式登入「冒險者護照」，並順手發布 v2.11 群島更新日誌。
