import type {GrammarItem} from "../../types";
export const grammars: GrammarItem[] = [
  {
    "id": "kana-1",
    "islandId": "kana-island",
    "pattern": "あ行・か行",
    "jlptLevel": "pre-jlpt",
    "connection": "平假名基本字母",
    "nuanceTags": [
      "五十音入門"
    ],
    "explanationZh": "平假名是日語基本音節文字；清音按五十音表記憶。",
    "comparisonNote": "五十音入門；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "あいうえお。",
        "chinese": "平假名あ行的五個基本假名。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "kana-2",
    "islandId": "kana-island",
    "pattern": "濁音・半濁音",
    "jlptLevel": "N5",
    "connection": "清音加濁點／半濁點",
    "nuanceTags": [
      "發音與拼寫"
    ],
    "explanationZh": "が行等由濁點表示濁音；ぱ行使用半濁點。",
    "comparisonNote": "發音與拼寫；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "かばんを買いました。",
        "chinese": "買了包包。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "kana-3",
    "islandId": "kana-island",
    "pattern": "拗音",
    "jlptLevel": "N5",
    "connection": "い段假名＋ゃゅょ",
    "nuanceTags": [
      "合拗音"
    ],
    "explanationZh": "小字ゃゅょ與前字合讀為一拍。",
    "comparisonNote": "合拗音；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "きょうは休みです。",
        "chinese": "今天休息。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "kana-4",
    "islandId": "kana-island",
    "pattern": "長音",
    "jlptLevel": "N5",
    "connection": "母音延長",
    "nuanceTags": [
      "拍與長度"
    ],
    "explanationZh": "長音長度可區分詞義；片假名通常用ー。",
    "comparisonNote": "拍與長度；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "コーヒーを飲みます。",
        "chinese": "喝咖啡。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "kana-5",
    "islandId": "kana-island",
    "pattern": "促音",
    "jlptLevel": "N4",
    "connection": "小っ＋子音",
    "nuanceTags": [
      "促音辨讀"
    ],
    "explanationZh": "促音以一拍停頓表示，常見於か行等前。",
    "comparisonNote": "促音辨讀；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "切手を三枚買った。",
        "chinese": "買了三張郵票。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "kana-6",
    "islandId": "kana-island",
    "pattern": "片假名外來語",
    "jlptLevel": "N3",
    "connection": "片假名書寫外來語",
    "nuanceTags": [
      "文字系統"
    ],
    "explanationZh": "片假名亦用於擬聲詞、強調及外來專名。",
    "comparisonNote": "文字系統；依接續與上下文判斷語氣差異。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "ホテルのロビーで待ちます。",
        "chinese": "在飯店大廳等候。",
        "context": "日常或書面語境"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "kana-8",
    "islandId": "kana-island",
    "pattern": "送り仮名",
    "jlptLevel": "N2",
    "connection": "漢字語幹＋送り仮名",
    "nuanceTags": [
      "書寫規範"
    ],
    "explanationZh": "漢字後接平假名以標示活用或讀音部分；送り仮名需依詞彙規範書寫。",
    "comparisonNote": "送り仮名標示活用語尾，與漢字讀音提示用的振り仮名功能不同。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "「食べる」は「食」に「べる」を続けて書く。",
        "chinese": "難讀的詞語會標上振り仮名。",
        "context": "書寫規範"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "kana-extra1",
    "islandId": "kana-island",
    "pattern": "振り仮名",
    "jlptLevel": "N1",
    "connection": "漢字＋振り仮名",
    "nuanceTags": [
      "讀音輔助"
    ],
    "explanationZh": "振り仮名は漢字の読みを示す小さな仮名で、新聞や学習資料にも用いられる。",
    "comparisonNote": "讀音輔助；由語境判斷表達重點。",
    "restrictions": "",
    "examples": [
      {
        "japanese": "難読語には振り仮名が付されている。",
        "chinese": "「食べる」在漢字「食」後接上「べる」作為送り仮名。",
        "context": "真實自然語境"
      }
    ],
    "relatedIds": []
  }
];
export default {grammars};
