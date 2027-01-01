/**
 * 「🏯 古剎・除夜鐘島」的中英雙語文案（純資料）。
 *
 * 獨立島頁面的標題、登島說明、右側面板、108 除夜鐘入口與 3D 浮動名牌
 * 全部讀這張表，`.tsx` 不得留下任何中文常值；英文一律為自然翻譯，零中文殘留。
 */
import type { ActiveLocale } from '../../i18n/types';
import type { TempleLabelKey } from './templeIsland';

export interface TempleIslandCopy {
  /** 島名與頁首。 */
  title: string;
  eyebrow: string;
  description: string;
  backLink: string;
  /** 3D 場景下方的操作提示。 */
  sceneHint: string;
  /** 右側面板的 108 除夜鐘入口。 */
  bellEntry: string;
  bellEntryHint: string;
  /** 島台與五大地標的浮動名牌。 */
  labels: Record<TempleLabelKey, string>;
  monkGreeting: string;
  landmarks: Record<'sanmon' | 'censer' | 'bellTower' | 'hondo' | 'nokyosho', string>;
}

export const TEMPLE_ISLAND_COPY: Record<ActiveLocale, TempleIslandCopy> = {
  'zh-TW': {
    title: '古剎・除夜鐘島',
    eyebrow: 'CULTURE ARCHIPELAGO · 古剎の鐘',
    description: '獨立於神社島的佛寺之島。走進朱紅風雷山門、撥開常香爐的白煙，在弁天山鐘樓敲響 108 除夜鐘，再到大本堂合掌、納經所領御朱印；四大古剎圖鑑與五款原創和紙毛筆御朱印都收進冒險者護照。',
    backLink: '返回群島地圖',
    sceneHint: '拖曳畫面可環繞視角；用方向鍵或虛擬搖桿沿石板參道走完五個參拜點。',
    bellEntry: '弁天山鐘樓・108 除夜鐘',
    bellEntryHint: '敲滿 108 下，淨化一百零八個煩惱。',
    labels: {
      sanmon: '風雷山門',
      censer: '常香爐',
      bellTower: '弁天山鐘樓',
      hondo: '大本堂',
      nokyosho: '納經所',
      monk: '寺院僧侶',
      island: '古剎參道',
    },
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
    title: 'Temple & Joya Bell Island',
    eyebrow: 'CULTURE ARCHIPELAGO · Temple Bells',
    description: 'A temple island of its own, separate from the shrine island. Pass the vermilion Furai gate, fan the white incense smoke, ring the 108 New Year bells at the Benzaiten tower, press your palms together at the main hall and receive a goshuin at the seal office. Four great temples and five original brush seals all live in your adventurer passport.',
    backLink: 'Back to the archipelago map',
    sceneHint: 'Drag to orbit the view, then walk the stone approach with the arrow keys or the virtual joystick to visit all five stops.',
    bellEntry: 'Benzaiten Bell Tower · 108 New Year bells',
    bellEntryHint: 'Strike all 108 strokes to clear the 108 worldly worries.',
    labels: {
      sanmon: 'Furai Gate',
      censer: 'Incense Censer',
      bellTower: 'Benzaiten Bell Tower',
      hondo: 'Main Hall',
      nokyosho: 'Seal Office',
      monk: 'Temple Monk',
      island: 'Temple Approach',
    },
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
