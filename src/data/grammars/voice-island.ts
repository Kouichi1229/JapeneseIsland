import type {GrammarItem} from "../../types";
export const grammars: GrammarItem[] = [
  {
    "id": "voice-1",
    "islandId": "voice-island",
    "pattern": "あげる／くれる",
    "jlptLevel": "N5",
    "connection": "人に物をあげる／人が私にくれる",
    "nuanceTags": [
      "給予視角"
    ],
    "explanationZh": "あげる以給予者為視角；くれる表示給予者將恩惠給我方。",
    "comparisonNote": "給予視角；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "妹が私に花をくれた。",
        "chinese": "妹妹送了我一朵花。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": [
      "particle-1"
    ]
  },
  {
    "id": "voice-2",
    "islandId": "voice-island",
    "pattern": "もらう",
    "jlptLevel": "N5",
    "connection": "人に／から物をもらう",
    "nuanceTags": [
      "接受視角"
    ],
    "explanationZh": "以接受者為主語，常與に／から標示來源。",
    "comparisonNote": "接受視角；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "友達に本をもらいました。",
        "chinese": "從朋友那裡收到了書。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "voice-3",
    "islandId": "voice-island",
    "pattern": "使役形",
    "jlptLevel": "N4",
    "connection": "五段：う段→あ段＋せる；一段：る→させる",
    "nuanceTags": [
      "使令"
    ],
    "explanationZh": "使役表示讓／使某人做；自動詞常用に，及物常用を標示對象。",
    "comparisonNote": "使令；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "先生は学生に本を読ませた。",
        "chinese": "老師讓學生讀書。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "voice-4",
    "islandId": "voice-island",
    "pattern": "受身形",
    "jlptLevel": "N4",
    "connection": "五段：う段→あ段＋れる；一段：る→られる",
    "nuanceTags": [
      "受動與受害"
    ],
    "explanationZh": "受身以承受動作者為主語；間接受身可表困擾。",
    "comparisonNote": "受動與受害；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "弟にケーキを食べられた。",
        "chinese": "蛋糕被弟弟吃掉了（說話者因此感到困擾）。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "voice-5",
    "islandId": "voice-island",
    "pattern": "使役受身",
    "jlptLevel": "N3",
    "connection": "使役形＋られる／される",
    "nuanceTags": [
      "被迫"
    ],
    "explanationZh": "表示被迫做某事；五段可縮約為〜される。",
    "comparisonNote": "被迫；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎日、長時間働かされた。",
        "chinese": "每天都被迫長時間工作。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "voice-6",
    "islandId": "voice-island",
    "pattern": "いただく／くださる",
    "jlptLevel": "N2",
    "connection": "お／ご〜いただく；〜てくださる",
    "nuanceTags": [
      "敬語授受"
    ],
    "explanationZh": "いただく是謙讓接受恩惠；くださる尊敬對方給予。",
    "comparisonNote": "敬語授受；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "ご説明いただき、ありがとうございました。",
        "chinese": "感謝您為我們說明。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": [
      "voice-1"
    ]
  },
  {
    "id": "voice-extra1",
    "islandId": "voice-island",
    "pattern": "〜てやまない",
    "jlptLevel": "N1",
    "connection": "動詞て形＋やまない",
    "nuanceTags": [
      "持續情感"
    ],
    "explanationZh": "表示情感或願望持續不變，常搭配願う、愛する。",
    "comparisonNote": "持續情感；由語境判斷表達重點。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "皆様のご活躍を願ってやみません。",
        "chinese": "衷心祝願各位大展宏圖。",
        "context": "真實自然語境"
      }
    ],
    "relatedIds": [
      "voice-1"
    ]
  },
  {
    "id": "voice-supplement-1",
    "islandId": "voice-island",
    "pattern": "〜を余儀なくされる",
    "jlptLevel": "N1",
    "connection": "名詞＋を余儀なくされる",
    "nuanceTags": [
      "被迫；正式書面"
    ],
    "explanationZh": "表示因外在情況而被迫接受某種行動或結果，正式書面語。",
    "comparisonNote": "主語通常是承受外在壓力的一方，後接不得不採取的行動。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "大雨で住民は避難を余儀なくされた。",
        "chinese": "居民因大雨而被迫避難。",
        "context": "中高級閱讀、新聞或正式溝通"
      }
    ],
    "relatedIds": [
      "voice-5"
    ]
  },
{
  "islandId": "voice-island",
  "jlptLevel": "N1",
  "id": "voice-pdf-n1-1",
  "pattern": "〜ずにはおかない",
  "connection": "動詞ない形去ない＋ずにはおかない（する→せずにはおかない）",
  "nuanceTags": [
    "必然引發",
    "強烈影響",
    "書面表達"
  ],
  "explanationZh": "表示某事必然引起某種反應，或說話者必定會採取某行動；主語常是事物或強烈意志。",
  "comparisonNote": "「ずにはいられない」著重自己忍不住去做；「ずにはおかない」著重必然造成結果或絕不罷休的決心。",
  "restrictions": "する接續為「せずにはおかない」；描述影響時常搭配使役形。",
  "examples": [
    {
      "japanese": "この記録映画は、見る人に環境問題を考えさせずにはおかない。",
      "chinese": "這部紀錄片必然會讓觀眾思考環境問題。",
      "context": "正式評論強調作品帶來的強烈影響。"
    }
  ],
  "relatedIds": [
    "voice-5"
  ]
},
{
  "id": "voice-ocr-1",
  "islandId": "voice-island",
  "pattern": "〜ずにはすまない",
  "jlptLevel": "N1",
  "connection": "動詞ない形去ない＋ずにはすまない（する→せずにはすまない）",
  "nuanceTags": [
    "責任義務",
    "不可避免行動",
    "正式表達"
  ],
  "explanationZh": "表示基於責任、常識或情勢，若不採取某行動便無法交代。",
  "comparisonNote": "「ずにはいられない」是情緒上忍不住；「ずにはすまない」是責任或情理上不能不做。",
  "restrictions": "常接謝る、説明する、対応する等必要行動；する→せず。",
  "examples": [
    {
      "japanese": "誤った情報を掲載した以上、読者に訂正を知らせずにはすまない。",
      "chinese": "既然刊出了錯誤資訊，就必須通知讀者更正。",
      "context": "基於出版責任而必須採取補救措施。"
    }
  ],
  "relatedIds": [
    "voice-5"
  ]
},
{
  "id": "voice-ocr-2",
  "islandId": "voice-island",
  "pattern": "〜てやまない",
  "jlptLevel": "N1",
  "connection": "動詞て形＋やまない",
  "nuanceTags": [
    "持續心願",
    "強烈情感",
    "正式語感"
  ],
  "explanationZh": "表示某種心願或情感一直持續，常用於祝願、期待或敬愛。",
  "comparisonNote": "「てならない」多表個人情緒自然湧現；「てやまない」常指長期不變的願望或敬意。",
  "restrictions": "常見搭配為願う、期待する、愛する等。",
  "examples": [
    {
      "japanese": "被災地の一日も早い復興を願ってやまない。",
      "chinese": "衷心盼望災區早日重建。",
      "context": "正式表達持續不變的祝願。"
    }
  ],
  "relatedIds": [
    "voice-5"
  ]
},
{
  "id": "voice-ocr-3",
  "islandId": "voice-island",
  "pattern": "〜を禁じ得ない",
  "jlptLevel": "N1",
  "connection": "名詞＋を禁じ得ない",
  "nuanceTags": [
    "情緒難抑",
    "正式評論",
    "書面語"
  ],
  "explanationZh": "表示某種情緒難以抑制，常用於感動、同情、憤怒等感受。",
  "comparisonNote": "「ずにはいられない」描述忍不住做某事；「を禁じ得ない」描述情緒本身無法抑制。",
  "restrictions": "通常接名詞化的情緒，如驚き、同情、疑問、怒り。",
  "examples": [
    {
      "japanese": "長年の努力が実を結んだ知らせに、喜びを禁じ得なかった。",
      "chinese": "多年努力終於開花結果的消息，讓人不禁感到喜悅。",
      "context": "正式評論中表達強烈情緒反應。"
    }
  ],
  "relatedIds": [
    "voice-5"
  ]
}
];
export default {grammars};
