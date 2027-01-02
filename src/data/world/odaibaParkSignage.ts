/**
 * 御台場海濱公園沙盒的牌面文字與 HUD 文案（純資料，禁 React／three）。
 *
 * 3D 場景內的牌面一律「日文 ＋ 英文」兩行（`ja`／`en`），**嚴禁出現中文**；
 * 中文只留在 HUD 文案（`ODAIBA_PARK_UI`，不屬於 3D 場景）。
 * 尺寸表在 `odaibaParkLayout.ts`，本檔只放玩家看得到的文字。
 */

/**
 * 3D 牌面文字：第一行日文設計字樣、第二行英文，`zh` 只給 HUD 對照用、
 * `OdaibaParkSigns` 不得把它畫到任何 3D 牌面上。
 */
export const ODAIBA_PARK_SIGNS = {
  park: { ja: 'お台場海浜公園', zh: '御台場海濱公園', en: 'ODAIBA MARINE PARK' },
  pier: { ja: '水上バス乗り場', zh: '水上巴士乘船處', en: 'WATER BUS PIER' },
  waitingRoom: { ja: '海上バス待合所', zh: '海上巴士候船室', en: 'WATER BUS WAITING ROOM' },
  office: { ja: '海浜公園管理事務所', zh: '海濱公園管理事務所', en: 'PARK MANAGEMENT OFFICE' },
  beach: { ja: 'おだいばビーチ', zh: '御台場沙灘', en: 'ODAIBA BEACH' },
  boardShed: { ja: 'ボード保管庫', zh: '艇庫', en: 'BOARD STORAGE' },
  marineHouse: { ja: 'マリンハウス', zh: '海濱會館', en: 'MARINE HOUSE' },
  aquaCity: { ja: 'アクアシティお台場', zh: 'AQUA CITY ODAIBA', en: 'AQUA CITY ODAIBA' },
  decks: { ja: 'デックス東京ビーチ', zh: 'DECKS Tokyo Beach', en: 'DECKS TOKYO BEACH' },
  digitalBoard: { ja: 'お台場デジタル掲示板', zh: '台場電子看板', en: 'ODAIBA DIGITAL BOARD' },
  /** 電子看板的標題（牌框上的固定字樣）。 */
  digitalWelcome: {
    ja: 'お台場海浜公園｜ようこそお台場へ',
    zh: '御台場海濱公園｜歡迎來到台場',
    en: 'ODAIBA MARINE PARK | WELCOME TO ODAIBA',
  },
  /**
   * 入口電子看板的橫向滾動 LED 跑馬燈：**純日文＋英文**（零中文），
   * 文字由右側進入、向左平穩滾動，形成正常的閱讀方向。
   */
  digitalMarquee: {
    ja: '★ ようこそお台場海浜公園へ！ WELCOME TO ODAIBA MARINE PARK ★ ',
  },
  fort: { ja: '台場公園（第三台場跡）', zh: '台場公園（第三台場跡）', en: 'DAIBA PARK' },
  cannon: { ja: '砲台跡', zh: '砲台跡', en: 'CANNON BATTERY SITE' },
  magazine: { ja: '火薬庫跡', zh: '火藥庫跡', en: 'POWDER MAGAZINE SITE' },
  jinya: { ja: '陣屋跡', zh: '陣屋跡', en: 'GUARD HOUSE SITE' },
  kamado: { ja: 'かまど跡', zh: 'かまど跡', en: 'HEARTH SITE' },
  liberty: { ja: '自由の女神像', zh: '自由女神像', en: 'STATUE OF LIBERTY' },
  /** 分區④：AQUA CITY 二樓連通 Sky Walk 的玻璃自動門燈箱。 */
  mallDoor: { ja: 'アクアシティ 2F 連絡口', zh: 'AQUA CITY 二樓連通口', en: 'AQUA CITY 2F SKY WALK GATE' },
  /** 南側天際線：富士電視台本社大樓的門牌。 */
  fujiTv: { ja: 'フジテレビ本社ビル', zh: '富士電視台本社大樓', en: 'FUJI TV HEADQUARTERS' },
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
