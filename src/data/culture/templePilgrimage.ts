/**
 * 古寺區「五步驟參拜動線」的純資料（神佛雙模式的寺廟那一半）。
 *
 * 玩家走過和風連通橋進入右區古寺領土後，右側面板由神社的鳥居動線
 * 自動切成這五步：山門 → 常香爐 → 鐘樓 → 大本堂 → 納經所。
 * 每一步都綁定一個 3D 禮儀動作（`TempleGestureId`），落點 `anchor` 必須站在
 * 古寺島台的可走面上（守門測試以 `templeIslandWalkable` 驗證）。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

export type TempleStepId = 'sanmon' | 'censer' | 'bellTower' | 'hondo' | 'nokyosho';

/** 3D 玩家禮儀動作：山門鞠躬、常香爐撥煙、撞鐘、大本堂合掌、納經所領印。 */
export type TempleGestureId = 'bow' | 'waveIncense' | 'strikeBell' | 'gassho' | 'receiveSeal';

/** 古寺動線的圖示（由 `ShrineRouteIcons` 以同一組圓角描邊風格繪製）。 */
export type TempleStepIconId = 'sanmon' | 'censer' | 'bell' | 'gassho' | 'seal';

export interface TempleStepPhrase {
  ja: string;
  zh: string;
  en: string;
}

export interface TempleStep {
  id: TempleStepId;
  order: number;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  icon: TempleStepIconId;
  /** 觸發這個步驟時玩家在 3D 場景演出的動作。 */
  gesture: TempleGestureId;
  titleJa: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  /** 右側動線面板的一行提示。 */
  cueZh: string;
  cueEn: string;
  /** 步驟對應的日文祈福語／學習句。 */
  phrases: TempleStepPhrase[];
  /** 參拜落點：玩家站在這裡就能與該地標互動。 */
  anchor: { x: number; z: number; radius: number };
}

/** 山門前（參道西側、風雷門柱之前）。 */
export const TEMPLE_STEP_ANCHORS: Record<TempleStepId, { x: number; z: number; radius: number }> = {
  sanmon: { x: 17.7, z: 5, radius: 2.1 },
  /** 常香爐感應圈站在爐前的參道側邊：爐體本身是實體碰撞，玩家繞著它走。 */
  censer: { x: 28.2, z: 3.4, radius: 1.7 },
  /** 鐘樓感應圈落在石階正前方的空曠階面：四根木柱與護欄都加了玩家半徑緩衝，站位不卡柱。 */
  bellTower: { x: 29.0, z: 8.0, radius: 1.5 },
  hondo: { x: 31.5, z: 5, radius: 1.8 },
  nokyosho: { x: 32.4, z: 1.1, radius: 1.8 },
};

/**
 * 第一步的文化對照：神社入口是鳥居，寺廟入口是山門；
 * 兩者都不可踩在門檻（敷居）上。
 */
export const TEMPLE_SANMON_ETIQUETTE = {
  shrineJa: '鳥居',
  shrineZh: '鳥居',
  shrineEn: 'torii gate',
  templeJa: '山門',
  templeZh: '山門',
  templeEn: 'temple gate',
  contrastZh: '神社的入口是「鳥居（とりい）」，寺廟的入口是「山門（さんもん）」；山門多半有屋頂與門扉，是有門檻的建築。',
  contrastEn: 'A shrine is entered through a torii gate, while a temple is entered through a sanmon gate — a roofed gateway with a real threshold.',
  thresholdZh: '跨過山門時請輕輕一禮，腳步跨過門檻（敷居），不要踩在門檻上。',
  thresholdEn: 'Bow slightly as you pass, and step over the wooden threshold rather than standing on it.',
} as const;

/** 第四步的紅線：寺廟合掌不拍手。 */
export const TEMPLE_GASSHO_ETIQUETTE = {
  clapZh: '不可拍手',
  clapEn: 'No clapping',
  bodyZh: '寺廟參拜是「合掌一禮」：雙手在胸前靜靜合十、低頭致意，不拍手。拍手（柏手）是神社的作法。',
  bodyEn: 'At a temple you press your palms together in a silent bow. Clapping belongs to shrine worship, so keep both hands still.',
  phraseJa: '南無観世音菩薩',
} as const;

