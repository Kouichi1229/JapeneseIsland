import type { GrammarItem } from '../../types';

/**
 * 沖繩旅行島八關對應的旅遊日語文法點。
 * 每通關一次就呼叫 markGrammar(grammarId)，讓文法圖鑑的沖繩島計數增加。
 */
export const grammars: GrammarItem[] = [
  {
    id: 'okinawa-1',
    islandId: 'okinawa-island',
    pattern: '〜で来ました',
    jlptLevel: 'N5',
    connection: '名詞（目的・手段）＋で＋来ました',
    nuanceTags: ['旅遊目的', '來訪手段'],
    explanationZh: '用「で」說明來訪的目的或交通手段，常見於入境審查。',
    comparisonNote: '「観光で来ました」是「我來觀光的」；「電車で来ました」則是「我搭電車來的」。',
    examples: [
      {
        japanese: '観光で来ました。',
        chinese: '我是來觀光的。',
        context: '海關入境審查',
      },
    ],
    relatedIds: ['particle-3'],
  },
  {
    id: 'okinawa-2',
    islandId: 'okinawa-island',
    pattern: '〜まで行きたいです',
    jlptLevel: 'N5',
    connection: '場所＋まで＋行きたいです',
    nuanceTags: ['目的地', '希望'],
    explanationZh: '用「まで」指出目的地，再用「〜たいです」表達希望前往。',
    comparisonNote: '「まで」強調到某個地點的範圍；「に」則較單純標記到達點。',
    examples: [
      {
        japanese: '那覇空港まで行きたいです。',
        chinese: '我想去那霸機場。',
        context: '車站問路',
      },
    ],
    relatedIds: ['particle-3'],
  },
  {
    id: 'okinawa-3',
    islandId: 'okinawa-island',
    pattern: '〜をお願いします',
    jlptLevel: 'N5',
    connection: '名詞＋を＋お願いします',
    nuanceTags: ['禮貌請求'],
    explanationZh: '把希望對方協助的事項放在「を」前面，是旅行中很實用的禮貌請求句。',
    comparisonNote: '「ください」偏向直接索取物品；「お願いします」可用在手續、服務與各種請求。',
    examples: [
      {
        japanese: 'チェックインをお願いします。',
        chinese: '我要辦理入住。',
        context: '民宿櫃台',
      },
    ],
    relatedIds: ['keigo-2'],
  },
  {
    id: 'okinawa-4',
    islandId: 'okinawa-island',
    pattern: '〜を一つください',
    jlptLevel: 'N5',
    connection: '名詞＋を＋数量詞＋ください',
    nuanceTags: ['點餐', '數量'],
    explanationZh: '點餐或購物時，用「數量詞＋ください」明確說出想要的份數。',
    comparisonNote: '「一つ」是一份；依物品形狀也可換成「一杯」「一枚」「一本」。',
    examples: [
      {
        japanese: '沖縄そばを一つください。',
        chinese: '請給我一份沖繩麵。',
        context: '沖繩麵店點餐',
      },
    ],
    relatedIds: ['particle-4'],
  },
  {
    id: 'okinawa-5',
    islandId: 'okinawa-island',
    pattern: '〜を二つください',
    jlptLevel: 'N5',
    connection: '名詞＋を＋数量詞＋ください',
    nuanceTags: ['購物', '數量'],
    explanationZh: '購買伴手禮時，用「二つ」說出數量，再用「ください」請店員結帳。',
    comparisonNote: '「二つ」是兩個；若要指定不同物品，可說「これとそれを一つずつください」。',
    examples: [
      {
        japanese: 'これを二つください。',
        chinese: '請給我兩個這個。',
        context: '國際通伴手禮店',
      },
    ],
    relatedIds: ['particle-4'],
  },
  {
    id: 'okinawa-6',
    islandId: 'okinawa-island',
    pattern: '〜はどこですか',
    jlptLevel: 'N5',
    connection: '名詞＋は＋どこですか',
    nuanceTags: ['問路', '疑問詞'],
    explanationZh: '用「は」提示想找的地點，再用「どこですか」詢問位置。',
    comparisonNote: '「駅はどこですか」重點在車站；「駅がどこですか」則較偏向新資訊的焦點。',
    examples: [
      {
        japanese: 'すみません、駅はどこですか。',
        chinese: '不好意思，車站在哪裡？',
        context: '壺屋通問路',
      },
    ],
    relatedIds: ['particle-1'],
  },
  {
    id: 'okinawa-7',
    islandId: 'okinawa-island',
    pattern: '〜てもいいですか',
    jlptLevel: 'N4',
    connection: '動詞て形＋もいいですか',
    nuanceTags: ['請求許可'],
    explanationZh: '把動詞改成て形再加上「もいいですか」，禮貌地詢問是否可以做某事。',
    comparisonNote: '「てもいいですか」是請求許可；「てください」則是請對方做某事。',
    examples: [
      {
        japanese: '写真を撮ってもいいですか。',
        chinese: '可以拍照嗎？',
        context: '星砂海灘觀光',
      },
    ],
    relatedIds: ['verb-4'],
  },
  {
    id: 'okinawa-8',
    islandId: 'okinawa-island',
    pattern: 'お世話になりました',
    jlptLevel: 'N4',
    connection: '固定句',
    nuanceTags: ['道別', '感謝'],
    explanationZh: '離開民宿或受人照顧後的道別句，表達「承蒙您照顧了」。',
    comparisonNote: '對平輩可用「お世話になった」；對長輩或店主用「お世話になりました」較得體。',
    examples: [
      {
        japanese: 'お世話になりました。',
        chinese: '承蒙您照顧了。',
        context: '離開民宿時',
      },
    ],
    relatedIds: ['keigo-2'],
  },
];
