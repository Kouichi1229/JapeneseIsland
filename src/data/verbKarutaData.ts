// 動詞歌牌題庫入口。題庫依 JLPT 級別分檔於 src/data/verbKaruta/，
// 由 scripts/import-open-data.mjs 從 jkindrix/japanese-language-data 產生。
// 資料來源：jkindrix/japanese-language-data — data/grammar/conjugations.json（CC BY-SA 4.0）
// 詞義、情境標籤、記憶口訣與例句片語為本專案整理之繁體中文教材內容。
import { verbExamplePhrases } from './verbKaruta/examplePhrases';
import { verbKarutaEntriesN5 } from './verbKaruta/entries-n5';
import { verbKarutaEntriesN4 } from './verbKaruta/entries-n4';
import { verbKarutaEntriesN3 } from './verbKaruta/entries-n3';
import { verbKarutaEntriesN2 } from './verbKaruta/entries-n2';
import { verbKarutaEntriesN1 } from './verbKaruta/entries-n1';
import type { VerbKarutaEntry } from './verbKaruta/types';

export type { VerbGroup, VerbKarutaForms, VerbKarutaEntry } from './verbKaruta/types';
export { verbExamplePhrases };

export const verbKarutaData: VerbKarutaEntry[] = [
  ...verbKarutaEntriesN5,
  ...verbKarutaEntriesN4,
  ...verbKarutaEntriesN3,
  ...verbKarutaEntriesN2,
  ...verbKarutaEntriesN1,
];

export const verbKarutaGroupCounts = verbKarutaData.reduce<Record<string, number>>((counts, entry) => {
  counts[entry.groupLabel] = (counts[entry.groupLabel] ?? 0) + 1;
  return counts;
}, {});

export function getVerbExamplePhrase(entry: VerbKarutaEntry) {
  return verbExamplePhrases[entry.dictionary] ?? '';
}

export default verbKarutaData;
