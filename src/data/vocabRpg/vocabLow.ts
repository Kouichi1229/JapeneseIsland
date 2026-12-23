import { expandVocabRows, type VocabRpgWord } from './types';
import { N5_WORDS_A } from './vocabLowA';
import { N5_WORDS_B } from './vocabLowB';

/** 第一章題庫：N5 前 100 詞（低階新手村）。 */
export const VOCAB_LOW_CH1: VocabRpgWord[] = [
  ...expandVocabRows(N5_WORDS_A, 'n5', 'N5', 0),
  ...expandVocabRows(N5_WORDS_B, 'n5', 'N5', N5_WORDS_A.length),
];
