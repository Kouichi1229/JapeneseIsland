/**
 * 參拜禮儀資料（PRD §7.2）。
 *
 * 這裡只描述「一般神社常見流程」與少數知名例外，不是各神社官方規範；
 * UI 必須同時顯示「依現場公告為準」的提醒，且順序錯誤只提示重試、不扣永久進度。
 */

export type ShrineStationId = "torii" | "temizuya" | "haiden" | "shamusho";

export interface ShrineStation {
  id: ShrineStationId;
  order: number;
  nameJa: string;
  nameZh: string;
  descriptionZh: string;
  /** 2D 導覽與 3D 場景共用的提示句。 */
  cueZh: string;
}

export const SHRINE_STATIONS: ShrineStation[] = [
  {
    id: "torii",
    order: 1,
    nameJa: "鳥居",
    nameZh: "入口鳥居",
    descriptionZh: "穿過鳥居前先一禮，並盡量靠參道兩側行走；參道中央一般視為神明通行處。",
    cueZh: "鳥居前一禮，靠邊行走。",
  },
  {
    id: "temizuya",
    order: 2,
    nameJa: "手水舎",
    nameZh: "手水舍",
    descriptionZh: "以勺子依序清潔左手、右手、漱口，最後立起勺子並清潔勺柄。",
    cueZh: "左手 → 右手 → 漱口 → 立起勺子。",
  },
  {
    id: "haiden",
    order: 3,
    nameJa: "拝殿",
    nameZh: "拜殿",
    descriptionZh: "賽錢、搖鈴，再依一般流程「二拜二拍手一拜」向神明致意。",
    cueZh: "二拜 → 二拍手 → 許願 → 一拜。",
  },
  {
    id: "shamusho",
    order: 4,
    nameJa: "社務所",
    nameZh: "社務所",
    descriptionZh: "在社務所可領受御朱印；本遊戲以原創 SVG 御朱印示意，並非神社官方授與品。",
    cueZh: "可收藏遊戲原創御朱印。",
  },
];

export const SHRINE_STATION_IDS = SHRINE_STATIONS.map((station) => station.id);

export const TORII_ETIQUETTE = {
  titleJa: "鳥居をくぐる前に一礼",
  titleZh: "鳥居前一禮",
  bodyZh: "穿過鳥居前輕輕一鞠躬，並盡量靠參道兩側行走。參道中央一般被視為神明通行的路，各神社的實際規範仍以現場公告為準。",
} as const;

export type TemizuStepId = "left-hand" | "right-hand" | "rinse-mouth" | "stand-ladle";

export interface TemizuStep {
  id: TemizuStepId;
  order: number;
  nameJa: string;
  nameZh: string;
  instructionZh: string;
}

/** 手水舍順序：左手 → 右手 → 漱口 → 立起勺子（PRD §7.2）。 */
export const TEMIZU_STEPS: TemizuStep[] = [
  {
    id: "left-hand",
    order: 1,
    nameJa: "左手を清める",
    nameZh: "清潔左手",
    instructionZh: "右手拿勺子，舀水淋在左手上。",
  },
  {
    id: "right-hand",
    order: 2,
    nameJa: "右手を清める",
    nameZh: "清潔右手",
    instructionZh: "把勺子換到左手，舀水淋在右手上。",
  },
  {
    id: "rinse-mouth",
    order: 3,
    nameJa: "口をすすぐ",
    nameZh: "漱口",
    instructionZh: "將水倒入左手掌心，就著掌心輕輕漱口，不要讓勺子直接碰嘴。",
  },
  {
    id: "stand-ladle",
    order: 4,
    nameJa: "柄杓を立てる",
    nameZh: "立起勺子",
    instructionZh: "再次舀水清潔勺柄，最後把勺子立起、勺口朝下放回原位。",
  },
];

export const TEMIZU_STEP_IDS = TEMIZU_STEPS.map((step) => step.id);

export type SanpaiAction = "coin" | "bell" | "bow" | "clap" | "wish";

export interface SanpaiStep {
  key: string;
  action: SanpaiAction;
  /** 需要連續完成的次數（例如二拜 = 2）。 */
  count: number;
  titleJa: string;
  titleZh: string;
  instructionZh: string;
}

