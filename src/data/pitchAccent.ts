// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 資料來源：jkindrix/japanese-language-data — data/enrichment/pitch-accent.json（CC BY-SA 4.0）
// 原始資料：Kanjium（mifunetoshiro）— https://github.com/mifunetoshiro/kanjium（CC BY-SA 4.0）
// 僅匯入卡啦 OK 歌詞與《動詞歌牌道場》實際使用的詞條；查不到的詞條 accentNucleus／accentKind 留 null，不以讀音猜測。
export type PitchAccentKind = 'heiban' | 'atamadaka' | 'nakadaka' | 'odaka';

export interface PitchAccentEntry {
  /** 詞條（與歌詞／動詞資料的寫法一致） */
  word: string;
  /** 正規化為平假名的讀音 */
  reading: string;
  /** 重音核位置：0＝平板型，N＝第 N 拍後下降；查不到時為 null */
  accentNucleus: number | null;
  /** 高低型別；查不到時為 null */
  accentKind: PitchAccentKind | null;
  /** 拍數（モーラ數）；查不到時為 null */
  moraCount: number | null;
  /** 資料集提供的其他可行重音核 */
  variants: number[];
  /** 使用來源：karaoke＝歌詞核心詞、vocabulary＝動詞歌牌單字 */
  sources: string[];
}

