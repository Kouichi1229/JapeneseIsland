/**
 * 御台場海濱公園沙盒的牌面文字與 HUD 文案（純資料，禁 React／three）。
 *
 * 日文設計字樣固定顯示，中文／英文隨語系切換；英文版不得殘留任何中日文。
 * 尺寸表在 `odaibaParkLayout.ts`，本檔只放玩家看得到的文字。
 */

/** 牌面文字：日文設計字樣固定顯示，中文／英文隨語系切換。 */
export const ODAIBA_PARK_SIGNS = {
  park: { ja: 'お台場海浜公園', zh: '御台場海濱公園', en: 'Odaiba Marine Park' },
  pier: { ja: 'お台場海浜公園船着場', zh: '御台場海濱公園船著場', en: 'Odaiba Marine Park Pier' },
  waitingRoom: { ja: '海上バス待合所', zh: '海上巴士候船室', en: 'Water Bus Waiting Room' },
  office: { ja: '管理事務所', zh: '御台場海濱公園管理事務所', en: 'Park Management Office' },
  beach: { ja: '遊泳・釣り禁止', zh: '禁止游泳與釣魚', en: 'No Swimming or Fishing' },
  boardShed: { ja: 'ボード保管庫', zh: '艇庫', en: 'Board Storage' },
  marineHouse: { ja: 'マリンハウス', zh: 'Marine House', en: 'Marine House' },
  aquaCity: { ja: 'アクアシティお台場', zh: 'AQUA CITY ODAIBA', en: 'AQUA CITY ODAIBA' },
  decks: { ja: 'デックス東京ビーチ', zh: 'DECKS Tokyo Beach', en: 'DECKS Tokyo Beach' },
  digitalBoard: { ja: 'お台場デジタル掲示板', zh: '台場電子看板', en: 'Odaiba Digital Board' },
  /** 電子看板的標題（牌框上的固定字樣）。 */
  digitalWelcome: {
    ja: 'お台場海浜公園｜ようこそお台場へ',
    zh: '御台場海濱公園｜歡迎來到台場',
    en: 'Odaiba Marine Park | Welcome to Odaiba',
  },
  /** 入口電子看板的橫向滾動 LED 跑馬燈文字（日文設計字樣＋中文／英文）。 */
  digitalMarquee: {
    ja: '★ ようこそお台場海浜公園へ！潮風とレインボーブリッジの絶景をお楽しみください ★ 歡迎來到御台場海濱公園！',
    zh: '★ 歡迎來到御台場海濱公園！海風與彩虹大橋的絕景就在眼前 ★ お台場海浜公園',
    en: '★ Welcome to Odaiba Marine Park! Enjoy the sea breeze and the Rainbow Bridge view ★',
  },
  fort: { ja: '台場公園（第三台場跡）', zh: '台場公園（第三台場跡）', en: 'Daiba Park (Third Battery)' },
  cannon: { ja: '砲台跡', zh: '砲台跡', en: 'Cannon Battery Site' },
  magazine: { ja: '火薬庫跡', zh: '火薬庫跡', en: 'Powder Magazine Site' },
  jinya: { ja: '陣屋跡', zh: '陣屋跡', en: 'Guard House Site' },
  kamado: { ja: 'かまど跡', zh: 'かまど跡', en: 'Hearth Site' },
  liberty: { ja: '自由の女神像', zh: '自由女神像', en: 'Statue of Liberty' },
} as const;

/** 沙盒 HUD 文案（繁中與英文同步維護）。 */
export const ODAIBA_PARK_UI = {
  title: { zh: '御台場海濱公園＆台場公園', en: 'Odaiba Marine Park & Daiba Park' },
  subtitle: { zh: '東京・台場　海濱實境漫遊', en: 'Tokyo Odaiba waterfront walk' },
  exit: { zh: '返回台場主島', en: 'Back to Odaiba' },
  hint: { zh: 'WASD／方向鍵移動，點擊地面自動走過去', en: 'WASD / arrow keys to walk, click the ground to walk there' },
  loading: { zh: '御台場海濱公園載入中…', en: 'Loading Odaiba Marine Park…' },
  loadingHint: { zh: '正在鋪設木棧道、沙灘與台場公園石垣', en: 'Laying the boardwalk, beach and the stone walls of Daiba Park' },
  districts: {
    west: { zh: '① 海濱木棧道・自由女神像', en: '① Seaside boardwalk & Liberty' },
    pier: { zh: '② 中央碼頭・船著場', en: '② Central pier' },
    beach: { zh: '③ おだいばビーチ・Marine House', en: '③ Odaiba Beach & Marine House' },
    south: { zh: '④ 南側海濱大道・AQUA CITY', en: '④ Seaside promenade & AQUA CITY' },
    fort: { zh: '⑤ 台場公園（第三台場跡）', en: '⑤ Daiba Park (Third Battery)' },
  },
  enter: { zh: '進入御台場公園', en: 'Enter Odaiba Marine Park' },
} as const;
