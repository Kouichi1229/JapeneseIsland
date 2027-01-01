/**
 * 弁天山鐘樓「108 除夜鐘・百八煩惱淨化」的題庫與煩惱詞（純資料）。
 *
 * 模式① 由住持出十題精華版：神社 vs 寺廟的日文文化常識＋108 煩惱情緒單字；
 * 模式② 玩家親手連敲，每一敲消散一個日文煩惱詞。兩張表都只有資料，
 * 出題流程與獎勵結算在 `features/culture/temple/engine/templeBellQuest.ts`。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

export type TempleBellQuizCategory = 'culture' | 'bonnou';

export interface TempleBellQuizOption {
  id: string;
  ja: string;
  zh: string;
  en: string;
}

export interface TempleBellQuizQuestion {
  id: string;
  category: TempleBellQuizCategory;
  /** 住持的日文提問。 */
  promptJa: string;
  promptZh: string;
  promptEn: string;
  options: TempleBellQuizOption[];
  answerId: string;
  /** 答錯時的提示：只說原因，不直接給答案。 */
  hintZh: string;
  hintEn: string;
  /** 這一題淨化掉的煩惱詞索引（對應 `TEMPLE_BONNOU_WORDS`）。 */
  bonnouJa: string;
}

/** 百八煩惱的日文情緒單字：模式② 每一敲隨機／依序消散一個。 */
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

