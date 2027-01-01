/**
 * 「四大古剎圖鑑」「御朱印領印彈窗」與「除夜百八鐘紀念印」的中英雙語文案（純資料）。
 *
 * 古剎圖鑑、分頁切換、領印彈窗與護照說明全部讀這張表，`.tsx` 不得留下中文常值；
 * 英文一律為自然翻譯，零中文殘留。
 */
import type { ActiveLocale } from '../../i18n/types';

export interface TempleGoshuinCopy {
  /** 圖鑑分頁切換。 */
  tabShrines: string;
  tabTemples: string;
  tabShrinesCount: string;
  tabTemplesCount: string;
  /** 四大古剎圖鑑區塊。 */
  catalogEyebrow: string;
  catalogTitle: string;
  catalogCopy: string;
  catalogCount: string;
  catalogSpecialTitle: string;
  catalogSpecialCopy: string;
  /** 圖鑑彈窗的 aria 標題。 */
  catalogModalLabel: string;
  /** 古剎卡片按鈕。 */
  cardPreview: string;
  cardSelect: string;
  cardSelected: string;
  cardCollected: string;
  cardLocked: string;
  /** 領印彈窗。 */
  sealEyebrow: string;
  sealTitle: string;
  sealCollectedAt: string;
  sealToday: string;
  sealOwnedBadge: string;
  sealLockedBadge: string;
  sealLockedHint: string;
  sealGoNokyosho: string;
  sealClose: string;
  sealJustClaimed: string;
  sealNote: string;
  /** 御朱印詳情的事實列標題。 */
  factHighlights: string;
  factSealName: string;
  factCultureNote: string;
  /** 除夜百八鐘特別紀念印。 */
  joyaClaimButton: string;
  joyaOwned: string;
  joyaLockedHint: string;
  joyaPurifiedHint: string;
  /** 大本堂掛牌與納經所。 */
  hondoPlaqueLabel: string;
  currentTarget: string;
}

export const TEMPLE_GOSHUIN_COPY: Record<ActiveLocale, TempleGoshuinCopy> = {
  'zh-TW': {
    tabShrines: '⛩️ 八座名社',
    tabTemples: '🏯 四大古剎',
    tabShrinesCount: '八座名社（{done}/{total}）',
    tabTemplesCount: '四大古剎（{done}/{total}）',
    catalogEyebrow: 'TEMPLE CATALOG · 寺院図鑑',
    catalogTitle: '四大古剎圖鑑',
    catalogCopy: '點選任一座古剎作為目前的參拜目標，走完古寺五步驟並在納經所領印，就能收藏這座古剎的原創毛筆御朱印。',
    catalogCount: '已收藏 {done} / {total}',
    catalogModalLabel: '神社・寺院圖鑑',
    catalogSpecialTitle: '特別紀念印・除夜百八鐘',
    catalogSpecialCopy: '在弁天山鐘樓敲滿 108 下除夜鐘，就能領受「除夜百八鐘・心願成就」特別紀念印。',
    cardPreview: '🔍 預覽御朱印',
    cardSelect: '選擇參拜',
    cardSelected: '✓ 已選擇',
    cardCollected: '✓ 已收藏',
    cardLocked: '尚未領印',
    sealEyebrow: 'GOSHUIN · 御朱印',
    sealTitle: '御朱印',
    sealCollectedAt: '收藏日期：',
    sealToday: '今日日期：',
    sealOwnedBadge: '✓ 已收藏至冒險者護照',
    sealLockedBadge: '🔒 尚未領印',
    sealLockedHint: '先在納經所走完古寺五步驟（山門 → 常香爐 → 鐘樓 → 大本堂 → 納經所），僧侶才會頒授這座古剎的御朱印。',
    sealGoNokyosho: '前往納經所',
    sealClose: '關閉',
    sealJustClaimed: '僧侶合掌致意，御朱印已寫入冒險者護照！',
    sealNote: '此御朱印為遊戲原創圖樣，並非寺院官方授與品。',
    factHighlights: '看點',
    factSealName: '印面文字',
    factCultureNote: '文化小知識',
    joyaClaimButton: '🔔 領取除夜百八鐘紀念印',
    joyaOwned: '✓ 除夜百八鐘紀念印已收藏',
    joyaLockedHint: '敲滿 108 下除夜鐘後，就能領受「除夜百八鐘・心願成就」特別紀念印。',
    joyaPurifiedHint: '百八煩惱盡淨！可以領取除夜百八鐘特別紀念印了。',
    hondoPlaqueLabel: '大本堂',
    currentTarget: '目前參拜：',
  },
  en: {
    tabShrines: '⛩️ Eight Shrines',
    tabTemples: '🏯 Four Temples',
    tabShrinesCount: 'Eight shrines ({done}/{total})',
    tabTemplesCount: 'Four temples ({done}/{total})',
    catalogEyebrow: 'TEMPLE CATALOG',
    catalogTitle: 'Picture Book of Four Temples',
    catalogCopy: 'Pick any temple as your pilgrimage target, walk the five temple steps and receive the seal at the seal office to keep its original brush goshuin.',
    catalogCount: 'Collected {done} / {total}',
    catalogModalLabel: 'Shrine and temple catalog',
    catalogSpecialTitle: 'Special seal — the 108 New Year bells',
    catalogSpecialCopy: 'Ring all 108 New Year bells at the Benzaiten bell tower to receive the “Joya 108 Bells — Wishes Fulfilled” special seal.',
    cardPreview: '🔍 Preview goshuin',
    cardSelect: 'Choose and worship',
    cardSelected: '✓ Selected',
    cardCollected: '✓ Collected',
    cardLocked: 'Seal not received',
    sealEyebrow: 'GOSHUIN',
    sealTitle: 'Goshuin seal',
    sealCollectedAt: 'Collected on: ',
    sealToday: 'Today: ',
    sealOwnedBadge: '✓ Kept in your Adventurer Passport',
    sealLockedBadge: '🔒 Seal not received yet',
    sealLockedHint: 'Walk the five temple steps at the seal office first (gate → incense censer → bell tower → main hall → seal office) and the monk will issue this temple’s goshuin.',
    sealGoNokyosho: 'Head to the seal office',
    sealClose: 'Close',
    sealJustClaimed: 'The monk bows with palms together — your goshuin is now in the Adventurer Passport!',
    sealNote: 'This goshuin is an original game artwork, not an official temple issuance.',
    factHighlights: 'Highlights',
    factSealName: 'Seal calligraphy',
    factCultureNote: 'Culture note',
    joyaClaimButton: '🔔 Receive the 108-bell commemorative seal',
    joyaOwned: '✓ The 108-bell commemorative seal is collected',
    joyaLockedHint: 'Ring all 108 New Year bells to receive the “Joya 108 Bells — Wishes Fulfilled” special seal.',
    joyaPurifiedHint: 'All 108 worries are purified! You can now receive the 108-bell commemorative seal.',
    hondoPlaqueLabel: 'Main Hall',
    currentTarget: 'Now worshipping: ',
  },
};

export function templeGoshuinCopy(locale: ActiveLocale): TempleGoshuinCopy {
  return TEMPLE_GOSHUIN_COPY[locale] ?? TEMPLE_GOSHUIN_COPY['zh-TW'];
}

/** `{done}`／`{total}` 這類佔位符的簡單填充（找不到的鍵原樣保留）。 */
export function templeGoshuinFill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (
    values[key] === undefined ? match : String(values[key])
  ));
}
