import type { ChangelogEntry, ChangelogHighlight } from '../data/changelog';
import { changelogEn } from './content/changelog.en';
import type { ActiveLocale } from './types';

function localizeHighlight(
  highlight: ChangelogHighlight,
  english: string | undefined,
): ChangelogHighlight {
  if (!english) return highlight;
  return typeof highlight === 'string' ? english : { ...highlight, text: english };
}

/** English copy for a changelog entry; Chinese mode keeps the authored data. */
export function localizeChangelogEntry(entry: ChangelogEntry, locale: ActiveLocale): ChangelogEntry {
  if (locale !== 'en') return entry;
  const english = changelogEn[entry.version];
  if (!english) return entry;

  return {
    ...entry,
    title: english.title,
    highlights: entry.highlights.map((highlight, index) => localizeHighlight(highlight, english.highlights[index])),
    links: entry.links?.map((link) => ({ ...link, label: english.links?.[link.href] ?? link.label })),
  };
}
