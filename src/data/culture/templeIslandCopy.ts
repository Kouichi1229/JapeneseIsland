/**
 * 古寺區的中英雙語文案（純資料）。
 *
 * 3D 場景與浮動名牌只讀這張表，`.tsx` 不得留下任何中文常值；
 * 英文一律為自然翻譯，零中文殘留。
 */
import type { ActiveLocale } from '../../i18n/types';
import type { TempleLabelKey } from './templeIsland';

export interface TempleIslandCopy {
  title: string;
  labels: Record<TempleLabelKey, string>;
  hint: string;
  bridgeHint: string;
  monkGreeting: string;
  landmarks: Record<'sanmon' | 'censer' | 'bellTower' | 'hondo' | 'nokyosho', string>;
}

export const TEMPLE_ISLAND_COPY: Record<ActiveLocale, TempleIslandCopy> = {
  'zh-TW': {
    title: '古寺區',
    labels: {
      sanmon: '風雷山門',
      censer: '常香爐',
      bellTower: '弁天山鐘樓',
      hondo: '大本堂',
      nokyosho: '納經所',
      bridge: '和風連通橋',
      monk: '寺院僧侶',
      island: '古寺參道',
    },
    hint: '走過和風石板連通橋，就能從神社走到右側古寺區。',
    bridgeHint: '過橋後沿石板參道直行，依序是山門、常香爐與大本堂。',
    monkGreeting: '歡迎來到納經所，御朱印請在這裡領受。',
    landmarks: {
      sanmon: '風雷山門：朱紅雙柱與煙燻黑瓦，門下懸掛巨型和紙燈籠。',
      censer: '常香爐：以手撥香煙上身，象徵淨身祈福。',
      bellTower: '弁天山鐘樓：屋樑懸吊青銅大梵鐘與撞木。',
      hondo: '大本堂：合掌一禮，不拍手。',
      nokyosho: '納經所：受理御朱印與朱印帳。',
    },
  },
  en: {
    title: 'Temple Grounds',
    labels: {
      sanmon: 'Furai Gate',
      censer: 'Incense Censer',
      bellTower: 'Benzaiten Bell Tower',
      hondo: 'Main Hall',
      nokyosho: 'Seal Office',
      bridge: 'Stone Bridge',
      monk: 'Temple Monk',
      island: 'Temple Approach',
    },
    hint: 'Cross the stone bridge to walk from the shrine over to the temple grounds on the right.',
    bridgeHint: 'After the bridge, follow the stone path past the gate, the incense censer and up to the main hall.',
    monkGreeting: 'Welcome to the seal office. You can receive your goshuin seal here.',
    landmarks: {
      sanmon: 'Furai Gate: vermilion pillars under smoked black tiles, with a giant paper lantern hanging beneath.',
      censer: 'Incense Censer: fan the fragrant smoke toward yourself to purify body and mind.',
      bellTower: 'Benzaiten Bell Tower: a bronze temple bell and its striker log hang from the roof beams.',
      hondo: 'Main Hall: press your palms together in a single silent bow, without clapping.',
      nokyosho: 'Seal Office: goshuin seals and seal books are issued here.',
    },
  },
};

export function templeCopy(locale: ActiveLocale): TempleIslandCopy {
  return TEMPLE_ISLAND_COPY[locale] ?? TEMPLE_ISLAND_COPY['zh-TW'];
}

export function templeLabel(locale: ActiveLocale, key: TempleLabelKey): string {
  return templeCopy(locale).labels[key];
}
