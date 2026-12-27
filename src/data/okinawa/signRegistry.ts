/**
 * 沖繩旅行島四張分區地圖的招牌／看板／路牌／站名牌註冊表（純資料層）。
 *
 * 每個物件只記錄「牌面中心、實際寬高厚、朝向」與支撐柱的相對世界座標，
 * 幾何稽核（包圍盒重疊、柱子貫穿牌面）在
 * `features/okinawa/engine/okinawaSignageAudit.ts` 以純函式驗證。
 * 3D 元件與測試共用同一組數字，因此招牌永遠不會再走位或穿模。
 */
import type { OkinawaTourZoneId } from './tourZones';
import {
  KOKUSAI_ARCADE,
  KOKUSAI_ARCH,
  KOKUSAI_SHOP_FRONT_X,
  KOKUSAI_SHOPS,
  KOKUSAI_SODE_KANBAN,
  kokusaiSodeKanbanX,
} from './kokusaiDori';
import {
  KOKUSAI_DORI_PROPS,
  NAHA_AIRPORT_PROPS,
  SENAGA_PROPS,
  SHURI_STREET_PROPS,
  TAKETOMI_PROPS,
} from './worldProps';
import { SENAGA_CLUSTER_PALMS } from './senagaTerrace';
import { SHURI_CASTLE, SHURI_CASTLE_PLAQUES } from './shuriCastle';

/** 木牌式路標（`SignBoard`）的共用尺寸：立柱只接到牌面下緣。 */
export const SIGNBOARD_PANEL = {
  width: 1.0,
  height: 0.38,
  centerY: 2.05,
  thickness: 0.05,
  postRadius: 0.05,
  /** 立柱頂端與牌面下緣的 2cm 裝飾接頭。 */
  postGap: 0.02,
  /** 牌面下緣的世界高度。 */
  get bottomY() {
    return this.centerY - this.height / 2;
  },
} as const;

export type OkinawaSignMount = 'post' | 'wall' | 'roof' | 'gate' | 'blade';

export interface OkinawaSignPost {
  id: string;
  /** 世界座標（柱心）。 */
  x: number;
  z: number;
  radius: number;
  /** 柱頂世界高度；必須不高於牌面下緣。 */
  topY: number;
}

export interface OkinawaSignSpec {
  id: string;
  zoneId: OkinawaTourZoneId;
  label: string;
  mount: OkinawaSignMount;
  /** 牌面中心世界座標。 */
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  thickness: number;
  /** 牌面繞 Y 軸的朝向。 */
  yaw: number;
  posts: readonly OkinawaSignPost[];
}

/** 結構立柱（牌樓柱、拱廊柱、電線桿、椰子樹幹）；任何牌面都不可與柱心交疊。 */
export interface OkinawaSignColumn {
  id: string;
  x: number;
  z: number;
  radius: number;
  topY: number;
}

function postSign(
  id: string,
  zoneId: OkinawaTourZoneId,
  label: string,
  x: number,
  z: number,
  yaw = 0,
): OkinawaSignSpec {
  return {
    id,
    zoneId,
    label,
    mount: 'post',
    x,
    y: SIGNBOARD_PANEL.centerY,
    z,
    width: SIGNBOARD_PANEL.width,
    height: SIGNBOARD_PANEL.height,
    thickness: SIGNBOARD_PANEL.thickness,
    yaw,
    posts: [{
      id: `${id}-post`,
      x,
      z,
      radius: SIGNBOARD_PANEL.postRadius,
      topY: SIGNBOARD_PANEL.centerY - SIGNBOARD_PANEL.height / 2 - SIGNBOARD_PANEL.postGap,
    }],
  };
}

export function signBoardSpecs(
  zoneId: OkinawaTourZoneId,
  signs: readonly { x: number; z: number; text: string; rotation?: number }[],
): OkinawaSignSpec[] {
  return signs.map((sign) => postSign(
    `${zoneId}-${sign.text}`,
    zoneId,
    sign.text,
    sign.x,
    sign.z,
    sign.rotation ?? 0,
  ));
}

/**
 * 国際通り七間連棟商家的外牆招牌：每間店只有一塊。
 *
 * 直式店名一律改成日本商店街的「突出式袖看板」：牌面與外牆垂直、
 * 往人行道上空外推到白色遮雨棚外緣之外，並掛在帆布上方的二樓高度，
 * 因此從街頭正面或側面看都不會被遮雨棚切斷。橫式店招則抬到帆布上緣之上。
 */
