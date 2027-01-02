/**
 * 立山黑部島心登山口的純幾何片段：立山室堂山莊／高原車站廣場。
 *
 * 山莊依五層公式組裝：石砌基座（深嵌地面）→ 暖白外牆與木框窗 → 紅褐色切妻
 * 雙斜屋頂（前後封閉三角形山牆）→ 屋脊棟木 → 平鋪在斜瓦面上的殘雪。
 * 正面門口旁立一座雙柱木框看板，支柱頂端嚴格鎖在牌框下緣、不貫穿牌面。
 * 尺寸與角度全部讀 `tateyamaTrailheadPlan`，本檔只負責把數字變成片段。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TATEYAMA_TRAILHEAD as SITE } from '../../../data/world/tateyamaLayout';
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { districtGroundParts } from './districtStructureParts';
import { pineTreeParts } from './districtNatureParts';
import { closedGableRoofParts } from './wafuRoofParts';
import {
  TATEYAMA_HUT_BASE_SINK,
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
    // 第 1 層：石砌基座（底緣貼地 0）與正面門檻石。
    part(UNIT_BOX, mat(SITE.stoneColor, { roughness: 0.97, flatShading: true }), tateyamaHutPose(0, HUT.baseHeight / 2 - TATEYAMA_HUT_BASE_SINK, 0, {
      scale: [HUT.width + 0.16, HUT.baseHeight, HUT.depth + 0.16] as PartVec3,
    }), { receiveShadow: true }),
    part(UNIT_BOX, mat('#C4BBA9', { roughness: 0.98, flatShading: true }), tateyamaHutPose(0, HUT.thresholdHeight / 2, HALF_D + 0.28, {
      scale: [0.62, HUT.thresholdHeight, 0.26] as PartVec3,
    }), { receiveShadow: true }),
    // 第 2 層：暖白灰泥牆體與深木色樑柱（牆底與基座重疊 0.02）。
    part(UNIT_BOX, mat(SITE.wallColor, { roughness: 0.94, flatShading: true }), tateyamaHutPose(0, profile.wallBaseY + HUT.wallHeight / 2 - 0.01, 0, {
      scale: [HUT.width, HUT.wallHeight + 0.02, HUT.depth] as PartVec3,
    }), { castShadow: true }),
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92, flatShading: true }), [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => tateyamaHutPose(
      sideX * (HALF_W - 0.04),
      profile.wallBaseY + HUT.wallHeight / 2,
      sideZ * (HALF_D - 0.04),
      { scale: [0.07, HUT.wallHeight, 0.07] as PartVec3 },
    ))), { castShadow: true }),
    part(UNIT_BOX, mat(SITE.beamColor, { roughness: 0.92 }), [
      tateyamaHutPose(0, profile.wallTopY - 0.05, HALF_D + 0.008, { scale: [HUT.width * 0.94, 0.05, 0.05] as PartVec3 }),
      tateyamaHutPose(0, profile.wallBaseY + 0.06, HALF_D + 0.008, { scale: [HUT.width * 0.94, 0.05, 0.05] as PartVec3 }),
    ]),
    // 正面木門（含門框）與兩扇木框暖窗。
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92 }), tateyamaHutPose(
      0,
      profile.wallBaseY + HUT.wallHeight * 0.31,
      frontZ,
      { scale: [HUT.width * 0.22, HUT.wallHeight * 0.62, 0.03] as PartVec3 },
    )),
    part(UNIT_BOX, mat(SITE.beamColor, { roughness: 0.9 }), [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.13,
      profile.wallBaseY + HUT.wallHeight * 0.31,
      frontZ + 0.006,
      { scale: [0.045, HUT.wallHeight * 0.68, 0.035] as PartVec3 },
    ))),
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92 }), [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.31,
      profile.wallBaseY + HUT.wallHeight * 0.6,
      frontZ,
      { scale: [HUT.width * 0.24, HUT.wallHeight * 0.3, 0.03] as PartVec3 },
    ))),
    part(UNIT_BOX, windowGlow, [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.31,
      profile.wallBaseY + HUT.wallHeight * 0.6,
      frontZ + 0.014,
      { scale: [HUT.width * 0.17, HUT.wallHeight * 0.21, 0.022] as PartVec3 },
    ))),
    // 窗櫺：木框窗的十字格柵。
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.9 }), [-1, 1].map((side) => tateyamaHutPose(
      side * HUT.width * 0.31,
      profile.wallBaseY + HUT.wallHeight * 0.6,
      frontZ + 0.02,
      { scale: [0.018, HUT.wallHeight * 0.21, 0.012] as PartVec3 },
    ))),
    // 第 3 層：紅褐色切妻雙斜屋頂 ＋ 前後封閉三角形山牆。
    transformParts(closedGableRoofParts(tateyamaRoofInput()), {
      position: [HUT.x, profile.roofBaseY, HUT.z] as PartVec3,
      rotation: [0, HUT.yaw, 0] as PartVec3,
    }),
    // 第 4 層：平鋪在左右斜瓦面上的殘雪（與斜瓦面完全平行、內縮於屋簷）。
    part(UNIT_BOX, mat(SITE.snowColor, { roughness: 0.97 }), tateyamaRoofSnowPoses()),
    // 第 5 層：正面門口旁的雙柱木框看板。柱頂＝牌框下緣，牌面完整露出。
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
