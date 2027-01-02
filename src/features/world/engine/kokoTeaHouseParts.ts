/**
 * 好古園茶室數寄屋的 3D 片段（純幾何）。
 *
 * 柱網、礎石、桁條與障子排版一律讀 `kokoTeaHouseGrid()`，元件不自行推算座標：
 * 柱子踩在礎石上、桁條鎖在柱心之間、柱頭收在飛簷之下，木條不可能穿出白牆或屋頂。
 * 所有片段最後由 `DistrictInstancedBatch` 依「同幾何＋同材質」壓成 InstancedMesh。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { KOKO_TEA_HOUSE } from '../../../data/world/himejiLayout';
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { kokoTeaHouseGrid, teaHouseToGarden } from './kokoTeaHouseGrid';
import { closedGableRoofParts } from './wafuRoofParts';

const HOUSE = KOKO_TEA_HOUSE;

/** 茶室局部座標的姿態 → 庭園局部座標（只有平移與繞 Y 旋轉）。 */
function place(localX: number, y: number, localZ: number, extra: Omit<PartPose, 'position' | 'rotation'> = {}): PartPose {
  const point = teaHouseToGarden(localX, localZ);
  return { position: [point.x, y, point.z] as PartVec3, rotation: [0, HOUSE.yaw, 0] as PartVec3, ...extra };
}

