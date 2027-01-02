/**
 * 分區②：御台場海濱公園管理事務所（2F）的立面、陽台與外梯
 * （純幾何，禁 three／React）。
 *
 * 立體窗框、屋簷封簷板、2F 迴廊陽台（正面 ＋ 東側梯頂平台）與完整護欄，
 * 加上一道每階 0.20m 的東側外梯：梯身、封閉式梯側牆、斜扶手與立柱全部落地，
 * 走面高度與碰撞由 `odaibaParkOfficeStair` 推導，玩家走上去不會再半身插進梯身。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_OFFICE as OFFICE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { gableRoof, many, one } from './odaibaParkKit';
import {
  odaibaParkOfficeFrame,
  odaibaParkOfficeRailRuns,
  odaibaParkOfficeStairTopY,
  odaibaParkOfficeStairTreads,
  odaibaParkOfficeWallRailRun,
} from './odaibaParkOfficeStair';
import { railBarPose, railHorizontalLength, railPostPositions } from './odaibaParkRailing';
import { eaveFascia, windowFrame } from './odaibaParkTrim';

const BASE_Y = ODAIBA_PARK_SURFACE.ground;
const TRIM = OFFICE.trim;

/** 陽台護欄：一道橫扶手 ＋ 中橫桿 ＋ 等距立柱與細密欄杆。 */
function balconyRail(run: { from: readonly [number, number]; to: readonly [number, number]; fromY: number; toY: number; height: number }): PartGroup[] {
  const length = Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]);
  const balusters: PartVec3[] = [];
  const count = Math.max(2, Math.round(length / 0.24));
  for (let index = 0; index <= count; index += 1) {
    const t = index / count;
    balusters.push([
      run.from[0] + (run.to[0] - run.from[0]) * t,
      run.fromY + (run.toY - run.fromY) * t + run.height / 2,
      run.from[1] + (run.to[1] - run.from[1]) * t,
    ] as PartVec3);
  }
  const handrail = railBarPose({ ...run, height: run.height }, 1, 0.07, 0.07);
  // 中橫桿同樣沿著線段傾斜，長度＝線段實長：絕不會變成一條水平硬插、兩端懸空的木棍。
  const midRail = railBarPose({ ...run, height: run.height }, 0.55, 0.05, 0.05);
  return [
    // 上下橫桿都用同一份「長軸沿線段」的姿態，斜面扶手不會變成水平硬插。
    one(geo.box(1, 1, 1), C.woodLight, handrail.position as PartVec3, { roughness: 0.88 }, {
      rotation: handrail.rotation,
      scale: handrail.scale,
    }, { castShadow: true }),
    one(geo.box(1, 1, 1), C.wood, midRail.position as PartVec3, { roughness: 0.9 }, {
      rotation: midRail.rotation,
      scale: midRail.scale,
    }),
    many(geo.box(0.035, run.height - 0.08, 0.035), C.woodDark, balusters, { roughness: 0.9 }),
    ...railPostPositions({ ...run, height: run.height }, 1.5, 0.09).map((pose) => one(
      geo.box(1, 1, 1),
      C.woodDark,
      pose.position as PartVec3,
      { roughness: 0.92 },
      { scale: pose.scale },
      { castShadow: true },
    )),
  ];
}

/**
 * 靠牆側的壁掛扶手：只有一道斜扶手桿與首尾兩根垂直立柱。
 * 扶手的起點與終點精準落在立柱頂端，不會多伸出一截變成懸空尖刺。
 */
function wallHandrail(run: ReturnType<typeof odaibaParkOfficeWallRailRun>): PartGroup[] {
  const bar = railBarPose(run, 1, 0.07, 0.07);
  // 立柱間距設成線段長度 → 只會產生「首、尾」兩根立柱。
  const posts = railPostPositions(run, railHorizontalLength(run) * 10, 0.08);
  return [
    one(geo.box(1, 1, 1), C.woodLight, bar.position as PartVec3, { roughness: 0.88 }, {
      rotation: bar.rotation,
      scale: bar.scale,
    }, { castShadow: true }),
    ...posts.map((pose) => one(geo.box(1, 1, 1), C.woodDark, pose.position as PartVec3, { roughness: 0.92 }, {
      scale: pose.scale,
    }, { castShadow: true })),
  ];
}

