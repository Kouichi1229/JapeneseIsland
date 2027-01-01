/**
 * 弁天山鐘樓「108 除夜鐘・百八煩惱淨化」的規則、煩惱詞與題庫窗口（純資料）。
 *
 * 隨機題庫本體在 `./templeBellQuestions`，出題流程與獎勵結算在
 * `features/culture/temple/engine/templeBellQuest.ts`。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

export {
  TEMPLE_BELL_QUESTION_POOL as TEMPLE_BELL_QUESTIONS,
  TEMPLE_BELL_QUESTION_POOL,
  templeBellPoolQuestion,
  type TempleBellQuizCategory,
  type TempleBellQuizOption,
  type TempleBellQuizQuestion,
} from './templeBellQuestions';

/** 百八煩惱的日文情緒單字：模式② 每一敲依序消散一個，答對題目也會消散對應的煩惱。 */
export const TEMPLE_BONNOU_WORDS: ReadonlyArray<{ ja: string; zh: string; en: string }> = [
  { ja: '迷い', zh: '迷惘', en: 'being lost' },
  { ja: '焦り', zh: '焦躁', en: 'impatience' },
  { ja: '執着', zh: '執著', en: 'attachment' },
  { ja: '嫉妬', zh: '嫉妒', en: 'jealousy' },
  { ja: '怠け心', zh: '惰性', en: 'laziness' },
  { ja: '怒り', zh: '憤怒', en: 'anger' },
  { ja: '悲しみ', zh: '悲傷', en: 'sorrow' },
  { ja: '不安', zh: '不安', en: 'anxiety' },
  { ja: '後悔', zh: '後悔', en: 'regret' },
  { ja: '孤独', zh: '孤獨', en: 'loneliness' },
  { ja: '貪欲', zh: '貪欲', en: 'greed' },
  { ja: '憎しみ', zh: '憎恨', en: 'hatred' },
  { ja: '疑い', zh: '猜疑', en: 'doubt' },
  { ja: '慢心', zh: '自滿', en: 'conceit' },
  { ja: '虚栄', zh: '虛榮', en: 'vanity' },
  { ja: '見栄', zh: '愛面子', en: 'showing off' },
  { ja: '我執', zh: '我執', en: 'self-centredness' },
  { ja: '恐れ', zh: '恐懼', en: 'fear' },
  { ja: '欲張り', zh: '貪心', en: 'grasping' },
  { ja: '八つ当たり', zh: '遷怒', en: 'venting at others' },
  { ja: 'ひがみ', zh: '偏執', en: 'bitterness' },
  { ja: '物憂さ', zh: '倦怠', en: 'listlessness' },
  { ja: '苛立ち', zh: '煩躁', en: 'irritation' },
  { ja: '照れ', zh: '害臊', en: 'embarrassment' },
  { ja: '虚無', zh: '空虛', en: 'emptiness' },
];

/** 除夜鐘的規則與獎勵（3D 動畫、面板與測試共用）。 */
export const TEMPLE_BELL = {
  /** 除夜鐘總次數。 */
  total: 108,
  /** 十題精華版答完後推進到的進度：最後一下留給玩家親手敲。 */
  quizTarget: 107,
  /** 模式② 親手連敲的目標次數。 */
  handTarget: 108,
  /** 親手連敲達成時發放的旅行金幣。 */
  handRewardCoins: 108,
  /** 每答對一題撞鐘的間隔（毫秒），讓 3D 動畫有時間播完。 */
  strikeCooldownMs: 260,
  titleZh: '🔔 除夜苦行僧・百八達成',
  titleEn: '🔔 New Year Ascetic — 108 Complete',
  finalStrikeZh: '親手敲響第 108 響新年鐘聲',
  finalStrikeEn: 'Ring the 108th New Year bell yourself',
} as const;

/** 依索引取煩惱詞；超出長度時循環，連敲 108 下也不會出現空白。 */
export function templeBonnouWord(index: number): { ja: string; zh: string; en: string } {
  const count = TEMPLE_BONNOU_WORDS.length;
  const safe = ((Math.trunc(index) % count) + count) % count;
  return TEMPLE_BONNOU_WORDS[safe];
}

export function templeBonnouWordByJa(ja: string): { ja: string; zh: string; en: string } | null {
  return TEMPLE_BONNOU_WORDS.find((word) => word.ja === ja) ?? null;
}