export const TEMPLE_PILGRIMAGE_STEPS: TempleStep[] = [
  {
    id: 'sanmon',
    order: 1,
    nameJa: '山門',
    nameZh: '山門一禮',
    nameEn: 'Gate bow',
    icon: 'sanmon',
    gesture: 'bow',
    titleJa: '山門で一礼',
    titleZh: '山門前一禮',
    titleEn: 'A bow before the gate',
    bodyZh: `${TEMPLE_SANMON_ETIQUETTE.contrastZh}${TEMPLE_SANMON_ETIQUETTE.thresholdZh}`,
    bodyEn: `${TEMPLE_SANMON_ETIQUETTE.contrastEn} ${TEMPLE_SANMON_ETIQUETTE.thresholdEn}`,
    cueZh: '在風雷山門前一禮，跨過門檻不踩門檻。',
    cueEn: 'Bow once at the Furai gate, then step over the threshold.',
    phrases: [
      { ja: '失礼いたします', zh: '打擾了（入門問候）', en: 'Pardon my visit (a greeting at the gate)' },
      { ja: 'お邪魔します', zh: '叨擾了（進入聖域）', en: 'Thank you for letting me enter' },
    ],
    anchor: TEMPLE_STEP_ANCHORS.sanmon,
  },
  {
    id: 'censer',
    order: 2,
    nameJa: '常香炉',
    nameZh: '常香爐撥煙',
    nameEn: 'Incense smoke',
    icon: 'censer',
    gesture: 'waveIncense',
    titleJa: '常香炉の煙を浴びる',
    titleZh: '常香爐撥煙祈福',
    titleEn: 'Fan the incense smoke over yourself',
    bodyZh: '走到常香爐前，雙手把裊裊白煙往頭頂與肩膀撥；據說把香煙撥到身上，身體不適的地方就會好起來。',
    bodyEn: 'Stand at the censer and fan the white smoke toward your head and shoulders. The smoke is said to heal whatever ails you.',
    cueZh: '雙手把香煙往頭頂與肩膀撥。',
    cueEn: 'Fan the smoke up over your head and shoulders.',
    phrases: [
      { ja: '頭が良くなりますように', zh: '願我頭腦清明', en: 'May my mind grow clear' },
      { ja: '体が丈夫になりますように', zh: '願我身體康健', en: 'May my body stay strong' },
    ],
    anchor: TEMPLE_STEP_ANCHORS.censer,
  },
  {
    id: 'bellTower',
    order: 3,
    nameJa: '鐘楼',
    nameZh: '敲響除夜鐘',
    nameEn: 'Ring the bell',
    icon: 'bell',
    gesture: 'strikeBell',
    titleJa: '弁天山鐘楼・除夜の鐘',
    titleZh: '弁天山鐘樓・敲響 108 除夜鐘',
    titleEn: 'Benzaiten bell tower: the 108 New Year bells',
    bodyZh: '走上鐘樓，推動撞木撞響青銅大梵鐘。除夜鐘要敲 108 下，象徵把一百零八種煩惱一一淨化。',
    bodyEn: 'Climb the bell tower and swing the wooden striker into the bronze bell. The 108 New Year strokes purify the 108 worldly worries one by one.',
    cueZh: '推動撞木撞鐘，開啟 108 除夜鐘淨化。',
    cueEn: 'Swing the striker and start purifying the 108 worries.',
    phrases: [
      { ja: '煩悩滅除', zh: '滅除煩惱', en: 'Worries cleared away' },
      { ja: '除夜の鐘', zh: '除夜之鐘', en: 'The New Year bell' },
    ],
    anchor: TEMPLE_STEP_ANCHORS.bellTower,
  },
  {
    id: 'hondo',
    order: 4,
    nameJa: '本堂',
    nameZh: '大本堂合掌',
    nameEn: 'Main hall gassho',
    icon: 'gassho',
    gesture: 'gassho',
    titleJa: '本堂で合掌一礼',
    titleZh: '大本堂合掌一禮（不拍手）',
    titleEn: 'A single gassho bow at the main hall',
    bodyZh: TEMPLE_GASSHO_ETIQUETTE.bodyZh,
    bodyEn: TEMPLE_GASSHO_ETIQUETTE.bodyEn,
    cueZh: '雙手胸前合十，靜靜一禮，不拍手。',
    cueEn: 'Press your palms together and bow quietly — no clapping.',
    phrases: [
      { ja: TEMPLE_GASSHO_ETIQUETTE.phraseJa, zh: '南無觀世音菩薩', en: 'Namu Kanzeon Bosatsu (homage to the bodhisattva)' },
      { ja: '合掌', zh: '合掌', en: 'Palms together' },
    ],
    anchor: TEMPLE_STEP_ANCHORS.hondo,
  },
  {
    id: 'nokyosho',
    order: 5,
    nameJa: '納経所',
    nameZh: '納經所領御朱印',
    nameEn: 'Seal office',
    icon: 'seal',
    gesture: 'receiveSeal',
    titleJa: '納経所で御朱印を授かる',
    titleZh: '納經所領取御朱印',
    titleEn: 'Receive a goshuin at the seal office',
    bodyZh: '在納經所向僧侶合掌致意，領受這座古剎的御朱印（遊戲原創圖樣），並獲得旅行金幣。',
    bodyEn: 'Bow to the monk at the seal office to receive this temple’s goshuin seal (an original game artwork) along with travel coins.',
    cueZh: '向僧侶合掌領取御朱印與旅行金幣。',
    cueEn: 'Bow to the monk to receive the seal and travel coins.',
    phrases: [
      { ja: '御朱印をお願いします', zh: '麻煩您為我寫御朱印', en: 'May I receive a goshuin, please?' },
      { ja: 'ありがとうございます', zh: '非常感謝', en: 'Thank you very much' },
    ],
    anchor: TEMPLE_STEP_ANCHORS.nokyosho,
  },
];

export const TEMPLE_STEP_IDS: TempleStepId[] = TEMPLE_PILGRIMAGE_STEPS.map((step) => step.id);

export function templeStep(id: TempleStepId): TempleStep {
  return TEMPLE_PILGRIMAGE_STEPS.find((step) => step.id === id) ?? TEMPLE_PILGRIMAGE_STEPS[0];
}

/** 領取御朱印時發放的旅行金幣。 */
export const TEMPLE_GOSHUIN_REWARD_COINS = 60;

/** 御朱印是遊戲原創圖樣，不是寺院官方授與品（與神社御朱印同一條說明）。 */
export const TEMPLE_GOSHUIN_NOTE = {
  zh: '此御朱印為遊戲原創圖樣，並非寺院官方授與品。',
  en: 'This goshuin is an original game artwork, not an official temple issuance.',
} as const;
