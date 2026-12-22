import { EASTER_EGG_CHARACTERS } from '../../data/easterEggNpcs';
import { islands } from '../../data/islands';
import { karaokeSongs } from '../../data/karaokeSongs';
import { islandEn } from '../content/islands.en';
import { karaokeEn } from '../content/karaoke.en';
import { easterEggEn } from '../content/npc.en';
import type { TranslationDictionary } from '../types';

/**
 * Source-text -> English map for data-driven strings. The DOM bridge uses this
 * so components that still read `island.name` or `song.description` directly
 * switch language without a risky codemod across 400 files.
 */
export const contentEn: TranslationDictionary = {};

for (const island of islands) {
  const english = islandEn[island.id];
  if (!english) continue;
  contentEn[island.name] = english.name;
  contentEn[island.subtitle] = english.subtitle;
  contentEn[island.description] = english.description;
  contentEn[island.landmarkName] = english.landmarkName;
  contentEn[island.prefecture] = english.prefecture;
  for (const spot of island.spots) {
    const spotEnglish = english.spots[spot.id];
    if (!spotEnglish) continue;
    contentEn[spot.name] = spotEnglish.name;
    contentEn[spot.description] = spotEnglish.description;
  }
}

for (const character of EASTER_EGG_CHARACTERS) {
  const english = easterEggEn[character.id];
  if (!english) continue;
  contentEn[character.name] = english.name;
  contentEn[character.line] = english.line;
  contentEn[character.traits] = english.traits;
}

for (const song of karaokeSongs) {
  const english = karaokeEn[song.id];
  if (!english) continue;
  contentEn[song.description] = english.description;
  contentEn[song.segmentLabel] = english.segmentLabel;
}