export interface ShrineRitualVariant {
  shrineId?: string;
  /** 適用神社名稱（僅供 UI 說明）。 */
  appliesToZh: string;
  clapCount: number;
  bowBeforeCount: number;
  bowAfterCount: number;
  summaryZh: string;
  noteZh: string;
}

/**
 * 一般神社常見流程：賽錢 → 搖鈴 → 二拜 → 二拍手 → 許願 → 一拜。
 * 五円的「ご縁」是諧音文化趣味，不是必要支付，也不保證結緣。
 */
export const DEFAULT_SANPAI_VARIANT: ShrineRitualVariant = {
  appliesToZh: "一般神社常見流程",
  clapCount: 2,
  bowBeforeCount: 2,
  bowAfterCount: 1,
  summaryZh: "二拜二拍手一拜",
  noteZh: "賽錢與搖鈴依現場狀況增減；五円的「ご縁」只是諧音趣味，不是必要支付，也不保證結緣。",
};

/** 少數知名例外；出雲大社為「二拜四拍手一拜」。 */
export const SHRINE_RITUAL_VARIANTS: Record<string, ShrineRitualVariant> = {
  "izumo-taisha": {
    shrineId: "izumo-taisha",
    appliesToZh: "出雲大社",
    clapCount: 4,
    bowBeforeCount: 2,
    bowAfterCount: 1,
    summaryZh: "二拜四拍手一拜",
    noteZh: "出雲大社的拍手次數與一般神社不同，通常為「二拜四拍手一拜」；實際作法仍以神社現場指引為準。",
  },
};

export function getSanpaiVariant(shrineId?: string): ShrineRitualVariant {
  return (shrineId && SHRINE_RITUAL_VARIANTS[shrineId]) || DEFAULT_SANPAI_VARIANT;
}

export function isSanpaiVariantException(shrineId?: string): boolean {
  return Boolean(shrineId && SHRINE_RITUAL_VARIANTS[shrineId]);
}

/** 依神社變體產生參拜步驟；一般流程與例外神社共用同一份順序定義。 */
export function getSanpaiSteps(variant: ShrineRitualVariant): SanpaiStep[] {
  return [
    {
      key: "offering",
      action: "coin",
      count: 1,
      titleJa: "賽銭",
      titleZh: "賽錢",
      instructionZh: "投入五円（ご縁）或依心意奉納；不投錢也完全可以。",
    },
    {
      key: "suzu",
      action: "bell",
      count: 1,
      titleJa: "鈴を鳴らす",
      titleZh: "搖鈴",
      instructionZh: "若有鈴緒，輕輕搖響；沒有鈴或標示不可搖時請跳過。",
    },
    {
      key: "bow-before",
      action: "bow",
      count: variant.bowBeforeCount,
      titleJa: `${variant.bowBeforeCount}拝`,
      titleZh: `${variant.bowBeforeCount} 次鞠躬`,
      instructionZh: "深深鞠躬，依節拍完成。",
    },
    {
      key: "clap",
      action: "clap",
      count: variant.clapCount,
      titleJa: `${variant.clapCount}拍手`,
      titleZh: `${variant.clapCount} 次拍手`,
      instructionZh: variant.clapCount === 2
        ? "雙手合十後拍手兩次，聲音清脆即可。"
        : `此神社常見 ${variant.clapCount} 次拍手，依現場指引完成。`,
    },
    {
      key: "wish",
      action: "wish",
      count: 1,
      titleJa: "願いを込める",
      titleZh: "許願",
      instructionZh: "雙手合十，安靜地向神明說出心願。",
    },
    {
      key: "bow-after",
      action: "bow",
      count: variant.bowAfterCount,
      titleJa: `${variant.bowAfterCount}拝`,
      titleZh: `${variant.bowAfterCount} 次鞠躬`,
      instructionZh: "最後再鞠躬一次，完成參拜。",
    },
  ];
}

