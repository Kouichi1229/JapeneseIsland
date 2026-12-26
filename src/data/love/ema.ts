/**
 * 結緣神社繪馬願望的純資料（範本、Kotoha 的掛牌、字數上限）。
 *
 * 玩家自己寫下的願望屬個人存檔，放在
 * `features/love/persistence/loveEmaStorage.ts`（獨立 key，不碰既有存檔格式）。
 */

export const LOVE_EMA_MAX_LENGTH = 40;
/** 繪馬架最多同時掛上的玩家願望數量，也是 3D 掛牌的實體上限。 */
export const LOVE_EMA_WALL_CAPACITY = 8;

export type LoveEmaTemplate = {
  id: string;
  textJa: string;
  textZh: string;
};

/** 一鍵填入的日文／中文戀愛祈願範本（素雅短句，不誇張）。 */
export const LOVE_EMA_TEMPLATES: LoveEmaTemplate[] = [
  { id: 'en-musubi', textJa: 'よき縁が結ばれますように。', textZh: '願良緣悄悄牽起。' },
  { id: 'eigao', textJa: '好きな人と笑って過ごせますように。', textZh: '願能與喜歡的人一起笑著度過。' },
  { id: 'ashita', textJa: 'また明日も、あなたに会えますように。', textZh: '願明天也能與你相見。' },
  { id: 'futari', textJa: '二人の時間が、長く続きますように。', textZh: '願兩人的時光長長久久。' },
];

export type LoveEmaPresetWish = {
  id: string;
  text: string;
  author: string;
};

/** Kotoha 代旅人掛上的三面素雅白木繪馬，固定出現在願望牆與 3D 繪馬架。 */
export const LOVE_EMA_KOTOHA_WISHES: LoveEmaPresetWish[] = [
  { id: 'kotoha-1', author: 'コトハ', text: 'この島に来てくれた旅人に、よい縁がありますように。' },
  { id: 'kotoha-2', author: 'コトハ', text: '今日も境内が、静かで優しい風に包まれますように。' },
  { id: 'kotoha-3', author: 'コトハ', text: 'また会えたら、この桜の下で一緒に願いましょう。' },
];