const KOKUSAI_SHOP_SIGNS: OkinawaSignSpec[] = KOKUSAI_SHOPS.map((shop) => {
  const vertical = shop.signStyle === 'vertical';
  return {
    id: `kokusai-shop-sign-${shop.id}`,
    zoneId: 'kokusai-dori' as const,
    label: shop.signJa,
    mount: vertical ? 'blade' as const : 'wall' as const,
    x: vertical ? kokusaiSodeKanbanX(shop.side) : shop.side * (KOKUSAI_SHOP_FRONT_X - 0.05),
    y: vertical ? KOKUSAI_SODE_KANBAN.centerY : 2.7,
    z: shop.z,
    width: vertical ? KOKUSAI_SODE_KANBAN.width : Math.min(shop.width * 0.86, 3.0),
    height: vertical ? KOKUSAI_SODE_KANBAN.height : 0.34,
    thickness: vertical ? KOKUSAI_SODE_KANBAN.thickness : 0.05,
    // 袖看板與外牆垂直（牌面朝街道方向），走路逛商店街時文字完整可讀。
    yaw: vertical ? 0 : shop.side > 0 ? -Math.PI / 2 : Math.PI / 2,
    posts: [],
  };
});

/** 首里城兩座朱紅城門的匾額（正反兩面）。 */
const SHURI_GATE_SIGNS: OkinawaSignSpec[] = [
  { id: 'shuri-shureimon', label: '守礼の邦', config: SHURI_CASTLE.gate },
  { id: 'shuri-houshinmon', label: '奉神門', config: SHURI_CASTLE.innerGate },
].flatMap(({ id, label, config }) => [-1, 1].map((side) => ({
  id: `${id}-${side > 0 ? 'front' : 'back'}`,
  zoneId: 'shuri-street' as const,
  label,
  mount: 'gate' as const,
  x: config.x,
  y: config.height + 0.05,
  z: config.z + side * 0.26,
  width: 2.4,
  height: 0.44,
  thickness: 0.06,
  yaw: side > 0 ? Math.PI : 0,
  posts: [],
})));

/** 首里城正殿的唐破風匾額與御差床說明牌（都鎖在建築構件上）。 */
const SHURI_HALL_SIGNS: OkinawaSignSpec[] = [
  {
    id: 'shuri-seiden-plaque',
    zoneId: 'shuri-street',
    label: '首里城 正殿',
    mount: 'gate',
    x: (SHURI_CASTLE.doorMinX + SHURI_CASTLE.doorMaxX) / 2,
    y: SHURI_CASTLE.hallFloorY + 3.5 + 0.42,
    z: SHURI_CASTLE.hall.maxZ + 0.22,
    width: 2.4,
    height: 0.36,
    thickness: 0.06,
    yaw: 0,
    posts: [],
  },
  {
    id: 'shuri-throne-plaque',
    zoneId: 'shuri-street',
    label: '御差床',
    mount: 'wall',
    x: SHURI_CASTLE.throne.x,
    y: SHURI_CASTLE.hallFloorY + 2.95,
    z: SHURI_CASTLE.throne.z - 0.46,
    width: 1.5,
    height: 0.3,
    thickness: 0.06,
    yaw: 0,
    posts: [],
  },
];

/** 首里城四座歷史說明牌：木牌鎖在小立柱上緣，柱心不穿出牌面。 */
const SHURI_PLAQUE_SIGNS: OkinawaSignSpec[] = SHURI_CASTLE_PLAQUES.map((plaque) => ({
  id: plaque.id,
  zoneId: 'shuri-street' as const,
  label: plaque.titleJa,
  mount: 'post' as const,
  x: plaque.x,
  y: plaque.y + 1.02,
  z: plaque.z,
  width: 0.72,
  height: 0.48,
  thickness: 0.05,
  yaw: 0,
  posts: [{
    id: `${plaque.id}-post`,
    x: plaque.x,
    z: plaque.z,
    radius: 0.045,
    topY: plaque.y + 0.78,
  }],
}));


