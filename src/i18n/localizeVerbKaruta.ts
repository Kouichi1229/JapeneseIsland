import type { ActiveLocale } from './types';
import { verbKarutaEn } from './content/verbKaruta.en';
import { translate } from './translate';
import type { KarutaFormKey, KarutaRound } from '../data/verbKarutaQuestions';

export function verbMeaningText(locale: ActiveLocale, dictionary: string, fallback: string): string {
  return locale === 'en' ? verbKarutaEn[dictionary]?.meaning ?? fallback : fallback;
}

export function verbScenarioText(locale: ActiveLocale, dictionary: string, fallback: string): string {
  return locale === 'en' ? verbKarutaEn[dictionary]?.scenario ?? fallback : fallback;
}

export function verbFormLabel(locale: ActiveLocale, label: string): string {
  return locale === 'en' ? translate('en', label) : label;
}

const TARGET_EN: Record<KarutaFormKey, (meaning: string, negative: string) => string> = {
  polite: (meaning) => `Change it to: “${meaning}” (masu form)`,
  te: (meaning) => `Change it to: “${meaning}” (te form)`,
  nai: (_meaning, negative) => `Change it to: “${negative}” (nai form)`,
  ta: (meaning) => `Change it to: “${meaning}” (ta form)`,
  potential: (meaning) => `Change it to the potential form of “${meaning}”`,
  volitional: (meaning) => `Change it to the volitional form of “${meaning}”`,
  imperative: (meaning) => `Change it to the imperative form of “${meaning}”`,
  causative: (meaning) => `Change it to the causative form of “${meaning}”`,
  passive: (meaning) => `Change it to the passive form of “${meaning}”`,
  causativePassive: (meaning) => `Change it to the causative-passive form of “${meaning}”`,
  zaru: (meaning) => `Change it to the ざるを得ない form of “${meaning}”`,
  mai: (meaning) => `Change it to the まい form (strong negative) of “${meaning}”`,
};

export function verbTargetText(locale: ActiveLocale, round: KarutaRound, meaning: string): string {
  if (locale === 'en') return TARGET_EN[round.form.key](meaning, `not ${meaning}`);
  const negative = meaning.startsWith('不') ? `並非${meaning}` : `不${meaning}`;
  return round.form.targetZh.replace('{meaning}', meaning).replace('{negative}', negative);
}
