import type { GrammarItem, Island } from '../types';
import type { ActiveLocale } from './types';
import { islandEn } from './content/islands.en';
import { openJlptEn } from './content/openjlpt.en';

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
 * English grammar content comes from the upstream OpenJLPT dataset. Legacy
 * hand-written island cards stay in Chinese: they are Japanese teaching content
 * and are not machine-translated here.
 */
export function localizeGrammar(grammar: GrammarItem, locale: ActiveLocale): GrammarItem {
  if (locale !== 'en') return grammar;
  const english = openJlptEn[grammar.id];
  if (!english) return grammar;
  const explanation = english.notes?.trim() || `${english.meaning} Formation: ${english.formation}`;
  return {
    ...grammar,
    meaningZh: english.meaning,
    connection: english.formation || grammar.connection,
    explanationZh: explanation,
    comparisonNote: english.notes?.trim() || english.meaning,
    nuanceTags: english.tags.length ? english.tags : grammar.nuanceTags,
    examples: grammar.examples.map((example, index) => ({
      ...example,
      chinese: english.examples[index]?.en ?? example.chinese,
    })),
  };
}

export function localizeGrammars(grammars: GrammarItem[], locale: ActiveLocale): GrammarItem[] {
  return locale === 'en' ? grammars.map((grammar) => localizeGrammar(grammar, locale)) : grammars;
}