export const SANPAI_ACTION_LABELS: Record<SanpaiAction, { ja: string; zh: string }> = {
  coin: { ja: "賽銭", zh: "賽錢" },
  bell: { ja: "鈴", zh: "搖鈴" },
  bow: { ja: "礼", zh: "鞠躬" },
  clap: { ja: "拍手", zh: "拍手" },
  wish: { ja: "祈り", zh: "許願" },
};

export const SHRINE_NPC_NAME_JA = "宮司さん";
export const SHRINE_NPC_NAME_ZH = "神職人員";

/**
 * 3D 參道動線的 5 個節點（PRD §2.2）。
 *
 * SHRINE_STATIONS 保留 2D 四站導覽的舊契約；這裡額外加入「專屬彩蛋」節點，
 * 讓右側動線清單可以同時支援自由走入與快捷跳轉。
 */
export type ShrineRouteNodeId = "torii" | "temizuya" | "haiden" | "egg" | "shamusho";

export type ShrineRouteIconId = "torii" | "ladle" | "saisen" | "sparkle" | "goshuin";

export interface ShrineRouteNode {
  id: ShrineRouteNodeId;
  order: number;
  nameJa: string;
  nameZh: string;
  icon: ShrineRouteIconId;
  descriptionZh: string;
  cueZh: string;
}

export const SHRINE_ROUTE_NODES: ShrineRouteNode[] = [
  {
    id: "torii",
    order: 1,
    nameJa: "鳥居",
    nameZh: "入口鳥居",
    icon: "torii",
    descriptionZh: "穿過鳥居前先一禮，並盡量靠參道兩側行走。",
    cueZh: "鳥居前一禮，靠邊走入參道。",
  },
  {
    id: "temizuya",
    order: 2,
    nameJa: "手水舎",
    nameZh: "手水舍",
    icon: "ladle",
    descriptionZh: "以勺子依序清潔左手、右手、漱口，最後立起勺子。",
    cueZh: "左手 → 右手 → 漱口 → 立起勺子。",
  },
  {
    id: "haiden",
    order: 3,
    nameJa: "拝殿",
    nameZh: "拜殿",
    icon: "saisen",
    descriptionZh: "賽錢、搖鈴，再依該社禮節向神明致意。",
    cueZh: "賽錢 → 搖鈴 → 二拜 → 拍手 → 許願 → 一拜。",
  },
  {
    id: "egg",
    order: 4,
    nameJa: "境内の彩り",
    nameZh: "專屬彩蛋",
    icon: "sparkle",
    descriptionZh: "每座神社都有獨立的境內互動，完成後會記入參拜紀錄。",
    cueZh: "輕重石、水占卜、抽籤、花帶、登高、四拍手、玉砂利、海上打卡。",
  },
  {
    id: "shamusho",
    order: 5,
    nameJa: "社務所",
    nameZh: "社務所",
    icon: "goshuin",
    descriptionZh: "完成參拜與境內彩蛋後，於社務所蓋章頒發御朱印。",
    cueZh: "蓋章頒發御朱印並寫入存檔。",
  },
];

export const SHRINE_ROUTE_NODE_IDS = SHRINE_ROUTE_NODES.map((node) => node.id);

export function getShrineRouteNode(id: ShrineRouteNodeId): ShrineRouteNode {
  return SHRINE_ROUTE_NODES.find((node) => node.id === id) ?? SHRINE_ROUTE_NODES[0];
}

/** 出雲大社「二拜四拍手一拜」的古禮提示卡（PRD §3.2 ⑥）。 */
export const IZUMO_ANCIENT_RITE = {
  shrineId: "izumo-taisha",
  titleJa: "出雲の古礼",
  titleZh: "出雲古禮",
  summaryZh: "二拜四拍手一拜",
  bodyJa: "出雲大社では「二拝四拍手一拝」で参拝します。",
  bodyZh: "出雲大社自古傳承「二拜四拍手一拜」，拍手比一般神社多兩次；實際作法仍以神社現場指引為準。",
  chantJa: "二拝・四拍手・一拝",
} as const;

export function isIzumoAncientRite(shrineId?: string): boolean {
  return shrineId === IZUMO_ANCIENT_RITE.shrineId;
}
