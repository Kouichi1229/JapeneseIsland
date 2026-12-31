import type { GameIconName } from "@/types/icons";

export type ChangelogLink = {
  /** 按鈕前的項目名稱，例如「日本地理觀光島」。 */
  label: string;
  href: string;
  /** 和風 SVG 圖示；新版條目一律使用 SVG，不使用原生 Emoji。 */
  icon?: GameIconName;
};

/** 條目亮點：純文字或「SVG 圖示 + 文字」。 */
export type ChangelogHighlight = string | { icon: GameIconName; text: string };

export type ChangelogEntry = {
  version: string;
  date: string;
  title: string;
  highlights: ChangelogHighlight[];
  /** 單一「前往體驗」連結；多個項目請改用 links。 */
  actionLink?: string;
  /** 逐項「前往體驗 →」按鈕，對應 highlights 的每個項目。 */
  links?: ChangelogLink[];
};

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: 'v2.9',
    date: '2026-12-31',
    title: '金澤敬語島・茶屋街實境體驗正式開放',
    highlights: [
      '金澤敬語島新增「金澤・主計町茶屋街」3D 實境街景：沿著淺野川河堤與町家茶屋漫步，邊聽邊選體驗真實對話。',
      '分站見習、敬語積木公式與和紙毛筆結業公告同步上線，一站一站累積見習進度，讓學敬語更有趣，趕快來體驗。',
    ],
    links: [
      { label: '金澤敬語島・茶屋街', href: '/island/keigo-island', icon: 'torii' },
      { label: '白川鄉・合掌村', href: '/shirakawa', icon: 'snow' },
      { label: '進度護照', href: '/progress', icon: 'medal' },
    ],
  },
  {
    version: 'v2.8',
    date: '2026-12-31',
    title: '沖繩大地遊戲正式開放',
    highlights: [
      '沖繩大地遊戲正式開放：在群島地圖點沖繩島按「進入沖繩大地遊戲」就能登島，八關跟讀、單軌電車、伴手禮圖鑑與分區散步全面開放。',
      '戀愛心動島崩潰修復：心動劇場切換分頁、開關彈窗不再讓 3D 場景與 BGM 雙軌道互搶資源，存檔與定情信物也一併修好。',
      '情境練習改版：敬語島茶屋街改為分站式情境練習，答錯只給提示不跳題，見習進度一站一站累積。',
    ],
    links: [
      { label: '沖繩島', href: '/island/okinawa-island', icon: 'hiker' },
      { label: '戀愛島', href: '/?island=love-island', icon: 'heart' },
      { label: '進度護照', href: '/progress', icon: 'medal' },
    ],
  },
  {
    version: 'v2.7',
    date: '2026-12-31',
    title: '單字冒險島正式開放',
    highlights: [
      '單字冒險島正式開放：從群島地圖點島或底部導覽就能登島，N5～N1 三章言靈試煉、道具茶屋與錯題淨化全面開放。',
    ],
    links: [
      { label: '單字冒險島', href: '/vocab-rpg', icon: 'sword' },
      { label: '金澤茶街', href: '/?tea=1', icon: 'torii' },
      { label: '沖繩島', href: '/island/okinawa-island', icon: 'hiker' },
      { label: '進度護照', href: '/progress', icon: 'medal' },
    ],
  },
  {
    version: 'v2.6',
    date: '2026-12-27',
    title: '世界群島緊湊重排 × 三大主島 Coming Soon × 雙排導覽',
    highlights: [
      '世界群島地圖緊湊重排：島嶼間距收斂、航行路線更順，一眼就能掌握整座群島。',
      '戀愛心動島、單字冒險島與沖繩旅行島三大主島掛上 Coming Soon 標示，敬請期待正式開放。',
      '底部群島導覽改為雙排配置：分類膠囊與島嶼列各自捲動，手機與桌面都能單屏瀏覽。',
    ],
    links: [
      { label: '戀愛島', href: '/?island=love-island', icon: 'heart' },
      { label: '單字冒險島', href: '/vocab-rpg', icon: 'sword' },
    ],
  },
  {
    version: 'v2.5',
    date: '2026-12-26',
    title: '沖繩四大分區 × ゆいレール展望席與 AivisSpeech 廣播 × 瀬長島廣場手持刨冰',
    highlights: [
      '沖繩旅行島擴充為四大分區：那霸空港、國際通、首里老街與瀬長島各有專屬觀光路線與地標。',
      'ゆいレール新增車頭展望席視角與 AivisSpeech 預錄車內廣播，沿途欣賞海岸與街景。',
      '瀬長島廣場新增刨冰攤位，購買後可手持沖繩刨冰散步，享受南國甜味。',
    ],
    links: [
      { label: '沖繩島', href: '/island/okinawa-island', icon: 'hiker' },
    ],
  },
  {
    version: 'v2.4',
    date: '2026-12-22',
    title: '卡啦OK島大修 × 助詞小遊戲上線 × 全站字體統一',
    highlights: [
      '卡啦OK島 16 首定版：模式 A 示範煞車、導唱旋律音量、逐首歌詞斷點與秒數校正，唱對點亮文法。',
      '助詞小遊戲（舞台劇場）上線：選錯助詞就看主角出糗，鯨魚擱淺、貓咪翻車，笑著記住は・が・に・で。',
      '新手推薦路線與島嶼面板手機體驗升級，字體全站統一、日文不再缺字。',
    ],
    links: [
      { label: '卡啦OK島', href: '/island/karaoke-island' },
      { label: '助詞小遊戲', href: '/island/particle-island' },
    ],
  },
  {
    version: 'v2.3',
    date: '2026-12-20',
    title: '神社 V2.0 八社實景沉浸參拜 × 限定和紙御朱印 × 全島手機掌機體驗升級',
    highlights: [
      {
        icon: 'torii',
        text: '八座名社 3D 沉浸式參拜與專屬彩蛋：還原伏見稻荷千本鳥居與輕重石、下鴨神社御手洗川水占卜、淺草六角籤筒、桜神宮結緣花帶、鶴岡八幡宮大石段、出雲大社大注連繩與四拍手古禮、伊勢神宮玉砂利神明造、嚴島神社海上大鳥居自由取景拍照。',
      },
      {
        icon: 'pencil',
        text: '限定和紙水彩御朱印收藏冊：全面重繪八社專屬插畫與直書書法墨寶御朱印，手機橫向雙欄一屏完整賞析。',
      },
      {
        icon: 'shirt',
        text: '裝扮展示台與 3D 動作打磨：重構 19 款雙面實體頭飾模組、修復「萬歲」動作穿模閃爍，並支援展示台 360 度自由觸控旋轉。',
      },
      {
        icon: 'phone',
        text: '全站手機橫向掌機 UI 護眼升級：遊戲選單換上溫潤濃焙茶褐護眼深色主題，錯題本、名產店與全島地標標籤全面適配手機一屏無捲動。',
      },
    ],
    links: [
      { label: '神社與御朱印島', href: '/island/shrine-goshuin', icon: 'torii' },
      { label: '裝扮小人與收藏櫃', href: '/?customizer=1', icon: 'shirt' },
      { label: '四季彩網美運河島', href: '/?island=photogenic-canal-island', icon: 'flower' },
    ],
  },
  {
    version: 'v2.2',
    date: '2026-12-18',
    title: '🎮 教學互動三大升級 × 翻牌蓋章・語氣調音台・微物理沙盒・使役受身小劇場',
    highlights: [
      '🃏 知識卡翻牌蓋章挑戰：例句關鍵詞先遮罩再揭曉，3D 翻牌二選一隨堂測驗搭配 Web Audio 蓋章音效，答對立刻蓋上「習得印章」並推進島嶼進度。',
      '🎚️ 同島語氣光譜調音台：比較表升級為可拖曳的互動滑桿與動態情境氣泡，從 N5 日常口語一路感受 N1 書面敬語的語氣轉變，表格列同步高亮。',
      '🧪 三大痛點島微物理沙盒：助詞 は／が 聚光燈舞台、授受動詞恩惠方向視角器，以及擬聲擬態詞 Q 彈觸覺按鈕（支援手機震動回饋）。',
      '🐈 擬聲島虎斑貓漫畫：16 格手繪 SVG 分鏡，閒置線稿與按下彩色完稿雙狀態，搭配瞳孔放大、Zzz、閃電、速度線等動態漫符。',
      '🎭 使役受身小劇場：主動形、使役形、受身形、使役受身四幕切換，金色指令波與紅色閃電搭配角色表情，兩段式演出「先被命令、再被迫承受」的受害語感。',
      '🧠 智慧題庫防呆：無法從例句挖空的分類概念卡自動改考「核心用法／差異重點」配對題；支援 disableQuiz 的概念卡可直接蓋章習得。',
    ],
    links: [
      { label: '🪐 助詞航道島', href: '/island/particle-island' },
      { label: '🧠 原因與理由島', href: '/island/reason-island' },
      { label: '🎵 擬聲擬態詞島', href: '/island/onomatopoeia-island' },
      { label: '🎭 授受與使役被動島', href: '/island/voice-island' },
    ],
  },
  {
    version: 'v2.1',
    date: '2026-12-17',
    title: '⛩️ 神社島三大升級 × 3D 竹勺手水・御守授與・繪馬許願',
    highlights: [
      '💧 手水步驟升級為 3D 竹勺（柄杓）互動：石造水盤、竹筒流水與波動水面，拖曳或點擊竹勺依序完成淋左手、淋右手、倒水漱口、立起勺柄四步驟，並有藍色水柱粒子、水花光圈與水聲音效。',
      '🧿 山頂社務所開張：以金幣請領學業成就、良緣結緣、交通安全、合格祈願、金運招福五款御守，每款附原創 SVG 錦袋、日語讀音與文化解說，收藏同步寫入進度護照。',
      '🎋 拜殿旁新增木造繪馬掛所：挑選鳥居、狐狸、櫻花或達摩圖案，寫下日語或中文願望（附常用祈願範本），掛上後 3D 繪馬架會多出屬於你的繪馬，點擊可隨時重看。',
      '📖 御守與繪馬皆沿用 jli-progress 本機持久化架構，重新整理或下次登島都會保留；文化資料驗證腳本同步加入御守與繪馬契約檢查。',
      '✍️ 五十音初心島新增假名字帖描紅練習：Canvas 毛筆筆跡依速度變化粗細、米字描紅格與半透明底字，可切換平假名／片假名、隱藏底字默寫，完成練字蓋上「練字達成」印章並記錄於本機進度。',
    ],
    links: [
      { label: '⛩️ 神社與御朱印島', href: '/island/shrine-goshuin' },
      { label: '✍️ 五十音初心島', href: '/island/kana-island' },
      { label: '📖 進度護照', href: '/progress' },
    ],
  },
  {
    version: 'v2.0',
    date: '2026-12-17',
    title: '🏯 三座日本文化探索島嶼正式開放 × 進度護照升級',
    highlights: [
      '🏯 日本地理觀光島（japan-geography）：3D 博物館全像投影日本列島、47 都道府縣分頁情報卡（道廳、面積、人口、美食與祭典）、旅遊方位挑戰與職人級「看輪廓猜縣市」剪影問答。',
      '⛩️ 神社與御朱印島（shrine-goshuin）：森系石階參道與山頂拜殿、手水禮儀與 3D 賽錢箱節奏投幣參拜體驗、收錄伏見稻荷・出雲大社・伊勢神宮等八座名社原創令和御朱印收藏。',
      '🎋 和風職人體驗島（traditional-crafts）：竹林茶室（3D 茶筅 W 字刷茶）、木造染坊（3D 手拉橡皮筋絞染與控時浸染）、町家菓子屋（3D 揉圓與三角棒雕刻練切），完成可免費解鎖 3 款限定 Q 版 3D 穿搭配件！',
      '📖 進度護照與互動體驗升級：進度護照新增「文化御朱印集章牆」支援放大檢視；跨裝置備份介面中文字型與體驗細節優化。',
    ],
    links: [
      { label: '🏯 日本地理觀光島', href: '/island/japan-geography' },
      { label: '⛩️ 神社與御朱印島', href: '/island/shrine-goshuin' },
      { label: '🎋 和風職人體驗島', href: '/island/traditional-crafts' },
      { label: '📖 進度護照', href: '/progress' },
    ],
  },
  {
    version: 'v1.9',
    date: '2026-12-17',
    title: '🎤 卡拉 OK 60FPS 同步引擎 × 全曲庫換氣斷點校準',
    highlights: [
      '播放引擎升級為 60FPS 本地時間插值：以 getCurrentTime() 為基準點、performance.now() 逐幀外推，徹底消除 YouTube API 250～500ms 更新延遲造成的慢半拍。',
      '朗讀模式精準煞車：抵達句尾前 0.15 秒就在同一個動畫幀暫停原唱，全曲庫都不再偷唱下一句。',
      '音遊模式單字卡改以「單字起始字元索引比例」對齊發聲起點並提前 0.2 秒，卡片不再等歌手唱完才落到判定線。',
      '6 首歌曲逐句審查換氣斷點：Lemon 副歌五句改用實測秒數，其餘曲目收緊至下一句前 0.4 秒（快語速連唱句保留自然間隔）。',
    ],
    actionLink: '/',
  },
  {
    version: 'v1.8',
    date: '2026-12-16',
    title: '🐾 全島隨機 8 大動畫致敬彩蛋 × NPC 氣泡排版修復',
    highlights: [
      '全站 16 座島嶼（14 座學習島＋網美運河島＋歌姬 Disco 島）登島漫遊時，隨機抽選 1～2 位國民動畫致敬彩蛋角色，站在步道或景點旁陪你散步。',
      '8 位版權安全二創角色：藍白貓型旅人、黃紅條紋元氣小老虎、眼鏡小偵探、金黃披風麵包英雄、綠黑格紋劍士、橘髮小學生、森林精靈與月光戰士。',
      '修復 NPC 對話氣泡被擠成細長直條、遮住角色臉部的排版問題：氣泡固定 220～280px 橫向寬度、正常換行，並改往頭頂右上方展開。',
      '每次重進或切換島嶼都會遇到不同角色組合，走近即可看到日文台詞與中文翻譯。',
    ],
    actionLink: '/',
  },
  {
    version: 'v1.7',
    date: '2026-12-16',
    title: '🎤 高空歌姬島 × 全域 BGM 與四季彩運河夜景',
    highlights: [
      '新增第 16 座高空懸浮島「演歌與 J-POP 歌姬・歌王島」：能量防護罩巨蛋外觀，登島進入鏡球雷射 Disco 舞廳。',
      '音痴救星・和風卡拉 OK：6 首橫跨 1985–2025 的原創練習曲、動態振假名歌詞、N5–N3 文法膠囊。',
      '雙模式遊玩：🎤 麥克風朗讀評分（SpeechRecognition ja-JP）與 🥁 靜音節奏拍詞，結算發放金幣與歌姬／歌王稱號。',
      '新增全域 [ 🎵 BGM | 🔊 音效 ] 控制膠囊與分區 BGM：群島／運河／歌姬島舞廳／歌牌道場自動淡出淡入。',
      '運河島河堤全線夜燈：春天 10 座朱紅春日燈籠、夏秋冬復古和風路燈，左上角一鍵 ☀️ 白天／🌙 夜晚。',
      '🎆 煙火按鈕移至左上控制面板（onPointerDown），白天施放自動切換浪漫夏夜；4 座屋台改為糰子、章魚燒、蘋果糖與炒麵。',
      '網美拍照姿勢視覺升級、5 位隨機散步 NPC，以及 3 位版權安全的國民動畫致敬彩蛋遊客。',
    ],
    actionLink: '/',
  },
  {
    version: 'v1.6',
    date: '2026-12-16',
    title: '🌸 四季彩・網美運河長島 × 新手導覽手札',
    highlights: [
      '新增第 15 座無橋秘境「四季彩・網美運河長島」：同一條運河上串連春櫻、夏燈、秋楓、冬雪。',
      '達標 5 題／3 打卡／1 特產任一項，即可在港口傳送陣開啟秘境航道。',
      '首次登島自動顯示 4 步旅人手札導覽，右上角 ❓ 玩法導覽可隨時重看。',
      '運河島支援點擊散步、和風煙火、夏夜水燈、小鴨家族與 📸 網美拍照模式（3 種姿勢）。',
    ],
    actionLink: '/',
  },
  {
    version: 'v1.5',
    date: '2026-12-16',
    title: '🧭 群島地圖導覽全面煥新',
    highlights: [
      '右上工具列改為單行膠囊按鈕，窄螢幕自動收納進「⚙️ 檢視設定」。',
      '左下群島導覽合併為可收合的單行橫向捲動條，一鍵釋放完整海景。',
      'WASD 操作提示改為地圖上方的淡雅半透明小字，不再遮擋底部導覽。',
    ],
    actionLink: '/',
  },
  {
    version: 'v1.4',
    date: '2026-12-10',
    title: '🏪 14 縣市特產商店正式開張',
    highlights: [
      '每座島嶼新增專屬特產店，收藏 42 款日本縣市名產。',
      '金幣可兌換限定紀念品與稀有穿搭配件。',
    ],
  },
  {
    version: 'v1.3',
    date: '2026-12-03',
    title: '🎭 360° 換裝台與 Q 版角色升級',
    highlights: [
      '新增可旋轉的 360° 角色展示台，挑選配件更直覺。',
      'Q 版冒險者外觀全面翻新，支援存檔代碼匯出與匯入。',
    ],
  },
  {
    version: 'v1.2',
    date: '2026-11-26',
    title: '📓 日系筆記本花丸錯題本',
    highlights: [
      '錯題自動收入手帳風複習本，答對可蓋上花丸印章。',
      '支援依島嶼、JLPT 等級與題型篩選複習。',
    ],
    actionLink: '/review',
  },
  {
    version: 'v1.1',
    date: '2026-11-19',
    title: '📚 137 題 N5～N1 語感題庫全面重寫',
    highlights: [
      '每題補上語域與場面線索，詳解逐一比較相近句型。',
      '新增跨級別同島比較，從初級用法一路延伸到 N1。',
    ],
    actionLink: '/progress',
  },
];

export const LATEST_CHANGELOG_VERSION = CHANGELOG_ENTRIES[0]?.version ?? '';
