/**
 * 和田家室內圍爐裏座敷的房間尺寸、機位與安全淨距（純計算）。
 *
 * 沿用金澤茶街室內相機的守門方式：機位離四面牆與天花板都留 0.55m 淨距，
 * 玩家關掉提示或拖曳視角都不會把鏡頭推進牆體。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

export const SHIRAKAWA_ROOM = {
  /** 房間淨寬（x）。 */
  width: 10,
  /** 房間淨深（z）。 */
  depth: 8,
  /** 天花板高度。 */
  height: 2.9,
  /** 地板高度。 */
  floorY: 0,
  /** 相機與牆面、天花板的最小淨距（公尺）。 */
  cameraClearance: 0.55,
} as const;

export const SHIRAKAWA_INTERIOR_CAMERA = {
  position: [0, 2.3, 2.9] as [number, number, number],
  target: [0, 0.95, -1.1] as [number, number, number],
  fov: 54,
} as const;

/** 下沉式方形圍爐裏：切妻屋頂下的生活中心。 */
export const SHIRAKAWA_IRORI = {
  x: 0,
  z: -0.6,
  size: 1.5,
  /** 下沉深度。 */
  depth: 0.34,
  /** 圍爐邊框高度。 */
  rimHeight: 0.1,
  /** 懸吊鐵鍋的中心高度。 */
  potY: 1.05,
  /** 自在鉤從天花板垂下的長度。 */
  hookLength: 1.55,
} as const;

/** 榻榻米坐墊：四張圍著圍爐裏。 */
export const SHIRAKAWA_INTERIOR_SEATS: readonly { x: number; z: number; rotation: number }[] = [
  { x: -1.7, z: -0.6, rotation: Math.PI / 2 },
  { x: 1.7, z: -0.6, rotation: -Math.PI / 2 },
  { x: 0, z: 1.0, rotation: Math.PI },
  { x: 0, z: -2.2, rotation: 0 },
];

/** 進屋後的站立點與面向：站在座敷走道、室內機位看得到的空地，面向圍爐裏。 */
export const SHIRAKAWA_INTERIOR_ENTRY = { x: -1.1, z: 1.4, yaw: 2.64 } as const;

export interface ShirakawaInteriorClearance {
  left: number;
  right: number;
  front: number;
  back: number;
  ceiling: number;
}

/** 相機離四面牆與天花板的淨距；數值皆為公尺。 */
export function shirakawaInteriorClearances(
  position: readonly [number, number, number] = SHIRAKAWA_INTERIOR_CAMERA.position,
): ShirakawaInteriorClearance {
  const [x, y, z] = position;
  return {
    left: x + SHIRAKAWA_ROOM.width / 2,
    right: SHIRAKAWA_ROOM.width / 2 - x,
    front: SHIRAKAWA_ROOM.depth / 2 - z,
    back: z + SHIRAKAWA_ROOM.depth / 2,
    ceiling: SHIRAKAWA_ROOM.height - y,
  };
}

/** 機位是否安全：四面牆與天花板都保留 `cameraClearance` 以上的淨距。 */
export function shirakawaInteriorCameraSafe(
  position: readonly [number, number, number] = SHIRAKAWA_INTERIOR_CAMERA.position,
): boolean {
  const clearance = shirakawaInteriorClearances(position);
  return Object.values(clearance).every((value) => value >= SHIRAKAWA_ROOM.cameraClearance);
}

/** 相機視線落點是否仍在房間內（不會穿牆看向屋外）。 */
export function shirakawaInteriorTargetInsideRoom(
  target: readonly [number, number, number] = SHIRAKAWA_INTERIOR_CAMERA.target,
): boolean {
  const [x, y, z] = target;
  return Math.abs(x) < SHIRAKAWA_ROOM.width / 2
    && Math.abs(z) < SHIRAKAWA_ROOM.depth / 2
    && y > 0 && y < SHIRAKAWA_ROOM.height;
}
