export type ChangelogEntry = {
  version: string;
  date: string;
  title: string;
  highlights: string[];
  actionLink?: string;
};

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: 'v1.6',
    date: '2026-12-16',
    title: '🌸 四季彩・網美運河長島 × 新手導覽手札',
    highlights: [
      '新增第 15 座無橋秘境「四季彩・網美運河長島」：同一條運河上串連春櫻、夏燈、秋楓、冬雪。',
      '達標 5 題／3 打卡／1 特產任一項，即可在港口傳送陣開啟秘境航道。',
      '首次登島自動顯示 4 步旅人手札導覽，右上角 ❓ 玩法導覽可隨時重看。',
      '運河島支援點擊散步、和風煙火、夏夜水燈、小鴨家族與 📸 網美拍照模式（3 種姿勢）。',
    ],
    actionLink: '/',
  },
  {
    version: 'v1.5',
    date: '2026-12-16',
    title: '🧭 群島地圖導覽全面煥新',
    highlights: [
      '右上工具列改為單行膠囊按鈕，窄螢幕自動收納進「⚙️ 檢視設定」。',
      '左下群島導覽合併為可收合的單行橫向捲動條，一鍵釋放完整海景。',
      'WASD 操作提示改為地圖上方的淡雅半透明小字，不再遮擋底部導覽。',
    ],
    actionLink: '/',
  },
  {
    version: 'v1.4',
    date: '2026-12-10',
    title: '🏪 14 縣市特產商店正式開張',
    highlights: [
      '每座島嶼新增專屬特產店，收藏 42 款日本縣市名產。',
      '金幣可兌換限定紀念品與稀有穿搭配件。',
    ],
  },
  {
    version: 'v1.3',
    date: '2026-12-03',
    title: '🎭 360° 換裝台與 Q 版角色升級',
    highlights: [
      '新增可旋轉的 360° 角色展示台，挑選配件更直覺。',
      'Q 版冒險者外觀全面翻新，支援存檔代碼匯出與匯入。',
    ],
  },
  {
    version: 'v1.2',
    date: '2026-11-26',
    title: '📓 日系筆記本花丸錯題本',
    highlights: [
      '錯題自動收入手帳風複習本，答對可蓋上花丸印章。',
      '支援依島嶼、JLPT 等級與題型篩選複習。',
    ],
    actionLink: '/review',
  },
  {
    version: 'v1.1',
    date: '2026-11-19',
    title: '📚 137 題 N5～N1 語感題庫全面重寫',
    highlights: [
      '每題補上語域與場面線索，詳解逐一比較相近句型。',
      '新增跨級別同島比較，從初級用法一路延伸到 N1。',
    ],
    actionLink: '/progress',
  },
];

export const LATEST_CHANGELOG_VERSION = CHANGELOG_ENTRIES[0]?.version ?? '';
