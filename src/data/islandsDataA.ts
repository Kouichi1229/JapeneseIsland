/**
 * 島嶼清單的一部分；由 `islands.ts` 合併輸出。
 */

import type { Island } from '../types';
import { WORLD_ISLAND_POSITIONS } from './worldArchipelagoLayout';

export const ISLANDS_A: Island[] = [
  {
    "id": "kana-island",
    "name": "五十音初心島",
    "region": "foundation",
    "subtitle": "假名與發音的第一座島",
    "description": "沿著二年坂、三年坂的石板坡道穿過層疊町家，一路爬上東山。",
    "themeColor": "#7c9b72",
    "radius": 10.5,
    "position": WORLD_ISLAND_POSITIONS['kana-island'],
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
    "position": WORLD_ISLAND_POSITIONS['particle-island'],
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
    "position": WORLD_ISLAND_POSITIONS['verb-island'],
    "landmarkType": "himeji-castle",
    "landmarkName": "姬路城・白鷺天守",
    "season": "spring",
    "prefecture": "兵庫縣・姬路",
    "spots": [
      { "id": "verb-spot-1", "name": "姬路城（純白大天守閣）", "description": "宛如白鷺展翅的世界遺產名城，木造結構精密壯觀。", "offset": [0, -8.2], "kind": "castle" },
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
    "position": WORLD_ISLAND_POSITIONS['adjective-island'],
    "landmarkType": "furano-flower",
    "landmarkName": "富良野・拼布之路彩虹花海",
    "season": "summer",
    "prefecture": "北海道・富良野",
    "spots": [
      { "id": "adj-spot-1", "name": "富田農場（波浪彩虹花海）", "description": "七彩花毯沿緩坡層層鋪開，山腳立著白牆紅頂的荷蘭風車，正後方是覆雪的十勝岳連峰。", "offset": [0, -6.15], "kind": "garden" },
      { "id": "adj-spot-2", "name": "森林精靈露台（針葉林小木屋）", "description": "矮化針葉林間的架高木棧橋，串起四間尖頂童話小木屋與暖黃燈火。", "offset": [-6.0, 4.35], "kind": "market" },
      { "id": "adj-spot-3", "name": "富良野風景牧場（紅頂穀倉）", "description": "紅頂圓筒穀倉、木造牛舍與散落草原的牧草捲，黑白乳牛在旁吃草。", "offset": [6.0, 4.35], "kind": "tower" }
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
    "position": WORLD_ISLAND_POSITIONS['reason-island'],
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
    "position": WORLD_ISLAND_POSITIONS['contrast-island'],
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
    "position": WORLD_ISLAND_POSITIONS['time-island'],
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
    "position": WORLD_ISLAND_POSITIONS['condition-island'],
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
];
