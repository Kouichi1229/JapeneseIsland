import type { ActiveLocale } from '../../../i18n/types';
import { islandEn } from '../../../i18n/content/islands.en';
import { resolveEnglishText, translate } from '../../../i18n/translate';

export type WorldContextTarget = 'portal' | 'shop' | 'npc' | 'enter';

const LABEL_KEYS: Record<Exclude<WorldContextTarget, 'enter'>, string> = {
  portal: '群島傳送門',
  shop: '逛特產店',
  npc: '與島民聊聊',
};

function localizeName(name: string, islandId?: string): string {
  const reviewed = islandId ? islandEn[islandId]?.name : undefined;
  return reviewed ?? resolveEnglishText(name) ?? name;
}

/**
 * Bottom-right roaming action label. Island names and landmark wording must be
 * localized before reaching the HUD; Chinese mode keeps the original text.
 */
export function worldContextLabel(
  target: WorldContextTarget,
  locale: ActiveLocale,
  island?: { id: string; name: string },
): string {
  if (target === 'enter') {
    if (locale !== 'en') return `進入 ${island?.name ?? ''}`;
    return `Enter ${island ? localizeName(island.name, island.id) : ''}`;
  }
  const key = LABEL_KEYS[target];
  return locale === 'en' ? translate('en', key) : key;
}
