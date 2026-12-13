import type {GrammarItem} from "../../types";
export const grammars: GrammarItem[] = [
  {
    "id": "reason-1",
    "islandId": "reason-island",
    "pattern": "〜から",
    "jlptLevel": "N5",
    "connection": "普通形＋から",
    "nuanceTags": [
      "主觀理由"
    ],
    "explanationZh": "直接陳述理由，主觀性較強，可接意志或請求。",
    "comparisonNote": "主觀理由；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "雨が降っているから、出かけません。",
        "chinese": "因為下雨，所以不出門。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": [
      "particle-1"
    ]
  },
  {
    "id": "reason-2",
    "islandId": "reason-island",
    "pattern": "〜ので",
    "jlptLevel": "N5",
    "connection": "普通形＋ので（な形／名詞＋なので）",
    "nuanceTags": [
      "委婉理由"
    ],
    "explanationZh": "較委婉地說明原因，常用於請求與解釋。",
    "comparisonNote": "委婉理由；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "電車が遅れたので、遅刻しました。",
        "chinese": "因為電車晚點，所以遲到了。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "reason-3",
    "islandId": "reason-island",
    "pattern": "〜ために",
    "jlptLevel": "N4",
    "connection": "普通形／名詞＋のために",
    "nuanceTags": [
      "客觀因由"
    ],
    "explanationZh": "表示原因或目的；書面感較強，需依上下文判讀。",
    "comparisonNote": "客觀因由；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "大雪のために、電車が止まった。",
        "chinese": "因為大雪，電車停駛了。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "reason-4",
    "islandId": "reason-island",
    "pattern": "〜ことから",
    "jlptLevel": "N3",
    "connection": "普通形＋ことから",
    "nuanceTags": [
      "事實推論"
    ],
    "explanationZh": "根據可觀察事實推導原因、命名或判斷。",
    "comparisonNote": "事實推論；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "形が星に似ていることから、この名が付いた。",
        "chinese": "因為形狀像星星，所以取了這個名字。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "reason-5",
    "islandId": "reason-island",
    "pattern": "〜ばかりに",
    "jlptLevel": "N2",
    "connection": "普通形＋ばかりに",
    "nuanceTags": [
      "負面後果"
    ],
    "explanationZh": "只因某原因導致不理想結果，帶後悔或遺憾。",
    "comparisonNote": "負面後果；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "一言多く言ったばかりに、誤解された。",
        "chinese": "只因多說了一句，就被誤會了。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "reason-6",
    "islandId": "reason-island",
    "pattern": "〜ゆえに",
    "jlptLevel": "N1",
    "connection": "名詞＋ゆえに／普通形＋がゆえに",
    "nuanceTags": [
      "硬派書面"
    ],
    "explanationZh": "正式書面語，表原因；常見「〜がゆえに」。",
    "comparisonNote": "硬派書面；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "若さゆえに、失敗を恐れなかった。",
        "chinese": "正因年輕，所以不害怕失敗。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": [
      "reason-1"
    ]
  },
  {
    "id": "reason-extra1",
    "islandId": "reason-island",
    "pattern": "〜とあって",
    "jlptLevel": "N2",
    "connection": "名詞／普通形＋とあって",
    "nuanceTags": [
      "特殊情況因果"
    ],
    "explanationZh": "因特殊情況而造成理所當然的結果，多見書面。",
    "comparisonNote": "特殊情況因果；由語境判斷表達重點。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "連休初日とあって、駅は大勢の人で賑わっていた。",
        "chinese": "正逢連假第一天，車站擠滿了人。",
        "context": "真實自然語境"
      }
    ],
    "relatedIds": [
      "reason-5"
    ]
  },
  {
    "id": "reason-supplement-1",
    "islandId": "reason-island",
    "pattern": "〜を受けて",
    "jlptLevel": "N2",
    "connection": "名詞＋を受けて",
    "nuanceTags": [
      "反應因果"
    ],
    "explanationZh": "表示受到事件、意見或決定影響後，採取後續行動。",
    "comparisonNote": "前項是引發後續回應的契機，較強調因應行動。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "事故を受けて、会社は安全対策を見直した。",
        "chinese": "公司因應這起事故重新檢討安全措施。",
        "context": "中高級閱讀、新聞或正式溝通"
      }
    ],
    "relatedIds": [
      "reason-4"
    ]
  },
{
  "islandId": "reason-island",
  "jlptLevel": "N1",
  "id": "reason-pdf-n1-1",
  "pattern": "〜あっての",
  "connection": "名詞1＋あっての＋名詞2／名詞2は名詞1あってのことだ",
  "nuanceTags": [
    "成立基礎",
    "不可或缺",
    "正式書面"
  ],
  "explanationZh": "表示後項的成立以「名詞1」為不可或缺的前提，可譯為「有了……才有……」。常用來指出支撐某成果、關係或生活的根本條件。",
  "comparisonNote": "比「〜のおかげで」更強調前項是後項成立的必要基礎；「おかげ」則常指帶來好處的原因。",
  "restrictions": "前後通常接名詞；名詞2＋は＋名詞1＋あってのことだ也很常見。",
  "examples": [
    {
      "japanese": "地域の人々の協力あっての成功です。",
      "chinese": "這是有了當地居民的合作才得以實現的成功。",
      "context": "正式致詞或回顧成果時，指出成果所依賴的基礎。"
    }
  ],
  "relatedIds": [
    "reason-4"
  ]
},
{
  "id": "reason-ocr-1",
  "islandId": "reason-island",
  "pattern": "〜んがために",
  "jlptLevel": "N1",
  "connection": "動詞ない形去ない＋んがために（する→せんがために）",
  "nuanceTags": [
    "正式目的",
    "強烈意志",
    "書面語"
  ],
  "explanationZh": "表示為了達成某個目的而採取行動，語氣非常正式且帶有強烈意圖。",
  "comparisonNote": "「ために」是一般目的表達；「んがために」更文語，常凸顯為目的投入努力。",
  "restrictions": "多用於書面語；する變為せんがために。",
  "examples": [
    {
      "japanese": "研究者は原因を突き止めんがために、記録を何年も調べ続けた。",
      "chinese": "研究者為了查明原因，持續調查紀錄多年。",
      "context": "正式敘述為達成目標而長期努力。"
    }
  ],
  "relatedIds": [
    "reason-4"
  ]
},
{
  "id": "reason-ocr-2",
  "islandId": "reason-island",
  "pattern": "〜がゆえに",
  "jlptLevel": "N1",
  "connection": "名詞＋がゆえに／普通形＋がゆえに",
  "nuanceTags": [
    "書面因果",
    "原因明示",
    "正式論述"
  ],
  "explanationZh": "表示因為前項的原因或性質，導致後項結果，帶有書面語氣。",
  "comparisonNote": "「から」可用於一般口語理由；「がゆえに」更凝練莊重，常用於評論原因造成的影響。",
  "restrictions": "常接名詞或普通形；名詞可用「名詞のゆえに」。",
  "examples": [
    {
      "japanese": "情報が不足していたがゆえに、判断に時間がかかった。",
      "chinese": "正因為資訊不足，判斷才花了不少時間。",
      "context": "正式說明造成延誤的原因。"
    }
  ],
  "relatedIds": [
    "reason-4"
  ]
},
{
  "id": "reason-ocr-3",
  "islandId": "reason-island",
  "pattern": "〜こととて",
  "jlptLevel": "N1",
  "connection": "名詞＋のこととて／普通形＋こととて",
  "nuanceTags": [
    "正式辯解",
    "情有可原",
    "文語語氣"
  ],
  "explanationZh": "表示因為某種情況或身分如此，請對方體諒後項。",
  "comparisonNote": "「ので」單純說明原因；「こととて」常帶請求諒解的語氣，較正式或文雅。",
  "restrictions": "常見於「不慣れなこととて」「初めてのこととて」等致歉說明。",
  "examples": [
    {
      "japanese": "初めての担当のこととて、不行き届きの点はご容赦ください。",
      "chinese": "因為是第一次負責，若有照顧不周之處，還請見諒。",
      "context": "正式說明經驗不足並請求體諒。"
    }
  ],
  "relatedIds": [
    "reason-4"
  ]
}
];
export default {grammars};
