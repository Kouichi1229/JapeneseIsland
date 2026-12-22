import type { ActiveLocale } from './types';
import { kanjiMeaningsEn, vocabMeaningsEn } from './content/sourceMeanings.en';

const missingKanji = new Set<string>();
const missingVocab = new Set<string>();

export function getMissingKanjiMeanings(): string[] {
  return [...missingKanji].sort();
}

export function getMissingVocabMeanings(): string[] {
  return [...missingVocab].sort();
}

export function resetMissingSourceMeanings(): void {
  missingKanji.clear();
  missingVocab.clear();
}

/** English kanji meanings come from OpenJLPT; missing entries keep the Chinese note. */
export function kanjiMeaning(locale: ActiveLocale, kanji: string, chinese: string): string {
  if (locale !== 'en') return chinese;
  const meanings = kanjiMeaningsEn[kanji];
  if (!meanings?.length) {
    missingKanji.add(kanji);
    return chinese;
  }
  return meanings.join('; ');
}

/** English vocabulary meanings come from OpenJLPT; missing entries keep the Chinese note. */
export function vocabMeaning(locale: ActiveLocale, word: string, chinese: string): string {
  if (locale !== 'en') return chinese;
  const meanings = vocabMeaningsEn[word];
  if (!meanings?.length) {
    missingVocab.add(word);
    return chinese;
  }
  return meanings.join('; ');
}