export const TEMPLE_BELL_QUESTIONS: TempleBellQuizQuestion[] = [
  {
    id: 'torii-or-sanmon',
    category: 'culture',
    promptJa: '神社の入り口にある門はどれ？',
    promptZh: '神社的入口建築是哪一個？',
    promptEn: 'Which gate stands at the entrance of a shrine?',
    options: [
      { id: 'a', ja: '鳥居', zh: '鳥居', en: 'torii gate' },
      { id: 'b', ja: '山門', zh: '山門', en: 'sanmon gate' },
      { id: 'c', ja: '仁王門', zh: '仁王門', en: 'niomon gate' },
      { id: 'd', ja: '楼門', zh: '樓門', en: 'romon gate' },
    ],
    answerId: 'a',
    hintZh: '朱紅色的木構、沒有門扉的才是神社入口。',
    hintEn: 'The vermilion timber frame with no door leaves belongs to a shrine.',
    bonnouJa: '迷い',
  },
  {
    id: 'sanmon-etiquette',
    category: 'culture',
    promptJa: 'お寺の山門をくぐるとき、してはいけないことは？',
    promptZh: '跨過寺廟山門時，哪件事不可以做？',
    promptEn: 'What should you avoid when passing through a temple gate?',
    options: [
      { id: 'a', ja: '軽く一礼する', zh: '輕輕一禮', en: 'Bowing slightly' },
      { id: 'b', ja: '敷居を踏む', zh: '踩在門檻上', en: 'Stepping on the threshold' },
      { id: 'c', ja: '参道の端を歩く', zh: '靠參道兩側走', en: 'Walking along the edge of the path' },
      { id: 'd', ja: '帽子を取る', zh: '脫下帽子', en: 'Taking off your hat' },
    ],
    answerId: 'b',
    hintZh: '門檻（敷居）被視為神聖的界線，要跨過去。',
    hintEn: 'The wooden threshold marks a sacred boundary, so you step over it.',
    bonnouJa: '焦り',
  },
  {
    id: 'temple-worship',
    category: 'culture',
    promptJa: 'お寺での参拝の作法は？',
    promptZh: '在寺廟參拜的作法是什麼？',
    promptEn: 'What is the correct way to worship at a temple?',
    options: [
      { id: 'a', ja: '二拝二拍手一拝', zh: '二拜二拍手一拜', en: 'Two bows, two claps, one bow' },
      { id: 'b', ja: '合掌して静かに一礼', zh: '合掌後靜靜一禮', en: 'Palms together in one silent bow' },
      { id: 'c', ja: '四拍手', zh: '拍手四次', en: 'Four claps' },
      { id: 'd', ja: '柏手を三回', zh: '拍手三次', en: 'Three claps' },
    ],
    answerId: 'b',
    hintZh: '拍手（柏手）是神社的作法，寺廟不拍手。',
    hintEn: 'Clapping belongs to shrine worship, so temples keep the palms still.',
    bonnouJa: '執着',
  },
  {
    id: 'kashiwade',
    category: 'culture',
    promptJa: '神社で打つ手のことを何という？',
    promptZh: '在神社拍的掌叫什麼？',
    promptEn: 'What is the clap called at a shrine?',
    options: [
      { id: 'a', ja: '柏手', zh: '柏手', en: 'kashiwade' },
      { id: 'b', ja: '合掌', zh: '合掌', en: 'gassho' },
      { id: 'c', ja: '数珠', zh: '念珠', en: 'prayer beads' },
      { id: 'd', ja: '読経', zh: '誦經', en: 'sutra chanting' },
    ],
    answerId: 'a',
    hintZh: '「かしわで」是神社參拜的拍手名稱。',
    hintEn: 'Kashiwade is the Japanese name for the shrine clap.',
    bonnouJa: '嫉妬',
  },
  {
    id: 'bonnou-mayoi',
    category: 'bonnou',
    promptJa: '「迷い」の意味は？',
    promptZh: '「迷い」是什麼意思？',
    promptEn: 'What does 「迷い」 mean?',
    options: [
      { id: 'a', ja: '迷惘、猶豫', zh: '迷惘、猶豫', en: 'being lost or undecided' },
      { id: 'b', ja: '大喜び', zh: '非常開心', en: 'great joy' },
      { id: 'c', ja: '満腹', zh: '吃得很飽', en: 'being full' },
      { id: 'd', ja: '早起き', zh: '早起', en: 'rising early' },
    ],
    answerId: 'a',
    hintZh: '動詞「迷う」的名詞形，指心裡拿不定主意。',
    hintEn: 'The noun form of the verb mayou — not knowing which way to go.',
    bonnouJa: '迷い',
  },
  {
    id: 'bonnou-aseri',
    category: 'bonnou',
    promptJa: '「焦り」の意味は？',
    promptZh: '「焦り」是什麼意思？',
    promptEn: 'What does 「焦り」 mean?',
    options: [
      { id: 'a', ja: '焦躁、著急', zh: '焦躁、著急', en: 'impatience and hurry' },
      { id: 'b', ja: '熟睡', zh: '熟睡', en: 'deep sleep' },
      { id: 'c', ja: '感謝', zh: '感謝', en: 'gratitude' },
      { id: 'd', ja: '静寂', zh: '寂靜', en: 'stillness' },
    ],
    answerId: 'a',
    hintZh: '動詞「焦る」的名詞形，心裡急著想快點完成。',
    hintEn: 'The noun form of the verb aseru — rushing because you cannot wait.',
    bonnouJa: '焦り',
  },
  {
    id: 'bonnou-shuuchaku',
    category: 'bonnou',
    promptJa: '「執着」の意味は？',
    promptZh: '「執着」是什麼意思？',
    promptEn: 'What does 「執着」 mean?',
    options: [
      { id: 'a', ja: '執著、放不下', zh: '執著、放不下', en: 'clinging attachment' },
      { id: 'b', ja: '手放すこと', zh: '放下', en: 'letting go' },
      { id: 'c', ja: '散歩', zh: '散步', en: 'taking a walk' },
      { id: 'd', ja: '料理', zh: '做菜', en: 'cooking' },
    ],
    answerId: 'a',
    hintZh: '佛教用語之一，指對某件事緊抓不放。',
    hintEn: 'A Buddhist term for holding on to something and refusing to release it.',
    bonnouJa: '執着',
  },
  {
    id: 'bonnou-shitto',
    category: 'bonnou',
    promptJa: '「嫉妬」の意味は？',
    promptZh: '「嫉妬」是什麼意思？',
    promptEn: 'What does 「嫉妬」 mean?',
    options: [
      { id: 'a', ja: '嫉妒', zh: '嫉妒', en: 'jealousy' },
      { id: 'b', ja: '尊敬', zh: '尊敬', en: 'respect' },
      { id: 'c', ja: '空腹', zh: '肚子餓', en: 'hunger' },
      { id: 'd', ja: '睡魔', zh: '睡意', en: 'sleepiness' },
    ],
    answerId: 'a',
    hintZh: '看到別人比自己好時，心裡酸澀的那種情緒。',
    hintEn: 'The sour feeling when someone else seems better off than you.',
    bonnouJa: '嫉妬',
  },
  {
    id: 'bonnou-namake',
    category: 'bonnou',
    promptJa: '「怠け心」の意味は？',
    promptZh: '「怠け心」是什麼意思？',
    promptEn: 'What does 「怠け心」 mean?',
    options: [
      { id: 'a', ja: '惰性、懶散的心', zh: '惰性、懶散的心', en: 'a lazy, sluggish heart' },
      { id: 'b', ja: '向上心', zh: '上進心', en: 'the will to improve' },
      { id: 'c', ja: '好奇心', zh: '好奇心', en: 'curiosity' },
      { id: 'd', ja: '正義感', zh: '正義感', en: 'a sense of justice' },
    ],
    answerId: 'a',
    hintZh: '「怠ける（偷懶）」加上「心」，就是不想動的那顆心。',
    hintEn: 'Namakeru means to slack off; adding kokoro makes it the heart that will not move.',
    bonnouJa: '怠け心',
  },
  {
    id: 'joya-no-kane',
    category: 'culture',
    promptJa: '除夜の鐘は全部で何回つく？',
    promptZh: '除夜之鐘總共要敲幾下？',
    promptEn: 'How many strokes are rung for the New Year bell?',
    options: [
      { id: 'a', ja: '48 回', zh: '48 下', en: '48 strokes' },
      { id: 'b', ja: '88 回', zh: '88 下', en: '88 strokes' },
      { id: 'c', ja: '108 回', zh: '108 下', en: '108 strokes' },
      { id: 'd', ja: '365 回', zh: '365 下', en: '365 strokes' },
    ],
    answerId: 'c',
    hintZh: '一百零八煩惱的數目，也是除夜鐘的次數。',
    hintEn: 'It matches the number of worldly worries: one hundred and eight.',
    bonnouJa: '虚無',
  },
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
  finalStrikeZh: '第 108 下・新年祝福',
  finalStrikeEn: 'Stroke 108 — New Year blessing',
} as const;

export function templeBellQuestion(index: number): TempleBellQuizQuestion {
  return TEMPLE_BELL_QUESTIONS[Math.min(Math.max(index, 0), TEMPLE_BELL_QUESTIONS.length - 1)];
}

/** 依索引取煩惱詞；超出長度時循環，連敲 108 下也不會出現空白。 */
export function templeBonnouWord(index: number): { ja: string; zh: string; en: string } {
  const count = TEMPLE_BONNOU_WORDS.length;
  const safe = ((Math.trunc(index) % count) + count) % count;
  return TEMPLE_BONNOU_WORDS[safe];
}

export function templeBonnouWordByJa(ja: string): { ja: string; zh: string; en: string } | null {
  return TEMPLE_BONNOU_WORDS.find((word) => word.ja === ja) ?? null;
}