export const PITCH_ACCENT_ENTRIES: PitchAccentEntry[] = [
  {
    "word": "あせても",
    "reading": "あせても",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "あなた",
    "reading": "あなた",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "あなたとともに",
    "reading": "あなたとともに",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "ありがとう",
    "reading": "ありがとう",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "いるんだろう",
    "reading": "いるんだろう",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "おもかげ",
    "reading": "おもかげ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "お願い",
    "reading": "おねがい",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "かまわない",
    "reading": "かまわない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "くれる",
    "reading": "くれる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "ごめんね",
    "reading": "ごめんね",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "さえ",
    "reading": "さえ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "させる",
    "reading": "させる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "すべて",
    "reading": "すべて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "する",
    "reading": "する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "せつない",
    "reading": "せつない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "そば",
    "reading": "そば",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "たぶん",
    "reading": "たぶん",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "だから",
    "reading": "だから",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "ついて",
    "reading": "ついて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "つぶやいた",
    "reading": "つぶやいた",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "どうしようもない",
    "reading": "どうしようもない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "どこ",
    "reading": "どこ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "なってよ",
    "reading": "なってよ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "ぶつかる",
    "reading": "ぶつかる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "めくる",
    "reading": "めくる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "もしも",
    "reading": "もしも",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "やめる",
    "reading": "やめる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "よみがえる",
    "reading": "よみがえる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "キス",
    "reading": "きす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "タバコ",
    "reading": "たばこ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "フレーバー",
    "reading": "ふれーばー",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      2
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "ロールプレイング",
    "reading": "ろーるぷれいんぐ",
    "accentNucleus": 5,
    "accentKind": "nakadaka",
    "moraCount": 8,
    "variants": [
      5
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "上がる",
    "reading": "あがる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "上げる",
    "reading": "あげる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "上る",
    "reading": "のぼる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "下がる",
    "reading": "さがる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "下げる",
    "reading": "さげる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "下す",
    "reading": "くだす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "下る",
    "reading": "くだる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "下ろす",
    "reading": "おろす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "不器用",
    "reading": "ぶきよう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      2
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "与える",
    "reading": "あたえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "世界",
    "reading": "せかい",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "並ぶ",
    "reading": "ならぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "並べて",
    "reading": "ならべて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "並べる",
    "reading": "ならべる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "乗せる",
    "reading": "のせる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "乗り換える",
    "reading": "のりかえる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "乗る",
    "reading": "のる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "乾かす",
    "reading": "かわかす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "乾く",
    "reading": "かわく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "争う",
    "reading": "あらそう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "二人",
    "reading": "ふたり",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "亡くなる",
    "reading": "なくなる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "人生",
    "reading": "じんせい",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 4,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "今",
    "reading": "いま",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "今でも",
    "reading": "いまでも",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "今頃",
    "reading": "いまごろ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "付き合う",
    "reading": "つきあう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "付く",
    "reading": "つく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "付ける",
    "reading": "つける",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "任せる",
    "reading": "まかせる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "休む",
    "reading": "やすむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "会う",
    "reading": "あう",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "会うべき",
    "reading": "あうべき",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "伝えたくて",
    "reading": "つたえたくて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "伝える",
    "reading": "つたえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "伝わる",
    "reading": "つたわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "伸ばす",
    "reading": "のばす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "伸びる",
    "reading": "のびる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "伺う",
    "reading": "うかがう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "似てる",
    "reading": "にてる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "似る",
    "reading": "にる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "似合う",
    "reading": "にあう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "住む",
    "reading": "すむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "何十回",
    "reading": "なんじゅっかい",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "余る",
    "reading": "あまる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "余裕",
    "reading": "よゆう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "作る",
    "reading": "つくる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "使う",
    "reading": "つかう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "例える",
    "reading": "たとえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "供える",
    "reading": "そなえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "信じる",
    "reading": "しんじる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "倒す",
    "reading": "たおす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "倒れる",
    "reading": "たおれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "借りる",
    "reading": "かりる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "備える",
    "reading": "そなえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "傾く",
    "reading": "かたむく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "働く",
    "reading": "はたらく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "優しく",
    "reading": "やさしく",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "優しさ",
    "reading": "やさしさ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "優れる",
    "reading": "すぐれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "充てる",
    "reading": "あてる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "光",
    "reading": "ひかり",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "光って",
    "reading": "ひかって",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "光る",
    "reading": "ひかる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "入る",
    "reading": "はいる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "入れる",
    "reading": "いれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "写す",
    "reading": "うつす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "写る",
    "reading": "うつる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "冷える",
    "reading": "ひえる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "冷やす",
    "reading": "ひやす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "凍る",
    "reading": "こおる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "凹む",
    "reading": "へこむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "出かける",
    "reading": "でかける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "出す",
    "reading": "だす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "出る",
    "reading": "でる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "出会う",
    "reading": "であう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "出会える",
    "reading": "であえる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "出張する",
    "reading": "出張する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "出来上がる",
    "reading": "できあがる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "出迎える",
    "reading": "でむかえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "分かる",
    "reading": "わかる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "分かれる",
    "reading": "わかれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "分ける",
    "reading": "わける",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "切る",
    "reading": "きる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "切れる",
    "reading": "きれる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "別れる",
    "reading": "わかれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "刺さる",
    "reading": "ささる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "刺す",
    "reading": "さす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "刻む",
    "reading": "きざむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "削る",
    "reading": "けずる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "剥がす",
    "reading": "はがす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "剥く",
    "reading": "むく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "割る",
    "reading": "わる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "割れる",
    "reading": "われる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "力",
    "reading": "ちから",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "加える",
    "reading": "くわえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "加わる",
    "reading": "くわわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "助かる",
    "reading": "たすかる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "助ける",
    "reading": "たすける",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "励まして",
    "reading": "はげまして",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "効く",
    "reading": "きく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "勉強する",
    "reading": "勉強する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "動かす",
    "reading": "うごかす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "動く",
    "reading": "うごく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "勝つ",
    "reading": "かつ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "勤める",
    "reading": "つとめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "勧める",
    "reading": "すすめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "匂い",
    "reading": "におい",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "匂う",
    "reading": "におう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "包む",
    "reading": "くるむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "区切る",
    "reading": "くぎる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "半年",
    "reading": "はんとし",
    "accentNucleus": 4,
    "accentKind": "odaka",
    "moraCount": 4,
    "variants": [
      4
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "占める",
    "reading": "しめる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "卸す",
    "reading": "おろす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "参る",
    "reading": "まいる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "及ぼす",
    "reading": "およぼす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "収める",
    "reading": "おさめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "取り上げる",
    "reading": "とりあげる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "取り入れる",
    "reading": "とりいれる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "取り出す",
    "reading": "とりだす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "取り替える",
    "reading": "とりかえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "取り消す",
    "reading": "とりけす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "取る",
    "reading": "とる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "取れる",
    "reading": "とれる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "受ける",
    "reading": "うける",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "受け取る",
    "reading": "うけとる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "受け持つ",
    "reading": "うけもつ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "受け止めている",
    "reading": "うけとめている",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "古い",
    "reading": "ふるい",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "叩く",
    "reading": "たたく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "叫ぶ",
    "reading": "さけぶ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "叱る",
    "reading": "しかる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "右手",
    "reading": "みぎて",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "合う",
    "reading": "あう",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "合わせる",
    "reading": "あわせる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "吊る",
    "reading": "つる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "向かう",
    "reading": "むかう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "向く",
    "reading": "むく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "向ける",
    "reading": "むける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "君",
    "reading": "きみ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "含む",
    "reading": "ふくむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "含める",
    "reading": "ふくめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "吸う",
    "reading": "すう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "吹く",
    "reading": "ふく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "呆れる",
    "reading": "あきれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "呟いてる",
    "reading": "つぶやいてる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "味わう",
    "reading": "あじわう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "呼びかける",
    "reading": "よびかける",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "呼びます",
    "reading": "よびます",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "呼び出す",
    "reading": "よびだす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "呼ぶ",
    "reading": "よぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "命じる",
    "reading": "めいじる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "咲いた",
    "reading": "さいた",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "咲く",
    "reading": "さく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "喋る",
    "reading": "しゃべる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "喜ぶ",
    "reading": "よろこぶ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "喧嘩",
    "reading": "けんか",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "嗅ぐ",
    "reading": "かぐ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "噛む",
    "reading": "かむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "囁く",
    "reading": "ささやく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "回す",
    "reading": "まわす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "回る",
    "reading": "まわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "困る",
    "reading": "こまる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "囲む",
    "reading": "かこむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "固まる",
    "reading": "かたまる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "埋める",
    "reading": "うめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "基づく",
    "reading": "もとづく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "塗る",
    "reading": "ぬる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "塞ぐ",
    "reading": "ふさぐ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "増える",
    "reading": "ふえる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "増す",
    "reading": "ます",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "増やす",
    "reading": "ふやす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "壊す",
    "reading": "こわす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "壊れる",
    "reading": "こわれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "声",
    "reading": "こえ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "売る",
    "reading": "うる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "売れる",
    "reading": "うれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "変える",
    "reading": "かえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "変わる",
    "reading": "かわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "夏",
    "reading": "なつ",
    "accentNucleus": 2,
    "accentKind": "odaka",
    "moraCount": 2,
    "variants": [
      2
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "外す",
    "reading": "はずす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "外れる",
    "reading": "はずれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "大事",
    "reading": "だいじ",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "大切",
    "reading": "たいせつ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "太る",
    "reading": "ふとる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "失う",
    "reading": "うしなう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "失恋ソング",
    "reading": "しつれんそんぐ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "奪う",
    "reading": "うばう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "好む",
    "reading": "このむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "妨げる",
    "reading": "さまたげる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "始まる",
    "reading": "はじまる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "始める",
    "reading": "はじめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "威張る",
    "reading": "いばる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "嫌う",
    "reading": "きらう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "存在証明",
    "reading": "そんざいしょうめい",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "学ぶ",
    "reading": "まなぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "守りたい",
    "reading": "まもりたい",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "守る",
    "reading": "まもる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "実る",
    "reading": "みのる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "寄せる",
    "reading": "よせる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "寄りそう",
    "reading": "よりそう",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "寄る",
    "reading": "よる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "寝る",
    "reading": "ねる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "尋ねる",
    "reading": "たずねる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "尖る",
    "reading": "とがる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "就く",
    "reading": "つく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "届いたり",
    "reading": "とどいたり",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "届いて",
    "reading": "とどいて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "届く",
    "reading": "とどく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "届ける",
    "reading": "とどける",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "履く",
    "reading": "はく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "崩す",
    "reading": "くずす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "崩れる",
    "reading": "くずれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "崩れ落ちて",
    "reading": "くずれおちて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "嵌める",
    "reading": "はめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "巡る",
    "reading": "めぐる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "差し上げる",
    "reading": "さしあげる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "差す",
    "reading": "さす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "巻く",
    "reading": "まく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "希望",
    "reading": "きぼう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "帰す",
    "reading": "かえす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "帰る",
    "reading": "かえる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "帰れない",
    "reading": "かえれない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "干す",
    "reading": "ほす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "幸せ",
    "reading": "しあわせ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "広がる",
    "reading": "ひろがる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "広げる",
    "reading": "ひろげる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "広める",
    "reading": "ひろめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "座る",
    "reading": "すわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "建つ",
    "reading": "たつ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "建てる",
    "reading": "たてる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引き出す",
    "reading": "ひきだす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引き受ける",
    "reading": "ひきうける",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引き止める",
    "reading": "ひきとめる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引き返す",
    "reading": "ひきかえす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引く",
    "reading": "ひく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引っかかる",
    "reading": "ひっかかる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引っ張る",
    "reading": "ひっぱる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引っ越す",
    "reading": "ひっこす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "引っ込む",
    "reading": "ひっこむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "張り切る",
    "reading": "はりきる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "張る",
    "reading": "はる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "強がらないで",
    "reading": "つよがらないで",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "当たる",
    "reading": "あたる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "当てはまる",
    "reading": "あてはまる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "当てる",
    "reading": "あてる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "彫る",
    "reading": "ほる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "役に立つ",
    "reading": "やくにたつ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "役割",
    "reading": "やくわり",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "待ち合わせる",
    "reading": "まちあわせる",
    "accentNucleus": 5,
    "accentKind": "nakadaka",
    "moraCount": 6,
    "variants": [
      5,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "待つ",
    "reading": "まつ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "従う",
    "reading": "したがう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "得る",
    "reading": "える",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "微笑む",
    "reading": "ほほえむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "心",
    "reading": "こころ",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3,
      2
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "心配する",
    "reading": "心配する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "必要",
    "reading": "ひつよう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "忘れる",
    "reading": "わすれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "応じる",
    "reading": "おうじる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "怒る",
    "reading": "おこる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "怒鳴る",
    "reading": "どなる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "思いつく",
    "reading": "おもいつく",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "思い出",
    "reading": "おもいで",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "思い出す",
    "reading": "おもいだす",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "思い込む",
    "reading": "おもいこむ",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "思う",
    "reading": "おもう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "急ぐ",
    "reading": "いそぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "恋",
    "reading": "こい",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "恐れる",
    "reading": "おそれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "恨む",
    "reading": "うらむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "恵まれる",
    "reading": "めぐまれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "悩む",
    "reading": "なやむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "悲しい",
    "reading": "かなしい",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "悲しみ",
    "reading": "かなしみ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "悲しむ",
    "reading": "かなしむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "想ってる",
    "reading": "おもってる",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "愛せない",
    "reading": "あいせない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "感じる",
    "reading": "かんじる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "感動する",
    "reading": "感動する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "感謝する",
    "reading": "感謝する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "慌てる",
    "reading": "あわてる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "慣れる",
    "reading": "なれる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "慰める",
    "reading": "なぐさめる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "憎む",
    "reading": "にくむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "憧れる",
    "reading": "あこがれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "成る",
    "reading": "なる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "戦う",
    "reading": "たたかう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "戻す",
    "reading": "もどす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "戻る",
    "reading": "もどる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "扇ぐ",
    "reading": "あおぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "手伝う",
    "reading": "てつだう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "打ち消す",
    "reading": "うちけす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "打つ",
    "reading": "ぶつ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "払い戻す",
    "reading": "はらいもどす",
    "accentNucleus": 5,
    "accentKind": "nakadaka",
    "moraCount": 6,
    "variants": [
      5,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "払う",
    "reading": "はらう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "扱う",
    "reading": "あつかう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "抑える",
    "reading": "おさえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "投げる",
    "reading": "なげる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "折る",
    "reading": "おる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "折れる",
    "reading": "おれる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "抜く",
    "reading": "ぬく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "抜ける",
    "reading": "ぬける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "抱える",
    "reading": "かかえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "抱きしめて",
    "reading": "だきしめて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "押す",
    "reading": "おす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "担ぐ",
    "reading": "かつぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "招く",
    "reading": "まねく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "招待する",
    "reading": "招待する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "拝む",
    "reading": "おがむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "拭く",
    "reading": "ふく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "拾う",
    "reading": "ひろう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "持ち上げる",
    "reading": "もちあげる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "持つ",
    "reading": "もつ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "指す",
    "reading": "さす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "挟む",
    "reading": "はさむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "振る",
    "reading": "ふる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "振舞う",
    "reading": "ふるまう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "捉える",
    "reading": "とらえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "捕まえる",
    "reading": "つかまえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "捕まる",
    "reading": "つかまる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "捨てたい",
    "reading": "すてたい",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "捨てる",
    "reading": "すてる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke",
      "vocabulary"
    ]
  },
  {
    "word": "捻る",
    "reading": "ひねる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "掃く",
    "reading": "はく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "掃除する",
    "reading": "掃除する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "掘る",
    "reading": "ほる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "掛かる",
    "reading": "かかる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "掛ける",
    "reading": "かける",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "探して",
    "reading": "さがして",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "探す",
    "reading": "さがす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "探る",
    "reading": "さぐる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "掴む",
    "reading": "つかむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "揃う",
    "reading": "そろう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "揃える",
    "reading": "そろえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "揉む",
    "reading": "もむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "描く",
    "reading": "えがく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "握らない",
    "reading": "にぎらない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "握る",
    "reading": "にぎる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "揺れた",
    "reading": "ゆれた",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "揺れる",
    "reading": "ゆれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "撒く",
    "reading": "まく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "撫でる",
    "reading": "なでる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "撮る",
    "reading": "とる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "擦る",
    "reading": "する",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "支える",
    "reading": "ささえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "支払う",
    "reading": "しはらう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "改める",
    "reading": "あらためる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "攻める",
    "reading": "せめる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "放す",
    "reading": "はなす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "救う",
    "reading": "すくう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "教えて",
    "reading": "おしえて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "教える",
    "reading": "おしえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "教わる",
    "reading": "おそわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "散らかす",
    "reading": "ちらかす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "散らかる",
    "reading": "ちらかる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "散らす",
    "reading": "ちらす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "散る",
    "reading": "ちる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "敬う",
    "reading": "うやまう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "数える",
    "reading": "かぞえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "整う",
    "reading": "ととのう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "敷く",
    "reading": "しく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "料理する",
    "reading": "料理する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "断る",
    "reading": "ことわる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "明日",
    "reading": "あした",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "映す",
    "reading": "うつす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "映る",
    "reading": "うつる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "春色",
    "reading": "はるいろ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "晴れる",
    "reading": "はれる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "晴れ渡る",
    "reading": "はれわたる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "暮らす",
    "reading": "くらす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "暮れる",
    "reading": "くれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "暴れる",
    "reading": "あばれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "曇る",
    "reading": "くもる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "曖昧",
    "reading": "あいまい",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "曲がる",
    "reading": "まがる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "曲げる",
    "reading": "まげる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "書く",
    "reading": "かく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "替える",
    "reading": "かえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "最後",
    "reading": "さいご",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "最高",
    "reading": "さいこう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "望む",
    "reading": "のぞむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "来る",
    "reading": "くる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "枯れる",
    "reading": "かれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "染められ",
    "reading": "そめられ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "案内する",
    "reading": "案内する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "植える",
    "reading": "うえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "楽しむ",
    "reading": "たのしむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "構う",
    "reading": "かまう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "横",
    "reading": "よこ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "横切る",
    "reading": "よこぎる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "欠ける",
    "reading": "かける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "欠片",
    "reading": "かけら",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "歌う",
    "reading": "うたう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "止まる",
    "reading": "とどまる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "止む",
    "reading": "やむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "止める",
    "reading": "やめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "正直",
    "reading": "しょうじき",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      4
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "歩く",
    "reading": "あるく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "死ぬ",
    "reading": "しぬ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "残す",
    "reading": "のこす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "残る",
    "reading": "のこる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "殴る",
    "reading": "なぐる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "殺す",
    "reading": "ころす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "比べる",
    "reading": "くらべる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "気づく",
    "reading": "きづく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "求める",
    "reading": "もとめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "汚す",
    "reading": "よごす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "汚れる",
    "reading": "よごれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "汲む",
    "reading": "くむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "決まる",
    "reading": "きまる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "決める",
    "reading": "きめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "沈む",
    "reading": "しずむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "沸かす",
    "reading": "わかす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "沸く",
    "reading": "わく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "治す",
    "reading": "なおす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "治る",
    "reading": "なおる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "泊まる",
    "reading": "とまる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "泣いてばかり",
    "reading": "ないてばかり",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "泣く",
    "reading": "なく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "karaoke",
      "vocabulary"
    ]
  },
  {
    "word": "注ぐ",
    "reading": "つぐ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "注意する",
    "reading": "注意する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "泳ぐ",
    "reading": "およぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "洗う",
    "reading": "あらう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "洗濯する",
    "reading": "洗濯する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "流す",
    "reading": "ながす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "流れ",
    "reading": "ながれ",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "流れる",
    "reading": "ながれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "流れ着いて",
    "reading": "ながれついて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "流行る",
    "reading": "はやる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "浮かぶ",
    "reading": "うかぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke",
      "vocabulary"
    ]
  },
  {
    "word": "浮かべる",
    "reading": "うかべる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "浮く",
    "reading": "うく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "浴びる",
    "reading": "あびる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "海",
    "reading": "うみ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "消える",
    "reading": "きえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke",
      "vocabulary"
    ]
  },
  {
    "word": "消す",
    "reading": "けす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "涙",
    "reading": "なみだ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "涼む",
    "reading": "すずむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "深まる",
    "reading": "ふかまる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "混ざる",
    "reading": "まざる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "混じる",
    "reading": "まじる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "混ぜる",
    "reading": "まぜる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "渇く",
    "reading": "かわく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "済ませる",
    "reading": "すませる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "済む",
    "reading": "すむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "減らす",
    "reading": "へらす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "減る",
    "reading": "へる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "渡す",
    "reading": "わたす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "渡る",
    "reading": "わたる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "温まる",
    "reading": "あたたまる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "温める",
    "reading": "あたためる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "湿る",
    "reading": "しめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "満ちる",
    "reading": "みちる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "準備する",
    "reading": "準備する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "溜まる",
    "reading": "たまる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "溜める",
    "reading": "ためる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "溢れる",
    "reading": "あふれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "溶かす",
    "reading": "とかす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "溶ける",
    "reading": "とける",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "滑る",
    "reading": "すべる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "漬ける",
    "reading": "つける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "潜る",
    "reading": "くぐる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "潰す",
    "reading": "つぶす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "潰れる",
    "reading": "つぶれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "澄む",
    "reading": "すむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "濁る",
    "reading": "にごる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "濡らす",
    "reading": "ぬらす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "濡れる",
    "reading": "ぬれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "炊く",
    "reading": "たく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "点く",
    "reading": "つく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "無くす",
    "reading": "なくす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "焦がす",
    "reading": "こがす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "焦げる",
    "reading": "こげる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "焼く",
    "reading": "やく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "焼ける",
    "reading": "やける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "煙草",
    "reading": "たばこ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "照らす",
    "reading": "てらす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "照る",
    "reading": "てる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "煮る",
    "reading": "にる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "燃える",
    "reading": "もえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "燃やす",
    "reading": "もやす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "片付く",
    "reading": "かたづく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "片付ける",
    "reading": "かたづける",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "狂う",
    "reading": "くるう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "狙う",
    "reading": "ねらう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "現れる",
    "reading": "あらわれる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "理由",
    "reading": "りゆう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "生える",
    "reading": "はえる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "生きる",
    "reading": "いきる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "生じる",
    "reading": "しょうじる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "生まれる",
    "reading": "うまれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "生む",
    "reading": "うむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "用いる",
    "reading": "もちいる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "申し上げる",
    "reading": "もうしあげる",
    "accentNucleus": 5,
    "accentKind": "nakadaka",
    "moraCount": 6,
    "variants": [
      5,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "申し込む",
    "reading": "もうしこむ",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "申す",
    "reading": "もうす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "留める",
    "reading": "とどめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "異なる",
    "reading": "ことなる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "畳む",
    "reading": "たたむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "疑う",
    "reading": "うたがう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "疲れる",
    "reading": "つかれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "痩せる",
    "reading": "やせる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "盗む",
    "reading": "ぬすむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "盛る",
    "reading": "もる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0,
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "目の前",
    "reading": "めのまえ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "目指す",
    "reading": "めざす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "目立つ",
    "reading": "めだつ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "直す",
    "reading": "なおす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "直る",
    "reading": "なおる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "省く",
    "reading": "はぶく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "真似る",
    "reading": "まねる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "眠った",
    "reading": "ねむった",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "眠る",
    "reading": "ねむる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "眩しい",
    "reading": "まぶしい",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "眺める",
    "reading": "ながめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "着く",
    "reading": "つく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "着る",
    "reading": "きる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "着替える",
    "reading": "きがえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "睨む",
    "reading": "にらむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "知らせる",
    "reading": "しらせる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "知り合った",
    "reading": "しりあった",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "知る",
    "reading": "しる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "研究する",
    "reading": "研究する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "砕く",
    "reading": "くだく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "砕ける",
    "reading": "くだける",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "破る",
    "reading": "やぶる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "破れる",
    "reading": "やぶれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "確かめる",
    "reading": "たしかめる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "磨く",
    "reading": "みがく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "示す",
    "reading": "しめす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "祈る",
    "reading": "いのる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "祝う",
    "reading": "いわう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "私",
    "reading": "わたし",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "移す",
    "reading": "うつす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "移る",
    "reading": "うつる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "稼ぐ",
    "reading": "かせぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "積む",
    "reading": "つむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "積もる",
    "reading": "つもる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "空く",
    "reading": "すく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "突く",
    "reading": "つつく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "突っ込む",
    "reading": "つっこむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "窓",
    "reading": "まど",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "立ち上がる",
    "reading": "たちあがる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "立ち止まる",
    "reading": "たちどまる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 5,
    "variants": [
      0,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "立つ",
    "reading": "たつ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "立てる",
    "reading": "たてる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "笑う",
    "reading": "わらう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "笑って",
    "reading": "わらって",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "笑顔",
    "reading": "えがお",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "答える",
    "reading": "こたえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "約束する",
    "reading": "約束する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "素敵",
    "reading": "すてき",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "終える",
    "reading": "おえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "終わる",
    "reading": "おわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "組み立てる",
    "reading": "くみたてる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "組む",
    "reading": "くむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "経つ",
    "reading": "たつ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "結ぶ",
    "reading": "むすぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "絞る",
    "reading": "しぼる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "続く",
    "reading": "つづく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "続ける",
    "reading": "つづける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "締め切る",
    "reading": "しめきる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "編む",
    "reading": "あむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "練習する",
    "reading": "練習する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "縛る",
    "reading": "しばる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "縦",
    "reading": "たて",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "縫う",
    "reading": "ぬう",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "縮む",
    "reading": "ちぢむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "縮める",
    "reading": "ちぢめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "繋がる",
    "reading": "つながる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "繋ぐ",
    "reading": "つなぐ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "繰り返す",
    "reading": "くりかえす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      3,
      0
    ],
    "sources": [
      "karaoke",
      "vocabulary"
    ]
  },
  {
    "word": "纏める",
    "reading": "まとめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "置いて",
    "reading": "おいて",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "置く",
    "reading": "おく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "習う",
    "reading": "ならう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "考える",
    "reading": "かんがえる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "耕す",
    "reading": "たがやす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "聞く",
    "reading": "きく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "聞こえる",
    "reading": "きこえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "育つ",
    "reading": "そだつ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "育てる",
    "reading": "そだてる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "背負う",
    "reading": "せおう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "胸の中",
    "reading": "むねのなか",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "脅かす",
    "reading": "おびやかす",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "脱ぐ",
    "reading": "ぬぐ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "腐る",
    "reading": "くさる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "腰掛ける",
    "reading": "こしかける",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "膨らむ",
    "reading": "ふくらむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "至る",
    "reading": "いたる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "致す",
    "reading": "いたす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "色",
    "reading": "いろ",
    "accentNucleus": 2,
    "accentKind": "odaka",
    "moraCount": 2,
    "variants": [
      2
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "苦しみ",
    "reading": "くるしみ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "苦しむ",
    "reading": "くるしむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "茹でる",
    "reading": "ゆでる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "萎む",
    "reading": "しぼむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "落ちる",
    "reading": "おちる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "落ち着く",
    "reading": "おちつく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "落とす",
    "reading": "おとす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "蒸す",
    "reading": "むす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "蓄える",
    "reading": "たくわえる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "薄める",
    "reading": "うすめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "蘇る",
    "reading": "よみがえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      3,
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "行う",
    "reading": "おこなう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "行きたい",
    "reading": "ゆきたい",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "行く",
    "reading": "いく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "表す",
    "reading": "あらわす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "被る",
    "reading": "かぶる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "裂く",
    "reading": "さく",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "裏切る",
    "reading": "うらぎる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "裏返す",
    "reading": "うらがえす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "補う",
    "reading": "おぎなう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "褒める",
    "reading": "ほめる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "要る",
    "reading": "いる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "覆う",
    "reading": "おおう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見える",
    "reading": "みえる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見せる",
    "reading": "みせる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見つかる",
    "reading": "みつかる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見つける",
    "reading": "みつける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見つめる",
    "reading": "みつめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "見る",
    "reading": "みる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke",
      "vocabulary"
    ]
  },
  {
    "word": "見下ろす",
    "reading": "みおろす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見直す",
    "reading": "みなおす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見舞う",
    "reading": "みまう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "見送る",
    "reading": "みおくる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "覗く",
    "reading": "のぞく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "覚える",
    "reading": "おぼえる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "覚ます",
    "reading": "さます",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "覚める",
    "reading": "さめる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "解く",
    "reading": "ほどく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "解ける",
    "reading": "ほどける",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "触る",
    "reading": "さわる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "触れる",
    "reading": "ふれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "言い出す",
    "reading": "いいだす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "言う",
    "reading": "いう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "言葉",
    "reading": "ことば",
    "accentNucleus": 3,
    "accentKind": "odaka",
    "moraCount": 3,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "計る",
    "reading": "はかる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "訪ねる",
    "reading": "たずねる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "訪れる",
    "reading": "おとずれる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "許す",
    "reading": "ゆるす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "訳す",
    "reading": "やくす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "訴える",
    "reading": "うったえる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "試す",
    "reading": "ためす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "詰まる",
    "reading": "つまる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "詰める",
    "reading": "つめる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "話していた",
    "reading": "はなしていた",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "話し合う",
    "reading": "はなしあう",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "話す",
    "reading": "はなす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "話せない",
    "reading": "はなせない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "認める",
    "reading": "みとめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "誓う",
    "reading": "ちかう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0,
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "誘う",
    "reading": "さそう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "語る",
    "reading": "かたる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "説明する",
    "reading": "説明する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "読む",
    "reading": "よむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "誰",
    "reading": "だれ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "調べる",
    "reading": "しらべる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "諦めないで",
    "reading": "あきらめないで",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "諦める",
    "reading": "あきらめる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "謝る",
    "reading": "あやまる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "譲る",
    "reading": "ゆずる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "負ける",
    "reading": "まける",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "責める",
    "reading": "せめる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "貰う",
    "reading": "もらう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "買う",
    "reading": "かう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "貸す",
    "reading": "かす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "贈る",
    "reading": "おくる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "走る",
    "reading": "はしる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "起きる",
    "reading": "おきる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "起こす",
    "reading": "おこす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "起こる",
    "reading": "おこる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "越える",
    "reading": "こえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "越す",
    "reading": "こす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "足す",
    "reading": "たす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "足りる",
    "reading": "たりる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "跨ぐ",
    "reading": "またぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "跳ねる",
    "reading": "はねる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "踊る",
    "reading": "おどる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "踏む",
    "reading": "ふむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "蹴る",
    "reading": "ける",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "躓く",
    "reading": "つまずく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "身",
    "reading": "み",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 1,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "転がす",
    "reading": "ころがす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "転がる",
    "reading": "ころがる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "転ぶ",
    "reading": "ころぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "載る",
    "reading": "のる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "輝く",
    "reading": "かがやく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "辞める",
    "reading": "やめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "迎える",
    "reading": "むかえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "近づける",
    "reading": "ちかづける",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "近寄る",
    "reading": "ちかよる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "返す",
    "reading": "かえす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "迫る",
    "reading": "せまる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "述べる",
    "reading": "のべる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "追いかける",
    "reading": "おいかける",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "追いつく",
    "reading": "おいつく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "追い越す",
    "reading": "おいこす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "追う",
    "reading": "おう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "退く",
    "reading": "しりぞく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "送る",
    "reading": "おくる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "逃がす",
    "reading": "にがす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "逃げる",
    "reading": "にげる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "逆らう",
    "reading": "さからう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "這う",
    "reading": "はう",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "通う",
    "reading": "かよう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "通じる",
    "reading": "つうじる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "通す",
    "reading": "とおす",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "通り過ぎる",
    "reading": "とおりすぎる",
    "accentNucleus": 5,
    "accentKind": "nakadaka",
    "moraCount": 6,
    "variants": [
      5
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "通る",
    "reading": "とおる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 3,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "連れる",
    "reading": "つれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "連絡する",
    "reading": "連絡する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "進む",
    "reading": "すすむ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "進める",
    "reading": "すすめる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "遅れる",
    "reading": "おくれる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "遊ぶ",
    "reading": "あそぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "運ぶ",
    "reading": "はこぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "運動する",
    "reading": "運動する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "過ぎる",
    "reading": "すぎる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "過ごしたって",
    "reading": "すごしたって",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "過ごす",
    "reading": "すごす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "違う",
    "reading": "ちがう",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "選ぶ",
    "reading": "えらぶ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "避ける",
    "reading": "さける",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "配る",
    "reading": "くばる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "酔う",
    "reading": "よう",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "重なる",
    "reading": "かさなる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "重ねる",
    "reading": "かさねる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "釣る",
    "reading": "つる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "錆びる",
    "reading": "さびる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "長引く",
    "reading": "ながびく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "閉じる",
    "reading": "とじる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "閉まる",
    "reading": "しまる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "閉める",
    "reading": "しめる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "開く",
    "reading": "あく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "開ける",
    "reading": "ひらける",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "間に合う",
    "reading": "まにあう",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "間違える",
    "reading": "まちがえる",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4,
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "関わる",
    "reading": "かかわる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "防ぐ",
    "reading": "ふせぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "降りかかった",
    "reading": "ふりかかった",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "降りる",
    "reading": "おりる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "降り止む",
    "reading": "ふりやむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3,
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "降る",
    "reading": "ふる",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "限る",
    "reading": "かぎる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "除く",
    "reading": "のぞく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "隠す",
    "reading": "かくす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "隠れる",
    "reading": "かくれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "集まる",
    "reading": "あつまる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "集める",
    "reading": "あつめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "雇う",
    "reading": "やとう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "離さない",
    "reading": "はなさない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "離さないで",
    "reading": "はなさないで",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "離す",
    "reading": "はなす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "離れない",
    "reading": "はなれない",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "離れる",
    "reading": "はなれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "雨",
    "reading": "あめ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "零す",
    "reading": "こぼす",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "零れる",
    "reading": "こぼれる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "電話する",
    "reading": "電話する",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "震える",
    "reading": "ふるえる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "静まる",
    "reading": "しずまる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "響く",
    "reading": "ひびく",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "響け",
    "reading": "ひびけ",
    "accentNucleus": null,
    "accentKind": null,
    "moraCount": null,
    "variants": [],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "頂く",
    "reading": "いただく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 4,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "頂戴",
    "reading": "ちょうだい",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "預かる",
    "reading": "あずかる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "預ける",
    "reading": "あずける",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "頑張る",
    "reading": "がんばる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "頼む",
    "reading": "たのむ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "頼る",
    "reading": "たよる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "願う",
    "reading": "ねがう",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飛ばす",
    "reading": "とばす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飛び出す",
    "reading": "とびだす",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飛び込む",
    "reading": "とびこむ",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飛ぶ",
    "reading": "とぶ",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "食う",
    "reading": "くう",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "食べる",
    "reading": "たべる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飲む",
    "reading": "のむ",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飼う",
    "reading": "かう",
    "accentNucleus": 1,
    "accentKind": "atamadaka",
    "moraCount": 2,
    "variants": [
      1
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飽きる",
    "reading": "あきる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "飾る",
    "reading": "かざる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "香り",
    "reading": "かおり",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "騒ぐ",
    "reading": "さわぐ",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "騙す",
    "reading": "だます",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "驚かす",
    "reading": "おどろかす",
    "accentNucleus": 4,
    "accentKind": "nakadaka",
    "moraCount": 5,
    "variants": [
      4
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "驚く",
    "reading": "おどろく",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "高める",
    "reading": "たかめる",
    "accentNucleus": 3,
    "accentKind": "nakadaka",
    "moraCount": 4,
    "variants": [
      3
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "鳴く",
    "reading": "なく",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "鳴らす",
    "reading": "ならす",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 3,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "鳴る",
    "reading": "なる",
    "accentNucleus": 0,
    "accentKind": "heiban",
    "moraCount": 2,
    "variants": [
      0
    ],
    "sources": [
      "vocabulary"
    ]
  },
  {
    "word": "麦わら帽子",
    "reading": "むぎわらぼうし",
    "accentNucleus": 5,
    "accentKind": "nakadaka",
    "moraCount": 7,
    "variants": [
      5
    ],
    "sources": [
      "karaoke"
    ]
  },
  {
    "word": "黙る",
    "reading": "だまる",
    "accentNucleus": 2,
    "accentKind": "nakadaka",
    "moraCount": 3,
    "variants": [
      2
    ],
    "sources": [
      "vocabulary"
    ]
  }
];
