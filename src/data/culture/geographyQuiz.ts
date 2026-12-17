import type { GeographyQuestion } from "@/features/culture/types";

/**
 * 地理挑戰題庫（旅遊願望與方位線索）。
 *
 * 依 specs/GUIDELINES.md 的出題規範：
 * 1. 題幹內建決定性線索（方位關係、氣候現象、名物、祭典名稱），不靠模糊語意。
 * 2. 四個選項皆為同一地方或相鄰地方的同級縣市，避免用常識刪去法作答。
 * 3. 詳解逐一比較正解與三個干擾項，說明各自為何成立或不成立。
 */
export const GEOGRAPHY_QUESTIONS: GeographyQuestion[] = [
  {
    id: "winter-drift-ice-crab",
    promptJa: "冬に流氷が見られて、温泉に入りながらカニが食べたいです。そんな旅ができる県はどこですか。",
    promptZh: "（旅遊願望）想在冬天看流冰、泡溫泉吃螃蟹。決定性線索是「流氷」與「カニ」。",
    choices: ["hokkaido", "aomori", "iwate", "akita"],
    answer: "hokkaido",
    explanationZh: "正解是北海道。流冰只在冬季靠上北海道鄂霍次克海沿岸；青森縣雖然雪多，但流冰不會靠岸，螃蟹也不如北海道知名。岩手縣以三陸海產聞名，同樣看不到流冰。秋田縣面向日本海、積雪多，但不是流冰觀測區。冬天泡溫泉配螃蟹也是北海道的定番行程。",
  },
  {
    id: "kagawa-direction-udon",
    promptJa: "四国の北東に位置し、「讃岐うどん」で全国的に有名な県はどこですか。",
    promptZh: "（方位線索）四國東北部、以讚岐烏龍麵聞名。注意「北東」與「讃岐」兩個線索。",
    choices: ["kagawa", "tokushima", "ehime", "kochi"],
    answer: "kagawa",
    explanationZh: "正解是香川縣（讃岐）。位於四國東北部，是讚岐烏龍麵的發源地。德島縣在四國東部，以鳴門渦潮聞名，不是烏龍麵產地。愛媛縣在四國西部，代表是蜜柑與道後溫泉。高知縣在四國南部，名物是鰹魚半敲燒。",
  },
  {
    id: "biwa-lake-largest",
    promptJa: "日本で最も面積が大きい湖「琵琶湖」がある県はどこですか。",
    promptZh: "（地理線索）日本最大湖泊琵琶湖所在縣。線索是「最も面積が大きい湖」。",
    choices: ["shiga", "nagano", "yamanashi", "gifu"],
    answer: "shiga",
    explanationZh: "正解是滋賀縣。琵琶湖約佔滋賀縣面積的六分之一，是日本最大的湖。長野縣的諏訪湖雖是縣內最大，但面積遠小於琵琶湖。山梨縣的河口湖屬於富士五湖。岐阜縣沒有能與琵琶湖相比的大型湖泊。",
  },
  {
    id: "aomori-nebuta",
    promptJa: "夏に大きな灯籠の山車が街を練り歩く「ねぶた祭り」が行われる県はどこですか。",
    promptZh: "（祭典線索）夏天大型燈籠山車的ねぶた祭。線索是祭典名稱「ねぶた」。",
    choices: ["aomori", "akita", "iwate", "yamagata"],
    answer: "aomori",
    explanationZh: "正解是青森縣。青森ねぶた祭以大型燈籠山車與「ラッセラー」吆喝聞名，是東北三大祭之一。秋田縣代表是竿燈祭、岩手縣是三颯舞、山形縣是花笠祭，都不是「ねぶた」。",
  },
  {
    id: "hiroshima-itsukushima",
    promptJa: "海に浮かぶ大鳥居で知られる「厳島神社」があり、瀬戸内海に面した県はどこですか。",
    promptZh: "（方位線索）面向瀨戶內海、以海上大鳥居聞名的嚴島神社所在縣。",
    choices: ["hiroshima", "okayama", "yamaguchi", "ehime"],
    answer: "hiroshima",
    explanationZh: "正解是廣島縣。嚴島神社位於廿日市市宮島，漲潮時社殿與大鳥居彷彿浮在海上。岡山縣代表是倉敷美觀地區與後樂園、山口縣是角島大橋與秋芳洞、愛媛縣是道後溫泉，都沒有嚴島神社。",
  },
  {
    id: "gifu-shirakawa-go",
    promptJa: "世界遺産「白川郷」の合掌造り集落がある県はどこですか。富山県の五箇山とは別の集落です。",
    promptZh: "（文化線索）世界遺產「白川鄉」合掌造聚落所在縣。注意富山縣的五箇山是另一個聚落。",
    choices: ["gifu", "toyama", "nagano", "ishikawa"],
    answer: "gifu",
    explanationZh: "正解是岐阜縣。白川鄉是岐阜縣大野郡白川村的合掌造聚落。富山縣的五箇山同樣是合掌造、也列入同一項世界遺產，但地名不是「白川鄉」，是另一個集落。長野縣沒有名為白川鄉的聚落。石川縣的「白川」是寫法不同的另一地名。",
  },
  {
    id: "tokushima-naruto-whirlpool",
    promptJa: "海峡の渦潮で知られる「鳴門」がある県はどこですか。対岸は兵庫県の淡路島です。",
    promptZh: "（方位線索）以海峽渦潮聞名的鳴門所在縣，對岸是兵庫縣淡路島。",
    choices: ["tokushima", "kagawa", "ehime", "kochi"],
    answer: "tokushima",
    explanationZh: "正解是德島縣。鳴門海峽的渦潮可在德島縣鳴門市一側、大鳴門橋附近觀賞，對岸是兵庫縣淡路島。香川、愛媛、高知同樣位於四國，但都不臨鳴門海峽，也沒有觀潮船。",
  },
  {
    id: "fukuoka-dazaifu",
    promptJa: "「学問の神様」をまつる「太宰府天満宮」がある県はどこですか。",
    promptZh: "（文化線索）供奉學問之神、以梅花與飛梅傳說聞名的太宰府天滿宮所在縣。",
    choices: ["fukuoka", "saga", "kumamoto", "oita"],
    answer: "fukuoka",
    explanationZh: "正解是福岡縣。太宰府天滿宮位於福岡縣太宰府市，是祭祀菅原道真的天滿宮總本社。佐賀縣以吉野里遺跡聞名、熊本縣是阿蘇山與熊本城、大分縣是宇佐神宮，都不是太宰府天滿宮。",
  },
  {
    id: "kagoshima-sakurajima",
    promptJa: "湾の向こうに活火山「桜島」が見える県はどこですか。",
    promptZh: "（方位線索）隔著海灣可見活火山櫻島的縣。",
    choices: ["kagoshima", "miyazaki", "kumamoto", "nagasaki"],
    answer: "kagoshima",
    explanationZh: "正解是鹿兒島縣。櫻島是鹿兒島灣中的活火山，從鹿兒島市搭渡輪即可抵達。宮崎縣的高千穗峽、熊本縣的阿蘇山、長崎縣的雲仙岳各以火山或溪谷聞名，但都不是櫻島。",
  },
  {
    id: "ishikawa-kenrokuen",
    promptJa: "日本三名園の一つ「兼六園」があり、県庁所在地が金沢市である県はどこですか。",
    promptZh: "（文化線索）日本三名園之一兼六園所在縣，縣廳所在地是金澤市。",
    choices: ["ishikawa", "toyama", "fukui", "niigata"],
    answer: "ishikawa",
    explanationZh: "正解是石川縣。兼六園位於金澤市，與岡山後樂園、水戶偕樂園並列日本三名園。富山縣廳在富山市、福井縣在福井市、新潟縣在新潟市，而且都沒有兼六園。",
  },
  {
    id: "hyogo-himeji-castle",
    promptJa: "白い天守から「白鷺城」とも呼ばれる世界遺産「姫路城」がある県はどこですか。",
    promptZh: "（文化線索）白色天守、別名「白鷺城」的世界遺產姬路城所在縣。",
    choices: ["hyogo", "osaka", "kyoto", "okayama"],
    answer: "hyogo",
    explanationZh: "正解是兵庫縣。姬路城位於姬路市，白色漆喰天守讓它被稱為「白鷺城」。大阪城以黑金裝飾著稱、京都二條城是桃山文化的御殿、岡山城因黑色外牆被稱為「烏城」，三者都不是姬路城。",
  },
  {
    id: "okinawa-shuri-castle",
    promptJa: "琉球王国の中心だった「首里城」がある県はどこですか。",
    promptZh: "（歷史線索）曾是琉球王國中心的首里城所在縣。",
    choices: ["okinawa", "kagoshima", "miyazaki", "nagasaki"],
    answer: "okinawa",
    explanationZh: "正解是沖繩縣。首里城位於那霸市，是琉球王國政治與文化的中心。鹿兒島縣以薩摩藩城下町鹿兒島市為中心，宮崎縣與長崎縣也沒有首里城。",
  },
  {
    id: "smallest-prefecture-area",
    promptJa: "日本で最も面積が小さい都道府県はどこですか。",
    promptZh: "（地理線索）日本面積最小的都道府縣。注意第二名的大阪府只略大一點。",
    choices: ["kagawa", "osaka", "saitama", "shiga"],
    answer: "kagawa",
    explanationZh: "正解是香川縣。面積約 1,877 平方公里，略小於約 1,905 平方公里的大阪府，是全日本最小。埼玉縣約 3,798 平方公里、滋賀縣約 4,017 平方公里，都比香川縣大。",
  },
  {
    id: "kanagawa-southwest-tokyo",
    promptJa: "東京の南西に位置し、県庁所在地が横浜市である県はどこですか。",
    promptZh: "（方位線索）位於東京西南方、縣廳所在地為橫濱市的縣。",
    choices: ["kanagawa", "chiba", "saitama", "shizuoka"],
    answer: "kanagawa",
    explanationZh: "正解是神奈川縣。縣廳所在地是橫濱市，位於東京的西南方。千葉縣在東京東側、埼玉縣在東京北側、靜岡縣更西且縣廳在靜岡市。",
  },
];

export const GEOGRAPHY_QUESTION_BY_ID: Record<string, GeographyQuestion> = Object.fromEntries(
  GEOGRAPHY_QUESTIONS.map((question) => [question.id, question]),
);
