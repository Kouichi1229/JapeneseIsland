import type { GeographyQuestion } from "@/features/culture/types";

/**
 * 地理挑戰題庫（旅遊願望與方位線索）。
 * 每題只有一個正解，干擾選項皆為同地方或鄰近縣市，避免以刪去法猜測。
 */
export const GEOGRAPHY_QUESTIONS: GeographyQuestion[] = [
  {
    id: "winter-onsen-crab",
    promptJa: "寒いところで温泉に入って、カニが食べたいです。",
    promptZh: "想去寒冷的地方泡溫泉、吃螃蟹。",
    choices: ["hokkaido", "okinawa", "tokyo", "kagawa"],
    answer: "hokkaido",
    explanationZh: "北海道以冬季雪景、溫泉與海鮮聞名；沖繩全年溫暖、東京與香川不以雪景溫泉為代表。",
  },
  {
    id: "kagawa-direction",
    promptJa: "四国の北東にあり、うどんで有名な県は？",
    promptZh: "位於四國北部、以烏龍麵聞名的縣是？",
    choices: ["kagawa", "kochi", "ehime", "tokushima"],
    answer: "kagawa",
    explanationZh: "香川縣位於四國北部，以讚岐烏龍麵聞名；高知在四國南部、愛媛在西、德島在東。",
  },
  {
    id: "biwa-lake",
    promptJa: "日本で一番大きい湖がある県は？",
    promptZh: "日本最大的湖泊在哪一縣？",
    choices: ["shiga", "nagano", "hokkaido", "okinawa"],
    answer: "shiga",
    explanationZh: "琵琶湖位於滋賀縣，是日本面積最大的湖泊；長野的諏訪湖、北海道的支笏湖都小得多。",
  },
  {
    id: "nebuta-festival",
    promptJa: "夏に大きな灯籠の山車が街を練り歩く「ねぶた祭り」で有名な県は？",
    promptZh: "夏天以大型燈籠山車遊行的「ねぶた祭」聞名的縣是？",
    choices: ["aomori", "akita", "iwate", "yamagata"],
    answer: "aomori",
    explanationZh: "青森ねぶた祭是青森縣的代表祭典；秋田是竿燈祭、岩手是さんさ踊り、山形是花笠祭。",
  },
  {
    id: "itsukushima-torii",
    promptJa: "海に浮かぶような大鳥居で知られる厳島神社がある県は？",
    promptZh: "以海上大鳥居聞名的嚴島神社在哪一縣？",
    choices: ["hiroshima", "okayama", "yamaguchi", "ehime"],
    answer: "hiroshima",
    explanationZh: "嚴島神社位於廣島縣廿日市市的宮島；岡山、山口、愛媛都沒有這座海上神社。",
  },
  {
    id: "shirakawa-go",
    promptJa: "合掌造りの集落が残る白川郷がある県は？",
    promptZh: "保留合掌造聚落的白川鄉在哪一縣？",
    choices: ["gifu", "nagano", "toyama", "ishikawa"],
    answer: "gifu",
    explanationZh: "白川鄉位於岐阜縣白川村，是合掌造聚落的世界遺產；長野、富山、石川都沒有白川鄉。",
  },
  {
    id: "naruto-whirlpool",
    promptJa: "海峡の渦潮で有名な鳴門はどの県にありますか？",
    promptZh: "以海峽渦潮聞名的鳴門在哪一縣？",
    choices: ["tokushima", "kagawa", "ehime", "kochi"],
    answer: "tokushima",
    explanationZh: "鳴門海峽的渦潮位於德島縣鳴門市一側；對岸是兵庫縣淡路島，不是四國其他三縣。",
  },
  {
    id: "dazaifu-tenmangu",
    promptJa: "学問の神様をまつる太宰府天満宮がある県は？",
    promptZh: "供奉學問之神的太宰府天滿宮在哪一縣？",
    choices: ["fukuoka", "saga", "kumamoto", "oita"],
    answer: "fukuoka",
    explanationZh: "太宰府天滿宮位於福岡縣太宰府市；佐賀、熊本、大分皆無此神社。",
  },
  {
    id: "sakurajima-view",
    promptJa: "海の向こうに桜島が見える県は？",
    promptZh: "隔著海灣可以看見櫻島的是哪一縣？",
    choices: ["kagoshima", "miyazaki", "kumamoto", "nagasaki"],
    answer: "kagoshima",
    explanationZh: "櫻島位於鹿兒島灣，屬鹿兒島縣；宮崎、熊本、長崎都看不到櫻島。",
  },
  {
    id: "kenrokuen-garden",
    promptJa: "日本三名園の一つ、兼六園がある県は？",
    promptZh: "日本三名園之一的兼六園在哪一縣？",
    choices: ["ishikawa", "fukui", "toyama", "niigata"],
    answer: "ishikawa",
    explanationZh: "兼六園位於石川縣金澤市；福井、富山、新潟都沒有兼六園。",
  },
  {
    id: "himeji-castle",
    promptJa: "白い天守で知られる世界遺産・姫路城がある県は？",
    promptZh: "以白色天守聞名的世界遺產姬路城在哪一縣？",
    choices: ["hyogo", "osaka", "kyoto", "okayama"],
    answer: "hyogo",
    explanationZh: "姬路城位於兵庫縣姬路市；大阪城、岡山城都不是白色天守的世界遺產姬路城。",
  },
  {
    id: "shuri-castle",
    promptJa: "琉球王国の中心だった首里城があった県は？",
    promptZh: "曾是琉球王國中心的首里城在哪一縣？",
    choices: ["okinawa", "kagoshima", "miyazaki", "nagasaki"],
    answer: "okinawa",
    explanationZh: "首里城位於沖繩縣那霸市，是琉球王國的政治文化中心。",
  },
  {
    id: "smallest-prefecture",
    promptJa: "日本で一番面積が小さい県は？",
    promptZh: "日本面積最小的縣是？",
    choices: ["kagawa", "osaka", "saitama", "shiga"],
    answer: "kagawa",
    explanationZh: "香川縣面積約 1,877 平方公里，比大阪府略小，是日本面積最小的都道府縣。",
  },
  {
    id: "yokohama-west-of-tokyo",
    promptJa: "東京の南西にあり、横浜がある県は？",
    promptZh: "位於東京西南方、有橫濱市的縣是？",
    choices: ["kanagawa", "chiba", "saitama", "shizuoka"],
    answer: "kanagawa",
    explanationZh: "橫濱市是神奈川縣的縣廳所在地，位於東京西南方；千葉在東、埼玉在北、靜岡更西。",
  },
];

export const GEOGRAPHY_QUESTION_BY_ID: Record<string, GeographyQuestion> = Object.fromEntries(
  GEOGRAPHY_QUESTIONS.map((question) => [question.id, question]),
);
