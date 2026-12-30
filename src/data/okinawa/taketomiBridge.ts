/**
 * 竹富島星砂沙洲與跨海弧形木橋的尺寸與欄杆碰撞（純資料層）。
 *
 * 地形高度計算在 `features/okinawa/engine/okinawaWalkSurface`，
 * 碰撞箱由 `worldProps` 併入全島清冊；兩端與欄杆的數字只留在這裡一份。
 * 本檔不得引入 three／React／瀏覽器 API。
 */
export const OKINAWA_TAKETOMI_ISLET = { x: 0, z: -32.0, radius: 6.4 } as const;

/** 跨海弧形木橋：橋面在中段抬高，兩端貼齊海岸與沙洲。 */
export const OKINAWA_TAKETOMI_BRIDGE = {
  halfWidth: 1.35,
  nearZ: -22.3,
  farZ: -25.7,
  rise: 0.55,
} as const;

/** 木橋兩側欄杆的碰撞厚度與內縮距離（與 3D 木欄杆同一組數字）。 */
const RAIL_THICKNESS = 0.12;
const RAIL_INSET = 0.06;

export interface TaketomiBridgeRailBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** 橋面左右兩側的木欄杆：角色只能走在橋中央，無法從側面跨出落海。 */
export const TAKETOMI_BRIDGE_RAIL_BOXES: readonly TaketomiBridgeRailBox[] = ([-1, 1] as const).map((side) => {
  const x = side * (OKINAWA_TAKETOMI_BRIDGE.halfWidth - RAIL_INSET);
  return {
    id: `taketomi-bridge-rail-${side < 0 ? 'west' : 'east'}`,
    minX: x - RAIL_THICKNESS / 2,
    maxX: x + RAIL_THICKNESS / 2,
    minZ: OKINAWA_TAKETOMI_BRIDGE.farZ,
    maxZ: OKINAWA_TAKETOMI_BRIDGE.nearZ,
  };
});
