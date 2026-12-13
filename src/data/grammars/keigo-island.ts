import type {GrammarItem} from "../../types";
export const grammars: GrammarItem[] = [
  {
    "id": "keigo-1",
    "islandId": "keigo-island",
    "pattern": "尊敬語：お／ご〜になる",
    "jlptLevel": "N5",
    "connection": "お＋和語ます形去ます＋になる；ご＋漢語＋になる",
    "nuanceTags": [
      "尊敬抬高"
    ],
    "explanationZh": "抬高對方或話題人物的動作；部分動詞有特殊尊敬語。",
    "comparisonNote": "尊敬抬高：抬高對方或話題人物的動作；部分動詞有特殊尊敬語。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "先生はもうお帰りになりました。",
        "chinese": "老師已經回去了。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": [
      "voice-6"
    ]
  },
  {
    "id": "keigo-2",
    "islandId": "keigo-island",
    "pattern": "謙讓語：お／ご〜する",
    "jlptLevel": "N3",
    "connection": "お＋和語ます形去ます＋する；ご＋漢語＋する",
    "nuanceTags": [
      "謙讓己方"
    ],
    "explanationZh": "降低己方動作以表敬意，動作對象常以に標記。",
    "comparisonNote": "謙讓己方：降低己方動作以表敬意，動作對象常以に標記。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私が会場をご案内します。",
        "chinese": "由我帶您參觀會場。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "keigo-3",
    "islandId": "keigo-island",
    "pattern": "丁重語：参る／申す",
    "jlptLevel": "N3",
    "connection": "自謙動詞＋ます",
    "nuanceTags": [
      "謙遜陳述"
    ],
    "explanationZh": "以謙遜語彙向聽者禮貌陳述己方行動，不一定有動作對象。",
    "comparisonNote": "謙遜陳述：以謙遜語彙向聽者禮貌陳述己方行動，不一定有動作對象。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "明日、東京へ参ります。",
        "chinese": "我明天前往東京。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "keigo-4",
    "islandId": "keigo-island",
    "pattern": "〜ていただく",
    "jlptLevel": "N3",
    "connection": "人に＋動詞て形＋いただく",
    "nuanceTags": [
      "受惠謙讓"
    ],
    "explanationZh": "謙遜表達自己承蒙他人為己做某事。",
    "comparisonNote": "受惠謙讓：謙遜表達自己承蒙他人為己做某事。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "先生に推薦状を書いていただきました。",
        "chinese": "承蒙老師為我寫了推薦信。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "keigo-5",
    "islandId": "keigo-island",
    "pattern": "〜てくださる",
    "jlptLevel": "N3",
    "connection": "人が＋動詞て形＋くださる",
    "nuanceTags": [
      "尊敬受惠"
    ],
    "explanationZh": "尊敬表達他人為我方做某事。",
    "comparisonNote": "尊敬受惠：尊敬表達他人為我方做某事。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "担当者が詳しく説明してくださいました。",
        "chinese": "負責人為我們詳細說明。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "keigo-6",
    "islandId": "keigo-island",
    "pattern": "〜に至る",
    "jlptLevel": "N1",
    "connection": "名詞／動詞辞書形＋に至る",
    "nuanceTags": [
      "書面結果"
    ],
    "explanationZh": "表示經過發展終至某結果或範圍，常見於新聞書面語。",
    "comparisonNote": "書面結果：表示經過發展終至某結果或範圍，常見於新聞書面語。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "協議を重ね、合意に至った。",
        "chinese": "反覆協商後達成共識。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "keigo-7",
    "islandId": "keigo-island",
    "pattern": "〜を踏まえて",
    "jlptLevel": "N1",
    "connection": "名詞＋を踏まえて",
    "nuanceTags": [
      "正式依據"
    ],
    "explanationZh": "表示以事實、意見或經驗為基礎審慎考量。",
    "comparisonNote": "正式依據：表示以事實、意見或經驗為基礎審慎考量。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "調査結果を踏まえて、方針を見直す。",
        "chinese": "根據調查結果重新檢討方針。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "keigo-8",
    "islandId": "keigo-island",
    "pattern": "〜をもって",
    "jlptLevel": "N1",
    "connection": "名詞＋をもって",
    "nuanceTags": [
      "正式書面",
      "手段／界限"
    ],
    "explanationZh": "正式表達手段、界限或公告日期；實際用法依搭配判讀。",
    "comparisonNote": "正式書面語，可表手段、期限或宣告；勿與依據準則的「に即して」混淆。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "本日をもって、受付を終了いたします。",
        "chinese": "自今日起停止受理。",
        "context": "正式公告"
      }
    ],
    "relatedIds": [
      "keigo-1"
    ]
  },
  {
    "id": "keigo-supplement-1",
    "islandId": "keigo-island",
    "pattern": "〜ていただけますと幸いです",
    "jlptLevel": "N2",
    "connection": "動詞て形＋いただけますと幸いです",
    "nuanceTags": [
      "商務書信；謙讓請求"
    ],
    "explanationZh": "在商務書信中委婉提出請求，表示若蒙對方協助將不勝感激。",
    "comparisonNote": "適合正式郵件請求；避免對親近對象使用過度拘謹表達。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "資料をご確認いただけますと幸いです。",
        "chinese": "若您能確認資料，我將不勝感激。",
        "context": "中高級閱讀、新聞或正式溝通"
      }
    ],
    "relatedIds": [
      "keigo-4"
    ]
  },
{
  "islandId": "keigo-island",
  "jlptLevel": "N1",
  "id": "keigo-pdf-n1-1",
  "pattern": "〜かたがた",
  "connection": "名詞＋かたがた（常見：お礼・ご挨拶・ご報告）",
  "nuanceTags": [
    "正式寒暄",
    "兼帶目的",
    "謙遜語境"
  ],
  "explanationZh": "表示以某個正式目的為主，並藉此機會兼做另一件事，常用於拜訪或書信寒暄。",
  "comparisonNote": "比「〜ついでに」正式得多，常與道謝、問候、報告等名詞搭配；不適合一般隨意的小事。",
  "restrictions": "多接帶有禮貌前綴的固定名詞；常見句型為「お礼かたがたご挨拶に伺う」。",
  "examples": [
    {
      "japanese": "先日のご支援のお礼かたがた、改めてご挨拶に伺いました。",
      "chinese": "我特地前來，藉此再次向您致意並感謝您日前的支持。",
      "context": "正式拜訪時，以道謝為主並兼作問候。"
    }
  ],
  "relatedIds": [
    "keigo-5"
  ]
},
{
  "id": "keigo-ocr-1",
  "islandId": "keigo-island",
  "pattern": "〜と存じます",
  "jlptLevel": "N2",
  "connection": "普通形＋と存じます／名詞＋と存じます",
  "nuanceTags": [
    "謙遜判斷",
    "商務書信",
    "正式溝通"
  ],
  "explanationZh": "以謙遜語氣表達自己的想法、判斷或預期，相當於「我想……」。",
  "comparisonNote": "「と思います」是一般禮貌；「と存じます」將「思う」謙讓化，適用正式商務往來。",
  "restrictions": "只用於說話者自己的想法，不用來抬高對方的思考。",
  "examples": [
    {
      "japanese": "ご提案の内容は、次回の会議で検討できると存じます。",
      "chinese": "我想貴方的提案內容可以在下次會議中討論。",
      "context": "商務回覆中謙遜陳述自己的判斷。"
    }
  ],
  "relatedIds": [
    "keigo-5"
  ]
}
];
export default {grammars};
