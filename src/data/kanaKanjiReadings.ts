// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 音讀・訓讀資料來源：evanclan/OpenJLPT — data/json/kanji/*.json（CC BY-SA 4.0）
// 級別與筆畫校對：AnchorI/jlpt-kanji-dictionary — jlpt-kanji.json（MIT License）
// 少數字源漢字（乎・尓・无・牟・祢）不在 JLPT 漢字表內，採本專案整理之讀音。

export interface KanaKanjiReading {
  kanji: string;
  on: string[];
  kun: string[];
  zh: string;
  jlptLevel: string;
  strokes: number | null;
  source: 'OpenJLPT' | 'curated';
}

export const KANA_ORIGIN_READINGS: Record<string, KanaKanjiReading> = {
  "安": {
    "kanji": "安",
    "on": [
      "アン"
    ],
    "kun": [
      "やす.い",
      "やす.まる",
      "やす",
      "やす.らか"
    ],
    "zh": "安穩",
    "jlptLevel": "N4",
    "strokes": 6,
    "source": "OpenJLPT"
  },
  "阿": {
    "kanji": "阿",
    "on": [
      "ア",
      "オ"
    ],
    "kun": [
      "おもね.る",
      "くま"
    ],
    "zh": "阿（轉折）",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "OpenJLPT"
  },
  "以": {
    "kanji": "以",
    "on": [
      "イ"
    ],
    "kun": [
      "もっ.て"
    ],
    "zh": "以、用",
    "jlptLevel": "N4",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "伊": {
    "kanji": "伊",
    "on": [
      "イ"
    ],
    "kun": [
      "かれ"
    ],
    "zh": "伊（代名詞）",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "OpenJLPT"
  },
  "宇": {
    "kanji": "宇",
    "on": [
      "ウ"
    ],
    "kun": [],
    "zh": "宇宙、屋簷",
    "jlptLevel": "N2",
    "strokes": 6,
    "source": "OpenJLPT"
  },
  "衣": {
    "kanji": "衣",
    "on": [
      "イ",
      "エ"
    ],
    "kun": [
      "ころも",
      "きぬ",
      "-ぎ"
    ],
    "zh": "衣服",
    "jlptLevel": "N2",
    "strokes": 6,
    "source": "OpenJLPT"
  },
  "江": {
    "kanji": "江",
    "on": [
      "コウ"
    ],
    "kun": [
      "え"
    ],
    "zh": "江、海灣",
    "jlptLevel": "N1",
    "strokes": 6,
    "source": "OpenJLPT"
  },
  "於": {
    "kanji": "於",
    "on": [
      "オ",
      "ヨ"
    ],
    "kun": [
      "おい.て",
      "お.ける",
      "ああ",
      "より"
    ],
    "zh": "於、在",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "OpenJLPT"
  },
  "加": {
    "kanji": "加",
    "on": [
      "カ"
    ],
    "kun": [
      "くわ.える",
      "くわ.わる"
    ],
    "zh": "增加",
    "jlptLevel": "N3",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "幾": {
    "kanji": "幾",
    "on": [
      "キ"
    ],
    "kun": [
      "いく-",
      "いく.つ",
      "いく.ら"
    ],
    "zh": "幾個",
    "jlptLevel": "N3",
    "strokes": 12,
    "source": "OpenJLPT"
  },
  "久": {
    "kanji": "久",
    "on": [
      "キュウ",
      "ク"
    ],
    "kun": [
      "ひさ.しい"
    ],
    "zh": "長久",
    "jlptLevel": "N2",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "計": {
    "kanji": "計",
    "on": [
      "ケイ"
    ],
    "kun": [
      "はか.る",
      "はか.らう"
    ],
    "zh": "計算",
    "jlptLevel": "N4",
    "strokes": 9,
    "source": "OpenJLPT"
  },
  "介": {
    "kanji": "介",
    "on": [
      "カイ"
    ],
    "kun": [],
    "zh": "介入、媒介",
    "jlptLevel": "N2",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "己": {
    "kanji": "己",
    "on": [
      "コ",
      "キ"
    ],
    "kun": [
      "おのれ",
      "つちのと",
      "な"
    ],
    "zh": "自己",
    "jlptLevel": "N1",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "左": {
    "kanji": "左",
    "on": [
      "サ",
      "シャ"
    ],
    "kun": [
      "ひだり"
    ],
    "zh": "左",
    "jlptLevel": "N5",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "散": {
    "kanji": "散",
    "on": [
      "サン"
    ],
    "kun": [
      "ち.る",
      "ち.らす",
      "-ち.らす",
      "ち.らかす",
      "ち.らかる",
      "ち.らばる",
      "ばら",
      "ばら.ける"
    ],
    "zh": "散開",
    "jlptLevel": "N3",
    "strokes": 12,
    "source": "OpenJLPT"
  },
  "之": {
    "kanji": "之",
    "on": [
      "シ"
    ],
    "kun": [
      "の",
      "これ",
      "ゆく",
      "この"
    ],
    "zh": "的",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "OpenJLPT"
  },
  "寸": {
    "kanji": "寸",
    "on": [
      "スン"
    ],
    "kun": [],
    "zh": "寸（長度單位）",
    "jlptLevel": "N1",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "須": {
    "kanji": "須",
    "on": [
      "ス",
      "シュ"
    ],
    "kun": [
      "すべから.く",
      "すべし",
      "ひげ",
      "まつ",
      "もち.いる",
      "もと.める"
    ],
    "zh": "必須",
    "jlptLevel": "N1",
    "strokes": 12,
    "source": "OpenJLPT"
  },
  "世": {
    "kanji": "世",
    "on": [
      "セイ",
      "セ",
      "ソウ"
    ],
    "kun": [
      "よ"
    ],
    "zh": "世間",
    "jlptLevel": "N4",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "曽": {
    "kanji": "曽",
    "on": [
      "ソウ",
      "ソ",
      "ゾウ"
    ],
    "kun": [
      "かつ",
      "かつて",
      "すなわち"
    ],
    "zh": "曾經",
    "jlptLevel": "N1",
    "strokes": 12,
    "source": "OpenJLPT"
  },
  "太": {
    "kanji": "太",
    "on": [
      "タイ",
      "タ"
    ],
    "kun": [
      "ふと.い",
      "ふと.る"
    ],
    "zh": "太、粗",
    "jlptLevel": "N3",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "多": {
    "kanji": "多",
    "on": [
      "タ"
    ],
    "kun": [
      "おお.い",
      "まさ.に",
      "まさ.る"
    ],
    "zh": "多",
    "jlptLevel": "N4",
    "strokes": 6,
    "source": "OpenJLPT"
  },
  "知": {
    "kanji": "知",
    "on": [
      "チ"
    ],
    "kun": [
      "し.る",
      "し.らせる"
    ],
    "zh": "知道",
    "jlptLevel": "N4",
    "strokes": 8,
    "source": "OpenJLPT"
  },
  "千": {
    "kanji": "千",
    "on": [
      "セン"
    ],
    "kun": [
      "ち"
    ],
    "zh": "千",
    "jlptLevel": "N5",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "川": {
    "kanji": "川",
    "on": [
      "セン"
    ],
    "kun": [
      "かわ"
    ],
    "zh": "河川",
    "jlptLevel": "N5",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "州": {
    "kanji": "州",
    "on": [
      "シュウ",
      "ス"
    ],
    "kun": [
      "す"
    ],
    "zh": "州、洲",
    "jlptLevel": "N2",
    "strokes": 6,
    "source": "OpenJLPT"
  },
  "天": {
    "kanji": "天",
    "on": [
      "テン"
    ],
    "kun": [
      "あまつ",
      "あめ",
      "あま-"
    ],
    "zh": "天空",
    "jlptLevel": "N5",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "止": {
    "kanji": "止",
    "on": [
      "シ"
    ],
    "kun": [
      "と.まる",
      "-ど.まり",
      "と.める",
      "-と.める",
      "-ど.め",
      "とど.める",
      "とど.め",
      "とど.まる",
      "や.める",
      "や.む",
      "-や.む",
      "よ.す",
      "-さ.す",
      "-さ.し"
    ],
    "zh": "停止",
    "jlptLevel": "N4",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "奈": {
    "kanji": "奈",
    "on": [
      "ナ",
      "ナイ",
      "ダイ"
    ],
    "kun": [
      "いかん",
      "からなし"
    ],
    "zh": "奈（樹木名）",
    "jlptLevel": "N1",
    "strokes": 8,
    "source": "OpenJLPT"
  },
  "仁": {
    "kanji": "仁",
    "on": [
      "ジン",
      "ニ",
      "ニン"
    ],
    "kun": [],
    "zh": "仁愛",
    "jlptLevel": "N1",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "二": {
    "kanji": "二",
    "on": [
      "ニ",
      "ジ"
    ],
    "kun": [
      "ふた",
      "ふた.つ",
      "ふたたび"
    ],
    "zh": "二",
    "jlptLevel": "N5",
    "strokes": 2,
    "source": "OpenJLPT"
  },
  "奴": {
    "kanji": "奴",
    "on": [
      "ド"
    ],
    "kun": [
      "やつ",
      "やっこ"
    ],
    "zh": "奴僕",
    "jlptLevel": "N1",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "祢": {
    "kanji": "祢",
    "on": [
      "ネ",
      "デイ"
    ],
    "kun": [
      "かたしろ"
    ],
    "zh": "祢（祭祀）",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "curated"
  },
  "乃": {
    "kanji": "乃",
    "on": [
      "ナイ",
      "ダイ",
      "ノ",
      "アイ"
    ],
    "kun": [
      "の",
      "すなわ.ち",
      "なんじ"
    ],
    "zh": "於是、乃",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "OpenJLPT"
  },
  "波": {
    "kanji": "波",
    "on": [
      "ハ"
    ],
    "kun": [
      "なみ"
    ],
    "zh": "波浪",
    "jlptLevel": "N2",
    "strokes": 8,
    "source": "OpenJLPT"
  },
  "八": {
    "kanji": "八",
    "on": [
      "ハチ",
      "ハツ"
    ],
    "kun": [
      "や",
      "や.つ",
      "やっ.つ",
      "よう"
    ],
    "zh": "八",
    "jlptLevel": "N5",
    "strokes": 2,
    "source": "OpenJLPT"
  },
  "比": {
    "kanji": "比",
    "on": [
      "ヒ"
    ],
    "kun": [
      "くら.べる"
    ],
    "zh": "比較",
    "jlptLevel": "N2",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "不": {
    "kanji": "不",
    "on": [
      "フ",
      "ブ"
    ],
    "kun": [],
    "zh": "不",
    "jlptLevel": "N4",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "部": {
    "kanji": "部",
    "on": [
      "ブ"
    ],
    "kun": [
      "-べ"
    ],
    "zh": "部分",
    "jlptLevel": "N3",
    "strokes": 11,
    "source": "OpenJLPT"
  },
  "保": {
    "kanji": "保",
    "on": [
      "ホ",
      "ホウ"
    ],
    "kun": [
      "たも.つ"
    ],
    "zh": "保持",
    "jlptLevel": "N1",
    "strokes": 9,
    "source": "OpenJLPT"
  },
  "末": {
    "kanji": "末",
    "on": [
      "マツ",
      "バツ"
    ],
    "kun": [
      "すえ",
      "うら",
      "うれ"
    ],
    "zh": "末端",
    "jlptLevel": "N3",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "美": {
    "kanji": "美",
    "on": [
      "ビ",
      "ミ"
    ],
    "kun": [
      "うつく.しい"
    ],
    "zh": "美麗",
    "jlptLevel": "N3",
    "strokes": 9,
    "source": "OpenJLPT"
  },
  "三": {
    "kanji": "三",
    "on": [
      "サン",
      "ゾウ"
    ],
    "kun": [
      "み",
      "み.つ",
      "みっ.つ"
    ],
    "zh": "三",
    "jlptLevel": "N5",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "武": {
    "kanji": "武",
    "on": [
      "ブ",
      "ム"
    ],
    "kun": [
      "たけ",
      "たけ.し"
    ],
    "zh": "武力",
    "jlptLevel": "N2",
    "strokes": 8,
    "source": "OpenJLPT"
  },
  "牟": {
    "kanji": "牟",
    "on": [
      "ボウ",
      "ム"
    ],
    "kun": [
      "むさぼ.る"
    ],
    "zh": "牟（牛鳴）",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "curated"
  },
  "女": {
    "kanji": "女",
    "on": [
      "ジョ",
      "ニョ",
      "ニョウ"
    ],
    "kun": [
      "おんな",
      "め"
    ],
    "zh": "女子",
    "jlptLevel": "N5",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "毛": {
    "kanji": "毛",
    "on": [
      "モウ"
    ],
    "kun": [
      "け"
    ],
    "zh": "毛髮",
    "jlptLevel": "N2",
    "strokes": 4,
    "source": "OpenJLPT"
  },
  "也": {
    "kanji": "也",
    "on": [
      "ヤ",
      "エ"
    ],
    "kun": [
      "なり",
      "か",
      "また"
    ],
    "zh": "也",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "OpenJLPT"
  },
  "由": {
    "kanji": "由",
    "on": [
      "ユ",
      "ユウ",
      "ユイ"
    ],
    "kun": [
      "よし",
      "よ.る"
    ],
    "zh": "由來",
    "jlptLevel": "N3",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "与": {
    "kanji": "与",
    "on": [
      "ヨ"
    ],
    "kun": [
      "あた.える",
      "あずか.る",
      "くみ.する",
      "ともに"
    ],
    "zh": "給予",
    "jlptLevel": "N3",
    "strokes": 3,
    "source": "OpenJLPT"
  },
  "良": {
    "kanji": "良",
    "on": [
      "リョウ"
    ],
    "kun": [
      "よ.い",
      "-よ.い",
      "い.い",
      "-い.い"
    ],
    "zh": "良好",
    "jlptLevel": "N3",
    "strokes": 7,
    "source": "OpenJLPT"
  },
  "利": {
    "kanji": "利",
    "on": [
      "リ"
    ],
    "kun": [
      "き.く"
    ],
    "zh": "利益、銳利",
    "jlptLevel": "N3",
    "strokes": 7,
    "source": "OpenJLPT"
  },
  "留": {
    "kanji": "留",
    "on": [
      "リュウ",
      "ル"
    ],
    "kun": [
      "と.める",
      "と.まる",
      "とど.める",
      "とど.まる",
      "るうぶる"
    ],
    "zh": "停留",
    "jlptLevel": "N3",
    "strokes": 10,
    "source": "OpenJLPT"
  },
  "流": {
    "kanji": "流",
    "on": [
      "リュウ",
      "ル"
    ],
    "kun": [
      "なが.れる",
      "なが.れ",
      "なが.す",
      "-なが.す"
    ],
    "zh": "流動",
    "jlptLevel": "N3",
    "strokes": 10,
    "source": "OpenJLPT"
  },
  "礼": {
    "kanji": "礼",
    "on": [
      "レイ",
      "ライ"
    ],
    "kun": [],
    "zh": "禮節",
    "jlptLevel": "N3",
    "strokes": 5,
    "source": "OpenJLPT"
  },
  "呂": {
    "kanji": "呂",
    "on": [
      "ロ",
      "リョ"
    ],
    "kun": [
      "せぼね"
    ],
    "zh": "呂（脊骨）",
    "jlptLevel": "N1",
    "strokes": 7,
    "source": "OpenJLPT"
  },
  "和": {
    "kanji": "和",
    "on": [
      "ワ",
      "オ",
      "カ"
    ],
    "kun": [
      "やわ.らぐ",
      "やわ.らげる",
      "なご.む",
      "なご.やか",
      "あ.える"
    ],
    "zh": "和、調和",
    "jlptLevel": "N3",
    "strokes": 8,
    "source": "OpenJLPT"
  },
  "遠": {
    "kanji": "遠",
    "on": [
      "エン",
      "オン"
    ],
    "kun": [
      "とお.い"
    ],
    "zh": "遙遠",
    "jlptLevel": "N3",
    "strokes": 13,
    "source": "OpenJLPT"
  },
  "乎": {
    "kanji": "乎",
    "on": [
      "コ"
    ],
    "kun": [
      "か",
      "や",
      "を"
    ],
    "zh": "嗎（疑問）",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "curated"
  },
  "无": {
    "kanji": "无",
    "on": [
      "ム",
      "ブ"
    ],
    "kun": [
      "な.い"
    ],
    "zh": "無",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "curated"
  },
  "尓": {
    "kanji": "尓",
    "on": [
      "ジ"
    ],
    "kun": [
      "なんじ",
      "しかり"
    ],
    "zh": "你",
    "jlptLevel": "N1",
    "strokes": null,
    "source": "curated"
  }
};

export default KANA_ORIGIN_READINGS;
