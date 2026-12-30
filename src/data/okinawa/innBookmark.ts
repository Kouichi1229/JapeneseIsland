/**
 * 「美ら島の宿 宿泊記念・三線の栞」展示用文案（純資料層）。
 *
 * 書籤實體只存在於冒險者護照的收藏區，不會新增任何存檔欄位；
 * 解鎖狀態直接讀取 `jli-okinawa` 既有的民宿關卡完成紀錄。
 */
export const OKINAWA_INN_BOOKMARK = {
  id: 'churashima-inn-sanshin-bookmark',
  /** 書籤正面直排題字，拆成三欄方便 SVG 排版。 */
  verticalTitle: [
    ['美', 'ら', '島', 'の', '宿'],
    ['宿', '泊', '記', '念'],
    ['三', '線', 'の', '栞'],
  ],
  titleJa: '美ら島の宿 宿泊記念・三線の栞',
  titleZh: '美ら島之宿 住宿紀念・三線書籤',
  titleEn: 'Churashima Inn Stay Keepsake · Sanshin Bookmark',
  subtitleZh: '首里赤瓦古民家民宿「美ら島の宿」・女將・みどり的餞別',
  subtitleEn: 'Shuri red-tile guesthouse Churashima Inn · A farewell gift from Midori',
  descriptionZh: '女將・みどり贈送的旅途紀念書籤，祝福一路順風。',
  descriptionEn: 'A travel keepsake bookmark from Midori, the innkeeper, wishing you a safe journey.',
  lockedHintZh: '完成首里赤瓦古民家民宿「美ら島の宿」住宿劇情 3/3 幕後，女將・みどり會親手把這枚書籤放進你的護照。',
  lockedHintEn: 'Finish all 3 acts of the Churashima Inn stay story, and Midori the innkeeper will place this bookmark in your passport herself.',
  actsTotal: 3,
} as const;

export const OKINAWA_INN_BOOKMARK_COPY = {
  sectionCopyZh: '首里赤瓦古民家民宿「美ら島の宿」的住宿紀念書籤。完成民宿三幕劇情後，女將・みどり的餞別會收藏在這本護照裡。',
  sectionCopyEn: 'A stay keepsake from the Shuri red-tile guesthouse Churashima Inn. Finish all three inn story acts, and Midori the innkeeper’s farewell gift will be kept in this passport.',
  statusNoteZh: '住宿劇情 3/3 幕已完成 · 已收藏於冒險者護照',
  statusNoteEn: 'All 3 inn story acts complete · Kept in your Adventurer Passport',
  lockedNoteZh: '收集條件：完成首里赤瓦古民家民宿住宿劇情 3/3 幕',
  lockedNoteEn: 'To collect: finish all 3 acts of the Churashima Inn stay story',
} as const;
