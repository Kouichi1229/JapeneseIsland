/**
 * 分區②：海上巴士候船室（海上バス待合所）的立面細節（純幾何，禁 three／React）。
 *
 * 白牆藍頂的山牆建築加上立體窗框、窗台石、雨庇與屋簷收邊：
 * 正面是大片落地玻璃與售票窗口，側面是帶框高窗，屋簷下壓一圈深藍色封簷板，
 * 不再是貼在牆上的單調平面色塊。尺寸全部讀 `ODAIBA_PARK_WAITING_ROOM`。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM as ROOM,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { gableRoof, many, one } from './odaibaParkKit';
import { eaveFascia, windowFrame as trimWindowFrame } from './odaibaParkTrim';

const BASE_Y = ODAIBA_PARK_SURFACE.ground;
const FRONT_Z = ROOM.z - ROOM.depth / 2;
const TRIM = ROOM.trim;

/** 窗框一律走共用的立面收邊積木（框料断面讀本棟的 `trim`）。 */
const windowFrame = (
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  axis: 'z' | 'x' = 'z',
) => trimWindowFrame({
  x,
  y,
  z,
  width,
  height,
  axis,
  frameSize: TRIM.frame,
  sillSize: TRIM.sill,
  color: C.plaster,
  sillColor: C.stoneLight,
  out: 0,
  glass: C.glassBlue,
});

/** 候船室的完整造景片段。 */
export function odaibaParkWaitingRoomParts(): PartGroup[] {
  const wallTop = BASE_Y + ROOM.wallHeight;
  const glassZ = FRONT_Z - 0.02;
  const doorX = ROOM.x - ROOM.width * 0.26;
  const ticketX = ROOM.x + ROOM.width * 0.28;
  return [
    // 基座：往下深嵌地面 0.12，建築不浮空。
    one(geo.box(ROOM.width + 0.3, 0.24, ROOM.depth + 0.3), C.stone, [ROOM.x, BASE_Y - 0.06, ROOM.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(ROOM.width, ROOM.wallHeight, ROOM.depth), C.plaster, [ROOM.x, BASE_Y + ROOM.wallHeight / 2, ROOM.z], { roughness: 0.9, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 正面（面海）落地玻璃：整片玻璃再切成三格，各格都有自己的立體窗框。
    one(geo.box(ROOM.width * 0.8, 1.7, 0.06), C.roofBlue, [ROOM.x, BASE_Y + 1.25, glassZ], { roughness: 0.28, metalness: 0.26, emissive: C.lamp, emissiveIntensity: 0.16 }),
    ...[-1, 0, 1].flatMap((column) => windowFrame(
      ROOM.x + column * ROOM.width * 0.26,
      BASE_Y + 1.25,
      FRONT_Z - 0.05,
      ROOM.width * 0.24,
      1.7,
    )),
    // 木框自動門：兩片玻璃門＋門框與門檻。
    one(geo.box(1.0, 2.0, 0.08), C.woodDark, [doorX, BASE_Y + 1.02, FRONT_Z - 0.05], { roughness: 0.9 }, {}, { castShadow: true }),
    one(geo.box(0.86, 1.8, 0.03), C.glassBlue, [doorX, BASE_Y + 1.0, FRONT_Z - 0.11], { roughness: 0.22, metalness: 0.3 }),
    many(geo.box(0.05, 1.8, 0.03), C.stoneLight, [
      [doorX - 0.22, BASE_Y + 1.0, FRONT_Z - 0.12],
      [doorX + 0.22, BASE_Y + 1.0, FRONT_Z - 0.12],
    ] as PartVec3[], { roughness: 0.5, metalness: 0.3 }),
    // 售票窗口：立體框、玻璃與外挑窗台。
    one(geo.box(1.15, 0.86, 0.07), C.glass, [ticketX, BASE_Y + 1.36, FRONT_Z - 0.04], { roughness: 0.3, metalness: 0.25, emissive: C.lamp, emissiveIntensity: 0.14 }),
    ...windowFrame(ticketX, BASE_Y + 1.36, FRONT_Z - 0.06, 1.15, 0.86),
    one(geo.box(1.3, 0.08, 0.36), C.woodLight, [ticketX, BASE_Y + 0.9, FRONT_Z - 0.18], { roughness: 0.9 }, {}, { castShadow: true }),
    // 候船長椅：椅腳落到地面，座面離地 0.46。
    many(geo.box(0.06, 0.42, 0.3), C.woodDark, [
      [ticketX - 0.55, BASE_Y + 0.21, FRONT_Z - 0.3],
      [ticketX + 0.55, BASE_Y + 0.21, FRONT_Z - 0.3],
    ] as PartVec3[], { roughness: 0.92 }),
    one(geo.box(1.35, 0.08, 0.34), C.woodLight, [ticketX, BASE_Y + 0.46, FRONT_Z - 0.3], { roughness: 0.9 }, {}, { castShadow: true }),
    // 正面雨庇：一片斜板＋兩根斜撐，把入口收在屋簷下。
    one(geo.box(ROOM.width * 0.62, 0.08, TRIM.awningDepth), C.roofBlue, [ROOM.x, BASE_Y + 2.32, FRONT_Z - TRIM.awningDepth / 2], { roughness: 0.8, flatShading: true }, { rotation: [0.16, 0, 0] }, { castShadow: true }),
    many(geo.box(0.06, 0.06, 0.62), C.stoneDark, [-1, 1].map((side) => [
      ROOM.x + side * ROOM.width * 0.24,
      BASE_Y + 2.02,
      FRONT_Z - TRIM.awningDepth * 0.6,
    ] as PartVec3), { roughness: 0.7, metalness: 0.2 }, { rotation: [0.62, 0, 0] }),
    // 側面高窗（左右各一扇），同樣有立體窗框與窗台。
    ...[-1, 1].flatMap((side) => windowFrame(
      ROOM.x + side * (ROOM.width / 2 + 0.02),
      BASE_Y + 1.75,
      ROOM.z,
      1.1,
      0.8,
      'x',
    )),
    ...gableRoof({
      x: ROOM.x,
      z: ROOM.z,
      width: ROOM.width,
      depth: ROOM.depth,
      baseY: wallTop,
      height: ROOM.roofHeight,
      roofColor: C.roofBlue,
      eaveColor: C.plaster,
      ridgeColor: C.stoneDark,
    }),
    // 屋簷收邊：屋簷下緣一圈深藍封簷板。
    ...eaveFascia({
      x: ROOM.x,
      z: ROOM.z,
      width: ROOM.width,
      depth: ROOM.depth,
      y: wallTop - 0.02,
      thickness: TRIM.eaveFascia,
      color: C.roofBlue,
      frontZ: FRONT_Z,
    }),
  ];
}
