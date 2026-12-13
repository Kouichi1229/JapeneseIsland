import type {GrammarItem} from "../../types";
export const grammars: GrammarItem[] = [
  {
    "id": "particle-1",
    "islandId": "particle-island",
    "pattern": "は",
    "jlptLevel": "N5",
    "connection": "名詞＋は",
    "nuanceTags": [
      "主題提示"
    ],
    "explanationZh": "提示主題或形成對比；不等同主語標記。",
    "comparisonNote": "主題提示；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私は学生です。",
        "chinese": "我是學生。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": [
      "kana-1"
    ]
  },
  {
    "id": "particle-2",
    "islandId": "particle-island",
    "pattern": "が",
    "jlptLevel": "N5",
    "connection": "名詞＋が",
    "nuanceTags": [
      "焦點主語"
    ],
    "explanationZh": "標記主語、新訊息及能力、好惡對象等。",
    "comparisonNote": "焦點主語；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "雨が降っています。",
        "chinese": "正在下雨。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "particle-3",
    "islandId": "particle-island",
    "pattern": "に／で",
    "jlptLevel": "N5",
    "connection": "場所＋に／で",
    "nuanceTags": [
      "場所格"
    ],
    "explanationZh": "に標記存在位置、到達點；で標記動作場所或手段。",
    "comparisonNote": "場所格；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "図書館で勉強します。",
        "chinese": "在圖書館讀書。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": [
      "kana-1"
    ]
  },
  {
    "id": "particle-4",
    "islandId": "particle-island",
    "pattern": "〜だけ／〜ほど",
    "jlptLevel": "N3",
    "connection": "名詞／普通形＋だけ／ほど",
    "nuanceTags": [
      "限定與程度"
    ],
    "explanationZh": "だけ限定範圍；ほど表示程度或比較基準。",
    "comparisonNote": "限定與程度；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "読めば読むほど面白い。",
        "chinese": "越讀越有趣。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "particle-5",
    "islandId": "particle-island",
    "pattern": "〜をよそに",
    "jlptLevel": "N1",
    "connection": "名詞＋をよそに",
    "nuanceTags": [
      "無視外界"
    ],
    "explanationZh": "表示不顧周遭情況或期待，常帶批判語氣。",
    "comparisonNote": "無視外界；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "周囲の心配をよそに、彼は挑戦を続けた。",
        "chinese": "不顧周遭的擔心，他仍持續挑戰。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "particle-6",
    "islandId": "particle-island",
    "pattern": "〜をもって／〜に即して",
    "jlptLevel": "N1",
    "connection": "名詞＋をもって／に即して",
    "nuanceTags": [
      "正式書面"
    ],
    "explanationZh": "をもって表手段、界限或正式宣告；に即して表依據、符合準則。",
    "comparisonNote": "正式書面；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "規則に即して審査する。",
        "chinese": "依照規則進行審查。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": [
      "particle-1"
    ]
  },
  {
    "id": "particle-extra1",
    "islandId": "particle-island",
    "pattern": "〜にとって",
    "jlptLevel": "N4",
    "connection": "名詞＋にとって",
    "nuanceTags": [
      "立場觀點"
    ],
    "explanationZh": "表示站在某人的立場評價。",
    "comparisonNote": "立場觀點；由語境判斷表達重點。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私にとって、家族が一番大切です。",
        "chinese": "對我而言，家人最重要。",
        "context": "真實自然語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "particle-extra2",
    "islandId": "particle-island",
    "pattern": "〜に関して",
    "jlptLevel": "N2",
    "connection": "名詞＋に関して",
    "nuanceTags": [
      "正式主題"
    ],
    "explanationZh": "正式地指出關聯主題，常用於書面及說明。",
    "comparisonNote": "正式主題；由語境判斷表達重點。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "環境問題に関して、専門家の意見を聞いた。",
        "chinese": "聽取了專家對環境問題的意見。",
        "context": "真實自然語境"
      }
    ],
    "relatedIds": [
      "reason-6"
    ]
  },
{
  "id": "particle-ocr-1",
  "islandId": "particle-island",
  "pattern": "〜にあって（は）",
  "jlptLevel": "N1",
  "connection": "名詞＋にあって（は）",
  "nuanceTags": [
    "特殊情境",
    "正式書面",
    "立場限定"
  ],
  "explanationZh": "表示在某種特殊環境或特定立場下，某種情況成立。",
  "comparisonNote": "「において」主要標示場所或領域；「にあって」更突出該環境帶來的特殊處境。",
  "restrictions": "常接時代、状況、立場等抽象名詞。",
  "examples": [
    {
      "japanese": "変化の激しい時代にあっても、基礎を学ぶ姿勢は大切だ。",
      "chinese": "即使在變化快速的時代，學習基礎的態度仍很重要。",
      "context": "評論時強調特殊時代背景不影響原則。"
    }
  ],
  "relatedIds": [
    "particle-6"
  ]
},
{
  "id": "particle-ocr-2",
  "islandId": "particle-island",
  "pattern": "〜に沿って",
  "jlptLevel": "N2",
  "connection": "名詞＋に沿って",
  "nuanceTags": [
    "依循方針",
    "沿線展開",
    "正式敘述"
  ],
  "explanationZh": "表示按照既定方針、計畫或沿著某條線路進行。",
  "comparisonNote": "「に基づいて」強調根據資料或根據；「に沿って」強調不偏離既定方向。",
  "restrictions": "常接方針、計画、案內、線路等名詞。",
  "examples": [
    {
      "japanese": "参加者の希望に沿って、研修の日程を組み直した。",
      "chinese": "依照參加者的希望，重新安排了研習日程。",
      "context": "說明安排如何遵循需求或計畫。"
    }
  ],
  "relatedIds": [
    "particle-6"
  ]
},
{
  "id": "particle-ocr-3",
  "islandId": "particle-island",
  "pattern": "〜を交えて",
  "jlptLevel": "N2",
  "connection": "名詞＋を交えて",
  "nuanceTags": [
    "共同參與",
    "互動交流",
    "複數立場"
  ],
  "explanationZh": "表示把某人或某類意見也納入其中，一起進行活動或討論。",
  "comparisonNote": "「とともに」偏向共同做事；「を交えて」特別凸顯參與者或意見混合其中。",
  "restrictions": "常接専門家、冗談、意見等名詞。",
  "examples": [
    {
      "japanese": "専門家を交えて、地域の防災計画を話し合った。",
      "chinese": "邀請專家一起討論了地區防災計畫。",
      "context": "描述會議中納入不同專業觀點。"
    }
  ],
  "relatedIds": [
    "particle-6"
  ]
},
{
  "id": "particle-ocr-4",
  "islandId": "particle-island",
  "pattern": "〜に則って",
  "jlptLevel": "N1",
  "connection": "名詞＋に則って",
  "nuanceTags": [
    "遵守規範",
    "依規執行",
    "正式書面"
  ],
  "explanationZh": "表示依照法規、規則或既定程序辦理。",
  "comparisonNote": "「に即して」重視符合實際狀況或準則內容；「に則って」強調依循明確規範執行。",
  "restrictions": "常接法律、規則、方針、手続き等名詞。",
  "examples": [
    {
      "japanese": "審査は公開された基準に則って、公平に行われる。",
      "chinese": "審查會依照公開標準公平進行。",
      "context": "正式說明審查程序依循既定規則。"
    }
  ],
  "relatedIds": [
    "particle-6"
  ]
}
];
export default {grammars};
