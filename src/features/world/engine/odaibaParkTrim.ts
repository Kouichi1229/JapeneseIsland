/**
 * 御台場沙盒「立面收邊積木」：立體窗框、窗台石與屋簷封簷板（純幾何，禁 three／React）。
 *
 * 候船室與管理事務所的窗戶共用同一組算式：上下框、左右框、中央豎框與外凸窗台，
 * 框料断面全部由呼叫端的 `frame`／`sill` 尺寸決定，因此兩棟建築的窗框比例一致，
 * 不會出現「一棟是立體窗、一棟是貼紙」的落差。
 */
import { geo, type PartGroup, type PartMaterial, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';

export type TrimAxis = 'z' | 'x';

/** 沿牆面方向的箱體尺寸：`axis = 'x'` 時把寬度換到 Z 軸。 */
export const alongWall = (axis: TrimAxis, width: number, height: number, thickness: number): PartVec3 =>
  (axis === 'z' ? [width, height, thickness] : [thickness, height, width]);

/** 把沿牆面的位移換成世界座標（`out` 是往牆外推的距離）。 */
export function placeOnWall(x: number, y: number, z: number, axis: TrimAxis, offset: number, out: number): PartVec3 {
  return (axis === 'z' ? [x + offset, y, z + out] : [x + out, y, z + offset]) as PartVec3;
}

/**
 * 立體窗框（含中央豎框與外凸窗台石）。
 * `out` 是往牆外推的距離：窗框貼在玻璃外 1cm，窗台石再往外凸 5cm。
 */
export function windowFrame({
  x,
  y,
  z,
  width,
  height,
  axis = 'z',
  frameSize,
  sillSize,
  color,
  sillColor,
  out = 0,
  glass,
}: {
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  axis?: TrimAxis;
  frameSize: number;
  sillSize: number;
  color: string;
  sillColor: string;
  out?: number;
  /** 玻璃色：給了就在框內補一片內縮的玻璃（窗戶不是牆上的空框）。 */
  glass?: string;
}): PartGroup[] {
  const top = alongWall(axis, width, frameSize, frameSize * 1.2);
  const side = alongWall(axis, frameSize, height - frameSize, frameSize * 1.2);
  const mullion = alongWall(axis, frameSize * 0.7, height - frameSize, frameSize * 1.1);
  const sill = alongWall(axis, width + 0.16, sillSize, 0.14);
  const pane = alongWall(axis, width - frameSize * 2, height - frameSize * 2, 0.03);
  const options: Omit<PartMaterial, 'color'> = { roughness: 0.9 };
  return [
    ...(glass
      ? [one(geo.box(pane[0], pane[1], pane[2]), glass, placeOnWall(x, y, z, axis, 0, out - 0.01), { roughness: 0.24, metalness: 0.3, emissive: glass, emissiveIntensity: 0.1 })]
      : []),
    one(geo.box(top[0], top[1], top[2]), color, placeOnWall(x, y + height / 2, z, axis, 0, out), options),
    one(geo.box(top[0], top[1], top[2]), color, placeOnWall(x, y - height / 2, z, axis, 0, out), options),
    many(geo.box(side[0], side[1], side[2]), color, [
      placeOnWall(x, y, z, axis, -width / 2, out),
      placeOnWall(x, y, z, axis, width / 2, out),
    ] as PartVec3[], options),
    one(geo.box(mullion[0], mullion[1], mullion[2]), color, placeOnWall(x, y, z, axis, width * 0.12, out), options),
    one(
      geo.box(sill[0], sill[1], sill[2]),
      sillColor,
      placeOnWall(x, y - height / 2 - frameSize / 2, z, axis, 0, axis === 'z' ? out - 0.05 : out + 0.05),
      { roughness: 0.96, flatShading: true },
      {},
      { castShadow: true },
    ),
  ];
}

/** 屋簷下緣的封簷板：正面一道長板 ＋ 左右兩側短板（把屋簷與牆頂的接縫收乾淨）。 */
export function eaveFascia({
  x,
  z,
  width,
  depth,
  y,
  thickness,
  color,
  frontZ,
}: {
  x: number;
  z: number;
  width: number;
  depth: number;
  y: number;
  thickness: number;
  color: string;
  frontZ: number;
}): PartGroup[] {
  return [
    one(geo.box(width + 0.4, thickness, 0.08), color, [x, y, frontZ - 0.19], { roughness: 0.86 }, {}, { castShadow: true }),
    many(geo.box(0.08, thickness, depth + 0.34), color, [-1, 1].map((side) => [
      x + side * (width / 2 + 0.17),
      y,
      z,
    ] as PartVec3), { roughness: 0.86 }),
  ];
}
