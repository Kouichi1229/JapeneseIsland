/**
 * 立山黑部島心登山口的純幾何片段：立山室堂山莊／高原車站廣場。
 *
 * 山莊依五層公式「由下往上、共用一個基準面」組裝：
 * 石砌基座（minY −0.05、頂面 0.25，深嵌雪面）→ 暖白外牆與木框窗（底部 0.20，
 * 與基座重疊 0.05、零縫隙）→ 紅褐色切妻雙斜屋頂（前後封閉三角形山牆，
 * 屋簷下緣比牆頂低 0.15）→ 屋脊棟木 → 平鋪在斜瓦面上的殘雪。
 * 正面門口旁立一座雙柱木框看板，支柱頂端嚴格鎖在牌框下緣、不貫穿牌面。
 * 尺寸與角度全部讀 `tateyamaTrailheadPlan`（本檔不再自己加一次雪面高度），
 * 因此基座、牆身、山牆與屋頂是一個不可分割的整體，不會再浮空散架。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TATEYAMA_TRAILHEAD as SITE } from '../../../data/world/tateyamaLayout';
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartVec3 } from './districtParts';
import { districtGroundParts } from './districtStructureParts';
import { pineTreeParts } from './districtNatureParts';
import { closedGableRoofParts } from './wafuRoofParts';
import {
  tateyamaHutPose,
  tateyamaHutSignFrame,
  tateyamaRoofInput,
  tateyamaRoofProfile,
  tateyamaRoofSnowPoses,
} from './tateyamaTrailheadPlan';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 8);
const UNIT_SPHERE = geo.sphere(1, 10, 8);

const HUT = SITE.hut;
const HALF_W = HUT.width / 2;
const HALF_D = HUT.depth / 2;

export function tateyamaTrailheadParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  const profile = tateyamaRoofProfile();
  /** 牆身、門窗、樑柱一律從牆底往上推導（牆底＝基座頂面再往下咬 0.05）。 */
  const wallBottom = profile.wallBottomY;
  const wallTop = profile.wallTopY;
  const wallHeight = wallTop - wallBottom;
  const windowGlow = mat(night ? '#FFE9C4' : SITE.windowColor, {
    roughness: 0.5,
    emissive: night ? '#FFB765' : '#FFD08A',
    emissiveIntensity: night ? 1.1 : 0.35,
  });
  const frontZ = HALF_D + 0.012;
  const sign = tateyamaHutSignFrame();
  return mergeParts(
    // 廣場雪地鋪面：整片抬到島面高度（0.56），與島上的草地同高，山莊不會半身陷進雪裡。
    transformParts(districtGroundParts({ radius: 2.3, tone: '#DDE6EA' }), {
      position: [0, SITE.groundY, 0] as PartVec3,
    }),
    // 第 1 層：石砌基座（底部 −0.05 深嵌雪面、頂面 0.25）與正面門檻石。
    part(UNIT_BOX, mat(SITE.stoneColor, { roughness: 0.97, flatShading: true }), tateyamaHutPose(
      0,
      (profile.baseBottomY + profile.baseTopY) / 2,
      0,
      { scale: [HUT.width + 0.16, profile.baseTopY - profile.baseBottomY, HUT.depth + 0.16] as PartVec3 },
    ), { receiveShadow: true }),
    part(UNIT_BOX, mat('#C4BBA9', { roughness: 0.98, flatShading: true }), tateyamaHutPose(
      0,
      profile.baseTopY + HUT.thresholdHeight / 2,
      HALF_D + 0.28,
      { scale: [0.62, HUT.thresholdHeight, 0.26] as PartVec3 },
    ), { receiveShadow: true }),
    // 第 2 層：暖白灰泥牆體（牆底 0.20 與基座頂面重疊 0.05，零縫隙）。
    part(UNIT_BOX, mat(SITE.wallColor, { roughness: 0.94, flatShading: true }), tateyamaHutPose(
      0,
      wallBottom + wallHeight / 2,
      0,
      { scale: [HUT.width, wallHeight, HUT.depth] as PartVec3 },
    ), { castShadow: true }),
    // 四根轉角木柱：柱面與牆面齊平，完全內縮在屋簷之下。
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92, flatShading: true }), [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => tateyamaHutPose(
      sideX * (HALF_W - 0.035),
      wallBottom + wallHeight / 2,
      sideZ * (HALF_D - 0.035),
      { scale: [0.07, wallHeight, 0.07] as PartVec3 },
    ))), { castShadow: true }),
    // 上下橫樑：貼在正面與背面的牆皮外，寬度嚴格小於屋簷內淨尺寸。
    part(UNIT_BOX, mat(SITE.beamColor, { roughness: 0.92 }), [-1, 1].flatMap((sideZ) => [
      tateyamaHutPose(0, wallTop - 0.05, sideZ * (HALF_D + 0.008), { scale: [HUT.width * 0.94, 0.05, 0.05] as PartVec3 }),
      tateyamaHutPose(0, wallBottom + 0.06, sideZ * (HALF_D + 0.008), { scale: [HUT.width * 0.94, 0.05, 0.05] as PartVec3 }),
    ])),
    // 正面木門（含門框）與兩扇木框暖窗。
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92 }), tateyamaHutPose(
      0,
      wallBottom + wallHeight * 0.31,
      frontZ,
      { scale: [HUT.width * 0.22, wallHeight * 0.62, 0.03] as PartVec3 },
    )),
    part(UNIT_BOX, mat(SITE.beamColor, { roughness: 0.9 }), [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.13,
      wallBottom + wallHeight * 0.31,
      frontZ + 0.006,
      { scale: [0.045, wallHeight * 0.68, 0.035] as PartVec3 },
    ))),
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92 }), [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.31,
      wallBottom + wallHeight * 0.6,
      frontZ,
      { scale: [HUT.width * 0.24, wallHeight * 0.3, 0.03] as PartVec3 },
    ))),
    part(UNIT_BOX, windowGlow, [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.31,
      wallBottom + wallHeight * 0.6,
      frontZ + 0.014,
      { scale: [HUT.width * 0.17, wallHeight * 0.21, 0.022] as PartVec3 },
    ))),
    // 窗櫺：木框窗的十字格柵。
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.9 }), [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.31,
      wallBottom + wallHeight * 0.6,
      frontZ + 0.02,
      { scale: [0.018, wallHeight * 0.21, 0.012] as PartVec3 },
    ))),
    // 背面的採光窗：山莊前後都有窗，不會只有一面有開口。
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92 }), [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.24,
      wallBottom + wallHeight * 0.58,
      -(HALF_D + 0.012),
      { scale: [HUT.width * 0.2, wallHeight * 0.26, 0.03] as PartVec3 },
    ))),
    part(UNIT_BOX, windowGlow, [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.24,
      wallBottom + wallHeight * 0.58,
      -(HALF_D + 0.026),
      { scale: [HUT.width * 0.14, wallHeight * 0.18, 0.02] as PartVec3 },
    ))),
    // 第 3 層：紅褐色切妻雙斜屋頂 ＋ 前後封閉三角形山牆（屋簷下緣壓在牆頂下 0.15）。
    transformParts(closedGableRoofParts(tateyamaRoofInput()), {
      position: [HUT.x, profile.worldRoofBaseY, HUT.z] as PartVec3,
      rotation: [0, HUT.yaw, 0] as PartVec3,
    }),
    // 第 4 層：平鋪在左右斜瓦面上的殘雪（與斜瓦面完全平行、內縮於屋簷）。
    part(UNIT_BOX, mat(SITE.snowColor, { roughness: 0.97 }), tateyamaRoofSnowPoses()),
    // 第 5 層：正面門口旁的雙柱木框看板。柱腳踩雪面、柱頂＝牌框下緣。
    part(UNIT_CYLINDER, mat(SITE.woodColor, { roughness: 0.92 }), [-1, 1].map((side) => ({
      position: [
        sign.x + Math.cos(sign.yaw) * side * sign.postSpan / 2,
        sign.baseY + sign.postHeight / 2,
        sign.z - Math.sin(sign.yaw) * side * sign.postSpan / 2,
      ] as PartVec3,
      rotation: [0, sign.yaw, 0] as PartVec3,
      scale: [sign.postSize, sign.postHeight, sign.postSize] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(SITE.beamColor, { roughness: 0.9 }), {
      position: [sign.x, sign.baseY + sign.boardCenterY, sign.z] as PartVec3,
      rotation: [0, sign.yaw, 0] as PartVec3,
      scale: [sign.boardWidth, sign.boardHeight, sign.boardThickness] as PartVec3,
    }, { castShadow: true }),
    // 和紙牌面（文字貼圖由 `TateyamaHutBoard` 疊在這一層上）。
    part(UNIT_BOX, mat('#FAF5EB', { roughness: 0.88 }), {
      position: [
        sign.x + Math.sin(sign.yaw) * sign.paperZ,
        sign.baseY + sign.boardCenterY,
        sign.z + Math.cos(sign.yaw) * sign.paperZ,
      ] as PartVec3,
      rotation: [0, sign.yaw, 0] as PartVec3,
      scale: [sign.boardWidth * 0.88, sign.boardHeight * 0.84, 0.012] as PartVec3,
    }),
    // 廣場殘雪堆與高山松。
    part(UNIT_SPHERE, mat(SITE.snowColor, { roughness: 0.97 }), SITE.snowPiles.map((pile) => ({
      position: [pile.x, SITE.groundY + 0.09 * pile.scale, pile.z] as PartVec3,
      scale: [0.3 * pile.scale, 0.1 * pile.scale, 0.26 * pile.scale] as PartVec3,
    })), { receiveShadow: true }),
    ...[[-1.75, 0.9, 0.85], [1.7, 1.15, 0.8]].map(([x, z, scale]) => transformParts(pineTreeParts(), {
      position: [x, SITE.groundY, z] as PartVec3,
      scale,
    })),
  );
}
