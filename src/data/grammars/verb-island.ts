import type {GrammarItem} from "../../types";
export const grammars: GrammarItem[] = [
  {
    "id": "verb-1",
    "islandId": "verb-island",
    "pattern": "五段動詞",
    "jlptLevel": "N5",
    "connection": "う段結尾的動詞（例：書く）",
    "nuanceTags": [
      "活用基礎"
    ],
    "explanationZh": "ます形將う段改為い段再加ます；需注意「行く」て形為行って。",
    "comparisonNote": "活用基礎：ます形將う段改為い段再加ます；需注意「行く」て形為行って。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎朝、日記を書きます。",
        "chinese": "每天早上寫日記。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": [
      "particle-1"
    ]
  },
  {
    "id": "verb-2",
    "islandId": "verb-island",
    "pattern": "一段動詞",
    "jlptLevel": "N5",
    "connection": "る前為い段或え段的動詞（例外需個別記憶）",
    "nuanceTags": [
      "規則活用"
    ],
    "explanationZh": "去掉詞尾る即可接ます、ない等；存在少數五段例外。",
    "comparisonNote": "規則活用：去掉詞尾る即可接ます、ない等；存在少數五段例外。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "寝る前に、歯を磨きます。",
        "chinese": "睡前刷牙。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "verb-3",
    "islandId": "verb-island",
    "pattern": "する／来る",
    "jlptLevel": "N5",
    "connection": "する、来る",
    "nuanceTags": [
      "不規則變化"
    ],
    "explanationZh": "兩者是不規則動詞；する可與名詞組合，來る讀くる。",
    "comparisonNote": "不規則變化：兩者是不規則動詞；する可與名詞組合，來る讀くる。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "週末に友達と勉強します。",
        "chinese": "週末和朋友一起學習。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "verb-4",
    "islandId": "verb-island",
    "pattern": "〜て形",
    "jlptLevel": "N4",
    "connection": "五段依詞尾音變化；一段去る＋て；する→して、来る→来て",
    "nuanceTags": [
      "連接與請求"
    ],
    "explanationZh": "表示連接、請求或進行等；五段須依詞尾分組變音。",
    "comparisonNote": "連接與請求：表示連接、請求或進行等；五段須依詞尾分組變音。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "窓を開けて、空気を入れ替えます。",
        "chinese": "打開窗戶換換空氣。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "verb-5",
    "islandId": "verb-island",
    "pattern": "〜ない形",
    "jlptLevel": "N4",
    "connection": "五段：う段→あ段＋ない；一段：る→ない",
    "nuanceTags": [
      "否定"
    ],
    "explanationZh": "表否定；う結尾改わ（買う→買わない）。",
    "comparisonNote": "否定：表否定；う結尾改わ（買う→買わない）。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "今日は車を使わない。",
        "chinese": "今天不用車。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "verb-6",
    "islandId": "verb-island",
    "pattern": "可能形",
    "jlptLevel": "N3",
    "connection": "五段：う段→え段＋る；一段：る→られる；する→できる",
    "nuanceTags": [
      "能力"
    ],
    "explanationZh": "表示能力或可能；可能對象常用が標記。",
    "comparisonNote": "能力：表示能力或可能；可能對象常用が標記。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "漢字が少し読めるようになった。",
        "chinese": "變得能讀一點漢字了。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "verb-7",
    "islandId": "verb-island",
    "pattern": "意向形／命令形",
    "jlptLevel": "N2",
    "connection": "意向：五段う→おう、一段る→よう；命令依活用類",
    "nuanceTags": [
      "意志與語氣"
    ],
    "explanationZh": "意向形表提議或意志；命令形語氣強，日常多用依賴表現替代。",
    "comparisonNote": "意志與語氣：意向形表提議或意志；命令形語氣強，日常多用依賴表現替代。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "困ったときは、相談しよう。",
        "chinese": "遇到困難時來商量吧。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "verb-8",
    "islandId": "verb-island",
    "pattern": "〜ざるを得ない",
    "jlptLevel": "N1",
    "connection": "動詞ない形去ない＋ざるを得ない（する→せざる）",
    "nuanceTags": [
      "正式無奈"
    ],
    "explanationZh": "表示別無選擇、不得不做，正式書面感較強。",
    "comparisonNote": "正式無奈：表示別無選擇、不得不做，正式書面感較強。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "悪天候のため、計画を変更せざるを得なかった。",
        "chinese": "因天候不佳，不得不更改計畫。",
        "context": "日常對話或正式語境"
      }
    ],
    "relatedIds": [
      "verb-1"
    ]
  }
];
export default {grammars};
