import type { Island } from "../types";

export const islands: Island[] = [
  {
    "id": "kana-island",
    "name": "五十音初心島",
    "region": "foundation",
    "subtitle": "假名與發音的第一座島",
    "description": "沿著二年坂、三年坂的石板坡道穿過層疊町家，一路爬上東山。",
    "themeColor": "#7c9b72",
    "radius": 10.5,
    "position": [-106, 0, 22],
    "landmarkType": "fushimi-torii",
    "landmarkName": "京都・二年坂／三年坂",
    "season": "spring",
    "prefecture": "京都府・東山",
    "hasShrine": true,
    "spots": [
      { "id": "kana-spot-1", "name": "伏見稻荷大社（千本鳥居）", "description": "朱紅鳥居綿延山道，感受京都最經典的信仰起點。", "offset": [0, -8.3], "kind": "shrine" },
      { "id": "kana-spot-2", "name": "二年坂・三年坂（產寧坂）", "description": "石板坡道與木造町家層層相疊，是京都最具代表性的散步道。", "offset": [-2.0, 0.9], "kind": "market" },
      { "id": "kana-spot-3", "name": "八坂塔（法觀寺）", "description": "矗立於東山斜坡的五重塔，從三年坂仰望最為壯觀。", "offset": [2.0, -3.0], "kind": "tower" }
    ]
  },
  {
    "id": "particle-island",
    "name": "助詞航道島",
    "region": "foundation",
    "subtitle": "從格助詞到複合助詞",
    "description": "從格助詞到複合助詞，由基礎一路連結進階用法。",
    "themeColor": "#7c9b72",
    "radius": 10.5,
    "position": [-66, 1, 22],
    "landmarkType": "itsukushima",
    "landmarkName": "嚴島・海上大鳥居",
    "season": "summer",
    "prefecture": "廣島縣・宮島",
    "hasShrine": true,
    "spots": [
      { "id": "particle-spot-1", "name": "嚴島神社（海上大鳥居）", "description": "漲潮時矗立於瀨戶內海的朱紅神殿與大鳥居。", "offset": [0, -6.15], "kind": "shrine" },
      { "id": "particle-spot-2", "name": "彌山山頂展望台", "description": "登高俯瞰瀨戶內海群島與海面航道的絕佳視野。", "offset": [-5.2, 3.7], "kind": "mountain" },
      { "id": "particle-spot-3", "name": "表參道商店街（大飯勺地標）", "description": "展示巨大木製飯勺，楓葉饅頭與烤牡蠣飄香。", "offset": [6.0, 4.35], "kind": "market" }
    ]
  },
  {
    "id": "verb-island",
    "name": "動詞鍛造島",
    "region": "foundation",
    "subtitle": "動詞活用與句型",
    "description": "動詞活用與句型，由基礎一路連結進階用法。",
    "themeColor": "#7c9b72",
    "radius": 10.5,
    "position": [-66, 2, -22],
    "landmarkType": "himeji-castle",
    "landmarkName": "姬路城・白鷺天守",
    "season": "spring",
    "prefecture": "兵庫縣・姬路",
    "spots": [
      { "id": "verb-spot-1", "name": "姬路城（純白大天守閣）", "description": "宛如白鷺展翅的世界遺產名城，木造結構精密壯觀。", "offset": [0, -6.15], "kind": "castle" },
      { "id": "verb-spot-2", "name": "好古園（池泉回遊庭園）", "description": "緊鄰姬路城西御屋敷跡的九座雅致江戶庭園。", "offset": [-6.0, 4.35], "kind": "garden" },
      { "id": "verb-spot-3", "name": "書寫山圓教寺", "description": "隱身森林深處的千年古剎「西之比叡山」。", "offset": [6.0, 4.35], "kind": "shrine" }
    ]
  },
  {
    "id": "adjective-island",
    "name": "形容詞花園島",
    "region": "foundation",
    "subtitle": "形容詞活用與表達",
    "description": "形容詞活用與表達，由基礎一路連結進階用法。",
    "themeColor": "#7c9b72",
    "radius": 10.5,
    "position": [-106, 0, -22],
    "landmarkType": "furano-flower",
    "landmarkName": "富良野・彩虹花田",
    "season": "spring",
    "prefecture": "北海道・富良野",
    "spots": [
      { "id": "adj-spot-1", "name": "富田農場（彩虹花田）", "description": "薰衣草與七彩花帶鋪滿丘陵的北海道夏日經典。", "offset": [0, -6.15], "kind": "garden" },
      { "id": "adj-spot-2", "name": "森林精靈露台（小木屋）", "description": "林間木棧道串起溫暖燈火的手作工藝小木屋群。", "offset": [-6.0, 4.35], "kind": "market" },
      { "id": "adj-spot-3", "name": "富良野風車牧場", "description": "迎著微風旋轉的白色風車與遼闊草原。", "offset": [6.0, 4.35], "kind": "tower" }
    ]
  },
  {
    "id": "reason-island",
    "name": "原因與理由島",
    "region": "semantic",
    "subtitle": "比較因果表達的語氣",
    "description": "比較因果表達的語氣，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": [69, 0, -49],
    "landmarkType": "kinkakuji",
    "landmarkName": "福井縣立恐龍博物館・銀色巨蛋",
    "season": "autumn",
    "prefecture": "福井縣・勝山恐龍王國",
    "hasShrine": false,
    "spots": [
      { "id": "reason-spot-1", "name": "福井縣立恐龍博物館（巨大暴龍雕像與銀色巨蛋）", "description": "銀色巨蛋與等身暴龍雕像矗立的恐龍王國，完整化石與復原標本一次看盡。", "offset": [0, -6.15], "kind": "museum" },
      { "id": "reason-spot-2", "name": "東尋坊（日本海柱狀節理斷崖）", "description": "日本海怒濤拍打的五角、六角柱狀節理斷崖，氣勢磅礴。", "offset": [-6.0, 4.35], "kind": "mountain" },
      { "id": "reason-spot-3", "name": "大本山永平寺（杉木古剎）", "description": "深雪杉林環抱的曹洞宗大本山，靜謐伽藍與迴廊古意盎然。", "offset": [6.0, 4.35], "kind": "shrine" }
    ]
  },
  {
    "id": "contrast-island",
    "name": "逆接與讓步島",
    "region": "semantic",
    "subtitle": "從口語轉折到書面讓步",
    "description": "從口語轉折到書面讓步，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": [95, 0, -19],
    "landmarkType": "nara-pagoda",
    "landmarkName": "奈良・五重塔紅葉庭園",
    "season": "autumn",
    "prefecture": "奈良縣・奈良市",
    "spots": [
      { "id": "contrast-spot-1", "name": "興福寺（古都五重塔）", "description": "矗立於猿澤池畔的奈良象徵性木造五重塔。", "offset": [0, -6.15], "kind": "tower" },
      { "id": "contrast-spot-2", "name": "奈良公園（梅花鹿與草坪）", "description": "自由漫步於綠意草坪上的野生梅花鹿群。", "offset": [-6.0, 4.35], "kind": "garden" },
      { "id": "contrast-spot-3", "name": "東大寺（南大門與大佛殿）", "description": "氣勢磅礴的世界最大木造建築與盧舍那大佛。", "offset": [6.0, 4.35], "kind": "shrine" }
    ]
  },
  {
    "id": "time-island",
    "name": "時間與契機島",
    "region": "semantic",
    "subtitle": "事件先後與瞬間契機",
    "description": "事件先後與瞬間契機，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": [95, 0, 19],
    "landmarkType": "kawagoe-clock",
    "landmarkName": "川越・時之鐘",
    "season": "autumn",
    "prefecture": "埼玉縣・川越",
    "hasShrine": true,
    "spots": [
      { "id": "time-spot-1", "name": "川越時之鐘樓", "description": "自江戶時代傳承至今、每日敲響報時的木造鐘樓。", "offset": [0, -6.15], "kind": "tower" },
      { "id": "time-spot-2", "name": "藏造黑瓦老街", "description": "保留小江戶風貌的厚重黑瓦土藏商家建築群。", "offset": [-6.0, 4.35], "kind": "market" },
      { "id": "time-spot-3", "name": "川越冰川神社（風鈴迴廊）", "description": "夏季掛滿兩千個江戶風鈴的結緣神社迴廊。", "offset": [6.0, 4.35], "kind": "shrine" }
    ]
  },
  {
    "id": "condition-island",
    "name": "假設與條件島",
    "region": "semantic",
    "subtitle": "條件句與假定表達",
    "description": "條件句與假定表達，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": [69, 0, 49],
    "landmarkType": "shirakawa-house",
    "landmarkName": "白川鄉・合掌村",
    "season": "winter",
    "prefecture": "岐阜縣・白川鄉",
    "spots": [
      { "id": "condition-spot-1", "name": "白川鄉合掌村（茅草屋聚落）", "description": "陡峭三角茅草屋頂覆滿白雪的冬日童話村落。", "offset": [0, -6.15], "kind": "castle" },
      { "id": "condition-spot-2", "name": "城山天守閣展望台", "description": "將整座合掌村聚落與雪山盡收眼底的高台視野。", "offset": [-6.0, 4.35], "kind": "mountain" },
      { "id": "condition-spot-3", "name": "逢來橋（跨溪吊橋）", "description": "橫跨庄川清流、連接聚落與停車場的木造吊橋。", "offset": [6.0, 4.35], "kind": "bridge" }
    ]
  },
  {
    "id": "conjecture-island",
    "name": "推測與傳聞島",
    "region": "semantic",
    "subtitle": "推量、樣態與傳聞",
    "description": "推量、樣態與傳聞，由基礎一路連結進階用法。",
    "themeColor": "#7866a8",
    "radius": 10.5,
    "position": [32, 0, 55],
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
    "position": [-2, 0, 36],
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
    "position": [-14, 0, 0],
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
    "position": [-2, 0, -36],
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
    "position": [32, 0, -55],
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
    "position": [42, 12, 0],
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
    "position": [0, 6, -152],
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
    "position": [0, 18, 104],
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
    "position": [140, 0, 0],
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
    "position": [140, 0, -45],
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
    "id": "traditional-crafts",
    "name": "和風職人體驗島",
    "region": "culture",
    "subtitle": "抹茶、藍染與練切和菓子的手作工坊",
    "description": "三棟低面數工坊沿著石板路排開：竹林茶室、木造染坊與町家菓子屋。完成抹茶點茶、藍染與練切和菓子後，可免費解鎖既有換裝台的對應配件；流程為學習示意，實際工法依各流派。",
    "themeColor": "#8a9e6b",
    "radius": 11.5,
    "position": [140, 0, -90],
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
    "radius": 11,
    "position": [0, 26, 185],
    "landmarkType": "okinawa-street",
    "landmarkName": "沖繩紅瓦老街・石獅子與扶桑花",
    "season": "summer",
    "prefecture": "沖繩縣・那霸",
    "hasShrine": false,
    "spots": [
      { "id": "okinawa-spot-1", "name": "那霸機場・海關入境", "description": "紅瓦航廈前的入境審查櫃台，練習護照與觀光目的說明。", "offset": [-3.1, -2.6], "kind": "museum" },
      { "id": "okinawa-spot-2", "name": "ゆいレール・高架月台", "description": "白色單軌列車滑過高架月台，站務員會指引購票與方向。", "offset": [3.1, -1.4], "kind": "tower" },
      { "id": "okinawa-spot-3", "name": "紅瓦古民家・民宿", "description": "珊瑚石牆環繞的紅瓦古民家，民宿奶奶在簷下招呼旅人。", "offset": [0.2, -4.0], "kind": "market" },
      { "id": "okinawa-spot-4", "name": "首里・沖繩そば屋", "description": "紅瓦屋簷下飄著柴魚高湯香，店主會問你要點幾碗沖繩そば。", "offset": [4.2, 2.0], "kind": "market" },
      { "id": "okinawa-spot-5", "name": "國際通・伴手禮店", "description": "紅型布、風獅爺與盒裝點心排滿攤位，練習數量與結帳說法。", "offset": [-4.2, 2.0], "kind": "market" },
      { "id": "okinawa-spot-6", "name": "壺屋通・石獅子工房", "description": "職人在工作桌上捏製赤陶石獅子，順便替你指引車站方向。", "offset": [-1.4, 2.6], "kind": "museum" },
      { "id": "okinawa-spot-7", "name": "竹富島・星砂海灘", "description": "淺藍海水與白沙間散落金色星砂，導遊會教你怎麼拍出好照片。", "offset": [2.0, 3.6], "kind": "lake" },
      { "id": "okinawa-spot-8", "name": "離島前・道別街角", "description": "寫著「また来てね」的藍色看板下，民宿奶奶來送你最後一程。", "offset": [-3.0, 2.8], "kind": "market" }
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
    "position": [-150, 2, 120],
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

export const islandBridges: [string, string][] = [
  // 基礎群島：寬敞方陣
  ["kana-island", "particle-island"],
  ["particle-island", "verb-island"],
  ["verb-island", "adjective-island"],
  ["adjective-island", "kana-island"],
  // 單一主跨海橋銜接基礎聚落與語意聚落（中點旁設港口傳送陣）
  ["particle-island", "voice-island"],
  // 文化群島：獨立於文法群島之外，僅在地理島 ↔ 神社島 ↔ 職人島之間彼此串聯
  ["japan-geography", "shrine-goshuin"],
  ["shrine-goshuin", "traditional-crafts"],
  // 語意群島：九邊形外環依序串連，中央為富士山雲端試煉神殿
  ["voice-island", "extent-island"],
  ["extent-island", "conjecture-island"],
  ["conjecture-island", "condition-island"],
  ["condition-island", "time-island"],
  ["time-island", "contrast-island"],
  ["contrast-island", "reason-island"],
  ["reason-island", "keigo-island"],
  ["keigo-island", "onomatopoeia-island"],
  ["onomatopoeia-island", "voice-island"],
  ["keigo-island", "n1-challenge-island"],
];
