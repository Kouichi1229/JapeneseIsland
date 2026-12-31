/**
 * 白川鄉在「冒險者護照・御朱印收藏室」登記的兩項紀念品（純資料）。
 *
 * 兩項都沿用冒險者護照既有的 `purchasedSouvenirIds` 欄位，
 * 不新增 LocalStorage key、不改存檔結構；主線御朱印與點燈紀念證書是同一件紀念品。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import { SHIRAKAWA_CERTIFICATE, SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from './stamps';

/** 村長九題語序重組全數通過後寫入護照的金色合掌印章。 */
export const SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID = 'shirakawa-go-conditional-master-gold-seal';

export interface ShirakawaPassportSouvenir {
  id: string;
  emoji: string;
  /** 紀念品卡上的直式印面文字。 */
  sealJa: string;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  descriptionZh: string;
  descriptionEn: string;
  lockedHintZh: string;
  lockedHintEn: string;
  statusZh: string;
  statusEn: string;
  reviewZh: string;
  reviewEn: string;
  reviewHref: string;
}

/** 主線御朱印（集滿六枚點燈印章、完成相逢橋演出時寫入）。 */
export const SHIRAKAWA_GOSHUIN_SOUVENIR: ShirakawaPassportSouvenir = {
  id: SHIRAKAWA_CERTIFICATE_SOUVENIR_ID,
  emoji: '🏮',
  sealJa: SHIRAKAWA_CERTIFICATE.sealJa,
  titleZh: SHIRAKAWA_CERTIFICATE.titleZh,
  titleEn: SHIRAKAWA_CERTIFICATE.titleEn,
  subtitleZh: SHIRAKAWA_CERTIFICATE.subtitleZh,
  subtitleEn: SHIRAKAWA_CERTIFICATE.subtitleEn,
  descriptionZh: SHIRAKAWA_CERTIFICATE.descriptionZh,
  descriptionEn: SHIRAKAWA_CERTIFICATE.descriptionEn,
  lockedHintZh: SHIRAKAWA_CERTIFICATE.lockedHintZh,
  lockedHintEn: SHIRAKAWA_CERTIFICATE.lockedHintEn,
  statusZh: SHIRAKAWA_CERTIFICATE.statusZh,
  statusEn: SHIRAKAWA_CERTIFICATE.statusEn,
  reviewZh: SHIRAKAWA_CERTIFICATE.reviewZh,
  reviewEn: SHIRAKAWA_CERTIFICATE.reviewEn,
  reviewHref: SHIRAKAWA_CERTIFICATE.reviewHref,
};

/** 村長九題語序重組全數通過後寫入的金色合掌印章。 */
export const SHIRAKAWA_GOLD_SEAL_SOUVENIR: ShirakawaPassportSouvenir = {
  id: SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID,
  emoji: '🏅',
  sealJa: '合掌',
  titleZh: '白川鄉假設達人・金色合掌印章',
  titleEn: 'Shirakawa-go Conditional Master Gold Seal',
  subtitleZh: '九題 N2–N1 進階假設句型・語序重組全數通過',
  subtitleEn: 'All nine N2–N1 hypothetical patterns rebuilt in the right order',
  descriptionZh: '在分區 B 木亭把村長九題進階假設句型的和風語塊全部拼回正確語序後，村長親手交上的金色合掌印章。',
  descriptionEn: 'The village chief hands over this golden gassho seal after you rebuild all nine advanced hypothetical sentences from his District B timber stall.',
  lockedHintZh: '通過分區 B 村長九題語序重組挑戰後，這枚金色合掌印章會收進冒險者護照。',
  lockedHintEn: 'Clear the chief’s nine-question word-order challenge in District B to keep this golden gassho seal in your Adventurer Passport.',
  statusZh: '九題全數通過・金色合掌印章已收藏',
  statusEn: 'All nine questions cleared · Golden gassho seal collected',
  reviewZh: '回到雪夜合掌村',
  reviewEn: 'Return to the snowy village',
  reviewHref: '/shirakawa',
};

export const SHIRAKAWA_PASSPORT_SOUVENIRS: readonly ShirakawaPassportSouvenir[] = [
  SHIRAKAWA_GOSHUIN_SOUVENIR,
  SHIRAKAWA_GOLD_SEAL_SOUVENIR,
];

export function shirakawaPassportSouvenir(id: string): ShirakawaPassportSouvenir | undefined {
  return SHIRAKAWA_PASSPORT_SOUVENIRS.find((entry) => entry.id === id);
}

/** 冒險者護照「白川鄉冬夜」展示區的區塊文案。 */
export const SHIRAKAWA_PASSPORT_SECTION = {
  eyebrow: 'GOSHUIN · 白川郷冬夜',
  eyebrowEn: 'GOSHUIN · SHIRAKAWA WINTER NIGHT',
  titleZh: '白川鄉冬夜・紀念品',
  titleEn: 'Shirakawa-go Winter Night Keepsakes',
  copyZh: '走完雪夜六站與村長九題語序重組挑戰後，點燈見證御朱印與金色合掌印章都會收進冒險者護照。',
  copyEn: 'Finish the six snowy stops and the chief’s nine-question word-order challenge, and both the illumination goshuin and the golden gassho seal join your Adventurer Passport.',
  statusAllZh: '兩項白川鄉紀念品都已收藏，全村自由複習維持解鎖。',
  statusAllEn: 'Both Shirakawa-go keepsakes are collected, and village free review stays unlocked.',
  statusPartialZh: '完成主線六站或村長九題挑戰，就能把對應的紀念品收進護照。',
  statusPartialEn: 'Finish the six-stop route or the chief’s nine-question challenge to keep each keepsake in your passport.',
} as const;
