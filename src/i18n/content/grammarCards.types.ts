export interface GrammarCardEnglishExample {
  en: string;
  context: string;
}

/**
 * Hand-written teaching fields localized for the English edition.
 * Keep every value in English: `src/tests/i18n/grammarCardsEnglish.test.ts`
 * rejects Han characters in these fields.
 */
export interface GrammarCardEnglish {
  connection: string;
  explanation: string;
  comparisonNote: string;
  tags: string[];
  examples: GrammarCardEnglishExample[];
  restriction?: string;
}
