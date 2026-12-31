/**
 * 金澤茶街・淺野川石橋的純幾何計畫。
 *
 * 橋面拱線、橋台、水中橋墩、欄杆立柱與橋頭燈全部集中在這裡；
 * 3D 元件只讀取，不另寫尺寸。石橋退到街道北側盡頭之外的河面，
 * 只當收束視野的遠景地標，橋墩與橋身不碰護岸牆體與岸邊綠地。
 */

export const TEA_STREET_BRIDGE = {
  /** 橋軸線：河岸佈告欄更前方的河面，與街道、護岸、植栽帶完全分離。 */
  z: -52,
  /** 街道側橋端落在水面，不再埋進護岸（REVETMENT.outerX = -2.8）。 */
  nearX: -2.7,
  farX: -9.46,
  /** 橋端橋面高：與護岸壓頂齊平，遠看仍是一條水平收邊。 */
  deckEndY: 0.98,
  /** 拱高（橋心比橋端高）。 */
  deckRise: 0.86,
  deckThickness: 0.22,
  deckWidth: 2.2,
  railHeight: 0.94,
  railPostSpacing: 0.95,
  /** 兩座橋墩落在水面（RIVER_BANK.minX = -5.4 之外）。 */
  pierTs: [0.45, 0.75],
  pierRadius: 0.34,
  riverbedY: -2.6,
  /** 橋台頂比橋面底高 2cm，交疊不共面。 */
  abutmentTopY: 0.78,
  abutmentHalfDepthX: 0.42,
  abutmentHalfWidthZ: 1.42,
  /** 對岸石堤：橋端整段埋進堤體，不會停在半空。 */
  quayNearX: -9.3,
  quayFarX: -10.9,
  quayTopY: 0.9,
  quayHalfLength: 3.6,
  lampInsetX: 0.3,
  lampHeight: 1.55,
  colors: {
    deck: '#d6cfbf',
    deckEdge: '#c3bba9',
    abutment: '#c0b8a8',
    pier: '#b7afa0',
    quay: '#bdb5a5',
    rail: '#9c9486',
    lamp: '#cdc5b4',
    lampGlow: '#ffcf8a',
  },
} as const;

export const TEA_STREET_BRIDGE_SPAN = TEA_STREET_BRIDGE.nearX - TEA_STREET_BRIDGE.farX;

export interface TeaStreetBridgeFootprint {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** 整座橋（含橋台與對岸石堤）的平面包圍盒；用來稽核與護岸、綠地零交集。 */
export function teaStreetBridgeFootprint(): TeaStreetBridgeFootprint {
  const halfZ = Math.max(TEA_STREET_BRIDGE.deckWidth / 2, TEA_STREET_BRIDGE.quayHalfLength);
  return {
    minX: TEA_STREET_BRIDGE.farX - 0.12 - TEA_STREET_BRIDGE.abutmentHalfDepthX,
    maxX: TEA_STREET_BRIDGE.nearX + 0.12 + TEA_STREET_BRIDGE.abutmentHalfDepthX,
    minZ: TEA_STREET_BRIDGE.z - halfZ,
    maxZ: TEA_STREET_BRIDGE.z + halfZ,
  };
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 沿橋軸的參數位置：街道側 0、對岸 1。 */
export function bridgeTAt(x: number): number {
  return clamp01((TEA_STREET_BRIDGE.nearX - x) / TEA_STREET_BRIDGE_SPAN);
}

/** 橋面拱線：兩端同高、橋心最高，中點斜率為零。 */
export function bridgeDeckYAt(x: number): number {
  return TEA_STREET_BRIDGE.deckEndY + TEA_STREET_BRIDGE.deckRise * Math.sin(Math.PI * bridgeTAt(x));
}

export function bridgeDeckUndersideAt(x: number): number {
  return bridgeDeckYAt(x) - TEA_STREET_BRIDGE.deckThickness;
}

export type BridgeProfilePoint = { x: number; y: number; undersideY: number; t: number };

/** 橋面剖面取樣點（含兩端），3D 直接擠出成板，不用方塊階梯拼接。 */
export function bridgeProfilePoints(steps = 24): BridgeProfilePoint[] {
  const safeSteps = Math.max(2, Math.floor(steps));
  return Array.from({ length: safeSteps + 1 }, (_, index) => {
    const t = index / safeSteps;
    const x = TEA_STREET_BRIDGE.nearX - TEA_STREET_BRIDGE_SPAN * t;
    const y = bridgeDeckYAt(x);
    return { x, y, undersideY: y - TEA_STREET_BRIDGE.deckThickness, t };
  });
}

/** 水中橋墩的 x：一律落在河面，不站在植栽帶上。 */
export function bridgePierXs(): number[] {
  return TEA_STREET_BRIDGE.pierTs.map((t) => TEA_STREET_BRIDGE.nearX - TEA_STREET_BRIDGE_SPAN * t);
}

/** 橋墩頂頂住橋面底（+1cm 交疊），不留縫。 */
export function bridgePierTopY(x: number): number {
  return bridgeDeckUndersideAt(x) + 0.01;
}

/** 兩側欄杆立柱的 x：等距、含兩端，欄杆不會中途斷掉。 */
export function bridgeRailPostXs(): number[] {
  const count = Math.ceil(TEA_STREET_BRIDGE_SPAN / TEA_STREET_BRIDGE.railPostSpacing) + 1;
  return Array.from({ length: count }, (_, index) => TEA_STREET_BRIDGE.nearX - (TEA_STREET_BRIDGE_SPAN * index) / (count - 1));
}

/** 四顆橋頭燈：兩端各一對，站在橋面上、位於欄杆內側。 */
export function bridgeLampPositions(): { x: number; z: number; y: number }[] {
  const zOffset = TEA_STREET_BRIDGE.deckWidth / 2 - 0.22;
  const nearX = TEA_STREET_BRIDGE.nearX - TEA_STREET_BRIDGE.lampInsetX;
  const farX = TEA_STREET_BRIDGE.farX + TEA_STREET_BRIDGE.lampInsetX;
  return [nearX, farX].flatMap((x) => [
    { x, z: TEA_STREET_BRIDGE.z - zOffset, y: bridgeDeckYAt(x) },
    { x, z: TEA_STREET_BRIDGE.z + zOffset, y: bridgeDeckYAt(x) },
  ]);
}
