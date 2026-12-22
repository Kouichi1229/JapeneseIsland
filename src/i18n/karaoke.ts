import type { KaraokeSong } from '../data/karaokeSongs';
import { karaokeEn } from './content/karaoke.en';
import { translate } from './translate';
import type { ActiveLocale } from './types';

/** Build an English copy without ever inventing a lyric translation. */
export function localizeKaraokeSong(song: KaraokeSong, locale: ActiveLocale): KaraokeSong {
  if (locale !== 'en') return song;
  const english = karaokeEn[song.id];
  if (!english) return { ...song, translationStatus: 'pending' };
  const pending = translate('en', 'karaoke.translationPendingShort');
  return {
    ...song,
    description: english.description,
    segmentLabel: english.segmentLabel,
    translationStatus: english.status,
    lines: song.lines.map((line, index) => ({
      ...line,
      zh: english.lines[index] ?? pending,
    })),
  };
}

export function localizeKaraokeSongs(songs: KaraokeSong[], locale: ActiveLocale): KaraokeSong[] {
  return locale === 'en' ? songs.map((song) => localizeKaraokeSong(song, locale)) : songs;
}
