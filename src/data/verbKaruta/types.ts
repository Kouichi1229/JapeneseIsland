import type { JLPTLevel } from '../../types';

export type VerbGroup = 'godan' | 'godan-special' | 'ichidan' | 'kuru' | 'suru';

export interface VerbKarutaForms {
  polite: string;
  te: string;
  ta: string;
  nai: string;
  potential: string;
  volitional: string;
  causative: string;
  passive: string;
}

export interface VerbKarutaEntry {
  id: string;
  dictionary: string;
  reading: string;
  group: VerbGroup;
  groupLabel: string;
  meaningZh: string;
  scenarioZh: string;
  forms: VerbKarutaForms;
  mnemonic: string;
  jlptLevel: JLPTLevel;
}
