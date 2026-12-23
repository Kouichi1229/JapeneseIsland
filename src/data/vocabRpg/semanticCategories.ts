import type { VocabRpgWord } from './types';

/**
 * 單字語意分類：例句填空題靠它挑出「放進句子明顯不合邏輯」的干擾項。
 *
 * 時間詞（今日／明日／昨日／毎日…）最容易讓同一個句型同時成立，
 * 因此例句填空一律排除與正解同類別的單字。
 */
export type VocabSemanticCategory =
  | 'time'
  | 'person'
  | 'place'
  | 'food'
  | 'vehicle'
  | 'nature'
  | 'body'
  | 'object'
  | 'color'
  | 'action'
  | 'activity'
  | 'adjective'
  | 'other';

const CATEGORY_WORDS: Record<VocabSemanticCategory, readonly string[]> = {
  time: [
    '今', '今日', '明日', 'あした', '昨日', 'きのう', '毎日', '毎朝', '毎晩',
    '朝', '昼', '夜', '夕方', '今朝', '今週', '来週', '先週', '来月', '先月',
    '今年', '去年', '来年', '午前', '午後', '週末', '時間', '時', '分',
  ],
  person: ['私', '人', '友達', '家族', '先生', '学生'],
  place: ['学校', '会社', '国', '日本', '部屋', '家', '店', '駅', '道', '橋', '城'],
  food: ['水', 'お茶', 'ご飯', '肉', '魚', '野菜', '果物', '卵', '牛乳', 'パン', '飴'],
  vehicle: ['電車', '車'],
  nature: ['雨', '雪', '風', '空', '海', '山', '川', '花', '木'],
  body: ['鼻', '手', '足', '目', '耳', '口', '頭', '体', '髪'],
  object: ['箸', '紙', '名前'],
  color: ['白', '黒', '赤', '青'],
  action: [
    '食べる', '飲む', '見る', '聞く', '話す', '読む', '書く', '買う', '行く',
    '来る', '帰る', '起きる', '寝る', '働く', '休む', '会う', '合う', '取る',
    '撮る', '待つ',
  ],
  activity: ['勉強', '仕事'],
  adjective: [
    '大きい', '小さい', '新しい', '古い', '高い', '安い', '暑い', '寒い',
    '楽しい', '難しい', '簡単', '静か', '元気', '上手', '好き',
  ],
  other: [],
};

const CATEGORY_LOOKUP: Map<string, VocabSemanticCategory> = (() => {
  const map = new Map<string, VocabSemanticCategory>();
  for (const [category, words] of Object.entries(CATEGORY_WORDS) as [VocabSemanticCategory, readonly string[]][]) {
    for (const word of words) map.set(word, category);
  }
  return map;
})();

/** 時間詞表：即使題庫日後擴充，也能直接判斷是否屬於時間語意。 */
export const TIME_WORD_SURFACES: ReadonlySet<string> = new Set(CATEGORY_WORDS.time);

export function semanticCategoryOf(word: VocabRpgWord): VocabSemanticCategory {
  return CATEGORY_LOOKUP.get(word.word) ?? 'other';
}

export function isTimeWord(word: VocabRpgWord): boolean {
  return semanticCategoryOf(word) === 'time';
}
