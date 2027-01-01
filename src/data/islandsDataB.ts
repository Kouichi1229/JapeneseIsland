/**
 * 島嶼清單的一部分；由 `islands.ts` 合併輸出。
 */

import type { Island } from '../types';
import { WORLD_ISLAND_POSITIONS } from './worldArchipelagoLayout';

export const ISLANDS_B: Island[] = [
  {
    "id": "conjecture-island",
    "name": "推測與傳聞島",
    "region": "semantic",
    "subtitle": "推量、樣態與傳聞",
    "description": "推量、樣態與傳聞，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": WORLD_ISLAND_POSITIONS['conjecture-island'],
    "landmarkType": "fuji-tv",
    "landmarkName": "台場・富士電視台",
    "season": "summer",
    "prefecture": "東京都・台場",
    "spots": [
      { "id": "conjecture-spot-1", "name": "富士電視台（球體展望室）", "description": "懸掛於銀灰建築中央的標誌性球體展望空間。", "offset": [0, -6.15], "kind": "museum" },
      { "id": "conjecture-spot-2", "name": "台場海濱公園（自由女神像）", "description": "東京灣岸海風拂面與自由女神像合影的濱海公園。", "offset": [-6.0, 4.35], "kind": "tower" },
      { "id": "conjecture-spot-3", "name": "彩虹大橋展望台", "description": "遠眺跨海彩虹大橋與東京港夜色的絕美視角。", "offset": [6.0, 4.35], "kind": "bridge" }
    ]
  },
  {
    "id": "extent-island",
    "name": "極限與強調島",
    "region": "semantic",
    "subtitle": "程度與強調表達",
    "description": "程度與強調表達，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": WORLD_ISLAND_POSITIONS['extent-island'],
    "landmarkType": "snow-corridor",
    "landmarkName": "立山黑部・雪之大谷",
    "season": "winter",
    "prefecture": "富山縣・立山黑部",
    "spots": [
      { "id": "extent-spot-1", "name": "雪之大谷（巨型雪牆步道）", "description": "高達十數公尺的純白雪壁夾道，震撼視覺極限。", "offset": [0, -6.15], "kind": "mountain" },
      { "id": "extent-spot-2", "name": "黑部水壩（觀光放水）", "description": "日本最高拱形水壩與氣勢磅礴的彩虹放水。", "offset": [-6.0, 4.35], "kind": "bridge" },
      { "id": "extent-spot-3", "name": "室堂平（御庫裏池火山湖）", "description": "海拔 2400 公尺倒映立山群峰的湛藍火山口湖。", "offset": [6.0, 4.35], "kind": "lake" }
    ]
  },
  {
    "id": "voice-island",
    "name": "授受與使役被動島",
    "region": "semantic",
    "subtitle": "視角、恩惠與動作主體",
    "description": "視角、恩惠與動作主體，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": WORLD_ISLAND_POSITIONS['voice-island'],
    "landmarkType": "arashiyama-bridge",
    "landmarkName": "別府・海地獄溫泉",
    "season": "summer",
    "prefecture": "大分縣・別府地獄溫泉",
    "hasShrine": true,
    "spots": [
      { "id": "voice-spot-1", "name": "別府海地獄（鈷藍色溫泉與白煙）", "description": "鈷藍色泉池終年白煙裊裊，是別府地獄巡禮最具代表性的名所。", "offset": [0, -6.15], "kind": "onsen" },
      { "id": "voice-spot-2", "name": "湯布院・金鱗湖（晨霧與水上鳥居）", "description": "晨霧瀰漫的金鱗湖，湖畔水上鳥居與由布岳倒影相映成趣。", "offset": [-6.0, 4.35], "kind": "lake" },
      { "id": "voice-spot-3", "name": "九重夢大吊橋（溪谷天空步道）", "description": "橫跨鳴子川溪谷的日本最高人行吊橋，可遠眺九重連山。", "offset": [6.0, 4.35], "kind": "bridge" }
    ]
  },
  {
    "id": "onomatopoeia-island",
    "name": "擬聲擬態詞島",
    "region": "semantic",
    "subtitle": "聲音、狀態與心情",
    "description": "聲音、狀態與心情，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": WORLD_ISLAND_POSITIONS['onomatopoeia-island'],
    "landmarkType": "hakone-onsen",
    "landmarkName": "箱根・露天溫泉",
    "season": "autumn",
    "prefecture": "神奈川縣・箱根",
    "hasShrine": true,
    "spots": [
      { "id": "onoma-spot-1", "name": "箱根湯本（露天溫泉風呂）", "description": "氤氳熱氣中聆聽溪水潺潺的療癒溫泉名湯。", "offset": [0, -6.15], "kind": "onsen" },
      { "id": "onoma-spot-2", "name": "蘆之湖（水上鳥居與海賊船）", "description": "箱根神社平和鳥居矗立湖畔，遠眺海賊船航行。", "offset": [-6.0, 4.35], "kind": "lake" },
      { "id": "onoma-spot-3", "name": "大涌谷（地熱煙霧與黑玉子）", "description": "白煙裊裊升騰的火山地熱谷與名產黑雞蛋。", "offset": [6.0, 4.35], "kind": "mountain" }
    ]
  },
  {
    "id": "keigo-island",
    "name": "敬語與正式書面島",
    "region": "semantic",
    "subtitle": "金澤・鼓門與茶屋街的四季散策",
    "description": "穿過金澤車站朱紅鼓門，走進武家禮法與茶道文化：左後方是兼六園的霞ヶ池水榭、徽軫燈籠與雪吊松，右前方是東茶屋街的木格柵町家，右後方則是純白的 21 世紀美術館與彩色玻璃環。四區之間留著開闊雪白步道，練習尊敬語、謙讓語與正式書面表達。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": WORLD_ISLAND_POSITIONS['keigo-island'],
    "landmarkType": "kenrokuen",
    "landmarkName": "金澤・鼓門／兼六園／東茶屋街／21 世紀美術館",
    "season": "winter",
    "prefecture": "石川縣・金澤",
    "hasShrine": false,
    "spots": [
      { "id": "keigo-spot-1", "name": "兼六園・徽軫燈籠與雪吊", "description": "霞ヶ池畔的兩腳石燈籠形似琴柱「徽軫」，一旁的唐崎松以放射狀雪吊守護枝幹。", "offset": [-3.1, -2.7], "kind": "garden" },
      { "id": "keigo-spot-2", "name": "東茶屋街・木格柵老街", "description": "雙層木格柵（木虫籠）町家沿著石板路排開，垂枝櫻與紅白燈籠點亮江戶風情。", "offset": [5.0, 5.9], "kind": "market" },
      { "id": "keigo-spot-3", "name": "21 世紀美術館・彩色玻璃環", "description": "純白幾何美術館前的《Colour Activity House》，以黃、青藍、洋紅三段玻璃弧牆圍成迷宮。", "offset": [2.2, -2.8], "kind": "museum" }
    ]
  },
  {
    "id": "n1-challenge-island",
    "name": "N1～N5 綜合試煉神殿",
    "region": "semantic",
    "subtitle": "跨島辨析與高階挑戰",
    "description": "從 N5 到 N1 的全域混合句型試煉與進階挑戰。",
    "themeColor": "#7866a8",
    "radius": 15.75,
    "position": WORLD_ISLAND_POSITIONS['n1-challenge-island'],
    "landmarkType": "fuji-shrine",
    "landmarkName": "白雪富士山・雲端神社",
    "season": "winter",
    "prefecture": "靜岡縣・富士山聖地",
    "hasShrine": true,
    "spots": [
      { "id": "challenge-spot-1", "name": "富士山山頂（淺間大社奧宮）", "description": "日本最高峰雲端聖域，象徵制霸日語學習的最高榮耀。", "offset": [0, -9.0], "kind": "mountain" },
      { "id": "challenge-spot-2", "name": "富士山本宮淺間大社（湧玉池）", "description": "富士雪水湧出清澈池水、千年櫻花環繞的總本宮。", "offset": [-8.25, 6.3], "kind": "shrine" },
      { "id": "challenge-spot-3", "name": "白絲瀑布", "description": "數百道如絲絹般的雪融飛瀑從黑色火山岩壁垂落。", "offset": [8.25, 6.3], "kind": "lake" }
    ]
  },
  {
    "id": "photogenic-canal-island",
    "name": "四季彩・網美運河長島",
    "region": "secret",
    "subtitle": "同一條河川上的春夏秋冬",
    "description": "獨立海外的無橋秘境。狹長運河貫穿全島，春櫻、夏燈、秋楓、冬雪依序在兩岸綠草堤防展開，還能施放和風煙火與切換網美拍照姿勢。",
    "themeColor": "#c98fa8",
    "radius": 13,
    "position": WORLD_ISLAND_POSITIONS['photogenic-canal-island'],
    "landmarkType": "canal",
    "landmarkName": "川越風・四季彩運河",
    "season": "spring",
    "prefecture": "埼玉縣・川越",
    "hasShrine": true,
    "hidden": true,
    "shape": "canal",
    "size": [36, 120],
    "spots": [
      { "id": "canal-spot-1", "name": "春・櫻吹雪河堤", "description": "染井吉野櫻低垂水面，屋台飄出三色糰子的甜香。", "offset": [0, -6.15], "kind": "garden" },
      { "id": "canal-spot-2", "name": "夏・水燈川床", "description": "夏夜水燈順流而下，川床平台與垂柳映照河面。", "offset": [-6.0, 4.35], "kind": "lake" },
      { "id": "canal-spot-3", "name": "冬・雪燈籠神社", "description": "銀白雪堤上的雪燈籠與小神社，靜靜點亮冬日運河。", "offset": [6.0, 4.35], "kind": "shrine" }
    ]
  },
  {
    "id": "karaoke-island",
    "name": "演歌與 J-POP 歌姬・歌王島",
    "region": "secret",
    "subtitle": "高空能量巨蛋裡的紅白歌唱舞台",
    "description": "懸浮於東京澀谷高空 18 層的能量防護罩巨蛋，內部是華麗的室內 Disco 舞廳：鏡球、雷射光束、紅白歌合戰主舞台與巨型金色麥克風。無橋可達，只能透過港口傳送陣前往，預設直接開放。",
    "themeColor": "#c96fd0",
    "radius": 11.5,
    "position": WORLD_ISLAND_POSITIONS['karaoke-island'],
    "landmarkType": "energy-dome",
    "landmarkName": "澀谷天空巨蛋・能量防護罩",
    "season": "summer",
    "prefecture": "東京都・澀谷",
    "hidden": true,
    "alwaysUnlocked": true,
    "spots": [
      { "id": "karaoke-spot-1", "name": "紅白歌合戰主舞台", "description": "巨型金色麥克風雕塑與 DJ 音響塔，走近可開啟卡拉 OK 練唱。", "offset": [0, -6.15], "kind": "museum" },
      { "id": "karaoke-spot-2", "name": "鏡球 LED 舞池", "description": "多色方格發光舞池與自轉銀色鏡球，雷射光束灑滿全場。", "offset": [-6.0, 4.35], "kind": "tower" },
      { "id": "karaoke-spot-3", "name": "澀谷天空 DJ 吧台", "description": "霓虹吧台與音響塔，播放著昭和演歌到令和 J-POP 的混音歌單。", "offset": [6.0, 4.35], "kind": "market" }
    ]
  },
  {
    "id": "japan-geography",
    "name": "日本地理觀光島",
    "region": "culture",
    "subtitle": "八大地方與 47 都道府縣的微縮列島",
    "description": "中央是大型博物館全像投影底座，半透明發光的微縮日本列島懸浮在玩家頭頂，八大地方分色、47 縣市 marker 清楚可辨。從旅遊願望與方位線索認識日本地理，再挑戰輪廓剪影猜謎；地圖為學習用示意圖。",
    "themeColor": "#5b9bb5",
    "radius": 11.5,
    "position": WORLD_ISLAND_POSITIONS['japan-geography'],
    "landmarkType": "japan-map",
    "landmarkName": "博物館全像投影・懸浮日本列島",
    "season": "spring",
    "prefecture": "日本全国・學習用示意地圖",
    "spots": [
      { "id": "geo-spot-1", "name": "博物館全像投影底座", "description": "發光圓環與和風燈籠柱環繞，八大地方分色的列島懸浮在頭頂緩緩漂浮。", "offset": [0, -6.15], "kind": "garden" },
      { "id": "geo-spot-2", "name": "47 都道府縣 Marker 環", "description": "點擊任一 marker 查看日文名稱、讀音、地方、美食與名勝。", "offset": [-6.0, 4.35], "kind": "museum" },
      { "id": "geo-spot-3", "name": "輪廓剪影道場", "description": "只靠外形猜縣市，職人困難模式還會隨機旋轉輪廓。", "offset": [6.0, 4.35], "kind": "tower" }
    ]
  },
  {
    "id": "shrine-goshuin",
    "name": "神社與御朱印島",
    "region": "culture",
    "subtitle": "參道禮儀與八座名社的御朱印護照",
    "description": "穿過朱紅大鳥居，走進深淺綠森林夾道的石燈籠參道，再沿石階登上山頂拜殿；依序練習手水、賽錢、鈴緒與二拜二拍手一拜。八座名社圖鑑可收藏遊戲原創 SVG 御朱印，流程與御朱印皆為學習示意。",
    "themeColor": "#b4553f",
    "radius": 11.5,
    "position": WORLD_ISLAND_POSITIONS['shrine-goshuin'],
    "landmarkType": "shrine-goshuin",
    "landmarkName": "森系參道・山頂拜殿",
    "season": "spring",
    "prefecture": "日本全国・八座名社",
    "hasShrine": true,
    "spots": [
      { "id": "shrine-spot-1", "name": "入口大鳥居與森林參道", "description": "穿過朱紅大鳥居前先一禮，沿石燈籠與森林夾道的參道往前走。", "offset": [0, -6.15], "kind": "shrine" },
      { "id": "shrine-spot-2", "name": "手水舍", "description": "依序潔淨左手、右手、漱口，最後立起勺子。", "offset": [-6.0, 4.35], "kind": "garden" },
      { "id": "shrine-spot-3", "name": "拜殿與社務所", "description": "賽錢、搖鈴與二拜二拍手一拜，再到社務所收藏御朱印。", "offset": [6.0, 4.35], "kind": "museum" }
    ]
  },
  {
    "id": "temple-joya",
    "name": "古剎・除夜鐘島",
    "region": "culture",
    "subtitle": "風雷山門、弁天山鐘樓與 108 除夜鐘",
    "description": "獨立於神社島的佛寺之島。穿過朱紅風雷山門、撥開常香爐的白煙，在弁天山鐘樓敲響 108 除夜鐘，再到大本堂合掌（不拍手）、納經所向僧侶領御朱印。四大古剎圖鑑與五款原創和紙毛筆御朱印都收進冒險者護照，與神社島的八座名社形成「神佛文化雙島」。",
    "themeColor": "#8a5a3b",
    "radius": 11,
    "position": WORLD_ISLAND_POSITIONS['temple-joya'],
    "landmarkType": "temple-joya",
    "landmarkName": "風雷山門・黑瓦大本堂・弁天山鐘樓",
    "season": "winter",
    "prefecture": "日本全国・四大古剎",
    "hasShrine": false,
    "spots": [
      { "id": "temple-spot-1", "name": "風雷山門與巨型紅燈籠", "description": "朱紅雙柱與煙燻黑瓦，跨過門檻前輕輕一禮。", "offset": [0, -6.15], "kind": "shrine" },
      { "id": "temple-spot-2", "name": "弁天山鐘樓與 108 除夜鐘", "description": "推動撞木撞響青銅大梵鐘，一聲一聲送走一百零八個煩惱。", "offset": [-6.0, 4.35], "kind": "tower" },
      { "id": "temple-spot-3", "name": "大本堂與納經所", "description": "合掌一禮不拍手，再到納經所向僧侶領受原創御朱印。", "offset": [6.0, 4.35], "kind": "museum" }
    ]
  },
  {
    "id": "traditional-crafts",
    "name": "和風職人體驗島",
    "region": "culture",
    "subtitle": "抹茶、藍染與練切和菓子的手作工坊",
    "description": "三棟低面數工坊沿著石板路排開：竹林茶室、木造染坊與町家菓子屋。完成抹茶點茶、藍染與練切和菓子後，可免費解鎖既有換裝台的對應配件；流程為學習示意，實際工法依各流派。",
    "themeColor": "#8a9e6b",
    "radius": 11.5,
    "position": WORLD_ISLAND_POSITIONS['traditional-crafts'],
    "landmarkType": "craft-workshops",
    "landmarkName": "竹林茶室・藍染工坊・菓子屋",
    "season": "autumn",
    "prefecture": "日本全国・和風職人",
    "spots": [
      { "id": "craft-spot-1", "name": "竹林茶室", "description": "竹影搖曳的數寄屋茶室，刷一碗抹茶練習點茶。", "offset": [0, -6.15], "kind": "garden" },
      { "id": "craft-spot-2", "name": "木造染坊", "description": "藍染甕與晾布架並排，摺布綁橡皮筋後浸染出對稱花紋。", "offset": [-6.0, 4.35], "kind": "market" },
      { "id": "craft-spot-3", "name": "町家菓子屋", "description": "格子拉門與暖簾後，玻璃櫃陳列著四季練切和菓子。", "offset": [6.0, 4.35], "kind": "museum" }
    ]
  },
  {
    "id": "okinawa-island",
    "name": "沖繩旅行島",
    "region": "secret",
    "subtitle": "紅瓦、石獅子與扶桑花的南國街景",
    "description": "浮空於南國的獨立旅行島。珊瑚石牆、紅瓦古民家、屋簷石獅子與扶桑花沿著緩坡排開，村民會在街角用沖繩腔日語招呼你；通過海關、ゆいレール、民宿、餐廳、購物、問路、觀光與返程八關跟讀，就能把紀念品收進旅行手冊。",
    "themeColor": "#e07a3f",
    "radius": 14,
    "position": WORLD_ISLAND_POSITIONS['okinawa-island'],
    "landmarkType": "okinawa-street",
    "landmarkName": "沖繩紅瓦老街・石獅子與扶桑花",
    "season": "summer",
    "prefecture": "沖繩縣・那霸",
    "hasShrine": false,
    "spots": [
      { "id": "okinawa-spot-1", "name": "那霸機場・海關入境", "description": "紅瓦航廈前的入境審查櫃台，練習護照與觀光目的說明。", "offset": [-5.2, -5.4], "kind": "museum" },
      { "id": "okinawa-spot-2", "name": "ゆいレール・高架月台", "description": "白色單軌列車滑過高架月台，站務員會指引購票與方向。", "offset": [5.2, -5.0], "kind": "tower" },
      { "id": "okinawa-spot-3", "name": "紅瓦古民家・民宿", "description": "珊瑚石牆環繞的紅瓦古民家，民宿奶奶在簷下招呼旅人。", "offset": [-7.6, -0.8], "kind": "market" },
      { "id": "okinawa-spot-4", "name": "首里・沖繩そば屋", "description": "紅瓦屋簷下飄著柴魚高湯香，店主會問你要點幾碗沖繩そば。", "offset": [7.6, -0.8], "kind": "market" },
      { "id": "okinawa-spot-5", "name": "國際通・伴手禮街", "description": "彩色遮雨棚下掛滿紅型染布旗幟，鳳梨與特產攤位排成一條熱鬧商店街。", "offset": [-5.6, 4.6], "kind": "market" },
      { "id": "okinawa-spot-6", "name": "壺屋通・石獅子工房", "description": "職人在工作桌上捏製赤陶石獅子，順便替你指引車站方向。", "offset": [0, 5.6], "kind": "museum" },
      { "id": "okinawa-spot-7", "name": "竹富島・星砂海灘", "description": "淺藍海水與白沙間散落金色星砂，導遊會教你怎麼拍出好照片。", "offset": [5.6, 4.6], "kind": "lake" },
      { "id": "okinawa-spot-8", "name": "瀨長島・展望海角", "description": "白色階梯式海景露台沿著海角層層展開，觀海欄杆外就是夕陽與漸層碧海。", "offset": [0, -7.6], "kind": "tower" }
    ]
  },
  {
    "id": "knowledge-island",
    "name": "知識之島・學問之神",
    "region": "culture",
    "subtitle": "天滿宮的紫藤太鼓橋與日語學習書櫃",
    "description": "獨立於海上的學問之神島，沒有木橋相連，只能搭船或傳送陣登島。穿過朱紅雙層樓門，沿紫藤花架與朱紅太鼓橋水池走到天滿宮主殿，御神牛與紅白梅靜靜守著繪馬架；島民會在樓門前分享日語教材與學習好物。",
    "themeColor": "#8a6bb0",
    "radius": 13.5,
    "position": WORLD_ISLAND_POSITIONS['knowledge-island'],
    "landmarkType": "knowledge-island",
    "landmarkName": "天滿宮・紫藤太鼓橋",
    "season": "spring",
    "prefecture": "福岡縣・太宰府",
    "hidden": true,
    "alwaysUnlocked": true,
    "spots": [
      { "id": "knowledge-spot-1", "name": "朱紅雙層樓門與紫藤花架", "description": "朱紅柱列、金色斗拱與雙層入母屋瓦頂，門前垂掛紫藤花穗。", "offset": [0, 6.6], "kind": "shrine" },
      { "id": "knowledge-spot-2", "name": "天滿宮主殿與繪馬架", "description": "銅綠唐破風大屋頂、注連繩與金色搖鈴，兩側繪馬架掛滿心願。", "offset": [0, -0.9], "kind": "shrine" },
      { "id": "knowledge-spot-3", "name": "朱紅太鼓橋與御神牛", "description": "跨過水池的朱紅太鼓橋，橋畔臥牛雕像與紅白梅相映。", "offset": [6.0, 1.2], "kind": "bridge" }
    ]
  }
];
