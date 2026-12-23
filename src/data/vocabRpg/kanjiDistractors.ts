import type { VocabRpgWord } from './types';

/**
 * 漢字誘答索引：Boss 戰要以「同音」與「相似漢字」產生高品質的錯誤選項，
 * 而不是隨機抽三個字。索引完全由 10 個字彙池建立，不引入外部資料。
 */

/** 形近字群組（部分字不在 N5 100 詞內也保留，未來章節可直接擴充）。 */
export const SIMILAR_KANJI_GROUPS: readonly (readonly string[])[] = [
  ['千', '干', '十'],
  ['未', '末', '本'],
  ['犬', '大', '太'],
  ['土', '士', '上'],
  ['人', '入', '八'],
  ['目', '日', '白'],
  ['田', '由', '甲'],
  ['白', '自', '百'],
  ['木', '本', '米'],
  ['天', '夫', '大'],
  ['水', '氷', '永'],
  ['川', '州', '山'],
  ['手', '毛', '才'],
  ['足', '走', '是'],
  ['花', '化', '草'],
  ['間', '問', '門'],
  ['買', '賣', '貝'],
  ['話', '語', '舌'],
  ['持', '待', '特'],
  ['帰', '婦', '掃'],
  // N3 古都篇章的形近字群組
  ['早', '草', '章'],
  ['速', '遅', '連'],
  ['効', '郊', '交'],
  ['治', '冶', '冷'],
  ['越', '超', '起'],
  ['像', '象', '魚'],
  ['械', '戒', '成'],
  ['志', '誌', '忘'],
  ['普', '惜', '借'],
  ['残', '浅', '桟'],
  // N1 神域篇章的形近字群組
  ['異', '義', '儀'],
  ['渉', '歩', '沙'],
  ['撤', '徹', '撒'],
  ['緩', '援', '暖'],
  ['障', '償', '賞'],
  ['製', '制', '刺'],
  ['規', '紀', '記'],
  ['保', '堡', '褒'],
  ['収', '叫', '糾'],
  ['遂', '随', '隊'],
  ['抽', '油', '押'],
  ['矛', '柔', '務'],
  ['均', '坦', '型'],
  ['疎', '疏', '速'],
];

const similarKanjiLookup: Map<string, Set<string>> = (() => {
  const map = new Map<string, Set<string>>();
  for (const group of SIMILAR_KANJI_GROUPS) {
    for (const char of group) {
      const bucket = map.get(char) ?? new Set<string>();
      for (const other of group) if (other !== char) bucket.add(other);
      map.set(char, bucket);
    }
  }
  return map;
})();

function kanjiChars(value: string): string[] {
  return [...value].filter((char) => /[\u3400-\u9fff]/.test(char));
}

/** 與該詞同音（讀音相同、表記不同）的其他詞。 */
export function homophoneWords(word: VocabRpgWord, pool: readonly VocabRpgWord[]): VocabRpgWord[] {
  return pool.filter((candidate) => candidate.id !== word.id && candidate.reading === word.reading);
}

/** 與該詞共用漢字，或含形近漢字的其他詞。 */
export function similarKanjiWords(word: VocabRpgWord, pool: readonly VocabRpgWord[]): VocabRpgWord[] {
  const ownChars = new Set(kanjiChars(word.word));
  const nearChars = new Set<string>();
  for (const char of ownChars) {
    for (const near of similarKanjiLookup.get(char) ?? []) nearChars.add(near);
  }
  return pool.filter((candidate) => {
    if (candidate.id === word.id) return false;
    const chars = kanjiChars(candidate.word);
    return chars.some((char) => ownChars.has(char) || nearChars.has(char));
  });
}

/**
 * 依「同音 → 形近 → 同漢字 → 其他」優先序回傳誘答候選（去重）。
 * 呼叫端負責取前 N 個並自行洗牌。
 */
export function distractorCandidates(word: VocabRpgWord, pool: readonly VocabRpgWord[]): VocabRpgWord[] {
  const ordered: VocabRpgWord[] = [];
  const seen = new Set<string>([word.id]);
  const push = (candidates: readonly VocabRpgWord[]) => {
    for (const candidate of candidates) {
      if (seen.has(candidate.id)) continue;
      seen.add(candidate.id);
      ordered.push(candidate);
    }
  };
  push(homophoneWords(word, pool));
  push(similarKanjiWords(word, pool));
  push(pool);
  return ordered;
}
