/**
 * 金澤茶屋街「見習修了證書」的紀念品資料（純資料層）。
 *
 * 證書沿用冒險者護照既有的紀念品欄位 `purchasedSouvenirIds` 儲存，
 * 不新增 LocalStorage key，也不改動存檔結構。
 */
export const KANAZAWA_CERTIFICATE_SOUVENIR_ID = 'kanazawa-chaya-apprenticeship-certificate';

export const KANAZAWA_CERTIFICATE = {
  id: KANAZAWA_CERTIFICATE_SOUVENIR_ID,
  emoji: '📜',
  /** 和紙證書上的直式題字。 */
  sealJa: '金澤茶屋街 見習修了',
  titleZh: '金澤茶屋街・見習修了證書',
  titleEn: 'Kanazawa Chaya District Apprenticeship Certificate',
  eyebrow: 'CERTIFICATE · 見習修了証',
  sectionTitleZh: '金澤茶屋街・見習修了證書',
  sectionTitleEn: 'Kanazawa Chaya District Apprenticeship Certificate',
  sectionCopyZh: '走完東茶屋街五站見習後，河岸佈告欄的感謝公告會化為這張證書，收藏在冒險者護照裡。',
  sectionCopyEn: 'After all five Higashi Chaya stops, the thank-you notice at the riverside board becomes this certificate, kept in your Adventurer Passport.',
  subtitleZh: '東茶屋街五站見習・朋友與職人的共同見證',
  subtitleEn: 'Five stops in Higashi Chaya · witnessed by your friend and the artisans',
  descriptionZh: '走完和菓子処、茶屋、町家旅館、老舖會客席與河岸佈告欄，在淺野川畔貼上感謝公告後領取。',
  descriptionEn: 'Awarded after finishing the wagashi shop, tea house, machiya inn, merchant salon and riverside board, and posting the thank-you notice by the Asano River.',
  lockedHintZh: '完成金澤茶屋街五站見習，在河岸佈告欄領取證書後，這張證書會收進冒險者護照。',
  lockedHintEn: 'Complete all five Kanazawa Chaya District stops and claim the certificate at the riverside board to keep it in your Adventurer Passport.',
  statusZh: '五站見習修了・全街自由複習已解鎖',
  statusEn: 'All five stops complete · Free review unlocked',
  reviewZh: '前往自由複習',
  reviewEn: 'Go to free review',
  reviewHref: '/?tea=1&from=island',
  /** 冒險者護照展示區的統計分母。 */
  total: 1,
} as const;