export function kokoTeaHouseParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  const frame = kokoTeaHouseGrid();
  const halfD = HOUSE.depth / 2;
  const deckTop = HOUSE.deckHeight;
  const headerHeight = HOUSE.wallHeight * 0.24;
  const latticeLit = night ? '#FFE9C4' : HOUSE.shojiPaperColor;

  const wallPanels: PartPose[] = [
    // 背牆與兩側牆體：底部與緣側木板重疊 0.05，四面封閉看不到屋內。
    place(0, deckTop + HOUSE.wallHeight / 2, -halfD + HOUSE.wallThickness / 2, {
      scale: [HOUSE.width, HOUSE.wallHeight, HOUSE.wallThickness] as PartVec3,
    }),
    ...[-1, 1].map((side) => place(side * (HOUSE.width / 2 - HOUSE.wallThickness / 2), deckTop + HOUSE.wallHeight / 2, 0, {
      scale: [HOUSE.wallThickness, HOUSE.wallHeight, HOUSE.depth - HOUSE.wallThickness * 2] as PartVec3,
    })),
    // 障子上方的白漆喰小壁（欄間）：把牆頂封到屋簷下緣。
    place(0, frame.wallTop - headerHeight / 2, halfD - HOUSE.wallThickness / 2, {
      scale: [HOUSE.width - HOUSE.wallThickness * 2, headerHeight, HOUSE.wallThickness] as PartVec3,
    }),
  ];

  const shojiPaper = frame.shoji.panels.map((panel) => ({
    position: [panel.x, panel.y, panel.z] as PartVec3,
    rotation: [0, HOUSE.yaw, 0] as PartVec3,
  }));
  const latticeBars: PartPose[] = frame.shoji.panels.flatMap((panel) => (
    [-0.12, 0, 0.12].map((offset) => ({
      position: [panel.x + offset, panel.y, panel.z + 0.012] as PartVec3,
      rotation: [0, HOUSE.yaw, 0] as PartVec3,
    }))
  ));
  const latticeRails: PartPose[] = frame.shoji.panels.flatMap((panel) => (
    [panel.y - frame.shoji.panelHeight / 2 + 0.02, panel.y + frame.shoji.panelHeight / 2 - 0.02].map((y) => ({
      position: [panel.x, y, panel.z + 0.012] as PartVec3,
      rotation: [0, HOUSE.yaw, 0] as PartVec3,
    }))
  ));

  // 坐榻貼在障子之前、立柱之後，玩家坐在緣側看庭園（位置由柱網推導）。
  const benchZ = frame.bench.localZ;
  const benchY = frame.bench.y;
  const benchLegHeight = benchY - HOUSE.deckHeight;
  const benchLegs = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => place(
    sideX * (frame.bench.length / 2 - 0.08),
    HOUSE.deckHeight + benchLegHeight / 2,
    benchZ + (sideZ * HOUSE.benchDepth) / 2,
  )));
  const cushions = [-0.45, 0, 0.45].map((offset) => place(
    offset,
    benchY + 0.045,
    benchZ,
  ));

  return mergeParts(
    // 第 1 層：緣側木地板貼地（底面 Y = 0），四周收邊壓深木色線板。
    part(geo.box(HOUSE.deckWidth, HOUSE.deckHeight, HOUSE.deckDepth), mat(HOUSE.woodColor, { roughness: 0.94, flatShading: true }), [
      place(0, HOUSE.deckHeight / 2, HOUSE.deckOffsetZ),
    ], { receiveShadow: true }),
    part(geo.box(HOUSE.deckWidth + 0.04, 0.03, HOUSE.deckDepth + 0.04), mat(HOUSE.woodDarkColor, { roughness: 0.92 }), [
      place(0, HOUSE.deckHeight - 0.015, HOUSE.deckOffsetZ),
    ]),
    part(geo.box(HOUSE.width * 0.94, 0.02, HOUSE.depth * 0.94), mat(HOUSE.tatamiColor, { roughness: 0.92 }), [
      place(0, deckTop + 0.005, 0),
    ]),
    // 第 2 層：白漆喰牆體（單位方盒 + 逐片縮放，四面共用一份幾何）。
    part(geo.box(1, 1, 1), mat(HOUSE.wallColor, { roughness: 0.92, flatShading: true }), wallPanels, { castShadow: true }),
    // 第 3 層：礎石圓盤 → 立柱 → 桁條，全部由柱網資料擺放。
    part(geo.cylinder(HOUSE.footingRadius, HOUSE.footingRadius * 1.12, HOUSE.footingHeight, 8), mat('#B3AA99', { roughness: 0.96, flatShading: true }), frame.footings.map((footing) => ({
      position: [footing.x, footing.y, footing.z] as PartVec3,
    })), { receiveShadow: true }),
    part(geo.box(HOUSE.postSize, frame.postHeight, HOUSE.postSize), mat(HOUSE.woodDarkColor, { roughness: 0.92, flatShading: true }), frame.posts.map((post) => ({
      position: [post.x, frame.postBottom + frame.postHeight / 2, post.z] as PartVec3,
      rotation: [0, HOUSE.yaw, 0] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(1, 0.06, 0.06), mat(HOUSE.beamColor, { roughness: 0.9 }), frame.purlins
      .filter((purlin) => purlin.axis === 'x')
      .map((purlin) => ({
        position: [purlin.x, purlin.y, purlin.z] as PartVec3,
        rotation: [0, HOUSE.yaw, 0] as PartVec3,
        scale: [purlin.length, 1, 1] as PartVec3,
      }))),
    part(geo.box(0.06, 0.06, 1), mat(HOUSE.beamColor, { roughness: 0.9 }), frame.purlins
      .filter((purlin) => purlin.axis === 'z')
      .map((purlin) => ({
        position: [purlin.x, purlin.y, purlin.z] as PartVec3,
        rotation: [0, HOUSE.yaw, 0] as PartVec3,
        scale: [1, 1, purlin.length] as PartVec3,
      }))),
    // 障子拉門：米白色和紙 + 深木色格柵，嵌在白牆與緣側立柱之間。
    part(geo.box(frame.shoji.panelWidth, frame.shoji.panelHeight, 0.02), mat(latticeLit, {
      roughness: 0.94,
      emissive: night ? '#FFB765' : '#000000',
      emissiveIntensity: night ? 0.8 : 0,
    }), shojiPaper),
    part(geo.box(0.016, frame.shoji.panelHeight, 0.03), mat(HOUSE.shojiLatticeColor, { roughness: 0.92 }), latticeBars),
    part(geo.box(frame.shoji.panelWidth, 0.02, 0.03), mat(HOUSE.shojiLatticeColor, { roughness: 0.92 }), latticeRails),
    // 緣側坐榻：深木色坐板、四隻短腳與紅殼色座布團。
    part(geo.box(frame.bench.length, 0.06, HOUSE.benchDepth), mat(HOUSE.benchColor, { roughness: 0.9, flatShading: true }), [
      place(0, benchY, benchZ),
    ], { castShadow: true }),
    part(geo.box(0.06, benchLegHeight, 0.06), mat(HOUSE.benchColor, { roughness: 0.9 }), benchLegs),
    part(geo.box(0.4, 0.03, HOUSE.benchDepth * 0.86), mat(HOUSE.benchCushionColor, { roughness: 0.94 }), cushions),
    // 第 4 層：黑瓦屋頂（兩坡 + 前後實心山牆），飛簷壓在立柱正上方。
    transformParts(closedGableRoofParts({
      width: HOUSE.roofWidth,
      depth: HOUSE.roofDepth,
      height: HOUSE.roofHeight,
      tileColor: HOUSE.roofColor,
      gableColor: HOUSE.gableColor,
      trimColor: HOUSE.trimColor,
      ridgeColor: HOUSE.roofRidgeColor,
      eave: HOUSE.eave,
      eaveZ: HOUSE.eaveZ,
    }), {
      position: [
        teaHouseToGarden(0, HOUSE.roofOffsetZ).x,
        frame.roofBase,
        teaHouseToGarden(0, HOUSE.roofOffsetZ).z,
      ] as PartVec3,
      rotation: [0, HOUSE.yaw, 0] as PartVec3,
    }),
  );
}