/** 四張分區地圖的全部招牌、看板、路牌、城門匾額與說明牌。 */
export const OKINAWA_SIGNS: readonly OkinawaSignSpec[] = [
  ...signBoardSpecs('naha-airport', NAHA_AIRPORT_PROPS.signs),
  {
    id: 'naha-departure-lobby',
    zoneId: 'naha-airport',
    label: '出発ロビー',
    mount: 'wall',
    x: NAHA_AIRPORT_PROPS.departure.x + Math.sin(NAHA_AIRPORT_PROPS.departure.rotation) * 1.48,
    y: 2.05,
    z: NAHA_AIRPORT_PROPS.departure.z + Math.cos(NAHA_AIRPORT_PROPS.departure.rotation) * 1.48,
    width: 2.2,
    height: 0.5,
    thickness: 0.06,
    yaw: NAHA_AIRPORT_PROPS.departure.rotation,
    posts: [],
  },
  ...signBoardSpecs('kokusai-dori', KOKUSAI_DORI_PROPS.signs),
  ...KOKUSAI_SHOP_SIGNS,
  ...[-1, 1].map((side) => ({
    id: `kokusai-arch-${side > 0 ? 'front' : 'back'}`,
    zoneId: 'kokusai-dori' as const,
    label: '国際通り',
    mount: 'gate' as const,
    x: 0,
    y: KOKUSAI_ARCH.height - 0.7,
    z: KOKUSAI_ARCH.z + side * 0.12,
    width: 4.9,
    height: 0.95,
    thickness: 0.06,
    yaw: side > 0 ? 0 : Math.PI,
    posts: [],
  })),
  {
    id: 'kokusai-arcade-sign',
    zoneId: 'kokusai-dori' as const,
    label: '平和通り・市場本通り',
    mount: 'gate' as const,
    x: KOKUSAI_SHOP_FRONT_X - 0.24,
    y: KOKUSAI_ARCADE.height + 0.2,
    z: KOKUSAI_ARCADE.z,
    width: 2.6,
    height: 0.5,
    thickness: 0.06,
    yaw: -Math.PI / 2,
    posts: [],
  },
  ...signBoardSpecs('shuri-street', SHURI_STREET_PROPS.signs),
  {
    id: 'shuri-park-billboard',
    zoneId: 'shuri-street',
    label: '首里城公園',
    mount: 'post',
    x: 12.0,
    y: 1.8,
    z: -15.7,
    width: 2.6,
    height: 0.5,
    thickness: 0.06,
    yaw: Math.PI,
    posts: [-1, 1].map((side) => ({
      id: `shuri-park-post-${side}`,
      x: 12.0 + side * 1.36,
      z: -15.7,
      radius: 0.05,
      topY: 1.95,
    })),
  },
  {
    id: 'shuri-minshuku-billboard',
    zoneId: 'shuri-street',
    label: '首里の宿',
    mount: 'post',
    x: SHURI_STREET_PROPS.minshuku.x,
    y: 2.9,
    z: SHURI_STREET_PROPS.minshuku.z + 0.9,
    width: 1.8,
    height: 0.42,
    thickness: 0.06,
    yaw: Math.PI,
    posts: [-1, 1].map((side) => ({
      id: `shuri-minshuku-post-${side}`,
      x: SHURI_STREET_PROPS.minshuku.x + side * 0.95,
      z: SHURI_STREET_PROPS.minshuku.z + 0.9,
      radius: 0.05,
      topY: 2.69,
    })),
  },
  ...SHURI_GATE_SIGNS,
  ...SHURI_HALL_SIGNS,
  ...SHURI_PLAQUE_SIGNS,
];

/** 建築立柱、牌樓柱、電線桿與椰子樹幹：牌面中心不可落在這些柱心內。 */
export const OKINAWA_SIGN_COLUMNS: readonly OkinawaSignColumn[] = [
  ...[-1, 1].map((side) => ({
    id: `kokusai-arch-column-${side}`,
    x: (side * KOKUSAI_ARCH.width) / 2,
    z: KOKUSAI_ARCH.z,
    radius: 0.21,
    topY: KOKUSAI_ARCH.height,
  })),
  ...[-1, 1].map((side) => ({
    id: `kokusai-arcade-column-${side}`,
    x: KOKUSAI_SHOP_FRONT_X,
    z: KOKUSAI_ARCADE.z + side * KOKUSAI_ARCADE.postInset,
    radius: 0.17,
    topY: KOKUSAI_ARCADE.height,
  })),
  ...KOKUSAI_DORI_PROPS.utilityPoles.map(({ x, z }, index) => ({
    id: `kokusai-utility-column-${index}`,
    x,
    z,
    radius: 0.09,
    topY: 4.4,
  })),
  ...[
    ...KOKUSAI_DORI_PROPS.palms,
    ...NAHA_AIRPORT_PROPS.palms,
    ...SHURI_STREET_PROPS.palms,
    ...SENAGA_CLUSTER_PALMS,
    ...SENAGA_PROPS.palms,
    ...TAKETOMI_PROPS.palms,
  ].map(({ x, z }, index) => ({
    id: `palm-column-${index}`,
    x,
    z,
    radius: 0.18,
    topY: 4.2,
  })),
];
