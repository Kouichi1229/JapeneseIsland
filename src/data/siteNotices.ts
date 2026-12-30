/**
 * 全站 Footer 的正式聲明文案（純資料）。
 *
 * 四項聲明：創島時間戳與著作權、語音技術來源、AI 協作原創聲明、實景地名免責聲明。
 * 只放字串，不得引入 React、瀏覽器 API 或任何領域邏輯。
 */

export type SiteNoticeLocale = 'zh' | 'en';

export interface SiteNoticeCopy {
  /** `© 2026 太陽島（JapeneseIsland）｜2026/12/13 創建島嶼…` */
  copyright: string;
  /** AivisSpeech／VOICEVOX 語音來源標註。 */
  voiceCredits: string;
  /** 展開區的標題。 */
  noticesSummary: string;
  /** AI 協作原創聲明。 */
  aiStatement: string;
  /** 實景地名非官方免責聲明。 */
  disclaimer: string;
}

export const SITE_ISLAND_CREATED_AT = '2026/12/13';

export const SITE_NOTICES: Record<SiteNoticeLocale, SiteNoticeCopy> = {
  zh: {
    copyright: '© 2026 太陽島（JapeneseIsland）｜2026/12/13 創建島嶼・原創日語學習企劃',
    voiceCredits: 'Voice Credits：沖繩旅行島電車／接駁廣播使用 AivisSpeech: 水巻咲（© TakoeProject）製作；首里民宿女將みどり使用 AivisSpeech: AI声優-金苗製作；沖繩島男聲使用 VOICEVOX: 雀松朱司製作；戀愛心動島角色配音使用 VOICEVOX 製作（Momo: 雨晴はう／Ren: 玄野武宏／Kotoha: 冥鳴ひまり／Shion: 剣崎雌雄／Reina: 東北きりたん／Haru: 離途）；金澤茶街敬語語音 Tαkoe:鰻川叶恵、Tαkoe:地良谷詩。',
    noticesSummary: 'AI 協作原創聲明與實景地名免責聲明',
    aiStatement: '本專案由創作者主導企劃、世界觀與互動設計，並結合 AI 工具輔助程式開發與視覺構思；全站場景、劇情與介面均為原創製作，未使用任何未授權第三方商業素材。',
    disclaimer: '島嶼場景靈感取材自日本各地風土文化，出現之真實地名、車站與設施名稱僅作語言學習與虛擬觀光情境使用，與各該官方機構、鐵道公司或商業品牌無任何隸屬或合作關係。',
  },
  en: {
    copyright: '© 2026 JapeneseIsland (Pokapoka Sun Island) | Island created 2026/12/13 · An original Japanese-learning project',
    voiceCredits: 'Voice Credits: Okinawa Travel Island train/shuttle announcements voiced with AivisSpeech: 水巻咲 (© TakoeProject); Shuri inn hostess Midori voiced with AivisSpeech: AI声優-金苗; Okinawa Island male voices powered by VOICEVOX: 雀松朱司; Romance Island character voices powered by VOICEVOX (Momo: 雨晴はう / Ren: 玄野武宏 / Kotoha: 冥鳴ひまり / Shion: 剣崎雌雄 / Reina: 東北きりたん / Haru: 離途); Kanazawa tea street keigo voices Tαkoe:鰻川叶恵、Tαkoe:地良谷詩.',
    noticesSummary: 'AI collaboration statement and real-place disclaimer',
    aiStatement: 'The creator led the planning, world-building and interaction design of this project, with AI tools assisting code development and visual ideation. Every scene, story and interface is original work, and no unlicensed third-party commercial assets are used.',
    disclaimer: 'The island settings are inspired by regional cultures across Japan. Real place names, stations and facility names appear only for language-learning and virtual sightseeing contexts, and imply no affiliation or partnership with the respective official bodies, railway operators or commercial brands.',
  },
};
