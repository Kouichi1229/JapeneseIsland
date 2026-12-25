/**
 * 答題後解析卡片的資料組裝：不論答對或答錯，都完整列出
 * 正解漢字、假名讀音、中文字義、完整日文例句與例句翻譯。
 */
import type { VocabGlossaryEntry } from '../types';

export type VocabRevealRowKey = 'answer' | 'reading' | 'meaning' | 'example' | 'exampleTranslation';

export interface VocabRevealRow {
  key: VocabRevealRowKey;
  value: string;
}

/** 空值列直接省略，避免卡片出現「例句：」卻沒有內容。 */
export function buildRevealRows(answer: string, entry?: VocabGlossaryEntry): VocabRevealRow[] {
  const rows: VocabRevealRow[] = [
    { key: 'answer', value: answer },
    { key: 'reading', value: entry?.reading ?? '' },
    { key: 'meaning', value: entry?.meaning ?? '' },
    { key: 'example', value: entry?.example ?? '' },
    { key: 'exampleTranslation', value: entry?.exampleTranslation ?? '' },
  ];
  return rows.filter((row) => row.value.length > 0);
}
