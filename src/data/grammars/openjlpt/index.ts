/**
 * OpenJLPT 文法點索引（CC BY-SA 4.0）。
 *
 * 各級別資料由 scripts/import-open-data.mjs 產生；本檔只負責彙整與型別。
 * 這些文法點不掛在任何 3D 島嶼的教學卡上，而是供文法島「OpenJLPT 題庫」抽題使用，
 * 因此 islandId 統一為 OPENJLPT_ISLAND_ID，避免影響既有島嶼的句型分母。
 */

import type { GrammarItem } from '../../../types';
import { grammars as n5 } from './n5';
import { grammars as n4 } from './n4';
import { grammars as n3 } from './n3';
import { grammars as n2 } from './n2';
import { grammars as n1 } from './n1';

export const OPENJLPT_ISLAND_ID = 'openjlpt-grammar';
export const OPENJLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;
export type OpenJlptLevel = (typeof OPENJLPT_LEVELS)[number];

export const openJlptGrammarsByLevel: Record<OpenJlptLevel, GrammarItem[]> = {
  N5: n5,
  N4: n4,
  N3: n3,
  N2: n2,
  N1: n1,
};

export const openJlptGrammars: GrammarItem[] = [...n5, ...n4, ...n3, ...n2, ...n1];
