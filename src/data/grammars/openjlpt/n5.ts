// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 資料來源：evanclan/OpenJLPT — data/json/grammar/n5.json（CC BY-SA 4.0）
// 中文釋義、接續與語氣標籤為本專案整理之繁體中文教材內容。
import type { GrammarItem } from '../../../types';

export const grammars: GrammarItem[] = [
  {
    "id": "openjlpt-n5-wa",
    "islandId": "openjlpt-grammar",
    "pattern": "〜は",
    "jlptLevel": "N5",
    "connection": "名詞＋は",
    "nuanceTags": [
      "助詞",
      "主題"
    ],
    "meaningZh": "提示句子主題（關於…；至於…）",
    "explanationZh": "「〜は」表示「提示句子主題（關於…；至於…）」。接續：名詞＋は。語氣標籤：助詞・主題。",
    "comparisonNote": "常見語氣與語域：助詞・主題",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私は学生です。",
        "furigana": "{私|わたし}は{学生|がくせい}です。",
        "chinese": "",
        "context": "助詞・主題"
      },
      {
        "japanese": "今日は天気がいいです。",
        "furigana": "{今日|きょう}は{天気|てんき}がいいです。",
        "chinese": "",
        "context": "助詞・主題"
      },
      {
        "japanese": "この本はおもしろいです。",
        "furigana": "この{本|ほん}はおもしろいです。",
        "chinese": "",
        "context": "助詞・主題"
      }
    ],
    "relatedIds": [
      "particle-1"
    ]
  },
  {
    "id": "openjlpt-n5-ga-subject",
    "islandId": "openjlpt-grammar",
    "pattern": "〜が（主語）",
    "jlptLevel": "N5",
    "connection": "名詞＋が",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示主語，提示新資訊或焦點",
    "explanationZh": "「〜が（主語）」表示「標示主語，提示新資訊或焦點」。接續：名詞＋が。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "雨が降っています。",
        "furigana": "{雨|あめ}が{降|ふ}っています。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "だれが窓を開けましたか。",
        "furigana": "だれが{窓|まど}を{開|あ}けましたか。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "私が行きます。",
        "furigana": "{私|わたし}が{行|い}きます。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": [
      "particle-2"
    ]
  },
  {
    "id": "openjlpt-n5-o",
    "islandId": "openjlpt-grammar",
    "pattern": "〜を",
    "jlptLevel": "N5",
    "connection": "名詞＋を",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示他動詞的直接受詞；也可標示移動經過或離開的場所",
    "explanationZh": "「〜を」表示「標示他動詞的直接受詞；也可標示移動經過或離開的場所」。接續：名詞＋を。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎朝パンを食べます。",
        "furigana": "{毎朝|まいあさ}パンを{食|た}べます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "姉は新しいかばんを買いました。",
        "furigana": "{姉|あね}は{新|あたら}しいかばんを{買|か}いました。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "公園を散歩しました。",
        "furigana": "{公園|こうえん}を{散歩|さんぽ}しました。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ni-time",
    "islandId": "openjlpt-grammar",
    "pattern": "〜に（時間）",
    "jlptLevel": "N5",
    "connection": "名詞＋に",
    "nuanceTags": [
      "助詞",
      "時間"
    ],
    "meaningZh": "標示具體時間點（在…時）",
    "explanationZh": "「〜に（時間）」表示「標示具體時間點（在…時）」。接續：名詞＋に。語氣標籤：助詞・時間。",
    "comparisonNote": "常見語氣與語域：助詞・時間",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎朝7時に起きます。",
        "furigana": "{毎朝|まいあさ}7{時|じ}に{起|お}きます。",
        "chinese": "",
        "context": "助詞・時間"
      },
      {
        "japanese": "日曜日に友達と会います。",
        "furigana": "{日曜日|にちようび}に{友達|ともだち}と{会|あ}います。",
        "chinese": "",
        "context": "助詞・時間"
      },
      {
        "japanese": "8月に国へ帰ります。",
        "furigana": "8{月|がつ}に{国|くに}へ{帰|かえ}ります。",
        "chinese": "",
        "context": "助詞・時間"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ni-destination",
    "islandId": "openjlpt-grammar",
    "pattern": "〜に（目的地）",
    "jlptLevel": "N5",
    "connection": "名詞＋に＋行く／来る／帰る",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示移動的目的地（往…）",
    "explanationZh": "「〜に（目的地）」表示「標示移動的目的地（往…）」。接續：名詞＋に＋行く／来る／帰る。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎日バスで学校に行きます。",
        "furigana": "{毎日|まいにち}バスで{学校|がっこう}に{行|い}きます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "夜10時に家に帰りました。",
        "furigana": "{夜|よる}10{時|じ}に{家|いえ}に{帰|かえ}りました。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "来月、姉が日本に来ます。",
        "furigana": "{来月|らいげつ}、{姉|あね}が{日本|にほん}に{来|き}ます。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ni-location",
    "islandId": "openjlpt-grammar",
    "pattern": "〜に（存在場所）",
    "jlptLevel": "N5",
    "connection": "名詞＋に＋ある／いる",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示存在場所（在…有…）",
    "explanationZh": "「〜に（存在場所）」表示「標示存在場所（在…有…）」。接續：名詞＋に＋ある／いる。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "机の上に辞書があります。",
        "furigana": "{机|つくえ}の{上|うえ}に{辞書|じしょ}があります。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "姉は東京に住んでいます。",
        "furigana": "{姉|あね}は{東京|とうきょう}に{住|す}んでいます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "猫は今どこにいますか。",
        "furigana": "{猫|ねこ}は{今|いま}どこにいますか。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ni-indirect-object",
    "islandId": "openjlpt-grammar",
    "pattern": "〜に（間接對象）",
    "jlptLevel": "N5",
    "connection": "名詞＋に",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示動作的對象或接受者（對…）",
    "explanationZh": "「〜に（間接對象）」表示「標示動作的對象或接受者（對…）」。接續：名詞＋に。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "母に手紙を書きます。",
        "furigana": "{母|はは}に{手紙|てがみ}を{書|か}きます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "妹に本を貸しました。",
        "furigana": "{妹|いもうと}に{本|ほん}を{貸|か}しました。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "友達に電話をかけました。",
        "furigana": "{友達|ともだち}に{電話|でんわ}をかけました。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ni-frequency",
    "islandId": "openjlpt-grammar",
    "pattern": "〜に（頻率）",
    "jlptLevel": "N5",
    "connection": "名詞＋に＋名詞",
    "nuanceTags": [
      "助詞",
      "數量"
    ],
    "meaningZh": "標示頻率基準（每…）",
    "explanationZh": "「〜に（頻率）」表示「標示頻率基準（每…）」。接續：名詞＋に＋名詞。語氣標籤：助詞・數量。",
    "comparisonNote": "常見語氣與語域：助詞・數量",
    "restrictions": "",
    "examples": [
      {
        "japanese": "一週間に二回、プールで泳ぎます。",
        "furigana": "{一週間|いっしゅうかん}に{二|に}{回|かい}、プールで{泳|およ}ぎます。",
        "chinese": "",
        "context": "助詞・數量"
      },
      {
        "japanese": "母は一日に二回、犬の散歩をします。",
        "furigana": "{母|はは}は{一|いち}{日|にち}に{二|に}{回|かい}、{犬|いぬ}の{散歩|さんぽ}をします。",
        "chinese": "",
        "context": "助詞・數量"
      },
      {
        "japanese": "一年に一度、家族で旅行します。",
        "furigana": "{一|いち}{年|ねん}に{一|いち}{度|ど}、{家族|かぞく}で{旅行|りょこう}します。",
        "chinese": "",
        "context": "助詞・數量"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-e",
    "islandId": "openjlpt-grammar",
    "pattern": "〜へ",
    "jlptLevel": "N5",
    "connection": "名詞＋へ",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示移動方向（往…）",
    "explanationZh": "「〜へ」表示「標示移動方向（往…）」。接續：名詞＋へ。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "夏休みに北海道へ行きます。",
        "furigana": "{夏休|なつやす}みに{北海道|ほっかいどう}へ{行|い}きます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "来週、国へ帰ります。",
        "furigana": "{来週|らいしゅう}、{国|くに}へ{帰|かえ}ります。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "どこへ行きますか。",
        "furigana": "どこへ{行|い}きますか。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-de-place",
    "islandId": "openjlpt-grammar",
    "pattern": "〜で（動作場所）",
    "jlptLevel": "N5",
    "connection": "名詞＋で",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示動作發生的場所（在…）",
    "explanationZh": "「〜で（動作場所）」表示「標示動作發生的場所（在…）」。接續：名詞＋で。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "図書館で本を読みます。",
        "furigana": "{図書館|としょかん}で{本|ほん}を{読|よ}みます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "きのう、デパートでくつを買いました。",
        "furigana": "きのう、デパートでくつを{買|か}いました。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "駅の前で友達を待ちました。",
        "furigana": "{駅|えき}の{前|まえ}で{友達|ともだち}を{待|ま}ちました。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-de-means",
    "islandId": "openjlpt-grammar",
    "pattern": "〜で（手段）",
    "jlptLevel": "N5",
    "connection": "名詞＋で",
    "nuanceTags": [
      "助詞",
      "手段"
    ],
    "meaningZh": "標示手段、工具、方法或語言（用…）",
    "explanationZh": "「〜で（手段）」表示「標示手段、工具、方法或語言（用…）」。接續：名詞＋で。語氣標籤：助詞・手段。",
    "comparisonNote": "常見語氣與語域：助詞・手段",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎日電車で会社へ行きます。",
        "furigana": "{毎日|まいにち}{電車|でんしゃ}で{会社|かいしゃ}へ{行|い}きます。",
        "chinese": "",
        "context": "助詞・手段"
      },
      {
        "japanese": "はしでご飯を食べます。",
        "furigana": "はしでご{飯|はん}を{食|た}べます。",
        "chinese": "",
        "context": "助詞・手段"
      },
      {
        "japanese": "日本語で手紙を書きました。",
        "furigana": "{日本語|にほんご}で{手紙|てがみ}を{書|か}きました。",
        "chinese": "",
        "context": "助詞・手段"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-to-and",
    "islandId": "openjlpt-grammar",
    "pattern": "〜と（並列）",
    "jlptLevel": "N5",
    "connection": "名詞＋と＋名詞",
    "nuanceTags": [
      "助詞",
      "追加"
    ],
    "meaningZh": "並列名詞，表示完整列舉（和…）",
    "explanationZh": "「〜と（並列）」表示「並列名詞，表示完整列舉（和…）」。接續：名詞＋と＋名詞。語氣標籤：助詞・追加。",
    "comparisonNote": "常見語氣與語域：助詞・追加",
    "restrictions": "",
    "examples": [
      {
        "japanese": "かばんの中にペンとノートがあります。",
        "furigana": "かばんの{中|なか}にペンとノートがあります。",
        "chinese": "",
        "context": "助詞・追加"
      },
      {
        "japanese": "朝ご飯にパンとたまごを食べました。",
        "furigana": "{朝|あさ}ご{飯|はん}にパンとたまごを{食|た}べました。",
        "chinese": "",
        "context": "助詞・追加"
      },
      {
        "japanese": "父と母は銀行で働いています。",
        "furigana": "{父|ちち}と{母|はは}は{銀行|ぎんこう}で{働|はたら}いています。",
        "chinese": "",
        "context": "助詞・追加"
      }
    ],
    "relatedIds": [
      "condition-4"
    ]
  },
  {
    "id": "openjlpt-n5-to-with",
    "islandId": "openjlpt-grammar",
    "pattern": "〜と（共同）",
    "jlptLevel": "N5",
    "connection": "名詞＋と",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示共同動作的對象（和…一起）",
    "explanationZh": "「〜と（共同）」表示「標示共同動作的對象（和…一起）」。接續：名詞＋と。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "週末、友達と映画を見ました。",
        "furigana": "{週末|しゅうまつ}、{友達|ともだち}と{映画|えいが}を{見|み}ました。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "妹といっしょに買い物に行きます。",
        "furigana": "{妹|いもうと}といっしょに{買|か}い{物|もの}に{行|い}きます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "だれと昼ご飯を食べましたか。",
        "furigana": "だれと{昼|ひる}ご{飯|はん}を{食|た}べましたか。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": [
      "condition-4"
    ]
  },
  {
    "id": "openjlpt-n5-ya",
    "islandId": "openjlpt-grammar",
    "pattern": "〜や",
    "jlptLevel": "N5",
    "connection": "名詞＋や＋名詞",
    "nuanceTags": [
      "助詞",
      "例示"
    ],
    "meaningZh": "列舉部分名詞，暗示還有其他（…和…等）",
    "explanationZh": "「〜や」表示「列舉部分名詞，暗示還有其他（…和…等）」。接續：名詞＋や＋名詞。語氣標籤：助詞・例示。",
    "comparisonNote": "常見語氣與語域：助詞・例示",
    "restrictions": "",
    "examples": [
      {
        "japanese": "机の上に本や雑誌があります。",
        "furigana": "{机|つくえ}の{上|うえ}に{本|ほん}や{雑誌|ざっし}があります。",
        "chinese": "",
        "context": "助詞・例示"
      },
      {
        "japanese": "スーパーで肉や野菜を買いました。",
        "furigana": "スーパーで{肉|にく}や{野菜|やさい}を{買|か}いました。",
        "chinese": "",
        "context": "助詞・例示"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ka-or",
    "islandId": "openjlpt-grammar",
    "pattern": "〜か（選擇）",
    "jlptLevel": "N5",
    "connection": "名詞＋か＋名詞",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "並列名詞的選擇（…或…）",
    "explanationZh": "「〜か（選擇）」表示「並列名詞的選擇（…或…）」。接續：名詞＋か＋名詞。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "飲み物はコーヒーか紅茶がいいです。",
        "furigana": "{飲|の}み{物|もの}はコーヒーか{紅茶|こうちゃ}がいいです。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "土曜日か日曜日に買い物に行きます。",
        "furigana": "{土曜日|どようび}か{日曜日|にちようび}に{買|か}い{物|もの}に{行|い}きます。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "駅までバスかタクシーで行きます。",
        "furigana": "{駅|えき}までバスかタクシーで{行|い}きます。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-mo",
    "islandId": "openjlpt-grammar",
    "pattern": "〜も",
    "jlptLevel": "N5",
    "connection": "名詞＋も",
    "nuanceTags": [
      "助詞",
      "追加"
    ],
    "meaningZh": "表示「也」；接否定表示「也不」",
    "explanationZh": "「〜も」表示「也」；接否定表示「也不」。接續：名詞＋も。語氣標籤：助詞・追加。",
    "comparisonNote": "常見語氣與語域：助詞・追加",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私も学生です。",
        "furigana": "{私|わたし}も{学生|がくせい}です。",
        "chinese": "",
        "context": "助詞・追加"
      },
      {
        "japanese": "兄はサッカーも好きです。",
        "furigana": "{兄|あに}はサッカーも{好|す}きです。",
        "chinese": "",
        "context": "助詞・追加"
      },
      {
        "japanese": "肉も魚も食べません。",
        "furigana": "{肉|にく}も{魚|さかな}も{食|た}べません。",
        "chinese": "",
        "context": "助詞・追加"
      }
    ],
    "relatedIds": [
      "extent-1"
    ]
  },
  {
    "id": "openjlpt-n5-no",
    "islandId": "openjlpt-grammar",
    "pattern": "〜の（所屬）",
    "jlptLevel": "N5",
    "connection": "名詞＋の＋名詞",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "標示所屬、所有或修飾關係（…的）",
    "explanationZh": "「〜の（所屬）」表示「標示所屬、所有或修飾關係（…的）」。接續：名詞＋の＋名詞。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "これは私のかさです。",
        "furigana": "これは{私|わたし}のかさです。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "日本語の先生はとてもやさしいです。",
        "furigana": "{日本語|にほんご}の{先生|せんせい}はとてもやさしいです。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "駅の近くに新しい店があります。",
        "furigana": "{駅|えき}の{近|ちか}くに{新|あたら}しい{店|みせ}があります。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-kara-from",
    "islandId": "openjlpt-grammar",
    "pattern": "〜から（起點）",
    "jlptLevel": "N5",
    "connection": "名詞＋から",
    "nuanceTags": [
      "助詞",
      "時間",
      "範圍"
    ],
    "meaningZh": "標示時間或場所的起點（從…）",
    "explanationZh": "「〜から（起點）」表示「標示時間或場所的起點（從…）」。接續：名詞＋から。語氣標籤：助詞・時間・範圍。",
    "comparisonNote": "常見語氣與語域：助詞・時間・範圍",
    "restrictions": "",
    "examples": [
      {
        "japanese": "授業は9時からです。",
        "furigana": "{授業|じゅぎょう}は9{時|じ}からです。",
        "chinese": "",
        "context": "助詞・時間・範圍"
      },
      {
        "japanese": "学校から駅まで歩きます。",
        "furigana": "{学校|がっこう}から{駅|えき}まで{歩|ある}きます。",
        "chinese": "",
        "context": "助詞・時間・範圍"
      },
      {
        "japanese": "私はブラジルから来ました。",
        "furigana": "{私|わたし}はブラジルから{来|き}ました。",
        "chinese": "",
        "context": "助詞・時間・範圍"
      }
    ],
    "relatedIds": [
      "n1-challenge-5",
      "reason-1"
    ]
  },
  {
    "id": "openjlpt-n5-made",
    "islandId": "openjlpt-grammar",
    "pattern": "〜まで（終點）",
    "jlptLevel": "N5",
    "connection": "名詞＋まで",
    "nuanceTags": [
      "助詞",
      "時間",
      "範圍"
    ],
    "meaningZh": "標示時間或場所的終點（到…為止）",
    "explanationZh": "「〜まで（終點）」表示「標示時間或場所的終點（到…為止）」。接續：名詞＋まで。語氣標籤：助詞・時間・範圍。",
    "comparisonNote": "常見語氣與語域：助詞・時間・範圍",
    "restrictions": "",
    "examples": [
      {
        "japanese": "昼休みは1時までです。",
        "furigana": "{昼休|ひるやす}みは1{時|じ}までです。",
        "chinese": "",
        "context": "助詞・時間・範圍"
      },
      {
        "japanese": "駅までいっしょに行きましょう。",
        "furigana": "{駅|えき}までいっしょに{行|い}きましょう。",
        "chinese": "",
        "context": "助詞・時間・範圍"
      },
      {
        "japanese": "きのうは夜11時まで勉強しました。",
        "furigana": "きのうは{夜|よる}11{時|じ}まで{勉強|べんきょう}しました。",
        "chinese": "",
        "context": "助詞・時間・範圍"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ka-question",
    "islandId": "openjlpt-grammar",
    "pattern": "〜か（疑問）",
    "jlptLevel": "N5",
    "connection": "句子＋か",
    "nuanceTags": [
      "助詞",
      "疑問"
    ],
    "meaningZh": "句尾疑問助詞，構成疑問句",
    "explanationZh": "「〜か（疑問）」表示「句尾疑問助詞，構成疑問句」。接續：句子＋か。語氣標籤：助詞・疑問。",
    "comparisonNote": "常見語氣與語域：助詞・疑問",
    "restrictions": "",
    "examples": [
      {
        "japanese": "これはあなたのかばんですか。",
        "furigana": "これはあなたのかばんですか。",
        "chinese": "",
        "context": "助詞・疑問"
      },
      {
        "japanese": "朝ご飯を食べましたか。",
        "furigana": "{朝|あさ}ご{飯|はん}を{食|た}べましたか。",
        "chinese": "",
        "context": "助詞・疑問"
      },
      {
        "japanese": "トイレはどこですか。",
        "furigana": "トイレはどこですか。",
        "chinese": "",
        "context": "助詞・疑問"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ne",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ね",
    "jlptLevel": "N5",
    "connection": "句子＋ね",
    "nuanceTags": [
      "助詞"
    ],
    "meaningZh": "句尾助詞，尋求認同或共享感受（對吧）",
    "explanationZh": "「〜ね」表示「句尾助詞，尋求認同或共享感受（對吧）」。接續：句子＋ね。語氣標籤：助詞。",
    "comparisonNote": "常見語氣與語域：助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "今日は暑いですね。",
        "furigana": "{今日|きょう}は{暑|あつ}いですね。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "このケーキ、おいしいですね。",
        "furigana": "このケーキ、おいしいですね。",
        "chinese": "",
        "context": "助詞"
      },
      {
        "japanese": "明日のテストは10時からですね。",
        "furigana": "{明日|あした}のテストは10{時|じ}からですね。",
        "chinese": "",
        "context": "助詞"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-yo",
    "islandId": "openjlpt-grammar",
    "pattern": "〜よ",
    "jlptLevel": "N5",
    "connection": "句子＋よ",
    "nuanceTags": [
      "助詞",
      "強調"
    ],
    "meaningZh": "句尾助詞，提示新資訊或強調（喔）",
    "explanationZh": "「〜よ」表示「句尾助詞，提示新資訊或強調（喔）」。接續：句子＋よ。語氣標籤：助詞・強調。",
    "comparisonNote": "常見語氣與語域：助詞・強調",
    "restrictions": "",
    "examples": [
      {
        "japanese": "このラーメンはとてもおいしいですよ。",
        "furigana": "このラーメンはとてもおいしいですよ。",
        "chinese": "",
        "context": "助詞・強調"
      },
      {
        "japanese": "かさを忘れていますよ。",
        "furigana": "かさを{忘|わす}れていますよ。",
        "chinese": "",
        "context": "助詞・強調"
      },
      {
        "japanese": "明日はテストがありますよ。",
        "furigana": "{明日|あした}はテストがありますよ。",
        "chinese": "",
        "context": "助詞・強調"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-yori",
    "islandId": "openjlpt-grammar",
    "pattern": "〜より",
    "jlptLevel": "N5",
    "connection": "名詞＋より",
    "nuanceTags": [
      "助詞",
      "比較"
    ],
    "meaningZh": "標示比較基準（比…）",
    "explanationZh": "「〜より」表示「標示比較基準（比…）」。接續：名詞＋より。語氣標籤：助詞・比較。",
    "comparisonNote": "常見語氣與語域：助詞・比較",
    "restrictions": "",
    "examples": [
      {
        "japanese": "今日はきのうより寒いです。",
        "furigana": "{今日|きょう}はきのうより{寒|さむ}いです。",
        "chinese": "",
        "context": "助詞・比較"
      },
      {
        "japanese": "電車はバスより速いです。",
        "furigana": "{電車|でんしゃ}はバスより{速|はや}いです。",
        "chinese": "",
        "context": "助詞・比較"
      },
      {
        "japanese": "兄は父より背が高いです。",
        "furigana": "{兄|あに}は{父|ちち}より{背|せ}が{高|たか}いです。",
        "chinese": "",
        "context": "助詞・比較"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-no-hou-ga-yori",
    "islandId": "openjlpt-grammar",
    "pattern": "〜の方が〜より",
    "jlptLevel": "N5",
    "connection": "名詞＋の方が＋名詞＋より",
    "nuanceTags": [
      "比較"
    ],
    "meaningZh": "比較句型「甲比乙更…」",
    "explanationZh": "「〜の方が〜より」表示「比較句型「甲比乙更…」」。接續：名詞＋の方が＋名詞＋より。語氣標籤：比較。",
    "comparisonNote": "常見語氣與語域：比較",
    "restrictions": "",
    "examples": [
      {
        "japanese": "犬の方が猫より好きです。",
        "furigana": "{犬|いぬ}の{方|ほう}が{猫|ねこ}より{好|す}きです。",
        "chinese": "",
        "context": "比較"
      },
      {
        "japanese": "東京の方が大阪より人が多いです。",
        "furigana": "{東京|とうきょう}の{方|ほう}が{大阪|おおさか}より{人|ひと}が{多|おお}いです。",
        "chinese": "",
        "context": "比較"
      },
      {
        "japanese": "夏より冬の方が好きです。",
        "furigana": "{夏|なつ}より{冬|ふゆ}の{方|ほう}が{好|す}きです。",
        "chinese": "",
        "context": "比較"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-to-to-dochira-ga",
    "islandId": "openjlpt-grammar",
    "pattern": "〜と〜とどちらが",
    "jlptLevel": "N5",
    "connection": "名詞＋と＋名詞＋とどちらが",
    "nuanceTags": [
      "比較",
      "疑問"
    ],
    "meaningZh": "詢問兩者之中哪一個更…",
    "explanationZh": "「〜と〜とどちらが」表示「詢問兩者之中哪一個更…」。接續：名詞＋と＋名詞＋とどちらが。語氣標籤：比較・疑問。",
    "comparisonNote": "常見語氣與語域：比較・疑問",
    "restrictions": "",
    "examples": [
      {
        "japanese": "コーヒーと紅茶とどちらが好きですか。",
        "furigana": "コーヒーと{紅茶|こうちゃ}とどちらが{好|す}きですか。",
        "chinese": "",
        "context": "比較・疑問"
      },
      {
        "japanese": "電車とバスとどちらが安いですか。",
        "furigana": "{電車|でんしゃ}とバスとどちらが{安|やす}いですか。",
        "chinese": "",
        "context": "比較・疑問"
      },
      {
        "japanese": "「山と海とどちらがいいですか。」「海の方がいいです。」",
        "furigana": "「{山|やま}と{海|うみ}とどちらがいいですか。」「{海|うみ}の{方|ほう}がいいです。」",
        "chinese": "",
        "context": "比較・疑問"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-no-naka-de-ga-ichiban",
    "islandId": "openjlpt-grammar",
    "pattern": "〜の中で〜が一番",
    "jlptLevel": "N5",
    "connection": "名詞＋の中で＋名詞＋が一番",
    "nuanceTags": [
      "比較",
      "範圍"
    ],
    "meaningZh": "在範圍內表示最高級（…之中最…）",
    "explanationZh": "「〜の中で〜が一番」表示「在範圍內表示最高級（…之中最…）」。接續：名詞＋の中で＋名詞＋が一番。語氣標籤：比較・範圍。",
    "comparisonNote": "常見語氣與語域：比較・範圍",
    "restrictions": "",
    "examples": [
      {
        "japanese": "果物の中でりんごが一番好きです。",
        "furigana": "{果物|くだもの}の{中|なか}でりんごが{一番|いちばん}{好|す}きです。",
        "chinese": "",
        "context": "比較・範圍"
      },
      {
        "japanese": "クラスの中でだれが一番背が高いですか。",
        "furigana": "クラスの{中|なか}でだれが{一番|いちばん}{背|せ}が{高|たか}いですか。",
        "chinese": "",
        "context": "比較・範圍"
      },
      {
        "japanese": "家族の中で父が一番早く起きます。",
        "furigana": "{家族|かぞく}の{中|なか}で{父|ちち}が{一番|いちばん}{早|はや}く{起|お}きます。",
        "chinese": "",
        "context": "比較・範圍"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-desu",
    "islandId": "openjlpt-grammar",
    "pattern": "〜です",
    "jlptLevel": "N5",
    "connection": "名詞＋です／な形容詞＋です／い形容詞＋です",
    "nuanceTags": [
      "斷定",
      "禮貌"
    ],
    "meaningZh": "禮貌體斷定（是…）",
    "explanationZh": "「〜です」表示「禮貌體斷定（是…）」。接續：名詞＋です／な形容詞＋です／い形容詞＋です。語氣標籤：斷定・禮貌。",
    "comparisonNote": "常見語氣與語域：斷定・禮貌",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私はマリアです。",
        "furigana": "{私|わたし}はマリアです。",
        "chinese": "",
        "context": "斷定・禮貌"
      },
      {
        "japanese": "今日は月曜日です。",
        "furigana": "{今日|きょう}は{月曜日|げつようび}です。",
        "chinese": "",
        "context": "斷定・禮貌"
      },
      {
        "japanese": "この部屋はとても静かです。",
        "furigana": "この{部屋|へや}はとても{静|しず}かです。",
        "chinese": "",
        "context": "斷定・禮貌"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-da",
    "islandId": "openjlpt-grammar",
    "pattern": "〜だ",
    "jlptLevel": "N5",
    "connection": "名詞＋だ／な形容詞＋だ",
    "nuanceTags": [
      "斷定",
      "口語"
    ],
    "meaningZh": "常體斷定（是…）",
    "explanationZh": "「〜だ」表示「常體斷定（是…）」。接續：名詞＋だ／な形容詞＋だ。語氣標籤：斷定・口語。",
    "comparisonNote": "常見語氣與語域：斷定・口語",
    "restrictions": "",
    "examples": [
      {
        "japanese": "今日は日曜日だ。",
        "furigana": "{今日|きょう}は{日曜日|にちようび}だ。",
        "chinese": "",
        "context": "斷定・口語"
      },
      {
        "japanese": "あの人は私の兄だ。",
        "furigana": "あの{人|ひと}は{私|わたし}の{兄|あに}だ。",
        "chinese": "",
        "context": "斷定・口語"
      },
      {
        "japanese": "明日は休みだから、ゆっくり寝る。",
        "furigana": "{明日|あした}は{休|やす}みだから、ゆっくり{寝|ね}る。",
        "chinese": "",
        "context": "斷定・口語"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-de-wa-arimasen-ja-nai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ではありません / 〜じゃない",
    "jlptLevel": "N5",
    "connection": "名詞＋ではありません／な形容詞＋ではありません／名詞＋じゃない／な形容詞＋じゃない",
    "nuanceTags": [
      "斷定",
      "否定"
    ],
    "meaningZh": "否定斷定（不是…）",
    "explanationZh": "「〜ではありません / 〜じゃない」表示「否定斷定（不是…）」。接續：名詞＋ではありません／な形容詞＋ではありません／名詞＋じゃない／な形容詞＋じゃない。語氣標籤：斷定・否定。",
    "comparisonNote": "常見語氣與語域：斷定・否定",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私は先生ではありません。学生です。",
        "furigana": "{私|わたし}は{先生|せんせい}ではありません。{学生|がくせい}です。",
        "chinese": "",
        "context": "斷定・否定"
      },
      {
        "japanese": "今日は休みじゃない。",
        "furigana": "{今日|きょう}は{休|やす}みじゃない。",
        "chinese": "",
        "context": "斷定・否定"
      },
      {
        "japanese": "この町はあまりにぎやかではありません。",
        "furigana": "この{町|まち}はあまりにぎやかではありません。",
        "chinese": "",
        "context": "斷定・否定"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-deshita",
    "islandId": "openjlpt-grammar",
    "pattern": "〜でした",
    "jlptLevel": "N5",
    "connection": "名詞＋でした／な形容詞＋でした",
    "nuanceTags": [
      "斷定",
      "時態",
      "禮貌"
    ],
    "meaningZh": "禮貌體過去斷定（是…／曾是…）",
    "explanationZh": "「〜でした」表示「禮貌體過去斷定（是…／曾是…）」。接續：名詞＋でした／な形容詞＋でした。語氣標籤：斷定・時態・禮貌。",
    "comparisonNote": "常見語氣與語域：斷定・時態・禮貌",
    "restrictions": "",
    "examples": [
      {
        "japanese": "きのうは私の誕生日でした。",
        "furigana": "きのうは{私|わたし}の{誕生|たんじょう}{日|び}でした。",
        "chinese": "",
        "context": "斷定・時態・禮貌"
      },
      {
        "japanese": "子どものころ、野菜がきらいでした。",
        "furigana": "{子|こ}どものころ、{野菜|やさい}がきらいでした。",
        "chinese": "",
        "context": "斷定・時態・禮貌"
      },
      {
        "japanese": "テストはかんたんでした。",
        "furigana": "テストはかんたんでした。",
        "chinese": "",
        "context": "斷定・時態・禮貌"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-masu",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ます",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ます",
    "nuanceTags": [
      "活用",
      "禮貌"
    ],
    "meaningZh": "動詞禮貌體非過去式（做…／將做…）",
    "explanationZh": "「〜ます」表示「動詞禮貌體非過去式（做…／將做…）」。接續：動詞ます形語幹＋ます。語氣標籤：活用・禮貌。",
    "comparisonNote": "常見語氣與語域：活用・禮貌",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎朝コーヒーを飲みます。",
        "furigana": "{毎朝|まいあさ}コーヒーを{飲|の}みます。",
        "chinese": "",
        "context": "活用・禮貌"
      },
      {
        "japanese": "明日、京都へ行きます。",
        "furigana": "{明日|あした}、{京都|きょうと}へ{行|い}きます。",
        "chinese": "",
        "context": "活用・禮貌"
      },
      {
        "japanese": "弟は毎晩9時に寝ます。",
        "furigana": "{弟|おとうと}は{毎晩|まいばん}9{時|じ}に{寝|ね}ます。",
        "chinese": "",
        "context": "活用・禮貌"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-masen",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ません",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ません",
    "nuanceTags": [
      "活用",
      "否定",
      "禮貌"
    ],
    "meaningZh": "動詞禮貌體否定（不做…）",
    "explanationZh": "「〜ません」表示「動詞禮貌體否定（不做…）」。接續：動詞ます形語幹＋ません。語氣標籤：活用・否定・禮貌。",
    "comparisonNote": "常見語氣與語域：活用・否定・禮貌",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私はお酒を飲みません。",
        "furigana": "{私|わたし}はお{酒|さけ}を{飲|の}みません。",
        "chinese": "",
        "context": "活用・否定・禮貌"
      },
      {
        "japanese": "日曜日は学校へ行きません。",
        "furigana": "{日曜日|にちようび}は{学校|がっこう}へ{行|い}きません。",
        "chinese": "",
        "context": "活用・否定・禮貌"
      },
      {
        "japanese": "今晩はテレビを見ません。",
        "furigana": "{今晩|こんばん}はテレビを{見|み}ません。",
        "chinese": "",
        "context": "活用・否定・禮貌"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-mashita",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ました",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ました",
    "nuanceTags": [
      "活用",
      "時態",
      "禮貌"
    ],
    "meaningZh": "動詞禮貌體過去式（做了…）",
    "explanationZh": "「〜ました」表示「動詞禮貌體過去式（做了…）」。接續：動詞ます形語幹＋ました。語氣標籤：活用・時態・禮貌。",
    "comparisonNote": "常見語氣與語域：活用・時態・禮貌",
    "restrictions": "",
    "examples": [
      {
        "japanese": "きのう、友達に会いました。",
        "furigana": "きのう、{友達|ともだち}に{会|あ}いました。",
        "chinese": "",
        "context": "活用・時態・禮貌"
      },
      {
        "japanese": "先週、新しいくつを買いました。",
        "furigana": "{先週|せんしゅう}、{新|あたら}しいくつを{買|か}いました。",
        "chinese": "",
        "context": "活用・時態・禮貌"
      },
      {
        "japanese": "けさ、6時に起きました。",
        "furigana": "けさ、6{時|じ}に{起|お}きました。",
        "chinese": "",
        "context": "活用・時態・禮貌"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-masen-deshita",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ませんでした",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ませんでした",
    "nuanceTags": [
      "活用",
      "時態",
      "否定"
    ],
    "meaningZh": "動詞禮貌體過去否定（沒有做…）",
    "explanationZh": "「〜ませんでした」表示「動詞禮貌體過去否定（沒有做…）」。接續：動詞ます形語幹＋ませんでした。語氣標籤：活用・時態・否定。",
    "comparisonNote": "常見語氣與語域：活用・時態・否定",
    "restrictions": "",
    "examples": [
      {
        "japanese": "けさは朝ご飯を食べませんでした。",
        "furigana": "けさは{朝|あさ}ご{飯|はん}を{食|た}べませんでした。",
        "chinese": "",
        "context": "活用・時態・否定"
      },
      {
        "japanese": "週末は宿題をしませんでした。",
        "furigana": "{週末|しゅうまつ}は{宿題|しゅくだい}をしませんでした。",
        "chinese": "",
        "context": "活用・時態・否定"
      },
      {
        "japanese": "きのうは雨でしたから、出かけませんでした。",
        "furigana": "きのうは{雨|あめ}でしたから、{出|で}かけませんでした。",
        "chinese": "",
        "context": "活用・時態・否定"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-nai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ない",
    "jlptLevel": "N5",
    "connection": "動詞ない形語幹＋ない",
    "nuanceTags": [
      "活用",
      "否定",
      "口語"
    ],
    "meaningZh": "動詞常體否定（不做…）",
    "explanationZh": "「〜ない」表示「動詞常體否定（不做…）」。接續：動詞ない形語幹＋ない。語氣標籤：活用・否定・口語。",
    "comparisonNote": "常見語氣與語域：活用・否定・口語",
    "restrictions": "",
    "examples": [
      {
        "japanese": "今日は学校へ行かない。",
        "furigana": "{今日|きょう}は{学校|がっこう}へ{行|い}かない。",
        "chinese": "",
        "context": "活用・否定・口語"
      },
      {
        "japanese": "兄は肉を食べない。",
        "furigana": "{兄|あに}は{肉|にく}を{食|た}べない。",
        "chinese": "",
        "context": "活用・否定・口語"
      },
      {
        "japanese": "「コーヒー、飲む？」「ううん、飲まない。」",
        "furigana": "「コーヒー、{飲|の}む？」「ううん、{飲|の}まない。」",
        "chinese": "",
        "context": "活用・否定・口語"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ta",
    "islandId": "openjlpt-grammar",
    "pattern": "〜た",
    "jlptLevel": "N5",
    "connection": "動詞た形",
    "nuanceTags": [
      "活用",
      "時態",
      "口語"
    ],
    "meaningZh": "動詞常體過去式（做了…）",
    "explanationZh": "「〜た」表示「動詞常體過去式（做了…）」。接續：動詞た形。語氣標籤：活用・時態・口語。",
    "comparisonNote": "常見語氣與語域：活用・時態・口語",
    "restrictions": "",
    "examples": [
      {
        "japanese": "週末は家で映画を見た。",
        "furigana": "{週末|しゅうまつ}は{家|いえ}で{映画|えいが}を{見|み}た。",
        "chinese": "",
        "context": "活用・時態・口語"
      },
      {
        "japanese": "駅で先生に会った。",
        "furigana": "{駅|えき}で{先生|せんせい}に{会|あ}った。",
        "chinese": "",
        "context": "活用・時態・口語"
      },
      {
        "japanese": "「昼ご飯、食べた？」「うん、もう食べた。」",
        "furigana": "「{昼|ひる}ご{飯|はん}、{食|た}べた？」「うん、もう{食|た}べた。」",
        "chinese": "",
        "context": "活用・時態・口語"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-mashou",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ましょう",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ましょう",
    "nuanceTags": [
      "邀請",
      "提案"
    ],
    "meaningZh": "提議一起做（我們…吧）",
    "explanationZh": "「〜ましょう」表示「提議一起做（我們…吧）」。接續：動詞ます形語幹＋ましょう。語氣標籤：邀請・提案。",
    "comparisonNote": "常見語氣與語域：邀請・提案",
    "restrictions": "",
    "examples": [
      {
        "japanese": "いっしょに行きましょう。",
        "furigana": "いっしょに{行|い}きましょう。",
        "chinese": "",
        "context": "邀請・提案"
      },
      {
        "japanese": "少し休みましょう。",
        "furigana": "{少|すこ}し{休|やす}みましょう。",
        "chinese": "",
        "context": "邀請・提案"
      },
      {
        "japanese": "駅の前で会いましょう。",
        "furigana": "{駅|えき}の{前|まえ}で{会|あ}いましょう。",
        "chinese": "",
        "context": "邀請・提案"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-mashou-ka",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ましょうか",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ましょうか",
    "nuanceTags": [
      "提案",
      "邀請"
    ],
    "meaningZh": "詢問對方意願或主動提議（要…嗎／我來…吧）",
    "explanationZh": "「〜ましょうか」表示「詢問對方意願或主動提議（要…嗎／我來…吧）」。接續：動詞ます形語幹＋ましょうか。語氣標籤：提案・邀請。",
    "comparisonNote": "常見語氣與語域：提案・邀請",
    "restrictions": "",
    "examples": [
      {
        "japanese": "窓を開けましょうか。",
        "furigana": "{窓|まど}を{開|あ}けましょうか。",
        "chinese": "",
        "context": "提案・邀請"
      },
      {
        "japanese": "荷物を持ちましょうか。",
        "furigana": "{荷物|にもつ}を{持|も}ちましょうか。",
        "chinese": "",
        "context": "提案・邀請"
      },
      {
        "japanese": "何時に会いましょうか。",
        "furigana": "{何|なん}{時|じ}に{会|あ}いましょうか。",
        "chinese": "",
        "context": "提案・邀請"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-masen-ka",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ませんか",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ませんか",
    "nuanceTags": [
      "邀請"
    ],
    "meaningZh": "禮貌邀請（要不要…）",
    "explanationZh": "「〜ませんか」表示「禮貌邀請（要不要…）」。接續：動詞ます形語幹＋ませんか。語氣標籤：邀請。",
    "comparisonNote": "常見語氣與語域：邀請",
    "restrictions": "",
    "examples": [
      {
        "japanese": "いっしょに昼ご飯を食べませんか。",
        "furigana": "いっしょに{昼|ひる}ご{飯|はん}を{食|た}べませんか。",
        "chinese": "",
        "context": "邀請"
      },
      {
        "japanese": "日曜日にテニスをしませんか。",
        "furigana": "{日曜日|にちようび}にテニスをしませんか。",
        "chinese": "",
        "context": "邀請"
      },
      {
        "japanese": "明日、公園を散歩しませんか。",
        "furigana": "{明日|あした}、{公園|こうえん}を{散歩|さんぽ}しませんか。",
        "chinese": "",
        "context": "邀請"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-tai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜たい",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋たい",
    "nuanceTags": [
      "希望"
    ],
    "meaningZh": "表示說話者想做的事（想…）",
    "explanationZh": "「〜たい」表示說話者想做的事（想…）。接續：動詞ます形語幹＋たい。語氣標籤：希望。",
    "comparisonNote": "常見語氣與語域：希望",
    "restrictions": "",
    "examples": [
      {
        "japanese": "夏休みに沖縄へ行きたいです。",
        "furigana": "{夏休|なつやす}みに{沖縄|おきなわ}へ{行|い}きたいです。",
        "chinese": "",
        "context": "希望"
      },
      {
        "japanese": "冷たい水が飲みたいです。",
        "furigana": "{冷|つめ}たい{水|みず}が{飲|の}みたいです。",
        "chinese": "",
        "context": "希望"
      },
      {
        "japanese": "何が食べたいですか。",
        "furigana": "{何|なに}が{食|た}べたいですか。",
        "chinese": "",
        "context": "希望"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ga-hoshii",
    "islandId": "openjlpt-grammar",
    "pattern": "〜がほしい",
    "jlptLevel": "N5",
    "connection": "名詞＋がほしい",
    "nuanceTags": [
      "希望"
    ],
    "meaningZh": "表示想要某物（想要…）",
    "explanationZh": "「〜がほしい」表示想要某物（想要…）。接續：名詞＋がほしい。語氣標籤：希望。",
    "comparisonNote": "常見語氣與語域：希望",
    "restrictions": "",
    "examples": [
      {
        "japanese": "新しいパソコンがほしいです。",
        "furigana": "{新|あたら}しいパソコンがほしいです。",
        "chinese": "",
        "context": "希望"
      },
      {
        "japanese": "誕生日に何がほしいですか。",
        "furigana": "{誕生|たんじょう}{日|び}に{何|なに}がほしいですか。",
        "chinese": "",
        "context": "希望"
      },
      {
        "japanese": "今は何もほしくないです。",
        "furigana": "{今|いま}は{何|なに}もほしくないです。",
        "chinese": "",
        "context": "希望"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-o-kudasai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜をください",
    "jlptLevel": "N5",
    "connection": "名詞＋をください",
    "nuanceTags": [
      "請求"
    ],
    "meaningZh": "點餐或購物時請求物品（請給我…）",
    "explanationZh": "「〜をください」表示「點餐或購物時請求物品（請給我…）」。接續：名詞＋をください。語氣標籤：請求。",
    "comparisonNote": "常見語氣與語域：請求",
    "restrictions": "",
    "examples": [
      {
        "japanese": "すみません、水をください。",
        "furigana": "すみません、{水|みず}をください。",
        "chinese": "",
        "context": "請求"
      },
      {
        "japanese": "このりんごを三つください。",
        "furigana": "このりんごを{三|みっ}つください。",
        "chinese": "",
        "context": "請求"
      },
      {
        "japanese": "メニューをください。",
        "furigana": "メニューをください。",
        "chinese": "",
        "context": "請求"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-te-kudasai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜てください",
    "jlptLevel": "N5",
    "connection": "動詞て形＋ください",
    "nuanceTags": [
      "請求",
      "禮貌"
    ],
    "meaningZh": "禮貌請求對方做某事（請…）",
    "explanationZh": "「〜てください」表示「禮貌請求對方做某事（請…）」。接續：動詞て形＋ください。語氣標籤：請求・禮貌。",
    "comparisonNote": "常見語氣與語域：請求・禮貌",
    "restrictions": "",
    "examples": [
      {
        "japanese": "もう少しゆっくり話してください。",
        "furigana": "もう{少|すこ}しゆっくり{話|はな}してください。",
        "chinese": "",
        "context": "請求・禮貌"
      },
      {
        "japanese": "ここでくつをぬいでください。",
        "furigana": "ここでくつをぬいでください。",
        "chinese": "",
        "context": "請求・禮貌"
      },
      {
        "japanese": "すみません、駅までの道を教えてください。",
        "furigana": "すみません、{駅|えき}までの{道|みち}を{教|おし}えてください。",
        "chinese": "",
        "context": "請求・禮貌"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-naide-kudasai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ないでください",
    "jlptLevel": "N5",
    "connection": "動詞ない形＋でください",
    "nuanceTags": [
      "請求",
      "禁止"
    ],
    "meaningZh": "禮貌請求對方不要做某事（請不要…）",
    "explanationZh": "「〜ないでください」表示「禮貌請求對方不要做某事（請不要…）」。接續：動詞ない形＋でください。語氣標籤：請求・禁止。",
    "comparisonNote": "常見語氣與語域：請求・禁止",
    "restrictions": "",
    "examples": [
      {
        "japanese": "教室で食べないでください。",
        "furigana": "{教室|きょうしつ}で{食|た}べないでください。",
        "chinese": "",
        "context": "請求・禁止"
      },
      {
        "japanese": "この部屋に入らないでください。",
        "furigana": "この{部屋|へや}に{入|はい}らないでください。",
        "chinese": "",
        "context": "請求・禁止"
      },
      {
        "japanese": "心配しないでください。",
        "furigana": "{心配|しんぱい}しないでください。",
        "chinese": "",
        "context": "請求・禁止"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-te-mo-ii",
    "islandId": "openjlpt-grammar",
    "pattern": "〜てもいい",
    "jlptLevel": "N5",
    "connection": "動詞て形＋もいい",
    "nuanceTags": [
      "許可"
    ],
    "meaningZh": "表示許可（可以…）",
    "explanationZh": "「〜てもいい」表示許可（可以…）。接續：動詞て形＋もいい。語氣標籤：許可。",
    "comparisonNote": "常見語氣與語域：許可",
    "restrictions": "",
    "examples": [
      {
        "japanese": "この辞書を使ってもいいですか。",
        "furigana": "この{辞書|じしょ}を{使|つか}ってもいいですか。",
        "chinese": "",
        "context": "許可"
      },
      {
        "japanese": "今日は早く帰ってもいいです。",
        "furigana": "{今日|きょう}は{早|はや}く{帰|かえ}ってもいいです。",
        "chinese": "",
        "context": "許可"
      },
      {
        "japanese": "ここにすわってもいいですか。",
        "furigana": "ここにすわってもいいですか。",
        "chinese": "",
        "context": "許可"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-te-wa-ikenai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜てはいけない",
    "jlptLevel": "N5",
    "connection": "動詞て形＋はいけない",
    "nuanceTags": [
      "禁止"
    ],
    "meaningZh": "表示禁止（不可以…）",
    "explanationZh": "「〜てはいけない」表示禁止（不可以…）。接續：動詞て形＋はいけない。語氣標籤：禁止。",
    "comparisonNote": "常見語氣與語域：禁止",
    "restrictions": "",
    "examples": [
      {
        "japanese": "図書館で大きい声で話してはいけません。",
        "furigana": "{図書館|としょかん}で{大|おお}きい{声|こえ}で{話|はな}してはいけません。",
        "chinese": "",
        "context": "禁止"
      },
      {
        "japanese": "子どもはこの川で泳いではいけません。",
        "furigana": "{子|こ}どもはこの{川|かわ}で{泳|およ}いではいけません。",
        "chinese": "",
        "context": "禁止"
      },
      {
        "japanese": "ここでたばこを吸ってはいけません。",
        "furigana": "ここでたばこを{吸|す}ってはいけません。",
        "chinese": "",
        "context": "禁止"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-nakereba-naranai-nakute-wa-ikenai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜なければならない / 〜なくてはいけない",
    "jlptLevel": "N5",
    "connection": "動詞ない形語幹＋なければならない／動詞ない形語幹＋なくてはいけない",
    "nuanceTags": [
      "義務"
    ],
    "meaningZh": "表示義務（必須…）",
    "explanationZh": "「〜なければならない / 〜なくてはいけない」表示義務（必須…）。接續：動詞ない形語幹＋なければならない／動詞ない形語幹＋なくてはいけない。語氣標籤：義務。",
    "comparisonNote": "常見語氣與語域：義務",
    "restrictions": "",
    "examples": [
      {
        "japanese": "明日は6時に起きなければなりません。",
        "furigana": "{明日|あした}は6{時|じ}に{起|お}きなければなりません。",
        "chinese": "",
        "context": "義務"
      },
      {
        "japanese": "今日は早く家に帰らなくてはいけません。",
        "furigana": "{今日|きょう}は{早|はや}く{家|いえ}に{帰|かえ}らなくてはいけません。",
        "chinese": "",
        "context": "義務"
      },
      {
        "japanese": "日本では、家に入る前にくつをぬがなければなりません。",
        "furigana": "{日本|にほん}では、{家|いえ}に{入|はい}る{前|まえ}にくつをぬがなければなりません。",
        "chinese": "",
        "context": "義務"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-nakute-mo-ii",
    "islandId": "openjlpt-grammar",
    "pattern": "〜なくてもいい",
    "jlptLevel": "N5",
    "connection": "動詞ない形語幹＋なくてもいい",
    "nuanceTags": [
      "必要",
      "許可"
    ],
    "meaningZh": "表示不必要（不必…）",
    "explanationZh": "「〜なくてもいい」表示不必要（不必…）。接續：動詞ない形語幹＋なくてもいい。語氣標籤：必要・許可。",
    "comparisonNote": "常見語氣與語域：必要・許可",
    "restrictions": "",
    "examples": [
      {
        "japanese": "明日は学校へ来なくてもいいです。",
        "furigana": "{明日|あした}は{学校|がっこう}へ{来|こ}なくてもいいです。",
        "chinese": "",
        "context": "必要・許可"
      },
      {
        "japanese": "名前は書かなくてもいいです。",
        "furigana": "{名前|なまえ}は{書|か}かなくてもいいです。",
        "chinese": "",
        "context": "必要・許可"
      },
      {
        "japanese": "今日は料理をしなくてもいいですよ。",
        "furigana": "{今日|きょう}は{料理|りょうり}をしなくてもいいですよ。",
        "chinese": "",
        "context": "必要・許可"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-te-iru",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ている",
    "jlptLevel": "N5",
    "connection": "動詞て形＋いる",
    "nuanceTags": [
      "狀態"
    ],
    "meaningZh": "表示動作進行、結果狀態或反覆習慣（正在…／…著）",
    "explanationZh": "「〜ている」表示動作進行、結果狀態或反覆習慣（正在…／…著）。接續：動詞て形＋いる。語氣標籤：狀態。",
    "comparisonNote": "常見語氣與語域：狀態",
    "restrictions": "",
    "examples": [
      {
        "japanese": "弟は今、部屋でゲームをしています。",
        "furigana": "{弟|おとうと}は{今|いま}、{部屋|へや}でゲームをしています。",
        "chinese": "",
        "context": "狀態"
      },
      {
        "japanese": "姉は結婚しています。",
        "furigana": "{姉|あね}は{結婚|けっこん}しています。",
        "chinese": "",
        "context": "狀態"
      },
      {
        "japanese": "窓が開いています。",
        "furigana": "{窓|まど}が{開|あ}いています。",
        "chinese": "",
        "context": "狀態"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-te",
    "islandId": "openjlpt-grammar",
    "pattern": "〜て",
    "jlptLevel": "N5",
    "connection": "動詞て形＋句子",
    "nuanceTags": [
      "順序"
    ],
    "meaningZh": "連接先後動作（…然後…）",
    "explanationZh": "「〜て」表示「連接先後動作（…然後…）」。接續：動詞て形＋句子。語氣標籤：順序。",
    "comparisonNote": "常見語氣與語域：順序",
    "restrictions": "",
    "examples": [
      {
        "japanese": "朝起きて、顔を洗います。",
        "furigana": "{朝|あさ}{起|お}きて、{顔|かお}を{洗|あら}います。",
        "chinese": "",
        "context": "順序"
      },
      {
        "japanese": "デパートへ行って、セーターを買いました。",
        "furigana": "デパートへ{行|い}って、セーターを{買|か}いました。",
        "chinese": "",
        "context": "順序"
      },
      {
        "japanese": "家に帰って、晩ご飯を食べて、寝ました。",
        "furigana": "{家|いえ}に{帰|かえ}って、{晩|ばん}ご{飯|はん}を{食|た}べて、{寝|ね}ました。",
        "chinese": "",
        "context": "順序"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-te-kara",
    "islandId": "openjlpt-grammar",
    "pattern": "〜てから",
    "jlptLevel": "N5",
    "connection": "動詞て形＋から",
    "nuanceTags": [
      "順序",
      "時間"
    ],
    "meaningZh": "表示做完甲之後再做乙（…之後）",
    "explanationZh": "「〜てから」表示做完甲之後再做乙（…之後）。接續：動詞て形＋から。語氣標籤：順序・時間。",
    "comparisonNote": "常見語氣與語域：順序・時間",
    "restrictions": "",
    "examples": [
      {
        "japanese": "手を洗ってから、ご飯を食べましょう。",
        "furigana": "{手|て}を{洗|あら}ってから、ご{飯|はん}を{食|た}べましょう。",
        "chinese": "",
        "context": "順序・時間"
      },
      {
        "japanese": "宿題をしてから、テレビを見ます。",
        "furigana": "{宿題|しゅくだい}をしてから、テレビを{見|み}ます。",
        "chinese": "",
        "context": "順序・時間"
      },
      {
        "japanese": "日本に来てから、毎日日本語を勉強しています。",
        "furigana": "{日本|にほん}に{来|き}てから、{毎日|まいにち}{日本語|にほんご}を{勉強|べんきょう}しています。",
        "chinese": "",
        "context": "順序・時間"
      }
    ],
    "relatedIds": [
      "time-2"
    ]
  },
  {
    "id": "openjlpt-n5-tari-tari-suru",
    "islandId": "openjlpt-grammar",
    "pattern": "〜たり〜たりする",
    "jlptLevel": "N5",
    "connection": "動詞た形＋り＋動詞た形＋りする",
    "nuanceTags": [
      "例示"
    ],
    "meaningZh": "列舉代表性動作（時而…時而…）",
    "explanationZh": "「〜たり〜たりする」表示「列舉代表性動作（時而…時而…）」。接續：動詞た形＋り＋動詞た形＋りする。語氣標籤：例示。",
    "comparisonNote": "常見語氣與語域：例示",
    "restrictions": "",
    "examples": [
      {
        "japanese": "日曜日はそうじをしたり、洗濯をしたりします。",
        "furigana": "{日曜日|にちようび}はそうじをしたり、{洗濯|せんたく}をしたりします。",
        "chinese": "",
        "context": "例示"
      },
      {
        "japanese": "休みの日は本を読んだり、音楽を聞いたりします。",
        "furigana": "{休|やす}みの{日|ひ}は{本|ほん}を{読|よ}んだり、{音楽|おんがく}を{聞|き}いたりします。",
        "chinese": "",
        "context": "例示"
      },
      {
        "japanese": "夏休みは海で泳いだり、山に登ったりしました。",
        "furigana": "{夏休|なつやす}みは{海|うみ}で{泳|およ}いだり、{山|やま}に{登|のぼ}ったりしました。",
        "chinese": "",
        "context": "例示"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ta-koto-ga-aru",
    "islandId": "openjlpt-grammar",
    "pattern": "〜たことがある",
    "jlptLevel": "N5",
    "connection": "動詞た形＋ことがある",
    "nuanceTags": [
      "經驗"
    ],
    "meaningZh": "表示曾經有過的經驗（曾經…過）",
    "explanationZh": "「〜たことがある」表示曾經有過的經驗（曾經…過）。接續：動詞た形＋ことがある。語氣標籤：經驗。",
    "comparisonNote": "常見語氣與語域：經驗",
    "restrictions": "",
    "examples": [
      {
        "japanese": "富士山に登ったことがあります。",
        "furigana": "{富士山|ふじさん}に{登|のぼ}ったことがあります。",
        "chinese": "",
        "context": "經驗"
      },
      {
        "japanese": "日本の映画を見たことがありますか。",
        "furigana": "{日本|にほん}の{映画|えいが}を{見|み}たことがありますか。",
        "chinese": "",
        "context": "經驗"
      },
      {
        "japanese": "私は馬に乗ったことがありません。",
        "furigana": "{私|わたし}は{馬|うま}に{乗|の}ったことがありません。",
        "chinese": "",
        "context": "經驗"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-mae-ni",
    "islandId": "openjlpt-grammar",
    "pattern": "〜前に",
    "jlptLevel": "N5",
    "connection": "動詞辭書形＋前に／名詞＋の＋前に",
    "nuanceTags": [
      "時間",
      "順序"
    ],
    "meaningZh": "表示在某事之前（…之前）",
    "explanationZh": "「〜前に」表示在某事之前（…之前）。接續：動詞辭書形＋前に／名詞＋の＋前に。語氣標籤：時間・順序。",
    "comparisonNote": "常見語氣與語域：時間・順序",
    "restrictions": "",
    "examples": [
      {
        "japanese": "寝る前に歯をみがきます。",
        "furigana": "{寝|ね}る{前|まえ}に{歯|は}をみがきます。",
        "chinese": "",
        "context": "時間・順序"
      },
      {
        "japanese": "授業の前にコーヒーを飲みます。",
        "furigana": "{授業|じゅぎょう}の{前|まえ}にコーヒーを{飲|の}みます。",
        "chinese": "",
        "context": "時間・順序"
      },
      {
        "japanese": "3年前に日本へ来ました。",
        "furigana": "3{年|ねん}{前|まえ}に{日本|にほん}へ{来|き}ました。",
        "chinese": "",
        "context": "時間・順序"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ato-de",
    "islandId": "openjlpt-grammar",
    "pattern": "〜後で",
    "jlptLevel": "N5",
    "connection": "動詞た形＋後で／名詞＋の＋後で",
    "nuanceTags": [
      "時間",
      "順序"
    ],
    "meaningZh": "表示在某事之後（…之後）",
    "explanationZh": "「〜後で」表示在某事之後（…之後）。接續：動詞た形＋後で／名詞＋の＋後で。語氣標籤：時間・順序。",
    "comparisonNote": "常見語氣與語域：時間・順序",
    "restrictions": "",
    "examples": [
      {
        "japanese": "晩ご飯を食べた後で、散歩をします。",
        "furigana": "{晩|ばん}ご{飯|はん}を{食|た}べた{後|あと}で、{散歩|さんぽ}をします。",
        "chinese": "",
        "context": "時間・順序"
      },
      {
        "japanese": "仕事の後で、いっしょに飲みに行きませんか。",
        "furigana": "{仕事|しごと}の{後|あと}で、いっしょに{飲|の}みに{行|い}きませんか。",
        "chinese": "",
        "context": "時間・順序"
      },
      {
        "japanese": "テストが終わった後で、友達と遊びました。",
        "furigana": "テストが{終|お}わった{後|あと}で、{友達|ともだち}と{遊|あそ}びました。",
        "chinese": "",
        "context": "時間・順序"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-nagara",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ながら（同時）",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋ながら",
    "nuanceTags": [
      "同時"
    ],
    "meaningZh": "表示兩個動作同時進行（一邊…一邊…）",
    "explanationZh": "「〜ながら（同時）」表示兩個動作同時進行（一邊…一邊…）。接續：動詞ます形語幹＋ながら。語氣標籤：同時。",
    "comparisonNote": "常見語氣與語域：同時",
    "restrictions": "",
    "examples": [
      {
        "japanese": "音楽を聞きながら勉強します。",
        "furigana": "{音楽|おんがく}を{聞|き}きながら{勉強|べんきょう}します。",
        "chinese": "",
        "context": "同時"
      },
      {
        "japanese": "父はいつも新聞を読みながら朝ご飯を食べます。",
        "furigana": "{父|ちち}はいつも{新聞|しんぶん}を{読|よ}みながら{朝|あさ}ご{飯|はん}を{食|た}べます。",
        "chinese": "",
        "context": "同時"
      },
      {
        "japanese": "コーヒーを飲みながら話しましょう。",
        "furigana": "コーヒーを{飲|の}みながら{話|はな}しましょう。",
        "chinese": "",
        "context": "同時"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ni-iku",
    "islandId": "openjlpt-grammar",
    "pattern": "〜に行く",
    "jlptLevel": "N5",
    "connection": "動詞ます形語幹＋に行く／名詞＋に行く",
    "nuanceTags": [
      "目的"
    ],
    "meaningZh": "表示前往某地做某事（去…做…）",
    "explanationZh": "「〜に行く」表示前往某地做某事（去…做…）。接續：動詞ます形語幹＋に行く／名詞＋に行く。語氣標籤：目的。",
    "comparisonNote": "常見語氣與語域：目的",
    "restrictions": "",
    "examples": [
      {
        "japanese": "デパートへ服を買いに行きます。",
        "furigana": "デパートへ{服|ふく}を{買|か}いに{行|い}きます。",
        "chinese": "",
        "context": "目的"
      },
      {
        "japanese": "週末、海へ泳ぎに行きました。",
        "furigana": "{週末|しゅうまつ}、{海|うみ}へ{泳|およ}ぎに{行|い}きました。",
        "chinese": "",
        "context": "目的"
      },
      {
        "japanese": "友達がうちへ遊びに来ました。",
        "furigana": "{友達|ともだち}がうちへ{遊|あそ}びに{来|き}ました。",
        "chinese": "",
        "context": "目的"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ga-suki-ga-kirai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜が好き / 〜が嫌い",
    "jlptLevel": "N5",
    "connection": "名詞＋が好き／名詞＋が嫌い／動詞辭書形＋の＋が好き",
    "nuanceTags": [
      "情感"
    ],
    "meaningZh": "表示喜好或厭惡的對象（喜歡／討厭…）",
    "explanationZh": "「〜が好き / 〜が嫌い」表示喜好或厭惡的對象（喜歡／討厭…）。接續：名詞＋が好き／名詞＋が嫌い／動詞辭書形＋の＋が好き。語氣標籤：情感。",
    "comparisonNote": "常見語氣與語域：情感",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私は甘いものが好きです。",
        "furigana": "{私|わたし}は{甘|あま}いものが{好|す}きです。",
        "chinese": "",
        "context": "情感"
      },
      {
        "japanese": "弟は野菜が嫌いです。",
        "furigana": "{弟|おとうと}は{野菜|やさい}が{嫌|きら}いです。",
        "chinese": "",
        "context": "情感"
      },
      {
        "japanese": "母は料理をするのが好きです。",
        "furigana": "{母|はは}は{料理|りょうり}をするのが{好|す}きです。",
        "chinese": "",
        "context": "情感"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ga-jouzu-ga-heta",
    "islandId": "openjlpt-grammar",
    "pattern": "〜が上手 / 〜が下手",
    "jlptLevel": "N5",
    "connection": "名詞＋が上手／名詞＋が下手",
    "nuanceTags": [
      "能力"
    ],
    "meaningZh": "表示擅長或不擅長（擅長／不擅長…）",
    "explanationZh": "「〜が上手 / 〜が下手」表示擅長或不擅長（擅長／不擅長…）。接續：名詞＋が上手／名詞＋が下手。語氣標籤：能力。",
    "comparisonNote": "常見語氣與語域：能力",
    "restrictions": "",
    "examples": [
      {
        "japanese": "姉はピアノが上手です。",
        "furigana": "{姉|あね}はピアノが{上手|じょうず}です。",
        "chinese": "",
        "context": "能力"
      },
      {
        "japanese": "私は歌が下手です。",
        "furigana": "{私|わたし}は{歌|うた}が{下手|へた}です。",
        "chinese": "",
        "context": "能力"
      },
      {
        "japanese": "マイクさんは日本語が上手ですね。",
        "furigana": "マイクさんは{日本語|にほんご}が{上手|じょうず}ですね。",
        "chinese": "",
        "context": "能力"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ga-aru-ga-iru",
    "islandId": "openjlpt-grammar",
    "pattern": "〜がある / 〜がいる",
    "jlptLevel": "N5",
    "connection": "名詞＋がある／名詞＋がいる",
    "nuanceTags": [
      "狀態"
    ],
    "meaningZh": "表示存在或擁有（有…；ある 用於事物，いる 用於人或動物）",
    "explanationZh": "「〜がある / 〜がいる」表示存在或擁有（有…；ある 用於事物，いる 用於人或動物）。接續：名詞＋がある／名詞＋がいる。語氣標籤：狀態。",
    "comparisonNote": "常見語氣與語域：狀態",
    "restrictions": "",
    "examples": [
      {
        "japanese": "公園に大きい木があります。",
        "furigana": "{公園|こうえん}に{大|おお}きい{木|き}があります。",
        "chinese": "",
        "context": "狀態"
      },
      {
        "japanese": "私は妹が一人います。",
        "furigana": "{私|わたし}は{妹|いもうと}が{一人|ひとり}います。",
        "chinese": "",
        "context": "狀態"
      },
      {
        "japanese": "明日、日本語のテストがあります。",
        "furigana": "{明日|あした}、{日本語|にほんご}のテストがあります。",
        "chinese": "",
        "context": "狀態"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-kara-reason",
    "islandId": "openjlpt-grammar",
    "pattern": "〜から（原因）",
    "jlptLevel": "N5",
    "connection": "句子＋から",
    "nuanceTags": [
      "原因"
    ],
    "meaningZh": "表示原因或理由（因為…）",
    "explanationZh": "「〜から（原因）」表示原因或理由（因為…）。接續：句子＋から。語氣標籤：原因。",
    "comparisonNote": "常見語氣與語域：原因",
    "restrictions": "",
    "examples": [
      {
        "japanese": "今日は寒いから、コートを着ます。",
        "furigana": "{今日|きょう}は{寒|さむ}いから、コートを{着|き}ます。",
        "chinese": "",
        "context": "原因"
      },
      {
        "japanese": "時間がありませんから、タクシーで行きましょう。",
        "furigana": "{時間|じかん}がありませんから、タクシーで{行|い}きましょう。",
        "chinese": "",
        "context": "原因"
      },
      {
        "japanese": "「どうして休みましたか。」「頭が痛かったからです。」",
        "furigana": "「どうして{休|やす}みましたか。」「{頭|あたま}が{痛|いた}かったからです。」",
        "chinese": "",
        "context": "原因"
      }
    ],
    "relatedIds": [
      "n1-challenge-5",
      "reason-1"
    ]
  },
  {
    "id": "openjlpt-n5-ga-but",
    "islandId": "openjlpt-grammar",
    "pattern": "〜が（逆接）",
    "jlptLevel": "N5",
    "connection": "句子＋が",
    "nuanceTags": [
      "對比",
      "助詞"
    ],
    "meaningZh": "表示逆接（但是…）",
    "explanationZh": "「〜が（逆接）」表示逆接（但是…）。接續：句子＋が。語氣標籤：對比・助詞。",
    "comparisonNote": "常見語氣與語域：對比・助詞",
    "restrictions": "",
    "examples": [
      {
        "japanese": "この店は安いですが、あまりおいしくないです。",
        "furigana": "この{店|みせ}は{安|やす}いですが、あまりおいしくないです。",
        "chinese": "",
        "context": "對比・助詞"
      },
      {
        "japanese": "日本語は難しいですが、おもしろいです。",
        "furigana": "{日本語|にほんご}は{難|むずか}しいですが、おもしろいです。",
        "chinese": "",
        "context": "對比・助詞"
      },
      {
        "japanese": "すみませんが、ちょっと静かにしてください。",
        "furigana": "すみませんが、ちょっと{静|しず}かにしてください。",
        "chinese": "",
        "context": "對比・助詞"
      }
    ],
    "relatedIds": [
      "particle-2"
    ]
  },
  {
    "id": "openjlpt-n5-deshou",
    "islandId": "openjlpt-grammar",
    "pattern": "〜でしょう",
    "jlptLevel": "N5",
    "connection": "動詞常體／い形容詞／な形容詞／名詞＋でしょう",
    "nuanceTags": [
      "推測"
    ],
    "meaningZh": "表示推測或確認（大概…吧）",
    "explanationZh": "「〜でしょう」表示推測或確認（大概…吧）。接續：動詞常體／い形容詞／な形容詞／名詞＋でしょう。語氣標籤：推測。",
    "comparisonNote": "常見語氣與語域：推測",
    "restrictions": "",
    "examples": [
      {
        "japanese": "明日は雨が降るでしょう。",
        "furigana": "{明日|あした}は{雨|あめ}が{降|ふ}るでしょう。",
        "chinese": "",
        "context": "推測"
      },
      {
        "japanese": "山の上は寒いでしょう。",
        "furigana": "{山|やま}の{上|うえ}は{寒|さむ}いでしょう。",
        "chinese": "",
        "context": "推測"
      },
      {
        "japanese": "このかばん、かわいいでしょう？",
        "furigana": "このかばん、かわいいでしょう？",
        "chinese": "",
        "context": "推測"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ku-naru-ni-naru",
    "islandId": "openjlpt-grammar",
    "pattern": "〜くなる / 〜になる",
    "jlptLevel": "N5",
    "connection": "い形容詞く形＋なる／な形容詞＋になる／名詞＋になる",
    "nuanceTags": [
      "變化"
    ],
    "meaningZh": "表示狀態變化（變得…）",
    "explanationZh": "「〜くなる / 〜になる」表示狀態變化（變得…）。接續：い形容詞く形＋なる／な形容詞＋になる／名詞＋になる。語氣標籤：變化。",
    "comparisonNote": "常見語氣與語域：變化",
    "restrictions": "",
    "examples": [
      {
        "japanese": "あたたかくなりましたね。",
        "furigana": "あたたかくなりましたね。",
        "chinese": "",
        "context": "變化"
      },
      {
        "japanese": "部屋がきれいになりました。",
        "furigana": "{部屋|へや}がきれいになりました。",
        "chinese": "",
        "context": "變化"
      },
      {
        "japanese": "兄は来年、医者になります。",
        "furigana": "{兄|あに}は{来年|らいねん}、{医者|いしゃ}になります。",
        "chinese": "",
        "context": "變化"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ni-suru",
    "islandId": "openjlpt-grammar",
    "pattern": "〜にする（決定）",
    "jlptLevel": "N5",
    "connection": "名詞＋にする",
    "nuanceTags": [
      "決定"
    ],
    "meaningZh": "表示決定或選擇（就選…）",
    "explanationZh": "「〜にする（決定）」表示決定或選擇（就選…）。接續：名詞＋にする。語氣標籤：決定。",
    "comparisonNote": "常見語氣與語域：決定",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私はカレーにします。",
        "furigana": "{私|わたし}はカレーにします。",
        "chinese": "",
        "context": "決定"
      },
      {
        "japanese": "飲み物は何にしますか。",
        "furigana": "{飲|の}み{物|もの}は{何|なに}にしますか。",
        "chinese": "",
        "context": "決定"
      },
      {
        "japanese": "旅行は来月にしましょう。",
        "furigana": "{旅行|りょこう}は{来月|らいげつ}にしましょう。",
        "chinese": "",
        "context": "決定"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-mada-te-inai",
    "islandId": "openjlpt-grammar",
    "pattern": "まだ〜ていない",
    "jlptLevel": "N5",
    "connection": "まだ＋動詞て形＋いない／まだ＋動詞て形＋いません",
    "nuanceTags": [
      "否定",
      "完成"
    ],
    "meaningZh": "表示尚未完成（還沒…）",
    "explanationZh": "「まだ〜ていない」表示尚未完成（還沒…）。接續：まだ＋動詞て形＋いない／まだ＋動詞て形＋いません。語氣標籤：否定・完成。",
    "comparisonNote": "常見語氣與語域：否定・完成",
    "restrictions": "",
    "examples": [
      {
        "japanese": "まだ昼ご飯を食べていません。",
        "furigana": "まだ{昼|ひる}ご{飯|はん}を{食|た}べていません。",
        "chinese": "",
        "context": "否定・完成"
      },
      {
        "japanese": "「宿題はもうしましたか。」「いいえ、まだしていません。」",
        "furigana": "「{宿題|しゅくだい}はもうしましたか。」「いいえ、まだしていません。」",
        "chinese": "",
        "context": "否定・完成"
      },
      {
        "japanese": "電車はまだ来ていません。",
        "furigana": "{電車|でんしゃ}はまだ{来|き}ていません。",
        "chinese": "",
        "context": "否定・完成"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-mou-ta",
    "islandId": "openjlpt-grammar",
    "pattern": "もう〜た",
    "jlptLevel": "N5",
    "connection": "もう＋動詞た形／もう＋動詞ます形語幹＋ました",
    "nuanceTags": [
      "完成",
      "時間"
    ],
    "meaningZh": "表示已經完成（已經…了）",
    "explanationZh": "「もう〜た」表示已經完成（已經…了）。接續：もう＋動詞た形／もう＋動詞ます形語幹＋ました。語氣標籤：完成・時間。",
    "comparisonNote": "常見語氣與語域：完成・時間",
    "restrictions": "",
    "examples": [
      {
        "japanese": "「もう晩ご飯を食べましたか。」「はい、もう食べました。」",
        "furigana": "「もう{晩|ばん}ご{飯|はん}を{食|た}べましたか。」「はい、もう{食|た}べました。」",
        "chinese": "",
        "context": "完成・時間"
      },
      {
        "japanese": "妹はもう寝ました。",
        "furigana": "{妹|いもうと}はもう{寝|ね}ました。",
        "chinese": "",
        "context": "完成・時間"
      },
      {
        "japanese": "映画はもう始まりましたよ。",
        "furigana": "{映画|えいが}はもう{始|はじ}まりましたよ。",
        "chinese": "",
        "context": "完成・時間"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-amari-nai",
    "islandId": "openjlpt-grammar",
    "pattern": "あまり〜ない",
    "jlptLevel": "N5",
    "connection": "あまり＋動詞ない形／あまり＋い形容詞く形＋ない／あまり＋な形容詞＋じゃない",
    "nuanceTags": [
      "否定",
      "程度"
    ],
    "meaningZh": "表示程度不高（不太…）",
    "explanationZh": "「あまり〜ない」表示程度不高（不太…）。接續：あまり＋動詞ない形／あまり＋い形容詞く形＋ない／あまり＋な形容詞＋じゃない。語氣標籤：否定・程度。",
    "comparisonNote": "常見語氣與語域：否定・程度",
    "restrictions": "",
    "examples": [
      {
        "japanese": "私はあまりテレビを見ません。",
        "furigana": "{私|わたし}はあまりテレビを{見|み}ません。",
        "chinese": "",
        "context": "否定・程度"
      },
      {
        "japanese": "このりんごはあまり甘くないです。",
        "furigana": "このりんごはあまり{甘|あま}くないです。",
        "chinese": "",
        "context": "否定・程度"
      },
      {
        "japanese": "今日はあまり忙しくありません。",
        "furigana": "{今日|きょう}はあまり{忙|いそが}しくありません。",
        "chinese": "",
        "context": "否定・程度"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-zenzen-nai",
    "islandId": "openjlpt-grammar",
    "pattern": "全然〜ない",
    "jlptLevel": "N5",
    "connection": "全然＋動詞ない形／全然＋い形容詞く形＋ない／全然＋な形容詞＋じゃない",
    "nuanceTags": [
      "否定",
      "程度"
    ],
    "meaningZh": "表示完全否定（完全不…）",
    "explanationZh": "「全然〜ない」表示完全否定（完全不…）。接續：全然＋動詞ない形／全然＋い形容詞く形＋ない／全然＋な形容詞＋じゃない。語氣標籤：否定・程度。",
    "comparisonNote": "常見語氣與語域：否定・程度",
    "restrictions": "",
    "examples": [
      {
        "japanese": "この問題は全然わかりません。",
        "furigana": "この{問題|もんだい}は{全然|ぜんぜん}わかりません。",
        "chinese": "",
        "context": "否定・程度"
      },
      {
        "japanese": "今日は全然寒くないです。",
        "furigana": "{今日|きょう}は{全然|ぜんぜん}{寒|さむ}くないです。",
        "chinese": "",
        "context": "否定・程度"
      },
      {
        "japanese": "弟は全然勉強しません。",
        "furigana": "{弟|おとうと}は{全然|ぜんぜん}{勉強|べんきょう}しません。",
        "chinese": "",
        "context": "否定・程度"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-dake",
    "islandId": "openjlpt-grammar",
    "pattern": "〜だけ",
    "jlptLevel": "N5",
    "connection": "名詞＋だけ／動詞辭書形＋だけ",
    "nuanceTags": [
      "限定"
    ],
    "meaningZh": "表示限定（只有…）",
    "explanationZh": "「〜だけ」表示限定（只有…）。接續：名詞＋だけ／動詞辭書形＋だけ。語氣標籤：限定。",
    "comparisonNote": "常見語氣與語域：限定",
    "restrictions": "",
    "examples": [
      {
        "japanese": "財布に100円だけあります。",
        "furigana": "{財布|さいふ}に100{円|えん}だけあります。",
        "chinese": "",
        "context": "限定"
      },
      {
        "japanese": "朝はコーヒーだけ飲みます。",
        "furigana": "{朝|あさ}はコーヒーだけ{飲|の}みます。",
        "chinese": "",
        "context": "限定"
      },
      {
        "japanese": "日曜日だけ休みです。",
        "furigana": "{日曜日|にちようび}だけ{休|やす}みです。",
        "chinese": "",
        "context": "限定"
      }
    ],
    "relatedIds": [
      "extent-2"
    ]
  },
  {
    "id": "openjlpt-n5-kurai-gurai",
    "islandId": "openjlpt-grammar",
    "pattern": "〜くらい / 〜ぐらい（大約）",
    "jlptLevel": "N5",
    "connection": "名詞＋くらい／名詞＋ぐらい",
    "nuanceTags": [
      "數量",
      "程度"
    ],
    "meaningZh": "表示大約的數量或時間（大約…）",
    "explanationZh": "「〜くらい / 〜ぐらい（大約）」表示大約的數量或時間（大約…）。接續：名詞＋くらい／名詞＋ぐらい。語氣標籤：數量・程度。",
    "comparisonNote": "常見語氣與語域：數量・程度",
    "restrictions": "",
    "examples": [
      {
        "japanese": "駅まで歩いて10分ぐらいです。",
        "furigana": "{駅|えき}まで{歩|ある}いて10{分|ぷん}ぐらいです。",
        "chinese": "",
        "context": "數量・程度"
      },
      {
        "japanese": "毎日2時間くらい勉強します。",
        "furigana": "{毎日|まいにち}2{時間|じかん}くらい{勉強|べんきょう}します。",
        "chinese": "",
        "context": "數量・程度"
      },
      {
        "japanese": "このかばんは5000円ぐらいでした。",
        "furigana": "このかばんは5000{円|えん}ぐらいでした。",
        "chinese": "",
        "context": "數量・程度"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-goro",
    "islandId": "openjlpt-grammar",
    "pattern": "〜ごろ",
    "jlptLevel": "N5",
    "connection": "名詞＋ごろ",
    "nuanceTags": [
      "時間"
    ],
    "meaningZh": "表示大約的時間點（…左右）",
    "explanationZh": "「〜ごろ」表示大約的時間點（…左右）。接續：名詞＋ごろ。語氣標籤：時間。",
    "comparisonNote": "常見語氣與語域：時間",
    "restrictions": "",
    "examples": [
      {
        "japanese": "毎晩11時ごろ寝ます。",
        "furigana": "{毎晩|まいばん}11{時|じ}ごろ{寝|ね}ます。",
        "chinese": "",
        "context": "時間"
      },
      {
        "japanese": "4月ごろ、桜が咲きます。",
        "furigana": "4{月|がつ}ごろ、{桜|さくら}が{咲|さ}きます。",
        "chinese": "",
        "context": "時間"
      },
      {
        "japanese": "夕方6時ごろに家に帰ります。",
        "furigana": "{夕方|ゆうがた}6{時|じ}ごろに{家|いえ}に{帰|かえ}ります。",
        "chinese": "",
        "context": "時間"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-nani-mo-nai-dare-mo-nai",
    "islandId": "openjlpt-grammar",
    "pattern": "何も〜ない / 誰も〜ない",
    "jlptLevel": "N5",
    "connection": "何も＋動詞ない形／誰も＋動詞ない形",
    "nuanceTags": [
      "否定"
    ],
    "meaningZh": "全面否定（什麼都不…／誰都不…）",
    "explanationZh": "「何も〜ない / 誰も〜ない」表示「全面否定（什麼都不…／誰都不…）」。接續：何も＋動詞ない形／誰も＋動詞ない形。語氣標籤：否定。",
    "comparisonNote": "常見語氣與語域：否定",
    "restrictions": "",
    "examples": [
      {
        "japanese": "けさは何も食べませんでした。",
        "furigana": "けさは{何|なに}も{食|た}べませんでした。",
        "chinese": "",
        "context": "否定"
      },
      {
        "japanese": "教室にはだれもいません。",
        "furigana": "{教室|きょうしつ}にはだれもいません。",
        "chinese": "",
        "context": "否定"
      },
      {
        "japanese": "冷蔵庫の中には何もありません。",
        "furigana": "{冷蔵庫|れいぞうこ}の{中|なか}には{何|なに}もありません。",
        "chinese": "",
        "context": "否定"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-nani-ka-dare-ka-doko-ka",
    "islandId": "openjlpt-grammar",
    "pattern": "何か / 誰か / どこか",
    "jlptLevel": "N5",
    "connection": "疑問詞＋か",
    "nuanceTags": [
      "疑問"
    ],
    "meaningZh": "表示不定（某物／某人／某處）",
    "explanationZh": "「何か / 誰か / どこか」表示不定（某物／某人／某處）。接續：疑問詞＋か。語氣標籤：疑問。",
    "comparisonNote": "常見語氣與語域：疑問",
    "restrictions": "",
    "examples": [
      {
        "japanese": "何か飲みますか。",
        "furigana": "{何|なに}か{飲|の}みますか。",
        "chinese": "",
        "context": "疑問"
      },
      {
        "japanese": "だれか来ましたよ。",
        "furigana": "だれか{来|き}ましたよ。",
        "chinese": "",
        "context": "疑問"
      },
      {
        "japanese": "夏休みにどこかへ行きましたか。",
        "furigana": "{夏休|なつやす}みにどこかへ{行|い}きましたか。",
        "chinese": "",
        "context": "疑問"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-kore-sore-are-dore",
    "islandId": "openjlpt-grammar",
    "pattern": "これ / それ / あれ / どれ",
    "jlptLevel": "N5",
    "connection": "これ／それ／あれ／どれ",
    "nuanceTags": [
      "指示"
    ],
    "meaningZh": "指示代名詞（這個／那個／那個（遠方）／哪個）",
    "explanationZh": "「これ / それ / あれ / どれ」表示「指示代名詞（這個／那個／那個（遠方）／哪個）」。接續：これ／それ／あれ／どれ。語氣標籤：指示。",
    "comparisonNote": "常見語氣與語域：指示",
    "restrictions": "",
    "examples": [
      {
        "japanese": "これは私の辞書です。",
        "furigana": "これは{私|わたし}の{辞書|じしょ}です。",
        "chinese": "",
        "context": "指示"
      },
      {
        "japanese": "それは何ですか。",
        "furigana": "それは{何|なに}ですか。",
        "chinese": "",
        "context": "指示"
      },
      {
        "japanese": "「あなたのかさはどれですか。」「あれです。」",
        "furigana": "「あなたのかさはどれですか。」「あれです。」",
        "chinese": "",
        "context": "指示"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-kono-sono-ano-dono",
    "islandId": "openjlpt-grammar",
    "pattern": "この / その / あの / どの",
    "jlptLevel": "N5",
    "connection": "この／その／あの／どの＋名詞",
    "nuanceTags": [
      "指示"
    ],
    "meaningZh": "連體指示詞（這個／那個／那個（遠方）／哪個）",
    "explanationZh": "「この / その / あの / どの」表示「連體指示詞（這個／那個／那個（遠方）／哪個）」。接續：この／その／あの／どの＋名詞。語氣標籤：指示。",
    "comparisonNote": "常見語氣與語域：指示",
    "restrictions": "",
    "examples": [
      {
        "japanese": "このケーキはおいしいです。",
        "furigana": "このケーキはおいしいです。",
        "chinese": "",
        "context": "指示"
      },
      {
        "japanese": "その本はだれのですか。",
        "furigana": "その{本|ほん}はだれのですか。",
        "chinese": "",
        "context": "指示"
      },
      {
        "japanese": "「どの人が先生ですか。」「あの人です。」",
        "furigana": "「どの{人|ひと}が{先生|せんせい}ですか。」「あの{人|ひと}です。」",
        "chinese": "",
        "context": "指示"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-koko-soko-asoko-doko",
    "islandId": "openjlpt-grammar",
    "pattern": "ここ / そこ / あそこ / どこ",
    "jlptLevel": "N5",
    "connection": "ここ／そこ／あそこ／どこ",
    "nuanceTags": [
      "指示"
    ],
    "meaningZh": "指示場所（這裡／那裡／那裡（遠方）／哪裡）",
    "explanationZh": "「ここ / そこ / あそこ / どこ」表示「指示場所（這裡／那裡／那裡（遠方）／哪裡）」。接續：ここ／そこ／あそこ／どこ。語氣標籤：指示。",
    "comparisonNote": "常見語氣與語域：指示",
    "restrictions": "",
    "examples": [
      {
        "japanese": "ここは私の学校です。",
        "furigana": "ここは{私|わたし}の{学校|がっこう}です。",
        "chinese": "",
        "context": "指示"
      },
      {
        "japanese": "トイレはあそこです。",
        "furigana": "トイレはあそこです。",
        "chinese": "",
        "context": "指示"
      },
      {
        "japanese": "すみません、駅はどこですか。",
        "furigana": "すみません、{駅|えき}はどこですか。",
        "chinese": "",
        "context": "指示"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-ku-nai-katta-ku-nakatta",
    "islandId": "openjlpt-grammar",
    "pattern": "〜くない / 〜かった / 〜くなかった",
    "jlptLevel": "N5",
    "connection": "い形容詞語幹＋くない／い形容詞語幹＋かった／い形容詞語幹＋くなかった",
    "nuanceTags": [
      "活用",
      "否定",
      "時態"
    ],
    "meaningZh": "い形容詞的否定與過去變化（不…／…了／當時不…）",
    "explanationZh": "「〜くない / 〜かった / 〜くなかった」表示「い形容詞的否定與過去變化（不…／…了／當時不…）」。接續：い形容詞語幹＋くない／い形容詞語幹＋かった／い形容詞語幹＋くなかった。語氣標籤：活用・否定・時態。",
    "comparisonNote": "常見語氣與語域：活用・否定・時態",
    "restrictions": "",
    "examples": [
      {
        "japanese": "この部屋はあまり広くないです。",
        "furigana": "この{部屋|へや}はあまり{広|ひろ}くないです。",
        "chinese": "",
        "context": "活用・否定・時態"
      },
      {
        "japanese": "きのうのテストは難しかったです。",
        "furigana": "きのうのテストは{難|むずか}しかったです。",
        "chinese": "",
        "context": "活用・否定・時態"
      },
      {
        "japanese": "先週見た映画はおもしろくなかったです。",
        "furigana": "{先週|せんしゅう}{見|み}た{映画|えいが}はおもしろくなかったです。",
        "chinese": "",
        "context": "活用・否定・時態"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-na-na-adjective",
    "islandId": "openjlpt-grammar",
    "pattern": "〜な（な形容詞）",
    "jlptLevel": "N5",
    "connection": "な形容詞＋な＋名詞／な形容詞＋です／な形容詞＋ではありません／な形容詞＋でした",
    "nuanceTags": [
      "活用"
    ],
    "meaningZh": "な形容詞接名詞時加「な」，句尾用「です」或「だ」",
    "explanationZh": "「〜な（な形容詞）」表示「な形容詞接名詞時加「な」，句尾用「です」或「だ」」。接續：な形容詞＋な＋名詞／な形容詞＋です／な形容詞＋ではありません／な形容詞＋でした。語氣標籤：活用。",
    "comparisonNote": "常見語氣與語域：活用",
    "restrictions": "",
    "examples": [
      {
        "japanese": "京都は有名な町です。",
        "furigana": "{京都|きょうと}は{有名|ゆうめい}な{町|まち}です。",
        "chinese": "",
        "context": "活用"
      },
      {
        "japanese": "きのうは暇でした。",
        "furigana": "きのうは{暇|ひま}でした。",
        "chinese": "",
        "context": "活用"
      },
      {
        "japanese": "この部屋はあまり静かではありません。",
        "furigana": "この{部屋|へや}はあまり{静|しず}かではありません。",
        "chinese": "",
        "context": "活用"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-kute-de",
    "islandId": "openjlpt-grammar",
    "pattern": "〜くて / 〜で",
    "jlptLevel": "N5",
    "connection": "い形容詞く形＋て／な形容詞＋で／名詞＋で",
    "nuanceTags": [
      "追加",
      "活用"
    ],
    "meaningZh": "連接形容詞或名詞（…而且…）",
    "explanationZh": "「〜くて / 〜で」表示「連接形容詞或名詞（…而且…）」。接續：い形容詞く形＋て／な形容詞＋で／名詞＋で。語氣標籤：追加・活用。",
    "comparisonNote": "常見語氣與語域：追加・活用",
    "restrictions": "",
    "examples": [
      {
        "japanese": "この店は安くておいしいです。",
        "furigana": "この{店|みせ}は{安|やす}くておいしいです。",
        "chinese": "",
        "context": "追加・活用"
      },
      {
        "japanese": "私の町は静かできれいです。",
        "furigana": "{私|わたし}の{町|まち}は{静|しず}かできれいです。",
        "chinese": "",
        "context": "追加・活用"
      },
      {
        "japanese": "兄は大学生で、妹は高校生です。",
        "furigana": "{兄|あに}は{大学生|だいがくせい}で、{妹|いもうと}は{高校生|こうこうせい}です。",
        "chinese": "",
        "context": "追加・活用"
      }
    ],
    "relatedIds": []
  },
  {
    "id": "openjlpt-n5-to-iu-named",
    "islandId": "openjlpt-grammar",
    "pattern": "〜という（名稱）",
    "jlptLevel": "N5",
    "connection": "名詞＋という＋名詞",
    "nuanceTags": [
      "引用"
    ],
    "meaningZh": "表示名稱（叫做…）",
    "explanationZh": "「〜という（名稱）」表示名稱（叫做…）。接續：名詞＋という＋名詞。語氣標籤：引用。",
    "comparisonNote": "常見語氣與語域：引用",
    "restrictions": "",
    "examples": [
      {
        "japanese": "これは「すきやき」という料理です。",
        "furigana": "これは「すきやき」という{料理|りょうり}です。",
        "chinese": "",
        "context": "引用"
      },
      {
        "japanese": "「さくら」という店でアルバイトをしています。",
        "furigana": "「さくら」という{店|みせ}でアルバイトをしています。",
        "chinese": "",
        "context": "引用"
      },
      {
        "japanese": "山田さんという人から電話がありました。",
        "furigana": "{山田|やまだ}さんという{人|ひと}から{電話|でんわ}がありました。",
        "chinese": "",
        "context": "引用"
      }
    ],
    "relatedIds": []
  }
];
