import type { VerbKarutaEnglish } from './verbKarutaContent.types';
import { verbKarutaEnN5 } from './verbKaruta.N5.en';
import { verbKarutaEnN4 } from './verbKaruta.N4.en';
import { verbKarutaEnN3 } from './verbKaruta.N3.en';
import { verbKarutaEnN2 } from './verbKaruta.N2.en';
import { verbKarutaEnN1 } from './verbKaruta.N1.en';

/** English meaning and situation for every verb-karuta entry, keyed by dictionary form. */
export const verbKarutaEn: Record<string, VerbKarutaEnglish> = {
  ...verbKarutaEnN5,
  ...verbKarutaEnN4,
  ...verbKarutaEnN3,
  ...verbKarutaEnN2,
  ...verbKarutaEnN1,
};