/** 事務所的完整造景片段。 */
export function odaibaParkOfficeParts(): PartGroup[] {
  const frame = odaibaParkOfficeFrame();
  const { stair, balcony } = frame;
  const frontZ = frame.frontZ;
  const balconyWidth = balcony.maxX - balcony.minX;

  // 實心石階：每一階都從地面長到自己的頂面，梯下沒有中空、從正面看也不會透光。
  //
  // 舊版用深淺兩色交替（看起來像黑白斑馬紋），而且相鄰踏步在 Z 向互相咬合 2cm，
  // 兩塊踏板的側面完全共面，階梯斜面因此出現一整條黑色鋸齒 Z-Fighting 閃爍。
  // 現在踏步骨架一律走 `odaibaParkOfficeStairTreads()`：相鄰踏步精準相接、互不交疊，
  // 階緣止滑條的底面再比踏面高 `nosingLift`（0.02m），兩片水平面也絕不共面。
  const treads = odaibaParkOfficeStairTreads();
  const steps: PartGroup[] = treads.flatMap((tread) => {
    const centerX = (tread.minX + tread.maxX) / 2;
    return [
      one(
        geo.box(tread.width, tread.topY, tread.maxZ - tread.minZ),
        C.stone,
        [centerX, tread.topY / 2, (tread.minZ + tread.maxZ) / 2],
        { roughness: 0.96, flatShading: true },
        {},
        { castShadow: true, receiveShadow: true },
      ),
      // 止滑條：整條壓在踏面上、頂面比踏面高 4cm（≥0.02m），兩片水平面不共面。
      one(
        geo.box(tread.width - 0.04, tread.nosingTopY - tread.nosingBottomY, 0.1),
        C.stoneLight,
        [centerX, (tread.nosingBottomY + tread.nosingTopY) / 2, tread.minZ + 0.07],
        { roughness: 0.94 },
        {},
        { receiveShadow: true },
      ),
    ];
  });

  // 外梯東側的封閉式梯側牆：長軸沿梯身、截面 0.5m 高 × 0.12m 厚，
  // 底部深嵌地面、頂端與陽台護欄齊平（玩家不會從側面穿進樓梯）。
  const stringer = railBarPose({
    from: [stair.maxX - 0.06, stair.maxZ],
    to: [stair.maxX - 0.06, stair.minZ],
    fromY: odaibaParkOfficeStairTopY(0) - 0.18,
    toY: stair.topY - 0.18,
    height: 0,
  }, 0, 0.12, 0.5);

  const rails = odaibaParkOfficeRailRuns();

  return [
    one(geo.box(OFFICE.width + 0.3, 0.26, OFFICE.depth + 0.3), C.stone, [OFFICE.x, BASE_Y - 0.07, OFFICE.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(OFFICE.width, frame.wallTopY, OFFICE.depth), C.plaster, [OFFICE.x, frame.wallTopY / 2, OFFICE.z], { roughness: 0.9, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 逐層腰帶（把兩層量體清楚分開，不是一整塊被拉高的盒子）。
    many(geo.box(OFFICE.width + 0.12, 0.12, OFFICE.depth + 0.12), C.stoneLight, [frame.floorY, frame.wallTopY].map((y) => [
      OFFICE.x,
      y,
      OFFICE.z,
    ] as PartVec3), { roughness: 0.9 }),
    // 1F 入口：木框玻璃門＋立體門套＋門前雨庇。
    one(geo.box(1.2, 2.05, 0.1), C.woodDark, [OFFICE.x - 0.7, BASE_Y + 1.02, frontZ - 0.04], { roughness: 0.9 }, {}, { castShadow: true }),
    one(geo.box(1.0, 1.9, 0.04), C.glassBlue, [OFFICE.x - 0.7, BASE_Y + 1.0, frontZ - 0.1], { roughness: 0.24, metalness: 0.3 }),
    one(geo.box(1.7, 0.1, TRIM.awningDepth), C.roofTile, [OFFICE.x - 0.7, BASE_Y + 2.35, frontZ - TRIM.awningDepth / 2], { roughness: 0.86 }, { rotation: [0.14, 0, 0] }, { castShadow: true }),
    // 1F 窗（兩扇）與 2F 落地窗（三扇）：全部是立體窗框。
    ...[-1, 1].flatMap((side) => windowFrame({
      x: OFFICE.x + side * 1.55,
      y: BASE_Y + 1.35,
      z: frontZ - 0.05,
      width: 1.15,
      height: 1.1,
      frameSize: TRIM.frame,
      sillSize: TRIM.sill,
      color: C.plaster,
      sillColor: C.stoneLight,
      glass: C.glassBlue,
    })),
    ...[-1, 0, 1].flatMap((side) => windowFrame({
      x: OFFICE.x + side * 1.35,
      y: frame.floorY + 1.35,
      z: frontZ - 0.05,
      width: 1.2,
      height: 1.35,
      frameSize: TRIM.frame,
      sillSize: TRIM.sill,
      color: C.plaster,
      sillColor: C.stoneLight,
      glass: C.glassBlue,
    })),
    // 2F 陽台樓板：頂面與樓梯同高（0mm 落差），下方一道收邊樑。
    one(geo.box(balconyWidth, 0.14, balcony.maxZ - balcony.minZ), C.woodLight, [
      (balcony.minX + balcony.maxX) / 2,
      balcony.topY - 0.07,
      (balcony.minZ + balcony.maxZ) / 2,
    ], { roughness: 0.9, flatShading: true }, {}, { castShadow: true }),
    many(geo.box(0.05, 0.012, balcony.maxZ - balcony.minZ - 0.1), C.plankB, [-1, 0, 1].map((side) => [
      OFFICE.x + side * (balconyWidth / 2 - 0.35),
      balcony.topY + 0.004,
      (balcony.minZ + balcony.maxZ) / 2,
    ] as PartVec3), { roughness: 0.92 }),
    one(geo.box(balconyWidth, 0.16, 0.1), C.stoneLight, [(balcony.minX + balcony.maxX) / 2, balcony.topY - 0.2, balcony.minZ + 0.03], { roughness: 0.9 }),
    // 陽台支柱：從地面撐到陽台底（陽台不是浮空的）；兩根柱子的座標與門牌避柱共用。
    many(geo.box(balcony.postSize, balcony.topY - 0.14, balcony.postSize), C.woodDark,
      balcony.posts.map((post) => [post.x, (balcony.topY - 0.14) / 2, post.z] as PartVec3),
      { roughness: 0.92 }, {}, { castShadow: true }),
    ...rails.flatMap(balconyRail),
    // 外梯靠牆側的斜扶手（與梯身同坡度，起終點鎖在首尾立柱頂端）。
    ...wallHandrail(odaibaParkOfficeWallRailRun()),
    // 外梯：12 階踏步、梯側封閉式牆、斜扶手與立柱；底部與背後都深嵌地面。
    ...steps,
    one(geo.box(1, 1, 1), C.stoneDark, stringer.position as PartVec3, { roughness: 0.96, flatShading: true }, {
      rotation: stringer.rotation,
      scale: stringer.scale,
    }, { castShadow: true, receiveShadow: true }),
    // 梯頂平台與陽台交界的收邊石。
    one(geo.box(stair.maxX - stair.minX, 0.06, 0.16), C.stoneLight, [(stair.minX + stair.maxX) / 2, stair.topY + 0.03, stair.minZ + 0.08], { roughness: 0.94 }),
    ...gableRoof({
      x: OFFICE.x,
      z: OFFICE.z,
      width: OFFICE.width,
      depth: OFFICE.depth,
      baseY: frame.wallTopY,
      height: OFFICE.roofHeight,
      roofColor: C.roofTile,
      eaveColor: C.plaster,
      ridgeColor: C.woodDark,
    }),
    ...eaveFascia({
      x: OFFICE.x,
      z: OFFICE.z,
      width: OFFICE.width,
      depth: OFFICE.depth,
      y: frame.wallTopY - 0.02,
      thickness: TRIM.eaveFascia,
      color: C.woodDark,
      frontZ,
    }),
  ];
}
