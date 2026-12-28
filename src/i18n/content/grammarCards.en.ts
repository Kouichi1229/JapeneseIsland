import { grammarCardsFoundationEn } from './grammarCards.foundation.en';
import { grammarCardsChallengeEn } from './grammarCards.challenge.en';
import type { GrammarCardEnglish } from './grammarCards.types';

/**
 * First English batch of the 166 hand-written grammar cards:
 * the beginner archipelago plus the Mt. Fuji line.
 */
export const GRAMMAR_CARD_ENGLISH_BATCH_ISLANDS = [
  'kana-island',
  'particle-island',
  'verb-island',
  'adjective-island',
  'n1-challenge-island',
] as const;

export const grammarCardsEn: Record<string, GrammarCardEnglish> = {
  ...grammarCardsFoundationEn,
  ...grammarCardsChallengeEn,
};

export type { GrammarCardEnglish, GrammarCardEnglishExample } from './grammarCards.types';
