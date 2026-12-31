/**
 * 白川鄉冬夜的六枚「點燈印章」與主線御朱印（純資料）。
 *
 * 印章卡只是當趟旅程的收集進度；御朱印與村長金色合掌印章沿用冒險者護照
 * 既有的紀念品欄位 `purchasedSouvenirIds` 儲存，不新增 LocalStorage key、不改存檔結構。
 * 兩項紀念品的完整登記資料在 `./passport.ts`。
 */
import type { ShirakawaZoneId } from './zones';

export interface ShirakawaStamp {
  /** 主線站號 1～6。 */
  station: number;
  zoneId: ShirakawaZoneId;
  /** 印章面文字（和風雪花／合掌屋意象）。 */
  sealJa: string;
  emoji: string;
  nameZh: string;
  nameEn: string;
}

export const SHIRAKAWA_STAMPS: readonly ShirakawaStamp[] = [
  {
    station: 1,
    zoneId: 'bus_observatory',
    sealJa: '雪',
    emoji: '❄️',
    nameZh: '雪夜巴士站',
    nameEn: 'Snowy Bus Stop',
  },
  {
    station: 2,
    zoneId: 'bus_observatory',
    sealJa: '眺',
    emoji: '🔭',
    nameZh: '城跡展望台',
    nameEn: 'Castle Ruins Observatory',
  },
  {
    station: 3,
    zoneId: 'wada_village',
    sealJa: '炉',
    emoji: '🔥',
    nameZh: '和田家圍爐裏',
    nameEn: 'Wada House Irori',
  },
  {
    station: 4,
    zoneId: 'shrine_three_houses',
    sealJa: '撮',
    emoji: '📷',
    nameZh: '三小屋拍照點',
    nameEn: 'Three Houses Photo Spot',
  },
  {
    station: 5,
    zoneId: 'shrine_three_houses',
    sealJa: '願',
    emoji: '⛩️',
    nameZh: '白川八幡神社',
    nameEn: 'Shirakawa Hachiman Shrine',
  },
  {
    station: 6,
    zoneId: 'deai_bridge',
    sealJa: '灯',
    emoji: '🌉',
    nameZh: '相逢橋點燈',
    nameEn: 'Deai Bridge Light-up',
  },
];

/** 村長 9 題全數通過後額外獲得的金色印章。 */
export const SHIRAKAWA_GOLD_STAMP = {
  sealJa: '合掌',
  emoji: '🏵️',
  nameZh: '金色合掌達人印章',
  nameEn: 'Golden Gassho Master Seal',
} as const;

export const SHIRAKAWA_STAMP_TOTAL = SHIRAKAWA_STAMPS.length;

export const SHIRAKAWA_CERTIFICATE_SOUVENIR_ID = 'shirakawa-go-winter-illumination-certificate';

export const SHIRAKAWA_CERTIFICATE = {
  id: SHIRAKAWA_CERTIFICATE_SOUVENIR_ID,
  emoji: '🏮',
  /** 御朱印上的朱紅方印。 */
  sealJa: '点灯見証',
  eyebrow: 'GOSHUIN · 点灯見証',
  eyebrowEn: 'GOSHUIN · ILLUMINATION WITNESSED',
  titleZh: '白川鄉冬夜・點燈見證御朱印',
  titleEn: 'Shirakawa-go Winter Illumination Goshuin',
  sectionTitleZh: '白川鄉冬夜・點燈見證御朱印',
  sectionTitleEn: 'Shirakawa-go Winter Illumination Goshuin',
  sectionCopyZh: '走完雪夜六站、集滿六枚點燈印章後，逢運橋上的全村燈火會化為這張和紙御朱印，收藏在冒險者護照裡。',
  sectionCopyEn: 'After all six snowy stops and six light-up seals, the village lights on Deai Bridge become this washi goshuin, kept in your Adventurer Passport.',
  subtitleZh: '六站假設句型・點燈見證',
  subtitleEn: 'Six hypothetical-pattern stops · illumination witnessed',
  descriptionZh: '從雪夜巴士站走到逢運橋，用 〜たら、〜ば、〜と、〜なら、〜さえ〜ば、〜ものなら 走完六站後領取。',
  descriptionEn: 'Awarded after walking from the snowy bus stop to Deai Bridge with 〜たら, 〜ば, 〜と, 〜なら, 〜さえ〜ば and 〜ものなら.',
  lockedHintZh: '完成白川鄉冬夜六站主線、集滿六枚點燈印章後，這張御朱印會收進冒險者護照。',
  lockedHintEn: 'Complete all six Shirakawa-go winter stops and collect six light-up seals to keep this goshuin in your Adventurer Passport.',
  statusZh: '六站完成・全村自由複習已解鎖',
  statusEn: 'All six stops complete · Free review unlocked',
  reviewZh: '回到雪夜合掌村',
  reviewEn: 'Return to the snowy village',
  reviewHref: '/shirakawa',
  /** 證書上橋邊朋友的頭像與結尾語音。 */
  friendEmoji: '🧣',
  endingVoice: 'shirakawa-npc-6-1',
  /** 冒險者護照展示區的統計分母：主線御朱印＋村長金色合掌印章。 */
  total: 2,
} as const;

export function shirakawaStamp(station: number): ShirakawaStamp | undefined {
  return SHIRAKAWA_STAMPS.find((stamp) => stamp.station === station);
}
