import type { GrammarItem, Island } from '../types';
import type { ActiveLocale } from './types';
import { grammarCardsEn } from './content/grammarCards.en';
import { grammarPatternTitlesEn } from './content/grammarPatternTitles.en';
import { islandEn } from './content/islands.en';
import { openJlptEn } from './content/openjlpt.en';
import { translate } from './translate';

export function localizeIsland(island: Island, locale: ActiveLocale): Island {
  if (locale !== 'en') return island;
  const translation = islandEn[island.id];
  if (!translation) return island;
  return {
    ...island,
    name: translation.name,
    subtitle: translation.subtitle,
    description: translation.description,
    landmarkName: translation.landmarkName,
    prefecture: translation.prefecture,
    spots: island.spots.map((spot) => {
      const spotTranslation = translation.spots[spot.id];
      return spotTranslation ? { ...spot, name: spotTranslation.name, description: spotTranslation.description } : spot;
    }),
  };
}

export function localizeIslands(islands: Island[], locale: ActiveLocale): Island[] {
  return locale === 'en' ? islands.map((island) => localizeIsland(island, locale)) : islands;
}

export function islandNameFor(islandId: string, locale: ActiveLocale, fallback: string): string {
  return locale === 'en' ? islandEn[islandId]?.name ?? fallback : fallback;
}

/**
 * English grammar content comes from the upstream OpenJLPT dataset. Hand-written
 * island cards use the first English batch in `content/grammarCards.en.ts`;
 * cards still waiting for a translation are marked `English Beta` and hide
 * every Chinese teaching field instead of falling back to Chinese.
 */
export function localizeGrammar(grammar: GrammarItem, locale: ActiveLocale): GrammarItem {
  if (locale !== 'en') return grammar;
  const english = openJlptEn[grammar.id];
  if (english) {
    const explanation = english.notes?.trim() || `${english.meaning} Formation: ${english.formation}`;
    return {
      ...grammar,
      meaningZh: english.meaning,
      connection: english.formation || grammar.connection,
      explanationZh: explanation,
      comparisonNote: english.notes?.trim() || english.meaning,
      nuanceTags: english.tags.length ? english.tags : grammar.nuanceTags,
      englishStatus: 'available',
      examples: grammar.examples.map((example, index) => ({
        ...example,
        chinese: english.examples[index]?.en ?? example.chinese,
      })),
    };
  }

  const card = grammarCardsEn[grammar.id];
  if (card) {
    return {
      ...grammar,
      connection: card.connection,
      explanationZh: card.explanation,
      comparisonNote: card.comparisonNote,
      nuanceTags: card.tags,
      restrictions: card.restriction ?? '',
      meaningZh: undefined,
      englishStatus: 'available',
      examples: grammar.examples.map((example, index) => ({
        ...example,
        chinese: card.examples[index]?.en ?? '',
        context: card.examples[index]?.context ?? '',
      })),
    };
  }

  const beta = translate('en', 'grammar.englishBetaShort');
  return {
    ...grammar,
    connection: '',
    explanationZh: translate('en', 'grammar.englishBetaNotice'),
    comparisonNote: beta,
    nuanceTags: [beta],
    restrictions: '',
    meaningZh: undefined,
    englishStatus: 'beta',
    examples: grammar.examples.map((example) => ({
      ...example,
      chinese: '',
      context: '',
    })),
  };
}

export function localizeGrammars(grammars: GrammarItem[], locale: ActiveLocale): GrammarItem[] {
  return locale === 'en' ? grammars.map((grammar) => localizeGrammar(grammar, locale)) : grammars;
}

export interface GrammarPatternLabel {
  /** Primary line: English title in English mode, the Japanese pattern otherwise. */
  title: string;
  /** Japanese term kept as a small subtitle when a title is shown. */
  japanese: string;
  translated: boolean;
}

/** Grammar terminology (conjugation forms, tone categories) gets an English title. */
export function localizeGrammarPattern(pattern: string, locale: ActiveLocale): GrammarPatternLabel {
  const title = locale === 'en' ? grammarPatternTitlesEn[pattern] : undefined;
  if (!title) return { title: pattern, japanese: pattern, translated: false };
  return { title, japanese: pattern, translated: true };
}

/** Kana-island comparison rows are category names, not patterns to keep in Japanese. */
export function localizeKanaCategory(pattern: string, locale: ActiveLocale): string {
  return localizeGrammarPattern(pattern, locale).title;
}
